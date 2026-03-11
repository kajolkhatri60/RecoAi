from fastapi import APIRouter, Depends, HTTPException, Query
from app.middleware.auth import get_current_user_id
from app.models.recommendation import FeedbackSubmit
from app.services.recommendation.engine import generate_recommendations
from app.config.firebase import get_db
from typing import Optional
from datetime import datetime

router = APIRouter()

@router.get("/{category}")
async def get_recommendations(
    category: str,
    user_id: str = Depends(get_current_user_id)
):
    """Get personalized recommendations for a specific category"""
    valid_categories = ["movies", "songs", "tvShows", "books", "travel"]
    
    if category not in valid_categories:
        raise HTTPException(status_code=400, detail=f"Invalid category. Must be one of: {valid_categories}")
    
    try:
        recommendations = await generate_recommendations(user_id, category)
        return recommendations
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error generating recommendations: {str(e)}")

@router.post("/feedback")
async def submit_feedback(
    feedback: FeedbackSubmit,
    user_id: str = Depends(get_current_user_id)
):
    """Submit user feedback for a recommendation"""
    db = get_db()
    
    feedback_dict = feedback.model_dump()
    feedback_dict["user_id"] = user_id
    feedback_dict["created_at"] = datetime.utcnow()
    
    # Add to Firestore
    feedback_ref = db.collection('feedback').document()
    feedback_ref.set(feedback_dict)
    
    return {
        "message": "Feedback submitted successfully",
        "feedback_id": feedback_ref.id
    }

@router.get("/travel/nearby")
async def get_location_based_recommendations(
    lat: float = Query(..., description="Latitude"),
    lng: float = Query(..., description="Longitude"),
    type: Optional[str] = Query(None, description="Type of place (temple, beach, mountain)"),
    user_id: str = Depends(get_current_user_id)
):
    """Get location-based travel recommendations"""
    # Placeholder for location-based logic
    return {
        "message": "Location-based recommendations",
        "location": {"lat": lat, "lng": lng},
        "type": type,
        "recommendations": []
    }
