import pytest

from app import create_app
from app.extensions import limiter


@pytest.fixture
def prod_app(monkeypatch):
    monkeypatch.setenv("RENDER", "true")
    monkeypatch.setenv("FRONTEND_ORIGIN", "https://resume-optimizer.vercel.app")
    app = create_app()
    app.config["TESTING"] = True
    return app


def test_json_error_handlers_404_and_405(prod_app):
    client = prod_app.test_client()

    r404 = client.get("/nonexistent-endpoint")
    assert r404.status_code == 404
    data404 = r404.get_json()
    assert data404["error"] == "Resource not found."
    assert data404["request_id"]
    assert data404["request_id"] == r404.headers.get("X-Request-ID")

    r405 = client.get("/analyze")
    assert r405.status_code == 405
    data405 = r405.get_json()
    assert data405["error"] == "Method not allowed."
    assert data405["request_id"]
    assert data405["request_id"] == r405.headers.get("X-Request-ID")


def test_permissions_policy_header_present(prod_app):
    client = prod_app.test_client()
    resp = client.get("/health")
    assert resp.status_code == 200
    assert resp.headers.get("Permissions-Policy") == "camera=(), microphone=(), geolocation=()"


def test_cors_allows_configured_origin_and_blocks_unknown(prod_app):
    client = prod_app.test_client()

    allowed = client.options(
        "/analyze",
        headers={
            "Origin": "https://resume-optimizer.vercel.app",
            "Access-Control-Request-Method": "POST",
        },
    )
    assert allowed.headers.get("Access-Control-Allow-Origin") == "https://resume-optimizer.vercel.app"

    blocked = client.options(
        "/analyze",
        headers={
            "Origin": "https://evil.example.com",
            "Access-Control-Request-Method": "POST",
        },
    )
    assert blocked.headers.get("Access-Control-Allow-Origin") is None


def test_proxyfix_per_ip_rate_limiting_and_429_json(prod_app):
    limiter.reset()
    try:
        client = prod_app.test_client()

        valid_payload = {
            "resume_text": "Python FastAPI PostgreSQL Docker Git developer with 3 years experience.",
            "job_desc": "Senior Backend Engineer with Python, FastAPI, PostgreSQL, Docker, and Redis experience.",
        }

        # Exhaust 10/min limit for IP 203.0.113.10 behind proxy
        for _ in range(10):
            r = client.post("/analyze", data=valid_payload, headers={"X-Forwarded-For": "203.0.113.10"})
            assert r.status_code == 200

        limited = client.post("/analyze", data=valid_payload, headers={"X-Forwarded-For": "203.0.113.10"})
        assert limited.status_code == 429
        body = limited.get_json()
        assert "Too many requests" in body["error"]
        assert body["request_id"]

        # A different visitor IP behind the same proxy is NOT blocked
        other_user = client.post("/analyze", data=valid_payload, headers={"X-Forwarded-For": "198.51.100.42"})
        assert other_user.status_code == 200
    finally:
        limiter.reset()


def test_health_and_root_exempt_from_rate_limit(prod_app):
    limiter.reset()
    try:
        client = prod_app.test_client()
        # Exceed default_limits (50 per hour) on /health and / from the same IP
        for _ in range(55):
            r_health = client.get("/health", headers={"X-Forwarded-For": "203.0.113.99"})
            assert r_health.status_code == 200
        r_root = client.get("/", headers={"X-Forwarded-For": "203.0.113.99"})
        assert r_root.status_code == 200
    finally:
        limiter.reset()
