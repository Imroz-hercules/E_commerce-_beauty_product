"""Base service — business logic layer (no DB queries directly)."""

from sqlalchemy.orm import Session


class BaseService:
    """
    Base class for domain services.

    Services orchestrate repositories and enforce business rules.
    No HTTP / FastAPI imports belong here.
    """

    def __init__(self, db: Session) -> None:
        self.db = db
