# Cloud Defender: Alien Fleet — Project Notes

## Day 4 AM plan

### 1. One-Sentence Product Idea
A beginner-friendly space-combat study game where you **save Planet Nimbus** from an alien invasion by answering AWS Certified Cloud Practitioner (CLF-C02) questions, with plain-English explanations after every answer and PostgreSQL-saved study results.

> Note: the git history still preserves the `original-generated` tag (`cf58bd1`) from the earliest starter commit, while the live database (`cloud_defender`) and package names now use **Cloud Defender**.

### 2. Five Must-Have Features (MVP)
1. **Flight Deck Home Screen:** Pick your fighter jet from a dropdown (`Viper Mk-I` = Beginner, `Striker X-7` = Intermediate, `Titan Omega` = Legend), then pick any of the 4 CLF-C02 topics or a **Mixed Run** (with a toggle for local Web Audio music & sound effects).
2. **3 Alien Waves + Score + Timers:** Beat Wave 1 (Alien Raider Wing), Wave 2 (Heavy Assault Cruiser), and Wave 3 (Dreadnought Flagship) with a 40-second timer per question and 100% starting shields that regenerate after each wave.
3. **Teaching-First Feedback After Every Question:** Right/Wrong, a plain-English lesson, why every choice (A/B/C/D) is right or wrong, and an official AWS reference link.
4. **Battle Debrief Screen:** "Planet Nimbus Saved" (70%+ and ship survived) or "Still Under Attack", final score, time, and which topics to review (with 1-click retry).
5. **PostgreSQL Battle Logs:** Save every completed mission to the `game_results` table (`POST /api/results`) and show recent runs (`GET /api/results`), no accounts needed.

### 3. Three Non-Goals for the Core Game
1. No user accounts, login, or authentication.
2. No multiplayer, leaderboards, or external/paid AI/AWS API calls (Web Audio runs 100% inside the browser).
3. Keep the game repo completely separate from the Week 3 School Directory project (no mixing code or databases).

### 4. Main API Routes (Flask JSON API on `http://127.0.0.1:5006`)
- `GET /api/health` — Verify Flask and PostgreSQL connection.
- `GET /api/topics` — Topics, fighter jets, question counts, and official AWS links.
- `GET /api/questions?topic=<slug|mixed>&difficulty=<beginner|intermediate|legend>&limit=<n>` — Difficulty-matched questions spread across the 3 alien waves.
- `POST /api/results` — Validate and save a completed mission to PostgreSQL.
- `GET /api/results` — The 15 most recent saved missions.

### 5. Main UI Screens (React + Vite on `http://localhost:5175`)
1. **Flight Deck:** Fighter jet dropdown (sets difficulty), round size pills, topic cards, and recent PostgreSQL battle logs.
2. **Battle Screen:** Live space battle (`Viper Mk-I` / `Striker X-7` / `Titan Omega` vs 3 alien warships), 40s target timer, shield bars, wave progress, question card, teaching feedback panel, and local Web Audio shooting/music FX.
3. **Battle Debrief:** Planet Nimbus saved / still under attack, score, time, topic breakdown, and 1-click replay buttons.

### 6. Risks & Things to Watch For
- **PostgreSQL local connection differences:** Peer auth vs password auth. Mitigation: `DATABASE_URL` env var with a clean local default.
- **CORS blocking React → Flask:** `ALLOWED_ORIGINS` is limited to `http://localhost:5175` and `http://127.0.0.1:5175` (no wildcard).
- **Question accuracy:** All 60 questions are original scenarios matched to the CLF-C02 domains and checked against the official exam guide.

---

## Demo Talking Points (Day 4 PM — Matches `1-review-and-demo-lab.md` Part 2)
- **What the product does:** *Cloud Defender: Alien Fleet* teaches AWS Certified Cloud Practitioner (CLF-C02) topics through a 3-wave space battle where you save Planet Nimbus. Your fighter jet dropdown picks Easy, Mid, or Hard questions, and every answer pauses to explain *why* all 4 choices are right or wrong, then saves results to PostgreSQL.
- **What was generated first:** Point to `git tag original-generated` (`cf58bd1`) — an initial 24-question MVP generated at the start of Day 4 AM.
- **One change or rejection I made:**
  - *Caught & fixed a real bug:* Pinned `psycopg[binary]==3.2.6` failed to install on Python 3.14 (`cp314`), so I updated `backend/requirements.txt` to `psycopg[binary]>=3.2.10` (`5b21c3d`).
  - *Supervised product/scope changes:* Removed `"Week 5"` course labels, changed the story goal from an escape room to saving Planet Nimbus, expanded to 60 verified questions across 3 difficulty jets, replaced cartoonish visuals with a dogfight canvas, and kept procedural music/SFX 100% local in the browser (`gameAudio.js`, zero external APIs or audio downloads).
- **Live happy path:** Run Flask (`127.0.0.1:5006`) + React (`localhost:5175`), choose a Fighter Jet + callsign, launch a 6-question Mixed Run, answer right (laser fire + teaching lesson) and clear Wave 1 → see shields regenerate to `100%`, finish the battle, and confirm the new row appears in PostgreSQL Recent Battle Logs.
- **AWS Production Architecture Applied (`us-west-1`):** Deployed both Docker containers (`ktanker88/cloud-defender-frontend:v1` and `ktanker88/cloud-defender-backend:v1`) behind **`Danny-game-alb`** with Layer 7 path routing (`/` → `Danny-game-web-tg` HTTP:80, `/api/*` → `Danny-game-api-tg` HTTP:5006), Multi-AZ Auto Scaling Groups (`Min 2 / Desired 2 / Max 4`), a private PostgreSQL EC2 (`Danny-game-db` at `10.0.2.187`), **`Danny-game-nat`** NAT Gateway, **`Danny-private-nacl`**, and chained Security Groups (`Danny-game-alb-sg` → `Danny-game-web-sg` / `Danny-game-api-sg` → `Danny-game-db-sg`).
- **Two Real AWS Bugs Solved Live:**
  1. `Danny-game-alb-sg` Outbound only had `TCP 80`, causing `Danny-game-api-tg` health checks on `:5006` to show `Request timed out`. Adding Outbound `Custom TCP 5006 → Danny-game-api-sg` fixed backend connectivity immediately.
  2. `Danny-game-web-template` v1 lacked User Data and `Danny-game-web-sg` Outbound lacked HTTPS `443` (`0.0.0.0/0`) for `dnf`/`docker pull`. Setting Launch Template v2 as Default, opening Outbound to `All traffic`, and running an ASG Instance Refresh brought both public AZs healthy.
- **One risk I watched for:** Scoped CORS (`http://localhost:5175` / `127.0.0.1:5175`, no wildcard `*`) and server-side validation on `POST /api/results` so bad scores or unknown topic/difficulty values get rejected cleanly with `400`, with zero AWS credentials or external APIs used.
- **File I didn't write by hand (ready for instructor Q&A — `backend/app.py`):** Uses Flask + SQLAlchemy (`GameResult` model) connected to local PostgreSQL `cloud_defender`. `GET /api/questions` filters `QUESTIONS` by `difficulty`, shuffles per topic, and calls `assign_waves()` to split targets across Waves 1–3; `POST /api/results` checks bounds (`0 <= score <= total_questions`), calculates `escaped = (score / total_questions) >= 0.70`, commits to Postgres, and returns JSON.

---

## Review Notes & Fixes After First Run

### What Looked Broken, Unclear, or Risky on First Test
1. **Python 3.14 dependency failure:** `psycopg[binary]==3.2.6` has no wheel for Python 3.14, so it was changed to `psycopg[binary]>=3.2.10`.
2. **Course-specific wording in the UI and docs:** Cleaned up so the app focuses on AWS CLF-C02 only.
3. **Known MVP limitation:** Questions live in Python files instead of a database table, and Flask's `/` returns `404` because routes live under `/api/*`.
4. **Database naming:** Local PostgreSQL was migrated cleanly into `cloud_defender` (keeping the internal `escaped` boolean column on `game_results` meaning "Planet Nimbus saved").

### Focused Fixes & Evolution (original generated version is tagged `original-generated`)
- Rebranded to **Cloud Defender: Alien Fleet** with a mission to **save Planet Nimbus**.
- Realistic deep-space dogfight background (`SpaceBackdrop.jsx`) with jets, alien warships, meteors, and explosions.
- Fighter jet dropdown (`Viper Mk-I` / `Striker X-7` / `Titan Omega`) = 3 difficulty levels, plus 3 escalating alien warships (`SpaceBattleArena.jsx`) and Web Audio API music/laser SFX (`gameAudio.js`).
- 60 original CLF-C02 questions: 20 Beginner, 20 Intermediate, 20 Legend (5 per topic per level).
