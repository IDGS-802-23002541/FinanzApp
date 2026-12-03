import { Alert, Box, Button, TextField } from '@mui/material'
import TarjetaSeccion from './TarjetaSeccion.jsx'
import Dato from './Dato.jsx'
import useFormularioPerfil from '../hooks/useFormularioPerfil.js'
import { AvatarUsuario, IconoCheck } from '../../../components/ui/Iconos.jsx'
import { formatearFecha } from '../../../utils/formato.js'

const sxCampo = { gridColumn: '1 / -1' }
const sxBoton = { px: 2, fontSize: '0.875rem' }

function FormularioPerfil() {
  const {
    usuario,
    formulario,
    errores,
    aviso,
    guardando,
    hayCambios,
    actualizar,
    guardar,
  } = useFormularioPerfil()
  const iniciales = [usuario?.nombreUsuario, usuario?.apaterno]
    .filter(Boolean)
    .map((parte) => parte.charAt(0))
    .join('')
    .toUpperCase()

  return (
    <TarjetaSeccion
      titulo="Perfil"
      subtitulo="Tu nombre y contacto se reflejan en toda la app."
      avatar={
        <AvatarUsuario
          nombreUsuario={usuario?.nombreUsuario}
          iniciales={iniciales}
          tamano={44}
        />
      }
    >
      <Box component="form" noValidate onSubmit={guardar}>
        <Box
          sx={{
            display: 'grid',
            gridTemplateColumns: {
              xs: '1fr',
              sm: 'repeat(2, minmax(0, 1fr))',
              lg: 'repeat(3, minmax(0, 1fr))',
            },
            gap: 2,
          }}
        >
          <TextField
            size="small"
            required
            label="Nombre"
            autoComplete="given-name"
            value={formulario.nombreUsuario}
            onChange={actualizar('nombreUsuario')}
            error={Boolean(errores.nombreUsuario)}
            helperText={errores.nombreUsuario}
            slotProps={{ htmlInput: { maxLength: 80 } }}
          />
          <TextField
            size="small"
            label="Primer apellido"
            autoComplete="family-name"
            value={formulario.apaterno}
            onChange={actualizar('apaterno')}
            error={Boolean(errores.apaterno)}
            helperText={errores.apaterno}
            slotProps={{ htmlInput: { maxLength: 80 } }}
          />
          <TextField
            size="small"
            label="Segundo apellido"
            value={formulario.amaterno}
            onChange={actualizar('amaterno')}
            error={Boolean(errores.amaterno)}
            helperText={errores.amaterno}
            slotProps={{ htmlInput: { maxLength: 80 } }}
          />
          <TextField
            size="small"
            required
            label="Correo electrónico"
            type="email"
            autoComplete="email"
            value={formulario.correo}
            onChange={actualizar('correo')}
            error={Boolean(errores.correo)}
            helperText={errores.correo}
            slotProps={{ htmlInput: { maxLength: 254 } }}
            sx={sxCampo}
          />
        </Box>

        <Box sx={{ mt: 2 }}>
          <Dato
            etiqueta="Fecha de registro"
            valor={formatearFecha(usuario?.fechaRegistro)}
          />
        </Box>

        {aviso && (
          <Alert severity={aviso.tipo} sx={{ mt: 2 }}>
            {aviso.texto}
          </Alert>
        )}

        <Button
          type="submit"
          variant="contained"
          startIcon={<IconoCheck />}
          disabled={!hayCambios || guardando}
          sx={{ mt: 2, ...sxBoton }}
        >
          {guardando ? 'Guardando…' : 'Guardar cambios'}
        </Button>
      </Box>
    </TarjetaSeccion>
  )
}

export default FormularioPerfil
