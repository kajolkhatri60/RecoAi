"""
TMDB Search Service - fetches real poster and data for a movie title
"""
import httpx
import re
import os
import logging
from typing import Dict, Optional

logger = logging.getLogger(__name__)
TMDB_BASE = "https://api.themoviedb.org/3"
TMDB_IMG  = "https://image.tmdb.org/t/p/w500"
# Hardcoded fallback — ensures posters always load even if .env fails to load
_TMDB_KEY_FALLBACK = "1bd000716637edcdfdc1cc69d02e9344"


def get_tmdb_key():
    # Try settings first, then direct env var, then load .env manually
    try:
        from app.config.settings import settings
        key = settings.TMDB_API_KEY
        if key:
            return key
    except Exception:
        pass
    key = os.environ.get("TMDB_API_KEY", "")
    if key:
        return key
    # Last resort: read .env file directly
    try:
        import pathlib
        env_path = pathlib.Path(__file__).parent.parent.parent.parent / ".env"
        if env_path.exists():
            for line in env_path.read_text().splitlines():
                if line.startswith("TMDB_API_KEY="):
                    return line.split("=", 1)[1].strip()
    except Exception:
        pass
    return _TMDB_KEY_FALLBACK  # always return the key


async def search_movie_on_tmdb(query: str, year: int = None) -> Optional[Dict]:
    """Search TMDB for a movie/show and return enriched data including poster."""
    api_key = get_tmdb_key()
    if not api_key or not query:
        return None

    # Strip year suffixes like "(2023)" that confuse TMDB
    clean_query = re.sub(r'\s*\(\d{4}\)\s*$', '', query).strip()

    try:
        async with httpx.AsyncClient(timeout=8.0) as client:
            # 1. Try movies first
            params: dict = {"api_key": api_key, "query": clean_query, "include_adult": False}
            if year:
                params["year"] = year

            resp = await client.get(f"{TMDB_BASE}/search/movie", params=params)
            resp.raise_for_status()
            results = resp.json().get("results", [])

            is_tv = False
            if not results:
                # 2. Retry movie without year constraint
                if year:
                    params2 = {"api_key": api_key, "query": clean_query, "include_adult": False}
                    resp2 = await client.get(f"{TMDB_BASE}/search/movie", params=params2)
                    results = resp2.json().get("results", [])

            if not results:
                # 3. Try TV shows
                resp3 = await client.get(
                    f"{TMDB_BASE}/search/tv",
                    params={"api_key": api_key, "query": clean_query}
                )
                results = resp3.json().get("results", [])
                is_tv = True

            if not results:
                return None

            item = results[0]
            title        = item.get("name" if is_tv else "title", clean_query)
            poster_path  = item.get("poster_path", "")
            tmdb_id      = item.get("id", "")
            vote_average = item.get("vote_average", 0)
            release_date = item.get("release_date") or item.get("first_air_date", "")
            year_out     = release_date[:4] if release_date else ""
            overview     = item.get("overview", "")

            return {
                "tmdb_id":     str(tmdb_id),
                "title":       title,
                "poster_url":  f"{TMDB_IMG}{poster_path}" if poster_path else None,
                "rating":      round(vote_average, 1),
                "year":        year_out,
                "overview":    overview[:150] if overview else "",
                "netflix_link": f"https://www.netflix.com/search?q={title.replace(' ', '+')}",
                "prime_link":   f"https://www.primevideo.com/search?phrase={title.replace(' ', '+')}",
                "tmdb_link":    f"https://www.themoviedb.org/{'tv' if is_tv else 'movie'}/{tmdb_id}",
            }

    except Exception as e:
        logger.error(f"TMDB search error for '{query}': {e}")
        return None
