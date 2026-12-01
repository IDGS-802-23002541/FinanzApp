"""
Envío de correo transaccional con Azure Communication Services Email.

Sin EMAIL_CONNECTION_STRING configurada el envío se omite y solo se registra
en el log, para que desarrollo y pruebas no dependan de la red.
"""

import logging
from html import escape

from flask import current_app

log = logging.getLogger(__name__)

COLOR_MARCA = "#173b45"  # petróleo: encabezado y textos principales
COLOR_ACENTO = "#c65d45"  # terracota: botón y código
COLOR_CORAL = "#e7a28e"  # coral: bordes y detalles
COLOR_FONDO = "#f8f3ef"
COLOR_TEXTO = "#173b45"
COLOR_SUAVE = "#5f7279"  # petróleo atenuado para textos secundarios


def enviar(destinatario, asunto, texto, html=None):
    conexion = current_app.config.get("EMAIL_CONNECTION_STRING")
    remitente = current_app.config.get("EMAIL_REMITENTE")
    if not conexion or not remitente:
        log.warning("Correo omitido para %s: falta configuración.", destinatario)
        return False

    from azure.communication.email import EmailClient

    contenido = {"subject": asunto, "plainText": texto}
    if html:
        contenido["html"] = html
    mensaje = {
        "senderAddress": remitente,
        "content": contenido,
        "recipients": {"to": [{"address": destinatario}]},
    }

    # Un fallo del proveedor no debe tumbar el flujo que originó el correo.
    try:
        EmailClient.from_connection_string(conexion).begin_send(mensaje).result()
    except Exception:
        log.exception("No se pudo enviar el correo a %s.", destinatario)
        return False
    return True


def _plantilla(titulo, parrafos, codigo=None, boton=None, aviso=None):
    """Arma un correo HTML sencillo (tablas + estilos en línea, compatible
    con la mayoría de clientes de correo)."""
    partes = []
    for p in parrafos:
        partes.append(
            f'<p style="margin:0 0 16px;font-size:16px;line-height:24px;'
            f'color:{COLOR_TEXTO};">{p}</p>'
        )

    if codigo:
        partes.append(
            f'<div style="margin:24px 0;padding:18px;text-align:center;'
            f'background:{COLOR_FONDO};border:2px dashed {COLOR_CORAL};'
            f'border-radius:12px;">'
            f'<div style="font-size:12px;letter-spacing:1px;color:{COLOR_SUAVE};'
            f'text-transform:uppercase;margin-bottom:6px;">Tu código</div>'
            f'<div style="font-family:Consolas,Menlo,monospace;font-size:32px;'
            f'font-weight:700;letter-spacing:6px;color:{COLOR_ACENTO};">'
            f"{escape(str(codigo))}</div></div>"
        )

    if boton:
        etiqueta, url = boton
        partes.append(
            f'<p style="text-align:center;margin:24px 0;">'
            f'<a href="{escape(url, quote=True)}" style="background:{COLOR_ACENTO};'
            f"color:#ffffff;text-decoration:none;font-weight:600;font-size:16px;"
            f'padding:12px 28px;border-radius:8px;display:inline-block;">'
            f"{escape(etiqueta)}</a></p>"
        )

    if aviso:
        partes.append(
            f'<p style="margin:24px 0 0;font-size:13px;line-height:20px;'
            f'color:{COLOR_SUAVE};">{aviso}</p>'
        )

    cuerpo = "".join(partes)
    return (
        f'<div style="background:{COLOR_FONDO};padding:24px 12px;'
        f'font-family:-apple-system,Segoe UI,Roboto,Helvetica,Arial,sans-serif;">'
        f'<table role="presentation" align="center" width="100%" cellpadding="0" '
        f'cellspacing="0" style="max-width:520px;background:#ffffff;'
        f'border-radius:16px;overflow:hidden;">'
        f'<tr><td style="background:{COLOR_MARCA};padding:20px 28px;'
        f'color:#ffffff;font-size:20px;font-weight:700;">FinanzApp</td></tr>'
        f'<tr><td style="padding:28px;">'
        f'<h1 style="margin:0 0 16px;font-size:22px;color:{COLOR_TEXTO};">'
        f"{escape(titulo)}</h1>{cuerpo}</td></tr>"
        f'<tr><td style="padding:16px 28px;background:{COLOR_FONDO};'
        f'font-size:12px;color:{COLOR_SUAVE};text-align:center;">'
        f"Este mensaje se envió automáticamente, por favor no lo respondas."
        f"</td></tr></table></div>"
    )


def enviar_codigo_recuperacion(destinatario, codigo, minutos):
    texto = (
        "Hola,\n\n"
        "Recibimos una solicitud para restablecer tu contraseña de FinanzApp.\n\n"
        f"Tu código de recuperación es: {codigo}\n"
        f"Vence en {minutos} minutos.\n\n"
        "Si no fuiste tú, ignora este correo: tu contraseña seguirá igual.\n\n"
        "— El equipo de FinanzApp"
    )
    html = _plantilla(
        "Restablece tu contraseña",
        [
            "Hola 👋",
            "Recibimos una solicitud para restablecer tu contraseña. "
            "Ingresa este código en la app para continuar:",
        ],
        codigo=codigo,
        aviso=(
            f"El código vence en <strong>{minutos} minutos</strong>. "
            "Si no fuiste tú, ignora este correo: tu contraseña seguirá igual."
        ),
    )
    return enviar(destinatario, "Tu código para restablecer la contraseña", texto, html)


def enviar_codigo_reactivacion(destinatario, codigo, minutos):
    texto = (
        "¡Qué gusto verte de nuevo!\n\n"
        "Para reactivar tu cuenta de FinanzApp ingresa este código en la app:\n\n"
        f"{codigo}\n\n"
        f"Vence en {minutos} minutos.\n"
        "Si no solicitaste la reactivación, ignora este correo.\n\n"
        "— El equipo de FinanzApp"
    )
    html = _plantilla(
        "¡Qué gusto verte de nuevo!",
        [
            "Para reactivar tu cuenta y retomar tus finanzas donde las dejaste, "
            "ingresa este código en la app:",
        ],
        codigo=codigo,
        aviso=(
            f"El código vence en <strong>{minutos} minutos</strong>. "
            "Si no solicitaste la reactivación, ignora este correo."
        ),
    )
    return enviar(destinatario, "Reactiva tu cuenta de FinanzApp", texto, html)


def enviar_codigo_recuperacion_reactiva(destinatario, codigo, minutos):
    texto = (
        "Hola,\n\n"
        "Tu cuenta de FinanzApp está desactivada. Con este código podrás "
        "elegir una contraseña nueva y tu cuenta quedará reactivada "
        "automáticamente:\n\n"
        f"{codigo}\n\n"
        f"Vence en {minutos} minutos.\n"
        "Si no fuiste tú, ignora este correo.\n\n"
        "— El equipo de FinanzApp"
    )
    html = _plantilla(
        "Recupera tu acceso",
        [
            "Tu cuenta está desactivada, pero volver es fácil. Ingresa este "
            "código en la app, elige una contraseña nueva y tu cuenta "
            "quedará reactivada al instante:",
        ],
        codigo=codigo,
        aviso=(
            f"El código vence en <strong>{minutos} minutos</strong>. "
            "Si no fuiste tú, ignora este correo."
        ),
    )
    return enviar(
        destinatario, "Recupera tu contraseña y reactiva tu cuenta", texto, html
    )


def enviar_invitacion(destinatario, nombre_cartera, codigo):
    nombre = escape(nombre_cartera)
    enlace = f"finanzapp://invitacion/{codigo}"
    texto = (
        f"¡Te invitaron a la cartera «{nombre_cartera}» en FinanzApp!\n\n"
        "Súmate para llevar las finanzas en conjunto.\n\n"
        f"Tu código de invitación: {codigo}\n"
        f"O abre este enlace desde tu celular: {enlace}\n\n"
        "— El equipo de FinanzApp"
    )
    html = _plantilla(
        "¡Te invitaron a una cartera!",
        [
            f"Te invitaron a unirte a la cartera <strong>{nombre}</strong> "
            "en FinanzApp. Juntos pueden llevar las cuentas claras.",
            "Abre la app e ingresa este código, o toca el botón desde tu celular:",
        ],
        codigo=codigo,
        boton=("Abrir invitación", enlace),
        aviso=(
            "Si el botón no se abre, copia el código y pégalo en la app, "
            "en la sección de invitaciones."
        ),
    )
    return enviar(destinatario, f"Te invitaron a la cartera «{nombre_cartera}»", texto, html)


def enviar_confirmacion_ticket(destinatario, asunto, id_ticket):
    texto = (
        "¡Gracias por escribirnos!\n\n"
        f"Registramos tu reporte #{id_ticket}: «{asunto}».\n"
        "Lo revisaremos y te avisaremos por este medio en cuanto tengamos "
        "una respuesta.\n\n"
        "— El equipo de FinanzApp"
    )
    html = _plantilla(
        "Recibimos tu reporte",
        [
            "¡Gracias por escribirnos! Tu reporte quedó registrado:",
            f"<strong>#{escape(str(id_ticket))}</strong> · {escape(asunto)}",
            "Lo revisaremos y te avisaremos por este medio en cuanto "
            "tengamos una respuesta.",
        ],
    )
    return enviar(destinatario, f"Recibimos tu reporte #{id_ticket}", texto, html)
