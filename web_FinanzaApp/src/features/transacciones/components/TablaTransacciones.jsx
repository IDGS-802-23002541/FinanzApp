import {
  Button,
  Chip,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TablePagination,
  TableRow,
} from '@mui/material'
import { formatearFecha, formatearMonto } from '../../../utils/formato.js'

export default function TablaTransacciones({
  items,
  categoriaCartera,
  puedeEditar,
  paginacion,
  porPagina,
  onEditar,
  onEliminar,
  onPagina,
  onPorPagina,
}) {
  return (
    <>
      <TableContainer sx={{ mt: 2 }}>
        <Table size="small" sx={{ minWidth: 640 }}>
          <TableHead>
            <TableRow>
              <TableCell>Fecha</TableCell>
              <TableCell>Descripción</TableCell>
              <TableCell>Categoría</TableCell>
              <TableCell>Tipo</TableCell>
              <TableCell align="right">Monto</TableCell>
              <TableCell>Autor</TableCell>
              {puedeEditar && <TableCell align="right">Acciones</TableCell>}
            </TableRow>
          </TableHead>
          <TableBody>
            {items.length === 0 ? (
              <TableRow>
                <TableCell
                  colSpan={puedeEditar ? 7 : 6}
                  align="center"
                  sx={{ py: 4, color: 'var(--color-texto-secundario)' }}
                >
                  Sin transacciones.
                </TableCell>
              </TableRow>
            ) : (
              items.map((item) => (
                <TableRow key={item.idTransaccion} hover>
                  <TableCell>{formatearFecha(item.fecha)}</TableCell>
                  <TableCell>{item.descripcion || 'Sin descripción'}</TableCell>
                  <TableCell>{item.categoria?.nombre ?? '—'}</TableCell>
                  <TableCell>
                    <Chip
                      size="small"
                      label={
                        item.tipo === 'INGRESO'
                          ? categoriaCartera === 'Hogar'
                            ? 'Ingreso'
                            : 'Aportación'
                          : 'Gasto'
                      }
                      sx={{
                        fontWeight: 700,
                        backgroundColor:
                          item.tipo === 'INGRESO'
                            ? 'var(--color-superficie-suave)'
                            : 'var(--color-seleccion)',
                        color:
                          item.tipo === 'INGRESO'
                            ? 'var(--color-exito)'
                            : 'var(--color-error)',
                      }}
                    />
                  </TableCell>
                  <TableCell align="right" sx={{ fontWeight: 700 }}>
                    {formatearMonto(item.monto)}
                  </TableCell>
                  <TableCell>{item.autor?.nombre ?? '—'}</TableCell>
                  {puedeEditar && (
                    <TableCell align="right">
                      <Stack direction="row" spacing={0.5} sx={{ justifyContent: 'flex-end' }}>
                        <Button size="small" onClick={() => onEditar(item)}>
                          Editar
                        </Button>
                        <Button size="small" color="error" onClick={() => onEliminar(item)}>
                          Eliminar
                        </Button>
                      </Stack>
                    </TableCell>
                  )}
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </TableContainer>

      <TablePagination
        component="div"
        count={paginacion.total ?? 0}
        page={Math.max(0, (paginacion.pagina ?? 1) - 1)}
        rowsPerPage={porPagina}
        rowsPerPageOptions={[5, 10, 20]}
        onPageChange={(_evento, nuevaPagina) => onPagina(nuevaPagina + 1)}
        onRowsPerPageChange={(evento) => onPorPagina(Number(evento.target.value))}
        labelRowsPerPage="Filas por página"
      />
    </>
  )
}
