"""
Check differences between working and non-working users
"""
import sys
sys.path.insert(0, '.')

from app.config.firebase import initialize_firebase

print("=" * 60)
print("CHECKING USER DIFFERENCES")
print("=" * 60)

db = initialize_firebase()

# Check both users
users_to_check = [
    "kajolkhatri60@gmail.com",  # Working
    "sakshi@gmail.com"           # Not working
]

for email in users_to_check:
    print(f"\n{'='*60}")
    print(f"User: {email}")
    print('='*60)
    
    try:
        users_ref = db.collection('users')
        users = list(users_ref.where('email', '==', email).limit(1).stream())
        
        if users:
            user_doc = users[0]
            user_data = user_doc.to_dict()
            
            print(f"✓ User found!")
            print(f"  ID: {user_doc.id}")
            print(f"  Name: {user_data.get('name')}")
            print(f"  Email: {user_data.get('email')}")
            
            # Check preferences structure
            prefs = user_data.get('preferences', {})
            print(f"\n  Preferences structure:")
            print(f"    Type: {type(prefs)}")
            print(f"    Keys: {list(prefs.keys()) if isinstance(prefs, dict) else 'Not a dict!'}")
            
            # Check each category
            for category in ['movies', 'songs', 'tvShows', 'books', 'travel']:
                cat_prefs = prefs.get(category, None)
                print(f"    {category}: {type(cat_prefs)} - {len(cat_prefs) if isinstance(cat_prefs, list) else 'Not a list!'} items")
            
            # Check if hashed_password exists
            if 'hashed_password' in user_data:
                print(f"\n  ✓ Has hashed_password")
            else:
                print(f"\n  ✗ Missing hashed_password!")
            
            # Check location
            location = user_data.get('location', {})
            print(f"\n  Location: {location}")
            
        else:
            print(f"✗ User not found!")
            
    except Exception as e:
        print(f"✗ Error: {e}")
        import traceback
        traceback.print_exc()

print("\n" + "=" * 60)
print("ANALYSIS COMPLETE")
print("=" * 60)
