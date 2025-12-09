CREATE TABLE deals (
    id SERIAL PRIMARY KEY,
    link TEXT NOT NULL, 
    
    title TEXT NOT NULL,
    description TEXT, 
    price TEXT,       -- MVP: "275,09zł"
    img_src TEXT,
    source TEXT,      -- Np. "Amazon.pl"
    
    -- Sekcja AI
    reason TEXT,
    
    -- Metadane
    publication_date TIMESTAMP WITH TIME ZONE NOT NULL, -- Obsługa stref czasowych z RSS
    created_by TEXT,  -- Np. "GAS-Worker-1"
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- 1. Żeby szybko sortować od najnowszych (najczęstsze zapytanie)
CREATE INDEX idx_deals_pub_date ON deals(publication_date DESC);