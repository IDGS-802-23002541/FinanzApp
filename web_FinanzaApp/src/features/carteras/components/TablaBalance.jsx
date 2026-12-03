import {
  Box,
  Paper,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableRow,
  Typography,
} from '@mui/material'

export default function TablaBalance({ titulo, columnas, filas, vacio }) {
  return (
    <Paper
      elevation={0}
      sx={{
        p: 2.5,
        border: '1px solid var(--color-borde)',
        borderRadius: 'var(--radio-lg)',
      }}
    >
      <Typography variant="subtitle2" sx={{ fontWeight: 700 }}>
        {titulo}
      </Typography>

      {filas.length === 0 ? (
        <Typography sx={{ mt: 2, color: 'var(--color-texto-secundario)' }}>
          {vacio}
        </Typography>
      ) : (
        <Box sx={{ mt: 1.5, overflowX: 'auto' }}>
          <Table size="small">
            <TableHead>
              <TableRow>
                {columnas.map((columna) => (
                  <TableCell key={columna.clave} align={columna.alineacion ?? 'left'}>
                    {columna.titulo}
                  </TableCell>
                ))}
              </TableRow>
            </TableHead>
            <TableBody>
              {filas.map((fila) => (
                <TableRow key={fila.clave}>
                  {columnas.map((columna) => (
                    <TableCell key={columna.clave} align={columna.alineacion ?? 'left'}>
                      {columna.formato ? columna.formato(fila[columna.clave]) : fila[columna.clave]}
                    </TableCell>
                  ))}
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </Box>
      )}
    </Paper>
  )
}
