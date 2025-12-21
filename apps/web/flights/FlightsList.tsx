'use client';

import React from 'react';
import { Bot, Search } from 'lucide-react';
import ListPageLayout from '@/components/layout/ListPageLayout';
import FlightCard, { Flight } from './FlightCard';

const FlightsHeaderLogo = (
  <div className="bg-gradient-to-br from-[var(--accent-red)] to-[var(--accent-orange)] p-2 rounded-xl shadow-lg shadow-blue-900/20 text-white">
    <Bot className="w-6 h-6" />
  </div>
);

const FlightsHeaderTitle = (
  <div>
    <h1 className="font-bold text-xl tracking-tight leading-none">
      FlightHunter<span className="text-[var(--accent-orange)]">AI</span>
    </h1>
  </div>
);

const flightsSearchFilter = (flight: Flight, searchTerm: string) => (
  flight.title.toLowerCase().includes(searchTerm) ||
  (flight.description?.toLowerCase().includes(searchTerm) ?? false) ||
  flight.evaluations.some(e => e.reason.toLowerCase().includes(searchTerm))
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

export default function FlightsList({ initialFlights }: { initialFlights: Flight[] }) {
  const [sortBy, setSortBy] = React.useState('latest');

  const sortOptions = [
    { label: 'Najnowsze', value: 'latest' },
    { label: 'Najstarsze', value: 'oldest' },
    { label: 'Cena: rosnąco', value: 'priceAsc' },
    { label: 'Cena: malejąco', value: 'priceDesc' },
    { label: 'Najciekawsze', value: 'interestingDesc' },
  ];

  const sortedFlights = React.useMemo(() => {
    const sorted = [...initialFlights];

    const getPrice = (p: string | null) => {
      if (!p) return null;
      const normalized = p.replace(/[^\d,.-]/g, '').replace(',', '.');
      const val = parseFloat(normalized);
      return isNaN(val) ? null : val;
    };

    sorted.sort((a, b) => {
      switch (sortBy) {
        case 'latest':
          return new Date(b.publication_date).getTime() - new Date(a.publication_date).getTime();
        case 'oldest':
          return new Date(a.publication_date).getTime() - new Date(b.publication_date).getTime();
        case 'priceAsc': {
          const pA = getPrice(a.price);
          const pB = getPrice(b.price);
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
        case 'interestingDesc': {
          // Sort priorities: 
          // 1. More "interesting" evaluations count
          // 2. Contains "is_priority" evaluation
          const interestingCountA = a.evaluations.filter(e => e.is_interesting).length;
          const interestingCountB = b.evaluations.filter(e => e.is_interesting).length;

          if (interestingCountA !== interestingCountB) {
            return interestingCountB - interestingCountA;
          }

          const priorityA = a.evaluations.some(e => e.is_priority);
          const priorityB = b.evaluations.some(e => e.is_priority);

          return Number(priorityB) - Number(priorityA);
        }
        default:
          return 0;
      }
    });
    return sorted;
  }, [initialFlights, sortBy]);

  return (
    <ListPageLayout
      themeClassName="theme-flights"
      headerLogo={FlightsHeaderLogo}
      headerTitle={FlightsHeaderTitle}
      items={sortedFlights}
      searchFilter={flightsSearchFilter}
      renderItem={(flight) => <FlightCard flight={flight} />}
      emptyState={EmptyState}
      sortOptions={sortOptions}
      currentSort={sortBy}
      onSortChange={setSortBy}
    />
  );
}
