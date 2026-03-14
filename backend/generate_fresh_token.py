"""
Generate a fresh token for sakshi@gmail.com
"""
import sys
sys.path.insert(0, '.')

from app.config.firebase import initialize_firebase
from app.middleware.auth import create_access_token

print("=" * 60)
print("GENERATING FRESH TOKEN")
print("=" * 60)

db = initialize_firebase()

# Get sakshi's user ID
email = "sakshi@gmail.com"
users_ref = db.collection('users')
users = list(users_ref.where('email', '==', email).limit(1).stream())

if users:
    user_doc = users[0]
    user_id = user_doc.id
    user_data = user_doc.to_dict()
    
    print(f"\n✓ User found!")
    print(f"  ID: {user_id}")
    print(f"  Name: {user_data.get('name')}")
    print(f"  Email: {user_data.get('email')}")
    
    # Generate fresh token
    token = create_access_token({"user_id": user_id})
    
    print(f"\n🔑 Fresh JWT Token:")
    print(f"{token}")
    
    print(f"\n📋 To use this token:")
    print(f"1. Open browser console (F12)")
    print(f"2. Run: localStorage.setItem('token', '{token}')")
    print(f"3. Refresh the page")
    print(f"4. You should see recommendations!")
    
else:
    print(f"\n✗ User not found!")

print("\n" + "=" * 60)
