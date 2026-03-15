"""
Groq AI Service - Smart movie recommendations
"""
import os
import json
import logging
from typing import List, Dict
from groq import Groq

logger = logging.getLogger(__name__)


_GROQ_KEY_FALLBACK = ""  # set GROQ_API_KEY in your .env file

def get_groq_client():
    key = ""
    try:
        from app.config.settings import settings
        key = settings.GROQ_API_KEY or ""
    except Exception:
        pass
    if not key:
        key = os.environ.get("GROQ_API_KEY", "")
    if not key:
        key = _GROQ_KEY_FALLBACK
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
