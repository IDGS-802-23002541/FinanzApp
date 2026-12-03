import { Box, Button, InputAdornment, TextField } from '@mui/material'
import {
  IconoArchivo,
  IconoBuscar,
  IconoCartera,
  IconoCasa,
  IconoCheck,
  IconoEstrella,
  IconoOtro,
  IconoPin,
} from '../../../components/ui/Iconos.jsx'
import {
  sxBotonContorneado,
  sxBotonPrimario,
  sxChip,
} from '../estilos.js'

const FILTROS_TIPO = [
  { texto: 'Todas', tipo: '' },
  { texto: 'Hogar', tipo: 'HOGAR', Icono: IconoCasa },
  { texto: 'Viaje', tipo: 'VIAJE', Icono: IconoPin },
  { texto: 'Evento', tipo: 'EVENTO', Icono: IconoEstrella },
  { texto: 'Otro', tipo: 'OTRO', Icono: IconoOtro },
]

export default function FiltrosCarteras({
  filtros,
  texto,
  totales,
  hayFiltros,
  onTexto,
  onCambiarTipo,
  onAlternarRol,
  onAlternarEstado,
  onLimpiar,
}) {
  const pestanas = [
    { texto: 'Mis carteras', rol: 'PROPIETARIO', total: totales?.propias },
    { texto: 'Compartidas', rol: 'COLABORADOR', total: totales?.compartidas },
  ]

  return (
    <>
      <Box
        sx={{
          width: '100%',
          maxWidth: 560,
          p: 0.75,
          display: 'flex',
          gap: 0.75,
          borderRadius: 'var(--radio-pill)',
          backgroundColor: 'var(--color-superficie-suave)',
        }}
      >
        {pestanas.map((pestana) => {
          const activa = filtros.rol === pestana.rol

          return (
            <Button
              key={pestana.rol}
              startIcon={<IconoCartera sx={{ fontSize: 16 }} />}
              onClick={() => onAlternarRol(pestana.rol)}
              sx={{
                flex: 1,
                height: 'var(--altura-control-md)',
                gap: 1,
                px: { xs: 0.5, sm: 2 },
                borderRadius: 'var(--radio-pill)',
                textTransform: 'none',
                fontWeight: 700,
                fontSize: { xs: '0.8125rem', sm: '0.85rem' },
                whiteSpace: 'nowrap',
                backgroundColor: activa
                  ? 'var(--color-superficie)'
                  : 'transparent',
                color: activa
                  ? 'var(--color-texto)'
                  : 'var(--color-texto-terciario)',
                boxShadow: activa ? '0 1px 1px rgba(0, 0, 0, 0.08)' : 'none',
                '&:hover': { backgroundColor: 'var(--color-superficie)' },
              }}
            >
              {pestana.texto}
              {pestana.total !== undefined && (
                <Box
                  component="span"
                  sx={{
                    px: 1,
                    py: 0.25,
                    borderRadius: 'var(--radio-pill)',
                    fontSize: '0.6875rem',
                    fontWeight: 800,
                    backgroundColor: activa
                      ? 'var(--color-acento)'
                      : 'var(--color-borde)',
                    color: activa
                      ? 'var(--color-primario)'
                      : 'var(--color-texto-secundario)',
                  }}
                >
                  {pestana.total}
                </Box>
              )}
            </Button>
          )
        })}
      </Box>

      <Box
        sx={{
          display: 'flex',
          flexWrap: 'wrap',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: 2,
        }}
      >
        <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1 }}>
          {FILTROS_TIPO.filter(
            (filtro) =>
              filtro.tipo === '' ||
              !totales?.tipos ||
              totales.tipos.includes(filtro.tipo),
          ).map((filtro) => {
            const Icono = filtro.Icono
            const activo = filtros.tipo === filtro.tipo

            return (
              <Button
                key={filtro.texto}
                startIcon={Icono ? <Icono sx={{ fontSize: 14 }} /> : undefined}
                onClick={() => onCambiarTipo(filtro.tipo)}
                sx={{
                  ...sxChip,
                  border: '1px solid',
                  borderColor: activo
                    ? 'var(--color-primario)'
                    : 'var(--color-borde)',
                  backgroundColor: activo
                    ? 'var(--color-primario)'
                    : 'var(--color-superficie)',
                  color: activo
                    ? 'var(--color-sobre-primario)'
                    : 'var(--color-texto-secundario)',
                }}
              >
                {filtro.texto}
              </Button>
            )
          })}
        </Box>

        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, flexWrap: 'wrap' }}>
          <Button
            size="small"
            variant={filtros.estado === 'ARCHIVADA' ? 'contained' : 'outlined'}
            startIcon={<IconoArchivo sx={{ fontSize: 15 }} />}
            onClick={() => onAlternarEstado('ARCHIVADA')}
            sx={filtros.estado === 'ARCHIVADA' ? sxBotonPrimario : sxBotonContorneado}
          >
            Inactivas
          </Button>
          <Button
            size="small"
            variant={filtros.estado === 'FINALIZADA' ? 'contained' : 'outlined'}
            startIcon={<IconoCheck sx={{ fontSize: 15 }} />}
            onClick={() => onAlternarEstado('FINALIZADA')}
            sx={filtros.estado === 'FINALIZADA' ? sxBotonPrimario : sxBotonContorneado}
          >
            Finalizadas
          </Button>
          <TextField
            size="small"
            placeholder="Buscar cartera…"
            value={texto}
            onChange={(evento) => onTexto(evento.target.value)}
            sx={{
              width: { xs: '100%', sm: 260 },
              maxWidth: 288,
              '& .MuiOutlinedInput-root': { minHeight: 40 },
            }}
            slotProps={{
              input: {
                startAdornment: (
                  <InputAdornment position="start">
                    <IconoBuscar sx={{ fontSize: 16 }} />
                  </InputAdornment>
                ),
              },
            }}
          />

          {hayFiltros && (
            <Button
              onClick={onLimpiar}
              sx={{
                ...sxChip,
                border: '1px solid var(--color-borde)',
                backgroundColor: 'var(--color-superficie)',
                color: 'var(--color-texto-secundario)',
              }}
            >
              Limpiar
            </Button>
          )}
        </Box>
      </Box>
    </>
  )
}
