'use client';

import React, { useState, useMemo, useRef, useEffect } from 'react';
import { 
  Bot, Search, X, ExternalLink, Tag, SlidersHorizontal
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
      <h3 className="card-title">
          {deal.title}
      </h3>
      <div className="card-price">
          {deal.price}
      </div>

      {/* 2. ZDJĘCIE */}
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

      {/* 3. ANALIZA AI (Zawsze Robot, Zielony) */}
      <div className="ai-wrapper">
      <div className="ai-box">
        <div className="ai-box-title">
            <Bot className="w-4 h-4" />
            <span>Analiza AI</span>
        </div>
        <p className="text-[14px] leading-relaxed opacity-95">
            {deal.reason}
        </p>
        </div>
      </div>

      {/* 4. OPIS */}
      <div className="card-desc-small">
        {deal.description}
      </div>

      {/* 5. PRZYCISK */}
      {/* Dodane marginesy boczne px-10 dla efektu "mniejszy ale wyższy" */}
      <div className="card-footer">
         <a 
            href={deal.link} 
            target="_blank"
            className="btn-action"
         >
            PRZEJDŹ DO OKAZJI 
            <ExternalLink className="ml-2 w-4 h-4 opacity-70 group-hover/btn:opacity-100 transition-opacity" />
         </a>
         
         <div className="card-date">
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
  const [isSearchOpen, setIsSearchOpen] = useState(false); // NOWY STAN
  const searchInputRef = useRef<HTMLInputElement>(null);

  // LOGIKA FILTROWANIA
  const filtered = useMemo(() => initialDeals.filter(d => 
    d.title.toLowerCase().includes(search.toLowerCase()) || 
    d.description?.toLowerCase().includes(search.toLowerCase())
  ), [search, initialDeals]);

  // Efekt: Focus na input po otwarciu
  useEffect(() => {
    if (isSearchOpen && searchInputRef.current) {
        searchInputRef.current.focus();
    }
  }, [isSearchOpen]);

  // Funkcja zamykająca
  const closeSearch = () => {
    setSearch('');
    setIsSearchOpen(false);
  };

  return (
    <div className="min-h-screen bg-[#0a0a0a] pb-20 selection:bg-[#ff5500] selection:text-white">
      
      {/* HEADER */}
<header className="site-header">
  <div className="layout-container header-inner"> 
      
      <div className="header-content">
          {/* 1. LOGO (Bez zmian) */}
          <div className="header-logo">
              <div className="bg-gradient-to-br from-[#E03E2D] to-[#ff5500] p-2 rounded-xl shadow-lg shadow-orange-900/20">
                  <Bot className="text-white w-6 h-6"/>
              </div>
              <div>
                  <h1 className="text-white font-bold text-xl tracking-tight leading-none">
                      DealHunter<span className="text-[#ff5500]">AI</span>
                  </h1>
              </div>
          </div>
          
          {/* 2. ACTIONS CONTAINER (Czyste klasy) */}
          <div className="header-actions-container">
              
              

              {/* WYSZUKIWARKA */}
              {/* Klasa 'open' steruje szerokością w CSS */}
              <div 
                  className={`action-btn-base search-wrapper ${isSearchOpen ? 'open' : ''}`}
                  onClick={() => !isSearchOpen && setIsSearchOpen(true)} >
                  {/* INPUT */}
                  <input 
                      ref={searchInputRef}
                      type="text" 
                      placeholder="Szukaj..." 
                      className="search-input-field"
                      value={search}
                      onChange={e => setSearch(e.target.value)}
                      onKeyDown={(e) => e.key === 'Escape' && closeSearch()}
                  />

                  {/* LUPA (Widoczna gdy zamknięte) */}
                  {!isSearchOpen && (
                      <div className="search-icon-trigger">
                          <Search className="w-5 h-5" />
                      </div>
                  )}

                  {/* IKONA X (Widoczna gdy otwarte) */}
                  {isSearchOpen && (
                      <button 
                          className="search-close-btn"
                          onClick={(e) => {
                              e.stopPropagation(); // Żeby nie triggerowało onClick rodzica
                              closeSearch();
                          }}
                      >
                          <X className="w-4 h-4" />
                      </button>
                  )}
              </div>

              {/* PRZYCISK WYNIKI */}
              {/* Klasa 'hidden-state' jest dodawana warunkowo przez React */}
              <div className={`results-btn-wrapper ${isSearchOpen ? 'hidden-state' : ''}`}>
                  <button className="action-btn-base results-content group">
                      <SlidersHorizontal className="w-4 h-4 group-hover:text-[#ff5500] transition-colors" />
                      <span className="font-mono text-sm text-gray-500 group-hover:text-gray-300">
                          {filtered.length}
                      </span>
                  </button>
              </div>

          </div>
      </div>
  </div>
</header>

      {/* Main Content */}
      <main className="layout-container page-content">
        
        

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