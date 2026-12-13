import asyncio
import logging
import os
import threading
from contextlib import asynccontextmanager
from pathlib import Path

from fastapi import FastAPI, Request
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles

from app.config import settings
from app.database import Base, SessionLocal, engine, migrate_schema
from app.routers import (
    agent,
    budget,
    chat,
    complaints,
    gemma,
    health_watch,
    integrations,
    metabolism,
    risk_zones,
    traffic,
    traffic_management,
    traffic_mood,
    trust_score,
    water,
)
from app.seed.data import seed_database
from app.services.gemma import explain_live_camera, explain_live_cameras_batch
from app.services.live_camera import live_camera_background_loop

_IS_VERCEL = bool(os.environ.get("VERCEL"))
STATIC_DIR = Path("/tmp/static") if _IS_VERCEL else Path(__file__).parent / "static"
STATIC_DIR.mkdir(parents=True, exist_ok=True)

logger = logging.getLogger("belagavi_citypulse")
_db_init_lock = threading.Lock()
_db_initialized = False


def _ensure_db_initialized() -> None:
    """Create tables, run lightweight migrations, and seed demo data once."""
    global _db_initialized
    if _db_initialized:
        return
    with _db_init_lock:
        if _db_initialized:
            return
        Base.metadata.create_all(bind=engine)
        migrate_schema()
        db = SessionLocal()
        try:
            seed_database(db)
        finally:
            db.close()
        STATIC_DIR.mkdir(parents=True, exist_ok=True)
        _db_initialized = True


def _mask_secret(value: str) -> str:
    if not value:
        return "EMPTY"
    return f"SET ({value[:8]}...)"


@asynccontextmanager
async def lifespan(app: FastAPI):
    logger.info(
        "Gemma config at startup — GOOGLE_API_KEY=%s GEMMA_API_KEY=%s GEMMA_API_BASE_URL=%s",
        _mask_secret(settings.google_api_key),
        _mask_secret(settings.gemma_api_key),
        settings.gemma_api_base_url or "EMPTY",
    )
    _ensure_db_initialized()

    camera_task = None
    if not _IS_VERCEL:
        camera_task = asyncio.create_task(
            live_camera_background_loop(explain_live_camera, explain_live_cameras_batch)
        )

    try:
        yield
    finally:
        if camera_task is not None:
            camera_task.cancel()
            try:
                await camera_task
            except asyncio.CancelledError:
                pass


app = FastAPI(
    title="Belagavi CityPulse",
    description="Unified intelligence platform for sustainable cities",
    version="1.0.0",
    lifespan=lifespan,
)


@app.middleware("http")
async def ensure_db_middleware(request: Request, call_next):
    _ensure_db_initialized()
    return await call_next(request)


origins = [o.strip() for o in settings.cors_origins.split(",") if o.strip()]

app.add_middleware(
    CORSMiddleware,
    allow_origins=origins,
    allow_origin_regex=r"https://.*\.vercel\.app",
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


# Core modules
app.include_router(water.router)
app.include_router(complaints.router)
app.include_router(trust_score.router)
app.include_router(risk_zones.router)

# Traffic modules
app.include_router(traffic.router)
app.include_router(traffic_management.router)
app.include_router(traffic_mood.router)

# AI / Intelligence modules
app.include_router(gemma.router)
app.include_router(chat.router)

# Other modules
app.include_router(metabolism.router)
app.include_router(health_watch.router)
app.include_router(budget.router)
app.include_router(agent.router)
app.include_router(integrations.router)


app.mount(
    "/static",
    StaticFiles(directory=STATIC_DIR),
    name="static",
)


@app.get("/api/health")
def health():
    return {
        "status": "ok",
        "platform": "Belagavi CityPulse",
        "gemma_model": settings.gemma_model_id,
        "ai_mode": "live" if (settings.google_api_key or settings.gemma_api_key) else "fallback",
    }
