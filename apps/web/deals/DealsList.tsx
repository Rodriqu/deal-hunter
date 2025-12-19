'use client';

import React from 'react';
import { Bot, Search } from 'lucide-react';
import ListPageLayout from '@/components/layout/ListPageLayout';
import DealCard, { Deal } from './DealCard';

const DealsHeaderLogo = (
  <div className="bg-gradient-to-br from-[var(--accent-red)] to-[var(--accent-orange)] p-2 rounded-xl shadow-lg shadow-orange-900/20">
    <Bot className="w-6 h-6"/>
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
  return (
    <ListPageLayout
      headerLogo={DealsHeaderLogo}
      headerTitle={DealsHeaderTitle}
      items={initialDeals}
      searchFilter={dealsSearchFilter}
      renderItem={(deal) => <DealCard deal={deal} />}
      emptyState={EmptyState}
    />
  );
}
