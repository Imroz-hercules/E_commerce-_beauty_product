"""System endpoint tests."""

from fastapi.testclient import TestClient


def test_health(client: TestClient) -> None:
    response = client.get("/health")
    assert response.status_code == 200
    body = response.json()
    assert body["success"] is True
    assert "data" in body
    assert body["data"]["status"] in {"healthy", "degraded"}


def test_health_v1(client: TestClient) -> None:
    response = client.get("/api/v1/health")
    assert response.status_code == 200
    assert response.json()["success"] is True


def test_version(client: TestClient) -> None:
    response = client.get("/version")
    assert response.status_code == 200
    body = response.json()
    assert body["success"] is True
    assert body["data"]["version"]
    assert body["data"]["api_version"] == "v1"


def test_openapi_available(client: TestClient) -> None:
    response = client.get("/api/openapi.json")
    assert response.status_code == 200
    assert response.json()["info"]["title"]


def test_docs_available(client: TestClient) -> None:
    response = client.get("/api/docs")
    assert response.status_code == 200
