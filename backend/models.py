from pydantic import BaseModel
from typing import Optional

class UserCreate(BaseModel):
    username: str
    password: str

class UserLogin(BaseModel):
    username: str
    password: str

class UserResponse(BaseModel):
    id: int
    username: str
    token: str

class ProgressCreate(BaseModel):
    lesson: str
    score: int

class ProgressResponse(BaseModel):
    lesson: str
    score: int
    completed_at: Optional[str] = None

class LessonInfo(BaseModel):
    id: str
    type: str
    title: str
    description: str
