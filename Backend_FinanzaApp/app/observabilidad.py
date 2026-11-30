"""Logs de acceso en JSON para medir los SLI del SLA."""

import json
import logging
import os
import sys
import time
import uuid
from datetime import datetime, timezone
from pathlib import Path

from flask import g, request
from flask_jwt_extended import get_jwt_identity, verify_jwt_in_request

log = logging.getLogger("finanzapp.acceso")
log.setLevel(logging.INFO)
log.propagate = False

# El archivo permite mostrar y exportar los registros desde el panel.
RUTA_LOG_ACCESO = Path(
    os.getenv("LOG_ACCESO_ARCHIVO")
    or Path(__file__).resolve().parent.parent / "logs" / "acceso.log"
)


def _configurar_handlers():
    # Evita duplicar handlers cuando Flask recarga o se crea otra app.
    if log.handlers:
        return

    # stdout para que Azure lo capture en el Log Stream sin costo de ingesta.
    manejador = logging.StreamHandler(sys.stdout)
    manejador.setFormatter(logging.Formatter("%(message)s"))
    log.addHandler(manejador)

    # Archivo persistente (/home en App Service): los registros se leen y
    # exportan desde /monitoreo. shortcut: sin rotación, porque gunicorn corre
    # 2 workers y RotatingFileHandler no es seguro entre procesos. El servicio
    # lee solo la cola del archivo, así que su tamaño no afecta la respuesta.
    try:
        RUTA_LOG_ACCESO.parent.mkdir(parents=True, exist_ok=True)
        archivo = logging.FileHandler(RUTA_LOG_ACCESO, encoding="utf-8")
        archivo.setFormatter(logging.Formatter("%(message)s"))
        log.addHandler(archivo)
    except OSError:
        # Sin permiso de escritura se conserva solo stdout.
        pass


def configurar_logs(app):
    _configurar_handlers()

    if not app.config.get("LOG_ACCESO_ACTIVO", True):
        return

    @app.before_request
    def iniciar_peticion():
        g.request_id = uuid.uuid4().hex[:12]
        g.inicio = time.perf_counter()
        g.usuario_id = None
        # optional=True para no exigir token; solo lee la identidad si viene.
        try:
            verify_jwt_in_request(optional=True)
            g.usuario_id = get_jwt_identity()
        except Exception:
            # Token invalido o expirado: el endpoint protegido responde su 401.
            g.usuario_id = None

    @app.after_request
    def registrar_peticion(respuesta):
        inicio = g.get("inicio")
        duracion = 0.0
        if inicio is not None:
            duracion = round((time.perf_counter() - inicio) * 1000, 2)

        evento = {
            "ts": datetime.now(timezone.utc).isoformat(),
            "request_id": g.get("request_id"),
            "metodo": request.method,
            "ruta": request.path,
            "status": respuesta.status_code,
            "duracion_ms": duracion,
            "es_5xx": respuesta.status_code >= 500,
            "usuario_id": g.get("usuario_id"),
        }
        log.info(json.dumps(evento, ensure_ascii=False))
        return respuesta
