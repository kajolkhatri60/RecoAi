"""
Test Kaggle Integration
Quick test to verify datasets are working
"""
import asyncio
from app.services.data_loader import data_loader
from app.services.recommendation.engine import generate_recommendations

async def test_data_loader():
    """Test data loader functionality"""
    print("=" * 60)
    print("TESTING KAGGLE DATA LOADER")
    print("=" * 60)
    
    categories = ["movies", "music", "books"]
    
    for category in categories:
        print(f"\n📊 Testing {category}...")
        
        # Get sample data
        data = data_loader.get_sample_data(category, n=5)
        
        if data:
            print(f"✓ Got {len(data)} items")
            print(f"Sample: {data[0]['title']}")
        else:
            print(f"⚠ No data available (using mock data)")

async def test_recommendations():
    """Test recommendation engine"""
    print("\n" + "=" * 60)
    print("TESTING RECOMMENDATION ENGINE")
    print("=" * 60)
    
    # Mock user ID for testing
    test_user_id = "test_user_123"
    
    categories = ["movies", "songs", "books"]
    
    for category in categories:
        print(f"\n🎯 Testing {category} recommendations...")
        
        try:
            recommendations = await generate_recommendations(test_user_id, category)
            
            if recommendations:
                print(f"✓ Got {len(recommendations)} recommendations")
                print(f"Top recommendation: {recommendations[0]['title']}")
            else:
                print(f"⚠ No recommendations generated")
                
        except Exception as e:
            print(f"✗ Error: {e}")

async def main():
    """Run all tests"""
    print("\n🧪 Starting Kaggle Integration Tests...\n")
    
    await test_data_loader()
    await test_recommendations()
    
    print("\n" + "=" * 60)
    print("✓ TESTS COMPLETE!")
    print("=" * 60)
    print("\nIf you see real data above, Kaggle integration is working!")
    print("If you see mock data, run: python setup_kaggle.py")

if __name__ == "__main__":
    asyncio.run(main())
