# AI-Based Personalized Recommendation Engine - Project Structure

## Frontend (React + Vite)
```
frontend/
├── public/
├── src/
│   ├── components/
│   │   ├── landing/          # Existing landing page components
│   │   ├── auth/             # Login, Register, Profile
│   │   ├── recommendations/  # Recommendation cards, filters
│   │   ├── feedback/         # Rating, feedback forms
│   │   └── shared/           # Reusable UI components
│   ├── pages/
│   │   ├── Landing.jsx
│   │   ├── Dashboard.jsx
│   │   ├── Recommendations.jsx
│   │   └── Profile.jsx
│   ├── services/             # API calls
│   ├── context/              # State management
│   ├── hooks/                # Custom hooks
│   └── utils/                # Helper functions
```

## Backend (Node.js + Express)
```
backend/
├── src/
│   ├── controllers/          # Request handlers
│   ├── models/               # Database schemas
│   ├── routes/               # API routes
│   ├── services/             # Business logic
│   │   └── recommendation/   # AI recommendation engine
│   ├── middleware/           # Auth, validation
│   ├── config/               # Configuration files
│   └── utils/                # Helper functions
├── tests/
└── server.js
```
