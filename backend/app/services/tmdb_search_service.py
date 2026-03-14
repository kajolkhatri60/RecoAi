"""
TMDB Search Service - fetches real poster and data for a movie title
"""
import httpx
import os
import logging
from typing import Dict, Optional

logger = logging.getLogger(__name__)
TMDB_BASE = "https://api.themoviedb.org/3"
TMDB_IMG = "https://image.tmdb.org/t/p/w500"


def get_tmdb_key():
    try:
        from app.config.settings import settings
        return settings.TMDB_API_KEY or os.environ.get("TMDB_API_KEY", "")
    except:
        return os.environ.get("TMDB_API_KEY", "")


async def search_movie_on_tmdb(query: str, year: int = None) -> Optional[Dict]:
    """Search TMDB for a movie and return enriched data"""
    api_key = get_tmdb_key()
    if not api_key or not query:
        return None

    # Clean query — remove year suffixes like "(2023)" that confuse TMDB
    import re
    clean_query = re.sub(r'\s*\(\d{4}\)\s*$', '', query).strip()

    params = {"api_key": api_key, "query": clean_query, "include_adult": False}
    if year:
        params["year"] = year

    try:
        async with httpx.AsyncClient(timeout=10.0) as client:
            resp = await client.get(f"{TMDB_BASE}/search/movie", params=params)
            resp.raise_for_status()
            results = resp.json().get("results", [])

        if not results:
            # Try TV shows
            async with httpx.AsyncClient(timeout=10.0) as client:
                resp = await client.get(
                    f"{TMDB_BASE}/search/tv",
                    params={"api_key": api_key, "query": clean_query}
                )
                resp.raise_for_status()
                results = resp.json().get("results", [])
            if not results:
                return None
            movie = results[0]
            title = movie.get("name", clean_query)
        else:
            movie = results[0]
            title = movie.get("title", clean_query)

        poster_path = movie.get("poster_path", "")
        tmdb_id = movie.get("id", "")
        vote_average = movie.get("vote_average", 0)
        release_date = movie.get("release_date") or movie.get("first_air_date", "")
        year_out = release_date[:4] if release_date else ""
        overview = movie.get("overview", "")

        return {
            "tmdb_id": str(tmdb_id),
            "title": title,
            "poster_url": f"{TMDB_IMG}{poster_path}" if poster_path else None,
            "rating": round(vote_average, 1),
            "year": year_out,
            "overview": overview[:150] if overview else "",
            "netflix_link": f"https://www.netflix.com/search?q={title.replace(' ', '+')}",
            "prime_link": f"https://www.primevideo.com/search?phrase={title.replace(' ', '+')}",
            "tmdb_link": f"https://www.themoviedb.org/movie/{tmdb_id}"
        }
    except Exception as e:
        logger.error(f"TMDB search error for '{query}': {e}")
        return None
