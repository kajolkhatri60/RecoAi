# Firebase Setup Guide

This guide will help you set up Firebase for your AI Recommendation Engine project.

## Step 1: Create a Firebase Project

1. Go to [Firebase Console](https://console.firebase.google.com/)
2. Click "Add project" or "Create a project"
3. Enter your project name (e.g., "ai-recommendation-engine")
4. Click "Continue"
5. Disable Google Analytics (optional, you can enable it later)
6. Click "Create project"
7. Wait for the project to be created, then click "Continue"

## Step 2: Set Up Firestore Database

1. In your Firebase project, click on "Firestore Database" in the left sidebar
2. Click "Create database"
3. Choose "Start in production mode" (we'll set up security rules later)
4. Select your Cloud Firestore location (choose the one closest to your users)
5. Click "Enable"

## Step 3: Generate Service Account Key

1. In Firebase Console, click the gear icon ⚙️ next to "Project Overview"
2. Click "Project settings"
3. Go to the "Service accounts" tab
4. Click "Generate new private key"
5. Click "Generate key" in the confirmation dialog
6. A JSON file will be downloaded - this is your credentials file

## Step 4: Add Credentials to Your Project

1. Rename the downloaded JSON file to `firebase-credentials.json`
2. Move it to your backend folder: `backend/firebase-credentials.json`
3. **IMPORTANT**: Make sure this file is in `.gitignore` (it already is)

## Step 5: Install Dependencies

Open your terminal in the backend folder and run:

```bash
# Activate virtual environment (if not already activated)
venv\Scripts\activate

# Install the new dependency
pip install google-auth==2.35.0
```

## Step 6: Update Environment Variables (Optional)

If you want to use environment variables instead of the JSON file, add this to your `backend/.env`:

```env
FIREBASE_PROJECT_ID=your-project-id
FIREBASE_PRIVATE_KEY=your-private-key
FIREBASE_CLIENT_EMAIL=your-client-email
```

## Step 7: Test the Setup

1. Start your backend server:
```bash
cd backend
venv\Scripts\activate
python main.py
```

2. You should see:
```
✅ Firebase initialized successfully with credentials
🚀 Server started successfully
```

3. Test signup by going to your frontend and creating an account

## Firestore Database Structure

Your database will automatically create these collections:

### users
```json
{
  "name": "John Doe",
  "email": "john@example.com",
  "hashed_password": "...",
  "google_id": "optional-google-id",
  "picture": "optional-profile-picture-url",
  "preferences": {
    "movies": [],
    "songs": [],
    "tvShows": [],
    "books": [],
    "travel": []
  },
  "location": {
    "type": "Point",
    "coordinates": [0.0, 0.0]
  }
}
```

### feedback
```json
{
  "user_id": "user-document-id",
  "item_id": "recommendation-id",
  "rating": 5,
  "category": "movies",
  "created_at": "timestamp"
}
```

## Security Rules (Optional but Recommended)

Go to Firestore Database → Rules and update:

```javascript
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    // Users collection
    match /users/{userId} {
      allow read, write: if request.auth != null && request.auth.uid == userId;
    }
    
    // Feedback collection
    match /feedback/{feedbackId} {
      allow read, write: if request.auth != null;
    }
  }
}
```

## Troubleshooting

### Error: "Firebase not initialized"
- Make sure `firebase-credentials.json` exists in the backend folder
- Check that the file is valid JSON
- Verify the file path in `backend/app/config/firebase.py`

### Error: "ModuleNotFoundError: No module named 'google'"
- Run: `pip install google-auth==2.35.0`
- Make sure your virtual environment is activated

### Error: "Permission denied"
- Check your Firestore security rules
- Make sure you're using the correct service account key

### Database not saving data
- Check the Firebase Console → Firestore Database to see if data is being written
- Look at the backend terminal for error messages
- Verify your internet connection

## Next Steps

Once Firebase is set up:
1. Test user registration and login
2. Test Google OAuth (requires Google OAuth setup)
3. Add user preferences
4. Test recommendations

## Important Notes

- Never commit `firebase-credentials.json` to Git
- Keep your service account key secure
- Use environment variables in production
- Set up proper Firestore security rules before deploying
