import logging
import uuid
from pathlib import Path

from flask import Flask, jsonify, request
from flask_cors import CORS
from werkzeug.middleware.proxy_fix import ProxyFix

from .config import load_config
from .extensions import cache, limiter
from .services.nlp import NLPProcessor


def _parse_allowed_origins(raw_origins: str, is_production: bool) -> list[str]:
    origins = [o.strip().rstrip("/") for o in (raw_origins or "").split(",") if o.strip()]
    if not is_production:
        for dev_origin in ("http://localhost:8008", "http://127.0.0.1:8008"):
            if dev_origin not in origins:
                origins.append(dev_origin)
    return origins


def create_app():
    project_root = Path(__file__).resolve().parent.parent
    app = Flask(
        __name__,
        template_folder=str(project_root / "templates"),
        static_folder=str(project_root / "static"),
    )

    app.config.update(load_config())
    app.json.sort_keys = False

    # Trust 1 reverse-proxy hop (Render / Nginx) so Limiter uses the real client IP
    app.wsgi_app = ProxyFix(app.wsgi_app, x_for=1, x_proto=1, x_host=1)

    # Configure structured logging
    log_level = getattr(logging, app.config.get("LOG_LEVEL", "INFO"), logging.INFO)
    logging.basicConfig(
        level=log_level,
        format="%(asctime)s [%(levelname)s] [%(name)s] %(message)s",
    )
    logger = logging.getLogger("app")
    logger.setLevel(log_level)

    if app.config.get("IS_PRODUCTION") and app.config.get("SECRET_KEY") == "dev-secret-key-change-in-prod":
        logger.warning("SECRET_KEY is using the development fallback; set a strong SECRET_KEY in production.")

    allowed_origins = _parse_allowed_origins(
        app.config.get("FRONTEND_ORIGIN", ""),
        bool(app.config.get("IS_PRODUCTION")),
    )
    CORS(
        app,
        resources={
            r"/analyze": {"origins": allowed_origins},
            r"/health": {"origins": allowed_origins},
            r"/api/*": {"origins": allowed_origins},
        },
        methods=["GET", "POST", "OPTIONS"],
        allow_headers=["Content-Type", "X-Admin-Token"],
    )

    cache.init_app(
        app,
        config={
            "CACHE_TYPE": "SimpleCache",
            "CACHE_DEFAULT_TIMEOUT": 300,
            "CACHE_THRESHOLD": 500,
        },
    )
    limiter.init_app(app)

    # Initialize NLP processor singleton
    app.extensions["nlp_processor"] = NLPProcessor()

    # Initialize Provider-Agnostic LLM Chain (Groq -> OpenRouter -> Gemini -> Offline Template)
    from .llm.chain import LLMChain
    raw_providers = [p.strip().lower() for p in app.config.get("LLM_PROVIDERS", "groq,openrouter,gemini").split(",") if p.strip()]
    app.extensions["llm_chain"] = LLMChain(providers=raw_providers)
    logger.info(f"LLMChain initialized with provider priority: {raw_providers}")

    @app.before_request
    def assign_request_id():
        if not getattr(request, "request_id", None):
            request.request_id = str(uuid.uuid4())

    def _error_response(message: str, status_code: int):
        req_id = getattr(request, "request_id", str(uuid.uuid4()))
        return jsonify({"error": message, "request_id": req_id}), status_code

    @app.errorhandler(400)
    def bad_request(error):
        return _error_response("Bad request.", 400)

    @app.errorhandler(404)
    def not_found(error):
        return _error_response("Resource not found.", 404)

    @app.errorhandler(405)
    def method_not_allowed(error):
        return _error_response("Method not allowed.", 405)

    # 413 Payload Too Large error handler
    @app.errorhandler(413)
    def file_too_large(error):
        return _error_response("File too large (max 5MB).", 413)

    @app.errorhandler(429)
    def rate_limit_exceeded(error):
        return _error_response("Too many requests. Please wait a minute and try again.", 429)

    # Global 500 error handler that never leaks raw str(e) to clients
    @app.errorhandler(500)
    def internal_server_error(error):
        req_id = getattr(request, "request_id", str(uuid.uuid4()))
        logger.error(f"[RequestID: {req_id}] Internal server error: {error}", exc_info=True)
        return jsonify({
            "error": "An unexpected server error occurred. Please try again.",
            "request_id": req_id
        }), 500

    # Add security headers and request-id tracing
    @app.after_request
    def apply_security_headers(response):
        req_id = getattr(request, "request_id", str(uuid.uuid4()))
        response.headers["X-Request-ID"] = req_id
        response.headers["X-Content-Type-Options"] = "nosniff"
        response.headers["Referrer-Policy"] = "strict-origin-when-cross-origin"
        response.headers["X-Frame-Options"] = "DENY"
        response.headers["Permissions-Policy"] = "camera=(), microphone=(), geolocation=()"
        return response

    from .routes import bp
    app.register_blueprint(bp)

    return app
