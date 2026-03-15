from fastapi import APIRouter, Depends, HTTPException, Query
from app.middleware.auth import get_current_user_id
from app.models.recommendation import FeedbackSubmit
from app.services.recommendation.engine import (
    generate_recommendations,
    mood_based_recommendations,
    update_taste_vector
)
from app.services.location_service import get_location_recommendations
from app.services.groq_service import get_similar_movies, get_vibe_movies, get_similar_songs, get_mood_songs
from app.services.tmdb_search_service import search_movie_on_tmdb
from app.services.data_loader import get_music_fallback, FALLBACK_MUSIC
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

class MusicDiscoverRequest(BaseModel):
    mode: str = "auto"           # "auto" | "similar"
    based_on: Optional[str] = None   # song/artist name for similar mode
    mood: Optional[str] = None
    genres: Optional[list] = []
    language: Optional[str] = "mixed"


@router.post("/music/discover")
async def discover_music(
    request: MusicDiscoverRequest,
    user_id: str = Depends(get_current_user_id)
):
    """AI-powered music discovery — similar to a song, or mood/genre based"""
    from urllib.parse import quote
    import json as json_lib

    # Get user taste vector for genre hints
    preferred_genres = request.genres or []
    try:
        db = get_db()
        user_doc = db.collection("users").document(user_id).get()
        if user_doc.exists:
            tv = user_doc.to_dict().get("taste_vector", {})
            music_prefs = tv.get("music_preferences", {})
            if not preferred_genres:
                preferred_genres = music_prefs.get("music_types", [])
    except Exception:
        pass

    mood = request.mood or "chill"
    language = request.language or "mixed"

    try:
        if request.mode == "similar" and request.based_on:
            songs = await get_similar_songs(request.based_on, mood)
            result_label = f"Because you love {request.based_on}"
        else:
            songs = await get_mood_songs(mood, preferred_genres, language)
            result_label = f"Perfect for your {mood} mood"

        if not songs:
            # Fallback to static dataset
            from app.services.data_loader import get_music_fallback
            songs = get_music_fallback(mood_filter=mood)
            result_label = f"Top picks for {mood} mood"

        # Enrich with platform URLs
        enriched = []
        for i, s in enumerate(songs[:20]):
            artist = s.get("artist", "")
            title  = s.get("title", "")
            q = quote(f"{artist} {title}")
            # Vary scores: exact genre match = higher
            base = 0.72 if s.get("genre") == "bollywood" else 0.65
            score = round(min(base + (i % 7) * 0.03, 0.95), 2)
            enriched.append({
                "title": title,
                "artist": artist,
                "album": s.get("album", ""),
                "genre": s.get("genre", "pop"),
                "mood_tag": s.get("mood_tag", mood),
                "reason": s.get("reason", ""),
                "score": score,
                "poster_url": None,
                "spotify_search_url": f"https://open.spotify.com/search/{q}",
                "youtube_search_url": f"https://www.youtube.com/results?search_query={q}",
                "gaana_url": f"https://gaana.com/search/{quote(title)}",
                "saavn_url": f"https://www.jiosaavn.com/search/{quote(title)}",
            })

        return {
            "results": enriched,
            "result_label": result_label,
            "mood": mood,
            "genres": preferred_genres,
            "mode": request.mode,
        }

    except Exception as e:
        logger.error(f"Music discover error: {e}")
        import traceback; traceback.print_exc()
        raise HTTPException(status_code=500, detail=str(e))


@router.get("/music/search")
async def search_music(
    q: str = Query(..., min_length=1),
    search_type: str = Query("artist", regex="^(artist|song|album|mood)$"),
    mood: Optional[str] = Query(None),
    user_id: str = Depends(get_current_user_id)
):
    """Search music with priority-based scoring: exact=100, starts_with=80, contains=60, word_match=40"""
    from app.services.data_loader import FALLBACK_MUSIC
    from urllib.parse import quote

    q_lower = q.strip().lower()
    q_words = set(q_lower.split())

    def score_item(item):
        if search_type == "artist":
            fields = [item.get("artist", "").lower()]
        elif search_type == "song":
            fields = [item.get("title", "").lower()]
        elif search_type == "album":
            fields = [item.get("album", "").lower()]
        elif search_type == "mood":
            fields = [item.get("mood_tag", "").lower(), item.get("genre", "").lower()]
        else:
            fields = [item.get("artist", "").lower(), item.get("title", "").lower()]

        best = 0
        for f in fields:
            if not f:
                continue
            if f == q_lower:
                best = max(best, 100)
            elif f.startswith(q_lower):
                best = max(best, 80)
            elif q_lower in f:
                best = max(best, 60)
            else:
                f_words = set(f.split())
                if q_words & f_words:
                    best = max(best, 40)
        return best

    scored = []
    for track in FALLBACK_MUSIC:
        s = score_item(track)
        if s == 0:
            continue
        # Apply mood filter if provided
        if mood and track.get("mood_tag") != mood:
            continue
        artist = track.get("artist", "")
        title  = track.get("title", "")
        search_q = quote(f"{artist} {title}")
        scored.append({
            "id": f"fallback_{len(scored)}",
            "title": title,
            "artist": artist,
            "album": track.get("album", ""),
            "genre": track.get("genre", "pop"),
            "mood_tag": track.get("mood_tag", "chill"),
            "score": round(s / 100, 2),
            "poster_url": None,
            "spotify_search_url": f"https://open.spotify.com/search/{search_q}",
            "youtube_search_url": f"https://www.youtube.com/results?search_query={search_q}",
            "platform_link": f"https://open.spotify.com/search/{search_q}",
            "platform_name": "Spotify",
            "_search_score": s,
        })

    scored.sort(key=lambda x: x["_search_score"], reverse=True)
    for item in scored:
        del item["_search_score"]

    return {"query": q, "search_type": search_type, "count": len(scored), "results": scored[:20]}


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

        async def enrich(suggestion):
            query = suggestion.get("tmdb_query") or suggestion.get("title")
            year = suggestion.get("year")
            tmdb_data = await search_movie_on_tmdb(query, year)
            if not tmdb_data or not tmdb_data.get("poster_url"):
                tmdb_data = await search_movie_on_tmdb(query, None)
            if not tmdb_data or not tmdb_data.get("poster_url"):
                tmdb_data = await search_movie_on_tmdb(suggestion.get("title"), None)
            title = suggestion.get("title", "")
            return {
                "title": title,
                "year": tmdb_data.get("year") if tmdb_data else suggestion.get("year"),
                "language": suggestion.get("language", ""),
                "reason": suggestion.get("reason", ""),
                "poster_url": tmdb_data.get("poster_url") if tmdb_data else None,
                "rating": tmdb_data.get("rating") if tmdb_data else None,
                "netflix_link": f"https://www.netflix.com/search?q={title.replace(' ', '+')}",
                "prime_link": f"https://www.primevideo.com/search?phrase={title.replace(' ', '+')}",
                "tmdb_link": tmdb_data.get("tmdb_link") if tmdb_data else None,
                "overview": tmdb_data.get("overview", "") if tmdb_data else "",
                "source": "ai"
            }

        results = await asyncio.gather(*[enrich(s) for s in suggestions])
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

        async def enrich(suggestion):
            query = suggestion.get("tmdb_query") or suggestion.get("title")
            year = suggestion.get("year")
            tmdb_data = await search_movie_on_tmdb(query, year)
            if not tmdb_data or not tmdb_data.get("poster_url"):
                tmdb_data = await search_movie_on_tmdb(query, None)
            if not tmdb_data or not tmdb_data.get("poster_url"):
                tmdb_data = await search_movie_on_tmdb(suggestion.get("title"), None)
            title = suggestion.get("title", "")
            return {
                "title": title,
                "year": tmdb_data.get("year") if tmdb_data else suggestion.get("year"),
                "language": suggestion.get("language", ""),
                "reason": suggestion.get("reason", ""),
                "poster_url": tmdb_data.get("poster_url") if tmdb_data else None,
                "rating": tmdb_data.get("rating") if tmdb_data else None,
                "netflix_link": f"https://www.netflix.com/search?q={title.replace(' ', '+')}",
                "prime_link": f"https://www.primevideo.com/search?phrase={title.replace(' ', '+')}",
                "tmdb_link": tmdb_data.get("tmdb_link") if tmdb_data else None,
                "overview": tmdb_data.get("overview", "") if tmdb_data else "",
                "source": "ai"
            }

        results = await asyncio.gather(*[enrich(s) for s in suggestions])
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
        if request.mode == "similar" and request.based_on:
            prompt = f"""You are a movie/show recommendation expert with deep knowledge of Indian (Hindi, Tamil, Telugu, Malayalam), Korean, and Hollywood content.

The user just finished watching: "{request.based_on}"

First, identify what "{request.based_on}" is — its genre, tone, language, themes, and why people love it.
Then suggest 18 movies or shows that match the SAME VIBE and tone.

Rules:
- If it's a light-hearted slice-of-life Indian show (like Panchayat, Mirzapur, Scam 1992, etc.), suggest similar Indian content FIRST, then Korean/Hollywood equivalents
- Match the emotional tone exactly — if it's wholesome/comedy/drama, don't suggest dark thrillers
- Prefer titles from 2010 onwards that are popular and exist on TMDB
- Mix languages: Hindi, Tamil, Telugu, Korean, English
- For Indian titles, use the English transliteration as tmdb_query (e.g. "Panchayat" not "पंचायत")

Return ONLY a valid JSON array, no markdown, no explanation:
[{{"title":"","year":2023,"language":"Hindi","reason":"short specific reason why this matches the vibe of {request.based_on}","tmdb_query":"english title for tmdb"}}]"""
        else:
            prompt = f"""You are a movie/show recommendation expert.

User profile:
- Favourite genres: {', '.join(movie_genres)}
- Current mood: {mood or 'relaxed'}

Suggest 18 perfect movies/shows for right now.
- Mix Indian (Bollywood/South Indian), Korean, Hollywood
- Prefer 2015 onwards, popular titles that exist on TMDB
- Match the mood: if mood is easy/chill, avoid dark/intense content
- For Indian titles, use English transliteration as tmdb_query

Return ONLY a valid JSON array, no markdown, no explanation:
[{{"title":"","year":2023,"language":"Hindi","reason":"why this fits right now","tmdb_query":"english title for tmdb"}}]"""

        from app.services.groq_service import get_groq_client
        import json as json_lib
        client = get_groq_client()
        response = client.chat.completions.create(
            model="llama-3.3-70b-versatile",
            messages=[
                {"role": "system", "content": "You are a movie recommendation expert. You always return ONLY valid JSON arrays. No markdown, no explanation, no extra text."},
                {"role": "user", "content": prompt}
            ],
            temperature=0.75,
            max_tokens=2800
        )
        content = response.choices[0].message.content.strip()
        # Strip markdown code fences
        if "```json" in content:
            content = content.split("```json")[1].split("```")[0]
        elif "```" in content:
            content = content.split("```")[1].split("```")[0]
        content = content.strip()
        # Parse — handle both array and wrapped object
        parsed = json_lib.loads(content)
        if isinstance(parsed, dict):
            # Groq sometimes wraps: {"recommendations": [...]}
            suggestions = next((v for v in parsed.values() if isinstance(v, list)), [])
        else:
            suggestions = parsed

        # Enrich with TMDB — retry without year if no poster found
        from app.services.tmdb_search_service import search_movie_on_tmdb

        async def enrich(s):
            query = s.get("tmdb_query") or s.get("title")
            year = s.get("year")
            tmdb = await search_movie_on_tmdb(query, year)
            # If no poster, retry without year constraint
            if not tmdb or not tmdb.get("poster_url"):
                tmdb = await search_movie_on_tmdb(query, None)
            # If still nothing, try just the plain title
            if not tmdb or not tmdb.get("poster_url"):
                tmdb = await search_movie_on_tmdb(s.get("title"), None)
            title = s.get("title", "")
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
                "source": "ai"
            }

        results = await asyncio.gather(*[enrich(s) for s in suggestions])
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
