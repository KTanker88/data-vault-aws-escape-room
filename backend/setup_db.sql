-- Cloud Defender: Alien Fleet — PostgreSQL Schema
-- Run once after creating the database:
--   createdb cloud_defender
--   psql -d cloud_defender -f backend/setup_db.sql
-- Note: the column 'escaped' means "Planet Nimbus was saved" (score >= 70%).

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
