"""
TMDB API Service
Fetches real-time movie and TV show data from The Movie Database
"""
import httpx
import os
import logging
from typing import List, Dict, Optional

logger = logging.getLogger(__name__)

def get_tmdb_key() -> str:
    try:
        from app.config.settings import settings
        return settings.TMDB_API_KEY or ""
    except:
        return os.getenv("TMDB_API_KEY", "")
TMDB_BASE_URL = "https://api.themoviedb.org/3"
TMDB_IMAGE_BASE = "https://image.tmdb.org/t/p/w500"

# TMDB genre ID mapping
TMDB_GENRE_MAP = {
    "Action": 28, "Adventure": 12, "Animation": 16,
    "Comedy": 35, "Crime": 80, "Documentary": 99,
    "Drama": 18, "Fantasy": 14, "Horror": 27,
    "Romance": 10749, "Sci-Fi": 878, "Thriller": 53,
    "Mystery": 9648, "Music": 10402, "History": 36,
    "Biography": 36, "Family": 10751
}

# Language codes
LANGUAGE_MAP = {
    "bollywood": "hi",
    "hindi": "hi",
    "english": "en",
    "korean": "ko",
    "japanese": "ja",
    "tamil": "ta",
    "telugu": "te"
}


async def fetch_movies_by_genre(
    genres: List[str],
    language: str = None,
    page: int = 1,
    year: int = None
) -> List[Dict]:
    """
    Fetch movies from TMDB filtered by genre and optionally language/year
    genres: list of genre names e.g. ["Thriller", "Action"]
    language: ISO 639-1 code e.g. "hi" for Hindi/Bollywood
    """
    TMDB_API_KEY = get_tmdb_key()
    if not TMDB_API_KEY:
        logger.error("TMDB_API_KEY not set")
        return []
    
    # Convert genre names to TMDB IDs
    genre_ids = []
    for genre in genres:
        genre_title = genre.title()
        if genre_title in TMDB_GENRE_MAP:
            genre_ids.append(str(TMDB_GENRE_MAP[genre_title]))
    
    params = {
        "api_key": TMDB_API_KEY,
        "sort_by": "popularity.desc",
        "page": page,
        "include_adult": False,
        "language": "en-US"
    }
    
    if genre_ids:
        params["with_genres"] = ",".join(genre_ids)
    
    if language:
        params["with_original_language"] = language
    
    if year:
        params["primary_release_year"] = year
    
    try:
        async with httpx.AsyncClient(timeout=10.0) as client:
            response = await client.get(
                f"{TMDB_BASE_URL}/discover/movie",
                params=params
            )
            response.raise_for_status()
            data = response.json()
        
        movies = []
        for movie in data.get("results", []):
            processed = process_tmdb_movie(movie)
            if processed:
                movies.append(processed)
        
        logger.info(f"Fetched {len(movies)} movies from TMDB for genres: {genres}")
        return movies
    
    except Exception as e:
        logger.error(f"TMDB API error: {e}")
        return []


async def search_movies(query: str, language: str = "en-US") -> List[Dict]:
    """Search movies by title/keyword"""
    TMDB_API_KEY = get_tmdb_key()
    if not TMDB_API_KEY:
        return []
    
    try:
        async with httpx.AsyncClient(timeout=10.0) as client:
            response = await client.get(
                f"{TMDB_BASE_URL}/search/movie",
                params={
                    "api_key": TMDB_API_KEY,
                    "query": query,
                    "language": language,
                    "include_adult": False
                }
            )
            response.raise_for_status()
            data = response.json()
        
        return [process_tmdb_movie(m) for m in data.get("results", []) if process_tmdb_movie(m)]
    
    except Exception as e:
        logger.error(f"TMDB search error: {e}")
        return []


async def fetch_trending_movies(time_window: str = "week") -> List[Dict]:
    """Fetch trending movies — great fallback when no user preferences"""
    TMDB_API_KEY = get_tmdb_key()
    print(f"DEBUG fetch_trending_movies - API KEY: {TMDB_API_KEY[:10] if TMDB_API_KEY else 'NONE - KEY IS EMPTY'}")
    if not TMDB_API_KEY:
        return []
    
    try:
        async with httpx.AsyncClient(timeout=10.0) as client:
            response = await client.get(
                f"{TMDB_BASE_URL}/trending/movie/{time_window}",
                params={"api_key": TMDB_API_KEY}
            )
            response.raise_for_status()
            data = response.json()
        
        return [process_tmdb_movie(m) for m in data.get("results", []) if process_tmdb_movie(m)]
    
    except Exception as e:
        logger.error(f"TMDB trending error: {e}")
        return []


def process_tmdb_movie(movie: dict) -> Optional[Dict]:
    """Convert TMDB movie object to our standard format"""
    try:
        title = movie.get("title", "") or movie.get("name", "")
        if not title:
            return None
        
        tmdb_id = movie.get("id", "")
        poster_path = movie.get("poster_path", "")
        overview = movie.get("overview", "No description available")
        vote_average = movie.get("vote_average", 0)
        popularity = movie.get("popularity", 0)
        release_date = movie.get("release_date", "")
        genre_ids = movie.get("genre_ids", [])
        
        # Reverse map genre ID to name
        reverse_genre_map = {v: k for k, v in TMDB_GENRE_MAP.items()}
        genre = reverse_genre_map.get(genre_ids[0], "Unknown") if genre_ids else "Unknown"
        
        netflix_query = title.replace(" ", "+")
        
        return {
            "id": str(tmdb_id),
            "title": title,
            "genre": genre,
            "description": overview[:200] if overview else "No description available",
            "score": round(vote_average / 10, 2) if vote_average else 0.7,
            "release_date": release_date,
            "popularity": popularity,
            "vote_average": vote_average,
            "poster_url": f"{TMDB_IMAGE_BASE}{poster_path}" if poster_path else None,
            "platform_link": f"https://www.netflix.com/search?q={netflix_query}",
            "platform_name": "Netflix",
            "platform_action": "Search on Netflix",
            "platform_color": "#E50914",
            "tmdb_link": f"https://www.themoviedb.org/movie/{tmdb_id}",
            "source": "tmdb"
        }
    except Exception as e:
        logger.error(f"Error processing TMDB movie: {e}")
        return None
