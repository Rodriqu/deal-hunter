'use client';

import React, { useState, useMemo, useRef, useEffect, useTransition, useDeferredValue } from 'react';
import { Search, X, SlidersHorizontal, Bot, Plane, ShoppingBag, Loader2 } from 'lucide-react';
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
  sortOptions,
  currentSort,
  onSortChange,
}: ListPageLayoutProps<T> & {
  sortOptions?: { label: string; value: string }[];
  currentSort?: string;
  onSortChange?: (value: string) => void;
}) {
  const [search, setSearch] = useState('');
  const deferredSearch = useDeferredValue(search);
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [isSortOpen, setIsSortOpen] = useState(false);
  const [isSortPending, startSortTransition] = useTransition();
  const searchInputRef = useRef<HTMLInputElement>(null);
  const sortRef = useRef<HTMLDivElement>(null);
  const pathname = usePathname();

  const isActive = (path: string) => {
    const current = (pathname || '/').replace(/\/$/, '') || '/';
    const target = path.replace(/\/$/, '') || '/';
    return current === target;
  };

  const filteredItems = useMemo(() =>
    items.filter(item => searchFilter(item, deferredSearch.toLowerCase()))
    , [deferredSearch, items, searchFilter]);

  const isSearching = search !== deferredSearch;
  const isLoading = isSortPending;

  useEffect(() => {
    if (isSearchOpen && searchInputRef.current) {
      searchInputRef.current.focus();
    }
  }, [isSearchOpen]);

  // Click outside to close sort dropdown
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (sortRef.current && !sortRef.current.contains(event.target as Node)) {
        setIsSortOpen(false);
      }
    };
    if (isSortOpen) {
      document.addEventListener('mousedown', handleClickOutside);
    }
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [isSortOpen]);

  const closeSearch = () => {
    setSearch('');
    setIsSearchOpen(false);
  };

  const handleResultsClick = () => {
    if (sortOptions && sortOptions.length > 0) {
      setIsSortOpen(!isSortOpen);
    }
  };

  const isSortActive = currentSort && sortOptions && currentSort !== sortOptions[0]?.value;

  return (
    <div className={`${themeClassName} min-h-screen pb-20`}>
      <header className="site-header">
        <div className="layout-container header-inner">
          <div className="header-content">
            <div className="header-logo">
              {headerLogo}
              {headerTitle}
            </div>
            {/* NAVIGATION TABS */}
            <div className="nav-tabs-container">
              <Link
                href="/"
                prefetch={false}
                className={`nav-tab-item ${isActive('/') ? 'active' : ''}`}
              >
                <ShoppingBag className="w-4 h-4" />
                Okazje
              </Link>
              <Link
                href="/flights"
                prefetch={false}
                className={`nav-tab-item ${isActive('/flights') ? 'active' : ''}`}
              >
                <Plane className="w-4 h-4" />
                Loty
              </Link>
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

              <div
                className={`results-btn-wrapper ${isSearchOpen ? 'hidden-state' : ''} ${isSortActive ? 'active-sort' : ''}`}
                ref={sortRef}
              >
                <button
                  className="action-btn-base results-content group"
                  onClick={handleResultsClick}
                >
                  <SlidersHorizontal className={`w-4 h-4 transition-colors ${isSortActive ? 'text-[var(--accent-orange)]' : 'group-hover:text-[var(--accent-orange)]'}`} />
                  <span className={`font-mono text-sm ${isSortActive ? 'text-gray-300' : 'text-gray-500'} group-hover:text-gray-300`}>
                    {filteredItems.length}
                  </span>
                </button>

                {/* Dropdown Menu */}
                {isSortOpen && sortOptions && (
                  <div className="sort-dropdown animate-in fade-in zoom-in-95 duration-200">
                    {sortOptions.map((option) => (
                      <button
                        key={option.value}
                        className={`sort-option ${currentSort === option.value ? 'active' : ''}`}
                        onClick={(e) => {
                          if (onSortChange) {
                            e.stopPropagation(); // prevent closing
                            startSortTransition(() => {
                              onSortChange(option.value);
                            });
                            setIsSortOpen(false);
                          }
                        }}
                      >
                        {option.label}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </header>

      <main className="layout-container page-content relative min-h-[50vh]">
        {isLoading && (
          <div className="loader-overlay">
            <div className="loader-spinner-box">
              <Loader2 className="w-8 h-8 text-[var(--accent-orange)] animate-spin" />
            </div>
          </div>
        )}
        <div className={`deals-grid ${isLoading ? 'loading' : ''}`}>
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
