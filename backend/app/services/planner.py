"""Weekly visit planner: who to see, in what order, grouped by city so a rep isn't zig-zagging across town."""
from datetime import date, timedelta

from sqlalchemy import select
from sqlalchemy.orm import Session

from app.models import HCP, FollowUp, Interaction, Role, Sentiment, Tier, User

CADENCE = {Tier.A: 7, Tier.B: 14, Tier.C: 28}      # target days between contacts
WEIGHT = {Tier.A: 3.0, Tier.B: 2.0, Tier.C: 1.0}


def week_start(d: date) -> date:
    """The Monday to plan from: this week's Monday on Mon-Fri, next Monday on the weekend."""
    monday = d - timedelta(days=d.weekday())
    return monday if d.weekday() < 5 else monday + timedelta(days=7)


def score_hcp(db: Session, hcp: HCP, today: date, week_end: date) -> dict | None:
    last = db.scalars(select(Interaction).where(Interaction.hcp_id == hcp.id).order_by(Interaction.occurred_on.desc()).limit(1)).first()
    since = (today - last.occurred_on).days if last else None
    if since is not None and since < 3:
        return None                                              # just seen: leave them alone
    urgency = 2.0 if since is None else min(since / CADENCE[hcp.tier], 3.0)   # never contacted counts as twice overdue
    reasons: list[str] = []
    score = WEIGHT[hcp.tier] * urgency
    if since is None:
        reasons.append("never contacted")
    elif urgency >= 1:
        reasons.append(f"{since} days since last contact (target every {CADENCE[hcp.tier]})")
    if last and last.sentiment == Sentiment.negative:
        score += 1.0
        reasons.append("last interaction was negative: address their concerns")
    due = db.scalars(select(FollowUp).where(FollowUp.hcp_id == hcp.id, FollowUp.done.is_(False), FollowUp.due_on <= week_end)).first()
    if due:
        score += 1.5
        reasons.append(f"follow-up due: {due.title}")
    if urgency < 0.8 and not due and not (last and last.sentiment == Sentiment.negative):
        return None                                              # on cadence and nothing pending: not this week
    return {"hcp_id": hcp.id, "name": hcp.name, "hospital": hcp.hospital, "city": hcp.city, "tier": hcp.tier.value,
            "specialty": hcp.specialty, "score": round(score, 2), "reasons": reasons}


def plan_week(db: Session, user: User, start: date | None = None, per_day: int = 4, rep_id: int | None = None, today: date | None = None) -> dict:
    today = today or date.today()
    monday = start or week_start(today)
    scope = user.id if user.role == Role.rep else rep_id
    stmt = select(HCP)
    if scope:
        stmt = stmt.where(HCP.assigned_rep_id == scope)
    week_end = monday + timedelta(days=4)
    candidates = [c for h in db.scalars(stmt) if (c := score_hcp(db, h, today, week_end))]
    candidates.sort(key=lambda c: -c["score"])
    chosen = candidates[: per_day * 5]
    # Cluster by city: cities with the most important doctors go first, and a city's doctors stay together.
    by_city: dict[str, list[dict]] = {}
    for c in chosen:
        by_city.setdefault(c["city"], []).append(c)
    ordered = [v for city in sorted(by_city, key=lambda k: -max(x["score"] for x in by_city[k])) for v in sorted(by_city[city], key=lambda x: -x["score"])]
    days = [{"date": (monday + timedelta(days=i)).isoformat(), "visits": []} for i in range(5)]
    for i, c in enumerate(ordered):
        days[i // per_day]["visits"].append(c)
    return {"week_start": monday.isoformat(), "per_day": per_day, "days": days, "considered": len(candidates), "planned": len(chosen),
            "left_out": [{"hcp_id": c["hcp_id"], "name": c["name"], "score": c["score"]} for c in candidates[per_day * 5:][:10]]}
