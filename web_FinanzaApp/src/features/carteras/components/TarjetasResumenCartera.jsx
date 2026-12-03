import { Box } from '@mui/material'
import TarjetaResumen from './TarjetaResumen.jsx'
import {
  IconoArchivo,
  IconoCartera,
  IconoEstrella,
  IconoPersonas,
} from '../../../components/ui/Iconos.jsx'

export default function TarjetasResumenCartera({
  esHogar,
  presupuestoInicial,
  ingresos,
  gastos,
  disponible,
}) {
  return (
    <Box
      sx={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
        gap: 2,
      }}
    >
      {esHogar ? (
        <TarjetaResumen
          etiqueta="Ingresos"
          monto={ingresos}
          Icono={IconoCartera}
          fondo="var(--color-superficie-suave)"
        />
      ) : (
        <>
          <TarjetaResumen
            etiqueta="Presupuesto"
            monto={presupuestoInicial}
            Icono={IconoCartera}
            fondo="var(--color-superficie-suave)"
          />
          <TarjetaResumen
            etiqueta="Aportado"
            monto={ingresos}
            Icono={IconoPersonas}
            fondo="var(--color-seleccion)"
          />
        </>
      )}
      <TarjetaResumen
        etiqueta="Gastado"
        monto={gastos}
        Icono={IconoArchivo}
        fondo="var(--color-seleccion)"
      />
      <TarjetaResumen
        etiqueta="Disponible"
        monto={disponible}
        Icono={IconoEstrella}
        fondo="var(--color-acento)"
        colorIcono="var(--paleta-petroleo)"
      />
    </Box>
  )
}
