# DealHunter AI

Aplikacja (Next.js 16, React 19, TypeScript, Tailwind CSS, Vercel Postgres) do przeglądania okazji i tanich lotów ocenianych przez AI.

Live: https://deal-hunter-gamma.vercel.app/

W środku są dwie zakładki i API do zasilania bazy:
- Okazje (`/`) - lista ofert z PostgreSQL cache'owana po stronie serwera (`unstable_cache`)
- Loty (`/flights`) - oferty lotów z ocenami AI (różne strategie, modele i prompty), wyświetlane gdy przynajmniej jedna ocena ma `is_interesting = true`
- Ingest API (`/api/ingest`, `/api/ingest-flights`) - endpointy chronione tokenem `CRON_SECRET`, zapisujące nowe oferty do bazy i odświeżające cache

Uruchomienie lokalne (w `apps/web`):
npm install
npm run dev

Wymagane zmienne w `apps/web/.env.local`: `POSTGRES_URL` i `CRON_SECRET`. Schemat tabel i dane testowe są w `scripts/`.
