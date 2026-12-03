"""Owner login: one shared password -> short-lived signed token (HMAC-SHA256, no extra dependencies)."""

import base64
import hashlib
import hmac
import json
import time
from datetime import datetime, timezone

from fastapi import Depends, HTTPException, status
from fastapi.security import HTTPAuthorizationCredentials, HTTPBearer

from .config import Settings, get_settings

_bearer = HTTPBearer(auto_error=False)


def _b64(data: bytes) -> str:
    return base64.urlsafe_b64encode(data).rstrip(b"=").decode()


def _unb64(text: str) -> bytes:
    return base64.urlsafe_b64decode(text + "=" * (-len(text) % 4))


def _sign(body: str, key: str) -> str:
    return _b64(hmac.new(key.encode(), body.encode(), hashlib.sha256).digest())


def check_configured(settings: Settings) -> None:
    if len(settings.admin_password) < 8 or len(settings.secret_key) < 32:
        raise HTTPException(
            status.HTTP_503_SERVICE_UNAVAILABLE,
            "Dashboard login is not set up: set ADMIN_PASSWORD (8+ chars) and SECRET_KEY (32+ chars).",
        )


def password_ok(given: str, settings: Settings) -> bool:
    return hmac.compare_digest(given.encode(), settings.admin_password.encode())


def make_token(settings: Settings) -> tuple[str, datetime]:
    exp = int(time.time()) + settings.token_hours * 3600
    body = _b64(json.dumps({"sub": "owner", "exp": exp}).encode())
    return f"{body}.{_sign(body, settings.secret_key)}", datetime.fromtimestamp(exp, timezone.utc)


def require_owner(
    creds: HTTPAuthorizationCredentials | None = Depends(_bearer),
    settings: Settings = Depends(get_settings),
) -> None:
    check_configured(settings)
    denied = HTTPException(status.HTTP_401_UNAUTHORIZED, "Please log in again.", headers={"WWW-Authenticate": "Bearer"})
    if creds is None or "." not in creds.credentials:
        raise denied
    body, sig = creds.credentials.rsplit(".", 1)
    if not hmac.compare_digest(sig, _sign(body, settings.secret_key)):
        raise denied
    try:
        claims = json.loads(_unb64(body))
    except (ValueError, json.JSONDecodeError):
        raise denied from None
    if claims.get("sub") != "owner" or int(claims.get("exp", 0)) < time.time():
        raise denied
