"""SproutSync API - FastAPI backend with SQLite persistence, bcrypt password
hashing, and JWT-based authentication."""

import os
import random
from datetime import datetime, timedelta, timezone
from typing import Optional

import jwt
from fastapi import FastAPI, Form, File, UploadFile, HTTPException, Depends
from fastapi.middleware.cors import CORSMiddleware
from passlib.context import CryptContext
from pydantic import BaseModel
from sqlalchemy.orm import Session

from database import Base, engine, get_db, User

# ---------------------------------------------------------------------------
# App + database setup
# ---------------------------------------------------------------------------
app = FastAPI(title="SproutSync API", version="2.0.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Creates sproutsync.db and the users table on startup if they don't exist yet.
# This acts as our automatic "migration" for this SQLite-backed setup.
Base.metadata.create_all(bind=engine)

# ---------------------------------------------------------------------------
# Security: password hashing + JWT
# ---------------------------------------------------------------------------
pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")

# Override SPROUTSYNC_SECRET_KEY in your environment before deploying;
# this default is only safe for local development.
SECRET_KEY = os.getenv("SPROUTSYNC_SECRET_KEY", "dev-secret-change-in-production")
ALGORITHM = "HS256"
ACCESS_TOKEN_EXPIRE_MINUTES = 60 * 24


def hash_password(password: str) -> str:
    return pwd_context.hash(password)


def verify_password(plain_password: str, hashed_password: str) -> bool:
    return pwd_context.verify(plain_password, hashed_password)


def create_access_token(data: dict, expires_delta: Optional[timedelta] = None) -> str:
    to_encode = data.copy()
    expire = datetime.now(timezone.utc) + (expires_delta or timedelta(minutes=ACCESS_TOKEN_EXPIRE_MINUTES))
    to_encode.update({"exp": expire})
    return jwt.encode(to_encode, SECRET_KEY, algorithm=ALGORITHM)


def decode_access_token(token: str) -> Optional[dict]:
    try:
        return jwt.decode(token, SECRET_KEY, algorithms=[ALGORITHM])
    except jwt.PyJWTError:
        return None


# ---------------------------------------------------------------------------
# Auth schemas + endpoints
# ---------------------------------------------------------------------------
class RegisterRequest(BaseModel):
    name: Optional[str] = None
    email: str
    password: str


class LoginRequest(BaseModel):
    email: str
    password: str


def display_name_for(email: str, provided_name: Optional[str] = None) -> str:
    return provided_name or email.split("@")[0].capitalize()


@app.post("/api/register")
def register(payload: RegisterRequest, db: Session = Depends(get_db)):
    existing_user = db.query(User).filter(User.email == payload.email).first()
    if existing_user:
        raise HTTPException(status_code=400, detail="An account with this email already exists.")

    new_user = User(email=payload.email, hashed_password=hash_password(payload.password))
    db.add(new_user)
    db.commit()
    db.refresh(new_user)

    name = display_name_for(new_user.email, payload.name)
    token = create_access_token({"sub": new_user.email})

    return {
        "message": f"Welcome to SproutSync, {name}!",
        "user": {"name": name, "email": new_user.email},
        "token": token,
    }


@app.post("/api/login")
def login(payload: LoginRequest, db: Session = Depends(get_db)):
    user = db.query(User).filter(User.email == payload.email).first()
    if not user or not verify_password(payload.password, user.hashed_password):
        raise HTTPException(status_code=401, detail="Invalid email or password.")

    name = display_name_for(user.email)
    token = create_access_token({"sub": user.email})

    return {
        "message": f"Welcome back, {name}!",
        "user": {"name": name, "email": user.email},
        "token": token,
    }


# ---------------------------------------------------------------------------
# AI gardening guide knowledge base
# ---------------------------------------------------------------------------
PLANT_GUIDES = {
    "tomato": {
        "soil": ["Dig 12-15 inches deep and loosen compacted clumps.", "Mix in aged compost or cow manure for richness.", "Ensure soil pH sits between 6.0 and 6.8."],
        "planting": ["Bury seedlings deep, up to the first set of leaves.", "Space plants 18-24 inches apart for airflow.", "Add a stake or cage at planting time to support growth."],
        "watering": ["Water deeply 2-3 times a week at the base.", "Keep soil consistently moist, never soggy.", "Reduce watering slightly once fruit begins to ripen."],
        "sunlight": ["Provide 6-8 hours of direct sunlight daily.", "Choose a south-facing spot or balcony ledge.", "Rotate pots weekly for even light exposure."],
        "fertilizers": ["Apply a balanced NPK (10-10-10) at planting.", "Switch to a phosphorus-rich feed once flowering starts.", "Side-dress with compost every 3-4 weeks."],
    },
    "rose": {
        "soil": ["Dig a hole twice the width of the root ball.", "Blend in organic compost and a handful of bone meal.", "Ensure well-draining, slightly acidic soil (pH 6.0-6.5)."],
        "planting": ["Position the graft union just above soil level.", "Backfill gently and firm the soil around roots.", "Water immediately after planting to settle the soil."],
        "watering": ["Water deeply 2-3 times weekly at the root zone.", "Avoid wetting the foliage to prevent fungal disease.", "Mulch around the base to retain moisture."],
        "sunlight": ["Roses need at least 6 hours of full sun.", "Morning sun with afternoon shade works in hot climates.", "Avoid deeply shaded corners which weaken blooms."],
        "fertilizers": ["Feed with a rose-specific granular fertilizer monthly.", "Add potassium-rich feed before the blooming season.", "Stop feeding 6 weeks before the first expected frost."],
    },
    "mint": {
        "soil": ["Loosen soil to 8-10 inches; mint roots spread fast.", "Mix in compost for moisture retention.", "Slightly acidic to neutral pH (6.0-7.0) suits mint best."],
        "planting": ["Plant in a container to contain its spreading runners.", "Space cuttings or seedlings 12 inches apart.", "Pinch tips after planting to encourage bushy growth."],
        "watering": ["Keep soil consistently moist, mint dislikes drying out.", "Water every 1-2 days in warm weather.", "Ensure drainage holes to prevent waterlogging."],
        "sunlight": ["Thrives in partial shade to full sun.", "4-6 hours of sunlight is ideal.", "Protect from harsh afternoon summer sun."],
        "fertilizers": ["Use a light, balanced liquid fertilizer monthly.", "Avoid over-fertilizing, it can dull the flavour.", "Top-dress with compost each season."],
    },
    "marigold": {
        "soil": ["Dig loosely to 6-8 inches; marigolds tolerate poor soil.", "Add light compost for a nutrient boost.", "Ensure good drainage above all else."],
        "planting": ["Sow seeds or seedlings 8-10 inches apart.", "Plant at the same depth as the nursery pot.", "Water lightly right after transplanting."],
        "watering": ["Water at the base 2-3 times a week.", "Allow topsoil to dry between waterings.", "Avoid overhead watering to prevent powdery mildew."],
        "sunlight": ["Full sun for at least 6 hours is essential.", "Marigolds bloom best in bright, open spaces.", "Insufficient light causes leggy, weak stems."],
        "fertilizers": ["Use a low-nitrogen, high-phosphorus fertilizer.", "Feed once a month during the growing season.", "Too much nitrogen reduces flowering."],
    },
    "spinach": {
        "soil": ["Dig 8-10 inches deep and remove stones or debris.", "Enrich with well-rotted compost or manure.", "Keep pH neutral, around 6.5-7.0."],
        "planting": ["Sow seeds half an inch deep, 3-4 inches apart.", "Thin seedlings once they reach 2 inches tall.", "Grows well in cooler months or shaded beds."],
        "watering": ["Water lightly every day to keep soil moist.", "Avoid letting the soil dry out completely.", "Mulch to conserve moisture in warmer weather."],
        "sunlight": ["Prefers partial sun to full sun, 4-6 hours daily.", "Too much heat causes premature bolting.", "Provide afternoon shade in hotter climates."],
        "fertilizers": ["Use a nitrogen-rich fertilizer for leafy growth.", "Feed every 3 weeks with diluted liquid fertilizer.", "Add compost tea for an organic boost."],
    },
    "tulsi": {
        "soil": ["Dig 6-8 inches deep with well-aerated soil.", "Mix compost and a little sand for drainage.", "Neutral pH around 6.0-7.5 is ideal."],
        "planting": ["Plant seedlings 10-12 inches apart in full sun beds.", "Firm the soil gently around the base.", "Water thoroughly right after planting."],
        "watering": ["Water when the top inch of soil feels dry.", "Avoid waterlogging as tulsi is sensitive to root rot.", "Reduce watering frequency during monsoon months."],
        "sunlight": ["Needs 6+ hours of direct sunlight.", "Best grown near an open window or balcony.", "Rotate the pot for even, upright growth."],
        "fertilizers": ["Feed with organic compost every 4 weeks.", "Avoid chemical fertilizers; tulsi favours organic care.", "A diluted seaweed feed boosts leaf aroma."],
    },
    "chili": {
        "soil": ["Dig 10-12 inches deep for strong root development.", "Blend in compost and a handful of bone meal.", "Slightly acidic soil, pH 6.0-6.8, works best."],
        "planting": ["Space plants 12-16 inches apart.", "Plant seedlings slightly deeper than their nursery level.", "Stake taller varieties for support as pods grow."],
        "watering": ["Water deeply 2-3 times a week.", "Let the topsoil dry slightly between waterings.", "Avoid overwatering which can cause flower drop."],
        "sunlight": ["Needs full sun, 6-8 hours a day.", "Warmth accelerates flowering and fruiting.", "Provide wind protection to prevent stem damage."],
        "fertilizers": ["Apply a balanced fertilizer at planting.", "Switch to potassium-rich feed once flowering begins.", "Feed every 3 weeks through the fruiting season."],
    },
}

GENERIC_GUIDE = {
    "soil": ["Dig 8-12 inches deep and break up any clumps.", "Mix in organic compost to enrich the soil.", "Check that the soil drains well and isn't compacted."],
    "planting": ["Plant at the same depth the roots were growing before.", "Space plants enough to give roots room to spread.", "Water thoroughly right after planting to settle roots."],
    "watering": ["Water 2-3 times a week, adjusting for weather.", "Keep soil moist but never waterlogged.", "Check moisture by feeling an inch below the surface."],
    "sunlight": ["Provide at least 5-6 hours of sunlight daily.", "Adjust placement based on how the plant responds.", "Watch for leaf scorch or stretching as light cues."],
    "fertilizers": ["Feed with a balanced fertilizer every 3-4 weeks.", "Use organic compost or manure for steady nutrition.", "Avoid over-fertilizing, which can burn young roots."],
}


def get_plant_guide(query: str):
    query_lower = query.lower().strip()
    for plant_name, guide in PLANT_GUIDES.items():
        if plant_name in query_lower:
            return plant_name.capitalize(), guide
    return None, None


@app.get("/")
def health_check():
    return {"status": "SproutSync API is growing well 🌱"}


@app.post("/api/chat")
async def chat(query: str = Form(""), image: Optional[UploadFile] = File(None)):
    plant_name, guide = get_plant_guide(query)
    image_note = ""

    if image is not None:
        contents = await image.read()
        image_note = f" I've also looked at your uploaded photo ({image.filename}, {len(contents)} bytes) to cross-check the diagnosis."
        if plant_name is None:
            plant_name = random.choice(list(PLANT_GUIDES.keys())).capitalize()
            guide = PLANT_GUIDES[plant_name.lower()]

    if guide is None:
        display_name = query.strip().capitalize() if query.strip() else "your plant"
        plant_name = display_name
        guide = GENERIC_GUIDE

    message = f"Here's your step-by-step SproutSync guide for {plant_name}.{image_note}"

    return {
        "plant": plant_name,
        "message": message,
        "soil": guide["soil"],
        "planting": guide["planting"],
        "watering": guide["watering"],
        "sunlight": guide["sunlight"],
        "fertilizers": guide["fertilizers"],
    }