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
    <div className="deal-card group">
      
      {/* 1. TYTUŁ + CENA */}
      <h3 className="card-title">
          {/* Link jest teraz warstwą na wierzchu całego h3 */}
          <a href={deal.link} target="_blank" rel="noopener noreferrer" className="full-cover-link">
            <span className="sr-only">Przejdź do oferty</span> {/* Dostępność */}
          </a>
          {/* Tekst jest pod spodem wizualnie, ale link na wierzchu wyłapuje kliknięcia */}
          {deal.title}
      </h3>
      <div className="card-price">
          {deal.price}
      </div>

      {/* 2. ZDJĘCIE */}
      <div className="deal-image-container">
          {/* Tutaj też link przykrywa całe białe tło */}
          <a href={deal.link} target="_blank" rel="noopener noreferrer" className="full-cover-link" />
          
          {deal.imgSrc ? (
                /* eslint-disable-next-line @next/next/no-img-element */
                <img 
                    src={deal.imgSrc} 
                    alt={deal.title} 
                    className="max-h-full max-w-full object-contain transition-transform duration-500 group-hover:scale-110 relative z-0" 
                />
            ) : (
                <Tag className="text-gray-300 w-16 h-16 relative z-0" />
            )}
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
         
         {/* Nowy układ: Source lewo | Data prawo */}
         <div className="card-meta-row">
            <span className="card-meta-item">
                {deal.source}
            </span>
            <span className="card-meta-item">
                {formattedDate}
            </span>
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
                 className={`action-btn-base search-wrapper ${isSearchOpen ? 'open' : ''} ${search.length > 0 ? 'has-value' : ''}`}
            onClick={() => !isSearchOpen && setIsSearchOpen(true)}>
                <input
                      ref={searchInputRef}
                      type="text" 
                      placeholder="Szukaj..." 
                      className="search-input-field"
                      value={search}
                      onChange={e => setSearch(e.target.value)}
                      onKeyDown={(e) => e.key === 'Escape' && closeSearch()}

                      onBlur={() => {
                        // Sprawdzamy szerokość ekranu (768px to standardowy breakpoint Tailwind 'md')
                        const isMobile = window.innerWidth < 768;
                        
                        // Logika:
                        // 1. Jeśli to mobile -> Zamykamy zawsze (żeby nie zasłaniać ekranu)
                        // 2. Jeśli to desktop -> Zamykamy TYLKO wtedy, gdy pole jest puste
                        if (isMobile || search.length === 0) {
                            setIsSearchOpen(false);
                        }
                        // W przeciwnym razie (Desktop + Treść) -> Nie robimy nic, zostaje otwarty.
                    }}
                  />

                  {/* 2. IKONA STERUJĄCA (Logika Wymienna) */}
                  {/* Pokazujemy X TYLKO wtedy, gdy jest OTWARTY ORAZ ma WPISANY TEKST */}
                  {isSearchOpen && search.length > 0 ? (
                      <button 
                          className="search-close-btn"
                          onMouseDown={(e) => e.preventDefault()} // Zapobiega utracie focusa z inputa
                          onClick={(e) => {
                              e.stopPropagation(); 
                              setSearch('');   // 1. Czyści tekst
                              // Opcjonalnie: Utrzymuje focus, żeby user mógł pisać od nowa bez klikania
                              searchInputRef.current?.focus(); 
                          }}
                      >
                          <X className="w-5 h-5" />
                      </button>
                  ) : (
                      // W każdym innym przypadku (Zamknięty LUB Pusty) -> Pokaż Lupę
                      <div className="search-icon-trigger">
                          <Search className="w-5 h-5" />
                      </div>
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
            <div className="flex flex-col items-center justify-center py-40 animate-in fade-in zoom-in duration-500">
                <div>
                     <Search className="w-8 h-8" strokeWidth={2} />
                </div>
                
                <p className="text-gray-600 font-medium text-xs tracking-[0.2em] uppercase">
                    Brak wyników
                </p>
            </div>
        )}
      </main>
    </div>
  );
}