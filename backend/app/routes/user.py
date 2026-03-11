from fastapi import APIRouter, Depends, HTTPException
from app.middleware.auth import get_current_user_id
from app.config.firebase import get_db
from typing import Dict

router = APIRouter()

@router.get("/preferences")
async def get_preferences(user_id: str = Depends(get_current_user_id)):
    db = get_db()
    user_ref = db.collection('users').document(user_id)
    user_doc = user_ref.get()
    
    if not user_doc.exists:
        raise HTTPException(status_code=404, detail="User not found")
    
    user = user_doc.to_dict()
    return user.get("preferences", {})

@router.put("/preferences")
async def update_preferences(
    preferences_data: Dict,
    user_id: str = Depends(get_current_user_id)
):
    db = get_db()
    category = preferences_data.get("category")
    preferences = preferences_data.get("preferences")
    
    if not category or preferences is None:
        raise HTTPException(status_code=400, detail="Category and preferences are required")
    
    user_ref = db.collection('users').document(user_id)
    user_doc = user_ref.get()
    
    if not user_doc.exists:
        raise HTTPException(status_code=404, detail="User not found")
    
    # Update preferences
    update_field = f"preferences.{category}"
    user_ref.update({update_field: preferences})
    
    # Get updated user
    updated_user = user_ref.get().to_dict()
    
    return {
        "message": "Preferences updated successfully",
        "preferences": updated_user.get("preferences", {})
    }
