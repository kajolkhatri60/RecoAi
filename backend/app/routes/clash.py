"""
Taste Clash — Group recommendation sessions.
POST /api/clash/create
POST /api/clash/join
GET  /api/clash/{room_code}/status
POST /api/clash/{room_code}/generate
POST /api/clash/solo          ← demo mode, no second user needed
"""
from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel
from typing import Optional
from app.middleware.auth import get_current_user_id
from app.config.firebase import get_db
from app.services.recommendation.engine import collaborative_filtering
from app.services.tmdb_search_service import search_movie_on_tmdb
import random
import string
import logging
from datetime import datetime

logger = logging.getLogger(__name__)
router = APIRouter()

# ── Groq client (optional — graceful fallback) ──────────────────────────────
try:
    from groq import Groq
    import os
    _groq = Groq(api_key=os.getenv("GROQ_API_KEY", ""))
    GROQ_OK = True
except Exception:
    _groq = None
    GROQ_OK = False


# ── Helpers ─────────────────────────────────────────────────────────────────

def generate_room_code() -> str:
    return "".join(random.choices(string.ascii_uppercase + string.digits, k=6))


def merge_taste_vectors(vectors: list) -> dict:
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
    if not genre_weights:
        return 0.5
    weight = genre_weights.get(item_genre, 0)
    return round(min(0.5 + weight * 0.5, 1.0), 2)


def overlap_genres(vectors: list) -> list:
    """Return genres that appear in ALL participants' taste vectors (weight > 0.2)."""
    if not vectors:
        return []
    sets = []
    for tv in vectors:
        gw = tv.get("genre_weights", {})
        sets.append({g for g, w in gw.items() if w > 0.2})
    if not sets:
        return []
    common = sets[0]
    for s in sets[1:]:
        common = common & s
    return list(common)[:6]


def build_ai_opponent() -> dict:
    """Generate a randomised AI taste vector for solo/demo mode."""
    genres = ["Action", "Comedy", "Drama", "Thriller", "Romance", "Sci-Fi",
              "Horror", "Animation", "Documentary", "Fantasy", "Crime", "Adventure"]
    chosen = random.sample(genres, k=random.randint(3, 6))
    weights = {g: round(random.uniform(0.3, 0.9), 2) for g in chosen}
    return {"genre_weights": weights}


async def groq_vibe_summary(participants: list, merged_genres: list, category: str) -> str:
    """Ask Groq to write a 2-sentence group vibe summary."""
    if not GROQ_OK or not _groq:
        names = " & ".join(p.get("name", "User") for p in participants)
        top = ", ".join(merged_genres[:3]) if merged_genres else "mixed"
        return f"{names} share a taste for {top}. These picks are the sweet spot where your vibes collide."

    names = " & ".join(p.get("name", "User") for p in participants)
    top_genres = ", ".join(merged_genres[:5]) if merged_genres else "various genres"
    prompt = (
        f"Two people named {names} just did a Taste Clash on a recommendation app. "
        f"Their merged genre preferences are: {top_genres}. "
        f"Category: {category}. "
        "Write exactly 2 punchy, fun sentences (max 40 words total) describing their combined vibe "
        "and why these picks will work for both of them. No emojis, no bullet points."
    )
    try:
        resp = _groq.chat.completions.create(
            model="llama-3.1-8b-instant",
            messages=[{"role": "user", "content": prompt}],
            max_tokens=80,
            temperature=0.8,
        )
        return resp.choices[0].message.content.strip()
    except Exception as e:
        logger.warning(f"Groq vibe summary failed: {e}")
        return f"{names} share a love for {top_genres}. These picks hit the sweet spot for both of you."


async def enrich_with_posters(results: list, category: str) -> list:
    """Add poster_url to results that don't already have one."""
    if category != "movies":
        return results
    enriched = []
    for item in results:
        if not item.get("poster_url"):
            try:
                tmdb_data = await search_movie_on_tmdb(item.get("title", ""))
                if tmdb_data:
                    item = {**item, **{k: v for k, v in tmdb_data.items() if v}}
            except Exception:
                pass
        enriched.append(item)
    return enriched


# ── Request models ───────────────────────────────────────────────────────────

class CreateClashRequest(BaseModel):
    host_user_id: str
    category: Optional[str] = None
    room_name: Optional[str] = None


class JoinClashRequest(BaseModel):
    room_code: str
    user_id: str


class SoloClashRequest(BaseModel):
    user_id: str
    category: Optional[str] = "movies"


class RenameRoomRequest(BaseModel):
    room_name: str


class RemoveMemberRequest(BaseModel):
    target_user_id: str


class LeaveRoomRequest(BaseModel):
    pass


# ── Routes ───────────────────────────────────────────────────────────────────

@router.post("/create")
async def create_clash(
    request: CreateClashRequest,
    current_user_id: str = Depends(get_current_user_id)
):
    if not request.host_user_id:
        raise HTTPException(status_code=400, detail="host_user_id is required")

    db = get_db()
    host_tv, host_name = {}, "Host"
    try:
        host_doc = db.collection("users").document(request.host_user_id).get()
        if host_doc.exists:
            data = host_doc.to_dict()
            host_tv = data.get("taste_vector", {})
            host_name = data.get("name", "Host")
    except Exception as e:
        logger.warning(f"Could not fetch host: {e}")

    room_code = generate_room_code()
    gw = host_tv.get("genre_weights", {})
    top_genres_list = [{"genre": g, "weight": w} for g, w in sorted(gw.items(), key=lambda x: x[1], reverse=True)[:3]]
    session = {
        "room_code": room_code,
        "room_name": request.room_name or f"{host_name}'s Clash",
        "host_user_id": request.host_user_id,
        "category": request.category,
        "participants": [{
            "user_id": request.host_user_id,
            "name": host_name,
            "taste_vector": host_tv,
            "top_genres": top_genres_list,
        }],
        "status": "waiting",
        "results": [],
        "vibe_summary": "",
        "merged_genres": [],
        "created_at": datetime.utcnow().isoformat(),
    }
    doc_ref = db.collection("clashSessions").document()
    doc_ref.set(session)
    return {"session_id": doc_ref.id, "room_code": room_code, "status": "waiting"}


@router.post("/join")
async def join_clash(request: JoinClashRequest):
    """Join an existing clash session — no auth required so guests can join."""
    db = get_db()
    sessions = list(
        db.collection("clashSessions").where("room_code", "==", request.room_code).limit(1).stream()
    )
    if not sessions:
        raise HTTPException(status_code=404, detail="Room not found")

    session_doc = sessions[0]
    session_id = session_doc.id
    session_data = session_doc.to_dict()

    if session_data.get("status") == "completed":
        raise HTTPException(status_code=400, detail="This clash has already ended")

    participants = session_data.get("participants", [])
    if any(p["user_id"] == request.user_id for p in participants):
        return {"session_id": session_id, "room_code": request.room_code, "already_joined": True}

    user_tv, user_name = {}, "Guest"
    try:
        user_doc = db.collection("users").document(request.user_id).get()
        if user_doc.exists:
            data = user_doc.to_dict()
            user_tv = data.get("taste_vector", {})
            user_name = data.get("name", "Guest")
    except Exception:
        pass

    gw = user_tv.get("genre_weights", {})
    top_genres_list = [{"genre": g, "weight": w} for g, w in sorted(gw.items(), key=lambda x: x[1], reverse=True)[:3]]
    participants.append({
        "user_id": request.user_id,
        "name": user_name,
        "taste_vector": user_tv,
        "top_genres": top_genres_list,
    })
    db.collection("clashSessions").document(session_id).update({"participants": participants})
    return {"session_id": session_id, "room_code": request.room_code, "participant_count": len(participants)}


@router.get("/{room_code}/status")
async def clash_status(
    room_code: str,
    current_user_id: str = Depends(get_current_user_id)
):
    db = get_db()
    sessions = list(
        db.collection("clashSessions").where("room_code", "==", room_code).limit(1).stream()
    )
    if not sessions:
        raise HTTPException(status_code=404, detail="Room not found")

    session_data = sessions[0].to_dict()
    participants = session_data.get("participants", [])
    summaries = []
    for p in participants:
        gw = p.get("taste_vector", {}).get("genre_weights", {})
        top = sorted(gw.items(), key=lambda x: x[1], reverse=True)[:3]
        summaries.append({
            "user_id": p["user_id"],
            "name": p.get("name", "User"),
            "top_genres": [{"genre": g, "weight": round(w, 2)} for g, w in top],
        })

    return {
        "room_code": room_code,
        "room_name": session_data.get("room_name", "Clash Room"),
        "status": session_data.get("status"),
        "host_user_id": session_data.get("host_user_id"),
        "category": session_data.get("category"),
        "participant_count": len(participants),
        "participants": summaries,
        "results": session_data.get("results", []),
        "vibe_summary": session_data.get("vibe_summary", ""),
        "merged_genres": session_data.get("merged_genres", []),
    }


@router.post("/{room_code}/generate")
async def generate_clash(
    room_code: str,
    current_user_id: str = Depends(get_current_user_id)
):
    db = get_db()
    sessions = list(
        db.collection("clashSessions").where("room_code", "==", room_code).limit(1).stream()
    )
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

    return await _run_clash(session_id, session_data, participants)


@router.get("/my-rooms")
async def my_rooms(current_user_id: str = Depends(get_current_user_id)):
    """Return all active rooms where the current user is host or participant."""
    db = get_db()
    rooms = []
    seen = set()

    # Rooms where user is host
    try:
        host_docs = db.collection("clashSessions").where("host_user_id", "==", current_user_id).stream()
        for doc in host_docs:
            d = doc.to_dict()
            rc = d.get("room_code")
            if rc and rc not in seen:
                seen.add(rc)
                rooms.append(_room_summary(doc.id, d, current_user_id))
    except Exception as e:
        logger.warning(f"my-rooms host query failed: {e}")

    # Rooms where user is a participant (Firestore can't query inside arrays easily,
    # so we scan recent sessions — capped at 100)
    try:
        all_docs = db.collection("clashSessions").order_by("created_at", direction="DESCENDING").limit(100).stream()
        for doc in all_docs:
            d = doc.to_dict()
            rc = d.get("room_code")
            if rc in seen:
                continue
            participants = d.get("participants", [])
            if any(p.get("user_id") == current_user_id for p in participants):
                seen.add(rc)
                rooms.append(_room_summary(doc.id, d, current_user_id))
    except Exception as e:
        logger.warning(f"my-rooms participant query failed: {e}")

    # Sort: waiting first, then by created_at desc
    rooms.sort(key=lambda r: (r["status"] != "waiting", r.get("created_at", "")), reverse=False)
    return {"rooms": rooms}


def _room_summary(doc_id: str, d: dict, current_user_id: str) -> dict:
    participants = d.get("participants", [])
    return {
        "session_id": doc_id,
        "room_code": d.get("room_code"),
        "room_name": d.get("room_name", "Clash Room"),
        "category": d.get("category") or "movies",
        "status": d.get("status", "waiting"),
        "created_at": d.get("created_at", ""),
        "is_host": d.get("host_user_id") == current_user_id,
        "participant_count": len(participants),
        "participant_names": [p.get("name", "?") for p in participants[:4]],
        "has_results": bool(d.get("results")),
        "vibe_summary": d.get("vibe_summary", ""),
        "merged_genres": d.get("merged_genres", []),
        "results": d.get("results", []) if d.get("status") == "completed" else [],
    }


@router.patch("/{room_code}/rename")
async def rename_room(
    room_code: str,
    request: RenameRoomRequest,
    current_user_id: str = Depends(get_current_user_id)
):
    """Host can rename the room."""
    db = get_db()
    sessions = list(db.collection("clashSessions").where("room_code", "==", room_code).limit(1).stream())
    if not sessions:
        raise HTTPException(status_code=404, detail="Room not found")
    doc = sessions[0]
    if doc.to_dict().get("host_user_id") != current_user_id:
        raise HTTPException(status_code=403, detail="Only the host can rename the room")
    name = request.room_name.strip()[:60]
    if not name:
        raise HTTPException(status_code=400, detail="Name cannot be empty")
    db.collection("clashSessions").document(doc.id).update({"room_name": name})
    return {"room_name": name}


@router.post("/{room_code}/remove-member")
async def remove_member(
    room_code: str,
    request: RemoveMemberRequest,
    current_user_id: str = Depends(get_current_user_id)
):
    """Host can remove a participant."""
    db = get_db()
    sessions = list(db.collection("clashSessions").where("room_code", "==", room_code).limit(1).stream())
    if not sessions:
        raise HTTPException(status_code=404, detail="Room not found")
    doc = sessions[0]
    data = doc.to_dict()
    if data.get("host_user_id") != current_user_id:
        raise HTTPException(status_code=403, detail="Only the host can remove members")
    if request.target_user_id == current_user_id:
        raise HTTPException(status_code=400, detail="Use /leave to leave the room")
    participants = [p for p in data.get("participants", []) if p["user_id"] != request.target_user_id]
    db.collection("clashSessions").document(doc.id).update({"participants": participants})
    return {"participant_count": len(participants)}


@router.post("/{room_code}/leave")
async def leave_room(
    room_code: str,
    current_user_id: str = Depends(get_current_user_id)
):
    """Leave a room. If the host leaves, a random remaining member becomes host."""
    db = get_db()
    sessions = list(db.collection("clashSessions").where("room_code", "==", room_code).limit(1).stream())
    if not sessions:
        raise HTTPException(status_code=404, detail="Room not found")
    doc = sessions[0]
    data = doc.to_dict()
    participants = [p for p in data.get("participants", []) if p["user_id"] != current_user_id]

    update: dict = {"participants": participants}

    if data.get("host_user_id") == current_user_id:
        if participants:
            new_host = random.choice(participants)
            update["host_user_id"] = new_host["user_id"]
            logger.info(f"Host left room {room_code}, new host: {new_host['name']}")
        else:
            # Last person left — mark room as abandoned
            update["status"] = "abandoned"

    db.collection("clashSessions").document(doc.id).update(update)
    new_host_name = None
    if data.get("host_user_id") == current_user_id and participants:
        new_host_id = update.get("host_user_id")
        new_host_name = next((p["name"] for p in participants if p["user_id"] == new_host_id), None)

    return {"left": True, "new_host": new_host_name}


@router.post("/solo")
async def solo_clash(
    request: SoloClashRequest,
    current_user_id: str = Depends(get_current_user_id)
):
    """Demo mode — clash against an AI opponent."""
    db = get_db()
    user_tv, user_name = {}, "You"
    try:
        user_doc = db.collection("users").document(request.user_id).get()
        if user_doc.exists:
            data = user_doc.to_dict()
            user_tv = data.get("taste_vector", {})
            user_name = data.get("name", "You")
    except Exception:
        pass

    ai_tv = build_ai_opponent()
    ai_top = [{"genre": g, "weight": w} for g, w in sorted(ai_tv["genre_weights"].items(), key=lambda x: x[1], reverse=True)[:3]]

    user_gw = user_tv.get("genre_weights", {})
    user_top = [{"genre": g, "weight": w} for g, w in sorted(user_gw.items(), key=lambda x: x[1], reverse=True)[:3]]

    participants = [
        {
            "user_id": request.user_id,
            "name": user_name,
            "taste_vector": user_tv,
            "top_genres": user_top,
        },
        {
            "user_id": "ai_opponent",
            "name": "AI Opponent",
            "taste_vector": ai_tv,
            "top_genres": ai_top,
        },
    ]

    # Build a fake session dict (not persisted)
    fake_session = {
        "category": request.category or "movies",
        "host_user_id": request.user_id,
    }
    return await _run_clash(None, fake_session, participants, persist=False)


# ── Core clash logic (shared by /generate and /solo) ────────────────────────

async def _run_clash(session_id, session_data, participants, persist=True):
    all_tvs = [p.get("taste_vector", {}) for p in participants]
    merged_tv = merge_taste_vectors(all_tvs)
    category = session_data.get("category") or "movies"

    # Shared genres (overlap)
    shared = overlap_genres(all_tvs)

    # Top merged genres for display
    top_merged = [g for g, _ in sorted(merged_tv.items(), key=lambda x: x[1], reverse=True)][:6]

    # Get recommendations
    recs = await collaborative_filtering(
        user_id="clash_session",
        category=category,
        user_preferences=[],
        user_feedback=[],
        taste_vector={"genre_weights": merged_tv}
    )

    # Enrich with posters
    recs = await enrich_with_posters(recs[:12], category)

    # Score per participant
    results = []
    for rec in recs:
        genre = rec.get("genre", "")
        per_person = []
        for p in participants:
            gw = p.get("taste_vector", {}).get("genre_weights", {})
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

    # Groq vibe summary
    vibe_summary = await groq_vibe_summary(participants, top_merged, category)

    if persist and session_id:
        db = get_db()
        db.collection("clashSessions").document(session_id).update({
            "results": results,
            "status": "completed",
            "merged_taste_vector": merged_tv,
            "vibe_summary": vibe_summary,
            "merged_genres": top_merged,
        })

    return {
        "room_code": session_data.get("room_code", "SOLO"),
        "category": category,
        "participant_count": len(participants),
        "participants": [{"user_id": p["user_id"], "name": p.get("name")} for p in participants],
        "results": results,
        "merged_genres": top_merged,
        "shared_genres": shared,
        "vibe_summary": vibe_summary,
    }
