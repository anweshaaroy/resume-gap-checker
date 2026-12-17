from collections.abc import AsyncGenerator
from urllib.parse import parse_qsl, urlencode, urlsplit, urlunsplit

from sqlalchemy import text
from sqlalchemy.ext.asyncio import (
    AsyncEngine,
    AsyncSession,
    async_sessionmaker,
    create_async_engine,
)
from sqlalchemy.orm import DeclarativeBase

from app.config import get_settings


class Base(DeclarativeBase):
    pass


def _normalize_async_db_url(raw_url: str) -> tuple[str, dict]:
    """Convert a Neon/PostgreSQL URL into an asyncpg-safe URL + connect_args."""
    if not raw_url:
        return "", {}

    url = raw_url.strip()
    if url.startswith("postgres://"):
        url = "postgresql+asyncpg://" + url[len("postgres://") :]
    elif url.startswith("postgresql://") and not url.startswith("postgresql+asyncpg://"):
        url = "postgresql+asyncpg://" + url[len("postgresql://") :]

    parts = urlsplit(url)
    query_items = parse_qsl(parts.query, keep_blank_values=True)

    use_ssl = False
    filtered_query: list[tuple[str, str]] = []
    for key, val in query_items:
        lower_key = key.lower()
        if lower_key == "sslmode":
            if val.lower() not in {"disable", "allow", "prefer"}:
                use_ssl = True
            continue
        if lower_key in {"channel_binding"}:
            # asyncpg does not accept libpq's channel_binding param
            continue
        filtered_query.append((key, val))

    # Neon hosts always require TLS
    if "neon.tech" in (parts.hostname or "").lower():
        use_ssl = True

    clean_url = urlunsplit(
        (parts.scheme, parts.netloc, parts.path, urlencode(filtered_query), parts.fragment)
    )
    connect_args = {"ssl": "require"} if use_ssl else {}
    return clean_url, connect_args


_engine: AsyncEngine | None = None
_session_factory: async_sessionmaker[AsyncSession] | None = None


def get_engine() -> AsyncEngine:
    global _engine
    if _engine is None:
        settings = get_settings()
        db_url, connect_args = _normalize_async_db_url(settings.database_url)
        if not db_url:
            raise RuntimeError(
                "DATABASE_URL is not configured. Copy server/.env.example to server/.env and set DATABASE_URL."
            )
        _engine = create_async_engine(
            db_url,
            connect_args=connect_args,
            pool_pre_ping=True,
            pool_recycle=300,
            future=True,
        )
    return _engine


def get_session_factory() -> async_sessionmaker[AsyncSession]:
    global _session_factory
    if _session_factory is None:
        _session_factory = async_sessionmaker(
            bind=get_engine(),
            class_=AsyncSession,
            expire_on_commit=False,
        )
    return _session_factory


async def init_db() -> None:
    """Create tables and apply idempotent schema migrations on startup."""
    from app import models  # noqa: F401 — ensure ORM metadata is registered

    engine = get_engine()
    async with engine.begin() as conn:
        await conn.run_sync(Base.metadata.create_all)
        await conn.execute(
            text("ALTER TABLE resume_analyses ADD COLUMN IF NOT EXISTS client_id VARCHAR(64)")
        )
        await conn.execute(
            text(
                "CREATE INDEX IF NOT EXISTS idx_resume_analyses_client_created "
                "ON resume_analyses (client_id, created_at DESC)"
            )
        )
        await conn.execute(
            text(
                "ALTER TABLE resume_analyses "
                "DROP CONSTRAINT IF EXISTS resume_analyses_input_hash_key"
            )
        )
        await conn.execute(
            text(
                "CREATE UNIQUE INDEX IF NOT EXISTS uq_resume_analyses_client_hash "
                "ON resume_analyses (client_id, input_hash) "
                "WHERE client_id IS NOT NULL"
            )
        )


async def dispose_db() -> None:
    global _engine, _session_factory
    if _engine is not None:
        await _engine.dispose()
        _engine = None
        _session_factory = None


async def get_db() -> AsyncGenerator[AsyncSession, None]:
    session_factory = get_session_factory()
    async with session_factory() as session:
        yield session
