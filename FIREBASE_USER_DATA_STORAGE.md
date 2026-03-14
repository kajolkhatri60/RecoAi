# Firebase User Data Storage Guide

## 📊 Overview

This document explains exactly where and how user details are stored in Firebase Firestore.

## 🗄️ Firebase Structure

```
Firebase Firestore
│
└── users (Collection)
    │
    ├── [user_id_1] (Document)
    │   ├── name: "John Doe"
    │   ├── email: "john@example.com"
    │   ├── hashed_password: "bcrypt_hash_here"
    │   ├── preferences: {
    │   │   ├── movies: []
    │   │   ├── songs: []
    │   │   ├── tvShows: []
    │   │   ├── books: []
    │   │   └── travel: []
    │   │   }
    │   └── location: {
    │       ├── type: "Point"
    │       └── coordinates: [0.0, 0.0]
    │       }
    │
    ├── [user_id_2] (Document)
    │   └── ... (same structure)
    │
    └── [user_id_3] (Document)
        └── ... (same structure)
```

## 📝 User Document Structure

### Complete User Object

```json
{
  "name": "John Doe",
  "email": "john@example.com",
  "hashed_password": "$2b$12$abcdefghijklmnopqrstuvwxyz...",
  "preferences": {
    "movies": [
      {
        "genre": "Action",
        "liked": true,
        "timestamp": "2024-01-15T10:30:00Z"
      },
      {
        "genre": "Sci-Fi",
        "liked": true,
        "timestamp": "2024-01-15T10:31:00Z"
      }
    ],
    "songs": [
      {
        "genre": "Rock",
        "liked": true,
        "timestamp": "2024-01-15T10:32:00Z"
      }
    ],
    "tvShows": [],
    "books": [],
    "travel": []
  },
  "location": {
    "type": "Point",
    "coordinates": [77.5946, 12.9716]
  }
}
```

## 🔑 Field Descriptions

### Core Fields

| Field | Type | Description | Required | Example |
|-------|------|-------------|----------|---------|
| `name` | String | User's full name | Yes | "John Doe" |
| `email` | String | User's email (unique) | Yes | "john@example.com" |
| `hashed_password` | String | Bcrypt hashed password | Yes | "$2b$12$..." |
| `preferences` | Object | User preferences by category | Yes | See below |
| `location` | Object | User's location (GeoJSON) | Yes | See below |

### Preferences Object

```json
{
  "movies": [
    {
      "genre": "Action",
      "liked": true,
      "title": "The Dark Knight",
      "timestamp": "2024-01-15T10:30:00Z"
    }
  ],
  "songs": [
    {
      "genre": "Rock",
      "liked": true,
      "artist": "Queen",
      "timestamp": "2024-01-15T10:31:00Z"
    }
  ],
  "tvShows": [],
  "books": [],
  "travel": []
}
```

### Location Object

```json
{
  "type": "Point",
  "coordinates": [longitude, latitude]
}
```

Example:
```json
{
  "type": "Point",
  "coordinates": [77.5946, 12.9716]  // Bangalore, India
}
```

## 🔄 Data Flow

### 1. User Registration

**Endpoint:** `POST /api/auth/register`

**Request:**
```json
{
  "name": "John Doe",
  "email": "john@example.com",
  "password": "securePassword123"
}
```

**What Happens:**
1. Check if email already exists in `users` collection
2. Hash the password using bcrypt
3. Create user document with:
   - name
   - email
   - hashed_password
   - Empty preferences object
   - Default location (0, 0)
4. Generate JWT token
5. Return token and user info

**Firebase Storage:**
```javascript
// Location: users/[auto_generated_id]
{
  "name": "John Doe",
  "email": "john@example.com",
  "hashed_password": "$2b$12$...",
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

**Code Location:** `backend/app/routes/auth.py` - Line 15-50

### 2. User Login

**Endpoint:** `POST /api/auth/login`

**Request:**
```json
{
  "email": "john@example.com",
  "password": "securePassword123"
}
```

**What Happens:**
1. Query `users` collection for email
2. Verify password against hashed_password
3. Generate JWT token
4. Return token and user info

**Code Location:** `backend/app/routes/auth.py` - Line 52-80

### 3. Get User Profile

**Endpoint:** `GET /api/auth/profile`

**Headers:**
```
Authorization: Bearer <jwt_token>
```

**What Happens:**
1. Decode JWT token to get user_id
2. Fetch user document from `users/[user_id]`
3. Return user data (excluding password)

**Response:**
```json
{
  "id": "abc123xyz",
  "name": "John Doe",
  "email": "john@example.com",
  "preferences": {
    "movies": [...],
    "songs": [...],
    "tvShows": [],
    "books": [],
    "travel": []
  },
  "location": {
    "type": "Point",
    "coordinates": [77.5946, 12.9716]
  }
}
```

**Code Location:** `backend/app/routes/auth.py` - Line 82-100

### 4. Get User Preferences

**Endpoint:** `GET /api/users/preferences`

**Headers:**
```
Authorization: Bearer <jwt_token>
```

**What Happens:**
1. Decode JWT token to get user_id
2. Fetch user document from `users/[user_id]`
3. Return only the preferences object

**Response:**
```json
{
  "movies": [...],
  "songs": [...],
  "tvShows": [],
  "books": [],
  "travel": []
}
```

**Code Location:** `backend/app/routes/user.py` - Line 9-20

### 5. Update User Preferences

**Endpoint:** `PUT /api/users/preferences`

**Headers:**
```
Authorization: Bearer <jwt_token>
```

**Request:**
```json
{
  "category": "movies",
  "preferences": [
    {
      "genre": "Action",
      "liked": true,
      "title": "The Dark Knight"
    },
    {
      "genre": "Sci-Fi",
      "liked": true,
      "title": "Inception"
    }
  ]
}
```

**What Happens:**
1. Decode JWT token to get user_id
2. Update specific category in preferences
3. Firebase update: `users/[user_id]` → `preferences.movies = [...]`
4. Return updated preferences

**Firebase Update:**
```javascript
// Updates only the specific category
db.collection('users').document(user_id).update({
  "preferences.movies": [
    { "genre": "Action", "liked": true, "title": "The Dark Knight" },
    { "genre": "Sci-Fi", "liked": true, "title": "Inception" }
  ]
})
```

**Code Location:** `backend/app/routes/user.py` - Line 22-50

## 🔍 How to View Data in Firebase Console

### Step 1: Open Firebase Console
1. Go to https://console.firebase.google.com/
2. Select your project
3. Click "Firestore Database" in left menu

### Step 2: Navigate to Users Collection
1. Click on "users" collection
2. You'll see all user documents listed by their IDs

### Step 3: View User Details
1. Click on any user document ID
2. You'll see all fields:
   - name
   - email
   - hashed_password
   - preferences (expandable)
   - location (expandable)

### Step 4: View Preferences
1. Click the arrow next to "preferences"
2. You'll see all categories:
   - movies (array)
   - songs (array)
   - tvShows (array)
   - books (array)
   - travel (array)

## 📊 Example: Complete User Journey

### 1. User Signs Up
```
POST /api/auth/register
{
  "name": "Alice Smith",
  "email": "alice@example.com",
  "password": "myPassword123"
}

Firebase creates:
users/xyz789abc
{
  "name": "Alice Smith",
  "email": "alice@example.com",
  "hashed_password": "$2b$12$...",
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

### 2. User Completes Onboarding
```
PUT /api/users/preferences
{
  "category": "movies",
  "preferences": [
    { "genre": "Action", "liked": true },
    { "genre": "Comedy", "liked": true },
    { "genre": "Horror", "liked": false }
  ]
}

Firebase updates:
users/xyz789abc
{
  ...
  "preferences": {
    "movies": [
      { "genre": "Action", "liked": true },
      { "genre": "Comedy", "liked": true },
      { "genre": "Horror", "liked": false }
    ],
    "songs": [],
    ...
  }
}
```

### 3. User Gets Recommendations
```
GET /api/recommendations/movies
Authorization: Bearer <token>

Backend:
1. Decodes token → user_id = "xyz789abc"
2. Fetches user from Firebase
3. Reads preferences.movies
4. Uses Kaggle data + preferences to generate recommendations
5. Returns personalized movie list
```

## 🔐 Security

### Password Storage
- Passwords are NEVER stored in plain text
- Uses bcrypt hashing with salt
- Hash example: `$2b$12$abcdefghijklmnopqrstuvwxyz...`

### Authentication
- JWT tokens used for authentication
- Token contains user_id
- Token expires after configured time
- Token required for all protected routes

### Firebase Rules (Recommended)
```javascript
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /users/{userId} {
      // Users can only read/write their own data
      allow read, write: if request.auth != null && request.auth.uid == userId;
    }
  }
}
```

## 📈 Data Growth

### Per User Storage
- Basic user info: ~200 bytes
- Preferences (empty): ~100 bytes
- Preferences (full): ~1-5 KB
- Total per user: ~1-10 KB

### Scalability
- Firebase Firestore can handle millions of users
- Each document can be up to 1 MB
- Automatic indexing on email field
- Fast queries using indexes

## 🛠️ Code References

### Models
- **File:** `backend/app/models/user.py`
- **Classes:**
  - `UserCreate` - Registration model
  - `UserLogin` - Login model
  - `User` - Complete user model
  - `Preferences` - Preferences structure
  - `Location` - Location structure

### Routes
- **File:** `backend/app/routes/auth.py`
  - `POST /register` - Create user
  - `POST /login` - Authenticate user
  - `GET /profile` - Get user profile

- **File:** `backend/app/routes/user.py`
  - `GET /preferences` - Get preferences
  - `PUT /preferences` - Update preferences

### Configuration
- **File:** `backend/app/config/firebase.py`
  - Firebase initialization
  - Database connection

## 🎯 Quick Reference

### Collection Name
```
users
```

### Document ID
```
Auto-generated by Firebase (e.g., "abc123xyz")
```

### Query User by Email
```python
db.collection('users').where('email', '==', 'john@example.com').limit(1).stream()
```

### Get User by ID
```python
db.collection('users').document(user_id).get()
```

### Update Preferences
```python
db.collection('users').document(user_id).update({
    'preferences.movies': [...]
})
```

---

**All user data is stored in Firebase Firestore under the `users` collection!** 🔥
