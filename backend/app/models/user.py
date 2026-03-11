from pydantic import BaseModel, EmailStr, Field
from typing import Optional, List, Dict
from datetime import datetime

class Preferences(BaseModel):
    movies: List[Dict] = []
    songs: List[Dict] = []
    tvShows: List[Dict] = []
    books: List[Dict] = []
    travel: List[Dict] = []

class Location(BaseModel):
    type: str = "Point"
    coordinates: List[float] = [0.0, 0.0]

class UserBase(BaseModel):
    name: str
    email: EmailStr

class UserCreate(UserBase):
    password: str

class UserLogin(BaseModel):
    email: EmailStr
    password: str

class User(UserBase):
    id: Optional[str] = None
    hashed_password: str
    preferences: Preferences = Preferences()
    location: Location = Location()
    created_at: datetime = Field(default_factory=datetime.utcnow)

    class Config:
        populate_by_name = True

class UserResponse(UserBase):
    id: str
    preferences: Preferences
    created_at: datetime

    class Config:
        from_attributes = True
