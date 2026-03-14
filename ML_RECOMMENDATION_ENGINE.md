# ML-Based Recommendation Engine - Complete Refactor

## ✅ What Was Changed

### 1. TasteVector Model (`backend/app/models/user.py`)
Added a new `TasteVector` model that stores:
- `genre_weights`: Dict mapping genre names to scores (0.0-1.0)
- `energy_preference`: Float (0.0 = calm, 1.0 = high energy)
- `domain_scores`: Dict with preferred genres per domain
- `mood_history`: List of last 10 moods
- `updated_at`: Timestamp

### 2. Real Cosine Similarity Scoring (`backend/app/services/recommendation/engine.py`)
Replaced `random.uniform()` with actual ML logic:
- Builds item feature vectors from genre + description keywords
- Builds user preference vectors from TasteVector
- Returns cosine similarity (0.0-1.0) as score
- Adds `match_reason` explaining why item was recommended

### 3. Mood-Based Recommendations
Implemented `mood_based_recommendations()` with 4 moods:
- **hype** → Action, Thriller, EDM, Hip-Hop, Adventure
- **chill** → Comedy, Jazz, Acoustic, Slice-of-life, Parks
- **slow** → Drama, Lo-fi, Soft Pop, Comfort, Cafés
- **inspired** → Documentary, Classical, Philosophy, Spiritual, Mountains

### 4. Taste Vector Updates
Added `update_taste_vector()` that:
- Increases genre weight by +0.1 on like
- Decreases genre weight by -0.05 on dislike
- Caps weights at 0.0-1.0
- Updates domain_scores automatically

### 5. New API Route
Added `POST /api/recommendations/mood`:
- Accepts `{ mood, category? }`
- Returns mood-filtered recommendations
- Updates user's mood history

## 🚀 How It Works

### Cosine Similarity Scoring
```python
# 1. Extract item features
item_vector = [1, 0, 1, 0, ...]  # Binary: genre + keywords

# 2. Build user preference vector
user_vector = [0.8, 0.0, 0.6, 0.0, ...]  # Weighted by taste_vector

# 3. Calculate similarity
score = cosine_similarity(item_vector, user_vector)  # 0.0-1.0
```

### Match Reasons
- "Because you love Thriller and Dark themes"
- "Perfect for hype mood: matches your interest in action"
- "Recommended based on your taste profile"

## 📊 API Usage

### Get Regular Recommendations
```bash
GET /api/recommendations/movies
Authorization: Bearer <token>
```

### Get Mood-Based Recommendations
```bash
POST /api/recommendations/mood
Authorization: Bearer <token>
{
  "mood": "hype",
  "category": "movies"  # optional
}
```

### Submit Feedback (Auto-updates TasteVector)
```bash
POST /api/recommendations/feedback
Authorization: Bearer <token>
{
  "category": "movies",
  "item_id": "movie_123",
  "liked": true,
  "rating": 5,
  "genre": "Action"
}
```

## 🎯 Benefits

1. **Real ML Logic** - No more random scores
2. **Personalization** - Learns from user feedback
3. **Explainability** - Shows why items are recommended
4. **Mood Support** - Context-aware recommendations
5. **Continuous Learning** - TasteVector updates automatically

## 🔧 Testing

Restart backend and test:
```bash
cd backend
python main.py
```

Visit: http://localhost:5000/docs

All existing endpoints still work - backward compatible!
