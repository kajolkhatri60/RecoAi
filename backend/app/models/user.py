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

class TasteVector(BaseModel):
    """User's taste profile for personalized recommendations"""
    genre_weights: Dict[str, float] = Field(default_factory=dict)  # genre -> score (0.0-1.0)
    energy_preference: float = Field(default=0.5, ge=0.0, le=1.0)  # 0.0=calm, 1.0=high energy
    domain_scores: Dict[str, List[str]] = Field(default_factory=lambda: {
        "movies": [],
        "music": [],
        "books": [],
        "tvShows": [],
        "travel": []
    })
    mood_history: List[str] = Field(default_factory=list, max_length=10)  # Last 10 moods
    updated_at: datetime = Field(default_factory=datetime.utcnow)
    
    class Config:
        json_schema_extra = {
            "example": {
                "genre_weights": {"Action": 0.8, "Comedy": 0.6, "Drama": 0.4},
                "energy_preference": 0.7,
                "domain_scores": {
                    "movies": ["Action", "Thriller"],
                    "music": ["Rock", "EDM"],
                    "books": ["Mystery", "Sci-Fi"],
                    "tvShows": ["Crime", "Drama"],
                    "travel": ["Adventure", "Beach"]
                },
                "mood_history": ["hype", "chill", "hype"],
                "updated_at": "2024-01-15T10:30:00Z"
            }
        }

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
    taste_vector: TasteVector = TasteVector()  # NEW: Taste profile
    created_at: datetime = Field(default_factory=datetime.utcnow)

    class Config:
        populate_by_name = True

class UserResponse(UserBase):
    id: str
    preferences: Preferences
    created_at: datetime

    class Config:
        from_attributes = True
