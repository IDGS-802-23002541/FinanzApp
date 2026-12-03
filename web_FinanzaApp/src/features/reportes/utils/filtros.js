import { fechasDePreset } from '../../../utils/formato.js'

export const idPeriodoDePreset = (preset) =>
  preset.startsWith('periodo:') ? preset.slice('periodo:'.length) : ''

export function construirFiltros(filtros) {
  const periodoId = idPeriodoDePreset(filtros.preset)
  if (periodoId) {
    return { ...filtros, periodoId, fechaInicio: '', fechaFin: '' }
  }

  const rango = fechasDePreset(filtros.preset)
  return {
    ...filtros,
    periodoId: '',
    fechaInicio: rango?.desde ?? '',
    fechaFin: rango?.hasta ?? '',
  }
}
