import { NextResponse } from 'next/server';
import { sql } from '@vercel/postgres';
import { revalidatePath } from 'next/cache';

// --- TYPY DANYCH ---

interface AiEvaluationDTO {
  strategy_id: string; // ID strategii, np. "MAIN_GROQ"
  model_id: string;    // Nazwa modelu
  prompt_id: string;
  reason: string;
  is_interesting: boolean;
  is_priority: boolean;
}

interface FlightIngestPayload {
  id?: number; // Lokalne ID (ignorowane przy zapisie, ale dozwolone w payloadzie)
  link: string;
  title: string;
  description?: string;
  price?: string;
  created_by: string;
  publication_date: string; // ISO String
  evaluations: AiEvaluationDTO[];
  sent_to_email?: boolean;
}

type IngestResult = {
  success: boolean;
  processed_flights: number;
  processed_evaluations: number;
  skipped_flights: number;
  skipped_evaluations: number;
  ids_flights: number[];
  ids_evaluations: number[];
  errors: number;
  message: string;
};

// --- FUNKCJE POMOCNICZE ---

function isAuthenticated(req: Request): boolean {
  const authHeader = req.headers.get('authorization');
  if (!process.env.CRON_SECRET) return false;
  return authHeader === `Bearer ${process.env.CRON_SECRET}`;
}

function isValidFlight(flight: any): flight is FlightIngestPayload {
  return (
    typeof flight.link === 'string' && flight.link.length > 0 &&
    typeof flight.title === 'string' && flight.title.length > 0 &&
    typeof flight.created_by === 'string' &&
    typeof flight.publication_date === 'string' &&
    !isNaN(Date.parse(flight.publication_date)) &&
    // Zabezpieczenie: evaluations musi być tablicą (jeśli istnieje), aby uniknąć błędów iteracji
    (flight.evaluations === undefined || flight.evaluations === null || Array.isArray(flight.evaluations)) &&
    (flight.sent_to_email === undefined || typeof flight.sent_to_email === 'boolean')
  );
}

function isValidEvaluation(evalItem: any): evalItem is AiEvaluationDTO {
  return (
    typeof evalItem.strategy_id === 'string' && evalItem.strategy_id.length > 0 &&
    typeof evalItem.model_id === 'string' && evalItem.model_id.length > 0 &&
    typeof evalItem.prompt_id === 'string' && evalItem.prompt_id.length > 0 &&
    typeof evalItem.is_interesting === 'boolean' &&
    typeof evalItem.is_priority === 'boolean'
  );
}

// --- GŁÓWNY ENDPOINT ---

export async function POST(req: Request) {
  // 1. Security: Sprawdzenie Bearer Tokena (CRON_SECRET)
  if (!isAuthenticated(req)) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    let body;
    try {
      body = await req.json();
    } catch (e) {
      return NextResponse.json({ error: 'Bad Request: Invalid JSON' }, { status: 400 });
    }

    // Odbieramy tablicę ofert (Batch Processing)
    const batch: any[] = Array.isArray(body) ? body : [body];

    if (batch.length === 0) {
      return NextResponse.json({ message: 'Empty batch received' }, { status: 200 });
    }

    const processedFlightIds: number[] = [];
    const processedEvaluationIds: number[] = [];
    let processedEvaluations = 0;
    let skippedFlights = 0;
    let skippedEvaluations = 0;
    let errorCount = 0;

    // 2. Przetwarzanie każdej oferty w transakcji (logicznej)
    for (const item of batch) {
      if (!isValidFlight(item)) {
        console.warn('Skipping invalid flight format:', item.title || 'Unknown');
        skippedFlights++;
        continue;
      }

      try {
        // A. UPSERT Lotu (Tabela Faktów) - gdy konflikt to nadpisanie nowym payloadem.
        // Mapowanie: link -> link, created_by -> created_by
        // Ignorujemy img_src, gdyż tabela flights go nie posiada (wg ground truth SQL)
        const { rows } = await sql`
          INSERT INTO flights (
              link, title, description, price, created_by, publication_date, sent_to_email
          )
          VALUES (
              ${item.link}, 
              ${item.title}, 
              ${item.description || null}, 
              ${item.price || null}, 
              ${item.created_by}, 
              ${item.publication_date},
              ${item.sent_to_email ?? false}
          )
          ON CONFLICT (link) DO UPDATE SET
              title = EXCLUDED.title,
              description = EXCLUDED.description,
              price = EXCLUDED.price,
              publication_date = EXCLUDED.publication_date,
              sent_to_email = EXCLUDED.sent_to_email,
              updated_by = EXCLUDED.created_by,
              updated_at = NOW()
          RETURNING id;
        `;
        
        // 1. Pobieramy NOWE ID nadane przez bazę danych (ignorujemy ID z payloadu, jeśli by tam były)
        const flightId = rows[0].id;
        if (!flightId) throw new Error('Failed to return flight ID');

        // B. INSERT Ocen AI (Tabela Opinii)
        // 2. Bezpieczeństwo Relacji: Używamy flightId z tej samej iteracji pętli.
        // Dzięki zagnieżdżeniu (item.evaluations), te oceny na pewno należą do powyższego lotu.
        if (Array.isArray(item.evaluations) && item.evaluations.length > 0) {
          for (const evalItem of item.evaluations) {
              if (!isValidEvaluation(evalItem)) {
                console.warn(`Skipping invalid evaluation for flight ${flightId}:`, evalItem);
                skippedEvaluations++;
                continue;
              }

              // 3. Mapowanie: strategy_id -> strategy_id, model_id -> model_id
              const { rows: evalRows } = await sql`
              INSERT INTO flight_ai_evaluations (
                  flight_id, strategy_id, model_id, prompt_id, 
                  is_interesting, is_priority, reason
              )
              VALUES (
                  ${flightId}, ${evalItem.strategy_id}, ${evalItem.model_id}, ${evalItem.prompt_id},
                  ${evalItem.is_interesting}, ${evalItem.is_priority}, ${evalItem.reason}
              )
              RETURNING id;
              `;
              if (evalRows[0]?.id) processedEvaluationIds.push(evalRows[0].id);
              processedEvaluations++;
          }
        }
        processedFlightIds.push(flightId);
      } catch (dbError) {
        // 4. Atomowość logiczna: Jeśli INSERT lotu się nie udał (np. duplikat URL),
        // wpada tutaj, a pętla ocen (powyżej) się nie wykona. Oceny zostają "odrzucone" razem z lotem.
        console.error(`DB Insert Error for flight "${item.title}":`, dbError);
        errorCount++;
      }
    }

    /*
    // 3. Cache Invalidation
    if (processedFlightIds.length > 0) {
      revalidatePath('/', 'page'); // Odświeżamy stronę główną lub dashboard
    }
      */

    const result: IngestResult = {
      success: skippedFlights === 0 && skippedEvaluations === 0 && errorCount === 0,
      processed_flights: processedFlightIds.length,
      processed_evaluations: processedEvaluations,
      skipped_flights: skippedFlights,
      skipped_evaluations: skippedEvaluations,
      ids_flights: processedFlightIds,
      ids_evaluations: processedEvaluationIds,
      errors: errorCount,
      message: `Batch processing completed. Flights: ${processedFlightIds.length} (Skipped: ${skippedFlights}, Errors: ${errorCount}), Evaluations: ${processedEvaluations} (Skipped: ${skippedEvaluations})`
    };

    return NextResponse.json(result, { status: 200 });

  } catch (serverError: any) {
    console.error('[Flight Ingest] Critical Error:', serverError);
    return NextResponse.json({ error: serverError.message || 'Internal Server Error' }, { status: 500 });
  }
}