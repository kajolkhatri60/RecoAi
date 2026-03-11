# Setup Checklist ✅

Use this checklist to track your setup progress.

## Prerequisites

- [ ] Python 3.8+ installed
- [ ] Node.js 18+ installed
- [ ] Google account (for Firebase)
- [ ] Code editor (VS Code recommended)

## Backend Setup

### 1. Install Dependencies
- [ ] Navigate to `backend` folder
- [ ] Create virtual environment: `python -m venv venv`
- [ ] Activate virtual environment: `venv\Scripts\activate`
- [ ] Install requirements: `pip install -r requirements.txt`
- [ ] Install google-auth: `pip install google-auth==2.35.0`

### 2. Environment Configuration
- [ ] Copy `.env.example` to `.env`
- [ ] Generate JWT secret (any random string)
- [ ] Add JWT_SECRET to `.env`

### 3. Firebase Setup
- [ ] Go to https://console.firebase.google.com/
- [ ] Create new project
- [ ] Enable Firestore Database
- [ ] Go to Project Settings → Service Accounts
- [ ] Generate new private key
- [ ] Download JSON file
- [ ] Rename to `firebase-credentials.json`
- [ ] Move to `backend/` folder
- [ ] Verify file is in `.gitignore`

### 4. Test Backend
- [ ] Start backend: `python main.py`
- [ ] See "✅ Firebase initialized successfully"
- [ ] See "🚀 Server started successfully"
- [ ] Open http://localhost:5000 in browser
- [ ] See API welcome message
- [ ] Open http://localhost:5000/docs
- [ ] See API documentation

## Frontend Setup

### 1. Install Dependencies
- [ ] Navigate to `frontend` folder
- [ ] Run: `npm install`
- [ ] Wait for installation to complete

### 2. Environment Configuration
- [ ] Copy `.env.example` to `.env`
- [ ] Verify VITE_API_URL is set to http://localhost:5000

### 3. Test Frontend
- [ ] Start frontend: `npm run dev`
- [ ] Open http://localhost:5173
- [ ] See landing page
- [ ] Check for any console errors (F12)

## Feature Testing

### Authentication
- [ ] Click "Get Started" button
- [ ] See signup modal
- [ ] Fill in name, email, password
- [ ] Click "Create Account"
- [ ] Account created successfully (no infinite loading!)
- [ ] Redirected or see success message
- [ ] Try logging out
- [ ] Try logging in with same credentials
- [ ] Login successful

### Firebase Verification
- [ ] Go to Firebase Console
- [ ] Click "Firestore Database"
- [ ] See "users" collection
- [ ] Click on collection
- [ ] See your user document
- [ ] Verify data is correct

### Google OAuth (Optional)
- [ ] Follow `GOOGLE_OAUTH_SETUP.md`
- [ ] Get Google Client ID
- [ ] Add to `.env` files
- [ ] Restart backend and frontend
- [ ] Click "Sign in with Google"
- [ ] Complete Google sign-in
- [ ] Account created/logged in successfully

## Troubleshooting Checklist

If something doesn't work, check:

### Backend Issues
- [ ] Virtual environment is activated
- [ ] All dependencies installed
- [ ] `firebase-credentials.json` exists in backend folder
- [ ] `.env` file exists with JWT_SECRET
- [ ] No errors in terminal
- [ ] Port 5000 is not in use

### Frontend Issues
- [ ] Backend is running
- [ ] `npm install` completed successfully
- [ ] `.env` file exists
- [ ] No errors in browser console (F12)
- [ ] Port 5173 is not in use

### Firebase Issues
- [ ] Firestore Database is enabled
- [ ] Credentials file is valid JSON
- [ ] Internet connection is working
- [ ] Firebase project is active

### Authentication Issues
- [ ] Backend is running
- [ ] Frontend is running
- [ ] Check browser console for errors
- [ ] Check backend terminal for errors
- [ ] Try a different email address
- [ ] Clear browser cache and cookies

## Next Steps After Setup

Once everything is working:

- [ ] Read `ARCHITECTURE.md` to understand the system
- [ ] Read `WHATS_NEXT.md` for feature roadmap
- [ ] Plan your first feature
- [ ] Start building!

## Optional Enhancements

- [ ] Set up Google OAuth
- [ ] Configure Firebase security rules
- [ ] Set up Git repository
- [ ] Create development branch
- [ ] Set up code formatting (Prettier, Black)
- [ ] Add ESLint for frontend
- [ ] Add pre-commit hooks

## Production Checklist (For Later)

When ready to deploy:

- [ ] Update CORS origins for production
- [ ] Set up environment variables on hosting platform
- [ ] Configure Firebase for production
- [ ] Set up custom domain
- [ ] Add SSL certificate
- [ ] Set up monitoring
- [ ] Add error tracking (Sentry, etc.)
- [ ] Set up CI/CD pipeline
- [ ] Create backup strategy
- [ ] Write deployment documentation

---

## Quick Reference

### Start Backend
```bash
cd backend
venv\Scripts\activate
python main.py
```

### Start Frontend
```bash
cd frontend
npm run dev
```

### Install New Backend Package
```bash
cd backend
venv\Scripts\activate
pip install package-name
pip freeze > requirements.txt
```

### Install New Frontend Package
```bash
cd frontend
npm install package-name
```

### View Firebase Data
1. Go to https://console.firebase.google.com/
2. Select your project
3. Click "Firestore Database"
4. Browse collections

### Check API Documentation
http://localhost:5000/docs

---

**Status Tracking:**

- Setup Started: ___________
- Backend Working: ___________
- Frontend Working: ___________
- Firebase Connected: ___________
- First User Created: ___________
- Ready to Build: ___________

**Notes:**
_Use this space to track any issues or customizations you make_

---

Good luck! 🚀
