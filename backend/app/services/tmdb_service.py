"""
TMDB API Service - Fixed version
"""
import httpx
import os
import logging
import time
from typing import List, Dict, Optional

logger = logging.getLogger(__name__)

TMDB_BASE_URL = "https://api.themoviedb.org/3"
TMDB_IMAGE_BASE = "https://image.tmdb.org/t/p/w500"
TMDB_BACKDROP_BASE = "https://image.tmdb.org/t/p/w1280"

# Simple in-memory cache: key → (timestamp, data)
_cache: Dict[str, tuple] = {}
_CACHE_TTL = 600  # 10 minutes


def _cache_get(key: str):
    entry = _cache.get(key)
    if entry and (time.time() - entry[0]) < _CACHE_TTL:
        return entry[1]
    return None


def _cache_set(key: str, data):
    _cache[key] = (time.time(), data)

TMDB_GENRE_MAP = {
    "Action": 28, "Adventure": 12, "Animation": 16,
    "Comedy": 35, "Crime": 80, "Documentary": 99,
    "Drama": 18, "Fantasy": 14, "Horror": 27,
    "Romance": 10749, "Sci-Fi": 878, "Thriller": 53,
    "Mystery": 9648, "Music": 10402, "History": 36,
    "Biography": 36, "Family": 10751
}


def get_api_key() -> str:
    key = os.environ.get("TMDB_API_KEY", "")
    if not key:
        try:
            from app.config.settings import settings
            key = settings.TMDB_API_KEY or ""
        except:
            pass
    return key


async def fetch_movies_by_genre(genres: List[str], language: str = None) -> List[Dict]:
    api_key = get_api_key()
    if not api_key:
        logger.error("TMDB_API_KEY is empty")
        return []

    genre_ids = []
    for genre in genres:
        gid = TMDB_GENRE_MAP.get(genre.title())
        if gid:
            genre_ids.append(str(gid))

    cache_key = f"genre:{'_'.join(sorted(genres))}:{language or 'any'}"
    cached = _cache_get(cache_key)
    if cached:
        logger.info(f"TMDB cache hit for genres {genres}")
        return cached

    params = {
        "api_key": api_key,
        "sort_by": "popularity.desc",
        "include_adult": False,
        "language": "en-US",
        "page": 1
    }
    if genre_ids:
        params["with_genres"] = ",".join(genre_ids)
    if language:
        params["with_original_language"] = language

    try:
        async with httpx.AsyncClient(timeout=15.0) as client:
            resp = await client.get(f"{TMDB_BASE_URL}/discover/movie", params=params)
            resp.raise_for_status()
            results = resp.json().get("results", [])
            movies = [m for m in (process_movie(r) for r in results) if m]
            logger.info(f"TMDB returned {len(movies)} movies for genres {genres}")
            _cache_set(cache_key, movies)
            return movies
    except Exception as e:
        logger.error(f"TMDB fetch_movies_by_genre error: {e}")
        return []


async def fetch_trending_movies() -> List[Dict]:
    api_key = get_api_key()
    if not api_key:
        logger.error("TMDB_API_KEY is empty")
        return []

    cache_key = "trending:week"
    cached = _cache_get(cache_key)
    if cached:
        logger.info("TMDB cache hit for trending")
        return cached

    try:
        async with httpx.AsyncClient(timeout=15.0) as client:
            resp = await client.get(
                f"{TMDB_BASE_URL}/trending/movie/week",
                params={"api_key": api_key}
            )
            resp.raise_for_status()
            results = resp.json().get("results", [])
            movies = [m for m in (process_movie(r) for r in results) if m]
            logger.info(f"TMDB trending returned {len(movies)} movies")
            _cache_set(cache_key, movies)
            return movies
    except Exception as e:
        logger.error(f"TMDB fetch_trending_movies error: {e}")
        return []


def process_movie(movie: dict) -> Optional[Dict]:
    try:
        title = movie.get("title") or movie.get("name", "")
        if not title:
            return None

        tmdb_id = movie.get("id", "")
        poster_path = movie.get("poster_path", "")
        backdrop_path = movie.get("backdrop_path", "")
        overview = movie.get("overview", "No description available")
        vote_average = movie.get("vote_average", 0)
        popularity = movie.get("popularity", 0)
        release_date = movie.get("release_date", "")
        genre_ids = movie.get("genre_ids", [])

        reverse_map = {v: k for k, v in TMDB_GENRE_MAP.items()}
        genre = reverse_map.get(genre_ids[0], "Unknown") if genre_ids else "Unknown"

        return {
            "id": str(tmdb_id),
            "title": title,
            "genre": genre,
            "description": overview[:200] if overview else "No description",
            "score": round(vote_average / 10, 2) if vote_average else 0.7,
            "release_date": release_date,
            "popularity": popularity,
            "vote_average": vote_average,
            "poster_url": f"{TMDB_IMAGE_BASE}{poster_path}" if poster_path else None,
            "backdrop_url": f"{TMDB_BACKDROP_BASE}{backdrop_path}" if backdrop_path else None,
            "platform_link": f"https://www.netflix.com/search?q={title.replace(' ', '+')}",
            "platform_name": "Netflix",
            "platform_action": "Search on Netflix",
            "platform_color": "#E50914",
            "tmdb_link": f"https://www.themoviedb.org/movie/{tmdb_id}",
            "source": "tmdb"
        }
    except Exception as e:
        logger.error(f"process_movie error: {e}")
        return None
