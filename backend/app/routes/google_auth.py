from fastapi import APIRouter, HTTPException
from google.oauth2 import id_token
from google.auth.transport import requests
from app.config.settings import settings
from app.config.firebase import get_db
from app.middleware.auth import create_access_token
from pydantic import BaseModel

router = APIRouter()

class GoogleAuthRequest(BaseModel):
    token: str

@router.post("/google")
async def google_auth(auth_request: GoogleAuthRequest):
    """
    Authenticate user with Google OAuth token
    """
    try:
        # Verify the Google token
        idinfo = id_token.verify_oauth2_token(
            auth_request.token,
            requests.Request(),
            settings.GOOGLE_CLIENT_ID
        )

        # Get user info from Google
        email = idinfo.get('email')
        name = idinfo.get('name')
        google_id = idinfo.get('sub')
        picture = idinfo.get('picture')

        if not email:
            raise HTTPException(status_code=400, detail="Email not provided by Google")

        db = get_db()
        
        # Check if user exists
        users_ref = db.collection('users')
        existing_users = users_ref.where('email', '==', email).limit(1).stream()
        
        user_doc = None
        user_id = None
        for doc in existing_users:
            user_doc = doc.to_dict()
            user_id = doc.id
            break
        
        if user_doc:
            # User exists, log them in
            token = create_access_token({"user_id": user_id})
            return {
                "token": token,
                "user": {
                    "id": user_id,
                    "name": user_doc["name"],
                    "email": user_doc["email"]
                }
            }
        else:
            # Create new user
            user_dict = {
                "name": name,
                "email": email,
                "google_id": google_id,
                "picture": picture,
                "hashed_password": "",  # No password for Google users
                "preferences": {
                    "movies": [],
                    "songs": [],
                    "tvShows": [],
                    "books": [],
                    "travel": []
                },
                "location": {"type": "Point", "coordinates": [0.0, 0.0]}
            }
            
            doc_ref = users_ref.document()
            doc_ref.set(user_dict)
            
            token = create_access_token({"user_id": doc_ref.id})
            
            return {
                "token": token,
                "user": {
                    "id": doc_ref.id,
                    "name": name,
                    "email": email
                }
            }

    except ValueError as e:
        # Invalid token
        raise HTTPException(status_code=401, detail="Invalid Google token")
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))
