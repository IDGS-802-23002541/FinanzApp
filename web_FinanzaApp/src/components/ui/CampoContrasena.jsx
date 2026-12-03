import PropTypes from 'prop-types'
import { useState } from 'react'
import { IconButton, InputAdornment, TextField } from '@mui/material'
import { IconoVisibilidad, IconoVisibilidadOculto } from './Iconos.jsx'

// Campo de contraseña con botón para mostrar u ocultar el texto.
function CampoContrasena({
  label,
  value,
  onChange,
  error,
  helperText,
  autoComplete,
  size,
  required,
}) {
  const [visible, setVisible] = useState(false)

  return (
    <TextField
      required={required}
      label={label}
      type={visible ? 'text' : 'password'}
      autoComplete={autoComplete}
      size={size}
      value={value}
      onChange={onChange}
      error={error}
      helperText={helperText}
      slotProps={{
        input: {
          endAdornment: (
            <InputAdornment position="end">
              <IconButton
                onClick={() => setVisible((valor) => !valor)}
                edge="end"
                aria-label={visible ? 'Ocultar contraseña' : 'Mostrar contraseña'}
              >
                {visible ? <IconoVisibilidadOculto /> : <IconoVisibilidad />}
              </IconButton>
            </InputAdornment>
          ),
        },
      }}
    />
  )
}

CampoContrasena.propTypes = {
  label: PropTypes.string.isRequired,
  value: PropTypes.string.isRequired,
  onChange: PropTypes.func.isRequired,
  error: PropTypes.bool,
  helperText: PropTypes.string,
  autoComplete: PropTypes.string,
  size: PropTypes.oneOf(['small', 'medium']),
  required: PropTypes.bool,
}

export default CampoContrasena
