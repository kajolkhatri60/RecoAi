from fastapi import APIRouter, Depends, HTTPException
from app.middleware.auth import get_current_user_id
from app.config.firebase import get_db
from typing import Dict, Any
from datetime import datetime, timedelta
import asyncio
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


@router.get("/profile/full")
async def get_full_profile(user_id: str = Depends(get_current_user_id)):
    """Get complete user profile — Firestore sub-queries run in parallel"""
    db = get_db()
    try:
        user_doc = db.collection('users').document(user_id).get()
        if not user_doc.exists:
            raise HTTPException(status_code=404, detail="User not found")

        user_data = user_doc.to_dict()
        taste_vector = user_data.get("taste_vector", {})
        genre_weights = taste_vector.get("genre_weights", {})
        preferences = user_data.get("preferences", {})

        # Run all three sub-queries in parallel via thread pool
        loop = asyncio.get_event_loop()

        def _fetch_movies():
            return [d.to_dict() for d in
                db.collection("movie_feedback")
                  .where("user_id", "==", user_id)
                  .where("action", "==", "love")
                  .limit(10).stream()]

        def _fetch_songs():
            return [d.to_dict() for d in
                db.collection("feedback")
                  .where("user_id", "==", user_id)
                  .where("liked", "==", True)
                  .where("category", "==", "songs")
                  .limit(10).stream()]

        def _fetch_places():
            return [d.to_dict() for d in
                db.collection('users').document(user_id)
                  .collection('liked_places').limit(6).stream()]

        liked_movies, liked_songs, saved_places = await asyncio.gather(
            loop.run_in_executor(None, _fetch_movies),
            loop.run_in_executor(None, _fetch_songs),
            loop.run_in_executor(None, _fetch_places),
        )

        mood_history = taste_vector.get("mood_history", [])
        top_genres = sorted(genre_weights.items(), key=lambda x: x[1], reverse=True)[:8]
        domain_scores = taste_vector.get("domain_scores", {})

        radar_data = {
            "movies":  min(len(domain_scores.get("movies",  [])) * 15 + 30, 100),
            "music":   min(len(domain_scores.get("music",   [])) * 15 + 30, 100),
            "books":   min(len(domain_scores.get("books",   [])) * 15 + 20, 100),
            "tvShows": min(len(domain_scores.get("tvShows", [])) * 15 + 20, 100),
            "travel":  min(len(saved_places) * 20 + 20, 100),
        }

        from app.routes.recommendation import _get_explorer_type
        explorer_type = _get_explorer_type(dict(top_genres[:3])) if top_genres else "Eclectic Explorer"

        return {
            "user_id": user_id,
            "name": user_data.get("name", ""),
            "email": user_data.get("email", ""),
            "created_at": user_data.get("created_at", ""),
            "explorer_type": explorer_type,
            "top_genres": [{"genre": g, "weight": round(w, 2)} for g, w in top_genres],
            "radar_data": radar_data,
            "stats": {
                "movies_liked": len(liked_movies),
                "songs_liked": len(liked_songs),
                "places_saved": len(saved_places),
                "mood_sessions": len(mood_history),
            },
            "liked_movies": liked_movies,
            "liked_songs": liked_songs,
            "saved_places": saved_places,
            "mood_history": mood_history[-5:],
            "preferences": preferences,
        }
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Profile error: {e}")
        import traceback; traceback.print_exc()
        raise HTTPException(status_code=500, detail=str(e))


@router.get("/profile/social-trending")
async def get_social_trending(user_id: str = Depends(get_current_user_id)):
    """What people with similar taste are into — fast parallel version"""
    db = get_db()
    try:
        user_doc = db.collection('users').document(user_id).get()
        if not user_doc.exists:
            return {"movies": [], "songs": [], "places": []}

        user_data = user_doc.to_dict()
        genre_weights = user_data.get("taste_vector", {}).get("genre_weights", {})
        my_top_genres = set(g.lower() for g, w in genre_weights.items() if w > 0.4)

        if not my_top_genres:
            return {"movies": [], "songs": [], "places": [], "similar_users_count": 0}

        # Find similar users — cap scan at 50, keep top 5 matches only
        loop = asyncio.get_event_loop()

        def _find_similar():
            all_users = db.collection('users').limit(50).stream()
            matches = []
            for u in all_users:
                if u.id == user_id:
                    continue
                u_genres = set(
                    g.lower() for g, w in
                    u.to_dict().get("taste_vector", {}).get("genre_weights", {}).items()
                    if w > 0.4
                )
                overlap = len(my_top_genres & u_genres)
                if overlap >= 2:
                    matches.append(u.id)
                if len(matches) >= 5:  # stop early — we only need 5
                    break
            return matches

        similar_ids = await loop.run_in_executor(None, _find_similar)

        if not similar_ids:
            return {"movies": [], "songs": [], "places": [], "similar_users_count": 0}

        # Fetch all their liked content in parallel
        def _fetch_movies_for(uid):
            return [d.to_dict().get("movie_title", "") for d in
                db.collection("movie_feedback")
                  .where("user_id", "==", uid)
                  .where("action", "==", "love").limit(5).stream()]

        def _fetch_songs_for(uid):
            return [d.to_dict().get("item_id", "") for d in
                db.collection("feedback")
                  .where("user_id", "==", uid)
                  .where("liked", "==", True)
                  .where("category", "==", "songs").limit(5).stream()]

        def _fetch_places_for(uid):
            return [d.to_dict().get("title", "") for d in
                db.collection('users').document(uid)
                  .collection('liked_places').limit(5).stream()]

        tasks = []
        for uid in similar_ids:
            tasks.append(loop.run_in_executor(None, _fetch_movies_for, uid))
            tasks.append(loop.run_in_executor(None, _fetch_songs_for, uid))
            tasks.append(loop.run_in_executor(None, _fetch_places_for, uid))

        results = await asyncio.gather(*tasks)

        # results is [movies0, songs0, places0, movies1, songs1, places1, ...]
        movie_counts, song_counts, place_counts = {}, {}, {}
        for i, uid in enumerate(similar_ids):
            for title in results[i * 3]:
                if title: movie_counts[title] = movie_counts.get(title, 0) + 1
            for title in results[i * 3 + 1]:
                if title: song_counts[title] = song_counts.get(title, 0) + 1
            for title in results[i * 3 + 2]:
                if title: place_counts[title] = place_counts.get(title, 0) + 1

        return {
            "similar_users_count": len(similar_ids),
            "movies": [{"title": t, "count": c} for t, c in sorted(movie_counts.items(), key=lambda x: x[1], reverse=True)[:5]],
            "songs":  [{"title": t, "count": c} for t, c in sorted(song_counts.items(),  key=lambda x: x[1], reverse=True)[:5]],
            "places": [{"title": t, "count": c} for t, c in sorted(place_counts.items(), key=lambda x: x[1], reverse=True)[:5]],
        }
    except Exception as e:
        logger.error(f"Social trending error: {e}")
        return {"movies": [], "songs": [], "places": [], "similar_users_count": 0}


@router.post("/profile/personality")
async def generate_personality(user_id: str = Depends(get_current_user_id)):
    """Use Groq to generate a personalised personality description"""
    db = get_db()
    try:
        user_doc = db.collection('users').document(user_id).get()
        if not user_doc.exists:
            raise HTTPException(status_code=404, detail="User not found")

        user_data = user_doc.to_dict()
        taste_vector = user_data.get("taste_vector", {})
        genre_weights = taste_vector.get("genre_weights", {})
        top_genres = sorted(genre_weights.items(), key=lambda x: x[1], reverse=True)[:5]

        if not top_genres:
            return {"personality": "You're still building your taste profile. Like and dislike more content to unlock your personality."}

        genres_str = ", ".join([f"{g} ({round(w*100)}%)" for g, w in top_genres])

        from app.services.groq_service import get_groq_client
        client = get_groq_client()
        response = client.chat.completions.create(
            model="llama-3.3-70b-versatile",
            messages=[
                {"role": "system", "content": "You write short, insightful personality descriptions based on taste data. Be specific, warm, and a little poetic. Never generic."},
                {"role": "user", "content": f"""Based on these taste preferences: {genres_str}

Write 2-3 sentences describing this person's personality and what their taste says about them. Connect the dots across their different interests. Be specific — mention their actual genres. Make it feel like a horoscope that's actually accurate. Do NOT start with "You are" — start with something more poetic."""}
            ],
            temperature=0.9,
            max_tokens=200
        )
        personality = response.choices[0].message.content.strip()
        return {"personality": personality}
    except Exception as e:
        logger.error(f"Personality generation error: {e}")
        return {"personality": "Your taste is still taking shape. Keep exploring to unlock your full profile."}
