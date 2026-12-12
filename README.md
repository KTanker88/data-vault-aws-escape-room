# Data Vault: AWS Escape Room

A beginner-friendly full-stack study game built with **Python + Flask**, **PostgreSQL**, and **React + Vite** to help you learn **Week 5 AWS Certified Cloud Practitioner (CLF-C02)** concepts.

You are inside a fictional AWS Control Room and must solve plain-English learning clues to unlock **3 rooms**:
1. **Room 1:** Perimeter Airlock
2. **Room 2:** Core Server Chamber
3. **Room 3:** Master Vault Console

After every single answer, the game teaches you the concept in plain English, explains **why every other choice is wrong**, and links directly to official AWS documentation. When you finish, your score, time, and weak topics are saved in your local **PostgreSQL** database.

> **Zero cloud cost & zero credentials:** This app runs 100% locally on your computer. It never uses AWS keys, paid services, or external APIs.

---

## Course Topics Covered (Week 5 CLF-C02)

1. **Day 1 — Cloud Concepts:** On-demand, elasticity vs. scalability, IaaS/PaaS/SaaS, Regions vs. Availability Zones vs. Edge Locations, CapEx vs. OpEx.
2. **Day 2 — Security & Identity:** Shared Responsibility Model, IAM users/groups/roles/MFA/least privilege, Shield vs. WAF vs. GuardDuty vs. Macie vs. Inspector, CloudTrail vs. AWS Config, AWS Organizations.
3. **Day 3 — AWS Services, Pricing & Support:** EC2 vs. Lambda, S3 vs. EBS, RDS vs. DynamoDB, On-Demand vs. Reserved vs. Spot vs. Savings Plans, Pricing Calculator vs. Cost Explorer vs. Budgets, AWS Support Plans.
4. **Day 4 — Well-Architected Framework & Review:** The 6 Pillars, AWS Well-Architected Tool vs. Trusted Advisor, Disaster Recovery models (Backup & Restore, Pilot Light, Warm Standby, Multi-Site).

---

## Official AWS CLF-C02 References

- [AWS Certified Cloud Practitioner (CLF-C02) Official Exam Guide (PDF)](https://d1.awsstatic.com/training-and-certification/docs-cloud-practitioner/AWS-Certified-Cloud-Practitioner_Exam-Guide.pdf)
- [AWS Global Infrastructure Overview](https://aws.amazon.com/about-aws/global-infrastructure/)
- [AWS Shared Responsibility Model](https://aws.amazon.com/compliance/shared-responsibility-model/)
- [AWS IAM Best Practices](https://docs.aws.amazon.com/IAM/latest/UserGuide/best-practices.html)
- [AWS Pricing Overview & Pricing Calculator](https://aws.amazon.com/pricing/)
- [AWS Support Plans Comparison](https://aws.amazon.com/premiumsupport/plans/)
- [AWS Well-Architected Framework (6 Pillars)](https://docs.aws.amazon.com/wellarchitected/latest/framework/welcome.html)

---

## Folder Map (What Lives Where)

| Path | Plain-English Purpose |
|---|---|
| `NOTES.md` | Your Day 4 AM implementation plan, non-goals, risks, and demo talking points. |
| `backend/app.py` | Flask JSON API (`http://127.0.0.1:5006`) that serves questions and saves results to PostgreSQL. |
| `backend/questions.py` | 24 original CLF-C02 learning clues (6 per topic) with plain-English lessons and per-choice explanations. |
| `backend/setup_db.sql` | SQL script to create the `game_results` table in PostgreSQL (also auto-created when Flask starts). |
| `frontend/src/App.jsx` | React Escape Room UI (`http://localhost:5175`): Home Screen, 3-Room Game, Teaching Feedback, and Results Debrief. |

---

## Step-by-Step Local Setup & Run Guide

### Step 1: Create the Local PostgreSQL Database (One Time)

Make sure PostgreSQL is running on your computer, then create the `data_vault` database:

```bash
createdb data_vault
psql -d data_vault -f backend/setup_db.sql
```

*(If your PostgreSQL requires a username/password, set `DATABASE_URL` before running Flask, for example: `export DATABASE_URL="postgresql+psycopg://postgres:postgres@localhost:5432/data_vault"`.)*

---

### Step 2: Start the Flask API Backend (Terminal 1)

```bash
cd backend
python3 -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
python app.py
```

When it starts, you will see Flask listening at **`http://127.0.0.1:5006`**.
You can verify it works by opening **http://127.0.0.1:5006/api/health** in your browser.

---

### Step 3: Start the React Frontend (Terminal 2)

Open a **second** terminal window:

```bash
cd frontend
npm install
npm run dev
```

Then open Chrome and go to: **http://localhost:5175**

---

## API Endpoints Summary

| Method & Path | What It Does |
|---|---|
| `GET /api/health` | Confirms Flask is running and connected to PostgreSQL. |
| `GET /api/topics` | Returns the 4 Week 5 topics, question counts, and official AWS links. |
| `GET /api/questions?topic=mixed` | Returns a 3-room set of clues (`topic=mixed` gives 9 clues; a single topic slug gives 6 clues). |
| `POST /api/results` | Saves a completed escape run (score, time, escaped status, weak topics) into PostgreSQL. |
| `GET /api/results` | Returns recent saved runs from PostgreSQL. |
