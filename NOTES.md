# Data Vault: AWS Escape Room — Project Notes

## Day 4 AM plan

### 1. One-Sentence Product Idea
A beginner-friendly AWS Control Room escape game (**Data Vault: AWS Escape Room**) that teaches AWS Certified Cloud Practitioner (CLF-C02) topics through 3 unlockable rooms, plain-English concept explanations after every choice, and PostgreSQL-saved study results.

### 2. Five Must-Have Features (MVP)
1. **Home Screen with Topic Picker:** Choose any of the 4 CLF-C02 topics (*Cloud Concepts*, *Security & Identity*, *AWS Services, Pricing & Support*, *Well-Architected Framework & Review*) or start a **Mixed Escape Run** across all 4 topics.
2. **3-Room Escape Progression + Score + Simple Timer:** Solve clues across Room 1 (*Perimeter Airlock*), Room 2 (*Core Server Chamber*), and Room 3 (*Master Vault Console*) while tracking score and elapsed time.
3. **Teaching-First Feedback After Every Question:** Immediately show Right/Wrong, a plain-English lesson of the concept, why every single choice (A/B/C/D) is right or wrong, and a clickable official AWS CLF-C02 reference link.
4. **Final Vault Debrief Screen:** Show escaped/locked status, final score, time taken, and a topic-by-topic breakdown highlighting which topics to review next (with 1-click retry on weak topics).
5. **PostgreSQL Result History:** Save every completed game run into a local PostgreSQL `game_results` table (`POST /api/results`) and display recent saved runs (`GET /api/results`) without needing user accounts.

### 3. Three Non-Goals for Today
1. No user accounts, login, or authentication system.
2. No multiplayer, leaderboards, or external/paid AI/AWS API calls.
3. No Docker or AWS cloud deployment config unless requested later (runs cleanly locally on Ubuntu).

### 4. Main API Routes (Flask JSON API on `http://127.0.0.1:5006`)
- `GET /api/health` — Verify Flask and PostgreSQL connection.
- `GET /api/topics` — List all 4 CLF-C02 topics, descriptions, question counts, and official AWS doc links.
- `GET /api/questions?topic=<slug|mixed>` — Return the clues grouped across the 3 Escape Rooms (`6` clues for a single topic = 2 per room; `9` clues for a mixed round = 3 per room).
- `POST /api/results` — Validate and save a completed game result to PostgreSQL (`game_results` table).
- `GET /api/results` — Return the 15 most recent saved runs from PostgreSQL.

### 5. Main UI Screens (React + Vite on `http://localhost:5175`)
1. **Control Room Home Screen:** Pick a topic card or Mixed Run + view recent saved PostgreSQL runs.
2. **Active Escape Room Screen:** 3-room lock progress bar, live score & timer, clue card, 4 A/B/C/D options, and expandable plain-English teaching panel explaining every choice + AWS link.
3. **Final Results / Vault Debrief Screen:** Escape status, score & time, topic mastery bars with "Topics to Review" recommendations, and saved run history.

### 6. Risks & Things to Watch For
- **PostgreSQL local connection differences:** Different laptops use either peer auth (`postgresql+psycopg://localhost/data_vault`) or password auth (`postgresql+psycopg://postgres:postgres@localhost:5432/data_vault`). Mitigation: support `DATABASE_URL` env var with a clean local default and clear setup steps in `README.md`.
- **CORS blocking React → Flask:** Keep `ALLOWED_ORIGINS` explicitly scoped to `http://localhost:5175` and `http://127.0.0.1:5175` (never wildcard `*`).
- **Question accuracy:** All 24 questions are original scenarios written to match the 4 CLF-C02 domains and verified against the official AWS CLF-C02 Exam Guide.

---

## Demo Talking Points (Day 4 PM)
- **What it does:** Teaches AWS Certified Cloud Practitioner (CLF-C02) concepts by turning study review into a 3-room AWS Control Room escape game that explains *why* every wrong choice is wrong and saves run history to PostgreSQL.
- **How topics were shaped:** Mapped all 24 original clues directly across the 4 CLF-C02 domains (*Cloud Concepts*, *Security & Identity*, *Services, Pricing & Support*, *Well-Architected & Review*) with official AWS reference links beside every lesson.
- **One risk I watched for:** Scoped CORS + server-side validation on `POST /api/results` so bad scores or unknown topic modes are rejected cleanly with `400`, and zero AWS keys/paid APIs are ever touched.
