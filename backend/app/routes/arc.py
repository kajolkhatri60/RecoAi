"""
The Arc — Cross-media emotional journey feature.
POST /api/recommendations/arc         → create arc via Groq
GET  /api/recommendations/arc/my-arcs/{user_id}
POST /api/recommendations/arc/{arc_id}/complete-step
"""
from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel
from typing import Optional
from app.middleware.auth import get_current_user_id
from app.config.firebase import get_db
from app.services.groq_service import get_groq_client
from app.services.tmdb_search_service import search_movie_on_tmdb
import json
import logging
from datetime import datetime

logger = logging.getLogger(__name__)
router = APIRouter()


class ArcRequest(BaseModel):
    theme: str


class CompleteStepRequest(BaseModel):
    step_order: int


@router.post("/arc")
async def create_arc(
    request: ArcRequest,
    user_id: str = Depends(get_current_user_id)
):
    """Generate a 4-step cross-media arc using Groq, enrich movie step with TMDB."""
    if not request.theme or len(request.theme.strip()) < 2:
        raise HTTPException(status_code=400, detail="Theme is required")

    prompt = f"""You are a cross-media curator. Given a theme or feeling, create an emotional journey with exactly 4 steps in order:
1. Movie (from TMDB)
2. Song or Album
3. Book
4. Travel destination

Theme: "{request.theme}"

Return ONLY valid JSON, no markdown, no explanation:
{{
  "title": "Arc title based on theme",
  "description": "One sentence describing this emotional journey",
  "steps": [
    {{"order": 1, "type": "movie", "title": "Movie Title", "creator": "Director Name", "year": 2020, "reason": "Why this movie fits the theme", "query": "tmdb search query"}},
    {{"order": 2, "type": "song", "title": "Song or Album Title", "creator": "Artist Name", "year": 2020, "reason": "Why this music fits the journey", "query": "spotify search query"}},
    {{"order": 3, "type": "book", "title": "Book Title", "creator": "Author Name", "year": 2020, "reason": "Why this book deepens the theme", "query": "google books search query"}},
    {{"order": 4, "type": "travel", "title": "Destination Name", "creator": "Country/Region", "year": null, "reason": "Why this place completes the journey", "query": "place search query"}}
  ]
}}"""

    try:
        client = get_groq_client()
        response = client.chat.completions.create(
            model="llama-3.3-70b-versatile",
            messages=[
                {"role": "system", "content": "You are a cross-media curator. Return ONLY valid JSON. No markdown, no extra text."},
                {"role": "user", "content": prompt}
            ],
            temperature=0.8,
            max_tokens=1200
        )
        content = response.choices[0].message.content.strip()
        if "```json" in content:
            content = content.split("```json")[1].split("```")[0]
        elif "```" in content:
            content = content.split("```")[1].split("```")[0]
        arc_data = json.loads(content.strip())
    except Exception as e:
        logger.error(f"Groq arc error: {e}")
        raise HTTPException(status_code=500, detail="Could not generate arc")

    # Enrich movie step with TMDB poster
    steps = arc_data.get("steps", [])
    for step in steps:
        if step.get("type") == "movie":
            try:
                tmdb = await search_movie_on_tmdb(step.get("query") or step.get("title"), step.get("year"))
                if tmdb:
                    step["poster_url"] = tmdb.get("poster_url")
                    step["tmdb_link"] = tmdb.get("tmdb_link")
                    step["rating"] = tmdb.get("rating")
            except Exception as e:
                logger.warning(f"TMDB enrich failed for arc step: {e}")

    # Save to Firestore
    db = get_db()
    arc_doc = {
        "user_id": user_id,
        "theme": request.theme,
        "title": arc_data.get("title", request.theme),
        "description": arc_data.get("description", ""),
        "steps": steps,
        "completed_steps": [],
        "created_at": datetime.utcnow().isoformat(),
        "completed_at": None,
    }
    doc_ref = db.collection("arcs").document()
    doc_ref.set(arc_doc)

    return {"arc_id": doc_ref.id, **arc_doc}


@router.get("/arc/my-arcs/{user_id}")
async def get_my_arcs(
    user_id: str,
    current_user_id: str = Depends(get_current_user_id)
):
    """Get all arcs for a user."""
    if user_id != current_user_id:
        raise HTTPException(status_code=403, detail="Not authorized")

    db = get_db()
    docs = (
        db.collection("arcs")
        .where("user_id", "==", user_id)
        .order_by("created_at", direction="DESCENDING")
        .limit(20)
        .stream()
    )
    arcs = [{"arc_id": doc.id, **doc.to_dict()} for doc in docs]
    return {"arcs": arcs, "count": len(arcs)}


@router.post("/arc/{arc_id}/complete-step")
async def complete_step(
    arc_id: str,
    request: CompleteStepRequest,
    user_id: str = Depends(get_current_user_id)
):
    """Mark a step as completed."""
    db = get_db()
    arc_ref = db.collection("arcs").document(arc_id)
    arc_doc = arc_ref.get()

    if not arc_doc.exists:
        raise HTTPException(status_code=404, detail="Arc not found")

    arc_data = arc_doc.to_dict()
    if arc_data.get("user_id") != user_id:
        raise HTTPException(status_code=403, detail="Not authorized")

    completed = arc_data.get("completed_steps", [])
    if request.step_order not in completed:
        completed.append(request.step_order)

    total_steps = len(arc_data.get("steps", []))
    completed_at = datetime.utcnow().isoformat() if len(completed) >= total_steps else None

    arc_ref.update({"completed_steps": completed, "completed_at": completed_at})

    return {
        "arc_id": arc_id,
        "completed_steps": completed,
        "progress": len(completed) / total_steps if total_steps else 0,
        "completed": completed_at is not None,
    }
