import { NextResponse } from 'next/server';
import { sql } from '@vercel/postgres';
import { revalidateTag } from 'next/cache';

// --- TYPY DANYCH ---

type DealPayload = {
  link: string;
  title: string;
  description: string;
  price: string;
  img_src: string;
  source: string;
  reason: string;
  publication_date: string;
  created_by: string;
};

type IngestResult = {
  success: boolean;
  inserted: number;
  errors: number;
  message: string;
};

// --- FUNKCJE POMOCNICZE ---

function isAuthenticated(req: Request): boolean {
  const authHeader = req.headers.get('authorization');
  if (!process.env.CRON_SECRET) return false; 
  return authHeader === `Bearer ${process.env.CRON_SECRET}`;
}

function isValidDeal(deal: any): deal is DealPayload {
  return (
    typeof deal.link === 'string' && deal.link.length > 0 &&
    typeof deal.title === 'string' && deal.title.length > 0 &&
    typeof deal.publication_date === 'string' &&
    !isNaN(Date.parse(deal.publication_date)) 
  );
}

// --- GŁÓWNY ENDPOINT ---

export async function POST(req: Request) {
  // Autoryzacja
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
    
    const rawDeals = Array.isArray(body) ? body : [body];

    if (rawDeals.length === 0) {
      return NextResponse.json({ message: 'No data to process' }, { status: 200 });
    }

    let insertedCount = 0;
    let errorCount = 0;

    // Sekwencyjny Zapis
    for (const deal of rawDeals) {
      if (!isValidDeal(deal)) {
        console.warn('Skipping invalid deal format:', deal.title || 'Unknown');
        errorCount++;
        continue;
      }

      try {
        await sql`
          INSERT INTO deals (
            link, title, description, price, img_src, source, reason, publication_date, created_by
          )
          VALUES (
            ${deal.link}, 
            ${deal.title}, 
            ${deal.description}, 
            ${deal.price}, 
            ${deal.img_src}, 
            ${deal.source}, 
            ${deal.reason}, 
            ${deal.publication_date}, 
            ${deal.created_by}
          );
        `;
        insertedCount++;
      } catch (dbError) {
        console.error(`DB Insert Error for "${deal.title}":`, dbError);
        errorCount++;
      }
    }

    // 3. Cache Invalidation 
    if (insertedCount > 0) {
      // drugi argument 'max' zgodnie z wymogiem Next.js 15+
      // 'max' oznacza natychmiastowe usunięcie danych z cache (Purge)
      // Używamy rzutowania 'as any', aby TypeScript nie krzyczał, jeśli definicje typów są stare
      (revalidateTag as any)('news', 'max');
    }

    const result: IngestResult = {
      success: true,
      inserted: insertedCount,
      errors: errorCount,
      message: `Batch processing completed. Inserted: ${insertedCount}, Failed: ${errorCount}`
    };

    return NextResponse.json(result, { status: 200 });

  } catch (serverError) {
    console.error('Critical Ingest Error:', serverError);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}