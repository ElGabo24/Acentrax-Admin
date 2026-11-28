import type { CostoOperativo } from '../interfaces/costo.interface'
import { aFechaIso } from './formato'

/** Un recurrente que empezó antes de este mes ya pesó en meses anteriores. */
export const tieneMesesCerrados = (costo: Pick<CostoOperativo, 'recurrente' | 'fecha'>, hoy = new Date()): boolean =>
    costo.recurrente && costo.fecha < `${aFechaIso(hoy).slice(0, 7)}-01`
