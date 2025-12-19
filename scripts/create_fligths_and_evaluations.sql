-- 1. Tabela Faktów: FLIGHTS
CREATE TABLE flights (
    id SERIAL PRIMARY KEY,
    link TEXT,
    title TEXT NOT NULL,
    description TEXT,                   -- Tagi 
    price TEXT,                         -- Opcjonalnie, jeśli parser wyciąga cenę - na przyszlość
    
    -- Metadane czasowe
    publication_date TIMESTAMP WITH TIME ZONE NOT NULL, -- Data z RSS
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    created_by TEXT NOT NULL,        -- Np. "Fly4free DealHunterAI" 
    
    -- Flagi operacyjne
    sent_to_email BOOLEAN DEFAULT FALSE -- Flaga dla przyszłego crona (wieczorne podsumowanie)
);

-- 2. Tabela Opinii: FLIGHT_AI_EVALUATIONS
-- Przechowuje wyniki analizy z każdego modelu z osobna.
CREATE TABLE flight_ai_evaluations (
    id SERIAL PRIMARY KEY,
    flight_id INTEGER REFERENCES flights(id) ON DELETE CASCADE,
    
    -- Metadane Strategii (z GAS Active Strategies)
    strategy_id TEXT NOT NULL,         -- Np. "MAIN_GROQ", "MAIN_GEMINI"
    model_id TEXT NOT NULL,           -- Np. "GROQ_QWEN3_32B"
    prompt_id TEXT NOT NULL,            -- Np. "USER_LOGIC_PROMPT"
    
    -- Wyniki Analizy
    is_interesting BOOLEAN NOT NULL,
    is_priority BOOLEAN DEFAULT FALSE,       -- Priorytet
    reason TEXT,                        -- Uzasadnienie modelu
    
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- 3. Indeksy dla wydajności
CREATE INDEX idx_flights_pub_date ON flights(publication_date DESC);
CREATE INDEX idx_flights_sent ON flights(sent_to_email) WHERE sent_to_email = FALSE;
CREATE INDEX idx_evals_flight_id ON flight_ai_evaluations(flight_id);