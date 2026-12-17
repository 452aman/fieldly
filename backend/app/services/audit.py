from sqlalchemy.orm import Session

from app.models import AuditLog, User
from app.observability import request_id_var


def audit(db: Session, actor: User | int | None, action: str, entity: str, entity_id: int | None = None, **detail) -> None:
    """Record an event in the same transaction as the change itself, so the trail can never disagree with the data."""
    actor_id = actor.id if isinstance(actor, User) else actor
    db.add(AuditLog(actor_id=actor_id, action=action, entity=entity, entity_id=entity_id, detail=detail, request_id=request_id_var.get()))
