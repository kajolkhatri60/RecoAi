"""
Test the new ML-based recommendation engine
"""
import asyncio
import sys
sys.path.insert(0, '.')

from app.services.recommendation.engine import (
    generate_recommendations,
    mood_based_recommendations,
    update_taste_vector,
    calculate_recommendation_score
)

async def test_ml_engine():
    print("=" * 60)
    print("TESTING ML RECOMMENDATION ENGINE")
    print("=" * 60)
    
    # Test 1: Regular recommendations
    print("\n1. Testing regular recommendations...")
    try:
        recs = await generate_recommendations("test_user", "movies")
        print(f"✓ Got {len(recs)} recommendations")
        if recs:
            print(f"  Top recommendation:")
            print(f"    Title: {recs[0]['title']}")
            print(f"    Genre: {recs[0]['genre']}")
            print(f"    Score: {recs[0]['score']:.3f}")
            print(f"    Reason: {recs[0].get('reason', 'N/A')}")
    except Exception as e:
        print(f"✗ Error: {e}")
    
    # Test 2: Mood-based recommendations
    print("\n2. Testing mood-based recommendations...")
    for mood in ["hype", "chill", "slow", "inspired"]:
        try:
            recs = await mood_based_recommendations("test_user", mood, "movies")
            print(f"✓ {mood}: Got {len(recs)} recommendations")
            if recs:
                print(f"    Top: {recs[0]['title']} - {recs[0].get('reason', 'N/A')[:50]}...")
        except Exception as e:
            print(f"✗ {mood}: Error - {e}")
    
    # Test 3: Taste vector update
    print("\n3. Testing taste vector update...")
    feedback_item = {
        "genre": "Action",
        "liked": True,
        "category": "movies"
    }
    try:
        result = await update_taste_vector("test_user", feedback_item)
        if result:
            print(f"✓ Taste vector updated successfully")
        else:
            print(f"⚠ Taste vector update returned False (user may not exist)")
    except Exception as e:
        print(f"✗ Error: {e}")
    
    # Test 4: Scoring function
    print("\n4. Testing scoring function...")
    test_item = {
        "title": "The Dark Knight",
        "genre": "Action",
        "description": "Batman faces the Joker in this thrilling action movie"
    }
    test_prefs = [{"genre": "Action"}, {"genre": "Thriller"}]
    test_feedback = []
    test_taste = {
        "genre_weights": {"Action": 0.9, "Thriller": 0.7}
    }
    
    try:
        score, reason = calculate_recommendation_score(
            test_item, test_prefs, test_feedback, test_taste
        )
        print(f"✓ Score: {score:.3f}")
        print(f"  Reason: {reason}")
    except Exception as e:
        print(f"✗ Error: {e}")
    
    print("\n" + "=" * 60)
    print("✓ ML ENGINE TEST COMPLETE!")
    print("=" * 60)

if __name__ == "__main__":
    asyncio.run(test_ml_engine())
