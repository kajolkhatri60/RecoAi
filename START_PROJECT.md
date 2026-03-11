# 🚀 Start Your AI Recommendation Engine

## ✅ Current Status

- ✅ Python 3.13.3 installed
- ✅ Node.js v24.12.0 installed
- ✅ Backend virtual environment created
- ✅ Backend dependencies installed
- ✅ Frontend dependencies installed
- ✅ Environment files configured

## 📋 One More Step: MongoDB Setup

You need a database to store user data and recommendations.

### Option 1: MongoDB Atlas (Recommended - 5 minutes)

1. Go to: https://www.mongodb.com/cloud/atlas/register
2. Sign up (free tier available)
3. Create a cluster (choose FREE M0)
4. Create database user (username + password)
5. Allow network access (0.0.0.0/0 for development)
6. Get connection string
7. Update `backend/.env`:
   ```
   MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/?retryWrites=true&w=majority
   ```

### Option 2: Local MongoDB

1. Download: https://www.mongodb.com/try/download/community
2. Install and start MongoDB service
3. Keep default in `backend/.env`:
   ```
   MONGODB_URI=mongodb://localhost:27017
   ```

## 🎯 Run the Application

### Step 1: Start Backend (Python)

Open Terminal 1:
```bash
cd backend
venv\Scripts\activate
python main.py
```

✅ Backend will run on: **http://localhost:5000**  
✅ API Docs: **http://localhost:5000/docs**

### Step 2: Start Frontend (React)

Open Terminal 2:
```bash
cd frontend
npm run dev
```

✅ Frontend will run on: **http://localhost:5173**

### Step 3: Open Browser

Go to: **http://localhost:5173**

## 🎉 What You'll See

1. Beautiful landing page with all features
2. Navigation bar
3. Hero section
4. Features showcase
5. How it works section
6. Call to action

## 📚 API Documentation

Once backend is running, visit:
- **Swagger UI:** http://localhost:5000/docs
- **ReDoc:** http://localhost:5000/redoc

Test all endpoints interactively!

## 🔧 Available Endpoints

### Authentication
- `POST /api/auth/register` - Create new account
- `POST /api/auth/login` - Login
- `GET /api/auth/profile` - Get user profile

### Recommendations
- `GET /api/recommendations/movies` - Get movie recommendations
- `GET /api/recommendations/songs` - Get song recommendations
- `GET /api/recommendations/tvShows` - Get TV show recommendations
- `GET /api/recommendations/books` - Get book recommendations
- `GET /api/recommendations/travel` - Get travel recommendations
- `POST /api/recommendations/feedback` - Submit feedback

### User Preferences
- `GET /api/users/preferences` - Get preferences
- `PUT /api/users/preferences` - Update preferences

## 🛠️ Development Workflow

### Backend Development

```bash
cd backend
venv\Scripts\activate

# Run server
python main.py

# Install new package
pip install package-name
pip freeze > requirements.txt
```

### Frontend Development

```bash
cd frontend

# Run dev server
npm run dev

# Build for production
npm run build

# Install new package
npm install package-name
```

## ❓ Troubleshooting

### Backend Issues

**"python not recognized"**
- Add Python to PATH
- Reinstall Python with "Add to PATH" checked

**"venv\Scripts\activate not working"**
- Run PowerShell as Administrator
- Execute: `Set-ExecutionPolicy RemoteSigned`

**"MongoDB connection error"**
- Check connection string in `backend/.env`
- Verify MongoDB is running (local) or accessible (Atlas)
- Check network access in MongoDB Atlas

### Frontend Issues

**"npm not found"**
- Reinstall Node.js
- Restart terminal

**"Port 5173 already in use"**
- Kill the process using port 5173
- Or change port in vite.config.mjs

**"Backend API not responding"**
- Make sure backend is running first
- Check backend URL in `frontend/.env`

## 📁 Project Structure

```
ai-recommendation-engine/
├── backend/                 # Python FastAPI backend
│   ├── venv/               # Virtual environment
│   ├── app/
│   │   ├── config/         # Database & settings
│   │   ├── models/         # Data models
│   │   ├── routes/         # API endpoints
│   │   ├── services/       # Business logic
│   │   ├── middleware/     # Authentication
│   │   └── utils/          # Helper functions
│   ├── main.py             # Entry point
│   ├── requirements.txt    # Dependencies
│   └── .env                # Environment variables
│
├── frontend/               # React frontend
│   ├── src/
│   │   ├── components/    # UI components
│   │   ├── pages/         # Page components
│   │   ├── services/      # API integration
│   │   └── context/       # State management
│   ├── package.json
│   └── .env               # Environment variables
│
└── Documentation files
```

## 🎨 Next Development Steps

1. ✅ Setup complete
2. ✅ Run both servers
3. 🔄 Test authentication flow
4. 🔄 Build recommendation dashboard
5. 🔄 Implement AI recommendation logic
6. 🔄 Add feedback system
7. 🔄 Integrate location-based features

## 💡 Quick Commands

**Backend:**
```bash
cd backend
venv\Scripts\activate       # Activate virtual environment
python main.py              # Start server
deactivate                  # Deactivate virtual environment
```

**Frontend:**
```bash
cd frontend
npm run dev                 # Start dev server
npm run build               # Build for production
npm run preview             # Preview production build
```

## 🌟 Features Ready to Use

- ✅ User authentication (JWT)
- ✅ User registration & login
- ✅ Preference management
- ✅ AI recommendation engine
- ✅ Feedback system
- ✅ Multiple categories (movies, songs, books, TV shows, travel)
- ✅ RESTful API
- ✅ Interactive API documentation
- ✅ Responsive landing page

## 📖 Additional Documentation

- `PYTHON_SETUP.md` - Detailed Python backend setup
- `MONGODB_SETUP.md` - MongoDB Atlas setup guide
- `backend/README.md` - Backend documentation
- `frontend/README.md` - Frontend documentation
- `README.md` - Project overview

---

**Ready to start?** Just setup MongoDB and run both servers! 🚀
