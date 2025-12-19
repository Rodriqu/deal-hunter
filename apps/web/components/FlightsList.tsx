'use client';

import React, { useState, useMemo, useRef, useEffect } from 'react';
import { 
  Plane, Search, X, SlidersHorizontal
} from 'lucide-react';
import FlightCard, { Flight } from './FlightCard';

export default function FlightsList({ initialFlights }: { initialFlights: Flight[] }) {
  const [search, setSearch] = useState('');
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const searchInputRef = useRef<HTMLInputElement>(null);

  // LOGIKA FILTROWANIA
  const filtered = useMemo(() => initialFlights.filter(f => 
    f.title.toLowerCase().includes(search.toLowerCase()) || 
    f.evaluations.some(e => e.reason.toLowerCase().includes(search.toLowerCase()))
  ), [search, initialFlights]);

  useEffect(() => {
    if (isSearchOpen && searchInputRef.current) {
        searchInputRef.current.focus();
    }
  }, [isSearchOpen]);

  const closeSearch = () => {
    setSearch('');
    setIsSearchOpen(false);
  };

  // --- KLUCZOWE: Klasa theme-flights zmienia kolory CSS ---
  return (
    <div className="theme-flights min-h-screen pb-20">
      
      {/* HEADER */}
      <header className="site-header">
        <div className="layout-container header-inner"> 
            
            <div className="header-content">
                {/* 1. LOGO FLIGHTS */}
                <div className="header-logo">
                    <div className="bg-gradient-to-br from-[var(--accent-red)] to-blue-600 p-2 rounded-xl shadow-lg shadow-blue-900/20 text-white">
                        <Plane className="w-6 h-6"/>
                    </div>
                    <div>
                        <h1 className="font-bold text-xl tracking-tight leading-none">
                            Flight<span className="text-[var(--accent-red)]">Hunter</span>
                        </h1>
                    </div>
                </div>
                
                {/* 2. ACTIONS */}
                <div className="header-actions-container">
                    {/* WYSZUKIWARKA */}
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
                              const isMobile = window.innerWidth < 768;
                              if (isMobile || search.length === 0) {
                                  setIsSearchOpen(false);
                              }
                          }}
                        />

                        {isSearchOpen && search.length > 0 ? (
                            <button 
                                className="search-close-btn"
                                onMouseDown={(e) => e.preventDefault()}
                                onClick={(e) => {
                                    e.stopPropagation(); 
                                    setSearch('');   
                                    searchInputRef.current?.focus(); 
                                }}
                            >
                                <X className="w-5 h-5" />
                            </button>
                        ) : (
                            <div className="search-icon-trigger">
                                <Search className="w-5 h-5" />
                            </div>
                        )}
                    </div>

                    {/* LICZNIK */}
                    <div className={`results-btn-wrapper ${isSearchOpen ? 'hidden-state' : ''}`}>
                        <button className="action-btn-base results-content group">
                            <SlidersHorizontal className="w-4 h-4 group-hover:text-[var(--accent-red)] transition-colors" />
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
        <div className="deals-grid">
            {filtered.map(flight => (
                <FlightCard key={flight.id} flight={flight} />
            ))}
        </div>

        {filtered.length === 0 && (
            <div className="flex flex-col items-center justify-center py-40 animate-in fade-in zoom-in duration-500">
                <div>
                    <Search className="w-8 h-8 text-gray-600" strokeWidth={2} />
                </div>
                <p className="text-gray-600 font-medium text-xs tracking-[0.2em] uppercase mt-4">Brak lotów</p>
            </div>
        )}
      </main>
    </div>
  );
}