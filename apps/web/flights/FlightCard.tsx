'use client';

import React from 'react';
import {
  Bot, Plane, Cpu, CheckCircle, Zap
} from 'lucide-react';

// Importujemy typy zdefiniowane w page.tsx (lub przenieś je do osobnego pliku types.ts w przyszłości)
export interface FlightEvaluation {
  strategy_id: string;
  model_id: string;
  prompt_id: string;
  is_interesting: boolean;
  is_priority: boolean;
  reason: string;
}

export interface Flight {
  id: number;
  title: string;
  link: string;
  price: string | null;
  description: string | null;
  publication_date: string;
  created_by: string;
  evaluations: FlightEvaluation[];
}

const FlightCard = ({ flight }: { flight: Flight }) => {
  const [formattedDate, setFormattedDate] = React.useState('');

  React.useEffect(() => {
    setFormattedDate(new Intl.DateTimeFormat('pl-PL', {
      day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit'
    }).format(new Date(flight.publication_date)));
  }, [flight.publication_date]);

  // Sortujemy oceny: priorytetowe i interesujące na górę
  const sortedEvaluations = [...flight.evaluations].sort((a, b) =>
    (Number(b.is_interesting) - Number(a.is_interesting))
  );

  const interestingCount = flight.evaluations.filter(e => e.is_interesting).length;
  const primaryEval = sortedEvaluations[0]; // Pobieramy pierwszą ocenę do nagłówka

  const aiBoxRef = React.useRef<HTMLDivElement>(null);

  return (
    <div className="deal-card group">

      {/* 1. NAGŁÓWEK: TYTUŁ + CENA */}
      <h3 className="card-title">
        <a href={flight.link} target="_blank" rel="noopener noreferrer" className="full-cover-link">
          <span className="sr-only">Sprawdź lot</span>
        </a>
        <span className="card-title-text">{flight.title}</span>
      </h3>

      <div className="card-price">
        {flight.price || ''}
      </div>

      {/* Brak obrazka (zgodnie z wymaganiami), od razu przechodzimy do AI */}

      {/* 2. ANALIZA AI (MULTI) */}
      <div className="ai-wrapper">
        <div
          className="ai-box"
          ref={aiBoxRef}
          onMouseLeave={() => { if (aiBoxRef.current) aiBoxRef.current.scrollTop = 0; }}>

          {/* FLEX CONTAINER: Tytuł + Primary Header */}
          <div className="ai-box-header-wrapper">
            <div className="ai-box-title">
              <Bot className="w-4 h-4" />
              <span>Analiza AI ({interestingCount}/{flight.evaluations.length})</span>
            </div>

            {/* Renderujemy nagłówek pierwszej oceny tutaj, aby był w jednej linii z tytułem */}
            {primaryEval && (
              <div className="ai-eval-header primary">
                <span>{primaryEval.strategy_id || 'AI'}</span>
                {primaryEval.is_interesting && <CheckCircle />}
                {primaryEval.is_priority && <Zap style={{ color: '#fbbf24' }} />}
              </div>
            )}
          </div>

          {/* Lista ocen wewnątrz ai-box-text */}
          <div className="space-y-3">
            {sortedEvaluations.map((evalItem, idx) => (
              <div key={idx} className={!evalItem.is_interesting ? 'opacity-60' : ''}>
                {/* Dla pierwszego elementu nie renderujemy już nagłówka (jest wyżej), tylko sam tekst */}
                {idx > 0 && (
                  <div className="ai-eval-header">
                    <span>{evalItem.strategy_id || 'AI'}</span>
                    {evalItem.is_interesting && <CheckCircle />}
                    {evalItem.is_priority && <Zap style={{ color: '#fbbf24' }} />}
                  </div>
                )}
                <p className="ai-box-text">
                  {evalItem.reason}
                </p>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="card-desc-small">
        {flight.description || ''}
      </div>

      {/* 3. STOPKA */}
      <div className="card-footer">
        <a
          href={flight.link}
          target="_blank"
          className="btn-action"
        >
          SPRAWDŹ LOT
          <Plane className="ml-2 w-4 h-4 opacity-70 group-hover/btn:opacity-100 transition-opacity" />
        </a>

        <div className="card-meta-row">
          <span className="card-meta-item">
            {flight.created_by}
          </span>
          <span className="card-meta-item">
            {formattedDate}
          </span>
        </div>
      </div>
    </div>
  );
};

export default FlightCard;