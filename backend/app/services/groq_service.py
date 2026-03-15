"""
Groq AI Service - Smart movie recommendations
"""
import os
import json
import logging
from typing import List, Dict
from groq import Groq

logger = logging.getLogger(__name__)


def get_groq_client():
    try:
        from app.config.settings import settings
        key = settings.GROQ_API_KEY or os.environ.get("GROQ_API_KEY", "")
    except:
        key = os.environ.get("GROQ_API_KEY", "")
    return Groq(api_key=key)


async def get_similar_movies(show_name: str, feeling: str) -> List[Dict]:
    """User just watched something and wants similar"""
    prompt = f"""User just watched "{show_name}" and the feeling they got was "{feeling}". Suggest 8 movies or shows they will absolutely love next. Include Indian (Bollywood/South), Korean, and Hollywood options. Return ONLY a JSON array, no other text:
[
  {{
    "title": "Movie Title",
    "year": 2023,
    "language": "Hindi",
    "reason": "One sentence why this matches the feeling",
    "tmdb_query": "exact search term for TMDB"
  }}
]"""

    try:
        client = get_groq_client()
        response = client.chat.completions.create(
            model="llama-3.3-70b-versatile",
            messages=[{"role": "user", "content": prompt}],
            temperature=0.7,
            max_tokens=1000
        )
        content = response.choices[0].message.content.strip()
        if "```json" in content:
            content = content.split("```json")[1].split("```")[0]
        elif "```" in content:
            content = content.split("```")[1].split("```")[0]
        return json.loads(content)
    except Exception as e:
        logger.error(f"Groq similar_movies error: {e}")
        return []


async def get_vibe_movies(feeling: str, watching_with: str, time_of_day: str) -> List[Dict]:
    """User doesn't know what to watch — vibe based"""
    prompt = f"""Someone is feeling "{feeling}", watching with "{watching_with}", it is "{time_of_day}". Suggest 8 perfect movies or shows for this exact moment. Include Indian (Bollywood/South), Korean, and Hollywood options. Return ONLY a JSON array, no other text:
[
  {{
    "title": "Movie Title",
    "year": 2023,
    "language": "Hindi",
    "reason": "Perfect for {feeling} — one sentence why",
    "tmdb_query": "exact search term for TMDB"
  }}
]"""

    try:
        client = get_groq_client()
        response = client.chat.completions.create(
            model="llama-3.3-70b-versatile",
            messages=[{"role": "user", "content": prompt}],
            temperature=0.7,
            max_tokens=1000
        )
        content = response.choices[0].message.content.strip()
        if "```json" in content:
            content = content.split("```json")[1].split("```")[0]
        elif "```" in content:
            content = content.split("```")[1].split("```")[0]
        return json.loads(content)
    except Exception as e:
        logger.error(f"Groq vibe_movies error: {e}")
        return []


async def get_similar_songs(song_name: str, feeling: str) -> List[Dict]:
    """User just heard something and wants similar songs"""
    prompt = f"""User just heard "{song_name}" and loved it. The feeling/vibe was "{feeling}".
Suggest 20 songs they will absolutely love next.
Include Indian (Bollywood/Hindi/South), and International (Pop/Rock/HipHop/K-Pop) options.
Return ONLY a valid JSON array, no markdown, no explanation:
[
  {{
    "title": "Song Title",
    "artist": "Artist Name",
    "album": "Album Name",
    "genre": "bollywood|pop|rock|hiphop|kpop|indie|electronic|rb",
    "mood_tag": "chill|hype|slow|inspired",
    "reason": "One sentence why this matches the vibe of {song_name}"
  }}
]"""
    try:
        client = get_groq_client()
        response = client.chat.completions.create(
            model="llama-3.3-70b-versatile",
            messages=[
                {"role": "system", "content": "You are a music expert. Return ONLY valid JSON arrays. No markdown, no explanation."},
                {"role": "user", "content": prompt}
            ],
            temperature=0.75,
            max_tokens=2500
        )
        content = response.choices[0].message.content.strip()
        if "```json" in content:
            content = content.split("```json")[1].split("```")[0]
        elif "```" in content:
            content = content.split("```")[1].split("```")[0]
        return json.loads(content.strip())
    except Exception as e:
        logger.error(f"Groq similar_songs error: {e}")
        return []


async def get_mood_songs(mood: str, genres: List[str], language: str = "mixed") -> List[Dict]:
    """Get AI-curated songs for a mood + genre combo"""
    genre_hint = f" Focus on: {', '.join(genres)}." if genres else ""
    lang_hint = {"hindi": "Prefer Hindi/Bollywood.", "english": "Prefer English tracks.", "mixed": "Mix Hindi and English."}.get(language, "")
    prompt = f"""Curate 20 perfect songs for mood: "{mood}".{genre_hint} {lang_hint}
Include a mix of popular hits and hidden gems.
Return ONLY a valid JSON array:
[
  {{
    "title": "Song Title",
    "artist": "Artist Name",
    "album": "Album Name",
    "genre": "bollywood|pop|rock|hiphop|kpop|indie|electronic|rb",
    "mood_tag": "{mood}",
    "reason": "Why this fits the {mood} mood"
  }}
]"""
    try:
        client = get_groq_client()
        response = client.chat.completions.create(
            model="llama-3.3-70b-versatile",
            messages=[
                {"role": "system", "content": "You are a music expert. Return ONLY valid JSON arrays."},
                {"role": "user", "content": prompt}
            ],
            temperature=0.8,
            max_tokens=2500
        )
        content = response.choices[0].message.content.strip()
        if "```json" in content:
            content = content.split("```json")[1].split("```")[0]
        elif "```" in content:
            content = content.split("```")[1].split("```")[0]
        return json.loads(content.strip())
    except Exception as e:
        logger.error(f"Groq mood_songs error: {e}")
        return []
