"""
Just One endpoint — returns single highest-confidence recommendation
based on mood, time available, and user taste vector.
"""
from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel
from typing import Optional, List
from app.middleware.auth import get_current_user_id
from app.config.firebase import get_db
from app.services.recommendation.engine import generate_recommendations
from app.services.tmdb_service import fetch_trending_movies
import logging

logger = logging.getLogger(__name__)
router = APIRouter()


class JustOneRequest(BaseModel):
    mood: Optional[str] = "chill"
    time_available: Optional[str] = "1hr"
    category: Optional[str] = None  # None = all
    excluded_ids: Optional[List[str]] = []  # IDs already shown — skip these


@router.post("/just-one")
async def just_one(
    request: JustOneRequest,
    user_id: str = Depends(get_current_user_id)
):
    """Return single best recommendation based on mood + time available."""
    valid_moods = ["hype", "chill", "slow", "inspired"]
    valid_times = ["20min", "1hr", "2hr+"]

    # Apply defaults for invalid/missing values instead of erroring
    mood = request.mood if request.mood in valid_moods else "chill"
    time_available = request.time_available if request.time_available in valid_times else "1hr"

    # Determine categories based on time
    if request.category and request.category != "all":
        categories = [request.category]
    elif time_available == "20min":
        categories = ["songs", "tvShows"]
    elif time_available == "1hr":
        categories = ["movies", "songs", "tvShows", "books"]
    else:
        categories = ["movies", "songs", "books", "tvShows", "travel"]

    # Fetch user taste vector for reason string
    mood_label = {"hype": "Hype", "chill": "Chill", "slow": "Slow", "inspired": "Inspired"}.get(mood, mood)
    top_genre = ""
    try:
        db = get_db()
        user_doc = db.collection("users").document(user_id).get()
        if user_doc.exists:
            tv = user_doc.to_dict().get("taste_vector", {})
            gw = tv.get("genre_weights", {})
            if gw:
                top_genre = max(gw, key=gw.get)
    except Exception as e:
        logger.warning(f"Could not fetch taste vector: {e}")

    # Gather recs from all target categories, skipping excluded IDs
    excluded = set(request.excluded_ids or [])
    best = None
    best_score = -1

    for cat in categories:
        try:
            recs = await generate_recommendations(user_id, cat)
            for rec in recs:
                rec_id = str(rec.get("id", ""))
                if rec_id and rec_id in excluded:
                    continue
                if rec.get("score", 0) > best_score:
                    best_score = rec.get("score", 0)
                    best = {**rec, "category": cat}
                    break  # take first non-excluded per category
        except Exception as e:
            logger.warning(f"Could not get recs for {cat}: {e}")

    # Fallback: use TMDB trending if no recs found (new user / empty taste vector)
    if not best:
        try:
            trending = await fetch_trending_movies()
            if trending:
                fallback = trending[0]
                best = {**fallback, "category": "movies", "score": 0.5}
                top_genre = ""
                mood_label = mood_label + " (trending pick)"
        except Exception as e:
            logger.warning(f"Trending fallback failed: {e}")

    if not best:
        raise HTTPException(status_code=404, detail="No recommendations found")

    # Build reason string
    reason_parts = []
    if top_genre:
        reason_parts.append(f"you love {top_genre}")
    reason_parts.append(f"you're feeling {mood_label}")
    reason = "Because " + " and ".join(reason_parts)

    confidence = min(int(best_score * 100), 99)

    return {
        "item": best,
        "confidence_score": confidence,
        "reason": reason,
        "mood": mood,
        "time_available": time_available,
        "category": best.get("category"),
        "platform_link": best.get("platform_link"),
        "platform_name": best.get("platform_name"),
    }
