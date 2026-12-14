from app import create_app
from app.extensions import cache


def test_health_reports_configured_provider_names(monkeypatch):
    monkeypatch.setenv("LLM_PROVIDERS", "gemini,groq")
    monkeypatch.setenv("OPENROUTER_API_KEY", "or-test-key")
    app = create_app()
    client = app.test_client()

    resp = client.get("/health")
    assert resp.status_code == 200
    data = resp.get_json()
    assert data["status"] == "healthy"
    assert data["nlp_loaded"] is True
    assert data["llm_providers"] == ["gemini", "groq"]
    assert data["openrouter_configured"] is True


def test_cache_clear_requires_post_and_valid_admin_token(monkeypatch):
    monkeypatch.setenv("CACHE_ADMIN_TOKEN", "super-secret-admin-token")
    app = create_app()
    client = app.test_client()

    # GET is disallowed
    assert client.get("/api/cache/clear").status_code == 405

    # Missing or wrong token returns 403
    assert client.post("/api/cache/clear").status_code == 403
    assert client.post("/api/cache/clear", headers={"X-Admin-Token": "wrong"}).status_code == 403

    # Seed cache and verify clearing removes cached entry without breaking app.extensions["cache"]
    with app.app_context():
        cache.set("llm_proj_test_key", {"projects": [{"ProjectTitle": "Demo"}]})
        assert cache.get("llm_proj_test_key") is not None

    ok_resp = client.post(
        "/api/cache/clear",
        headers={"X-Admin-Token": "super-secret-admin-token"},
    )
    assert ok_resp.status_code == 200
    assert ok_resp.get_json()["status"] == "success"

    with app.app_context():
        assert cache.get("llm_proj_test_key") is None
        assert len(app.extensions["cache"]) >= 1
        cache.set("llm_proj_after", {"ok": True})
        assert cache.get("llm_proj_after") == {"ok": True}


def test_cache_clear_disabled_when_admin_token_unset(monkeypatch):
    monkeypatch.delenv("CACHE_ADMIN_TOKEN", raising=False)
    app = create_app()
    client = app.test_client()
    assert client.post("/api/cache/clear").status_code == 403


def test_analyze_respects_llm_providers_and_ai_used_flag(monkeypatch):
    monkeypatch.setenv("LLM_PROVIDERS", "gemini")
    app = create_app()

    captured = {}

    class StubChain:
        provider_names = ["gemini"]

        def execute(self, prompt, **kwargs):
            captured["kwargs"] = kwargs
            return {"provider": "template", "data": {}}

    app.extensions["llm_chain"] = StubChain()
    client = app.test_client()

    resp = client.post(
        "/analyze",
        data={
            "resume_text": "Python FastAPI Git Linux developer with 3 years of backend experience.",
            "job_desc": "Senior Backend Engineer with Python, FastAPI, Docker, Kubernetes, and Redis.",
        },
    )
    assert resp.status_code == 200
    body = resp.get_json()
    assert "providers" not in captured["kwargs"]
    assert body["ProviderUsed"] == "offline_library"
    assert body["AIUsed"] is False
