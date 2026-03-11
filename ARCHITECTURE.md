# Project Architecture

## System Overview

```
┌─────────────────────────────────────────────────────────────┐
│                         USER                                 │
│                    (Web Browser)                             │
└────────────────────────┬────────────────────────────────────┘
                         │
                         │ HTTP Requests
                         │
┌────────────────────────▼────────────────────────────────────┐
│                    FRONTEND                                  │
│              React + Vite + Tailwind                         │
│                                                              │
│  Components:                                                 │
│  ├── Landing Page (Hero, Features, etc.)                    │
│  ├── Auth (Signup, Login, Google OAuth)                     │
│  ├── Dashboard                                               │
│  └── Recommendations                                         │
│                                                              │
│  Running on: http://localhost:5173                          │
└────────────────────────┬────────────────────────────────────┘
                         │
                         │ API Calls (axios)
                         │
┌────────────────────────▼────────────────────────────────────┐
│                     BACKEND                                  │
│              Python FastAPI + JWT                            │
│                                                              │
│  Routes:                                                     │
│  ├── /api/auth/register                                     │
│  ├── /api/auth/login                                        │
│  ├── /api/auth/google                                       │
│  ├── /api/users/preferences                                 │
│  └── /api/recommendations/{category}                        │
│                                                              │
│  Services:                                                   │
│  ├── Authentication (JWT)                                   │
│  ├── Password Hashing (bcrypt)                              │
│  └── Recommendation Engine                                  │
│                                                              │
│  Running on: http://localhost:5000                          │
└────────────────────────┬────────────────────────────────────┘
                         │
                         │ Firebase Admin SDK
                         │
┌────────────────────────▼────────────────────────────────────┐
│                  FIREBASE FIRESTORE                          │
│                   (Cloud Database)                           │
│                                                              │
│  Collections:                                                │
│  ├── users                                                   │
│  │   ├── name, email, hashed_password                       │
│  │   ├── preferences (movies, songs, etc.)                  │
│  │   └── location                                           │
│  │                                                           │
│  └── feedback                                                │
│      ├── user_id, item_id, rating                           │
│      └── category, created_at                               │
│                                                              │
│  Managed via: Firebase Console                              │
└─────────────────────────────────────────────────────────────┘
```

## Authentication Flow

```
┌──────────┐                                    ┌──────────┐
│  User    │                                    │ Firebase │
│ Browser  │                                    │ Firestore│
└────┬─────┘                                    └────┬─────┘
     │                                                │
     │ 1. POST /api/auth/register                    │
     │    {name, email, password}                    │
     ├──────────────────────────►┌──────────┐        │
     │                            │ Backend  │        │
     │                            │ FastAPI  │        │
     │                            └────┬─────┘        │
     │                                 │              │
     │                                 │ 2. Hash      │
     │                                 │    password  │
     │                                 │              │
     │                                 │ 3. Check if  │
     │                                 │    user      │
     │                                 │    exists    │
     │                                 ├─────────────►│
     │                                 │              │
     │                                 │ 4. Create    │
     │                                 │    user doc  │
     │                                 ├─────────────►│
     │                                 │              │
     │                                 │ 5. User ID   │
     │                                 │◄─────────────┤
     │                                 │              │
     │                                 │ 6. Generate  │
     │                                 │    JWT token │
     │                                 │              │
     │ 7. Return token + user data    │              │
     │◄────────────────────────────────┤              │
     │                                 │              │
     │ 8. Store token in localStorage  │              │
     │                                 │              │
     │ 9. All future requests include  │              │
     │    Authorization: Bearer <token>│              │
     ├──────────────────────────►┌────┴─────┐        │
     │                            │ Verify   │        │
     │                            │ JWT      │        │
     │                            └──────────┘        │
```

## Google OAuth Flow

```
┌──────────┐                                    ┌──────────┐
│  User    │                                    │  Google  │
│ Browser  │                                    │  OAuth   │
└────┬─────┘                                    └────┬─────┘
     │                                                │
     │ 1. Click "Sign in with Google"                │
     ├───────────────────────────────────────────────►
     │                                                │
     │ 2. Google Login Page                          │
     │◄───────────────────────────────────────────────┤
     │                                                │
     │ 3. User logs in                               │
     ├───────────────────────────────────────────────►
     │                                                │
     │ 4. Google returns token                       │
     │◄───────────────────────────────────────────────┤
     │                                                │
     │ 5. POST /api/auth/google                      │
     │    {token: google_token}                      │
     ├──────────────────────────►┌──────────┐        │
     │                            │ Backend  │        │
     │                            │ FastAPI  │        │
     │                            └────┬─────┘        │
     │                                 │              │
     │                                 │ 6. Verify    │
     │                                 │    token     │
     │                                 │    with      │
     │                                 │    Google    │
     │                                 ├──────────────►
     │                                 │              │
     │                                 │ 7. User info │
     │                                 │◄──────────────
     │                                 │              │
     │                                 │ 8. Find or   │
     │                                 │    create    │
     │                                 │    user in   │
     │                                 │    Firebase  │
     │                                 │              │
     │                                 │ 9. Generate  │
     │                                 │    JWT token │
     │                                 │              │
     │ 10. Return token + user data   │              │
     │◄────────────────────────────────┤              │
```

## Recommendation Flow

```
┌──────────┐                                    ┌──────────┐
│  User    │                                    │ Firebase │
│ Browser  │                                    │ Firestore│
└────┬─────┘                                    └────┬─────┘
     │                                                │
     │ 1. GET /api/recommendations/movies            │
     │    Authorization: Bearer <token>              │
     ├──────────────────────────►┌──────────┐        │
     │                            │ Backend  │        │
     │                            │ FastAPI  │        │
     │                            └────┬─────┘        │
     │                                 │              │
     │                                 │ 2. Verify    │
     │                                 │    JWT       │
     │                                 │              │
     │                                 │ 3. Get user  │
     │                                 │    prefs     │
     │                                 ├─────────────►│
     │                                 │              │
     │                                 │ 4. User data │
     │                                 │◄─────────────┤
     │                                 │              │
     │                                 │ 5. Get user  │
     │                                 │    feedback  │
     │                                 ├─────────────►│
     │                                 │              │
     │                                 │ 6. Feedback  │
     │                                 │◄─────────────┤
     │                                 │              │
     │                                 │ 7. Run       │
     │                                 │    recommendation│
     │                                 │    algorithm │
     │                                 │              │
     │ 8. Return recommendations      │              │
     │◄────────────────────────────────┤              │
```

## Technology Stack

### Frontend
- **Framework**: React 18
- **Build Tool**: Vite
- **Styling**: Tailwind CSS
- **Animations**: Framer Motion
- **HTTP Client**: Axios
- **OAuth**: @react-oauth/google
- **Icons**: Lucide React

### Backend
- **Framework**: FastAPI
- **Language**: Python 3.x
- **Authentication**: JWT (python-jose)
- **Password Hashing**: bcrypt (passlib)
- **Database**: Firebase Firestore
- **Validation**: Pydantic
- **Server**: Uvicorn

### Database
- **Type**: NoSQL (Document-based)
- **Service**: Firebase Firestore
- **Collections**: users, feedback
- **Authentication**: Firebase Admin SDK

### External Services
- **Google OAuth**: For social login
- **Firebase**: Cloud database and authentication

## File Structure

```
project/
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   │   ├── auth/          # Login, Signup, AuthModal
│   │   │   ├── landing/       # Hero, Features, etc.
│   │   │   └── recommendations/
│   │   ├── context/           # AuthContext, ThemeContext
│   │   ├── hooks/             # useAuth, useScrollNav
│   │   ├── pages/             # Landing, Dashboard
│   │   ├── services/          # API calls
│   │   └── main.jsx           # Entry point
│   └── package.json
│
├── backend/
│   ├── app/
│   │   ├── config/
│   │   │   ├── firebase.py    # Firebase initialization
│   │   │   └── settings.py    # Environment config
│   │   ├── middleware/
│   │   │   └── auth.py        # JWT authentication
│   │   ├── models/
│   │   │   ├── user.py        # User models
│   │   │   └── recommendation.py
│   │   ├── routes/
│   │   │   ├── auth.py        # Register, login
│   │   │   ├── google_auth.py # Google OAuth
│   │   │   ├── user.py        # User preferences
│   │   │   └── recommendation.py
│   │   └── services/
│   │       └── recommendation/
│   │           └── engine.py  # Recommendation logic
│   ├── main.py                # FastAPI app
│   ├── requirements.txt       # Python dependencies
│   └── firebase-credentials.json  # Firebase credentials
│
└── Documentation/
    ├── START_HERE_FIREBASE.md
    ├── FIREBASE_SETUP.md
    ├── GOOGLE_OAUTH_SETUP.md
    └── ARCHITECTURE.md (this file)
```

## Security Features

1. **Password Security**
   - Passwords hashed with bcrypt
   - Never stored in plain text

2. **JWT Authentication**
   - Tokens expire after 7 days
   - Signed with secret key
   - Verified on every protected route

3. **Firebase Security**
   - Credentials file not committed to Git
   - Service account with limited permissions
   - Firestore security rules (to be configured)

4. **CORS Protection**
   - Only allows requests from localhost:5173 and localhost:3000
   - Credentials required for cross-origin requests

## Future Enhancements

1. **Recommendation Engine**
   - Integrate with real APIs (TMDB, Spotify, etc.)
   - Implement collaborative filtering
   - Add mood-based recommendations

2. **User Experience**
   - User profile dashboard
   - Preference management UI
   - Recommendation history
   - Feedback system UI

3. **Features**
   - Location-based travel recommendations
   - Map integration
   - Social sharing
   - User reviews

4. **Production**
   - Deploy to cloud (Vercel, Railway, etc.)
   - Set up Firebase security rules
   - Add rate limiting
   - Implement caching
   - Add monitoring and logging
