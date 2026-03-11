# AI Recommendation Engine - Python Backend

## Tech Stack
- FastAPI (Modern Python web framework)
- MongoDB (Database)
- Motor (Async MongoDB driver)
- PyJWT (JWT authentication)
- Scikit-learn (ML algorithms)
- NumPy & Pandas (Data processing)

## Setup

### 1. Create Virtual Environment

```bash
# Create virtual environment
python -m venv venv

# Activate virtual environment
# On Windows:
venv\Scripts\activate
# On Mac/Linux:
source venv/bin/activate
```

### 2. Install Dependencies

```bash
pip install -r requirements.txt
```

### 3. Configure Environment

```bash
# Copy example env file
copy .env.example .env

# Edit .env with your settings
```

### 4. Run the Server

```bash
# Development mode with auto-reload
python main.py

# Or using uvicorn directly
uvicorn main:app --reload --port 5000
```

Server will run on: **http://localhost:5000**

## API Documentation

Once the server is running, visit:
- Swagger UI: http://localhost:5000/docs
- ReDoc: http://localhost:5000/redoc

## API Endpoints

### Authentication
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - Login user
- `GET /api/auth/profile` - Get user profile (protected)

### Recommendations
- `GET /api/recommendations/{category}` - Get recommendations
- `POST /api/recommendations/feedback` - Submit feedback
- `GET /api/recommendations/travel/nearby` - Location-based recommendations

### User
- `GET /api/users/preferences` - Get user preferences
- `PUT /api/users/preferences` - Update preferences

## Project Structure

```
backend/
├── app/
│   ├── config/           # Configuration & database
│   ├── models/           # Pydantic models
│   ├── routes/           # API endpoints
│   ├── services/         # Business logic
│   │   └── recommendation/  # AI recommendation engine
│   ├── middleware/       # Auth middleware
│   └── utils/            # Helper functions
├── tests/                # Unit tests
├── main.py               # Application entry point
├── requirements.txt      # Python dependencies
└── .env                  # Environment variables
```

## Features

- ✅ JWT Authentication
- ✅ User management
- ✅ Preference tracking
- ✅ AI-powered recommendations
- ✅ Feedback system
- ✅ Location-based suggestions
- ✅ Collaborative filtering
- ✅ Similarity algorithms

## Development

```bash
# Install dev dependencies
pip install pytest pytest-asyncio httpx

# Run tests
pytest

# Format code
black app/

# Lint code
flake8 app/
```
