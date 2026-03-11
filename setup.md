# Project Setup Guide

## Prerequisites
1. Node.js (v18 or higher) - Download from https://nodejs.org/
2. MongoDB - Install locally or use MongoDB Atlas (cloud)

## Step-by-Step Setup

### 1. Backend Setup

```bash
# Navigate to backend folder
cd backend

# Install dependencies
npm install

# Create environment file
copy .env.example .env

# Edit .env file with your settings:
# - Add your MongoDB connection string
# - Add a secure JWT secret key
```

### 2. Frontend Setup

```bash
# Navigate to frontend folder (from root)
cd frontend

# Install dependencies
npm install

# Create environment file
copy .env.example .env
```

### 3. Start MongoDB
- If using local MongoDB: Make sure MongoDB service is running
- If using MongoDB Atlas: Get your connection string from Atlas dashboard

### 4. Run the Application

**Terminal 1 - Backend:**
```bash
cd backend
npm run dev
```
Backend will run on: http://localhost:5000

**Terminal 2 - Frontend:**
```bash
cd frontend
npm run dev
```
Frontend will run on: http://localhost:5173

## Quick Start Commands

After initial setup, use these commands:

**Backend:**
```bash
cd backend
npm run dev
```

**Frontend:**
```bash
cd frontend
npm run dev
```

## Troubleshooting

- If port 5000 is busy, change PORT in backend/.env
- If MongoDB connection fails, check your MONGODB_URI in backend/.env
- Clear node_modules and reinstall if you face dependency issues
