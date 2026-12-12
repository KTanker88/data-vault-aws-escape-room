"""Data Vault: AWS Escape Room — Flask + PostgreSQL JSON API.

Runs 100% locally with zero AWS credentials or external APIs.
"""
from datetime import datetime, timezone
import os
import random

from flask import Flask, jsonify, request
from flask_cors import CORS
from flask_sqlalchemy import SQLAlchemy
from sqlalchemy import text

from questions import QUESTIONS, ROOMS, TOPICS

app = Flask(__name__)

# Default connects cleanly to local PostgreSQL database 'data_vault'
app.config["SQLALCHEMY_DATABASE_URI"] = os.getenv(
    "DATABASE_URL", "postgresql+psycopg://localhost/data_vault"
)
app.config["SQLALCHEMY_TRACK_MODIFICATIONS"] = False
app.json.sort_keys = False

ALLOWED_ORIGINS = [
    "http://localhost:5175",
    "http://127.0.0.1:5175",
]
CORS(app, origins=ALLOWED_ORIGINS)

db = SQLAlchemy(app)

VALID_TOPIC_SLUGS = {t["slug"] for t in TOPICS}
VALID_MODES = VALID_TOPIC_SLUGS | {"mixed"}


class GameResult(db.Model):
    __tablename__ = "game_results"

    id = db.Column(db.Integer, primary_key=True)
    player_label = db.Column(db.String(60), nullable=False, default="Vault Agent")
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


def build_room_questions(topic_slug: str) -> list[dict]:
    """Return questions tagged with room_number (1, 2, or 3)."""
    if topic_slug == "mixed":
        # Pick 9 clues spread evenly across all 4 Week 5 topics (at least 2 per topic)
        by_topic = {slug: [] for slug in VALID_TOPIC_SLUGS}
        for q in QUESTIONS:
            by_topic[q["topic"]].append(q)

        selected = []
        leftovers = []
        for slug in [t["slug"] for t in TOPICS]:
            pool = list(by_topic[slug])
            random.shuffle(pool)
            selected.extend(pool[:2])
            leftovers.extend(pool[2:])

        random.shuffle(leftovers)
        selected.extend(leftovers[:1])
        random.shuffle(selected)
        per_room = 3
    else:
        selected = [q for q in QUESTIONS if q["topic"] == topic_slug]
        random.shuffle(selected)
        per_room = max(1, len(selected) // 3)

    enriched = []
    for idx, q in enumerate(selected):
        room_num = min(3, (idx // per_room) + 1)
        room_info = ROOMS[room_num - 1]
        item = dict(q)
        item["room_number"] = room_num
        item["room_name"] = room_info["name"]
        item["room_subtitle"] = room_info["subtitle"]
        enriched.append(item)
    return enriched


@app.route("/api/health", methods=["GET"])
def health():
    db.session.execute(text("SELECT 1"))
    return jsonify({
        "status": "healthy",
        "service": "data-vault-aws-escape-room",
        "database": "connected",
        "question_count": len(QUESTIONS),
    }), 200


@app.route("/api/topics", methods=["GET"])
def list_topics():
    counts = {t["slug"]: 0 for t in TOPICS}
    for q in QUESTIONS:
        counts[q["topic"]] += 1

    payload = []
    for t in TOPICS:
        row = dict(t)
        row["question_count"] = counts[t["slug"]]
        payload.append(row)
    return jsonify({"topics": payload, "rooms": ROOMS}), 200


@app.route("/api/questions", methods=["GET"])
def get_questions():
    topic = request.args.get("topic", "mixed").strip().lower()
    if topic not in VALID_MODES:
        return jsonify({"error": f"Unknown topic '{topic}'"}), 400

    clues = build_room_questions(topic)
    return jsonify({
        "topic_mode": topic,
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
    topic_mode = str(data.get("topic_mode", "")).strip().lower()
    player_label = str(data.get("player_label", "Vault Agent")).strip() or "Vault Agent"

    if topic_mode not in VALID_MODES:
        return jsonify({"error": "Invalid topic_mode"}), 400
    if len(player_label) > 60:
        return jsonify({"error": "player_label must be 60 characters or fewer"}), 400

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

    # Passing threshold: 70%+ unlocks the Data Vault (matches CLF-C02 exam passing standard!)
    escaped = (score / total_questions) >= 0.70

    result = GameResult(
        player_label=player_label,
        topic_mode=topic_mode,
        score=score,
        total_questions=total_questions,
        elapsed_seconds=elapsed_seconds,
        escaped=escaped,
        weak_topics=clean_weak,
    )
    db.session.add(result)
    db.session.commit()
    return jsonify(result.to_dict()), 201


if __name__ == "__main__":
    with app.app_context():
        db.create_all()
    debug_mode = os.getenv("FLASK_DEBUG", "false").lower() in ("true", "1", "yes")
    app.run(host="127.0.0.1", port=5006, debug=debug_mode)
