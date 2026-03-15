from fastapi import APIRouter, HTTPException, status
from app.models.user import UserCreate, UserLogin, UserResponse
from app.middleware.auth import get_password_hash, verify_password, create_access_token, get_current_user_id
from app.config.firebase import get_db
from fastapi import Depends
import asyncio

router = APIRouter()

@router.post("/register", response_model=dict, status_code=status.HTTP_201_CREATED)
async def register(user: UserCreate):
    print(f"📝 Registration attempt for: {user.email}")
    
    try:
        db = get_db()
        print("✅ Database connection successful")
    except Exception as e:
        print(f"❌ Database connection failed: {e}")
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail="Database connection error. Please make sure Firebase is configured."
        )
    
    # Check if user exists
    print("🔍 Checking if user exists...")
    users_ref = db.collection('users')
    existing_users = list(users_ref.where('email', '==', user.email).limit(1).stream())
    
    if len(existing_users) > 0:
        print(f"⚠️  User already exists: {user.email}")
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="User with this email already exists"
        )
    
    print("✅ User doesn't exist, creating new user...")
    
    # Create user
    user_dict = user.model_dump()
    user_dict["hashed_password"] = get_password_hash(user_dict.pop("password"))
    user_dict["preferences"] = {"movies": [], "songs": [], "tvShows": [], "books": [], "travel": []}
    user_dict["location"] = {"type": "Point", "coordinates": [0.0, 0.0]}
    
    # Add to Firestore
    print("💾 Saving to Firestore...")
    doc_ref = users_ref.document()
    doc_ref.set(user_dict)
    
    print(f"✅ User created with ID: {doc_ref.id}")
    
    # Create token
    token = create_access_token({"user_id": doc_ref.id})
    
    return {
        "token": token,
        "user": {
            "id": doc_ref.id,
            "name": user.name,
            "email": user.email
        }
    }

@router.post("/login", response_model=dict)
async def login(credentials: UserLogin):
    db = get_db()
    
    # Find user
    users_ref = db.collection('users')
    loop = asyncio.get_event_loop()

    # Run Firestore query in thread pool (it's blocking I/O)
    def _find_user():
        docs = list(users_ref.where('email', '==', credentials.email).limit(1).stream())
        if not docs:
            return None, None
        doc = docs[0]
        return doc.to_dict(), doc.id

    user_doc, user_id = await loop.run_in_executor(None, _find_user)

    if not user_doc:
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Invalid email or password")

    # Run bcrypt verify in thread pool — it's CPU-bound and blocks the event loop
    is_valid = await loop.run_in_executor(None, verify_password, credentials.password, user_doc["hashed_password"])

    if not is_valid:
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Invalid email or password")
    
    token = create_access_token({"user_id": user_id})
    
    return {
        "token": token,
        "user": {
            "id": user_id,
            "name": user_doc["name"],
            "email": user_doc["email"]
        }
    }

@router.get("/profile", response_model=dict)
async def get_profile(user_id: str = Depends(get_current_user_id)):
    db = get_db()
    
    user_ref = db.collection('users').document(user_id)
    user_doc = user_ref.get()
    
    if not user_doc.exists:
        raise HTTPException(status_code=404, detail="User not found")
    
    user = user_doc.to_dict()
    
    return {
        "id": user_id,
        "name": user["name"],
        "email": user["email"],
        "preferences": user.get("preferences", {}),
        "location": user.get("location", {})
    }
