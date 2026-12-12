# Cloud Defender: Alien Fleet — Project Notes

## Day 4 AM plan

### 1. One-Sentence Product Idea
A beginner-friendly space-combat study game where you **save Planet Nimbus** from an alien invasion by answering AWS Certified Cloud Practitioner (CLF-C02) questions, with plain-English explanations after every answer and PostgreSQL-saved study results.

> Original idea was "Data Vault: AWS Escape Room" (3 locked rooms). The goal was changed to *saving a planet* so the story matches the space-battle gameplay. The folder name and the `data_vault` database name are kept so saved data and git history don't break.

### 2. Five Must-Have Features (MVP)
1. **Flight Deck Home Screen:** Choose a fighter jet (Beginner / Intermediate / Legend), then pick any of the 4 CLF-C02 topics or a **Mixed Run**.
2. **3 Alien Waves + Score + Timers:** Beat Wave 1 (Alien Raider Wing), Wave 2 (Heavy Assault Cruiser), and Wave 3 (Dreadnought Flagship) with a 40-second timer per question and 100% starting shields that regenerate after each wave.
3. **Teaching-First Feedback After Every Question:** Right/Wrong, a plain-English lesson, why every choice (A/B/C/D) is right or wrong, and an official AWS reference link.
4. **Battle Debrief Screen:** "Planet Nimbus Saved" (70%+ and ship survived) or "Still Under Attack", final score, time, and which topics to review (with 1-click retry).
5. **PostgreSQL Battle Logs:** Save every completed mission to the `game_results` table (`POST /api/results`) and show recent runs (`GET /api/results`), no accounts needed.

### 3. Three Non-Goals for Today
1. No user accounts, login, or authentication.
2. No multiplayer, leaderboards, or external/paid AI/AWS API calls.
3. No Docker or AWS deployment config (runs locally only).

### 4. Main API Routes (Flask JSON API on `http://127.0.0.1:5006`)
- `GET /api/health` — Verify Flask and PostgreSQL connection.
- `GET /api/topics` — Topics, fighter jets, question counts, and official AWS links.
- `GET /api/questions?topic=<slug|mixed>&difficulty=<beginner|intermediate|legend>&limit=<n>` — Difficulty-matched questions spread across the 3 alien waves.
- `POST /api/results` — Validate and save a completed mission to PostgreSQL.
- `GET /api/results` — The 15 most recent saved missions.

### 5. Main UI Screens (React + Vite on `http://localhost:5175`)
1. **Flight Deck:** Fighter Hangar (difficulty), mission launch, and recent battle logs.
2. **Battle Screen:** Live space battle, 40s timer, shield bars, wave progress, question card, and teaching panel.
3. **Battle Debrief:** Planet saved / not saved, score, time, topic breakdown, and replay buttons.

### 6. Risks & Things to Watch For
- **PostgreSQL local connection differences:** Peer auth vs password auth. Mitigation: `DATABASE_URL` env var with a clean local default.
- **CORS blocking React → Flask:** `ALLOWED_ORIGINS` is limited to `http://localhost:5175` and `http://127.0.0.1:5175` (no wildcard).
- **Question accuracy:** All 60 questions are original scenarios matched to the CLF-C02 domains and checked against the official exam guide.

---

## Demo Talking Points (Day 4 PM)
- **What it does:** A space-combat game where you save Planet Nimbus by answering AWS CLF-C02 questions. Your fighter jet picks the difficulty, and every answer teaches you why the other choices are wrong. Results are saved to PostgreSQL.
- **What I changed after the first generation:** Fixed the Python 3.14 dependency, rebranded from an escape room to a space battle (and later to a "save the planet" goal), grew 24 questions into a 60-question bank across 3 difficulty levels, and added a 40s timer, shields, and a realistic dogfight background.
- **One risk I watched for:** Scoped CORS and server-side validation on `POST /api/results` so bad scores or unknown modes get a clean `400`, and no AWS keys or paid APIs are used.

---

## Review Notes & Fixes After First Run

### What Looked Broken, Unclear, or Risky on First Test
1. **Python 3.14 dependency failure:** `psycopg[binary]==3.2.6` has no wheel for Python 3.14, so it was changed to `psycopg[binary]>=3.2.10`.
2. **Course-specific wording in the UI and docs:** Cleaned up so the app focuses on AWS CLF-C02 only.
3. **Known MVP limitation:** Questions live in Python files instead of a database table, and Flask's `/` returns `404` because routes live under `/api/*`.
4. **Leftover naming:** The folder, the `data_vault` database, and the `escaped` column keep their old names to avoid breaking saved data. The `escaped` column now means "planet saved".

### Focused Fixes & Evolution (original generated version is tagged `original-generated`)
- Rebranded to **Cloud Defender: Alien Fleet** with a mission to **save Planet Nimbus**.
- Realistic deep-space dogfight background (`SpaceBackdrop.jsx`) with jets, alien warships, meteors, and explosions.
- 3 selectable fighter jets (Viper Mk-I, Striker X-7, Titan Omega) = 3 difficulty levels, plus 3 escalating alien warships (`SpaceBattleArena.jsx`).
- 60 original CLF-C02 questions: 20 Beginner, 20 Intermediate, 20 Legend (5 per topic per level).
