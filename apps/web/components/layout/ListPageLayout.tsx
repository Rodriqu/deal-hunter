'use client';

import React, { useState, useMemo, useRef, useEffect } from 'react';
import { Search, X, SlidersHorizontal, Bot, Plane } from 'lucide-react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';

interface ListPageLayoutProps<T> {
  themeClassName?: string;
  headerLogo: React.ReactNode;
  headerTitle: React.ReactNode;
  items: T[];
  searchFilter: (item: T, searchTerm: string) => boolean;
  renderItem: (item: T) => React.ReactNode;
  searchPlaceholder?: string;
  emptyState: React.ReactNode;
}

export default function ListPageLayout<T extends { id: any }>({
  themeClassName = '',
  headerLogo,
  headerTitle,
  items,
  searchFilter,
  renderItem,
  searchPlaceholder = 'Szukaj...',
  emptyState,
}: ListPageLayoutProps<T>) {
  const [search, setSearch] = useState('');
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const searchInputRef = useRef<HTMLInputElement>(null);
  const pathname = usePathname();

  const filteredItems = useMemo(() => 
    items.filter(item => searchFilter(item, search.toLowerCase()))
  , [search, items, searchFilter]);

  useEffect(() => {
    if (isSearchOpen && searchInputRef.current) {
      searchInputRef.current.focus();
    }
  }, [isSearchOpen]);

  const closeSearch = () => {
    setSearch('');
    setIsSearchOpen(false);
  };

  return (
    <div className={`${themeClassName} min-h-screen pb-20`}>
      <header className="site-header">
        <div className="layout-container header-inner">
          <div className="header-content">
            <div className="header-logo">
              {headerLogo}
              {headerTitle}
            </div>
            
            <div className="header-actions-container">
              <div
                className={`action-btn-base search-wrapper ${isSearchOpen ? 'open' : ''} ${search.length > 0 ? 'has-value' : ''}`}
                onClick={() => !isSearchOpen && setIsSearchOpen(true)}
              >
                <input
                  ref={searchInputRef}
                  type="text"
                  placeholder={searchPlaceholder}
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

              <div className={`results-btn-wrapper ${isSearchOpen ? 'hidden-state' : ''}`}>
                <button className="action-btn-base results-content group">
                  <SlidersHorizontal className="w-4 h-4 transition-colors group-hover:text-[var(--accent-orange)]" />
                  <span className="font-mono text-sm text-gray-500 group-hover:text-gray-300">
                    {filteredItems.length}
                  </span>
                </button>
              </div>
            </div>
          </div>

          {/* NAVIGATION TABS */}
          <nav className="mt-4 flex gap-4 px-1">
            <Link 
              href="/" 
              prefetch={false}
              className={`no-underline pb-3 text-xs font-bold uppercase tracking-widest border-b-2 transition-colors flex items-center gap-2 ${
                pathname === '/' 
                ? 'border-[var(--accent-red)] text-[var(--foreground)]' 
                : 'border-transparent text-[var(--text-muted)] hover:text-[var(--foreground)]'
              }`}
            >
              <Bot className="w-4 h-4" />
              Okazje
            </Link>
            <Link 
              href="/flights" 
              prefetch={false}
              className={`no-underline pb-3 text-xs font-bold uppercase tracking-widest border-b-2 transition-colors flex items-center gap-2 ${
                pathname === '/flights' 
                ? 'border-[var(--accent-red)] text-[var(--foreground)]' 
                : 'border-transparent text-[var(--text-muted)] hover:text-[var(--foreground)]'
              }`}
            >
              <Plane className="w-4 h-4" />
              Loty
            </Link>
          </nav>
        </div>
      </header>

      <main className="layout-container page-content">
        <div className="deals-grid">
          {filteredItems.map(item => (
            <React.Fragment key={item.id}>
              {renderItem(item)}
            </React.Fragment>
          ))}
        </div>

        {filteredItems.length === 0 && emptyState}
      </main>
    </div>
  );
}
