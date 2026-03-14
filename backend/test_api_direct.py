"""
Test API directly to see the exact error
"""
import requests
import json

print("=" * 60)
print("TESTING API DIRECTLY")
print("=" * 60)

# Test 1: Health check
print("\n1. Testing health endpoint...")
try:
    response = requests.get("http://localhost:5000/health")
    print(f"   Status: {response.status_code}")
    print(f"   Response: {response.json()}")
except Exception as e:
    print(f"   ✗ Error: {e}")

# Test 2: Test endpoint (no auth)
print("\n2. Testing recommendations/test/movies (no auth)...")
try:
    response = requests.get("http://localhost:5000/api/recommendations/test/movies")
    print(f"   Status: {response.status_code}")
    data = response.json()
    if data.get('success'):
        print(f"   ✓ Success! Got {data.get('count')} recommendations")
        if data.get('recommendations'):
            print(f"   First recommendation: {data['recommendations'][0]['title']}")
    else:
        print(f"   ✗ Failed: {data.get('error')}")
        if data.get('traceback'):
            print(f"   Traceback:\n{data['traceback']}")
except Exception as e:
    print(f"   ✗ Error: {e}")

# Test 3: Regular endpoint (with fake token)
print("\n3. Testing recommendations/movies (with auth)...")
try:
    # This will fail auth but we can see the error
    response = requests.get(
        "http://localhost:5000/api/recommendations/movies",
        headers={"Authorization": "Bearer fake_token"}
    )
    print(f"   Status: {response.status_code}")
    print(f"   Response: {response.json()}")
except Exception as e:
    print(f"   ✗ Error: {e}")

print("\n" + "=" * 60)
print("TEST COMPLETE")
print("=" * 60)
print("\nIf test endpoint works, the issue is with authentication.")
print("If test endpoint fails, the issue is with data loading.")
