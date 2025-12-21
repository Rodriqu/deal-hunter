'use client';

import React from 'react';
import { Bot, Search } from 'lucide-react';
import ListPageLayout from '@/components/layout/ListPageLayout';
import DealCard, { Deal } from './DealCard';

const DealsHeaderLogo = (
  <div className="bg-gradient-to-br from-[var(--accent-red)] to-[var(--accent-orange)] p-2 rounded-xl shadow-lg shadow-orange-900/20">
    <Bot className="w-6 h-6" />
  </div>
);

const DealsHeaderTitle = (
  <div>
    <h1 className="font-bold text-xl tracking-tight leading-none">
      DealHunter<span className="text-[var(--accent-orange)]">AI</span>
    </h1>
  </div>
);

const dealsSearchFilter = (deal: Deal, searchTerm: string) => (
  deal.title.toLowerCase().includes(searchTerm) ||
  (deal.description?.toLowerCase().includes(searchTerm) ?? false)
);

const EmptyState = (
  <div className="flex flex-col items-center justify-center py-40 animate-in fade-in zoom-in duration-500">
    <div>
      <Search className="w-8 h-8" strokeWidth={2} />
    </div>
    <p className="text-gray-600 font-medium text-xs tracking-[0.2em] uppercase">
      Brak wyników
    </p>
  </div>
);

export default function DealsList({ initialDeals }: { initialDeals: Deal[] }) {
  const [sortBy, setSortBy] = React.useState('latest');

  const sortOptions = [
    { label: 'Najnowsze', value: 'latest' },
    { label: 'Najstarsze', value: 'oldest' },
    { label: 'Cena: rosnąco', value: 'priceAsc' },
    { label: 'Cena: malejąco', value: 'priceDesc' },
    { label: 'Od A do Z', value: 'alphaAsc' },
  ];

  const sortedDeals = React.useMemo(() => {
    const sorted = [...initialDeals];

    // Helper to extract numeric price from string like "123,00 zł"
    const getPrice = (p: string) => {
      // Remove all non-numeric characters except comma and dot
      if (!p) return null;
      // Normalizacja: zamiana przecinka na kropkę, usunięcie spacji/walut
      const normalized = p.replace(/[^\d,.-]/g, '').replace(',', '.');
      const val = parseFloat(normalized);
      return isNaN(val) ? null : val;
    };

    sorted.sort((a, b) => {
      switch (sortBy) {
        case 'latest':
          return new Date(b.pubDate).getTime() - new Date(a.pubDate).getTime();
        case 'oldest':
          return new Date(a.pubDate).getTime() - new Date(b.pubDate).getTime();
        case 'priceAsc': {
          const pA = getPrice(a.price);
          const pB = getPrice(b.price);
          // Brak ceny ląduje na końcu zawsze
          if (pA === null && pB === null) return 0;
          if (pA === null) return 1;
          if (pB === null) return -1;
          return pA - pB;
        }
        case 'priceDesc': {
          const pA = getPrice(a.price);
          const pB = getPrice(b.price);
          if (pA === null && pB === null) return 0;
          if (pA === null) return 1;
          if (pB === null) return -1;
          return pB - pA;
        }
        case 'alphaAsc':
          return a.title.localeCompare(b.title);
        default:
          return 0;
      }
    });
    return sorted;
  }, [initialDeals, sortBy]);

  return (
    <ListPageLayout
      headerLogo={DealsHeaderLogo}
      headerTitle={DealsHeaderTitle}
      items={sortedDeals}
      searchFilter={dealsSearchFilter}
      renderItem={(deal) => <DealCard deal={deal} />}
      emptyState={EmptyState}
      sortOptions={sortOptions}
      currentSort={sortBy}
      onSortChange={setSortBy}
    />
  );
}
