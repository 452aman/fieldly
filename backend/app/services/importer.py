"""Bulk doctor import from CSV: every row is validated and reported, nothing is half-applied."""
import csv
import io

from sqlalchemy import select
from sqlalchemy.orm import Session

from app.core.config import get_settings
from app.models import HCP, Role, Tier, User

REQUIRED = ["name", "specialty", "hospital", "city"]
TEMPLATE = "name,specialty,hospital,city,tier,assigned_rep_email\nDr. Example Name,Cardiology,Sunrise Hospital,Bengaluru,B,rep1@crm.dev\n"


class ImportError_(ValueError):
    pass


def parse_csv(raw: bytes) -> list[dict]:
    s = get_settings()
    if len(raw) > s.import_max_bytes:
        raise ImportError_(f"File larger than {s.import_max_bytes // 1000} KB")
    try:
        text = raw.decode("utf-8-sig")
    except UnicodeDecodeError:
        raise ImportError_("File must be UTF-8 text")
    reader = csv.DictReader(io.StringIO(text))
    headers = [(h or "").strip().lower() for h in (reader.fieldnames or [])]
    missing = [c for c in REQUIRED if c not in headers]
    if missing:
        raise ImportError_(f"Missing column(s): {', '.join(missing)}")
    rows = [{(k or "").strip().lower(): (v or "").strip() for k, v in r.items()} for r in reader]
    if len(rows) > s.import_max_rows:
        raise ImportError_(f"Too many rows ({len(rows)}). The limit is {s.import_max_rows}")
    return rows


def import_rows(db: Session, user: User, rows: list[dict], dry_run: bool) -> dict:
    existing = {(h.name.lower(), h.hospital.lower()) for h in db.scalars(select(HCP))}
    reps = {u.email: u.id for u in db.scalars(select(User))}
    created, errors, dupes = [], [], 0
    for i, r in enumerate(rows, start=2):                       # row 1 is the header
        problems = [f"{c} is required" for c in REQUIRED if not r.get(c)]
        tier = (r.get("tier") or "C").upper()
        if tier not in ("A", "B", "C"):
            problems.append(f"tier must be A, B or C (got '{r.get('tier')}')")
        owner = user.id if user.role == Role.rep else None
        email = (r.get("assigned_rep_email") or "").lower()
        if email:
            if email not in reps:
                problems.append(f"unknown rep '{email}'")
            elif user.role == Role.rep and reps[email] != user.id:
                problems.append("reps can only import doctors assigned to themselves")
            else:
                owner = reps[email]
        if problems:
            errors.append({"row": i, "name": r.get("name", ""), "errors": problems})
            continue
        key = (r["name"].lower(), r["hospital"].lower())
        if key in existing:
            dupes += 1
            continue
        existing.add(key)
        created.append(HCP(name=r["name"], specialty=r["specialty"], hospital=r["hospital"], city=r["city"], tier=Tier(tier), assigned_rep_id=owner))
    # All-or-nothing on errors: a file with problems imports nothing, so the user fixes it once instead of cleaning up a partial load.
    applied = bool(created) and not errors and not dry_run
    if applied:
        db.add_all(created)
        db.flush()
    return {"dry_run": dry_run, "applied": applied, "would_create" if dry_run or errors else "created": len(created),
            "duplicates_skipped": dupes, "errors": errors, "total_rows": len(rows)}
