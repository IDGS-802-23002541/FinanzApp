import hashlib
import hmac
import secrets
from collections import defaultdict
from datetime import datetime, timezone
from functools import wraps
from time import time

from flask import current_app, request


def ahora_utc():
    return datetime.now(timezone.utc).replace(tzinfo=None)


def hash_token(token):
    return hashlib.sha256(token.encode("utf-8")).digest()


def generar_codigo():
    return f"{secrets.randbelow(1_000_000):06d}"


def hash_codigo(codigo):
    clave = current_app.config["SECRET_KEY"].encode("utf-8")
    return hmac.new(clave, codigo.encode("utf-8"), hashlib.sha256).digest()


def nuevo_refresh():
    return secrets.token_urlsafe(48)


peticiones = defaultdict(list)


def _clave_limite():
    try:
        from flask_jwt_extended import get_jwt_identity, verify_jwt_in_request

        verify_jwt_in_request(optional=True)
        return get_jwt_identity() or request.remote_addr or "anonymous"
    except Exception:
        return "anonymous"


def rate_limit(max_requests=30, window=60):
    def decorator(func):
        @wraps(func)
        def wrapper(*args, **kwargs):
            clave = _clave_limite()
            ahora = time()

            recientes = [ts for ts in peticiones[clave] if ahora - ts < window]
            if len(recientes) >= max_requests:
                return {
                    "ok": False,
                    "mensaje": "Demasiadas peticiones, intenta de nuevo en unos segundos.",
                }, 429

            recientes.append(ahora)
            peticiones[clave] = recientes
            return func(*args, **kwargs)

        return wrapper

    return decorator
