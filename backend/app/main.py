import logging
from contextlib import asynccontextmanager

from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from slowapi import _rate_limit_exceeded_handler
from slowapi.errors import RateLimitExceeded
from sqlalchemy import text

from app import models  # noqa: F401
from app import observability
from app.api import auth, insights, ops, records
from app.core.config import get_settings
from app.db import Base, SessionLocal, engine
from app.llm import get_llm


@asynccontextmanager
async def lifespan(_: FastAPI):
    Base.metadata.create_all(engine)  # Alembic owns production migrations; this keeps dev and tests zero-config
    yield


app = FastAPI(title="Fieldly API", version="3.0.0", lifespan=lifespan)
app.state.limiter = observability.limiter
app.add_exception_handler(RateLimitExceeded, _rate_limit_exceeded_handler)
app.add_middleware(CORSMiddleware, allow_origins=get_settings().cors_origins, allow_methods=["*"], allow_headers=["*"], expose_headers=["X-Request-ID"])
observability.install(app)
for r in (auth.router, records.router, insights.router, ops.router):
    app.include_router(r, prefix="/api/v1")


@app.get("/health")
def health():
    return {"status": "ok", "assistant": get_llm().available}


@app.get("/ready")
def ready():
    try:
        with SessionLocal() as db:
            db.execute(text("SELECT 1"))
    except Exception:
        raise HTTPException(503, "database unavailable")
    return {"status": "ready"}
