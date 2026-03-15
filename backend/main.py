from fastapi import FastAPI, Request
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
from app.config.firebase import initialize_firebase
from app.routes import auth, user, recommendation, google_auth, arc, clash, just_one, music_vibe, subscriptions

app = FastAPI(
    title="AI Recommendation Engine API",
    description="Personalized recommendation system for movies, songs, books, TV shows, and travel",
    version="1.0.0"
)

# CORS middleware
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "http://localhost:3000"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Ensure CORS headers are present even on unhandled exceptions (e.g. 401 from JWT decode)
@app.middleware("http")
async def cors_on_errors(request: Request, call_next):
    response = await call_next(request)
    origin = request.headers.get("origin", "")
    if origin in ("http://localhost:5173", "http://localhost:3000"):
        response.headers["Access-Control-Allow-Origin"] = origin
        response.headers["Access-Control-Allow-Credentials"] = "true"
    return response

# Firebase initialization
@app.on_event("startup")
async def startup_db():
    initialize_firebase()
    # Verify critical API keys are loaded
    from app.services.tmdb_search_service import get_tmdb_key
    tmdb_key = get_tmdb_key()
    print(f"🚀 Server started successfully")
    print(f"🎬 TMDB key loaded: {'YES (' + tmdb_key[:8] + '...)' if tmdb_key else 'NO - POSTERS WILL FAIL'}")

# Routes
app.include_router(auth.router, prefix="/api/auth", tags=["Authentication"])
app.include_router(google_auth.router, prefix="/api/auth", tags=["Google OAuth"])
app.include_router(user.router, prefix="/api/users", tags=["Users"])
app.include_router(recommendation.router, prefix="/api/recommendations", tags=["Recommendations"])
app.include_router(arc.router, prefix="/api/recommendations", tags=["Arc"])
app.include_router(clash.router, prefix="/api/clash", tags=["Clash"])
app.include_router(just_one.router, prefix="/api/recommendations", tags=["Just One"])
app.include_router(music_vibe.router, prefix="/api/recommendations", tags=["Music Vibe"])
app.include_router(subscriptions.users_router, prefix="/api/users", tags=["Subscriptions"])
app.include_router(subscriptions.recs_router, prefix="/api/recommendations", tags=["Available Now"])

@app.get("/")
async def root():
    return {"message": "AI Recommendation Engine API", "version": "1.0.0"}

@app.get("/health")
async def health_check():
    return {"status": "healthy"}

if __name__ == "__main__":
    import uvicorn
    uvicorn.run("main:app", host="0.0.0.0", port=5000, reload=True)
