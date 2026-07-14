"""Reusable FastAPI dependencies for auth and database access."""

from __future__ import annotations

import uuid
from collections.abc import Callable
from typing import Annotated, Any

from fastapi import Depends, Request
from fastapi.security import HTTPAuthorizationCredentials, HTTPBearer
from sqlalchemy.orm import Session

from app.core.config import Settings, get_settings
from app.db.database import get_db
from app.exceptions.base import ForbiddenException, NotFoundException, UnauthorizedException
from app.models.auth.user import User
from app.models.customer.customer import Customer
from app.models.enums import RoleType, UserStatus
from app.repositories.user_repository import UserRepository
from app.security.jwt import decode_token
from app.security.permissions import Permission

bearer_scheme = HTTPBearer(auto_error=False)


def get_settings_dependency() -> Settings:
    """Inject application settings."""
    return get_settings()


DbSession = Annotated[Session, Depends(get_db)]
AppSettings = Annotated[Settings, Depends(get_settings_dependency)]


def _client_meta(request: Request) -> tuple[str | None, str | None]:
    user_agent = request.headers.get("user-agent")
    ip = request.client.host if request.client else None
    return user_agent, ip


def get_request_context(request: Request) -> dict[str, Any]:
    """Request metadata for auth flows (UA / IP)."""
    user_agent, ip_address = _client_meta(request)
    return {"user_agent": user_agent, "ip_address": ip_address}


RequestContext = Annotated[dict[str, Any], Depends(get_request_context)]


def get_current_user(
    db: DbSession,
    credentials: Annotated[
        HTTPAuthorizationCredentials | None, Depends(bearer_scheme)
    ] = None,
) -> User:
    """Resolve the authenticated user from a Bearer access token."""
    if credentials is None or credentials.scheme.lower() != "bearer":
        raise UnauthorizedException("Not authenticated")

    payload = decode_token(credentials.credentials, expected_type="access")
    try:
        user_id = uuid.UUID(payload["sub"])
    except (KeyError, ValueError) as exc:
        raise UnauthorizedException("Invalid token subject") from exc

    user = UserRepository(db).get_with_role(user_id)
    if user is None or user.is_deleted:
        raise UnauthorizedException("User not found")
    return user


def get_current_active_user(user: Annotated[User, Depends(get_current_user)]) -> User:
    """Require an active, non-suspended user."""
    if not user.is_active or user.status in {UserStatus.SUSPENDED, UserStatus.INACTIVE}:
        raise ForbiddenException("User account is inactive")
    return user


def get_current_admin(user: Annotated[User, Depends(get_current_active_user)]) -> User:
    """Require admin role."""
    if user.role is None or user.role.role_type != RoleType.ADMIN:
        raise ForbiddenException("Admin access required")
    return user


def get_current_customer(
    db: DbSession,
    user: Annotated[User, Depends(get_current_active_user)],
) -> Customer:
    """Resolve storefront Customer via lazy ensure_customer(user)."""
    from app.services.customer.customer_service import CustomerService

    return CustomerService(db).ensure_customer(user)


def get_current_customer_or_404(
    db: DbSession,
    user: Annotated[User, Depends(get_current_active_user)],
) -> Customer:
    """Require an existing linked Customer (no lazy create)."""
    from app.repositories.customer.customer_repository import CustomerRepository

    customer = CustomerRepository(db).get_by_user_id(user.id)
    if customer is None:
        raise NotFoundException("Customer profile not found")
    return customer


CurrentUser = Annotated[User, Depends(get_current_user)]
CurrentActiveUser = Annotated[User, Depends(get_current_active_user)]
CurrentAdmin = Annotated[User, Depends(get_current_admin)]
CurrentCustomer = Annotated[Customer, Depends(get_current_customer)]
CurrentCustomerOr404 = Annotated[Customer, Depends(get_current_customer_or_404)]


def require_permission(permission: Permission | str) -> Callable[..., User]:
    """Dependency factory that enforces a permission key."""
    permission_key = permission.value if isinstance(permission, Permission) else permission

    def _checker(user: CurrentActiveUser) -> User:
        if user.role and user.role.slug == "admin":
            return user
        keys = {p.key for p in user.role.permissions} if user.role else set()
        if permission_key not in keys:
            raise ForbiddenException(f"Missing permission: {permission_key}")
        return user

    return _checker


def require_role(*role_slugs: str) -> Callable[..., User]:
    """Dependency factory that enforces one of the given role slugs."""

    def _checker(user: CurrentActiveUser) -> User:
        slug = user.role.slug if user.role else None
        if slug not in role_slugs:
            raise ForbiddenException("Insufficient role")
        return user

    return _checker


# Backwards-compatible names from Phase 8 placeholders
require_current_user = get_current_user
require_current_admin = get_current_admin

__all__ = [
    "AppSettings",
    "CurrentActiveUser",
    "CurrentAdmin",
    "CurrentCustomer",
    "CurrentCustomerOr404",
    "CurrentUser",
    "DbSession",
    "RequestContext",
    "bearer_scheme",
    "get_current_active_user",
    "get_current_admin",
    "get_current_customer",
    "get_current_customer_or_404",
    "get_current_user",
    "get_db",
    "get_request_context",
    "get_settings_dependency",
    "require_current_admin",
    "require_current_user",
    "require_permission",
    "require_role",
]
