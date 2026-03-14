# AI-Based Personalized Recommendation Engine

A full-stack application that provides personalized recommendations for movies, songs, TV shows, books, and travel destinations using AI-powered algorithms.

## 🚀 Quick Start

**New to this project? Start here:**
1. Read `START_HERE_FIREBASE.md` for setup (10 minutes)
2. Follow the Firebase setup guide
3. Start building!

## Features

### Core Functionality
✅ User authentication (Email/Password + Google OAuth)  
✅ User preference learning across multiple categories  
✅ Personalized recommendations based on user taste  
✅ **Real data from Kaggle datasets (45K+ movies, 600K+ songs, 10K+ books)**  
✅ Location-based travel suggestions  
✅ User feedback system to improve recommendations  

### Bonus Features
✅ Recommendation scoring algorithm  
✅ Mood-based suggestions (framework ready)  
✅ Hybrid recommendation logic  
✅ Professional landing page with animations  
✅ Dark mode support  
✅ **Kaggle API integration for real datasets**  

## Tech Stack

### Frontend
- React 18 + Vite
- Tailwind CSS
- Framer Motion (animations)
- React Router
- Context API (state management)
- Axios (HTTP client)
- Google OAuth (@react-oauth/google)

### Backend
- Python 3.8+
- FastAPI
- Firebase Firestore (Cloud Database)
- JWT Authentication (python-jose)
- Password Hashing (bcrypt)
- Pydantic (validation)
- **Kaggle API (real datasets)**
- **Pandas & NumPy (data processing)**
- **Scikit-learn (ML algorithms)**

### Database
- Firebase Firestore (NoSQL, Cloud-based)
- No local database setup required!

## Project Structure

```
.
├── frontend/              # React frontend
│   ├── src/
│   │   ├── components/   # UI components
│   │   │   ├── auth/     # Login, Signup
│   │   │   ├── landing/  # Landing page sections
│   │   │   └── recommendations/
│   │   ├── pages/        # Landing, Dashboard
│   │   ├── services/     # API integration
│   │   └── context/      # Auth & Theme context
│   └── package.json
│
├── backend/              # Python FastAPI backend
│   ├── app/
│   │   ├── config/       # Firebase, Settings
│   │   ├── models/       # Pydantic models
│   │   ├── routes/       # API endpoints
│   │   ├── services/     # Recommendation engine
│   │   └── middleware/   # JWT auth
│   ├── main.py           # Entry point
│   ├── requirements.txt  # Dependencies
│   └── firebase-credentials.json  # Firebase credentials (not in Git)
│
└── Documentation/
    ├── START_HERE_FIREBASE.md    # 👈 START HERE!
    ├── FIREBASE_SETUP.md
    ├── GOOGLE_OAUTH_SETUP.md
    ├── ARCHITECTURE.md
    └── WHATS_NEXT.md
```

## Setup Instructions

### Prerequisites
- Python 3.8+ ([Download](https://www.python.org/downloads/))
- Node.js 18+ ([Download](https://nodejs.org/))
- Firebase account (free) - [Create one](https://console.firebase.google.com/)

### 1. Backend Setup (10 minutes)

```bash
# Navigate to backend
cd backend

# Create virtual environment
python -m venv venv

# Activate virtual environment
venv\Scripts\activate  # Windows
# source venv/bin/activate  # Mac/Linux

# Install dependencies
pip install -r requirements.txt

# Install Firebase dependency
pip install google-auth==2.35.0

# Copy environment file
copy .env.example .env  # Windows
# cp .env.example .env  # Mac/Linux

# Edit .env and add your JWT_SECRET
```

**Set up Firebase:**
1. Follow `FIREBASE_SETUP.md` (5 minutes)
2. Download `firebase-credentials.json`
3. Place it in the `backend/` folder

**Start backend:**
```bash
python main.py
```

Backend runs on: **http://localhost:5000**  
API Docs: **http://localhost:5000/docs**

### 2. Frontend Setup (5 minutes)

```bash
# Navigate to frontend
cd frontend

# Install dependencies
npm install

# Copy environment file
copy .env.example .env  # Windows
# cp .env.example .env  # Mac/Linux

# Start development server
npm run dev
```

Frontend runs on: **http://localhost:5173**

## Running the Application

**Terminal 1 - Backend:**
```bash
cd backend
venv\Scripts\activate
python main.py
```

**Terminal 2 - Frontend:**
```bash
cd frontend
npm run dev
```

**Access:** http://localhost:5173

## API Endpoints

### Authentication
- `POST /api/auth/register` - Register with email/password
- `POST /api/auth/login` - Login with email/password
- `POST /api/auth/google` - Login with Google OAuth
- `GET /api/auth/profile` - Get user profile (protected)

### User Management
- `GET /api/users/preferences` - Get user preferences
- `PUT /api/users/preferences` - Update preferences

### Recommendations
- `GET /api/recommendations/{category}` - Get recommendations (movies, songs, tvShows, books, travel)
- `POST /api/recommendations/feedback` - Submit feedback
- `GET /api/recommendations/travel/nearby` - Location-based travel recommendations

## Documentation

### Setup Guides
- 🚀 **START HERE:** `START_HERE_FIREBASE.md` - Quick start guide
- 🔥 **Firebase Setup:** `FIREBASE_SETUP.md` - Detailed Firebase instructions
- 📊 **Kaggle Setup:** `KAGGLE_QUICK_START.md` - Get real datasets (5 min)
- 🔐 **Google OAuth:** `GOOGLE_OAUTH_SETUP.md` - Google sign-in setup
- 📋 **What's Next:** `WHATS_NEXT.md` - Feature roadmap

### Technical Documentation
- 🏗️ **Architecture:** `ARCHITECTURE.md` - System design and flows
- 📦 **Migration:** `MIGRATION_COMPLETE.md` - What changed from MongoDB
- 📁 **Project Structure:** `PROJECT_STRUCTURE.md` - File organization

## Features Status

- ✅ User authentication (Email/Password)
- ✅ Google OAuth integration
- ✅ JWT token-based auth
- ✅ Firebase Firestore database
- ✅ User preferences management
- ✅ Recommendation engine framework
- ✅ Feedback system
- ✅ Professional landing page
- ✅ Dark mode
- ✅ Responsive design
- 🔄 Dashboard UI (next phase)
- 🔄 Real API integrations (TMDB, Spotify, etc.)
- 🔄 Location-based recommendations
- 🔄 Mood-based suggestions

## Troubleshooting

### "ModuleNotFoundError: No module named 'google'"
```bash
cd backend
venv\Scripts\activate
pip install google-auth==2.35.0
```

### "Firebase not initialized"
- Make sure `firebase-credentials.json` is in the `backend/` folder
- Follow `FIREBASE_SETUP.md` to get credentials

### Signup loading forever
- Check backend terminal for errors
- Make sure Firebase is set up correctly
- Check browser console (F12) for errors

### Backend not starting
- Check Python version: `python --version` (need 3.8+)
- Activate virtual environment
- Install all dependencies: `pip install -r requirements.txt`

### Frontend not loading
- Ensure backend is running first
- Check if port 5173 is available
- Clear browser cache and restart

## Development

### Backend
```bash
cd backend
venv\Scripts\activate
python main.py           # Start server
# pytest                 # Run tests (when added)
```

### Frontend
```bash
cd frontend
npm run dev              # Development server
npm run build            # Production build
npm run preview          # Preview build
```

## What Makes This Different?

### Before (MongoDB)
- ❌ Complex local database setup
- ❌ MongoDB must be running
- ❌ Connection issues
- ❌ Hard to debug

### After (Firebase)
- ✅ Cloud-based, always available
- ✅ Simple setup (one JSON file)
- ✅ Easy to view data in console
- ✅ Scales automatically
- ✅ Built-in security rules

## Next Steps

1. ✅ Complete Firebase setup (`START_HERE_FIREBASE.md`)
2. ✅ Test signup and login
3. Set up Google OAuth (optional, `GOOGLE_OAUTH_SETUP.md`)
4. Build user dashboard
5. Implement recommendation features
6. Integrate with real APIs (TMDB, Spotify, etc.)
7. Deploy to production

See `WHATS_NEXT.md` for detailed roadmap!

## Contributing

1. Fork the repository
2. Create feature branch (`git checkout -b feature/amazing-feature`)
3. Commit changes (`git commit -m 'Add amazing feature'`)
4. Push to branch (`git push origin feature/amazing-feature`)
5. Open Pull Request

## License

MIT

---

**Ready to start?** 
1. Read `START_HERE_FIREBASE.md`
2. Set up Firebase (10 minutes)
3. Start building! 🚀

**Need help?** Check the documentation files or open an issue!
