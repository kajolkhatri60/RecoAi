from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.config.firebase import initialize_firebase
from app.routes import auth, user, recommendation, google_auth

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

@app.get("/")
async def root():
    return {"message": "AI Recommendation Engine API", "version": "1.0.0"}

@app.get("/health")
async def health_check():
    return {"status": "healthy"}

if __name__ == "__main__":
    import uvicorn
    uvicorn.run("main:app", host="0.0.0.0", port=5000, reload=True)
