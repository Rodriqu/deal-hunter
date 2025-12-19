import { sql } from '@vercel/postgres';
import { unstable_cache } from 'next/cache';
import DealsList from '@/deals/DealsList';
import { Deal } from '@/deals/DealCard'; 

// ----------------------------------------------------
// 1. Logika Pobierania Danych (Server-Side z Cache)
// ----------------------------------------------------
const MAX_DEALS_FETCH = 100;

const getCachedDeals = unstable_cache(
  async () => {
    try {
        const { rows } = await sql`
          SELECT 
            id, link, title, description, price, reason, img_src, source, 
            publication_date, created_by
          FROM deals 
          ORDER BY publication_date DESC 
          LIMIT ${MAX_DEALS_FETCH}
        `;
        
        // MAPOWANIE: Konwersja z bazy (snake_case) na UI (camelCase)
        return rows.map(row => ({
            id: row.id,
            link: row.link,
            title: row.title,
            description: row.description,
            price: row.price,
            reason: row.reason,
            imgSrc: row.img_src,
            source: row.source,
            pubDate: row.publication_date.toISOString(), 
        })) as Deal[];
        
    } catch (error) {
        console.error("Database Error:", error);
        return []; 
    }
  },
  ['deals-list-main'], // Klucz cache
  { 
    tags: ['news'], // Kluczowy tag do inwalidacji
    revalidate: 3600 // Fallback
  }
);

// ----------------------------------------------------
// 2. STRONA GŁÓWNA (Server Component)
// ----------------------------------------------------
export default async function Page() {
  const deals = await getCachedDeals(); 

  // Cały UI jest w DealsList, tutaj tylko wstrzykujemy dane
  return <DealsList initialDeals={deals} />;
}