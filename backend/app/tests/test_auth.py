"""Auth API and security unit tests."""

from __future__ import annotations

import uuid
from collections.abc import Generator

import pytest
from fastapi.testclient import TestClient
from sqlalchemy import create_engine, event
from sqlalchemy.orm import Session, sessionmaker
from sqlalchemy.pool import StaticPool

import app.models  # noqa: F401 — register mappers
from app.db.database import Base, get_db
from app.db.seed_rbac import seed_rbac
from app.exceptions.base import ValidationException
from app.main import create_app
from app.models.auth.permission import Permission
from app.models.auth.role import Role, role_permissions
from app.models.auth.user import User
from app.models.system.refresh_token import RefreshToken
from app.security.jwt import create_access_token, create_refresh_token, decode_token
from app.security.password import hash_password, validate_password_strength, verify_password

STRONG_PASSWORD = "Secure1!"

AUTH_TABLES = [
    Permission.__table__,
    Role.__table__,
    role_permissions,
    User.__table__,
    RefreshToken.__table__,
]


@pytest.fixture()
def db_session() -> Generator[Session]:
    engine = create_engine(
        "sqlite:///:memory:",
        connect_args={"check_same_thread": False},
        poolclass=StaticPool,
        future=True,
    )

    @event.listens_for(engine, "connect")
    def _fk_on(dbapi_connection, _connection_record) -> None:  # noqa: ANN001
        cursor = dbapi_connection.cursor()
        cursor.execute("PRAGMA foreign_keys=ON")
        cursor.close()

    Base.metadata.create_all(bind=engine, tables=AUTH_TABLES)
    TestingSession = sessionmaker(bind=engine, autocommit=False, autoflush=False, future=True)
    session = TestingSession()
    seed_rbac(session)
    try:
        yield session
    finally:
        session.close()
        Base.metadata.drop_all(bind=engine, tables=AUTH_TABLES)
        engine.dispose()


@pytest.fixture()
def client(db_session: Session) -> Generator[TestClient]:
    app = create_app()

    def _override_db() -> Generator[Session]:
        try:
            yield db_session
        finally:
            pass

    app.dependency_overrides[get_db] = _override_db
    with TestClient(app) as test_client:
        yield test_client
    app.dependency_overrides.clear()


def _auth_payload(body: dict) -> dict:
    assert body["success"] is True
    return body["data"]


def test_password_policy_rejects_weak() -> None:
    with pytest.raises(ValidationException):
        validate_password_strength("weak")


def test_password_hash_and_verify() -> None:
    hashed = hash_password(STRONG_PASSWORD)
    assert hashed != STRONG_PASSWORD
    assert verify_password(STRONG_PASSWORD, hashed) is True
    assert verify_password("Wrong1!", hashed) is False


def test_jwt_access_and_refresh_types() -> None:
    user_id = str(uuid.uuid4())
    access = create_access_token(user_id)
    payload = decode_token(access, expected_type="access")
    assert payload["sub"] == user_id
    assert payload["type"] == "access"

    refresh, jti, _expires = create_refresh_token(user_id)
    refresh_payload = decode_token(refresh, expected_type="refresh")
    assert refresh_payload["jti"] == jti


def test_register_login_me_flow(client: TestClient) -> None:
    email = f"user_{uuid.uuid4().hex[:8]}@example.com"
    register = client.post(
        "/api/v1/auth/register",
        json={
            "name": "Ada Lovelace",
            "email": email,
            "password": STRONG_PASSWORD,
            "phone": "+911234567890",
        },
    )
    assert register.status_code == 201, register.text
    body = register.json()
    data = _auth_payload(body)
    assert data["tokens"]["token_type"] == "bearer"
    assert data["tokens"]["access_token"]
    assert data["tokens"]["refresh_token"]
    assert data["user"]["email"] == email
    assert "customer" in data["user"]["roles"]
    assert "products.read" in data["user"]["permissions"]

    login = client.post(
        "/api/v1/auth/login",
        json={"email": email, "password": STRONG_PASSWORD},
    )
    assert login.status_code == 200, login.text
    tokens = _auth_payload(login.json())["tokens"]

    me = client.get(
        "/api/v1/auth/me",
        headers={"Authorization": f"Bearer {tokens['access_token']}"},
    )
    assert me.status_code == 200, me.text
    me_body = me.json()
    assert me_body["success"] is True
    assert me_body["data"]["email"] == email


def test_refresh_rotates_token(client: TestClient) -> None:
    email = f"refresh_{uuid.uuid4().hex[:8]}@example.com"
    registered = _auth_payload(
        client.post(
            "/api/v1/auth/register",
            json={"name": "Refresh User", "email": email, "password": STRONG_PASSWORD},
        ).json()
    )
    old_refresh = registered["tokens"]["refresh_token"]

    refreshed = client.post(
        "/api/v1/auth/refresh",
        json={"refresh_token": old_refresh},
    )
    assert refreshed.status_code == 200, refreshed.text
    new_refresh = _auth_payload(refreshed.json())["tokens"]["refresh_token"]
    assert new_refresh != old_refresh

    reused = client.post(
        "/api/v1/auth/refresh",
        json={"refresh_token": old_refresh},
    )
    assert reused.status_code == 401


def test_logout_and_logout_all(client: TestClient) -> None:
    email = f"logout_{uuid.uuid4().hex[:8]}@example.com"
    registered = _auth_payload(
        client.post(
            "/api/v1/auth/register",
            json={"name": "Logout User", "email": email, "password": STRONG_PASSWORD},
        ).json()
    )

    logout = client.post(
        "/api/v1/auth/logout",
        json={"refresh_token": registered["tokens"]["refresh_token"]},
    )
    assert logout.status_code == 200

    # New login for logout-all
    login = _auth_payload(
        client.post(
            "/api/v1/auth/login",
            json={"email": email, "password": STRONG_PASSWORD},
        ).json()
    )
    logout_all = client.post(
        "/api/v1/auth/logout-all",
        headers={"Authorization": f"Bearer {login['tokens']['access_token']}"},
    )
    assert logout_all.status_code == 200

    reused = client.post(
        "/api/v1/auth/refresh",
        json={"refresh_token": login["tokens"]["refresh_token"]},
    )
    assert reused.status_code == 401


def test_change_password(client: TestClient) -> None:
    email = f"change_{uuid.uuid4().hex[:8]}@example.com"
    registered = _auth_payload(
        client.post(
            "/api/v1/auth/register",
            json={"name": "Change User", "email": email, "password": STRONG_PASSWORD},
        ).json()
    )
    new_password = "Changed2@"

    changed = client.post(
        "/api/v1/auth/change-password",
        headers={"Authorization": f"Bearer {registered['tokens']['access_token']}"},
        json={"current_password": STRONG_PASSWORD, "new_password": new_password},
    )
    assert changed.status_code == 200, changed.text

    old_login = client.post(
        "/api/v1/auth/login",
        json={"email": email, "password": STRONG_PASSWORD},
    )
    assert old_login.status_code == 401

    new_login = client.post(
        "/api/v1/auth/login",
        json={"email": email, "password": new_password},
    )
    assert new_login.status_code == 200


def test_forgot_and_reset_password(client: TestClient) -> None:
    email = f"reset_{uuid.uuid4().hex[:8]}@example.com"
    client.post(
        "/api/v1/auth/register",
        json={"name": "Reset User", "email": email, "password": STRONG_PASSWORD},
    )
    forgot = client.post("/api/v1/auth/forgot-password", json={"email": email})
    assert forgot.status_code == 200
    forgot_data = forgot.json()["data"]
    reset_token = forgot_data["reset_token"]
    assert reset_token

    new_password = "ResetPass3#"
    reset = client.post(
        "/api/v1/auth/reset-password",
        json={"token": reset_token, "password": new_password},
    )
    assert reset.status_code == 200, reset.text

    login = client.post(
        "/api/v1/auth/login",
        json={"email": email, "password": new_password},
    )
    assert login.status_code == 200


def test_duplicate_email_rejected(client: TestClient) -> None:
    email = f"dup_{uuid.uuid4().hex[:8]}@example.com"
    payload = {"name": "Dup User", "email": email, "password": STRONG_PASSWORD}
    assert client.post("/api/v1/auth/register", json=payload).status_code == 201
    assert client.post("/api/v1/auth/register", json=payload).status_code == 409


def test_me_requires_auth(client: TestClient) -> None:
    assert client.get("/api/v1/auth/me").status_code == 401
