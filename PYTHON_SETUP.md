# 🐍 Python Backend Setup Guide

## Prerequisites

1. **Python 3.8+** - Check version:
   ```bash
   python --version
   ```
   If not installed, download from: https://www.python.org/downloads/

2. **MongoDB** - Use MongoDB Atlas (cloud) or local installation

## Quick Setup (Automated)

### Option 1: Using Setup Script (Easiest)

```bash
cd backend
setup.bat
```

This will:
- Create virtual environment
- Install all dependencies
- Create .env file

### Option 2: Manual Setup

#### Step 1: Create Virtual Environment

```bash
cd backend
python -m venv venv
```

#### Step 2: Activate Virtual Environment

**Windows:**
```bash
venv\Scripts\activate
```

**Mac/Linux:**
```bash
source venv/bin/activate
```

You should see `(venv)` in your terminal prompt.

#### Step 3: Install Dependencies

```bash
pip install -r requirements.txt
```

#### Step 4: Configure Environment

```bash
copy .env.example .env
```

Edit `.env` file with your MongoDB connection string.

## MongoDB Setup

### Option A: MongoDB Atlas (Recommended)

1. Go to: https://www.mongodb.com/cloud/atlas/register
2. Create free account and cluster
3. Get connection string
4. Update `backend/.env`:
   ```
   MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/?retryWrites=true&w=majority
   ```

### Option B: Local MongoDB

1. Install from: https://www.mongodb.com/try/download/community
2. Start MongoDB service
3. Use default connection in `.env`:
   ```
   MONGODB_URI=mongodb://localhost:27017
   ```

## Running the Backend

### Method 1: Using Batch File

```bash
start-backend.bat
```

### Method 2: Manual Command

```bash
cd backend
venv\Scripts\activate
python main.py
```

### Method 3: Using Uvicorn

```bash
cd backend
venv\Scripts\activate
uvicorn main:app --reload --port 5000
```

## Verify Installation

1. Backend should start on: http://localhost:5000
2. Visit API docs: http://localhost:5000/docs
3. You should see FastAPI Swagger UI

## Project Structure

```
backend/
├── venv/                 # Virtual environment (created after setup)
├── app/
│   ├── config/          # Database & settings
│   ├── models/          # Data models
│   ├── routes/          # API endpoints
│   ├── services/        # Business logic
│   ├── middleware/      # Authentication
│   └── utils/           # Helper functions
├── main.py              # Entry point
├── requirements.txt     # Dependencies
├── .env                 # Environment variables
└── setup.bat            # Setup script
```

## Common Issues

### Issue: "python not recognized"
**Solution:** Add Python to PATH or reinstall Python with "Add to PATH" checked

### Issue: "pip not found"
**Solution:** 
```bash
python -m ensurepip --upgrade
```

### Issue: Virtual environment not activating
**Solution:** Run PowerShell as Administrator:
```bash
Set-ExecutionPolicy RemoteSigned
```

### Issue: MongoDB connection error
**Solution:** 
- Check MongoDB is running (local)
- Verify connection string in `.env`
- Check network access in MongoDB Atlas

## Development Commands

```bash
# Activate virtual environment
venv\Scripts\activate

# Install new package
pip install package-name

# Update requirements.txt
pip freeze > requirements.txt

# Run tests
pytest

# Deactivate virtual environment
deactivate
```

## API Testing

Use the interactive API docs at http://localhost:5000/docs to:
- Test all endpoints
- See request/response schemas
- Try authentication flow

## Next Steps

1. ✅ Setup virtual environment
2. ✅ Install dependencies
3. ✅ Configure MongoDB
4. ✅ Start backend server
5. 🔄 Start frontend (see frontend/README.md)
6. 🔄 Test the application

## Tech Stack

- **FastAPI** - Modern Python web framework
- **Motor** - Async MongoDB driver
- **Pydantic** - Data validation
- **PyJWT** - JWT authentication
- **Scikit-learn** - ML algorithms
- **NumPy/Pandas** - Data processing
