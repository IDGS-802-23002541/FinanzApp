import { Box, Paper, Skeleton, Stack, TableCell, TableRow } from '@mui/material'

const sxBloque = { backgroundColor: 'var(--color-superficie-suave)' }

function TarjetaEsqueleto() {
  return (
    <Paper
      elevation={0}
      sx={{
        p: 2,
        border: '1px solid var(--color-borde)',
        borderRadius: 'var(--radio-lg)',
      }}
    >
      <Skeleton variant="text" width="55%" sx={sxBloque} />
      <Skeleton
        variant="rounded"
        width={72}
        height={32}
        sx={{ ...sxBloque, mt: 1 }}
      />
      <Skeleton variant="text" width="80%" sx={{ ...sxBloque, mt: 0.5 }} />
    </Paper>
  )
}

// Filas de esqueleto para una tabla que ya tiene su TableHead visible.
export function FilasTablaCargando({ filas = 5, columnas = 4 }) {
  return Array.from({ length: filas }).map((_, indiceFila) => (
    <TableRow key={indiceFila}>
      {Array.from({ length: columnas }).map((_, indiceColumna) => (
        <TableCell key={indiceColumna}>
          <Skeleton
            variant="text"
            width={indiceColumna === 0 ? 56 : '85%'}
            sx={sxBloque}
          />
        </TableCell>
      ))}
    </TableRow>
  ))
}

// Estados de carga con la forma del contenido: tabla, tarjetas, lista,
// detalle o formulario. Evita el spinner centrado que deja la pantalla vacía.
export default function Cargando({
  variante = 'detalle',
  filas = 5,
  columnas = 4,
  tarjetas = 3,
}) {
  if (variante === 'tabla') {
    return (
      <Paper
        elevation={0}
        sx={{
          border: '1px solid var(--color-borde)',
          borderRadius: 'var(--radio-lg)',
          overflow: 'hidden',
        }}
      >
        <Box
          sx={{
            display: 'grid',
            gridTemplateColumns: `repeat(${columnas}, minmax(0, 1fr))`,
            gap: 2,
            px: 2,
            py: 1.5,
            backgroundColor: 'var(--color-superficie-suave)',
          }}
        >
          {Array.from({ length: columnas }).map((_, indice) => (
            <Skeleton
              key={indice}
              variant="text"
              width="60%"
              sx={{ backgroundColor: 'var(--color-borde)' }}
            />
          ))}
        </Box>
        <Stack spacing={1.5} sx={{ p: 2 }}>
          {Array.from({ length: filas }).map((_, indiceFila) => (
            <Box
              key={indiceFila}
              sx={{
                display: 'grid',
                gridTemplateColumns: `repeat(${columnas}, minmax(0, 1fr))`,
                gap: 2,
              }}
            >
              {Array.from({ length: columnas }).map((_, indiceColumna) => (
                <Skeleton
                  key={indiceColumna}
                  variant="text"
                  width={indiceColumna === 0 ? '50%' : '85%'}
                  sx={sxBloque}
                />
              ))}
            </Box>
          ))}
        </Stack>
      </Paper>
    )
  }

  if (variante === 'tarjetas') {
    return (
      <Box
        sx={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fill, minmax(min(220px, 100%), 1fr))',
          gap: 2,
        }}
      >
        {Array.from({ length: tarjetas }).map((_, indice) => (
          <TarjetaEsqueleto key={indice} />
        ))}
      </Box>
    )
  }

  if (variante === 'lista') {
    return (
      <Stack spacing={1.5}>
        {Array.from({ length: filas }).map((_, indice) => (
          <Paper
            key={indice}
            elevation={0}
            sx={{
              p: 2,
              border: '1px solid var(--color-borde)',
              borderRadius: 'var(--radio-md)',
            }}
          >
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
              <Skeleton variant="circular" width={40} height={40} sx={sxBloque} />
              <Box sx={{ flex: 1, minWidth: 0 }}>
                <Skeleton variant="text" width="45%" sx={sxBloque} />
                <Skeleton variant="text" width="70%" sx={sxBloque} />
              </Box>
            </Box>
          </Paper>
        ))}
      </Stack>
    )
  }

  if (variante === 'formulario') {
    return (
      <Stack spacing={2}>
        {Array.from({ length: filas }).map((_, indice) => (
          <Skeleton
            key={indice}
            variant="rounded"
            height={40}
            sx={{ ...sxBloque, borderRadius: 'var(--radio-md)' }}
          />
        ))}
      </Stack>
    )
  }

  return (
    <Stack spacing={2}>
      <Paper
        elevation={0}
        sx={{
          p: 2.5,
          border: '1px solid var(--color-borde)',
          borderRadius: 'var(--radio-lg)',
        }}
      >
        <Skeleton variant="text" width="40%" sx={sxBloque} />
        <Skeleton variant="text" width="75%" sx={sxBloque} />
        <Skeleton
          variant="rounded"
          width="30%"
          height={36}
          sx={{ ...sxBloque, mt: 1.5 }}
        />
      </Paper>
      <Box
        sx={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fill, minmax(min(220px, 100%), 1fr))',
          gap: 2,
        }}
      >
        {Array.from({ length: tarjetas }).map((_, indice) => (
          <TarjetaEsqueleto key={indice} />
        ))}
      </Box>
    </Stack>
  )
}
