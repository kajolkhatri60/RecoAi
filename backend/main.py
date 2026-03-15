from fastapi import FastAPI, Request
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
from app.config.firebase import initialize_firebase
from app.routes import auth, user, recommendation, google_auth
from app.routes import just_one, arc, clash, subscriptions, music_vibe

app = FastAPI(
    title="AI Recommendation Engine API",
    description="Personalized recommendation system for movies, songs, books, TV shows, and travel",
    version="1.0.0"
)

# CORS middleware
app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",
        "http://localhost:3000",
        "http://127.0.0.1:5173",
        "http://127.0.0.1:3000",
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.options("/{rest_of_path:path}")
async def preflight_handler(request: Request, rest_of_path: str):
    return JSONResponse(
        content="OK",
        headers={
            "Access-Control-Allow-Origin": "http://localhost:5173",
            "Access-Control-Allow-Methods": "GET, POST, PUT, DELETE, OPTIONS, PATCH",
            "Access-Control-Allow-Headers": "*",
            "Access-Control-Allow-Credentials": "true",
        },
    )

# Firebase initialization
@app.on_event("startup")
async def startup_db():
    initialize_firebase()
    print("🚀 Server started successfully")

# Routes
app.include_router(auth.router, prefix="/api/auth", tags=["Authentication"])
app.include_router(google_auth.router, prefix="/api/auth", tags=["Google OAuth"])
app.include_router(user.router, prefix="/api/users", tags=["Users"])
app.include_router(recommendation.router, prefix="/api/recommendations", tags=["Recommendations"])
app.include_router(just_one.router, prefix="/api/recommendations", tags=["Just One"])
app.include_router(arc.router, prefix="/api/recommendations", tags=["The Arc"])
app.include_router(clash.router, prefix="/api/clash", tags=["Taste Clash"])
app.include_router(subscriptions.users_router, prefix="/api/users", tags=["Subscriptions"])
app.include_router(subscriptions.recs_router, prefix="/api/recommendations", tags=["Available Now"])
app.include_router(music_vibe.router, prefix="/api/recommendations", tags=["Music Vibe"])

@app.get("/")
async def root():
    return {"message": "AI Recommendation Engine API", "version": "1.0.0"}

@app.get("/health")
async def health_check():
    return {"status": "healthy"}

if __name__ == "__main__":
    import uvicorn
    uvicorn.run("main:app", host="0.0.0.0", port=5000, reload=True)
