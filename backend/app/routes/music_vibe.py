"""
Music Vibe endpoint — returns a personalised playlist with Groq-generated vibe description.
POST /api/recommendations/music-vibe
"""
from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel
from typing import List, Optional
from app.middleware.auth import get_current_user_id
from app.services.groq_service import get_groq_client
import logging
import json

logger = logging.getLogger(__name__)
router = APIRouter()


class MusicVibeRequest(BaseModel):
    mood: str
    music_type: List[str]
    artists: Optional[List[str]] = []
    language: Optional[str] = "mixed"
    excluded_titles: Optional[List[str]] = []  # titles already shown — skip these


FALLBACK_TRACKS = [
    {"title": "Blinding Lights", "artist": "The Weeknd", "album": "After Hours", "genre": "Pop", "mood_match": 88},
    {"title": "Levitating", "artist": "Dua Lipa", "album": "Future Nostalgia", "genre": "Pop", "mood_match": 85},
    {"title": "Tum Hi Ho", "artist": "Arijit Singh", "album": "Aashiqui 2", "genre": "Bollywood", "mood_match": 82},
    {"title": "Kesariya", "artist": "Arijit Singh", "album": "Brahmastra", "genre": "Bollywood", "mood_match": 80},
    {"title": "Peaches", "artist": "Justin Bieber", "album": "Justice", "genre": "R&B", "mood_match": 78},
    {"title": "Stay", "artist": "The Kid LAROI", "album": "F*CK LOVE 3", "genre": "Pop", "mood_match": 76},
    {"title": "Raataan Lambiyan", "artist": "Jubin Nautiyal", "album": "Shershaah", "genre": "Bollywood", "mood_match": 75},
    {"title": "Dynamite", "artist": "BTS", "album": "BE", "genre": "K-Pop", "mood_match": 74},
    {"title": "Watermelon Sugar", "artist": "Harry Styles", "album": "Fine Line", "genre": "Pop", "mood_match": 73},
    {"title": "Jai Ho", "artist": "A.R. Rahman", "album": "Slumdog Millionaire", "genre": "World", "mood_match": 72},
]


def build_spotify_url(title: str, artist: str) -> str:
    from urllib.parse import quote
    q = quote(f"{artist} {title}")
    return f"https://open.spotify.com/search/{q}"


def build_youtube_url(title: str, artist: str) -> str:
    from urllib.parse import quote_plus
    q = quote_plus(f"{artist} {title}")
    return f"https://www.youtube.com/results?search_query={q}"


@router.post("/music-vibe")
async def music_vibe(
    request: MusicVibeRequest,
    user_id: str = Depends(get_current_user_id)
):
    """Generate a personalised playlist with Groq vibe description."""
    valid_moods = ["hype", "chill", "slow", "inspired"]
    mood = request.mood if request.mood in valid_moods else "chill"
    music_types = request.music_type or ["pop"]
    artists = request.artists or []
    language = request.language or "mixed"
    excluded_titles = set((request.excluded_titles or []))

    # Build Groq prompt
    artist_hint = f" Inspired by artists like: {', '.join(artists[:5])}." if artists else ""
    lang_hint = {"hindi": "Prefer Hindi/Bollywood tracks.", "english": "Prefer English tracks.", "regional": "Include regional Indian music.", "mixed": "Mix Hindi and English tracks."}.get(language, "")
    exclude_hint = f" Do NOT include these tracks: {', '.join(list(excluded_titles)[:10])}." if excluded_titles else ""

    prompt = f"""You are a music curator. Generate a playlist of exactly 20 tracks for this vibe:
Mood: {mood}
Music types: {', '.join(music_types)}
Language preference: {language}. {lang_hint}{artist_hint}{exclude_hint}

Return ONLY valid JSON in this exact format (no markdown, no explanation):
{{
  "vibe_description": "2-3 sentence poetic description of this playlist's vibe",
  "tracks": [
    {{"title": "Song Name", "artist": "Artist Name", "album": "Album Name", "genre": "Genre", "mood_match": 85}},
    ...20 tracks total
  ]
}}

Rules:
- mood_match is an integer 60-99
- Include a mix of popular and lesser-known tracks
- Match the mood and music types closely
- For hindi/mixed: include Bollywood and Hindi tracks
- For english: include Western pop/rock/hiphop as requested"""

    try:
        client = get_groq_client()
        response = client.chat.completions.create(
            model="llama3-8b-8192",
            messages=[{"role": "user", "content": prompt}],
            temperature=0.8,
            max_tokens=2000,
        )
        raw = response.choices[0].message.content.strip()

        # Strip markdown code fences if present
        if raw.startswith("```"):
            raw = raw.split("```")[1]
            if raw.startswith("json"):
                raw = raw[4:]
        raw = raw.strip()

        parsed = json.loads(raw)
        tracks = parsed.get("tracks", [])[:20]
        vibe_description = parsed.get("vibe_description", "A carefully curated playlist for your vibe.")

    except Exception as e:
        logger.warning(f"Groq music-vibe failed: {e} — using fallback tracks")
        tracks = FALLBACK_TRACKS
        vibe_description = f"A {mood} playlist blending {', '.join(music_types[:2])} vibes — perfect for the moment."

    # Add search URLs to each track
    enriched = []
    for t in tracks:
        enriched.append({
            **t,
            "spotify_search_url": build_spotify_url(t.get("title", ""), t.get("artist", "")),
            "youtube_search_url": build_youtube_url(t.get("title", ""), t.get("artist", "")),
        })

    return {
        "vibe_description": vibe_description,
        "tracks": enriched,
        "mood": mood,
        "music_types": music_types,
        "language": language,
        "artists_used": artists[:5],
    }
