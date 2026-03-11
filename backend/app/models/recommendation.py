from pydantic import BaseModel, Field
from typing import Optional, Dict, Any
from datetime import datetime

class RecommendationItem(BaseModel):
    title: str
    description: Optional[str] = None
    genre: Optional[str] = None
    metadata: Optional[Dict[str, Any]] = {}

class Feedback(BaseModel):
    liked: Optional[bool] = None
    rating: Optional[int] = Field(None, ge=1, le=5)

class Recommendation(BaseModel):
    id: Optional[str] = None
    user_id: str
    category: str
    item: RecommendationItem
    score: float = 0.0
    feedback: Feedback = Feedback()
    created_at: datetime = Field(default_factory=datetime.utcnow)

    class Config:
        populate_by_name = True

class FeedbackSubmit(BaseModel):
    recommendation_id: Optional[str] = None
    category: str
    item_id: str
    rating: Optional[int] = Field(None, ge=1, le=5)
    liked: Optional[bool] = None
    comment: Optional[str] = None

class FeedbackRecord(BaseModel):
    id: Optional[str] = None
    user_id: str
    recommendation_id: Optional[str] = None
    category: str
    item_id: str
    rating: Optional[int] = None
    liked: Optional[bool] = None
    comment: Optional[str] = None
    created_at: datetime = Field(default_factory=datetime.utcnow)

    class Config:
        populate_by_name = True
