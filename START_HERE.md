# 🚀 Quick Start Guide

## ✅ Setup Complete!

Dependencies are installed for both frontend and backend.

## 📋 Before Running

### Option 1: Use MongoDB Atlas (Recommended - No local install needed)
1. Go to https://www.mongodb.com/cloud/atlas
2. Create a free account
3. Create a cluster (free tier available)
4. Get your connection string
5. Update `backend/.env` file:
   ```
   MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/recommendation-engine
   ```

### Option 2: Use Local MongoDB
1. Install MongoDB from https://www.mongodb.com/try/download/community
2. Start MongoDB service
3. Keep the default connection string in `backend/.env`:
   ```
   MONGODB_URI=mongodb://localhost:27017/recommendation-engine
   ```

## 🎯 Running the Application

### Method 1: Using Batch Files (Easiest)

**Step 1:** Open first terminal and run:
```bash
start-backend.bat
```

**Step 2:** Open second terminal and run:
```bash
start-frontend.bat
```

### Method 2: Manual Commands

**Terminal 1 - Backend:**
```bash
cd backend
npm run dev
```
✅ Backend will run on: http://localhost:5000

**Terminal 2 - Frontend:**
```bash
cd frontend
npm run dev
```
✅ Frontend will run on: http://localhost:5173

## 🌐 Access the Application

Open your browser and go to: **http://localhost:5173**

## 📝 What's Working

- ✅ Landing page with all components
- ✅ Backend API structure
- ✅ Authentication endpoints
- ✅ Recommendation engine foundation
- ✅ Database models

## 🔧 Next Steps

1. Set up MongoDB (see above)
2. Start both servers
3. Test the landing page
4. Implement authentication UI
5. Build recommendation dashboard
6. Add AI/ML recommendation logic

## ❓ Troubleshooting

**Port already in use:**
- Change PORT in `backend/.env` to 5001 or another port

**MongoDB connection error:**
- Make sure MongoDB is running (local) or connection string is correct (Atlas)

**Module not found errors:**
- Run `npm install` again in the respective folder

**Frontend not loading:**
- Check if backend is running first
- Clear browser cache

## 📚 Project Structure

```
├── frontend/          → React app (Port 5173)
├── backend/           → Node.js API (Port 5000)
├── start-frontend.bat → Quick start frontend
└── start-backend.bat  → Quick start backend
```

## 🎨 Features to Implement

1. Complete authentication flow
2. User preference collection
3. AI recommendation algorithm
4. Location-based suggestions
5. Feedback system
6. User dashboard
