from fastapi import APIRouter, Depends, HTTPException, Query
import httpx
import re as _re

# ── Inline TMDB helper — hardcoded key, no service layer ─────────────────────
_TMDB_KEY = "1bd000716637edcdfdc1cc69d02e9344"  # also read from TMDB_API_KEY env
_TMDB_IMG = "https://image.tmdb.org/t/p/w500"

async def _tmdb(query: str, year=None) -> dict | None:
    """Direct TMDB search — bypasses service layer entirely."""
    clean = _re.sub(r'\s*\(\d{4}\)\s*$', '', query).strip()
    if not clean:
        return None
    try:
        async with httpx.AsyncClient(timeout=6.0) as client:
            params = {"api_key": _TMDB_KEY, "query": clean, "include_adult": False}
            if year:
                params["year"] = year
            r = await client.get("https://api.themoviedb.org/3/search/movie", params=params)
            results = r.json().get("results", [])
            is_tv = False
            if not results:
                r2 = await client.get("https://api.themoviedb.org/3/search/tv",
                                      params={"api_key": _TMDB_KEY, "query": clean})
                results = r2.json().get("results", [])
                is_tv = True
            if not results:
                return None
            item = results[0]
            poster = item.get("poster_path", "")
            rd = item.get("release_date") or item.get("first_air_date", "")
            title_out = item.get("name" if is_tv else "title", clean)
            return {
                "poster_url": f"{_TMDB_IMG}{poster}" if poster else None,
                "rating": round(item.get("vote_average", 0), 1),
                "year": rd[:4] if rd else "",
                "overview": item.get("overview", "")[:150],
                "tmdb_link": f"https://www.themoviedb.org/{'tv' if is_tv else 'movie'}/{item.get('id','')}",
                "title": title_out,
            }
    except Exception as e:
        logger.warning(f"_tmdb failed for '{query}': {e}")
        return None

async def _enrich_suggestion(s: dict) -> dict:
    """Enrich a Groq suggestion with TMDB poster data."""
    query = s.get("tmdb_query") or s.get("title", "")
    title = s.get("title", "")
    tmdb = await _tmdb(query, s.get("year"))
    if not tmdb or not tmdb.get("poster_url"):
        tmdb = await _tmdb(title, None)
    return {
        "title": title,
        "year": tmdb.get("year") if tmdb else s.get("year"),
        "language": s.get("language", ""),
        "reason": s.get("reason", ""),
        "poster_url": tmdb.get("poster_url") if tmdb else None,
        "rating": tmdb.get("rating") if tmdb else None,
        "overview": tmdb.get("overview", "") if tmdb else "",
        "netflix_link": f"https://www.netflix.com/search?q={title.replace(' ','+')}",
        "prime_link": f"https://www.primevideo.com/search?phrase={title.replace(' ','+')}",
        "tmdb_link": tmdb.get("tmdb_link") if tmdb else None,
        "source": "ai",
    }

from app.middleware.auth import get_current_user_id
from app.models.recommendation import FeedbackSubmit
from app.services.recommendation.engine import (
    generate_recommendations,
    mood_based_recommendations,
    update_taste_vector
)
from app.services.location_service import get_location_recommendations
from app.services.groq_service import get_similar_movies, get_vibe_movies
from app.config.firebase import get_db
from typing import Optional
from datetime import datetime
from pydantic import BaseModel
import logging
import asyncio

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


class SimilarMoviesRequest(BaseModel):
    show_name: str
    feeling: str


class VibeMoviesRequest(BaseModel):
    feeling: str
    watching_with: str = "alone"
    time_of_day: str = "evening"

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


@router.post("/movies/smart")
async def smart_movie_recommendations(
    request: SimilarMoviesRequest,
    user_id: str = Depends(get_current_user_id)
):
    """Get AI-powered movie recommendations based on a show the user loved"""
    try:
        suggestions = await get_similar_movies(request.show_name, request.feeling)
        if not suggestions:
            raise HTTPException(status_code=500, detail="Could not generate suggestions")

        results = await asyncio.gather(*[_enrich_suggestion(s) for s in suggestions])
        return {"mode": "similar", "based_on": request.show_name, "feeling": request.feeling, "results": results}

    except Exception as e:
        logger.error(f"Smart recommendations error: {e}")
        raise HTTPException(status_code=500, detail=str(e))


@router.post("/movies/vibe")
async def vibe_movie_recommendations(
    request: VibeMoviesRequest,
    user_id: str = Depends(get_current_user_id)
):
    """Get AI-powered movie recommendations based on current vibe"""
    try:
        suggestions = await get_vibe_movies(
            request.feeling,
            request.watching_with,
            request.time_of_day
        )
        if not suggestions:
            raise HTTPException(status_code=500, detail="Could not generate suggestions")

        results = await asyncio.gather(*[_enrich_suggestion(s) for s in suggestions])
        return {"mode": "vibe", "feeling": request.feeling, "results": results}

    except Exception as e:
        logger.error(f"Vibe recommendations error: {e}")
        raise HTTPException(status_code=500, detail=str(e))


class MovieFeedbackRequest(BaseModel):
    movie_title: str
    action: str  # "love" | "seen" | "dislike"
    reason: Optional[str] = None
    genre: str = ""
    language: str = ""


@router.post("/movies/feedback")
async def movie_feedback(
    request: MovieFeedbackRequest,
    user_id: str = Depends(get_current_user_id)
):
    """Update taste vector based on movie feedback from MoviesPage"""
    db = get_db()

    # Store raw feedback
    db.collection("movie_feedback").document().set({
        "user_id": user_id,
        "movie_title": request.movie_title,
        "action": request.action,
        "reason": request.reason,
        "genre": request.genre,
        "language": request.language,
        "created_at": datetime.utcnow(),
    })

    # Update taste vector
    try:
        user_ref = db.collection("users").document(user_id)
        user_doc = user_ref.get()
        if user_doc.exists:
            user_data = user_doc.to_dict()
            tv = user_data.get("taste_vector", {})
            genre_weights = tv.get("genre_weights", {})
            genre_key = request.genre.strip()

            if genre_key:
                current = genre_weights.get(genre_key, 0.5)
                if request.action == "love":
                    genre_weights[genre_key] = min(current + 0.15, 1.0)
                elif request.action == "seen":
                    # Already watched — slight positive signal but don't over-boost
                    genre_weights[genre_key] = min(current + 0.05, 1.0)
                elif request.action == "dislike":
                    # Penalise more if reason given
                    penalty = 0.15 if request.reason else 0.08
                    genre_weights[genre_key] = max(current - penalty, 0.0)

            user_ref.update({"taste_vector.genre_weights": genre_weights})
    except Exception as e:
        logger.warning(f"Could not update taste vector from movie feedback: {e}")

    return {"message": "Feedback recorded", "action": request.action}


class DiscoverMoviesRequest(BaseModel):
    mode: str = "auto"
    mood: Optional[str] = None
    based_on: Optional[str] = None
    category_hint: Optional[str] = None  # "tv_shows" to focus on series


@router.post("/movies/discover")
async def discover_movies(
    request: DiscoverMoviesRequest,
    user_id: str = Depends(get_current_user_id)
):
    """
    Unified movie discovery endpoint.
    mode=auto: uses onboarding preferences + optional mood
    mode=similar: uses based_on show name
    """
    try:
        db = get_db()
        user_ref = db.collection('users').document(user_id)
        user_doc = user_ref.get()
        taste_vector = {}
        user_preferences = {}
        if user_doc.exists:
            user_data = user_doc.to_dict()
            taste_vector = user_data.get("taste_vector", {})
            user_preferences = user_data.get("preferences", {})

        # Extract genre preferences
        movie_genres = []
        if taste_vector:
            genre_weights = taste_vector.get("genre_weights", {})
            movie_genres = [g for g, w in sorted(genre_weights.items(), key=lambda x: x[1], reverse=True) if w > 0.3][:4]
        if not movie_genres:
            movie_genres = user_preferences.get("movies", ["Action", "Thriller"])[:4]
        if not movie_genres:
            movie_genres = ["Action", "Thriller", "Drama"]

        # Get mood
        mood = request.mood
        if not mood and taste_vector:
            mood_history = taste_vector.get("mood_history", [])
            mood = mood_history[-1] if mood_history else "chill"

        # Build Groq prompt based on mode
        is_tv = request.category_hint == "tv_shows"
        content_type = "TV series and web shows" if is_tv else "movies and shows"

        N = 18

        if request.mode == "similar" and request.based_on:
            prompt = f"""Movie/show recommendation expert. User just watched: "{request.based_on}".
Suggest {N} titles with the SAME vibe. Mix Indian (Hindi/Tamil/Telugu), Korean, Hollywood.
Prefer popular titles from 2010+ that exist on TMDB.
For Indian titles use English transliteration as tmdb_query.
Return ONLY a JSON array, no markdown:
[{{"title":"","year":2023,"language":"Hindi","reason":"one sentence","tmdb_query":"english title"}}]"""
        else:
            prompt = f"""Movie/show recommendation expert.
User genres: {', '.join(movie_genres)}. Mood: {mood or 'relaxed'}.
{"Focus on TV series and web shows only." if is_tv else "Mix movies and shows."}
Suggest {N} perfect titles. Mix Indian, Korean, Hollywood. Prefer 2015+, popular, on TMDB.
For Indian titles use English transliteration as tmdb_query.
Return ONLY a JSON array, no markdown:
[{{"title":"","year":2023,"language":"Hindi","reason":"one sentence","tmdb_query":"english title"}}]"""

        from app.services.groq_service import get_groq_client
        import json as json_lib
        client = get_groq_client()
        response = client.chat.completions.create(
            model="llama-3.1-8b-instant",  # fast 8b model
            messages=[
                {"role": "system", "content": "Return ONLY valid JSON arrays. No markdown, no explanation."},
                {"role": "user", "content": prompt}
            ],
            temperature=0.75,
            max_tokens=2000
        )
        content = response.choices[0].message.content.strip()
        if "```json" in content:
            content = content.split("```json")[1].split("```")[0]
        elif "```" in content:
            content = content.split("```")[1].split("```")[0]
        content = content.strip()
        parsed = json_lib.loads(content)
        if isinstance(parsed, dict):
            suggestions = next((v for v in parsed.values() if isinstance(v, list)), [])
        else:
            suggestions = parsed

        results = await asyncio.gather(*[_enrich_suggestion(s) for s in suggestions[:N]])
        return {
            "results": list(results),
            "genres": movie_genres,
            "mood": mood,
            "mode": request.mode
        }

    except Exception as e:
        logger.error(f"Discover movies error: {e}")
        import traceback; traceback.print_exc()
        raise HTTPException(status_code=500, detail=str(e))


class ItineraryRequest(BaseModel):
    lat: float
    lng: float
    radius: int = 10000
    mood: Optional[str] = None
    duration_hours: int = 3  # how many hours the user has


@router.post("/travel/itinerary")
async def generate_itinerary(
    request: ItineraryRequest,
    user_id: str = Depends(get_current_user_id)
):
    """
    The differentiator: generate a personalised micro-itinerary narrative.
    Uses OSM places + user Taste DNA + Groq to produce a sequenced 3-stop plan
    with a story — not just a list.
    """
    try:
        # 1. Fetch user taste DNA
        db = get_db()
        taste_vector = {}
        user_preferences = {}
        explorer_type = "Eclectic Explorer"
        top_genres = []
        try:
            user_doc = db.collection('users').document(user_id).get()
            if user_doc.exists:
                user_data = user_doc.to_dict()
                taste_vector = user_data.get("taste_vector", {})
                user_preferences = user_data.get("preferences", {})
                genre_weights = taste_vector.get("genre_weights", {})
                if genre_weights:
                    sorted_genres = sorted(genre_weights.items(), key=lambda x: x[1], reverse=True)
                    top_genres = [g for g, w in sorted_genres[:5] if w > 0.3]
                    explorer_type = _get_explorer_type(dict(sorted_genres[:3]))
        except Exception as e:
            logger.warning(f"Could not fetch user taste: {e}")

        # 2. Get nearby places from OSM
        from app.services.location_service import get_location_recommendations
        genre_weights = taste_vector.get("genre_weights", {})
        travel_prefs = user_preferences.get("travel", [])

        places = await get_location_recommendations(
            request.lat, request.lng,
            user_travel_preferences=travel_prefs,
            radius_m=request.radius,
            mood=request.mood,
            genre_weights=genre_weights or None,
        )

        if not places:
            raise HTTPException(status_code=404, detail="No places found nearby. Try increasing radius.")

        # 3. Pick top 8 places for Groq to work with
        top_places = places[:8]
        places_text = "\n".join([
            f"- {p['title']} ({p['genre']}, vibe score: {p.get('vibe_score', 60)}%) — {p.get('why', '')} | maps: {p['platform_link']}"
            for p in top_places
        ])

        mood_context = f"Current mood: {request.mood}" if request.mood else "No specific mood"
        genres_context = ", ".join(top_genres) if top_genres else "varied tastes"

        # 4. Ask Groq to build the narrative itinerary
        from app.services.groq_service import get_groq_client
        import json as json_lib

        prompt = f"""You are a hyper-personalised travel curator. You know this person deeply:
- Explorer type: {explorer_type}
- Top taste genres: {genres_context}
- {mood_context}
- Time available: {request.duration_hours} hours

Nearby places available (already scored for this person's taste):
{places_text}

Your job: Pick the BEST 3 places from the list above and create a sequenced micro-itinerary — a personal story, not a generic list.

Rules:
- Pick exactly 3 places from the list above
- Sequence them logically (walking order, time of day flow)
- Each stop gets a personal narrative reason tied to THIS person's specific taste (mention their genres/explorer type)
- Estimate time at each stop
- Write a 1-sentence overall narrative that ties the whole escape together
- Use the exact place names and maps links from the list

Return ONLY valid JSON, no markdown:
{{
  "narrative": "One sentence that captures the whole vibe of this escape for this person",
  "explorer_type": "{explorer_type}",
  "total_hours": {request.duration_hours},
  "stops": [
    {{
      "order": 1,
      "title": "exact place name from list",
      "genre": "place type",
      "duration_mins": 60,
      "maps_link": "exact maps link from list",
      "personal_reason": "2 sentences — why THIS specific person with THESE specific tastes will love this right now",
      "vibe_score": 85,
      "transition": "how to get to next stop (walk X min / drive X min)"
    }}
  ]
}}"""

        client = get_groq_client()
        response = client.chat.completions.create(
            model="llama-3.3-70b-versatile",
            messages=[
                {"role": "system", "content": "You are a travel curator. Return ONLY valid JSON. No markdown, no explanation."},
                {"role": "user", "content": prompt}
            ],
            temperature=0.8,
            max_tokens=1200
        )

        content = response.choices[0].message.content.strip()
        if "```json" in content:
            content = content.split("```json")[1].split("```")[0]
        elif "```" in content:
            content = content.split("```")[1].split("```")[0]

        itinerary = json_lib.loads(content.strip())

        return {
            "itinerary": itinerary,
            "all_places": top_places,
            "explorer_type": explorer_type,
            "top_genres": top_genres,
            "mood": request.mood,
        }

    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Itinerary generation error: {e}")
        import traceback; traceback.print_exc()
        raise HTTPException(status_code=500, detail=str(e))


# ── Place Review Models ───────────────────────────────────────────────────────

class PlaceReviewRequest(BaseModel):
    place_id: str
    place_title: str
    place_genre: str
    vibe_reaction: str   # "matched" | "okay" | "missed"
    note: Optional[str] = None   # one-line optional text
    lat: Optional[float] = None
    lng: Optional[float] = None


class PlaceReviewsQuery(BaseModel):
    place_ids: list[str]


@router.post("/travel/review")
async def submit_place_review(
    review: PlaceReviewRequest,
    user_id: str = Depends(get_current_user_id)
):
    """
    User visited a place and rates whether it matched their vibe.
    Reactions: matched (🔥) | okay (😐) | missed (💀)
    Stored in Firestore, aggregated for community vibe score.
    Also updates the user's taste vector — if "missed", penalise that genre.
    """
    db = get_db()

    # Store the review
    review_ref = db.collection("place_reviews").document()
    review_ref.set({
        "user_id": user_id,
        "place_id": review.place_id,
        "place_title": review.place_title,
        "place_genre": review.place_genre,
        "vibe_reaction": review.vibe_reaction,
        "note": review.note or "",
        "lat": review.lat,
        "lng": review.lng,
        "created_at": datetime.utcnow(),
    })

    # Update aggregate stats on the place doc
    place_ref = db.collection("place_stats").document(review.place_id)
    place_doc = place_ref.get()
    if place_doc.exists:
        stats = place_doc.to_dict()
    else:
        stats = {"matched": 0, "okay": 0, "missed": 0, "total": 0, "notes": []}

    stats[review.vibe_reaction] = stats.get(review.vibe_reaction, 0) + 1
    stats["total"] = stats.get("total", 0) + 1
    if review.note:
        notes = stats.get("notes", [])
        notes = ([review.note] + notes)[:10]  # keep last 10 notes
        stats["notes"] = notes
    stats["place_title"] = review.place_title
    stats["place_genre"] = review.place_genre
    stats["updated_at"] = datetime.utcnow()

    # Community vibe score: % of people who said "matched"
    total = stats["total"]
    stats["community_vibe_score"] = round((stats.get("matched", 0) / total) * 100) if total > 0 else None

    place_ref.set(stats)

    # Update taste vector — "missed" means this genre didn't match, penalise it
    try:
        user_ref = db.collection("users").document(user_id)
        user_doc = user_ref.get()
        if user_doc.exists:
            user_data = user_doc.to_dict()
            tv = user_data.get("taste_vector", {})
            genre_weights = tv.get("genre_weights", {})
            genre_key = review.place_genre.lower().replace(" ", "_")
            current = genre_weights.get(genre_key, 0.5)
            if review.vibe_reaction == "matched":
                genre_weights[genre_key] = min(current + 0.12, 1.0)
            elif review.vibe_reaction == "okay":
                genre_weights[genre_key] = min(current + 0.03, 1.0)
            elif review.vibe_reaction == "missed":
                genre_weights[genre_key] = max(current - 0.15, 0.0)
            user_ref.update({"taste_vector.genre_weights": genre_weights})
    except Exception as e:
        logger.warning(f"Could not update taste vector from review: {e}")

    return {
        "message": "Review saved",
        "review_id": review_ref.id,
        "community_vibe_score": stats["community_vibe_score"],
        "total_reviews": stats["total"],
    }


@router.get("/travel/stats")
async def get_place_stats(
    place_ids: str = Query(..., description="Comma-separated place IDs"),
    user_id: str = Depends(get_current_user_id)
):
    """
    Batch-fetch community stats for a list of place IDs.
    Returns community_vibe_score, total reviews, recent notes.
    """
    db = get_db()
    ids = [pid.strip() for pid in place_ids.split(",") if pid.strip()]
    result = {}
    for pid in ids[:25]:  # cap at 25
        try:
            doc = db.collection("place_stats").document(pid).get()
            if doc.exists:
                data = doc.to_dict()
                result[pid] = {
                    "community_vibe_score": data.get("community_vibe_score"),
                    "total": data.get("total", 0),
                    "matched": data.get("matched", 0),
                    "okay": data.get("okay", 0),
                    "missed": data.get("missed", 0),
                    "notes": data.get("notes", [])[:3],
                }
        except Exception:
            pass
    return result


# ── Catch-all routes — MUST be last so specific routes above take priority ────

@router.get("/test/{category}")
async def test_recommendations(category: str):
    """Test endpoint without authentication"""
    valid_categories = ["movies", "songs", "tvShows", "books", "travel"]
    if category not in valid_categories:
        raise HTTPException(status_code=400, detail=f"Invalid category. Must be one of: {valid_categories}")
    try:
        recommendations = await generate_recommendations("test_user", category)
        return {"success": True, "count": len(recommendations), "recommendations": recommendations[:10]}
    except Exception as e:
        import traceback; traceback.print_exc()
        return {"success": False, "error": str(e), "traceback": traceback.format_exc()}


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
        import traceback; traceback.print_exc()
        raise HTTPException(status_code=500, detail=f"Error generating recommendations: {str(e)}")
