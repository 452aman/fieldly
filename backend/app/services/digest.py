from datetime import date, timedelta

from sqlalchemy import select
from sqlalchemy.orm import Session

from app.models import FollowUp, Interaction, Sentiment, User
from app.services import analytics


def build(db: Session, user: User, today: date | None = None) -> dict:
    today = today or date.today()
    fus = db.scalars(select(FollowUp).where(FollowUp.rep_id == user.id, FollowUp.done.is_(False)).order_by(FollowUp.due_on)).all()
    item = lambda f: {"id": f.id, "title": f.title, "doctor": f.hcp.name, "due_on": f.due_on.isoformat(), "days_overdue": max(0, (today - f.due_on).days)}  # noqa: E731
    overdue = [item(f) for f in fus if f.due_on < today]
    due_today = [item(f) for f in fus if f.due_on == today]
    this_week = [item(f) for f in fus if today < f.due_on <= today + timedelta(days=7)]
    yesterday = today - timedelta(days=1)
    ys = db.scalars(select(Interaction).where(Interaction.rep_id == user.id, Interaction.occurred_on == yesterday)).all()
    risk = analytics.at_risk(db, user, limit=5)
    lines = [f"Good morning {user.name.split()[0]}. Here is your day for {today:%A %d %b}."]
    lines.append(f"- {len(overdue)} overdue follow-up(s)" + (": " + "; ".join(f"{o['title']} ({o['doctor']}, {o['days_overdue']}d)" for o in overdue[:3]) if overdue else ""))
    lines.append(f"- {len(due_today)} due today, {len(this_week)} later this week")
    lines.append(f"- Yesterday: {len(ys)} interaction(s), {sum(1 for i in ys if i.sentiment == Sentiment.positive)} positive")
    if risk:
        lines.append("- Needs attention: " + ", ".join(f"{r['name']} (Tier {r['tier']}, {r['days_since'] if r['days_since'] is not None else 'never'}{'d' if r['days_since'] is not None else ''})" for r in risk[:3]))
    return {"date": today.isoformat(), "overdue": overdue, "due_today": due_today, "this_week": this_week,
            "yesterday": {"interactions": len(ys), "positive": sum(1 for i in ys if i.sentiment == Sentiment.positive)},
            "needs_attention": risk, "text": "\n".join(lines)}
