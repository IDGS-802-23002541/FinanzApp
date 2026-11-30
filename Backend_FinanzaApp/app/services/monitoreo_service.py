"""Registros de acceso de los usuarios para el monitoreo del SLA."""

import csv
import io
import json

from flask import current_app, has_app_context
from flask_jwt_extended import current_user
from werkzeug.exceptions import HTTPException

from app.observabilidad import RUTA_LOG_ACCESO

LIMITE_MAXIMO = 1000
_LECTURA_MAXIMA_BYTES = 256 * 1024
COLUMNAS_CSV = [
    "Fecha y hora",
    "Estatus",
    "Método",
    "Ruta",
    "Usuario",
    "Duración (ms)",
]


def obtener_registros(limite=LIMITE_MAXIMO):
    if current_user.rolGlobal != "ADMIN":
        return {
            "ok": False,
            "mensaje": "Solo un administrador puede consultar el monitoreo.",
        }, 403

    registros = leer_registros(limite)
    return {
        "ok": True,
        "data": {"registros": registros, "total": len(registros)},
        "mensaje": "Registros obtenidos correctamente.",
    }, 200


def leer_registros(limite=LIMITE_MAXIMO):
    try:
        texto = _final_del_archivo()
    except OSError:
        return []

    registros = []
    for linea in texto.splitlines():
        try:
            evento = json.loads(linea)
        except ValueError:
            continue
        registro = _legible(evento)
        if _es_endpoint(registro):
            registros.append(registro)
    # El archivo crece hacia abajo: los últimos son los más recientes.
    return registros[-limite:][::-1]


def generar_csv(registros):
    salida = io.StringIO()
    escritor = csv.writer(salida)
    escritor.writerow(COLUMNAS_CSV)
    for registro in registros:
        escritor.writerow(
            [
                registro["fechaHora"],
                registro["estatus"],
                registro["metodo"],
                registro["ruta"],
                registro["usuario"],
                registro["duracionMs"],
            ]
        )
    return salida.getvalue()


def _final_del_archivo():
    # Lee solo la cola del archivo para no cargar todo el log en memoria.
    with RUTA_LOG_ACCESO.open("rb") as archivo:
        archivo.seek(0, 2)
        desde = max(0, archivo.tell() - _LECTURA_MAXIMA_BYTES)
        archivo.seek(desde)
        texto = archivo.read().decode("utf-8", errors="ignore")
    if desde == 0:
        return texto
    # La primera línea puede venir cortada por el corte de bytes.
    _, _, resto = texto.partition("\n")
    return resto


def _es_endpoint(registro):
    # Fuera archivos estáticos y rutas de la SPA: solo interesan las llamadas
    # a la API, que es lo que consume la base de datos.
    if not has_app_context():
        return True
    try:
        endpoint, _ = current_app.url_map.bind("localhost").match(
            registro["ruta"], method=registro["metodo"] or "GET"
        )
    except HTTPException:
        return False
    return endpoint not in {"interfaz_web", "static"}


def _legible(evento):
    return {
        "fechaHora": evento.get("ts"),
        "estatus": evento.get("status"),
        "metodo": evento.get("metodo"),
        "ruta": evento.get("ruta"),
        "usuario": evento.get("usuario_id") or "Anónimo",
        "duracionMs": evento.get("duracion_ms"),
    }
