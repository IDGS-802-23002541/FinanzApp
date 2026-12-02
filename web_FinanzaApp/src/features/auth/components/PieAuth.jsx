import { Link, Typography } from '@mui/material'
import { Link as RouterLink } from 'react-router-dom'

export default function PieAuth({ texto, enlace, etiqueta }) {
  return (
    <Typography sx={{ mt: 4, textAlign: 'center', color: 'var(--color-texto-secundario)' }}>
      {texto}{' '}
      <Link component={RouterLink} to={enlace}>
        {etiqueta}
      </Link>
    </Typography>
  )
}
