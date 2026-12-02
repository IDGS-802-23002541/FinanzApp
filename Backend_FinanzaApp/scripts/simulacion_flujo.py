"""Simula actividad realista: movimientos, correos y tickets.

Uso:
    python scripts/simulacion_flujo.py --sembrar   # crea usuarios, cartera y movimientos base
    python scripts/simulacion_flujo.py             # bucle: movimientos, correos y tickets

Variables de entorno:
    SIM_URL            base de la API (defecto http://127.0.0.1:5000)
    SIM_MOV_SEG        segundos entre movimientos (defecto 120)
    SIM_MAIL_SEG       segundos entre correos (defecto 900)
    SIM_TICKET_SEG     segundos entre tickets (defecto 1200)
    SIM_STAFF_CORREO / SIM_STAFF_CONTRASENIA   cuenta staff para atender tickets
    EMAIL_CONNECTION_STRING / EMAIL_REMITENTE  correo de Azure (igual que el backend)
"""

import argparse
import os
import random
import time
from datetime import date

import requests

BASE = os.environ.get("SIM_URL", "http://127.0.0.1:5000")
MOV_SEG = int(os.environ.get("SIM_MOV_SEG", "120"))
MAIL_SEG = int(os.environ.get("SIM_MAIL_SEG", "900"))
TICKET_SEG = int(os.environ.get("SIM_TICKET_SEG", "1200"))

REALES = [
    {"correo": "83322@alumnos.utleon.edu.mx", "contrasenia": "Password03"},
    {"correo": "aideecasillas14@gmail.com", "contrasenia": "12345678A1"},
]
CONTRIBUYENTES = [
    {"correo": correo, "contrasenia": "Prueba123"}
    for correo in (
        "prueba1@dominio.com",
        "colaborador@dominio.com",
        "1@1.com",
    )
]
TODOS = REALES + CONTRIBUYENTES

GASTOS = [
    "Se compró pizza para la cena",
    "Súper de la semana",
    "Pago de luz",
    "Cena con amigos",
    "Transporte de la semana",
    "Café y pan dulce",
    "Recarga de gas",
    "Farmacia",
    "Tacos de la esquina",
    "Pago del agua",
]
INGRESOS = ["Aportación quincenal", "Aportación para gastos comunes"]
TICKETS = [
    ("La app va lenta", "A veces la app va lenta al abrir el balance."),
    ("No carga el balance", "Se queda cargando y no muestra los totales."),
    ("Error al registrar gasto", "Marca error al guardar un movimiento."),
    ("Notificaciones", "No me llegan las notificaciones de movimientos."),
]
RESPUESTA_STAFF = "En un momento lo revisamos, gracias por avisar."
RESPUESTA_CLIENTE = "Gracias, quedo atento."
SOLUCION = "Se solucionó el problema, ya todo funciona con normalidad."
NOMBRE_CARTERA = "Casa Demo Simulación"


class Api:
    def __init__(self):
        self.sesion = requests.Session()
        self.tokens = {}

    def login(self, correo, contrasenia):
        datos = self.llamar(
            "POST", "/auth/login", {"correo": correo, "contrasenia": contrasenia}
        )
        self.tokens[correo] = datos["data"]["access_token"]
        return datos["data"]

    def llamar(self, metodo, ruta, cuerpo=None, correo=None, reintentar=True):
        encabezados = {}
        if correo and correo in self.tokens:
            encabezados["Authorization"] = f"Bearer {self.tokens[correo]}"
        respuesta = self.sesion.request(
            metodo, BASE + ruta, json=cuerpo, headers=encabezados, timeout=20
        )
        if respuesta.status_code == 401 and correo and reintentar:
            datos = next(
                u for u in TODOS + [STAFF] if u["correo"] == correo
            )
            self.login(datos["correo"], datos["contrasenia"])
            return self.llamar(metodo, ruta, cuerpo, correo, False)
        respuesta.raise_for_status()
        return respuesta.json() if respuesta.text else None


STAFF = {
    "correo": os.environ.get("SIM_STAFF_CORREO", ""),
    "contrasenia": os.environ.get("SIM_STAFF_CONTRASENIA", ""),
}


def log(mensaje):
    print(f"[{time.strftime('%H:%M:%S')}] {mensaje}", flush=True)


def sembrar(api):
    for usuario in TODOS:
        api.login(usuario["correo"], usuario["contrasenia"])
    log("sesiones listas")

    carteras = api.llamar("GET", "/carteras?estado=ACTIVA", correo=REALES[0]["correo"])
    demo = next(
        (c for c in carteras["data"] if c["nombre"] == NOMBRE_CARTERA), None
    )
    if demo is None:
        demo = api.llamar(
            "POST",
            "/carteras",
            {
                "nombre": NOMBRE_CARTERA,
                "tipo": "HOGAR",
                "descripcion": "Cartera de prueba con actividad simulada.",
            },
            correo=REALES[0]["correo"],
        )["data"]
        log(f"cartera creada: {demo['id']}")
    id_cartera = demo["id"]

    invitacion = api.llamar(
        "POST", f"/carteras/{id_cartera}/invitaciones", {}, correo=REALES[0]["correo"]
    )
    codigo = invitacion["data"]["codigo"]
    for usuario in [REALES[1]] + CONTRIBUYENTES:
        try:
            api.llamar(
                "POST", "/invitaciones/unirse", {"codigo": codigo},
                correo=usuario["correo"],
            )
            log(f"unido: {usuario['correo']}")
        except requests.HTTPError as e:
            if e.response.status_code != 409:
                raise
            log(f"ya era miembro: {usuario['correo']}")

    categorias = api.llamar(
        "GET", f"/carteras/{id_cartera}/categorias?tipo=GASTO",
        correo=REALES[0]["correo"],
    )
    ids_categoria = [c["idCategoria"] for c in categorias["data"][:6]] or [
        c["idCategoria"] for c in categorias["data"]
    ]
    hoy = date.today().isoformat()
    base = [
        ("GASTO", 320.50, "Súper de la semana", random.choice(ids_categoria)),
        ("GASTO", 180.00, "Se compró pizza para la cena", random.choice(ids_categoria)),
        ("INGRESO", 1500.00, "Aportación quincenal", None),
        ("GASTO", 95.50, "Café y pan dulce", random.choice(ids_categoria)),
    ]
    for i, (tipo, monto, descripcion, categoria) in enumerate(base):
        autor = TODOS[i % len(TODOS)]
        cuerpo = {
            "tipo": tipo,
            "monto": monto,
            "fecha": hoy,
            "descripcion": descripcion,
        }
        if categoria is not None:
            cuerpo["categoriaId"] = categoria
        api.llamar(
            "POST", f"/carteras/{id_cartera}/transacciones", cuerpo,
            correo=autor["correo"],
        )
    log(f"semilla lista en cartera {id_cartera}")
    return id_cartera


def registrar_movimiento(api, id_cartera, categorias):
    autor = random.choice(TODOS)
    if random.random() < 0.25:
        cuerpo = {
            "tipo": "INGRESO",
            "monto": round(random.choice([500, 1000, 1500, 2000]), 2),
            "fecha": date.today().isoformat(),
            "descripcion": random.choice(INGRESOS),
        }
    else:
        cuerpo = {
            "tipo": "GASTO",
            "monto": round(random.uniform(20, 800), 2),
            "fecha": date.today().isoformat(),
            "descripcion": random.choice(GASTOS),
            "categoriaId": random.choice(categorias),
            "metodoPago": random.choice(["EFECTIVO", "TARJETA", "TRANSFERENCIA"]),
        }
    api.llamar(
        "POST", f"/carteras/{id_cartera}/transacciones", cuerpo,
        correo=autor["correo"],
    )
    log(f"movimiento: {autor['correo']} -> {cuerpo['descripcion']} (${cuerpo['monto']})")


def enviar_resumen(api, id_cartera):
    from azure.communication.email import EmailClient

    conexion = os.environ.get("EMAIL_CONNECTION_STRING", "")
    remitente = os.environ.get("EMAIL_REMITENTE", "")
    if not conexion or not remitente:
        log("correo omitido: falta EMAIL_CONNECTION_STRING o EMAIL_REMITENTE")
        return
    datos = api.llamar(
        "GET", f"/carteras/{id_cartera}/transacciones?porPagina=5",
        correo=REALES[0]["correo"],
    )
    lineas = [
        f"- {t['descripcion'] or t['tipo']}: ${t['monto']:.2f} ({t['fecha']})"
        for t in datos["data"]["items"]
    ]
    totales = datos["data"]["totales"]
    texto = (
        "Resumen de movimientos de tu cartera:\n\n"
        + "\n".join(lineas)
        + f"\n\nIngresos: ${totales['totalIngresos']:.2f} | "
        f"Gastos: ${totales['totalGastos']:.2f} | "
        f"Balance: ${totales['balance']:.2f}"
    )
    EmailClient.from_connection_string(conexion).begin_send(
        {
            "senderAddress": remitente,
            "content": {"subject": "Tus movimientos en FinanzApp", "plainText": texto},
            "recipients": {"to": [{"address": u["correo"]} for u in REALES]},
        }
    ).result()
    log(f"correo enviado a {[u['correo'] for u in REALES]}")


def ciclo_ticket(api):
    autor = random.choice(REALES)
    asunto, descripcion = random.choice(TICKETS)
    ticket = api.llamar(
        "POST", "/soporte/tickets",
        {"asunto": asunto, "descripcion": descripcion, "categoria": "GENERAL"},
        correo=autor["correo"],
    )["data"]["ticket"]
    id_ticket = ticket["idTicket"]
    log(f"ticket {id_ticket} creado por {autor['correo']}: {asunto}")

    time.sleep(min(60, TICKET_SEG // 10))
    api.llamar(
        "POST", f"/soporte/tickets/{id_ticket}/respuestas",
        {"mensaje": RESPUESTA_STAFF},
        correo=STAFF["correo"],
    )
    log("staff responde: en un momento lo revisamos")

    time.sleep(min(60, TICKET_SEG // 10))
    api.llamar(
        "POST", f"/soporte/tickets/{id_ticket}/respuestas",
        {"mensaje": RESPUESTA_CLIENTE},
        correo=autor["correo"],
    )
    log("cliente responde: gracias")

    time.sleep(min(60, TICKET_SEG // 10))
    api.llamar(
        "POST", f"/soporte/tickets/{id_ticket}/cerrar",
        {"observaciones": SOLUCION},
        correo=STAFF["correo"],
    )
    log("ticket cerrado con solución")


def bucle(api, id_cartera):
    if not STAFF["correo"] or not STAFF["contrasenia"]:
        raise SystemExit("Define SIM_STAFF_CORREO y SIM_STAFF_CONTRASENIA")
    api.login(STAFF["correo"], STAFF["contrasenia"])
    categorias = [
        c["idCategoria"]
        for c in api.llamar(
            "GET", f"/carteras/{id_cartera}/categorias?tipo=GASTO",
            correo=REALES[0]["correo"],
        )["data"]
    ]
    proximo_mov = time.time()
    proximo_mail = time.time() + 60
    proximo_ticket = time.time() + 120
    log("bucle iniciado")
    while True:
        ahora = time.time()
        if ahora >= proximo_mov:
            registrar_movimiento(api, id_cartera, categorias)
            proximo_mov = ahora + MOV_SEG
        if ahora >= proximo_mail:
            enviar_resumen(api, id_cartera)
            proximo_mail = ahora + MAIL_SEG
        if ahora >= proximo_ticket:
            ciclo_ticket(api, id_cartera)
            proximo_ticket = ahora + TICKET_SEG
        time.sleep(10)


def main():
    parser = argparse.ArgumentParser(description="Simula actividad realista.")
    parser.add_argument("--sembrar", action="store_true")
    args = parser.parse_args()

    api = Api()
    id_cartera = sembrar(api)
    if not args.sembrar:
        bucle(api, id_cartera)


if __name__ == "__main__":
    main()
