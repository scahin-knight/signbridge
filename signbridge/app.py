from __future__ import annotations

import os
from functools import wraps
from typing import Any, Dict

from flask import Flask, Response, jsonify, redirect, render_template, request, session, url_for
from flask_cors import CORS
from werkzeug.security import check_password_hash, generate_password_hash

from db import get_leaderboard, get_user_by_email, get_user_by_username, init_db, ensure_progress_for_user, update_progress_after_attempt
from gesture import predict_abc
from isl_content import UNLOCK_ORDER, get_categories, get_clues_by_category, get_gesture_items_by_category, get_gestures_by_category
from models import User, db
from reference_images import get_reference_from_commons


def create_app() -> Flask:
    app = Flask(__name__, static_folder="static", template_folder="templates")
    app.secret_key = os.environ.get("SIGNBRIDGE_SECRET", "dev-secret-change-me")

    app.config["SQLALCHEMY_DATABASE_URI"] = "sqlite:///" + os.path.join(os.path.dirname(__file__), "database.db")
    app.config["SQLALCHEMY_TRACK_MODIFICATIONS"] = False
    CORS(app)

    init_db(app)

    def login_required(fn):
        @wraps(fn)
        def wrapper(*args, **kwargs):
            if not session.get("user_id"):
                return redirect(url_for("login_page"))
            return fn(*args, **kwargs)

        return wrapper

    @app.get("/")
    def home():
        return render_template("index.html", user_id=session.get("user_id"))

    @app.get("/login")
    def login_page():
        if session.get("user_id"):
            return redirect(url_for("practice_page"))
        return render_template("login.html")

    @app.post("/logout")
    def logout():
        session.clear()
        return redirect(url_for("home"))

    @app.get("/practice")
    @login_required
    def practice_page():
        return render_template("practice.html")

    @app.get("/lessons")
    def lessons_page():
        return render_template("lessons.html", user_id=session.get("user_id"))

    @app.get("/learn")
    def learn_page_or_api():
        """
        If format=json, return categories JSON. Otherwise render the Learn page.
        """
        if request.args.get("format") == "json":
            categories = get_categories()
            return jsonify({"ok": True, "categories": categories, "unlock_order": UNLOCK_ORDER})
        return render_template("learn.html", user_id=session.get("user_id"))

    @app.get("/lesson")
    def lesson_page():
        category = (request.args.get("category") or "alphabets").strip()
        return render_template("lesson.html", user_id=session.get("user_id"), category=category)

    @app.get("/lesson/<category>")
    def lesson_api(category: str):
        if request.args.get("format") != "json":
            return redirect(url_for("lesson_page", category=category))
        items = (get_gesture_items_by_category().get(category) or [])
        clues = (get_clues_by_category().get(category) or {})
        return jsonify({"ok": True, "category": category, "gestures": items, "clues": clues})

    @app.get("/practice/<category>")
    @login_required
    def practice_category(category: str):
        return redirect(url_for("practice_page", category=category))

    @app.get("/reference-image")
    def reference_image():
        """
        Generates a simple (license-safe) SVG reference card for any gesture.
        This avoids downloading copyrighted images while still showing a usable reference placeholder.
        """
        category = (request.args.get("category") or "alphabets").strip()
        gesture = (request.args.get("gesture") or "").strip()
        title = f"{category} • {gesture}" if gesture else category

        svg = f"""<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" width="900" height="520" viewBox="0 0 900 520">
  <defs>
    <linearGradient id="g" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="#7c3aed" stop-opacity="0.95"/>
      <stop offset="1" stop-color="#22c55e" stop-opacity="0.85"/>
    </linearGradient>
  </defs>
  <rect x="20" y="20" rx="28" ry="28" width="860" height="480" fill="rgba(17,28,54,0.92)" stroke="rgba(255,255,255,0.12)" stroke-width="2"/>
  <rect x="44" y="44" rx="22" ry="22" width="812" height="86" fill="url(#g)" opacity="0.22" />
  <text x="70" y="98" font-family="Segoe UI, Arial, sans-serif" font-size="34" fill="#e5e7eb" font-weight="800">Reference</text>
  <text x="70" y="148" font-family="Segoe UI, Arial, sans-serif" font-size="26" fill="#a7b0c0">{title}</text>

  <rect x="60" y="190" rx="26" ry="26" width="780" height="260" fill="rgba(255,255,255,0.04)" stroke="rgba(255,255,255,0.14)" stroke-dasharray="8 10" stroke-width="2"/>
  <text x="450" y="330" text-anchor="middle" font-family="Segoe UI, Arial, sans-serif" font-size="86" fill="#e5e7eb">🖐️</text>
  <text x="450" y="402" text-anchor="middle" font-family="Segoe UI, Arial, sans-serif" font-size="18" fill="#a7b0c0">
    Add real gesture photos later (this placeholder is generated locally).
  </text>
</svg>
"""
        return Response(svg, mimetype="image/svg+xml")

    @app.get("/reference-external")
    def reference_external():
        """
        Redirects to an open-licensed reference image (Wikimedia Commons) if found.
        Falls back to the locally generated SVG placeholder.
        """
        category = (request.args.get("category") or "alphabets").strip()
        gesture = (request.args.get("gesture") or "").strip()
        # Prefer locally provided reference images if present:
        # static/refs/<category>/<gesture>.png|jpg|jpeg|webp|svg
        safe_cat = "".join(ch for ch in category.lower() if ch.isalnum() or ch in {"_", "-"})
        safe_g = "".join(ch for ch in gesture if ch.isalnum() or ch in {"_", "-", " "}).strip().replace(" ", "_")
        for ext in ("png", "jpg", "jpeg", "webp", "svg"):
            rel = os.path.join("refs", safe_cat, f"{safe_g}.{ext}")
            abs_path = os.path.join(app.static_folder, rel)
            if os.path.exists(abs_path):
                return redirect(url_for("static", filename=rel), code=302)

        meta = get_reference_from_commons(category, gesture)
        if meta and meta.image_url:
            return redirect(meta.image_url, code=302)
        return redirect(url_for("reference_image", category=category, gesture=gesture), code=302)

    @app.get("/reference-meta")
    def reference_meta():
        category = (request.args.get("category") or "alphabets").strip()
        gesture = (request.args.get("gesture") or "").strip()
        meta = get_reference_from_commons(category, gesture)
        if not meta:
            return jsonify({"ok": True, "found": False})
        return jsonify(
            {
                "ok": True,
                "found": True,
                "title": meta.title,
                "page_url": meta.page_url,
                "license": meta.license_short,
            }
        )

    @app.get("/isl-generated")
    def isl_generated():
        """
        Generates a per-gesture vector hint image (SVG).
        Used as a fallback when no local dataset image exists.
        """
        category = (request.args.get("category") or "alphabets").strip()
        gesture = (request.args.get("gesture") or "").strip()
        title = gesture or "Gesture"

        # Category accent color (simple mapping).
        accents = {
            "alphabets": ("#7c3aed", "#22c55e"),
            "numbers": ("#22c55e", "#06b6d4"),
            "common_words": ("#60a5fa", "#7c3aed"),
            "people_relationships": ("#fb7185", "#60a5fa"),
            "food_daily_needs": ("#fb923c", "#22c55e"),
            "education_school": ("#06b6d4", "#7c3aed"),
            "action_words": ("#f59e0b", "#22c55e"),
            "emotions": ("#ef4444", "#fb7185"),
            "question_words": ("#6366f1", "#06b6d4"),
            "sentence_formation": ("#94a3b8", "#22c55e"),
        }
        c1, c2 = accents.get(category, ("#7c3aed", "#22c55e"))

        # A deterministic “variant” based on text (so images look slightly different per gesture).
        seed = sum(ord(ch) for ch in (category + "::" + gesture)) % 6
        palm = ["🖐️", "✋", "🤚", "🖖", "🫱", "🫲"][seed]

        svg = f"""<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" width="900" height="520" viewBox="0 0 900 520">
  <defs>
    <linearGradient id="g" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="{c1}" stop-opacity="0.95"/>
      <stop offset="1" stop-color="{c2}" stop-opacity="0.85"/>
    </linearGradient>
  </defs>
  <rect x="20" y="20" rx="28" ry="28" width="860" height="480" fill="rgba(17,28,54,0.92)" stroke="rgba(255,255,255,0.12)" stroke-width="2"/>
  <rect x="44" y="44" rx="22" ry="22" width="812" height="86" fill="url(#g)" opacity="0.22" />
  <text x="70" y="98" font-family="Segoe UI, Arial, sans-serif" font-size="30" fill="#e5e7eb" font-weight="800">ISL Visual Hint</text>
  <text x="70" y="145" font-family="Segoe UI, Arial, sans-serif" font-size="22" fill="#a7b0c0">{category}</text>

  <rect x="60" y="180" rx="26" ry="26" width="780" height="290" fill="rgba(255,255,255,0.04)" stroke="rgba(255,255,255,0.14)" stroke-dasharray="8 10" stroke-width="2"/>
  <text x="450" y="320" text-anchor="middle" font-family="Segoe UI Emoji, Segoe UI, Arial, sans-serif" font-size="120" fill="#e5e7eb">{palm}</text>
  <text x="450" y="410" text-anchor="middle" font-family="Segoe UI, Arial, sans-serif" font-size="42" fill="#e5e7eb" font-weight="900">{title}</text>
  <text x="450" y="445" text-anchor="middle" font-family="Segoe UI, Arial, sans-serif" font-size="16" fill="#a7b0c0">Auto-generated vector placeholder — replace with real ISL dataset images.</text>
</svg>
"""
        return Response(svg, mimetype="image/svg+xml")

    @app.get("/dashboard")
    @login_required
    def dashboard_page():
        return render_template("dashboard.html")

    @app.post("/register")
    def register():
        data = request.form if request.form else (request.get_json(silent=True) or {})
        username = (data.get("username") or "").strip()
        email = (data.get("email") or "").strip()
        password = (data.get("password") or "").strip()

        if not username or not email or not password:
            return jsonify({"ok": False, "error": "All fields are required."}), 400
        if get_user_by_username(username):
            return jsonify({"ok": False, "error": "Username already taken."}), 409
        if get_user_by_email(email):
            return jsonify({"ok": False, "error": "Email already registered."}), 409

        user = User(username=username, email=email, password_hash=generate_password_hash(password))
        db.session.add(user)
        db.session.commit()

        ensure_progress_for_user(user.id)

        session["user_id"] = user.id
        return jsonify({"ok": True, "redirect": url_for("practice_page")})

    @app.post("/login")
    def login():
        data = request.form if request.form else (request.get_json(silent=True) or {})
        email = (data.get("email") or "").strip()
        password = (data.get("password") or "").strip()

        user = get_user_by_email(email) if email else None
        if not user or not check_password_hash(user.password_hash, password):
            return jsonify({"ok": False, "error": "Invalid email or password."}), 401

        ensure_progress_for_user(user.id)
        session["user_id"] = user.id
        return jsonify({"ok": True, "redirect": url_for("practice_page")})

    @app.post("/predict")
    def predict():
        user_id = session.get("user_id")
        if not user_id:
            return jsonify({"ok": False, "error": "Unauthorized"}), 401

        payload: Dict[str, Any] = request.get_json(force=True)
        category = (payload.get("category") or "alphabets").strip()
        expected = (payload.get("expected") or "").strip().upper()
        landmarks = payload.get("landmarks") or []

        # Only A/B/C are truly recognized by the current placeholder classifier.
        # For other categories, we simulate predictions to keep the learning flow functional.
        if category == "alphabets" and expected in {"A", "B", "C"}:
            pred, scores = predict_abc(landmarks)
            correct = pred.predicted == expected
            predicted = pred.predicted
            confidence = float(pred.confidence)
            suggestion = pred.suggestion
        else:
            gestures = get_gestures_by_category().get(category) or []
            predicted = expected if expected else (gestures[0] if gestures else "?")
            confidence = 0.55
            correct = bool(expected) and predicted == expected
            scores = {"A": 0.0, "B": 0.0, "C": 0.0}
            suggestion = "Practice module is enabled. Advanced recognition can be added later."

        return jsonify(
            {
                "ok": True,
                "category": category,
                "expected": expected,
                "predicted": predicted,
                "correct": bool(correct),
                "confidence": float(confidence),
                "suggestion": suggestion,
                "scores": scores,
            }
        )

    @app.get("/progress")
    def progress_get():
        user_id = session.get("user_id")
        if not user_id:
            return jsonify({"ok": False, "error": "Unauthorized"}), 401

        progress = ensure_progress_for_user(user_id)
        # Optional category query for per-category stats.
        category = (request.args.get("category") or "").strip()

        return jsonify(
            {
                "ok": True,
                "score": progress.score,
                "level": progress.level,
                "accuracy": progress.accuracy,
                "completed_lessons": progress.completed_lessons,
                "total_attempts": progress.total_attempts,
                "correct_attempts": progress.correct_attempts,
                "category": category or None,
                "accuracy_per_category": progress.accuracy_per_category,
                "unlocked_categories": progress.unlocked_categories,
                "badges": progress.badges,
            }
        )

    @app.post("/progress")
    def progress_post():
        user_id = session.get("user_id")
        if not user_id:
            return jsonify({"ok": False, "error": "Unauthorized"}), 401

        payload: Dict[str, Any] = request.get_json(force=True)
        attempt_correct = bool(payload.get("attempt_correct"))
        confidence = float(payload.get("confidence") or 0.0)
        category = (payload.get("category") or "alphabets").strip()

        progress = update_progress_after_attempt(
            user_id=user_id,
            attempt_correct=attempt_correct,
            confidence=confidence,
            category=category,
        )
        return jsonify(
            {
                "ok": True,
                "score": progress.score,
                "level": progress.level,
                "accuracy": progress.accuracy,
                "completed_lessons": progress.completed_lessons,
                "total_attempts": progress.total_attempts,
                "correct_attempts": progress.correct_attempts,
                "accuracy_per_category": progress.accuracy_per_category,
                "unlocked_categories": progress.unlocked_categories,
                "badges": progress.badges,
            }
        )

    @app.get("/leaderboard")
    def leaderboard():
        rows = get_leaderboard(limit=10)
        return jsonify(
            {
                "ok": True,
                "leaders": [
                    {"username": r[0], "score": int(r[1]), "accuracy": float(r[2]), "level": r[3]} for r in rows
                ],
            }
        )

    return app


app = create_app()

if __name__ == "__main__":
    port = int(os.environ.get("PORT", "5000"))
    app.run(host="0.0.0.0", port=port, debug=True)

