-- Cloud Defender: Alien Fleet — PostgreSQL Schema
-- (Database is still named data_vault so your saved battle logs keep working.)
-- Note: the column 'escaped' now simply means "Planet Nimbus was saved" (score >= 70%).
-- Run once after creating the database:
--   createdb data_vault
--   psql -d data_vault -f backend/setup_db.sql

CREATE TABLE IF NOT EXISTS game_results (
    id SERIAL PRIMARY KEY,
    player_label VARCHAR(60) NOT NULL DEFAULT 'Star Pilot',
    topic_mode VARCHAR(60) NOT NULL,
    score INTEGER NOT NULL,
    total_questions INTEGER NOT NULL,
    elapsed_seconds INTEGER NOT NULL,
    escaped BOOLEAN NOT NULL DEFAULT FALSE,
    weak_topics JSONB NOT NULL DEFAULT '[]'::jsonb,
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW()
);
