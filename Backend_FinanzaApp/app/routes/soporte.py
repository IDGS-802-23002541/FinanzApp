from flask import Blueprint, jsonify, request
from flask_jwt_extended import jwt_required
from app.utils.seguridad import rate_limit

from app.services import soporte_service
from app.utils.respuestas import error

soporte_bp = Blueprint("soporte", __name__, url_prefix="/soporte")


@soporte_bp.post("/tickets")
@jwt_required()
@rate_limit()
def crear_ticket():
    datos = request.get_json(silent=True)
    if not isinstance(datos, dict):
        return error("El cuerpo debe ser un objeto JSON.")
    payload, status = soporte_service.crear_ticket(datos)
    return jsonify(payload), status


@soporte_bp.get("/tickets")
@jwt_required()
@rate_limit()
def listar_tickets():
    payload, status = soporte_service.listar_tickets(
        estado=request.args.get("estado"),
        categoria=request.args.get("categoria"),
        prioridad=request.args.get("prioridad"),
        responsable=request.args.get("responsable"),
        desde=request.args.get("desde"),
        hasta=request.args.get("hasta"),
        busqueda=request.args.get("busqueda"),
        pagina=request.args.get("pagina", "1"),
        por_pagina=request.args.get("porPagina", "20"),
    )
    return jsonify(payload), status


@soporte_bp.put("/tickets/<int:idTicket>")
@jwt_required()
@rate_limit()
def editar_ticket(idTicket):
    datos = request.get_json(silent=True)
    if not isinstance(datos, dict):
        return error("El cuerpo debe ser un objeto JSON.")
    payload, status = soporte_service.editar_ticket(idTicket, datos)
    return jsonify(payload), status


@soporte_bp.delete("/tickets/<int:idTicket>")
@jwt_required()
@rate_limit()
def eliminar_ticket(idTicket):
    payload, status = soporte_service.eliminar_ticket(idTicket)
    return jsonify(payload), status


@soporte_bp.post("/tickets/<int:idTicket>/catalogar")
@jwt_required()
@rate_limit()
def catalogar_ticket(idTicket):
    datos = request.get_json(silent=True)
    if not isinstance(datos, dict):
        return error("El cuerpo debe ser un objeto JSON.")
    payload, status = soporte_service.catalogar_ticket(idTicket, datos)
    return jsonify(payload), status


@soporte_bp.post("/tickets/<int:idTicket>/respuestas")
@jwt_required()
@rate_limit()
def crear_respuesta(idTicket):
    datos = request.get_json(silent=True)
    if not isinstance(datos, dict):
        return error("El cuerpo debe ser un objeto JSON.")
    payload, status = soporte_service.crear_respuesta(idTicket, datos)
    return jsonify(payload), status


@soporte_bp.post("/tickets/<int:idTicket>/asignar")
@jwt_required()
@rate_limit()
def asignar_ticket(idTicket):
    datos = request.get_json(silent=True) or {}
    if not isinstance(datos, dict):
        return error("El cuerpo debe ser un objeto JSON.")
    payload, status = soporte_service.asignar_ticket(idTicket, datos)
    return jsonify(payload), status


@soporte_bp.post("/tickets/<int:idTicket>/cerrar")
@jwt_required()
@rate_limit()
def cerrar_ticket(idTicket):
    datos = request.get_json(silent=True) or {}
    if not isinstance(datos, dict):
        return error("El cuerpo debe ser un objeto JSON.")
    payload, status = soporte_service.cerrar_ticket(idTicket, datos)
    return jsonify(payload), status
