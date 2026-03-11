# Quick Start Guide - AI Recommendation Engine

## What Changed?

Your backend now uses **Firebase Firestore** instead of MongoDB. This is much simpler to set up and doesn't require running a local database server.

## Setup Steps (5 minutes)

### 1. Install the Missing Dependency

Open terminal in the `backend` folder:

```bash
# Activate virtual environment
venv\Scripts\activate

# Install Google Auth library
pip install google-auth==2.35.0
```

### 2. Set Up Firebase

Follow the detailed guide in `FIREBASE_SETUP.md`, but here's the quick version:

1. Go to https://console.firebase.google.com/
2. Create a new project
3. Enable Firestore Database (production mode)
4. Go to Project Settings → Service Accounts
5. Click "Generate new private key"
6. Download the JSON file
7. Rename it to `firebase-credentials.json`
8. Move it to the `backend` folder

### 3. Start the Backend

```bash
cd backend
venv\Scripts\activate
python main.py
```

You should see:
```
✅ Firebase initialized successfully with credentials
🚀 Server started successfully
```

### 4. Start the Frontend

Open a new terminal:

```bash
cd frontend
npm run dev
```

### 5. Test It Out

1. Go to http://localhost:5173
2. Click "Get Started"
3. Create an account with your email and password
4. You should be able to sign up successfully!

## What's Different?

- **No MongoDB needed**: Firebase is cloud-based, no local database to run
- **Easier setup**: Just download one JSON file
- **Same features**: All your auth, user data, and recommendations work the same way
- **Google OAuth ready**: Once you set up Google OAuth, it will work seamlessly

## Troubleshooting

### "ModuleNotFoundError: No module named 'google'"
Run: `pip install google-auth==2.35.0`

### "Firebase not initialized"
Make sure `firebase-credentials.json` is in the `backend` folder

### Still loading forever on signup?
1. Check the backend terminal for errors
2. Make sure Firebase is set up correctly
3. Check browser console (F12) for errors

## Next Steps

Once signup works:
1. Test login
2. Set up Google OAuth (see `GOOGLE_OAUTH_SETUP.md`)
3. Build the dashboard and recommendation features

## Need Help?

- Detailed Firebase setup: See `FIREBASE_SETUP.md`
- Google OAuth setup: See `GOOGLE_OAUTH_SETUP.md`
- Project structure: See `PROJECT_STRUCTURE.md`
