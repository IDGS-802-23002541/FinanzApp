export const ETIQUETAS_TIPO = {
  HOGAR: 'Hogar',
  VIAJE: 'Viaje',
  EVENTO: 'Evento',
  OTRO: 'Otro',
}

export const ORDEN_TIPOS = ['HOGAR', 'VIAJE', 'EVENTO', 'OTRO']

export const PRESETS = [
  { valor: 'mes', etiqueta: 'Último mes' },
  { valor: '3m', etiqueta: 'Últimos 3 meses' },
  { valor: '6m', etiqueta: 'Últimos 6 meses' },
  { valor: 'personalizado', etiqueta: 'Personalizado' },
]

export const FILTROS_INICIALES = {
  tipo: '',
  carteraId: '',
  preset: '',
  fechaInicio: '',
  fechaFin: '',
}
