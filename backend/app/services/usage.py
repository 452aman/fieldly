"""Assistant usage: a per-user daily request limit (protects the LLM budget) and a running cost estimate."""
from datetime import date

from fastapi import HTTPException
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.core.config import get_settings
from app.models import UsageLog, User


def _row(db: Session, user: User, day: date) -> UsageLog:
    row = db.scalar(select(UsageLog).where(UsageLog.user_id == user.id, UsageLog.day == day))
    if not row:
        row = UsageLog(user_id=user.id, day=day, requests=0, est_tokens=0)
        db.add(row)
        db.flush()
    return row


def status(db: Session, user: User, today: date | None = None) -> dict:
    today = today or date.today()
    row = db.scalar(select(UsageLog).where(UsageLog.user_id == user.id, UsageLog.day == today))
    limit = get_settings().assistant_daily_limit
    used = row.requests if row else 0
    return {"day": today.isoformat(), "requests": used, "limit": limit, "remaining": max(0, limit - used), "est_tokens": row.est_tokens if row else 0}


def check_and_count(db: Session, user: User, today: date | None = None) -> None:
    """Count this request, or refuse with 429 once the daily limit is reached (counted up front so retries can't dodge it)."""
    today = today or date.today()
    row = _row(db, user, today)
    limit = get_settings().assistant_daily_limit
    if row.requests >= limit:
        raise HTTPException(429, f"Daily assistant limit reached ({limit} requests). It resets at midnight.")
    row.requests += 1
    db.commit()


def add_tokens(db: Session, user: User, tokens: int, today: date | None = None) -> None:
    _row(db, user, today or date.today()).est_tokens += max(0, tokens)
    db.commit()
