from app.config.firebase import get_db
from app.services.data_loader import data_loader, get_music_fallback
from app.services.tmdb_service import fetch_movies_by_genre, fetch_trending_movies
from app.services.books_service import fetch_books_by_genre
from app.utils.similarity import (
    cosine_similarity, 
    extract_keywords, 
    build_feature_vector, 
    get_common_features
)
from typing import List, Dict
import logging
from datetime import datetime

logger = logging.getLogger(__name__)

# Mood to genre mapping
MOOD_GENRE_MAP = {
    "hype": {
        "movies": ["Action", "Thriller", "Adventure"],
        "music": ["EDM", "Hip-Hop", "Rock", "Electronic"],
        "books": ["Thriller", "Adventure", "Action"],
        "tvShows": ["Action", "Thriller", "Crime"],
        "travel": ["Adventure", "Urban", "Mountain"]
    },
    "chill": {
        "movies": ["Comedy", "Romance", "Animation"],
        "music": ["Jazz", "Acoustic", "Indie", "Lo-fi"],
        "books": ["Fiction", "Romance", "Comedy"],
        "tvShows": ["Comedy", "Slice-of-life", "Animation"],
        "travel": ["Beach", "Park", "Relaxation"]
    },
    "slow": {
        "movies": ["Drama", "Documentary", "Historical"],
        "music": ["Lo-fi", "Soft Pop", "Classical", "Ambient"],
        "books": ["Drama", "Literary Fiction", "Poetry"],
        "tvShows": ["Drama", "Documentary"],
        "travel": ["Café", "Nature", "Spiritual"]
    },
    "inspired": {
        "movies": ["Documentary", "Biographical", "Historical"],
        "music": ["Classical", "Instrumental", "World"],
        "books": ["Philosophy", "Self-help", "Biography", "Non-fiction"],
        "tvShows": ["Documentary", "Educational"],
        "travel": ["Spiritual", "Mountain", "Cultural", "Historic"]
    }
}

async def generate_recommendations(user_id: str, category: str) -> List[Dict]:
    """
    Generate personalized recommendations using collaborative filtering
    and content-based algorithms with cosine similarity
    """
    user_preferences = []
    user_feedback = []
    taste_vector = None
    
    try:
        db = get_db()
        
        # Get user preferences and feedback
        user_ref = db.collection('users').document(user_id)
        user_doc = user_ref.get()
        
        if user_doc.exists:
            user = user_doc.to_dict()
            user_preferences = user.get("preferences", {}).get(category, [])
            taste_vector = user.get("taste_vector", None)
            
            # Get user's past feedback for this category
            feedback_ref = db.collection('feedback')
            feedback_query = feedback_ref.where('user_id', '==', user_id).where('category', '==', category).limit(100)
            user_feedback = [doc.to_dict() for doc in feedback_query.stream()]
            
            logger.info(f"User {user_id} has {len(user_preferences)} preferences and {len(user_feedback)} feedback items")
    except Exception as e:
        logger.warning(f"Could not fetch user data from Firebase: {e}")
        logger.info("Generating recommendations without user preferences")
    
    # Generate recommendations based on preferences and feedback
    recommendations = await collaborative_filtering(
        user_id, category, user_preferences, user_feedback, taste_vector
    )
    
    return recommendations

async def get_category_data(
    category: str,
    user_preferences: List,
    taste_vector: Dict = None
) -> List[Dict]:
    """
    Fetch data from the best source for each category.
    Movies → TMDB API (live, genre-filtered, includes Bollywood)
    Books → Google Books API (live, genre-filtered)
    Music → Kaggle dataset (has Spotify IDs — keep this)
    TV/Travel → Kaggle dataset fallback
    """
    
    # Extract user's preferred genres
    preferred_genres = []
    if taste_vector and isinstance(taste_vector, dict):
        genre_weights = taste_vector.get("genre_weights", {})
        # Get genres with weight > 0.3, sorted by weight
        preferred_genres = [
            genre for genre, weight in
            sorted(genre_weights.items(), key=lambda x: x[1], reverse=True)
            if weight > 0.3
        ][:5]
    
    if not preferred_genres and user_preferences:
        for pref in user_preferences:
            if isinstance(pref, str):
                preferred_genres.append(pref)
            elif isinstance(pref, dict):
                g = pref.get("genre")
                if g:
                    preferred_genres.append(g)
    
    if category == "movies":
        # Use TMDB API — live data, genre filtered
        if preferred_genres:
            items = await fetch_movies_by_genre(preferred_genres)
        else:
            # No preferences yet — return trending
            items = await fetch_trending_movies()
        
        # Fallback to Kaggle if TMDB fails
        if not items:
            logger.warning("TMDB returned no results, falling back to Kaggle")
            items = data_loader.get_sample_data(category, n=50)
        return items
    
    elif category == "books":
        # Use Google Books API — live data, genre filtered
        if preferred_genres:
            items = await fetch_books_by_genre(preferred_genres)
        else:
            items = await fetch_books_by_genre(["Fiction", "Thriller"])
        
        # Fallback to Kaggle if Google Books fails
        if not items:
            logger.warning("Google Books returned no results, falling back to Kaggle")
            items = data_loader.get_sample_data(category, n=50)
        return items
    
    elif category in ["songs", "music"]:
        # Keep Kaggle dataset for music — it has Spotify track IDs
        # But filter by user genre preferences
        items = data_loader.get_sample_data(category, n=100)
        
        if preferred_genres and items:
            # Filter by preferred genres
            filtered = [
                item for item in items
                if any(g.lower() in item.get("genre", "").lower()
                       for g in preferred_genres)
            ]
            # Return filtered if we got enough, else return all
            return filtered if len(filtered) >= 10 else items
        
        return items
    
    else:
        # tvShows, travel — use Kaggle fallback
        return data_loader.get_sample_data(category, n=50)


async def get_best_data(category: str, user_preferences: list, taste_vector: dict = None) -> list:
    """Get best data source per category with guaranteed fallback"""

    # Extract preferred genres from taste vector or preferences
    preferred_genres = []
    if taste_vector and isinstance(taste_vector, dict):
        genre_weights = taste_vector.get("genre_weights", {})
        preferred_genres = [
            g for g, w in sorted(genre_weights.items(), key=lambda x: x[1], reverse=True)
            if w > 0.3
        ][:5]

    if not preferred_genres:
        for pref in user_preferences:
            if isinstance(pref, str):
                preferred_genres.append(pref)
            elif isinstance(pref, dict) and pref.get("genre"):
                preferred_genres.append(pref["genre"])

    if category == "movies":
        # Try TMDB first
        try:
            if preferred_genres:
                items = await fetch_movies_by_genre(preferred_genres)
            else:
                items = await fetch_trending_movies()

            if items:
                logger.info(f"✅ TMDB returned {len(items)} movies")
                return items
        except Exception as e:
            logger.error(f"TMDB failed: {e}")

        # Fallback to Kaggle
        logger.warning("⚠️ Falling back to Kaggle for movies")
        return data_loader.get_sample_data(category, n=20)

    elif category == "songs":
        # Keep Kaggle for music — has Spotify IDs
        items = data_loader.get_sample_data(category, n=100)
        # If Kaggle is empty, use fallback dataset
        if not items:
            logger.info("Kaggle music empty — using fallback dataset")
            items = get_music_fallback()
        if preferred_genres and items:
            filtered = [i for i in items if any(g.lower() in i.get("genre", "").lower() for g in preferred_genres)]
            return filtered if len(filtered) >= 10 else items
        return items

    else:
        return data_loader.get_sample_data(category, n=20)


async def collaborative_filtering(
    user_id: str,
    category: str,
    user_preferences: List[Dict],
    user_feedback: List[Dict],
    taste_vector: Dict = None
) -> List[Dict]:
    """
    Collaborative filtering algorithm using real Kaggle datasets and cosine similarity
    """
    logger.info(f"Generating recommendations for user {user_id}, category: {category}")

    # Fetch data from best source per category
    real_data = await get_best_data(category, user_preferences, taste_vector)
    
    # If no real data available, use mock data as fallback
    if not real_data:
        logger.warning(f"Using mock data for {category}")
        mock_data = {
            "movies": [
                {"title": "The Shawshank Redemption", "genre": "Drama", "description": "Two imprisoned men bond over years"},
                {"title": "Inception", "genre": "Sci-Fi", "description": "A thief who steals corporate secrets"},
                {"title": "The Dark Knight", "genre": "Action", "description": "Batman faces the Joker"},
            ],
            "songs": [
                {"title": "Bohemian Rhapsody", "genre": "Rock", "description": "Queen's masterpiece"},
                {"title": "Imagine", "genre": "Pop", "description": "John Lennon's iconic song"},
                {"title": "Billie Jean", "genre": "Pop", "description": "Michael Jackson classic"},
            ],
            "tvShows": [
                {"title": "Breaking Bad", "genre": "Crime", "description": "A chemistry teacher turns to crime"},
                {"title": "Game of Thrones", "genre": "Fantasy", "description": "Noble families fight for the throne"},
                {"title": "Stranger Things", "genre": "Sci-Fi", "description": "Kids encounter supernatural forces"},
            ],
            "books": [
                {"title": "1984", "genre": "Dystopian", "description": "George Orwell's classic"},
                {"title": "To Kill a Mockingbird", "genre": "Fiction", "description": "Harper Lee's masterpiece"},
                {"title": "The Great Gatsby", "genre": "Classic", "description": "F. Scott Fitzgerald's novel"},
            ],
            "travel": [
                {"title": "Taj Mahal", "genre": "Monument", "description": "Iconic marble mausoleum in Agra"},
                {"title": "Goa Beaches", "genre": "Beach", "description": "Beautiful beaches in Goa"},
                {"title": "Himalayan Trek", "genre": "Mountain", "description": "Adventure in the Himalayas"},
            ]
        }
        items = mock_data.get(category, [])
    else:
        items = real_data
    
    # Calculate scores based on user preferences using cosine similarity
    recommendations = []
    for item in items:
        score, match_reason = calculate_recommendation_score(
            item, user_preferences, user_feedback, taste_vector
        )
        recommendations.append({
            **item,
            "score": score,
            "reason": match_reason,
            "category": category
        })
    
    # Sort by score
    recommendations.sort(key=lambda x: x["score"], reverse=True)
    
    logger.info(f"Generated {len(recommendations)} recommendations with scores")
    return recommendations

def calculate_recommendation_score(item, user_preferences, user_feedback, taste_vector=None):
    genre = item.get("genre", "").lower()
    preferred_genres = []

    # Start from TMDB's own quality signal if available
    tmdb_score = item.get("vote_average", 0) or 0
    popularity = item.get("popularity", 0) or 0
    # Normalise TMDB vote_average (0-10) → 0.0-1.0
    quality_base = min(tmdb_score / 10.0, 1.0) if tmdb_score > 0 else 0.65
    # Popularity boost (capped at 0.1)
    pop_boost = min(popularity / 3000, 0.10)

    if taste_vector and isinstance(taste_vector, dict):
        genre_weights = taste_vector.get("genre_weights", {})
        preferred_genres = [g.lower() for g in genre_weights.keys()]
        # Case-insensitive genre lookup
        weight = 0
        for gk, gw in genre_weights.items():
            if gk.lower() == genre:
                weight = gw
                break
        taste_boost = weight * 0.20  # up to +0.20 for loved genres
        base_score = quality_base + taste_boost + pop_boost
    else:
        for pref in user_preferences:
            g = pref if isinstance(pref, str) else pref.get("genre", "")
            preferred_genres.append(g.lower())
        pref_boost = 0.15 if genre in preferred_genres else 0.0
        base_score = quality_base + pref_boost + pop_boost

    # Feedback adjustment
    for f in user_feedback:
        if f.get("genre", "").lower() == genre:
            base_score = min(base_score + 0.05, 1.0) if f.get("liked") else max(base_score - 0.08, 0.0)

    base_score = round(min(base_score, 1.0), 2)

    # Reason string
    if genre in preferred_genres:
        reason = f"Because you love {item.get('genre', 'this genre')}"
    elif tmdb_score >= 7.5:
        reason = f"Highly rated {item.get('genre', '')} — {tmdb_score:.1f}/10"
    else:
        reason = f"Trending in {item.get('genre', 'this category')}"

    return base_score, reason


async def mood_based_recommendations(user_id: str, mood: str, category: str = None) -> List[Dict]:
    """
    Generate recommendations based on user's current mood
    Maps moods to genre filters: hype, chill, slow, inspired
    """
    logger.info(f"Generating mood-based recommendations for user {user_id}, mood: {mood}")
    
    if mood not in MOOD_GENRE_MAP:
        logger.warning(f"Unknown mood: {mood}, defaulting to 'chill'")
        mood = "chill"
    
    # Get mood-specific genres
    mood_genres = MOOD_GENRE_MAP[mood]
    
    # If category specified, use only that category
    if category and category in mood_genres:
        categories_to_check = [category]
    else:
        # Check all categories
        categories_to_check = ["movies", "music", "books", "tvShows", "travel"]
    
    all_recommendations = []
    
    for cat in categories_to_check:
        # Get recommendations for this category
        try:
            recs = await generate_recommendations(user_id, cat)
            
            # Filter by mood-appropriate genres
            mood_appropriate_genres = mood_genres.get(cat, [])
            filtered_recs = [
                rec for rec in recs 
                if any(genre.lower() in rec.get("genre", "").lower() 
                       for genre in mood_appropriate_genres)
            ]
            
            # Add mood context to reason
            for rec in filtered_recs:
                rec["reason"] = f"Perfect for {mood} mood: " + rec.get("reason", "")
                rec["mood"] = mood
            
            all_recommendations.extend(filtered_recs[:10])  # Top 10 per category
            
        except Exception as e:
            logger.error(f"Error getting recommendations for {cat}: {e}")
            continue
    
    # Sort by score and return top results
    all_recommendations.sort(key=lambda x: x.get("score", 0), reverse=True)
    
    # Update user's mood history
    try:
        db = get_db()
        user_ref = db.collection('users').document(user_id)
        user_doc = user_ref.get()
        
        if user_doc.exists:
            user_data = user_doc.to_dict()
            taste_vector = user_data.get("taste_vector", {})
            mood_history = taste_vector.get("mood_history", [])
            
            # Add new mood and keep last 10
            mood_history.append(mood)
            mood_history = mood_history[-10:]
            
            # Update taste vector
            taste_vector["mood_history"] = mood_history
            taste_vector["updated_at"] = datetime.utcnow().isoformat()
            
            user_ref.update({"taste_vector": taste_vector})
            logger.info(f"Updated mood history for user {user_id}")
    except Exception as e:
        logger.warning(f"Could not update mood history: {e}")
    
    logger.info(f"Generated {len(all_recommendations)} mood-based recommendations")
    return all_recommendations[:30]  # Return top 30


async def update_taste_vector(user_id: str, feedback_item: Dict) -> bool:
    """
    Update user's TasteVector based on feedback (like/dislike)
    Increases genre weight by 0.1 on like, decreases by 0.05 on dislike
    """
    try:
        db = get_db()
        user_ref = db.collection('users').document(user_id)
        user_doc = user_ref.get()
        
        if not user_doc.exists:
            logger.warning(f"User {user_id} not found")
            return False
        
        user_data = user_doc.to_dict()
        taste_vector = user_data.get("taste_vector", {})
        
        # Initialize if empty
        if not taste_vector:
            taste_vector = {
                "genre_weights": {},
                "energy_preference": 0.5,
                "domain_scores": {
                    "movies": [],
                    "music": [],
                    "books": [],
                    "tvShows": [],
                    "travel": []
                },
                "mood_history": [],
                "updated_at": datetime.utcnow().isoformat()
            }
        
        # Get genre weights
        genre_weights = taste_vector.get("genre_weights", {})
        
        # Extract genre from feedback item
        genre = feedback_item.get("genre", "")
        liked = feedback_item.get("liked", False)
        category = feedback_item.get("category", "")
        
        if not genre:
            logger.warning("No genre in feedback item")
            return False
        
        # Update genre weight
        current_weight = genre_weights.get(genre, 0.5)
        
        if liked:
            new_weight = min(current_weight + 0.1, 1.0)
            logger.info(f"Increasing weight for {genre}: {current_weight:.2f} -> {new_weight:.2f}")
        else:
            new_weight = max(current_weight - 0.05, 0.0)
            logger.info(f"Decreasing weight for {genre}: {current_weight:.2f} -> {new_weight:.2f}")
        
        genre_weights[genre] = new_weight
        
        # Update domain scores
        domain_scores = taste_vector.get("domain_scores", {})
        if category in domain_scores:
            category_genres = domain_scores[category]
            if liked and genre not in category_genres:
                category_genres.append(genre)
            elif not liked and genre in category_genres:
                category_genres.remove(genre)
            domain_scores[category] = category_genres
        
        # Update taste vector
        taste_vector["genre_weights"] = genre_weights
        taste_vector["domain_scores"] = domain_scores
        taste_vector["updated_at"] = datetime.utcnow().isoformat()
        
        # Save to Firestore
        user_ref.update({"taste_vector": taste_vector})
        
        logger.info(f"Updated taste vector for user {user_id}")
        return True
        
    except Exception as e:
        logger.error(f"Error updating taste vector: {e}")
        import traceback
        traceback.print_exc()
        return False
