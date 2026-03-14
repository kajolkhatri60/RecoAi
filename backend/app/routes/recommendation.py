from fastapi import APIRouter, Depends, HTTPException, Query
from app.middleware.auth import get_current_user_id
from app.models.recommendation import FeedbackSubmit
from app.services.recommendation.engine import (
    generate_recommendations,
    mood_based_recommendations,
    update_taste_vector
)
from app.services.location_service import get_location_recommendations
from app.config.firebase import get_db
from typing import Optional
from datetime import datetime
from pydantic import BaseModel
import logging

logger = logging.getLogger(__name__)

router = APIRouter()


def _get_explorer_type(top_genres: dict) -> str:
    """Derive a personality label from the user's top genres"""
    genre_str = " ".join(top_genres.keys()).lower()
    if any(g in genre_str for g in ["thriller", "horror", "mystery", "crime", "jazz"]):
        return "Dark & Moody Explorer"
    if any(g in genre_str for g in ["documentary", "historical", "biography", "non-fiction", "classical"]):
        return "Curious Intellectual"
    if any(g in genre_str for g in ["adventure", "action", "rock", "edm", "sci-fi"]):
        return "Thrill Seeker"
    if any(g in genre_str for g in ["romance", "acoustic", "poetry", "lo-fi", "animation"]):
        return "Romantic Dreamer"
    if any(g in genre_str for g in ["ambient", "philosophy", "fantasy", "folk", "nature"]):
        return "Soulful Wanderer"
    if any(g in genre_str for g in ["comedy", "pop", "hip-hop", "indie"]):
        return "Vibrant Social Butterfly"
    return "Eclectic Explorer"


class MoodRequest(BaseModel):
    mood: str
    category: Optional[str] = None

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
        print(f"📊 Generating recommendations for user {user_id}, category: {category}")
        recommendations = await generate_recommendations(user_id, category)
        print(f"✅ Generated {len(recommendations)} recommendations")
        return recommendations
    except Exception as e:
        print(f"❌ Error generating recommendations: {str(e)}")
        import traceback
        traceback.print_exc()
        raise HTTPException(status_code=500, detail=f"Error generating recommendations: {str(e)}")

@router.get("/test/{category}")
async def test_recommendations(category: str):
    """Test endpoint without authentication"""
    valid_categories = ["movies", "songs", "tvShows", "books", "travel"]
    
    if category not in valid_categories:
        raise HTTPException(status_code=400, detail=f"Invalid category. Must be one of: {valid_categories}")
    
    try:
        print(f"🧪 TEST: Generating recommendations for category: {category}")
        recommendations = await generate_recommendations("test_user", category)
        print(f"✅ TEST: Generated {len(recommendations)} recommendations")
        return {
            "success": True,
            "count": len(recommendations),
            "recommendations": recommendations[:10]  # Return first 10
        }
    except Exception as e:
        print(f"❌ TEST ERROR: {str(e)}")
        import traceback
        traceback.print_exc()
        return {
            "success": False,
            "error": str(e),
            "traceback": traceback.format_exc()
        }

@router.post("/mood")
async def get_mood_recommendations(
    mood_request: MoodRequest,
    user_id: str = Depends(get_current_user_id)
):
    """
    Get mood-based recommendations
    Moods: hype, chill, slow, inspired
    """
    valid_moods = ["hype", "chill", "slow", "inspired"]
    
    if mood_request.mood not in valid_moods:
        raise HTTPException(
            status_code=400, 
            detail=f"Invalid mood. Must be one of: {valid_moods}"
        )
    
    try:
        print(f"🎭 Generating mood-based recommendations for user {user_id}, mood: {mood_request.mood}")
        recommendations = await mood_based_recommendations(
            user_id, 
            mood_request.mood,
            mood_request.category
        )
        print(f"✅ Generated {len(recommendations)} mood-based recommendations")
        return {
            "mood": mood_request.mood,
            "count": len(recommendations),
            "recommendations": recommendations
        }
    except Exception as e:
        print(f"❌ Error generating mood recommendations: {str(e)}")
        import traceback
        traceback.print_exc()
        raise HTTPException(status_code=500, detail=f"Error generating mood recommendations: {str(e)}")

@router.post("/feedback")
async def submit_feedback(
    feedback: FeedbackSubmit,
    user_id: str = Depends(get_current_user_id)
):
    """Submit user feedback for a recommendation and update taste vector"""
    db = get_db()
    
    feedback_dict = feedback.model_dump()
    feedback_dict["user_id"] = user_id
    feedback_dict["created_at"] = datetime.utcnow()
    
    # Add to Firestore
    feedback_ref = db.collection('feedback').document()
    feedback_ref.set(feedback_dict)
    
    # Update taste vector based on feedback
    try:
        await update_taste_vector(user_id, feedback_dict)
        print(f"✅ Updated taste vector for user {user_id}")
        taste_vector_updated = True
    except Exception as e:
        print(f"⚠️ Could not update taste vector: {e}")
        taste_vector_updated = False
    
    return {
        "message": "Feedback submitted successfully",
        "feedback_id": feedback_ref.id,
        "taste_vector_updated": taste_vector_updated
    }

@router.get("/travel/nearby")
async def get_location_based_recommendations(
    lat: float = Query(..., description="Latitude"),
    lng: float = Query(..., description="Longitude"),
    radius: int = Query(10000, description="Search radius in metres"),
    mood: Optional[str] = Query(None, description="Mood filter: hype/chill/inspired/slow"),
    query: Optional[str] = Query(None, description="Natural language search e.g. 'good food places'"),
    user_id: str = Depends(get_current_user_id)
):
    """Get location-based recommendations — supports mood filter + natural language search + Taste DNA scoring"""
    try:
        travel_prefs = []
        genre_weights = {}
        taste_dna = {}
        try:
            db = get_db()
            user_doc = db.collection('users').document(user_id).get()
            if user_doc.exists:
                user_data = user_doc.to_dict()
                travel_prefs = user_data.get("preferences", {}).get("travel", [])
                tv = user_data.get("taste_vector", {})
                domain_travel = tv.get("domain_scores", {}).get("travel", [])
                travel_prefs = list(set(travel_prefs + domain_travel))
                # Taste DNA: full genre_weights for cross-domain scoring
                genre_weights = tv.get("genre_weights", {})
                # Build taste_dna summary for frontend (top 3 genres)
                if genre_weights:
                    sorted_genres = sorted(genre_weights.items(), key=lambda x: x[1], reverse=True)
                    taste_dna = {
                        "top_genres": [{"genre": g, "weight": round(w, 2)} for g, w in sorted_genres[:5]],
                        "explorer_type": _get_explorer_type(dict(sorted_genres[:3])),
                    }
        except Exception as e:
            logger.warning(f"Could not fetch user data: {e}")

        places = await get_location_recommendations(
            lat, lng,
            user_travel_preferences=travel_prefs,
            radius_m=radius,
            mood=mood,
            query=query,
            genre_weights=genre_weights or None,
        )

        return {
            "lat": lat, "lng": lng, "radius_m": radius,
            "mood": mood, "query": query,
            "count": len(places),
            "recommendations": places,
            "taste_dna": taste_dna,
        }
    except Exception as e:
        import traceback
        traceback.print_exc()
        raise HTTPException(status_code=500, detail=f"Location service error: {str(e)}")


class PlaceFeedback(BaseModel):
    place_id: str
    place_title: str
    place_genre: str
    action: str  # "like" | "dislike" | "not_interested"
    lat: Optional[float] = None
    lng: Optional[float] = None


@router.post("/travel/feedback")
async def submit_place_feedback(
    feedback: PlaceFeedback,
    user_id: str = Depends(get_current_user_id)
):
    """Record like/dislike/not_interested on a place, save liked places, update taste vector"""
    db = get_db()

    # Store raw feedback
    fb_ref = db.collection('place_feedback').document()
    fb_ref.set({
        "user_id": user_id,
        "place_id": feedback.place_id,
        "place_title": feedback.place_title,
        "place_genre": feedback.place_genre,
        "action": feedback.action,
        "lat": feedback.lat,
        "lng": feedback.lng,
        "created_at": datetime.utcnow(),
    })

    # If liked → save to user's liked_places subcollection
    if feedback.action == "like":
        liked_ref = db.collection('users').document(user_id)\
                      .collection('liked_places').document(feedback.place_id)
        liked_ref.set({
            "place_id": feedback.place_id,
            "title": feedback.place_title,
            "genre": feedback.place_genre,
            "lat": feedback.lat,
            "lng": feedback.lng,
            "maps_link": f"https://www.google.com/maps/search/?api=1&query={feedback.lat},{feedback.lng}",
            "saved_at": datetime.utcnow(),
        })
    elif feedback.action == "unlike":
        # Toggle off
        db.collection('users').document(user_id)\
          .collection('liked_places').document(feedback.place_id).delete()

    # Update genre weights in taste vector
    try:
        user_ref = db.collection('users').document(user_id)
        user_doc = user_ref.get()
        if user_doc.exists:
            user_data = user_doc.to_dict()
            tv = user_data.get("taste_vector", {})
            genre_weights = tv.get("genre_weights", {})
            genre_key = feedback.place_genre.lower().replace(" ", "_")

            if feedback.action == "like":
                genre_weights[genre_key] = min(genre_weights.get(genre_key, 0.5) + 0.15, 1.0)
            elif feedback.action == "unlike":
                genre_weights[genre_key] = max(genre_weights.get(genre_key, 0.5) - 0.05, 0.0)
            elif feedback.action in ("dislike", "not_interested"):
                genre_weights[genre_key] = max(genre_weights.get(genre_key, 0.5) - 0.1, 0.0)

            user_ref.update({"taste_vector.genre_weights": genre_weights})
    except Exception as e:
        logger.warning(f"Could not update travel taste vector: {e}")

    return {"message": "Feedback recorded", "feedback_id": fb_ref.id}


@router.get("/travel/liked")
async def get_liked_places(user_id: str = Depends(get_current_user_id)):
    """Return all places the user has liked/saved"""
    db = get_db()
    try:
        docs = db.collection('users').document(user_id)\
                 .collection('liked_places')\
                 .order_by('saved_at', direction='DESCENDING')\
                 .limit(100).stream()
        places = [d.to_dict() for d in docs]
        return {"count": len(places), "places": places}
    except Exception as e:
        logger.warning(f"Could not fetch liked places: {e}")
        return {"count": 0, "places": []}
