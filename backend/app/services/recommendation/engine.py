from app.config.firebase import get_db
from typing import List, Dict
import random

async def generate_recommendations(user_id: str, category: str) -> List[Dict]:
    """
    Generate personalized recommendations using collaborative filtering
    and content-based algorithms
    """
    db = get_db()
    
    # Get user preferences and feedback
    user_ref = db.collection('users').document(user_id)
    user_doc = user_ref.get()
    
    if not user_doc.exists:
        return []
    
    user = user_doc.to_dict()
    user_preferences = user.get("preferences", {}).get(category, [])
    
    # Get user's past feedback for this category
    feedback_ref = db.collection('feedback')
    feedback_query = feedback_ref.where('user_id', '==', user_id).where('category', '==', category).limit(100)
    user_feedback = [doc.to_dict() for doc in feedback_query.stream()]
    
    # Generate recommendations based on preferences and feedback
    recommendations = await collaborative_filtering(user_id, category, user_preferences, user_feedback)
    
    return recommendations

async def collaborative_filtering(
    user_id: str,
    category: str,
    user_preferences: List[Dict],
    user_feedback: List[Dict]
) -> List[Dict]:
    """
    Collaborative filtering algorithm
    This is a placeholder - integrate with actual ML models or APIs
    """
    
    # Mock recommendations based on category
    mock_data = {
        "movies": [
            {"title": "The Shawshank Redemption", "genre": "Drama", "description": "Two imprisoned men bond over years"},
            {"title": "Inception", "genre": "Sci-Fi", "description": "A thief who steals corporate secrets"},
            {"title": "The Dark Knight", "genre": "Action", "description": "Batman faces the Joker"},
        ],
        "songs": [
            {"title": "Bohemian Rhapsody", "genre": "Rock", "description": "Queen's masterpiece"},
            {"title": "Imagine", "genre": "Pop", "description": "John Lennon's iconic song"},
            {"title": "Billie Jean", "genre": "Pop", "description": "Michael Jackson classic"},
        ],
        "tvShows": [
            {"title": "Breaking Bad", "genre": "Crime", "description": "A chemistry teacher turns to crime"},
            {"title": "Game of Thrones", "genre": "Fantasy", "description": "Noble families fight for the throne"},
            {"title": "Stranger Things", "genre": "Sci-Fi", "description": "Kids encounter supernatural forces"},
        ],
        "books": [
            {"title": "1984", "genre": "Dystopian", "description": "George Orwell's classic"},
            {"title": "To Kill a Mockingbird", "genre": "Fiction", "description": "Harper Lee's masterpiece"},
            {"title": "The Great Gatsby", "genre": "Classic", "description": "F. Scott Fitzgerald's novel"},
        ],
        "travel": [
            {"title": "Taj Mahal", "genre": "Monument", "description": "Iconic marble mausoleum in Agra"},
            {"title": "Goa Beaches", "genre": "Beach", "description": "Beautiful beaches in Goa"},
            {"title": "Himalayan Trek", "genre": "Mountain", "description": "Adventure in the Himalayas"},
        ]
    }
    
    items = mock_data.get(category, [])
    
    # Calculate scores based on user preferences
    recommendations = []
    for item in items:
        score = calculate_recommendation_score(item, user_preferences, user_feedback)
        recommendations.append({
            **item,
            "score": score,
            "category": category
        })
    
    # Sort by score
    recommendations.sort(key=lambda x: x["score"], reverse=True)
    
    return recommendations

def calculate_recommendation_score(
    item: Dict,
    user_preferences: List[Dict],
    user_feedback: List[Dict]
) -> float:
    """
    Calculate recommendation score based on user preferences and feedback
    """
    base_score = random.uniform(0.7, 0.99)
    
    # Boost score if genre matches user preferences
    if user_preferences:
        for pref in user_preferences:
            if pref.get("genre") == item.get("genre"):
                base_score += 0.1
    
    # Adjust based on feedback
    for feedback in user_feedback:
        if feedback.get("liked"):
            base_score += 0.05
    
    return min(base_score, 1.0)

async def mood_based_recommendations(user_id: str, mood: str) -> List[Dict]:
    """
    Generate recommendations based on user's current mood
    Bonus feature for future implementation
    """
    # Placeholder for mood-based logic
    return []
