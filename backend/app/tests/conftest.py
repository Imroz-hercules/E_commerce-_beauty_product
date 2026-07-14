"""Pytest configuration and shared fixtures."""

from unittest.mock import patch

import pytest
from fastapi.testclient import TestClient

from app.main import create_app


@pytest.fixture
def client() -> TestClient:
    """HTTP test client for the FastAPI app."""
    with patch("app.api.v1.system.check_database_connection", return_value=True):
        app = create_app()
        with TestClient(app) as test_client:
            yield test_client
