from contextlib import asynccontextmanager
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.core.database import Base, engine
from app.core.config import CORS_ORIGINS, CORS_ORIGIN_REGEX, ENVIRONMENT
import app.modules  # Register all models with Base.metadata
from app.modules.content.seed_stoikiolab import seed_stoikiolab_defaults
from app.core.database import AsyncSessionLocal

# Import all routers
from app.modules.auth.router import router as auth_router
from app.modules.users.router import router as users_router
from app.modules.classes.router import router as classes_router
from app.modules.content.router import router as content_router
from app.modules.assessment.router import router as assessment_router
from app.modules.journals.router import router as journals_router


@asynccontextmanager
async def lifespan(app: FastAPI):
    # Ensure database tables exist upon startup asynchronously in development
    async with engine.begin() as conn:
        await conn.run_sync(Base.metadata.create_all)
    try:
        async with AsyncSessionLocal() as session:
            await seed_stoikiolab_defaults(session)
    except Exception:
        # Avoid blocking startup if DB is temporarily unavailable during isolated tests
        pass
    yield
    await engine.dispose()


is_production = ENVIRONMENT.lower() == "production"

app = FastAPI(
    title="KimiFun API",
    version="1.0.0",
    description="API Backend untuk Laboratorium Maya & Platform Pembelajaran Kimia",
    lifespan=lifespan,
    docs_url=None if is_production else "/docs",
    redoc_url=None if is_production else "/redoc",
    openapi_url=None if is_production else "/openapi.json",
)

# CORS Configuration (Supports localhost, Tailscale Funnel *.ts.net, and Tailscale IP)
app.add_middleware(
    CORSMiddleware,
    allow_origins=CORS_ORIGINS,
    allow_origin_regex=CORS_ORIGIN_REGEX if CORS_ORIGIN_REGEX else None,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Register all routers under /api prefix
API_PREFIX = "/api"

app.include_router(auth_router, prefix=API_PREFIX)
app.include_router(users_router, prefix=API_PREFIX)
app.include_router(classes_router, prefix=API_PREFIX)
app.include_router(content_router, prefix=API_PREFIX)
app.include_router(assessment_router, prefix=API_PREFIX)
app.include_router(journals_router, prefix=API_PREFIX)


@app.get("/", tags=["Root"])
async def read_root():
    return {
        "message": "Welcome to KimiFun API",
        "status": "online",
        "docs_url": "/docs" if not is_production else None,
    }


@app.get("/api/health", tags=["Health"])
@app.get("/health", tags=["Health"])
async def health_check():
    return {
        "status": "healthy",
        "service": "KimiFun-backend",
    }
