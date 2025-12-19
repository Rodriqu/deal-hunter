'use client';

import React from 'react';
import { Bot, ExternalLink, Tag } from 'lucide-react';

export type Deal = {
    id: number;
    link: string;
    title: string;
    description: string;
    price: string;
    reason: string;
    imgSrc: string | null;
    source: string;
    pubDate: string;
};

const DealCard = ({ deal }: { deal: Deal }) => {
  const formattedDate = new Intl.DateTimeFormat('pl-PL', {
     day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit'
  }).format(new Date(deal.pubDate));

  const aiBoxRef = React.useRef<HTMLDivElement>(null);

  return (
    <div className="deal-card group">
      <h3 className="card-title">
          <a href={deal.link} target="_blank" rel="noopener noreferrer" className="full-cover-link">
            <span className="sr-only">Przejdź do oferty</span>
          </a>
          <span className="card-title-text">{deal.title}</span>
      </h3>
      <div className="card-price">
          {deal.price}
      </div>
      <div className="deal-image-container">
          <a href={deal.link} target="_blank" rel="noopener noreferrer" className="full-cover-link" />
          {deal.imgSrc ? (
                <img 
                    src={deal.imgSrc} 
                    alt={deal.title} 
                    className="max-h-full max-w-full object-contain transition-transform duration-500 group-hover:scale-110 relative z-0" 
                />
            ) : (
                <Tag className="text-gray-300 w-16 h-16 relative z-0" />
            )}
      </div>
      <div className="ai-wrapper">
        <div 
          className="ai-box"
          ref={aiBoxRef}
          onMouseLeave={() => { if (aiBoxRef.current) aiBoxRef.current.scrollTop = 0; }}
        >
          <div className="ai-box-title">
              <Bot className="w-4 h-4" />
              <span>Analiza AI</span>
          </div>
          <p className="ai-box-text">
              {deal.reason}
          </p>
        </div>
      </div>
      <div className="card-desc-small">
        {deal.description}
      </div>
      <div className="card-footer">
         <a 
            href={deal.link} 
            target="_blank"
            className="btn-action"
         >
            PRZEJDŹ DO OKAZJI 
            <ExternalLink className="ml-2 w-4 h-4 opacity-70 group-hover/btn:opacity-100 transition-opacity" />
         </a>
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

export default DealCard;
