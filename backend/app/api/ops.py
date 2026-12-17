"""Planner, bulk import, daily digest, assistant usage and the audit trail."""
from datetime import date

from fastapi import APIRouter, Depends, File, HTTPException, Query, Response, UploadFile
from pydantic import BaseModel, Field
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.api.deps import current_user
from app.core.config import get_settings
from app.db import get_db
from app.models import HCP, AuditLog, FollowUp, Role, User
from app.services import digest as digest_svc
from app.services import importer, planner, usage
from app.services.audit import audit

router = APIRouter(tags=["ops"])


# ------------------------------------------------------------------ weekly planner
@router.get("/planner/week")
def week_plan(start: date | None = None, per_day: int | None = Query(None, ge=1, le=12), rep_id: int | None = None,
              db: Session = Depends(get_db), user: User = Depends(current_user)):
    return planner.plan_week(db, user, start, per_day or get_settings().planner_capacity, rep_id)


class Visit(BaseModel):
    hcp_id: int
    date: date


class CommitIn(BaseModel):
    visits: list[Visit] = Field(min_length=1, max_length=60)


@router.post("/planner/commit", status_code=201)
def commit_plan(body: CommitIn, db: Session = Depends(get_db), user: User = Depends(current_user)):
    """Turn planned visits into dated follow-up tasks. Re-committing the same plan does not duplicate tasks."""
    made = skipped = 0
    for v in body.visits:
        if not db.get(HCP, v.hcp_id):
            raise HTTPException(404, f"Doctor {v.hcp_id} not found")
        exists = db.scalar(select(FollowUp).where(FollowUp.rep_id == user.id, FollowUp.hcp_id == v.hcp_id, FollowUp.due_on == v.date,
                                                  FollowUp.title == "Planned visit", FollowUp.done.is_(False)))
        if exists:
            skipped += 1
            continue
        db.add(FollowUp(rep_id=user.id, hcp_id=v.hcp_id, title="Planned visit", due_on=v.date))
        made += 1
    audit(db, user, "plan_commit", "followup", None, created=made, skipped=skipped)
    db.commit()
    return {"created": made, "already_planned": skipped}


# ------------------------------------------------------------------ bulk import
@router.get("/hcps/import/template.csv")
def import_template(_: User = Depends(current_user)):
    return Response(importer.TEMPLATE, media_type="text/csv", headers={"Content-Disposition": "attachment; filename=doctors-template.csv"})


@router.post("/hcps/import")
async def import_hcps(file: UploadFile = File(...), dry_run: bool = True, db: Session = Depends(get_db), user: User = Depends(current_user)):
    """Validate a CSV (dry run, the default) or apply it. A file with any error imports nothing."""
    try:
        rows = importer.parse_csv(await file.read())
    except importer.ImportError_ as e:
        raise HTTPException(422, str(e))
    result = importer.import_rows(db, user, rows, dry_run)
    if result["applied"]:
        audit(db, user, "import", "hcp", None, created=result.get("created"), duplicates=result["duplicates_skipped"])
    db.commit()
    return result


# ------------------------------------------------------------------ digest + usage
@router.get("/digest")
def digest(db: Session = Depends(get_db), user: User = Depends(current_user)):
    return digest_svc.build(db, user)


@router.get("/digest.txt")
def digest_text(db: Session = Depends(get_db), user: User = Depends(current_user)):
    return Response(digest_svc.build(db, user)["text"] + "\n", media_type="text/plain; charset=utf-8")


@router.get("/usage")
def my_usage(db: Session = Depends(get_db), user: User = Depends(current_user)):
    return usage.status(db, user)


# ------------------------------------------------------------------ audit trail
@router.get("/audit")
def audit_trail(entity: str | None = None, action: str | None = None, limit: int = Query(50, ge=1, le=200),
                db: Session = Depends(get_db), user: User = Depends(current_user)):
    """Managers see everyone's activity; reps see their own."""
    stmt = select(AuditLog).order_by(AuditLog.id.desc()).limit(limit)
    if user.role != Role.manager:
        stmt = stmt.where(AuditLog.actor_id == user.id)
    if entity:
        stmt = stmt.where(AuditLog.entity == entity)
    if action:
        stmt = stmt.where(AuditLog.action == action)
    return [{"id": a.id, "at": a.created_at.isoformat(), "actor": a.actor.name if a.actor else None, "action": a.action, "entity": a.entity,
             "entity_id": a.entity_id, "detail": a.detail, "request_id": a.request_id} for a in db.scalars(stmt)]
