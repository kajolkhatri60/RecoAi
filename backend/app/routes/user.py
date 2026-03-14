from fastapi import APIRouter, Depends, HTTPException
from app.middleware.auth import get_current_user_id
from app.config.firebase import get_db
from typing import Dict, Any
import logging

logger = logging.getLogger(__name__)

router = APIRouter()

@router.get("/preferences")
async def get_preferences(user_id: str = Depends(get_current_user_id)):
    db = get_db()
    user_ref = db.collection('users').document(user_id)
    user_doc = user_ref.get()
    
    if not user_doc.exists:
        raise HTTPException(status_code=404, detail="User not found")
    
    user = user_doc.to_dict()
    return user.get("preferences", {})

@router.put("/preferences")
async def update_preferences(
    preferences_data: Dict,
    user_id: str = Depends(get_current_user_id)
):
    db = get_db()
    category = preferences_data.get("category")
    preferences = preferences_data.get("preferences")
    
    if not category or preferences is None:
        raise HTTPException(status_code=400, detail="Category and preferences are required")
    
    user_ref = db.collection('users').document(user_id)
    user_doc = user_ref.get()
    
    if not user_doc.exists:
        raise HTTPException(status_code=404, detail="User not found")
    
    update_field = f"preferences.{category}"
    user_ref.update({update_field: preferences})
    updated_user = user_ref.get().to_dict()
    
    return {
        "message": "Preferences updated successfully",
        "preferences": updated_user.get("preferences", {})
    }


@router.get("/profile/stats")
async def get_profile_stats(user_id: str = Depends(get_current_user_id)):
    """Return real profile stats: liked count, feedback history, taste vector"""
    db = get_db()

    # Fetch user doc
    user_doc = db.collection('users').document(user_id).get()
    if not user_doc.exists:
        raise HTTPException(status_code=404, detail="User not found")
    user_data = user_doc.to_dict()

    # Count liked feedback
    try:
        feedback_query = (
            db.collection('feedback')
            .where('user_id', '==', user_id)
            .where('liked', '==', True)
            .limit(200)
        )
        liked_docs = list(feedback_query.stream())
        liked_count = len(liked_docs)

        # Count by category
        category_counts: Dict[str, int] = {}
        for doc in liked_docs:
            cat = doc.to_dict().get("category", "other")
            category_counts[cat] = category_counts.get(cat, 0) + 1
    except Exception as e:
        logger.warning(f"Could not fetch feedback stats: {e}")
        liked_count = 0
        category_counts = {}

    taste_vector = user_data.get("taste_vector", {})
    genre_weights = taste_vector.get("genre_weights", {})
    mood_history = taste_vector.get("mood_history", [])

    # Top 5 genres by weight
    top_genres = sorted(genre_weights.items(), key=lambda x: x[1], reverse=True)[:5]

    return {
        "liked_count": liked_count,
        "category_counts": category_counts,
        "top_genres": [{"genre": g, "weight": round(w, 2)} for g, w in top_genres],
        "mood_history": mood_history[-5:],  # last 5 moods
        "taste_vector": {
            "genre_weights": genre_weights,
            "energy_preference": taste_vector.get("energy_preference", 0.5),
            "mood_history": mood_history,
        },
        "preferences": user_data.get("preferences", {}),
    }


@router.post("/{user_id}/taste-vector")
async def save_taste_vector(
    user_id: str,
    taste_data: Dict[str, Any],
    current_user_id: str = Depends(get_current_user_id)
):
    """Save onboarding taste vector for a user"""
    if user_id != current_user_id:
        raise HTTPException(status_code=403, detail="Not authorized")

    db = get_db()
    user_ref = db.collection('users').document(user_id)

    # Build genre_weights from onboarding selections
    genre_weights: Dict[str, float] = {}
    for category in ["movies", "songs", "tvShows", "books", "travel"]:
        for genre in taste_data.get(category, []):
            genre_weights[genre] = genre_weights.get(genre, 0.0) + 0.6

    # Cap at 1.0
    genre_weights = {g: min(w, 1.0) for g, w in genre_weights.items()}

    taste_vector = {
        "genre_weights": genre_weights,
        "energy_preference": taste_data.get("energy", 0.5),
        "domain_scores": {
            "movies": taste_data.get("movies", []),
            "music": taste_data.get("songs", []),
            "books": taste_data.get("books", []),
            "tvShows": taste_data.get("tvShows", []),
            "travel": taste_data.get("travel", []),
        },
        "mood_history": [taste_data.get("mood", "chill")],
        "updated_at": __import__("datetime").datetime.utcnow().isoformat(),
    }

    preferences = {
        "movies": taste_data.get("movies", []),
        "songs": taste_data.get("songs", []),
        "tvShows": taste_data.get("tvShows", []),
        "books": taste_data.get("books", []),
        "travel": taste_data.get("travel", []),
    }

    user_ref.set({"taste_vector": taste_vector, "preferences": preferences}, merge=True)

    return {"message": "Taste vector saved", "genre_weights_count": len(genre_weights)}
