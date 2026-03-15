"""
Taste Clash — Group recommendation sessions.
POST /api/clash/create
POST /api/clash/join
GET  /api/clash/{room_code}/status
POST /api/clash/{room_code}/generate
"""
from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel
from typing import Optional
from app.middleware.auth import get_current_user_id
from app.config.firebase import get_db
from app.services.recommendation.engine import collaborative_filtering
import random
import string
import logging
from datetime import datetime

logger = logging.getLogger(__name__)
router = APIRouter()


def generate_room_code() -> str:
    return "".join(random.choices(string.ascii_uppercase + string.digits, k=6))


class CreateClashRequest(BaseModel):
    host_user_id: str
    category: Optional[str] = None


class JoinClashRequest(BaseModel):
    room_code: str
    user_id: str


def merge_taste_vectors(vectors: list) -> dict:
    """Weighted average of multiple taste vectors."""
    if not vectors:
        return {}
    merged = {}
    for tv in vectors:
        gw = tv.get("genre_weights", {})
        for genre, weight in gw.items():
            merged[genre] = merged.get(genre, 0) + weight
    n = len(vectors)
    return {g: round(w / n, 3) for g, w in merged.items()}


def cosine_sim_score(item_genre: str, genre_weights: dict) -> float:
    """Simple genre-based cosine similarity score."""
    if not genre_weights:
        return 0.5
    weight = genre_weights.get(item_genre, 0)
    return round(min(0.5 + weight * 0.5, 1.0), 2)


@router.post("/create")
async def create_clash(
    request: CreateClashRequest,
    current_user_id: str = Depends(get_current_user_id)
):
    """Create a new clash session, return room code."""
    try:
        if not request.host_user_id:
            raise HTTPException(status_code=400, detail="host_user_id is required")

        db = get_db()

        # Fetch host taste vector
        host_tv = {}
        host_name = "Host"
        try:
            host_doc = db.collection("users").document(request.host_user_id).get()
            if host_doc.exists:
                data = host_doc.to_dict()
                host_tv = data.get("taste_vector", {})
                host_name = data.get("name", "Host")
        except Exception as e:
            logger.warning(f"Could not fetch host user doc: {e}")

        room_code = generate_room_code()

        session = {
            "room_code": room_code,
            "host_user_id": request.host_user_id,
            "category": request.category,
            "participants": [{
                "user_id": request.host_user_id,
                "name": host_name,
                "taste_vector": host_tv,
                "top_genres": sorted(host_tv.get("genre_weights", {}).items(), key=lambda x: x[1], reverse=True)[:3],
            }],
            "status": "waiting",
            "results": [],
            "created_at": datetime.utcnow().isoformat(),
        }
        doc_ref = db.collection("clashSessions").document()
        doc_ref.set(session)

        return {"session_id": doc_ref.id, "room_code": room_code, "status": "waiting"}
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"create_clash error: {e}", exc_info=True)
        raise HTTPException(status_code=500, detail=f"Failed to create room: {str(e)}")


@router.post("/join")
async def join_clash(request: JoinClashRequest):
    """Join an existing clash session by room code. Semi-public — no JWT required."""
    db = get_db()
    sessions = list(db.collection("clashSessions").where("room_code", "==", request.room_code).limit(1).stream())
    if not sessions:
        raise HTTPException(status_code=404, detail="Room not found")

    session_doc = sessions[0]
    session_id = session_doc.id
    session_data = session_doc.to_dict()

    if session_data.get("status") == "completed":
        raise HTTPException(status_code=400, detail="This clash has already ended")

    # Check if already joined
    participants = session_data.get("participants", [])
    if any(p["user_id"] == request.user_id for p in participants):
        return {"session_id": session_id, "room_code": request.room_code, "already_joined": True}

    # Fetch joining user's taste vector
    user_doc = db.collection("users").document(request.user_id).get()
    user_tv = {}
    user_name = "Guest"
    if user_doc.exists:
        data = user_doc.to_dict()
        user_tv = data.get("taste_vector", {})
        user_name = data.get("name", "Guest")

    participants.append({
        "user_id": request.user_id,
        "name": user_name,
        "taste_vector": user_tv,
        "top_genres": sorted(user_tv.get("genre_weights", {}).items(), key=lambda x: x[1], reverse=True)[:3],
    })

    db.collection("clashSessions").document(session_id).update({"participants": participants})
    return {"session_id": session_id, "room_code": request.room_code, "participant_count": len(participants)}


@router.get("/{room_code}/status")
async def clash_status(
    room_code: str,
    current_user_id: str = Depends(get_current_user_id)
):
    """Get current session status and participants."""
    db = get_db()
    sessions = list(db.collection("clashSessions").where("room_code", "==", room_code).limit(1).stream())
    if not sessions:
        raise HTTPException(status_code=404, detail="Room not found")

    session_data = sessions[0].to_dict()
    participants = session_data.get("participants", [])

    # Return sanitized participant summaries
    participant_summaries = []
    for p in participants:
        tv = p.get("taste_vector", {})
        gw = tv.get("genre_weights", {})
        top = sorted(gw.items(), key=lambda x: x[1], reverse=True)[:3]
        participant_summaries.append({
            "user_id": p["user_id"],
            "name": p.get("name", "User"),
            "top_genres": [{"genre": g, "weight": round(w, 2)} for g, w in top],
        })

    return {
        "room_code": room_code,
        "status": session_data.get("status"),
        "host_user_id": session_data.get("host_user_id"),
        "category": session_data.get("category"),
        "participant_count": len(participants),
        "participants": participant_summaries,
        "results": session_data.get("results", []),
    }


@router.post("/{room_code}/generate")
async def generate_clash(
    room_code: str,
    current_user_id: str = Depends(get_current_user_id)
):
    """Merge taste vectors and generate group recommendations."""
    db = get_db()
    sessions = list(db.collection("clashSessions").where("room_code", "==", room_code).limit(1).stream())
    if not sessions:
        raise HTTPException(status_code=404, detail="Room not found")

    session_doc = sessions[0]
    session_id = session_doc.id
    session_data = session_doc.to_dict()

    if session_data.get("host_user_id") != current_user_id:
        raise HTTPException(status_code=403, detail="Only the host can start the clash")

    participants = session_data.get("participants", [])
    if len(participants) < 2:
        raise HTTPException(status_code=400, detail="Need at least 2 participants")

    # Merge taste vectors
    all_tvs = [p.get("taste_vector", {}) for p in participants]
    merged_tv = merge_taste_vectors(all_tvs)

    category = session_data.get("category") or "movies"

    # Run recommendation engine with merged vector
    recs = await collaborative_filtering(
        user_id="clash_session",
        category=category,
        user_preferences=[],
        user_feedback=[],
        taste_vector={"genre_weights": merged_tv}
    )

    # Add per-person compatibility breakdown
    results = []
    for rec in recs[:10]:
        genre = rec.get("genre", "")
        per_person = []
        for p in participants:
            tv = p.get("taste_vector", {})
            gw = tv.get("genre_weights", {})
            score = cosine_sim_score(genre, gw)
            per_person.append({
                "user_id": p["user_id"],
                "name": p.get("name", "User"),
                "score": score,
                "label": "loves it" if score >= 0.75 else "neutral" if score >= 0.5 else "stretch",
            })
        clash_score = round(sum(p["score"] for p in per_person) / len(per_person) * 100)
        results.append({**rec, "clash_score": clash_score, "per_person": per_person})

    results.sort(key=lambda x: x["clash_score"], reverse=True)

    # Save results and mark completed
    db.collection("clashSessions").document(session_id).update({
        "results": results,
        "status": "completed",
        "merged_taste_vector": merged_tv,
    })

    return {
        "room_code": room_code,
        "category": category,
        "participant_count": len(participants),
        "results": results,
        "merged_genres": sorted(merged_tv.items(), key=lambda x: x[1], reverse=True)[:5],
    }
