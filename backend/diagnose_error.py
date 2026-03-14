"""
Diagnose the 500 error
"""
import sys
sys.path.insert(0, '.')

print("=" * 60)
print("DIAGNOSING BACKEND ERROR")
print("=" * 60)

# Test 1: Firebase
print("\n1. Testing Firebase...")
try:
    from app.config.firebase import initialize_firebase, get_db
    db = initialize_firebase()
    if db:
        print("   ✓ Firebase initialized successfully")
    else:
        print("   ✗ Firebase initialization returned None")
except Exception as e:
    print(f"   ✗ Firebase error: {e}")

# Test 2: Data Loader
print("\n2. Testing Data Loader...")
try:
    from app.services.data_loader import data_loader
    movies = data_loader.get_sample_data("movies", n=5)
    if movies:
        print(f"   ✓ Data loader works! Got {len(movies)} movies")
        print(f"   Sample: {movies[0]['title']}")
    else:
        print("   ✗ Data loader returned empty list")
except Exception as e:
    print(f"   ✗ Data loader error: {e}")

# Test 3: Recommendation Engine
print("\n3. Testing Recommendation Engine...")
try:
    import asyncio
    from app.services.recommendation.engine import generate_recommendations
    
    async def test():
        recs = await generate_recommendations("test_user_123", "movies")
        return recs
    
    recs = asyncio.run(test())
    if recs:
        print(f"   ✓ Recommendation engine works! Got {len(recs)} recommendations")
        print(f"   Top recommendation: {recs[0]['title']}")
    else:
        print("   ✗ Recommendation engine returned empty list")
except Exception as e:
    print(f"   ✗ Recommendation engine error: {e}")
    import traceback
    traceback.print_exc()

# Test 4: Check if user exists
print("\n4. Checking if user sakshi@gmail.com exists...")
try:
    from app.config.firebase import get_db
    db = get_db()
    users_ref = db.collection('users')
    users = list(users_ref.where('email', '==', 'sakshi@gmail.com').limit(1).stream())
    
    if users:
        user_doc = users[0]
        user_data = user_doc.to_dict()
        print(f"   ✓ User found! ID: {user_doc.id}")
        print(f"   Name: {user_data.get('name')}")
        print(f"   Email: {user_data.get('email')}")
        print(f"   Preferences: {list(user_data.get('preferences', {}).keys())}")
    else:
        print("   ✗ User not found in Firebase")
except Exception as e:
    print(f"   ✗ Error checking user: {e}")

print("\n" + "=" * 60)
print("DIAGNOSIS COMPLETE")
print("=" * 60)
