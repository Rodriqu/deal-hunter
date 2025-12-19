import { sql } from '@vercel/postgres';
import { unstable_cache } from 'next/cache';
import FlightsList from '@/flights/FlightsList';
import { Flight } from '@/flights/FlightCard';

const getFlightsRaw = unstable_cache(
  async () => {
    try {
      // Zapytanie realizuje:
      // 1. JOIN flights z evaluations
      // 2. Grupowanie po ID lotu
      // 3. HAVING: Zwróć tylko te grupy (loty), gdzie PRZYNAJMNIEJ JEDNA ocena jest interesting
      // 4. json_agg: Zwiń wszystkie oceny (również te false) do tablicy JSON
      
      const { rows } = await sql`
        SELECT 
          f.id, 
          f.title, 
          f.link, 
          f.price, 
          f.description,
          f.publication_date,
          f.created_by,
          json_agg(
            json_build_object(
              'strategy_id', e.strategy_id,
              'model_id', e.model_id,
              'prompt_id', e.prompt_id,
              'is_interesting', e.is_interesting,
              'is_priority', e.is_priority,
              'reason', e.reason
            )
          ) as evaluations
        FROM flights f
        JOIN flight_ai_evaluations e ON f.id = e.flight_id
        GROUP BY f.id
        HAVING bool_or(e.is_interesting) = true
        ORDER BY f.publication_date DESC
        LIMIT 50;
      `;

      return rows as Flight[];
    } catch (error) {
      console.error("Flights SQL Error:", error);
      return [];
    }
  },
  ['flights-list-raw'], 
  { revalidate: 60 } // Cache na 60 sekund dla testów TODO tag
);

export default async function FlightsPage() {
  const flights = await getFlightsRaw();

  // Przekazujemy dane do komponentu klienckiego
  return <FlightsList initialFlights={flights} />;
}
