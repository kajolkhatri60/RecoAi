"""
Simple test to verify recommendations work without Firebase
"""
import asyncio
import sys
sys.path.insert(0, '.')

from app.services.recommendation.engine import generate_recommendations

async def test_recommendations():
    print("=" * 60)
    print("TESTING RECOMMENDATIONS (Without Firebase)")
    print("=" * 60)
    
    categories = ["movies", "songs", "books"]
    
    for category in categories:
        print(f"\n🎯 Testing {category}...")
        try:
            recs = await generate_recommendations("test_user", category)
            
            if recs:
                print(f"✓ Got {len(recs)} recommendations")
                print(f"  Top 3:")
                for i, rec in enumerate(recs[:3], 1):
                    print(f"    {i}. {rec['title']} ({rec['genre']}) - Score: {rec['score']:.2f}")
            else:
                print(f"✗ No recommendations returned")
        except Exception as e:
            print(f"✗ Error: {e}")
    
    print("\n" + "=" * 60)
    print("✓ TEST COMPLETE!")
    print("=" * 60)
    print("\nIf you see recommendations above, the system is working!")

if __name__ == "__main__":
    asyncio.run(test_recommendations())
