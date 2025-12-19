'use client';

import React from 'react';
import { Bot, Search } from 'lucide-react';
import ListPageLayout from '@/components/layout/ListPageLayout';
import FlightCard, { Flight } from './FlightCard';

const FlightsHeaderLogo = (
  <div className="bg-gradient-to-br from-[var(--accent-red)] to-[var(--accent-orange)] p-2 rounded-xl shadow-lg shadow-blue-900/20 text-white">
    <Bot className="w-6 h-6"/>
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
  return (
    <ListPageLayout
      themeClassName="theme-flights"
      headerLogo={FlightsHeaderLogo}
      headerTitle={FlightsHeaderTitle}
      items={initialFlights}
      searchFilter={flightsSearchFilter}
      renderItem={(flight) => <FlightCard flight={flight} />}
      emptyState={EmptyState}
    />
  );
}
