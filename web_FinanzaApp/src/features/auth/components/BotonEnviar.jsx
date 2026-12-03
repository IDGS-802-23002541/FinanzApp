import { Button } from '@mui/material'
import { IconoFlechaDerecha } from '../../../components/ui/Iconos.jsx'

export default function BotonEnviar({ enviando, texto, textoEnviando }) {
  return (
    <Button
      type="submit"
      variant="contained"
      fullWidth
      disabled={enviando}
      endIcon={<IconoFlechaDerecha />}
      sx={{ mt: 3 }}
    >
      {enviando ? textoEnviando : texto}
    </Button>
  )
}
