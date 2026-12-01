from flask import Blueprint, jsonify, request
from flask_jwt_extended import jwt_required

from app.services import notificacion_service
from app.utils.seguridad import rate_limit

notificaciones_bp = Blueprint(
    "notificaciones", __name__, url_prefix="/notificaciones"
)


@notificaciones_bp.get("")
@jwt_required()
@rate_limit()
def listar():
    payload, status = notificacion_service.listar(
        pagina=request.args.get("pagina", "1"),
        por_pagina=request.args.get("porPagina", "20"),
    )
    return jsonify(payload), status


@notificaciones_bp.put("/leidas")
@jwt_required()
@rate_limit()
def marcar_todas_leidas():
    payload, status = notificacion_service.marcar_todas_leidas()
    return jsonify(payload), status


@notificaciones_bp.put("/<int:idNotificacion>/leida")
@jwt_required()
@rate_limit()
def marcar_leida(idNotificacion):
    payload, status = notificacion_service.marcar_leida(idNotificacion)
    return jsonify(payload), status
