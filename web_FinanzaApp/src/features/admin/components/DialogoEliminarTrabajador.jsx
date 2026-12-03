import { sxBotonCompacto } from '../../../components/ui/estilosBotones.js'
import { useState } from 'react'
import { Alert, Button, Typography } from '@mui/material'
import { eliminarTrabajador } from '../services/adminApi.js'
import DialogoBase from '../../../components/ui/DialogoBase.jsx'

// CA2 y CA3 de HU-11.3: baja lógica con aviso si quedan tickets abiertos.
function DialogoEliminarTrabajador({ trabajador, onCerrar, onEliminado }) {
  const [errorEnvio, setErrorEnvio] = useState('')
  const [enviando, setEnviando] = useState(false)

  const abiertos = (trabajador.tickets ?? []).filter(
    (ticket) => ticket.estado !== 'CERRADO',
  )

  const eliminar = async () => {
    setEnviando(true)
    setErrorEnvio('')

    try {
      await eliminarTrabajador(trabajador.idUsuario)
      onEliminado()
    } catch (err) {
      setErrorEnvio(err.message)
    } finally {
      setEnviando(false)
    }
  }

  return (
    <DialogoBase
      onCerrar={onCerrar}
      titulo={`¿Dar de baja a ${trabajador.nombre}?`}
      acciones={
        <>
          <Button onClick={onCerrar} disabled={enviando} sx={sxBotonCompacto}>
            Cancelar
          </Button>
          <Button
            onClick={eliminar}
            color="error"
            variant="contained"
            disabled={enviando}
            sx={sxBotonCompacto}
          >
            {enviando ? 'Dando de baja…' : 'Dar de baja'}
          </Button>
        </>
      }
    >
      <Typography variant="body2">
        El trabajador quedará inactivo y ya no podrá iniciar sesión. Su
        registro y los tickets que cerró se conservan.
      </Typography>

      {abiertos.length > 0 && (
        <Alert severity="warning" sx={{ mt: 2 }}>
          Tiene {abiertos.length}{' '}
          {abiertos.length === 1 ? 'ticket abierto' : 'tickets abiertos'}. Al
          darlo de baja quedan sin asignar.
        </Alert>
      )}

      {errorEnvio && (
        <Alert severity="error" sx={{ mt: 2 }}>
          {errorEnvio}
        </Alert>
      )}
    </DialogoBase>
  )
}

export default DialogoEliminarTrabajador
