import firebase_admin
from firebase_admin import credentials, firestore
import os

db = None

def initialize_firebase():
    """Initialize Firebase Admin SDK"""
    global db
    
    try:
        # Check if already initialized
        if firebase_admin._apps:
            db = firestore.client()
            print("✅ Firebase already initialized")
            return db
        
        # Path to service account key
        cred_path = os.path.join(os.path.dirname(__file__), '..', '..', 'firebase-credentials.json')
        
        if os.path.exists(cred_path):
            # Initialize with service account
            cred = credentials.Certificate(cred_path)
            firebase_admin.initialize_app(cred)
            db = firestore.client()
            print("✅ Firebase initialized successfully with credentials")
        else:
            # Initialize without credentials (will use default)
            firebase_admin.initialize_app()
            db = firestore.client()
            print("✅ Firebase initialized successfully (default credentials)")
        
        return db
    except Exception as e:
        print(f"❌ Firebase initialization error: {e}")
        print("⚠️  Please set up Firebase credentials")
        db = None
        return None

def get_db():
    """Get Firestore database instance"""
    global db
    if db is None:
        # Try to initialize if not already done
        try:
            db = initialize_firebase()
        except:
            pass
    
    if db is None:
        raise Exception("Firebase not initialized. Please check Firebase setup.")
    return db
