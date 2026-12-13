import logging
from contextlib import asynccontextmanager

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.config import get_settings
from app.database import dispose_db, init_db
from app.routes.analyze import router as analyze_router

logging.basicConfig(
    level=logging.INFO,
    format="%(asctime)s [%(levelname)s] %(name)s: %(message)s",
)
logger = logging.getLogger(__name__)


@asynccontextmanager
async def lifespan(_app: FastAPI):
    settings = get_settings()
    if settings.database_url:
        try:
            await init_db()
            logger.info("Database schema verified successfully.")
        except Exception as exc:
            logger.warning("Database init skipped or failed at startup: %s", type(exc).__name__)
    else:
        logger.warning("DATABASE_URL is not set yet. Copy server/.env.example to server/.env.")
    yield
    await dispose_db()


settings = get_settings()

app = FastAPI(
    title="Resume Gap Checker API",
    description="AI Resume Analyzer & ATS Matcher with SHA-256 caching and Multi-LLM fallback.",
    version="1.0.0",
    lifespan=lifespan,
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.cors_origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(analyze_router)
