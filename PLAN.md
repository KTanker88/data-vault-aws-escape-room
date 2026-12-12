# Cloud Defender: Alien Fleet — Implementation & AWS Deployment Plan

**Project:** Cloud Defender: Alien Fleet (AWS CLF-C02 Space Combat Study Game)  
**Repo:** `KTanker88/data-vault-aws-escape-room` *(kept 100% separate from the Week 3 School Directory project)*  
**Original Generated Baseline:** `git tag original-generated` (`cf58bd1`)

---

## 1. One-Sentence Idea
A beginner-friendly space-combat study game where players pilot fighter jets to **save Planet Nimbus** by answering **60 original AWS CLF-C02 exam questions**, backed by PostgreSQL and deployed on a 2-tier AWS Auto Scaling + Load Balancer architecture.

---

## 2. How Both Environments Work

### A. Local Development Mode (Free on Laptop)
- **React UI (`http://localhost:5175`):** Vite dev server talking to `http://127.0.0.1:5006`
- **Flask API (`http://127.0.0.1:5006`):** Python + SQLAlchemy serving 60 questions across 3 jets & 3 alien waves
- **PostgreSQL (`localhost:5432 / cloud_defender`):** Stores completed battle runs in `game_results`
- **Or Docker Compose (`http://localhost:8080`):** Runs `db` (`postgres:16-alpine` on `5434`), `backend` (`5006`), and `frontend` (`8080`)

### B. AWS Production Architecture (`us-west-1`)
- **Docker Hub Images:**
  - `ktanker88/cloud-defender-frontend:v1` (`node:22-alpine` → `nginx:alpine` on port `80`, built with `VITE_API_BASE_URL=""` so `/api/*` stays on the ALB domain)
  - `ktanker88/cloud-defender-backend:v1` (`python:3.12-slim` + `gunicorn` on port `5006`)
- **Application Load Balancer (`Danny-game-alb`):** Single public HTTP `:80` front door with Layer 7 path routing:
  - Rule `1` (`/api/*`) → **`Danny-game-api-tg`** (`HTTP:5006`, health check `/api/health`)
  - Default (`/`) → **`Danny-game-web-tg`** (`HTTP:80`, health check `/`)
- **Public Frontend ASG (`Danny-game-web-asg`):** `Min 2 / Desired 2 / Max 4` across `us-west-1a` & `us-west-1c` using `Danny-game-web-template` v2 (direct port `80` blocked by `Danny-game-web-sg`; acts as `ssh -A` jump host).
- **Private Backend ASG (`Danny-game-api-asg`):** `Min 2 / Desired 2 / Max 4` in private subnets (`10.0.2.0/24` & `10.0.4.0/24`, no public IPs) behind `Danny-game-api-sg` + `Danny-private-nacl` + `Danny-game-nat` NAT Gateway.
- **Private PostgreSQL EC2 (`Danny-game-db` at `10.0.2.187`):** No public IP; port `5432` reachable only from `Danny-game-api-sg` (`cloud_defender` database).

---

## 3. Key Architecture Decisions

1. **Zero External APIs or Audio Downloads:** Procedural Web Audio synth (`gameAudio.js`) generates all music and laser SFX directly in the browser, keeping the app free and zero-credential.
2. **Relative `/api/*` Build Arg in Docker:** `frontend/Dockerfile` accepts `ARG VITE_API_BASE_URL=""`. Built with empty `""` for Docker Hub `:v1` so browsers on `Danny-game-alb` hit `/api/*` on port `80` of the ALB (and ALB Layer 7 sends it to port `5006` internally); built with `http://127.0.0.1:5006` only inside `docker-compose.yml` for local testing.
3. **Python 3.14 Compatibility:** Upgraded `psycopg[binary]` from `==3.2.6` to `>=3.2.10` (`5b21c3d`) and added `gunicorn>=23.0.0` for multi-worker production serving.
4. **Chained Least-Privilege Security Groups + Clean Outbound Rules:**
   - Inbound locks traffic strictly hop-by-hop (`0.0.0.0/0` → `alb-sg` → `web-sg:80` / `api-sg:5006` → `db-sg:5432`).
   - Outbound on `Danny-game-alb-sg` allows **both** `TCP 80` and `TCP 5006` (otherwise backend health checks time out); Outbound on EC2 SGs allows `All traffic 0.0.0.0/0` so instances can download Docker packages/images and SSH jump.
5. **No Unused Legacy Vault Files:** Replaced/removed all leftover vault/escape-room/Week 5 labels (`14e2fcd`) so all 25 tracked files belong strictly to **Cloud Defender: Alien Fleet**.

---

## 4. Risks & Mitigation

| Risk | Mitigation |
|---|---|
| `psycopg[binary]` missing wheels on Python 3.14 | Pinned `>=3.2.10` in `backend/requirements.txt` and `python:3.12-slim` in Docker. |
| Restrictive Outbound SG blocking ALB `:5006` or `dnf`/`docker pull` | Keep EC2 SG Outbound open (`0.0.0.0/0`), ALB Outbound open to both `:80` and `:5006`, and Private NACL Inbound rule `200` open for ephemeral `1024–65535`. |
| AWS ASG using older Launch Template v1 (`Empty User Data`) | Always set the updated Launch Template version as the **Default** version before running **Start instance refresh**. |
| Ongoing AWS hourly billing (`NAT Gateway`, `ALB`, `EC2`) | Tear down AWS in exact dependency order right after demoing (`ASGs` → `Danny-game-db` → `ALB` → `Target Groups` → `NAT Gateway` + `Release Elastic IP` → `Security Groups`). |
