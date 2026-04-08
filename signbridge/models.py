from __future__ import annotations

from datetime import datetime

from flask_sqlalchemy import SQLAlchemy

db = SQLAlchemy()


class User(db.Model):
    __tablename__ = "users"

    id = db.Column(db.Integer, primary_key=True)
    username = db.Column(db.String(80), unique=True, nullable=False)
    email = db.Column(db.String(120), unique=True, nullable=False, index=True)
    password_hash = db.Column(db.String(255), nullable=False)
    created_at = db.Column(db.DateTime, nullable=False, default=datetime.utcnow)

    progress = db.relationship("Progress", back_populates="user", uselist=False, cascade="all, delete-orphan")


class Progress(db.Model):
    __tablename__ = "progress"

    id = db.Column(db.Integer, primary_key=True)
    user_id = db.Column(db.Integer, db.ForeignKey("users.id"), nullable=False, unique=True, index=True)

    # Category-aware learning is stored in JSON fields to keep SQLite migrations simple.
    # This keeps the code MongoDB-pluggable later (store the same dicts in a document).
    category = db.Column(db.String(64), nullable=False, default="all")
    accuracy_per_category = db.Column(db.Text, nullable=False, default="{}")
    unlocked_categories = db.Column(db.Text, nullable=False, default='["alphabets"]')
    badges = db.Column(db.Text, nullable=False, default="[]")

    score = db.Column(db.Integer, nullable=False, default=0)
    level = db.Column(db.String(32), nullable=False, default="Beginner")

    total_attempts = db.Column(db.Integer, nullable=False, default=0)
    correct_attempts = db.Column(db.Integer, nullable=False, default=0)
    accuracy = db.Column(db.Float, nullable=False, default=0.0)
    completed_lessons = db.Column(db.Integer, nullable=False, default=0)

    updated_at = db.Column(db.DateTime, nullable=False, default=datetime.utcnow, onupdate=datetime.utcnow)

    user = db.relationship("User", back_populates="progress")

