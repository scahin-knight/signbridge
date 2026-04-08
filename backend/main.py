from fastapi import FastAPI, HTTPException, Depends
from fastapi.middleware.cors import CORSMiddleware
from passlib.context import CryptContext
from jose import jwt
from datetime import datetime, timedelta
from typing import List

from database import get_db
from models import (
    UserCreate, UserLogin, UserResponse,
    ProgressCreate, ProgressResponse, LessonInfo
)

# App setup
app = FastAPI(title="SignBridge API", version="1.0.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Auth config
SECRET_KEY = "signbridge-secret-key-change-in-production"
ALGORITHM = "HS256"
ACCESS_TOKEN_EXPIRE_HOURS = 24

pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")

def create_token(user_id: int, username: str) -> str:
    expire = datetime.utcnow() + timedelta(hours=ACCESS_TOKEN_EXPIRE_HOURS)
    return jwt.encode(
        {"sub": str(user_id), "username": username, "exp": expire},
        SECRET_KEY,
        algorithm=ALGORITHM,
    )

def get_current_user(token: str) -> dict:
    try:
        # Extract from "Bearer <token>"
        if token.startswith("Bearer "):
            token = token[7:]
        payload = jwt.decode(token, SECRET_KEY, algorithms=[ALGORITHM])
        return {"id": int(payload["sub"]), "username": payload["username"]}
    except Exception:
        raise HTTPException(status_code=401, detail="Invalid token")


# ==================== AUTH ROUTES ====================

@app.post("/api/signup", response_model=UserResponse)
def signup(user: UserCreate):
    if len(user.username) < 2:
        raise HTTPException(status_code=400, detail="Username too short")
    if len(user.password) < 4:
        raise HTTPException(status_code=400, detail="Password too short")

    db = get_db()
    try:
        # Check if user exists
        existing = db.execute(
            "SELECT id FROM users WHERE username = ?", (user.username,)
        ).fetchone()

        if existing:
            raise HTTPException(status_code=400, detail="Username already taken")

        hashed = pwd_context.hash(user.password)
        cursor = db.execute(
            "INSERT INTO users (username, password) VALUES (?, ?)",
            (user.username, hashed)
        )
        db.commit()

        user_id = cursor.lastrowid
        token = create_token(user_id, user.username)

        return UserResponse(id=user_id, username=user.username, token=token)
    finally:
        db.close()


@app.post("/api/login", response_model=UserResponse)
def login(user: UserLogin):
    db = get_db()
    try:
        row = db.execute(
            "SELECT id, username, password FROM users WHERE username = ?",
            (user.username,)
        ).fetchone()

        if not row:
            raise HTTPException(status_code=401, detail="Invalid credentials")

        if not pwd_context.verify(user.password, row["password"]):
            raise HTTPException(status_code=401, detail="Invalid credentials")

        token = create_token(row["id"], row["username"])
        return UserResponse(id=row["id"], username=row["username"], token=token)
    finally:
        db.close()


# ==================== PROGRESS ROUTES ====================

@app.get("/api/progress", response_model=List[ProgressResponse])
def get_progress(authorization: str = ""):
    user = get_current_user(authorization)
    db = get_db()
    try:
        rows = db.execute(
            "SELECT lesson, score, completed_at FROM progress WHERE user_id = ? ORDER BY completed_at DESC",
            (user["id"],)
        ).fetchall()
        return [
            ProgressResponse(lesson=r["lesson"], score=r["score"], completed_at=r["completed_at"])
            for r in rows
        ]
    finally:
        db.close()


@app.post("/api/progress", response_model=ProgressResponse)
def save_progress(data: ProgressCreate, authorization: str = ""):
    user = get_current_user(authorization)
    db = get_db()
    try:
        # Upsert progress
        db.execute(
            """INSERT INTO progress (user_id, lesson, score)
               VALUES (?, ?, ?)
               ON CONFLICT(user_id, lesson)
               DO UPDATE SET score = MAX(score, ?), completed_at = CURRENT_TIMESTAMP""",
            (user["id"], data.lesson, data.score, data.score)
        )
        db.commit()
        return ProgressResponse(lesson=data.lesson, score=data.score)
    finally:
        db.close()


# ==================== LESSONS ====================

@app.get("/api/lessons", response_model=List[LessonInfo])
def get_lessons():
    lessons = []
    # Alphabets
    for letter in "ABCDEFGHIJKLMNOPQRSTUVWXYZ":
        lessons.append(LessonInfo(
            id=f"alpha_{letter}",
            type="alphabet",
            title=f"Letter {letter}",
            description=f"Learn the ISL sign for letter {letter}"
        ))

    # Words
    word_names = ["Hello", "Thank You", "Sorry", "Yes", "No", "Please", "Help", "Good", "Bad", "Friend"]
    for name in word_names:
        lessons.append(LessonInfo(
            id=f"word_{name.lower().replace(' ', '_')}",
            type="word",
            title=name,
            description=f"Learn the ISL sign for '{name}'"
        ))

    # Sentences
    sentence_names = ["How are you?", "I am good", "Thank you, friend", "Please help", "Good morning"]
    for name in sentence_names:
        lessons.append(LessonInfo(
            id=f"sentence_{name.lower().replace(' ', '_').replace('?', '').replace(',', '')}",
            type="sentence",
            title=name,
            description=f"Learn to sign '{name}' in ISL"
        ))

    return lessons


# ==================== HEALTH ====================

@app.get("/api/health")
def health():
    return {"status": "ok", "service": "SignBridge API"}


if __name__ == "__main__":
    import uvicorn
    uvicorn.run("main:app", host="0.0.0.0", port=8000, reload=True)
