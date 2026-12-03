"""Simula actividad realista en todas las carteras activas.

Uso:
    python scripts/simulacion_flujo.py --sembrar   # membresías e historial de 30 días
    python scripts/simulacion_flujo.py             # bucle: movimientos, correos y tickets

Variables de entorno:
    SIM_URL            base de la API (defecto http://127.0.0.1:5000)
    SIM_MOV_SEG        segundos entre movimientos (defecto 120)
    SIM_MAIL_SEG       segundos entre correos (defecto 900)
    SIM_TICKET_SEG     segundos entre tickets (defecto 1200)
    SIM_STAFF_CORREO / SIM_STAFF_CONTRASENIA   cuenta staff para atender tickets
    EMAIL_CONNECTION_STRING / EMAIL_REMITENTE  correo de Azure (igual que el backend)
    DB_SERVER / DB_NAME / DB_USER / DB_PASSWORD  solo para agregar miembros al sembrar
"""

import argparse
import os
import random
import time
from datetime import date, datetime, timedelta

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
    for correo in ("prueba1@dominio.com", "colaborador@dominio.com", "1@1.com")
]
TODOS = REALES + CONTRIBUYENTES

STAFF = {
    "correo": os.environ.get("SIM_STAFF_CORREO", ""),
    "contrasenia": os.environ.get("SIM_STAFF_CONTRASENIA", ""),
}

# Gastos por tipo de cartera, para que el historial se vea coherente.
GASTOS = {
    "HOGAR": [
        ("Súper de la semana", 20, 1200),
        ("Pago de luz", 180, 900),
        ("Pago del agua", 120, 400),
        ("Recarga de gas", 250, 800),
        ("Renta", 2500, 6000),
        ("Tortillas y verduras", 40, 200),
        ("Detergente y limpieza", 80, 350),
        ("Internet del mes", 350, 700),
    ],
    "VIAJE": [
        ("Hotel una noche", 700, 2200),
        ("Gasolina", 300, 900),
        ("Casetas", 80, 400),
        ("Comida en carretera", 120, 400),
        ("Boletos de autobús", 250, 900),
        ("Café en la terminal", 40, 120),
    ],
    "EVENTO": [
        ("Pastel", 300, 900),
        ("Refrescos y hielo", 100, 350),
        ("Renta de sillas", 200, 700),
        ("Música", 500, 1500),
        ("Decoración", 150, 600),
        ("Comida para invitados", 600, 2000),
    ],
    "OTRA": [
        ("Gasto varios", 50, 500),
        ("Compra en línea", 100, 900),
        ("Servicio del mes", 150, 600),
    ],
}
INGRESOS = [
    ("Aportación quincenal", 500, 2000),
    ("Aportación para gastos comunes", 300, 1500),
    ("Reembolso", 100, 600),
]
TICKETS = [
    ("La app va lenta", "A veces la app tarda en abrir el balance de la cartera."),
    ("No carga el balance", "Se queda cargando y no muestra los totales del mes."),
    ("Error al registrar gasto", "Marca error al guardar un movimiento con tarjeta."),
    ("Notificaciones", "No me llegan las notificaciones cuando hay un movimiento."),
    ("Invitar a un miembro", "No encuentro cómo invitar a otra persona a la cartera."),
]
RESPUESTA_STAFF = "En un momento lo revisamos, gracias por avisar."
RESPUESTA_CLIENTE = "Gracias, quedo al pendiente."
SOLUCION = "Se solucionó el problema, ya todo funciona con normalidad."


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

    def llamar(self, metodo, ruta, cuerpo=None, correo=None, intentos=0):
        encabezados = {}
        if correo and correo in self.tokens:
            encabezados["Authorization"] = f"Bearer {self.tokens[correo]}"
        try:
            respuesta = self.sesion.request(
                metodo, BASE + ruta, json=cuerpo, headers=encabezados, timeout=60
            )
        except requests.RequestException:
            if intentos >= 6:
                raise
            time.sleep(10)
            return self.llamar(metodo, ruta, cuerpo, correo, intentos + 1)
        if respuesta.status_code in (429, 500, 503) and intentos < 6:
            time.sleep(10)
            return self.llamar(metodo, ruta, cuerpo, correo, intentos + 1)
        if respuesta.status_code == 401 and correo and intentos < 2:
            credenciales = next(u for u in TODOS + [STAFF] if u["correo"] == correo)
            self.login(credenciales["correo"], credenciales["contrasenia"])
            return self.llamar(metodo, ruta, cuerpo, correo, intentos + 1)
        respuesta.raise_for_status()
        return respuesta.json() if respuesta.text else None


def log(mensaje):
    print(f"[{time.strftime('%H:%M:%S')}] {mensaje}", flush=True)


def conexion_bd():
    import pyodbc

    servidor = os.environ.get("DB_SERVER")
    if not servidor:
        return None
    cadena = (
        "DRIVER={ODBC Driver 18 for SQL Server};"
        f"SERVER={servidor};UID={os.environ['DB_USER']};PWD={os.environ['DB_PASSWORD']};"
        f"DATABASE={os.environ['DB_NAME']};Encrypt=yes;TrustServerCertificate=yes;"
        "Connection Timeout=30;"
    )
    return pyodbc.connect(cadena)


def asegurar_miembros(cn, carteras):
    """Agrega a las dos cuentas reales a cada cartera activa, sin duplicar."""
    cur = cn.cursor()
    agregados = 0
    for cartera in carteras:
        for correo in (u["correo"] for u in REALES):
            cur.execute(
                "SELECT m.usuarioId FROM dbo.MIEMBROS_CARTERA m "
                "JOIN dbo.USUARIO u ON u.idUsuario = m.usuarioId "
                "WHERE m.carteraId = ? AND u.correo = ?",
                cartera["id"],
                correo,
            )
            if cur.fetchone():
                continue
            cur.execute(
                "INSERT INTO dbo.MIEMBROS_CARTERA (carteraId, usuarioId, rol, estado, fechaUnion) "
                "SELECT ?, idUsuario, 'CONTRIBUYENTE', 'ACTIVO', GETUTCDATE() "
                "FROM dbo.USUARIO WHERE correo = ?",
                cartera["id"],
                correo,
            )
            agregados += 1
    cn.commit()
    log(f"membresías agregadas: {agregados}")


def carteras_activas(api):
    datos = api.llamar("GET", "/carteras?estado=ACTIVA", correo=REALES[0]["correo"])
    return datos["data"]


def carteras_activas_bd(cn):
    cur = cn.cursor()
    cur.execute(
        "SELECT idCartera, nombre, tipo FROM dbo.CARTERA WHERE estado = 'ACTIVA' ORDER BY idCartera"
    )
    return [{"id": f[0], "nombre": f[1], "tipo": f[2]} for f in cur.fetchall()]


def miembros_por_cartera(cn):
    """Correos activos de cada cartera, para elegir autores que sí pertenezcan."""
    cur = cn.cursor()
    cur.execute(
        "SELECT m.carteraId, u.correo FROM dbo.MIEMBROS_CARTERA m "
        "JOIN dbo.USUARIO u ON u.idUsuario = m.usuarioId "
        "WHERE m.estado = 'ACTIVO' AND u.estado = 'ACTIVO'"
    )
    resultado = {}
    for cartera_id, correo in cur.fetchall():
        resultado.setdefault(cartera_id, []).append(correo)
    return resultado


def credenciales(correo):
    return next((u for u in TODOS if u["correo"] == correo), None)


def categorias_gasto(api, id_cartera):
    for correo in (u["correo"] for u in REALES):
        try:
            datos = api.llamar(
                "GET", f"/carteras/{id_cartera}/categorias?tipo=GASTO", correo=correo
            )
            return [c["idCategoria"] for c in datos["data"]]
        except requests.HTTPError:
            continue
    return []


def movimiento_aleatorio(tipo_cartera, categorias):
    if random.random() < 0.15:
        descripcion, bajo, alto = random.choice(INGRESOS)
        return {
            "tipo": "INGRESO",
            "descripcion": descripcion,
            "monto": round(random.uniform(bajo, alto), 2),
        }
    descripcion, bajo, alto = random.choice(GASTOS.get(tipo_cartera, GASTOS["OTRA"]))
    cuerpo = {
        "tipo": "GASTO",
        "descripcion": descripcion,
        "monto": round(random.uniform(bajo, alto), 2),
        "metodoPago": random.choice(["EFECTIVO", "TARJETA", "TRANSFERENCIA"]),
    }
    if categorias:
        cuerpo["categoriaId"] = random.choice(categorias)
    return cuerpo


def sembrar(api):
    for usuario in TODOS:
        api.login(usuario["correo"], usuario["contrasenia"])
    log("sesiones listas")

    cn = conexion_bd()
    if cn is not None:
        carteras = carteras_activas_bd(cn)
        asegurar_miembros(cn, carteras)
        miembros = miembros_por_cartera(cn)
        cn.close()
    else:
        log("sin DB_*: solo se usan las carteras ya visibles para las cuentas")
        carteras = carteras_activas(api)
        miembros = {}

    sembradas = 0
    for cartera in carteras:
        autores = [credenciales(c) for c in miembros.get(cartera["id"], [])]
        autores = [a for a in autores if a]
        if not autores:
            autores = REALES
        categorias = categorias_gasto(api, cartera["id"])
        if not categorias:
            log(f"sin categorías: {cartera['nombre']}")
            continue
        for _ in range(random.randint(8, 14)):
            autor = random.choice(autores)
            cuerpo = movimiento_aleatorio(cartera["tipo"], categorias)
            cuerpo["fecha"] = (
                date.today() - timedelta(days=random.randint(0, 29))
            ).isoformat()
            try:
                api.llamar(
                    "POST",
                    f"/carteras/{cartera['id']}/transacciones",
                    cuerpo,
                    correo=autor["correo"],
                )
            except requests.HTTPError as error:
                log(f"omitido en {cartera['nombre']}: {error.response.status_code}")
        sembradas += 1
    log(f"historial sembrado en {sembradas} carteras activas")


def registrar_movimiento(api, cartera, categorias, autores):
    autor = random.choice(autores)
    cuerpo = movimiento_aleatorio(cartera["tipo"], categorias)
    cuerpo["fecha"] = date.today().isoformat()
    api.llamar(
        "POST",
        f"/carteras/{cartera['id']}/transacciones",
        cuerpo,
        correo=autor["correo"],
    )
    log(
        f"movimiento en {cartera['nombre']}: {autor['correo']} -> {cuerpo['descripcion']} (${cuerpo['monto']})"
    )
    return {"cartera": cartera["nombre"], "autor": autor["correo"], **cuerpo}


def enviar_resumen(movimientos):
    from azure.communication.email import EmailClient

    conexion = os.environ.get("EMAIL_CONNECTION_STRING", "")
    remitente = os.environ.get("EMAIL_REMITENTE", "")
    if not conexion or not remitente or not movimientos:
        return
    lineas = [
        f"- {m['cartera']}: {m['descripcion']} ${m['monto']:.2f} ({m['tipo'].lower()}, {m['autor']})"
        for m in movimientos
    ]
    texto = "Movimientos recientes en tus carteras:\n\n" + "\n".join(lineas)
    try:
        EmailClient.from_connection_string(conexion).begin_send(
            {
                "senderAddress": remitente,
                "content": {
                    "subject": "Tus movimientos en FinanzApp",
                    "plainText": texto,
                },
                "recipients": {"to": [{"address": u["correo"]} for u in REALES]},
            }
        ).result()
        log(f"correo enviado a {[u['correo'] for u in REALES]}")
    except Exception as error:  # el correo no debe tumbar la simulación
        log(f"correo falló: {type(error).__name__} {str(error)[:90]}")


def ciclo_ticket(api):
    autor = random.choice(REALES)
    asunto, descripcion = random.choice(TICKETS)
    ticket = api.llamar(
        "POST",
        "/soporte/tickets",
        {"asunto": asunto, "descripcion": descripcion, "categoria": "GENERAL"},
        correo=autor["correo"],
    )["data"]["ticket"]
    id_ticket = ticket["idTicket"]
    log(f"ticket {id_ticket} creado por {autor['correo']}: {asunto}")

    time.sleep(min(60, TICKET_SEG // 10))
    api.llamar(
        "POST", f"/soporte/tickets/{id_ticket}/asignar", {}, correo=STAFF["correo"]
    )
    log("staff toma el ticket")

    api.llamar(
        "POST",
        f"/soporte/tickets/{id_ticket}/respuestas",
        {"mensaje": RESPUESTA_STAFF},
        correo=STAFF["correo"],
    )
    log("staff responde: en un momento lo revisamos")

    time.sleep(min(60, TICKET_SEG // 10))
    api.llamar(
        "POST",
        f"/soporte/tickets/{id_ticket}/respuestas",
        {"mensaje": RESPUESTA_CLIENTE},
        correo=autor["correo"],
    )
    log("cliente responde: gracias")

    time.sleep(min(60, TICKET_SEG // 10))
    api.llamar(
        "POST",
        f"/soporte/tickets/{id_ticket}/cerrar",
        {"observaciones": SOLUCION},
        correo=STAFF["correo"],
    )
    log("ticket cerrado con solución")


def bucle(api):
    if not STAFF["correo"] or not STAFF["contrasenia"]:
        raise SystemExit("Define SIM_STAFF_CORREO y SIM_STAFF_CONTRASENIA")
    api.login(STAFF["correo"], STAFF["contrasenia"])

    carteras = carteras_activas(api)
    carteras = [c for c in carteras if categorias_gasto(api, c["id"])]
    categorias = {c["id"]: categorias_gasto(api, c["id"]) for c in carteras}

    cn = conexion_bd()
    miembros = miembros_por_cartera(cn) if cn is not None else {}
    if cn is not None:
        cn.close()
    autores = {}
    for cartera in carteras:
        lista = [credenciales(c) for c in miembros.get(cartera["id"], [])]
        lista = [a for a in lista if a] or REALES
        autores[cartera["id"]] = lista

    proximo_mov = time.time()
    proximo_mail = time.time() + 60
    proximo_ticket = time.time() + 120
    pendientes = []
    log(f"bucle iniciado sobre {len(carteras)} carteras")
    while True:
        ahora = time.time()
        if ahora >= proximo_mov:
            cartera = random.choice(carteras)
            try:
                pendientes.append(
                    registrar_movimiento(
                        api, cartera, categorias[cartera["id"]], autores[cartera["id"]]
                    )
                )
            except requests.HTTPError as error:
                log(f"movimiento omitido: {error.response.status_code}")
            proximo_mov = ahora + MOV_SEG
        if ahora >= proximo_mail:
            enviar_resumen(pendientes)
            pendientes = []
            proximo_mail = ahora + MAIL_SEG
        if ahora >= proximo_ticket:
            try:
                ciclo_ticket(api)
            except requests.HTTPError as error:
                log(
                    f"ticket omitido: {error.response.status_code} {error.response.text[:80]}"
                )
            proximo_ticket = ahora + TICKET_SEG
        time.sleep(10)


def main():
    parser = argparse.ArgumentParser(
        description="Simula actividad realista en todas las carteras."
    )
    parser.add_argument("--sembrar", action="store_true")
    args = parser.parse_args()

    api = Api()
    if args.sembrar:
        sembrar(api)
        return
    for usuario in TODOS:
        api.login(usuario["correo"], usuario["contrasenia"])
    bucle(api)


if __name__ == "__main__":
    main()
