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


def test_offline_fallback_not_cached_for_7_days(monkeypatch):
    monkeypatch.setenv("LLM_PROVIDERS", "groq")
    app = create_app()

    class OfflineThenLiveChain:
        provider_names = ["groq"]

        def __init__(self):
            self.mode = "offline"
            self.calls = 0

        def execute(self, prompt, **kwargs):
            self.calls += 1
            if self.mode == "offline":
                return {"provider": "template", "data": {}}
            return {
                "provider": "groq",
                "data": {
                    "ProjectIdeas": [
                        {
                            "ProjectTitle": "Live AI Service Monitor",
                            "Description": "Monitors Docker containers and Redis cache health.",
                            "KeySkills": ["Docker", "Redis", "Python"],
                        },
                        {
                            "ProjectTitle": "Event Queue Inspector",
                            "Description": "Tracks FastAPI and Kubernetes job status.",
                            "KeySkills": ["Kubernetes", "FastAPI", "Python"],
                        },
                    ]
                },
            }

    stub = OfflineThenLiveChain()
    app.extensions["llm_chain"] = stub
    client = app.test_client()

    payload = {
        "resume_text": "Python FastAPI Git developer with 3 years backend experience.",
        "job_desc": "Senior Backend Engineer with Python, FastAPI, Docker, Kubernetes, and Redis.",
    }

    r1 = client.post("/analyze", data=payload)
    assert r1.status_code == 200
    assert r1.get_json()["ProviderUsed"] == "offline_library"

    # When provider recovers, it should NOT be stuck on a 7-day cached offline fallback
    stub.mode = "live"
    r2 = client.post("/analyze", data=payload)
    assert r2.status_code == 200
    assert stub.calls == 2
    assert r2.get_json()["ProviderUsed"] == "groq"
    assert r2.get_json()["AIUsed"] is True


def test_no_jd_skills_skips_llm_and_returns_empty_projects():
    app = create_app()

    class FailIfCalledChain:
        provider_names = ["groq"]

        def __init__(self):
            self.calls = 0

        def execute(self, prompt, **kwargs):
            self.calls += 1
            raise AssertionError("LLMChain should not be called when JD has no recognized skills")

    chain = FailIfCalledChain()
    app.extensions["llm_chain"] = chain
    client = app.test_client()

    resp = client.post(
        "/analyze",
        data={
            "resume_text": "Jane Doe Python FastAPI Docker developer with PostgreSQL experience.",
            "job_desc": "abcdabcd" * 20,
        },
    )
    assert resp.status_code == 200
    body = resp.get_json()
    assert chain.calls == 0
    assert body["JD Match"] == "0"
    assert body["ProjectIdeas"] == []
    assert body["Roadmap"] == []
    assert body["ProviderUsed"] == "none"
    assert body["AIUsed"] is False


def test_all_jd_skills_matched_skips_llm_and_returns_empty_projects():
    app = create_app()

    class FailIfCalledChain:
        provider_names = ["groq"]

        def __init__(self):
            self.calls = 0

        def execute(self, prompt, **kwargs):
            self.calls += 1
            raise AssertionError("LLMChain should not be called when no missing skills exist")

    chain = FailIfCalledChain()
    app.extensions["llm_chain"] = chain
    client = app.test_client()

    resp = client.post(
        "/analyze",
        data={
            "resume_text": "Backend Engineer proficient in Python, FastAPI, Docker, and PostgreSQL.",
            "job_desc": "We need a Backend Engineer skilled in Python, FastAPI, Docker, and PostgreSQL.",
        },
    )
    assert resp.status_code == 200
    body = resp.get_json()
    assert chain.calls == 0
    assert body["MissingSkills"] == []
    assert body["ProjectIdeas"] == []
    assert body["ProviderUsed"] == "none"
    assert body["AIUsed"] is False


def test_analyze_cache_does_not_leak_between_different_matched_stacks():
    app = create_app()

    class StackAwareChain:
        provider_names = ["groq"]

        def __init__(self):
            self.calls = 0

        def execute(self, prompt, missing_skills=None, matched_skills=None, **kwargs):
            self.calls += 1
            stack = ", ".join(sorted(matched_skills or []))
            return {
                "provider": "groq",
                "data": {
                    "ProjectIdeas": [
                        {
                            "ProjectTitle": f"{stack} Cache Check A",
                            "Description": "Tracks service telemetry cleanly.",
                            "KeySkills": (missing_skills or [])[:2] + (matched_skills or [])[:1],
                        },
                        {
                            "ProjectTitle": f"{stack} Cache Check B",
                            "Description": "Automates queue workers reliably.",
                            "KeySkills": (missing_skills or [])[:2] + (matched_skills or [])[:1],
                        },
                    ]
                },
            }

    chain = StackAwareChain()
    app.extensions["llm_chain"] = chain
    client = app.test_client()

    # User A: Python + Flask missing Docker, Redis
    r1 = client.post(
        "/analyze",
        data={
            "resume_text": "Backend Engineer experienced in building scalable Python and Flask APIs for web apps.",
            "job_desc": "Senior Backend Engineer role requiring Python, Flask, Docker, and Redis experience.",
        },
    )
    assert r1.status_code == 200
    assert r1.get_json()["ProviderUsed"] == "groq"

    # User B: Java + Spring Boot also missing Docker, Redis -> must NOT get User A's cached Python projects
    r2 = client.post(
        "/analyze",
        data={
            "resume_text": "Backend Engineer experienced in building scalable Java and Spring Boot APIs for web apps.",
            "job_desc": "Senior Backend Engineer role requiring Java, Spring Boot, Docker, and Redis experience.",
        },
    )
    assert r2.status_code == 200
    b2 = r2.get_json()
    assert chain.calls == 2
    assert b2["ProviderUsed"] == "groq"
    assert "Java" in b2["ProjectIdeas"][0]["ProjectTitle"]

    # Repeat User B -> should hit cache cleanly
    r3 = client.post(
        "/analyze",
        data={
            "resume_text": "Backend Engineer experienced in building scalable Java and Spring Boot APIs for web apps.",
            "job_desc": "Senior Backend Engineer role requiring Java, Spring Boot, Docker, and Redis experience.",
        },
    )
    assert r3.status_code == 200
    assert r3.get_json()["ProviderUsed"] == "cache"
    assert chain.calls == 2
