# 🌱 SproutSync

**Rooted in Community, Grown with AI.**

SproutSync is a community-driven gardening platform that pairs an AI growing assistant with a network of urban gardeners. Tell it a plant name or attach a photo, and it returns a structured, step-by-step care guide covering soil, planting, watering, sunlight, and fertilizing.

## Overview

Urban gardening is full of guesswork — inconsistent advice, no local support, and beginners left to figure it out alone. SproutSync solves this by combining an AI assistant that turns a plant name (or photo) into an actionable care plan, with a community layer built for the people actually doing the growing.

**Built for:**
- 🌆 Urban gardeners working with limited balcony or terrace space
- 🌸 Plant enthusiasts expanding their collection
- 🏘️ Housing society green-clubs coordinating shared garden spaces
- 🌱 Beginners who need clear, jargon-free, step-by-step guidance

## Tech Stack

**Frontend**
- React (Vite)
- Tailwind CSS v4
- Lucide React (icons)

**Backend**
- FastAPI (Python)
- SQLite + SQLAlchemy (ORM & persistence)
- Passlib (bcrypt password hashing)
- PyJWT (token-based authentication)
- Uvicorn (ASGI server)

## Directory Structure

```
sproutsync/
├── backend/
│   ├── main.py              # FastAPI app: auth + AI chat endpoints
│   ├── database.py          # SQLAlchemy engine, session, User model
│   ├── requirements.txt     # Python dependencies
│   └── sproutsync.db        # SQLite database (auto-created on first run)
│
├── frontend/
│   ├── index.html
│   ├── package.json
│   ├── vite.config.js
│   ├── tailwind.config.js
│   └── src/
│       ├── main.jsx
│       ├── App.jsx          # Global state, Navbar, view routing
│       ├── index.css        # Tailwind directives + growth animations
│       └── components/
│           ├── Home.jsx     # Landing page
│           ├── Auth.jsx     # Login / signup card
│           └── Dashboard.jsx# AI chat + animated growth visual
│
└── README.md
```

## Setup & Installation

### 1. Backend (FastAPI)

```bash
# From the project root
cd backend

# Create and activate a virtual environment
python3 -m venv venv
source venv/bin/activate        # Windows: venv\Scripts\activate

# Install dependencies
pip install -r requirements.txt

# Launch the server on port 8000
uvicorn main:app --reload --port 8000
```

That's it — no separate migration step is needed. On startup, `main.py` calls `Base.metadata.create_all(bind=engine)`, which creates `sproutsync.db` and the `users` table automatically if they don't already exist.

The API is now live at `http://localhost:8000`, with interactive docs at `http://localhost:8000/docs`.

> **Production note:** set a strong `SPROUTSYNC_SECRET_KEY` environment variable before deploying — the code falls back to a development-only default otherwise.
>
> ```bash
> export SPROUTSYNC_SECRET_KEY="replace-with-a-long-random-value"
> ```

### 2. Frontend (React + Vite)

```bash
# From the project root, in a new terminal
cd frontend

# Install dependencies
npm install

# Start the development server
npm run dev
```

The app runs at `http://localhost:5173` and talks to the backend at `http://localhost:8000`. Keep both servers running simultaneously during development.

## API Endpoints

| Method | Endpoint         | Description                                                              | Auth Required |
|--------|------------------|---------------------------------------------------------------------------|:---:|
| GET    | `/`              | Health check                                                              | No |
| POST   | `/api/register`  | Create a new user (`name`, `email`, `password`); returns user info + JWT | No |
| POST   | `/api/login`     | Authenticate a user (`email`, `password`); returns user info + JWT       | No |
| POST   | `/api/chat`      | Submit a plant `query` (and optional `image` file); returns a structured guide (`soil`, `planting`, `watering`, `sunlight`, `fertilizers`) | No |

### Sample request — register

```bash
curl -X POST http://localhost:8000/api/register \
  -H "Content-Type: application/json" \
  -d '{"name": "Asha", "email": "asha@example.com", "password": "sproutsync123"}'
```

### Sample request — chat

```bash
curl -X POST http://localhost:8000/api/chat \
  -F "query=tomato"
```

---

SproutSync &middot; Rooted in Community, Grown with AI. 🌿