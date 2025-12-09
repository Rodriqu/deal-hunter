'use client';

import React, { useState, useMemo } from 'react';
import { 
  Bot, Search, X, ExternalLink, Tag
} from 'lucide-react';

// ----------------------------------------------------
// 1. Definicja Typu Danych (Musimy go dopasować do BAZY)
// ----------------------------------------------------
export type Deal = {
    id: number;
    link: string;
    title: string;
    description: string;
    price: string;
    reason: string;
    imgSrc: string | null;
    source: string;
    pubDate: string; // ISO string z bazy (publication_date)
};

// ----------------------------------------------------
// 2. KOMPONENT KARTY (DealCard)
// ----------------------------------------------------
const DealCard = ({ deal }: { deal: Deal }) => {
  const formattedDate = new Intl.DateTimeFormat('pl-PL', {
     day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit'
  }).format(new Date(deal.pubDate));

  return (
    <div className="deal-card">
      
      {/* 1. TYTUŁ + CENA */}
      <div className="px-6 pt-6 text-center">
        <div className="flex items-center justify-center mb-1 min-h-[3.5rem]">
            <h3 className="text-[#ff5500] text-xl font-bold leading-tight group-hover:text-orange-400 transition-colors line-clamp-2">
            {deal.title}
            </h3>
        </div>
        <div className="flex items-baseline justify-center gap-3">
            <span className="text-2xl font-bold text-white tracking-tight">{deal.price}</span>
        </div>
      </div>

      {/* 2. ZDJĘCIE */}
      {/* Margines górny usunięty w CSS (.deal-image-container), tu kontrolujemy kolejność */}
      <div className="deal-image-container">
          {deal.imgSrc ? (
            /* eslint-disable-next-line @next/next/no-img-element */
            <img 
                src={deal.imgSrc} 
                alt={deal.title} 
                className="max-h-full max-w-full object-contain transition-transform duration-500 group-hover:scale-110" 
            />
          ) : (
            <Tag className="text-gray-300 w-16 h-16" />
          )}
          
          <span className="absolute top-3 right-3 text-[10px] bg-gray-100/90 text-gray-800 px-2.5 py-1 rounded-md font-bold border border-gray-200 shadow-sm backdrop-blur-sm">
            {deal.source}
          </span>
      </div>

      {/* 3. ANALIZA AI (Zawsze Robot, Zawsze Zielony) */}
      <div className="ai-box">
        <div className="ai-box-title">
            <Bot className="w-4 h-4 mr-2" /> Analiza AI
        </div>
        <p className="text-sm leading-relaxed opacity-95 line-clamp-4">
            {deal.reason}
        </p>
      </div>

      {/* 4. OPIS */}
      <div className="px-6 text-gray-400 text-xs leading-relaxed line-clamp-2 flex-grow">
        {deal.description}
      </div>

      {/* 5. PRZYCISK */}
      {/* Dodane marginesy boczne px-10 dla efektu "mniejszy ale wyższy" */}
      <div className="px-10 mt-auto">
         <a 
            href={deal.link} 
            target="_blank"
            className="btn-action"
         >
            PRZEJDŹ DO OKAZJI 
            <ExternalLink className="ml-2 w-4 h-4 opacity-70 group-hover/btn:opacity-100 transition-opacity" />
         </a>
         
         <div className="text-right mt-3 text-[10px] text-gray-600 flex justify-center items-center font-medium">
            {formattedDate}
         </div>
      </div>
    </div>
  );
};

// ---------------------------------------------------- 
// 3. KOMPONENT GŁÓWNY (Client Component)
// ----------------------------------------------------
export default function DealsList({ initialDeals }: { initialDeals: Deal[] }) {
  const [search, setSearch] = useState('');
  
  // LOGIKA FILTROWANIA (LOKALNA)
  const filtered = useMemo(() => initialDeals.filter(d => 
    d.title.toLowerCase().includes(search.toLowerCase()) || 
    d.description?.toLowerCase().includes(search.toLowerCase())
  ), [search, initialDeals]);

  return (
    <div className="min-h-screen bg-[#0a0a0a] pb-20 selection:bg-[#ff5500] selection:text-white">
      
      {/* Header */}
      <header className="sticky top-0 z-50 bg-[#0a0a0a]/90 border-b border-[#262626] backdrop-blur-xl">
        <div className="layout-container py-4 flex flex-col md:flex-row items-center justify-between gap-6">
            
            {/* Logo */}
            <div className="flex-shrink-0 flex items-center gap-3">
                <div className="bg-gradient-to-br from-[#E03E2D] to-[#ff5500] p-2 rounded-xl shadow-lg shadow-orange-900/20">
                    <Bot className="text-white w-6 h-6"/>
                </div>
                <div>
                    <h1 className="text-white font-bold text-xl tracking-tight leading-none">
                        DealHunter<span className="text-[#ff5500]">AI</span>
                    </h1>
                </div>
            </div>
            
            {/* SEARCH BAR */}
            <div className="flex-1 w-full flex justify-center">
                <div className="search-container"> 
                    <div className="search-icon-wrapper">
                        <Search className="h-5 w-5 text-gray-400 group-focus-within:text-[#ff5500] transition-colors" />
                    </div>
                    <input 
                      type="text" 
                      placeholder="Szukaj okazji..." 
                      className="search-input"
                      value={search}
                      onChange={e => setSearch(e.target.value)}
                    />
                    {search && (
                        <button 
                            onClick={() => setSearch('')}
                            className="absolute inset-y-0 right-0 pr-4 flex items-center text-gray-500 hover:text-white transition-colors"
                        >
                            <X className="h-5 w-5" />
                        </button>
                    )}
                </div>
            </div>

            {/* Spacer (po usunięciu LIVE) dla zachowania flex layout */}
            <div className="flex-shrink-0 w-[50px] hidden md:block"></div>
        </div>
      </header>

      {/* Main Content */}
      <main className="layout-container py-10">
        
        {/* Nagłówek Sekcji */}
        <div className="flex flex-col sm:flex-row sm:items-end justify-between mb-10 border-b border-[#262626] pb-6 gap-4">
            <div>
                <h2 className="text-3xl font-bold text-white flex items-center gap-3">
                    <span className="w-1.5 h-8 bg-gradient-to-b from-[#ff5500] to-[#E03E2D] rounded-full"></span>
                    Najnowsze okazje
                </h2>
            </div>
            <div className="text-gray-500 font-mono text-sm">
                 Znaleziono: <span className="text-white font-bold">{filtered.length}</span>
            </div>
        </div>

        {/* Grid */}
        <div className="deals-grid">
            {filtered.map(deal => (
                <DealCard key={deal.id} deal={deal} />
            ))}
        </div>

        {filtered.length === 0 && (
            <div className="py-32 text-center border border-dashed border-[#333] rounded-3xl bg-[#141414]/50">
                <Search className="w-16 h-16 mx-auto text-gray-700 mb-4" />
                <p className="text-gray-400 text-lg font-medium">Brak wyników dla &quot;{search}&quot;</p>
                <button onClick={() => setSearch('')} className="text-[#ff5500] text-sm mt-3 hover:text-white transition-colors border-b border-[#ff5500]/30 hover:border-[#ff5500] pb-0.5">
                    Wyczyść kryteria wyszukiwania
                </button>
            </div>
        )}
      </main>
    </div>
  );
}