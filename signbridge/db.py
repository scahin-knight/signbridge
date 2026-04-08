from __future__ import annotations

import json
from typing import Optional

from sqlalchemy import func

from models import Progress, User, db
from isl_content import UNLOCK_ORDER


def init_db(app) -> None:
    db.init_app(app)
    with app.app_context():
        db.create_all()
        _migrate_progress_table()


def _table_columns(table: str):
    rows = db.session.execute(db.text(f"PRAGMA table_info({table})")).fetchall()
    return {r[1] for r in rows}  # name at index 1


def _migrate_progress_table() -> None:
    """
    Lightweight migration for SQLite.
    We only ADD columns so existing installs keep working.
    """
    cols = _table_columns("progress")
    alters = []
    if "category" not in cols:
        alters.append("ALTER TABLE progress ADD COLUMN category VARCHAR(64) NOT NULL DEFAULT 'all'")
    if "accuracy_per_category" not in cols:
        alters.append("ALTER TABLE progress ADD COLUMN accuracy_per_category TEXT NOT NULL DEFAULT '{}'")
    if "unlocked_categories" not in cols:
        alters.append("ALTER TABLE progress ADD COLUMN unlocked_categories TEXT NOT NULL DEFAULT '[\"alphabets\"]'")
    if "badges" not in cols:
        alters.append("ALTER TABLE progress ADD COLUMN badges TEXT NOT NULL DEFAULT '[]'")

    for sql in alters:
        db.session.execute(db.text(sql))
    if alters:
        db.session.commit()


def get_user_by_email(email: str) -> Optional[User]:
    return User.query.filter(func.lower(User.email) == email.lower()).first()


def get_user_by_username(username: str) -> Optional[User]:
    return User.query.filter(func.lower(User.username) == username.lower()).first()


def ensure_progress_for_user(user_id: int) -> Progress:
    progress = Progress.query.filter_by(user_id=user_id).first()
    if progress:
        return progress
    progress = Progress(user_id=user_id)
    progress.unlocked_categories = json.dumps(["alphabets"])
    progress.accuracy_per_category = "{}"
    progress.badges = "[]"
    db.session.add(progress)
    db.session.commit()
    return progress


def compute_level(score: int) -> str:
    return "Intermediate" if score >= 200 else "Beginner"


def _safe_json_loads(value: str, default):
    try:
        return json.loads(value) if value else default
    except Exception:
        return default


def _unlock_next_if_needed(progress: Progress) -> None:
    unlocked = _safe_json_loads(progress.unlocked_categories, ["alphabets"])
    unlocked_set = set(unlocked)

    # Unlock next category when "lessons" for current unlocked categories reach a small threshold.
    # Heuristic: when a category has completed_lessons >= 1, unlock the next.
    per_cat = _safe_json_loads(progress.accuracy_per_category, {})

    def cat_completed(cat_id: str) -> bool:
        stats = per_cat.get(cat_id) or {}
        return int(stats.get("completed_lessons") or 0) >= 1

    for i, cat in enumerate(UNLOCK_ORDER):
        if cat in unlocked_set and cat_completed(cat):
            if i + 1 < len(UNLOCK_ORDER):
                unlocked_set.add(UNLOCK_ORDER[i + 1])

    progress.unlocked_categories = json.dumps([c for c in UNLOCK_ORDER if c in unlocked_set])


def _award_badges_if_needed(progress: Progress) -> None:
    badges = _safe_json_loads(progress.badges, [])
    badges_set = set(badges)
    per_cat = _safe_json_loads(progress.accuracy_per_category, {})

    alpha = per_cat.get("alphabets") or {}
    if int(alpha.get("completed_lessons") or 0) >= 2:
        badges_set.add("Alphabet Master")

    if progress.accuracy >= 85.0 and progress.total_attempts >= 10:
        badges_set.add("Quick Learner")

    progress.badges = json.dumps(sorted(badges_set))


def update_progress_after_attempt(
    *,
    user_id: int,
    attempt_correct: bool,
    confidence: float,
    category: str = "alphabets",
) -> Progress:
    progress = ensure_progress_for_user(user_id)

    progress.total_attempts += 1
    if attempt_correct:
        progress.correct_attempts += 1

        points = int(round(10 * max(0.1, min(1.0, confidence))))
        progress.score += points

        if progress.correct_attempts % 5 == 0:
            progress.completed_lessons += 1

    progress.accuracy = (progress.correct_attempts / progress.total_attempts) * 100.0 if progress.total_attempts else 0.0
    progress.level = compute_level(progress.score)

    # Per-category stats stored in JSON.
    category = (category or "alphabets").strip()
    per_cat = _safe_json_loads(progress.accuracy_per_category, {})
    stats = per_cat.get(category) or {"score": 0, "total_attempts": 0, "correct_attempts": 0, "accuracy": 0.0, "completed_lessons": 0}

    stats["total_attempts"] = int(stats.get("total_attempts") or 0) + 1
    if attempt_correct:
        stats["correct_attempts"] = int(stats.get("correct_attempts") or 0) + 1
        stats["score"] = int(stats.get("score") or 0) + int(round(10 * max(0.1, min(1.0, confidence))))
        if stats["correct_attempts"] % 5 == 0:
            stats["completed_lessons"] = int(stats.get("completed_lessons") or 0) + 1

    stats["accuracy"] = (stats["correct_attempts"] / stats["total_attempts"]) * 100.0 if stats["total_attempts"] else 0.0
    per_cat[category] = stats
    progress.accuracy_per_category = json.dumps(per_cat)

    _unlock_next_if_needed(progress)
    _award_badges_if_needed(progress)

    db.session.add(progress)
    db.session.commit()
    return progress


def get_leaderboard(limit: int = 10):
    return (
        db.session.query(User.username, Progress.score, Progress.accuracy, Progress.level)
        .join(Progress, Progress.user_id == User.id)
        .order_by(Progress.score.desc())
        .limit(limit)
        .all()
    )

