"""
Platform Radar + Subscription Intelligence
PUT  /api/users/subscriptions
GET  /api/recommendations/available-now/{user_id}
"""
from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel
from typing import List, Optional
from app.middleware.auth import get_current_user_id
from app.config.firebase import get_db
from app.services.recommendation.engine import generate_recommendations
import httpx
import logging
import os

logger = logging.getLogger(__name__)
router = APIRouter()

users_router = APIRouter()
recs_router = APIRouter()

VALID_PLATFORMS = ["netflix", "prime", "hotstar", "apple_tv", "jiocinema", "zee5"]

# TMDB watch provider IDs for Indian/global platforms
PLATFORM_PROVIDER_IDS = {
    "netflix": 8,
    "prime": 119,
    "hotstar": 122,
    "apple_tv": 2,
    "jiocinema": 220,
    "zee5": 232,
}

PLATFORM_COLORS = {
    "netflix": "#E50914",
    "prime": "#00A8E1",
    "hotstar": "#1F80E0",
    "apple_tv": "#000000",
    "jiocinema": "#7B2FBE",
    "zee5": "#8B2FC9",
}

PLATFORM_NAMES = {
    "netflix": "Netflix",
    "prime": "Prime Video",
    "hotstar": "Hotstar",
    "apple_tv": "Apple TV+",
    "jiocinema": "JioCinema",
    "zee5": "ZEE5",
}


class SubscriptionsRequest(BaseModel):
    subscriptions: List[str]


@users_router.put("/subscriptions")
async def update_subscriptions(
    request: SubscriptionsRequest,
    user_id: str = Depends(get_current_user_id)
):
    """Update user's active streaming subscriptions."""
    invalid = [s for s in request.subscriptions if s not in VALID_PLATFORMS]
    if invalid:
        raise HTTPException(status_code=400, detail=f"Invalid platforms: {invalid}. Valid: {VALID_PLATFORMS}")

    db = get_db()
    db.collection("users").document(user_id).update({"subscriptions": request.subscriptions})
    return {"message": "Subscriptions updated", "subscriptions": request.subscriptions}


async def get_tmdb_watch_providers(tmdb_id: str, user_subscriptions: List[str]) -> dict:
    """Fetch TMDB watch providers for a movie and match against user subscriptions."""
    api_key = os.environ.get("TMDB_API_KEY", "")
    if not api_key or not tmdb_id:
        return {}
    try:
        async with httpx.AsyncClient(timeout=8.0) as client:
            resp = await client.get(
                f"https://api.themoviedb.org/3/movie/{tmdb_id}/watch/providers",
                params={"api_key": api_key}
            )
            if resp.status_code != 200:
                return {}
            data = resp.json().get("results", {})
            # Try IN first, then US
            region_data = data.get("IN") or data.get("US") or {}
            flatrate = region_data.get("flatrate", [])
            provider_ids = [p.get("provider_id") for p in flatrate]

            available_on = []
            for platform, pid in PLATFORM_PROVIDER_IDS.items():
                if pid in provider_ids:
                    available_on.append(platform)

            on_subscription = [p for p in available_on if p in user_subscriptions]
            return {
                "available_on": available_on,
                "on_subscription": on_subscription,
                "badge": "green" if on_subscription else ("yellow" if available_on else "grey"),
                "badge_platform": PLATFORM_NAMES.get(on_subscription[0]) if on_subscription else None,
            }
    except Exception as e:
        logger.warning(f"TMDB watch providers error: {e}")
        return {}


@recs_router.get("/available-now/{user_id}")
async def available_now(
    user_id: str,
    current_user_id: str = Depends(get_current_user_id)
):
    """Return best movie recommendations filtered to user's active subscriptions."""
    if user_id != current_user_id:
        raise HTTPException(status_code=403, detail="Not authorized")

    db = get_db()
    user_doc = db.collection("users").document(user_id).get()
    subscriptions = []
    if user_doc.exists:
        subscriptions = user_doc.to_dict().get("subscriptions", [])

    if not subscriptions:
        return {"subscriptions": [], "results": [], "message": "No subscriptions set. Add them in Settings."}

    # Get movie recommendations
    recs = await generate_recommendations(user_id, "movies")

    # Enrich with availability (limit to top 20 to avoid too many API calls)
    enriched = []
    for rec in recs[:20]:
        tmdb_id = rec.get("id", "")
        availability = await get_tmdb_watch_providers(tmdb_id, subscriptions)
        enriched.append({**rec, "availability": availability})

    # Sort: on subscription first, then by score
    on_sub = [r for r in enriched if r.get("availability", {}).get("on_subscription")]
    not_on_sub = [r for r in enriched if not r.get("availability", {}).get("on_subscription")]

    return {
        "subscriptions": subscriptions,
        "results": on_sub + not_on_sub,
        "count": len(enriched),
    }
