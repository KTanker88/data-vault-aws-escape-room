"""Cloud Defender: Alien Fleet — Flask + PostgreSQL JSON API.

Runs 100% locally with zero AWS credentials or external APIs.
"""
from datetime import datetime, timezone
import os
import random
import time

from flask import Flask, jsonify, request
from flask_cors import CORS
from flask_sqlalchemy import SQLAlchemy
from sqlalchemy import text
from sqlalchemy.exc import OperationalError

from questions import FIGHTERS, QUESTIONS, ROOMS, TOPICS

app = Flask(__name__)

# Default connects cleanly to local PostgreSQL database 'cloud_defender'
app.config["SQLALCHEMY_DATABASE_URI"] = os.getenv(
    "DATABASE_URL", "postgresql+psycopg://localhost/cloud_defender"
)
app.config["SQLALCHEMY_TRACK_MODIFICATIONS"] = False
app.json.sort_keys = False

_raw_cors = os.getenv(
    "CORS_ORIGINS", "http://localhost:5175,http://127.0.0.1:5175"
)
ALLOWED_ORIGINS = [o.strip() for o in _raw_cors.split(",") if o.strip()]
CORS(app, origins=ALLOWED_ORIGINS)

db = SQLAlchemy(app)

VALID_TOPIC_SLUGS = {t["slug"] for t in TOPICS}
VALID_MODES = VALID_TOPIC_SLUGS | {"mixed"}
VALID_DIFFICULTIES = {f["id"] for f in FIGHTERS}
FIGHTERS_BY_ID = {f["id"]: f for f in FIGHTERS}


class GameResult(db.Model):
    __tablename__ = "game_results"

    id = db.Column(db.Integer, primary_key=True)
    player_label = db.Column(db.String(60), nullable=False, default="Star Pilot")
    topic_mode = db.Column(db.String(60), nullable=False)
    score = db.Column(db.Integer, nullable=False)
    total_questions = db.Column(db.Integer, nullable=False)
    elapsed_seconds = db.Column(db.Integer, nullable=False)
    escaped = db.Column(db.Boolean, nullable=False, default=False)
    weak_topics = db.Column(db.JSON, nullable=False, default=list)
    created_at = db.Column(
        db.DateTime(timezone=True),
        nullable=False,
        default=lambda: datetime.now(timezone.utc),
    )

    def to_dict(self):
        return {
            "id": self.id,
            "player_label": self.player_label,
            "topic_mode": self.topic_mode,
            "score": self.score,
            "total_questions": self.total_questions,
            "elapsed_seconds": self.elapsed_seconds,
            "escaped": self.escaped,
            "weak_topics": self.weak_topics or [],
            "created_at": self.created_at.isoformat() if self.created_at else None,
        }


def assign_waves(selected: list[dict]) -> list[dict]:
    """Spread selected questions cleanly across Wave 1, Wave 2, and Wave 3."""
    n = len(selected)
    if n == 0:
        return []

    # Distribute as evenly as possible (e.g., 5 -> [2, 2, 1], 6 -> [2, 2, 2], 9 -> [3, 3, 3], 12 -> [4, 4, 4])
    base = n // 3
    rem = n % 3
    wave_sizes = [
        base + (1 if rem >= 1 else 0),
        base + (1 if rem >= 2 else 0),
        base,
    ]
    # Guarantee Wave 3 always has at least 1 boss target when n >= 3
    if n >= 3 and wave_sizes[2] == 0:
        wave_sizes[0] -= 1
        wave_sizes[2] += 1

    wave_numbers = []
    for wave_idx, count in enumerate(wave_sizes, start=1):
        wave_numbers.extend([wave_idx] * count)

    enriched = []
    for idx, q in enumerate(selected):
        room_num = wave_numbers[idx] if idx < len(wave_numbers) else 3
        room_info = ROOMS[room_num - 1]
        item = dict(q)
        item["room_number"] = room_num
        item["room_name"] = room_info["name"]
        item["room_subtitle"] = room_info["subtitle"]
        enriched.append(item)
    return enriched


def build_room_questions(
    topic_slug: str, difficulty: str = "beginner", limit: int | None = None
) -> list[dict]:
    """Return difficulty-matched questions tagged with Wave 1, 2, or 3."""
    diff_pool = [q for q in QUESTIONS if q.get("difficulty") == difficulty]

    if topic_slug == "mixed":
        target = limit if limit in (6, 9, 12) else 9
        by_topic = {slug: [] for slug in VALID_TOPIC_SLUGS}
        for q in diff_pool:
            by_topic[q["topic"]].append(q)

        selected = []
        leftovers = []
        base_each = max(1, target // len(TOPICS))
        for slug in [t["slug"] for t in TOPICS]:
            pool = list(by_topic[slug])
            random.shuffle(pool)
            selected.extend(pool[:base_each])
            leftovers.extend(pool[base_each:])

        random.shuffle(leftovers)
        needed = max(0, target - len(selected))
        selected.extend(leftovers[:needed])
        random.shuffle(selected)
    else:
        pool = [q for q in diff_pool if q["topic"] == topic_slug]
        random.shuffle(pool)
        target = min(limit, len(pool)) if (limit and limit > 0) else len(pool)
        selected = pool[:target]

    return assign_waves(selected)


@app.route("/", methods=["GET"])
def root():
    return jsonify({
        "service": "cloud-defender-alien-fleet",
        "status": "ok",
        "endpoints": ["/api/health", "/api/topics", "/api/questions", "/api/results"],
    }), 200


@app.route("/api/health", methods=["GET"])
def health():
    db.session.execute(text("SELECT 1"))
    counts_by_difficulty = {
        d: sum(1 for q in QUESTIONS if q.get("difficulty") == d)
        for d in sorted(VALID_DIFFICULTIES)
    }
    return jsonify({
        "status": "healthy",
        "service": "cloud-defender-alien-fleet",
        "database": "connected",
        "question_count": len(QUESTIONS),
        "counts_by_difficulty": counts_by_difficulty,
    }), 200


@app.route("/api/topics", methods=["GET"])
def list_topics():
    counts = {t["slug"]: 0 for t in TOPICS}
    counts_by_diff = {
        t["slug"]: {f["id"]: 0 for f in FIGHTERS} for t in TOPICS
    }
    fighter_counts = {f["id"]: 0 for f in FIGHTERS}

    for q in QUESTIONS:
        slug = q["topic"]
        diff = q.get("difficulty", "beginner")
        counts[slug] += 1
        if diff in counts_by_diff[slug]:
            counts_by_diff[slug][diff] += 1
        if diff in fighter_counts:
            fighter_counts[diff] += 1

    topic_payload = []
    for t in TOPICS:
        row = dict(t)
        row["question_count"] = counts[t["slug"]]
        row["counts_by_difficulty"] = counts_by_diff[t["slug"]]
        topic_payload.append(row)

    fighter_payload = []
    for f in FIGHTERS:
        row = dict(f)
        row["question_count"] = fighter_counts[f["id"]]
        fighter_payload.append(row)

    return jsonify({
        "topics": topic_payload,
        "rooms": ROOMS,
        "fighters": fighter_payload,
        "total_questions": len(QUESTIONS),
    }), 200


@app.route("/api/questions", methods=["GET"])
def get_questions():
    topic = request.args.get("topic", "mixed").strip().lower()
    if topic not in VALID_MODES:
        return jsonify({"error": f"Unknown topic '{topic}'"}), 400

    difficulty = request.args.get("difficulty", "beginner").strip().lower()
    if difficulty not in VALID_DIFFICULTIES:
        return jsonify({"error": f"Unknown difficulty '{difficulty}'"}), 400

    raw_limit = request.args.get("limit")
    limit = None
    if raw_limit is not None:
        try:
            limit = int(raw_limit)
        except ValueError:
            return jsonify({"error": "limit must be an integer"}), 400

    clues = build_room_questions(topic, difficulty=difficulty, limit=limit)
    return jsonify({
        "topic_mode": topic,
        "difficulty": difficulty,
        "fighter": FIGHTERS_BY_ID[difficulty],
        "rooms": ROOMS,
        "total_questions": len(clues),
        "questions": clues,
    }), 200


@app.route("/api/results", methods=["GET", "POST"])
def handle_results():
    if request.method == "GET":
        rows = (
            GameResult.query.order_by(GameResult.created_at.desc())
            .limit(15)
            .all()
        )
        return jsonify([r.to_dict() for r in rows]), 200

    data = request.get_json(silent=True) or {}
    raw_mode = str(data.get("topic_mode", "")).strip().lower()
    difficulty = str(data.get("difficulty", "")).strip().lower()
    player_label = str(data.get("player_label", "Star Pilot")).strip() or "Star Pilot"

    if raw_mode not in VALID_MODES:
        return jsonify({"error": "Invalid topic_mode"}), 400
    if difficulty and difficulty not in VALID_DIFFICULTIES:
        return jsonify({"error": "Invalid difficulty"}), 400
    if len(player_label) > 60:
        return jsonify({"error": "player_label must be 60 characters or fewer"}), 400

    stored_mode = f"{raw_mode}:{difficulty}" if difficulty else raw_mode

    try:
        score = int(data.get("score"))
        total_questions = int(data.get("total_questions"))
        elapsed_seconds = int(data.get("elapsed_seconds", 0))
    except (TypeError, ValueError):
        return jsonify({"error": "score, total_questions, and elapsed_seconds must be integers"}), 400

    if total_questions <= 0 or score < 0 or score > total_questions or elapsed_seconds < 0:
        return jsonify({"error": "Invalid score or timer values"}), 400

    weak_topics = data.get("weak_topics", [])
    if not isinstance(weak_topics, list):
        return jsonify({"error": "weak_topics must be a list"}), 400
    clean_weak = [str(w) for w in weak_topics if str(w) in VALID_TOPIC_SLUGS]

    # Passing threshold: 70%+ defeats the alien fleet (matches CLF-C02 exam passing standard)
    escaped = (score / total_questions) >= 0.70

    result = GameResult(
        player_label=player_label,
        topic_mode=stored_mode,
        score=score,
        total_questions=total_questions,
        elapsed_seconds=elapsed_seconds,
        escaped=escaped,
        weak_topics=clean_weak,
    )
    db.session.add(result)
    db.session.commit()
    return jsonify(result.to_dict()), 201


def wait_and_init_db(retries: int = 12, delay: int = 2):
    """Wait for PostgreSQL to accept connections, then ensure tables exist."""
    for attempt in range(1, retries + 1):
        try:
            with app.app_context():
                db.session.execute(text("SELECT 1"))
                db.create_all()
                db.engine.dispose()
                return
        except OperationalError:
            if attempt == retries:
                raise
            print(f"Database not ready yet ({attempt}/{retries}); retrying in {delay}s...")
            time.sleep(delay)


wait_and_init_db()

if __name__ == "__main__":
    debug_mode = os.getenv("FLASK_DEBUG", "false").lower() in ("true", "1", "yes")
    host = os.getenv("FLASK_HOST", "127.0.0.1")
    app.run(host=host, port=5006, debug=debug_mode)
