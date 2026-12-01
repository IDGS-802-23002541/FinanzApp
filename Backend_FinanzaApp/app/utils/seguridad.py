import hashlib
import hmac
import secrets
from datetime import datetime, timezone
from time import time
from collections import defaultdict
from functools import wraps
from flask import current_app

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

requests = defaultdict(list)

def rate_limit(max_requests=10, window=10):
    def decorator(func):
        @wraps(func)
        def wrapper(*args, **kwargs):
            user = kwargs.get("user_id", "anonymous")
            now = time()

            requests[user] = [
                ts for ts in requests[user]
                if now - ts < window
            ]

            if len(requests[user]) >= max_requests:
                raise Exception("Rate limit exceeded")

            requests[user].append(now)

            return func(*args, **kwargs)
        return wrapper
    return decorator