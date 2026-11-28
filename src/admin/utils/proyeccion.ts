import type { ProyeccionGastos } from '../interfaces/finanzas.interface'
import type { CategoriaCosto } from '../interfaces/costo.interface'
import { CATEGORIA_LABEL, mesLabel } from './formato'

/** En qué meses cae un concepto: "Cada mes", "mar 2027" o "mar 2027 a oct 2027". */
export const cuandoCae = (montos: number[], meses: string[]): string => {
    const con = montos.flatMap((monto, i) => (monto > 0 ? [i] : []))
    if (con.length === 0) return '—'
    if (con.length === meses.length) return 'Cada mes'
    const primero = con[0]
    const ultimo = con[con.length - 1]
    if (con.length === 1) return mesLabel(meses[primero])
    const seguidos = ultimo - primero + 1 === con.length
    return seguidos ? `${mesLabel(meses[primero])} a ${mesLabel(meses[ultimo])}` : `${con.length} meses`
}

export const resumirProyeccion = ({ meses, total }: ProyeccionGastos) => {
    const categorias = (Object.keys(CATEGORIA_LABEL) as CategoriaCosto[]).filter((c) =>
        meses.some((m) => m.porCategoria[c] !== undefined)
    )
    return {
        categorias,
        totalPorCategoria: Object.fromEntries(
            categorias.map((c) => [c, meses.reduce((suma, m) => suma + (m.porCategoria[c] ?? 0), 0)])
        ) as Partial<Record<CategoriaCosto, number>>,
        promedio: meses.length > 0 ? total / meses.length : 0,
        /** El primero de los meses con más gasto. */
        mayor: meses.reduce((a, b) => (b.total > a.total ? b : a), meses[0]),
    }
}
