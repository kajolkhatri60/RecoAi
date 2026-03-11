# AI Recommendation Engine - Frontend

## Setup

1. Install dependencies:
```bash
npm install
```

2. Create `.env` file:
```bash
cp .env.example .env
```

3. Start development server:
```bash
npm run dev
```

## Features

- Landing page with product information
- User authentication (login/register)
- Personalized recommendations dashboard
- Category-based filtering (movies, songs, TV shows, books, travel)
- Feedback and rating system
- User profile and preferences management

## Project Structure

```
frontend/
├── src/
│   ├── components/
│   │   ├── landing/          # Landing page components
│   │   ├── auth/             # Authentication components
│   │   ├── recommendations/  # Recommendation UI
│   │   └── shared/           # Reusable components
│   ├── pages/                # Page components
│   ├── services/             # API integration
│   ├── context/              # React context
│   └── hooks/                # Custom hooks
└── public/                   # Static assets
```
