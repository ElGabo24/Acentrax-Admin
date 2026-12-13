import type { CategoriaCosto } from './costo.interface'

export interface FinanzasMes {
    /** `yyyy-MM`. */
    mes: string
    ingresoBruto: number
    comisionEstimada: number
    gastosOperativos: number
    utilidadNeta: number
    pagos: number
    /** La cifra de ese mes está por debajo de la realidad (falta una tarifa, o un pago en otra moneda). */
    estimacionIncompleta: boolean
}

export interface FinanzasTotales {
    ingresoBruto: number
    comisionEstimada: number
    gastosOperativos: number
    utilidadNeta: number
    pagos: number
}

export interface Finanzas {
    desde: string
    hasta: string
    agrupar: string
    meses: FinanzasMes[]
    totales: FinanzasTotales
    estimacionIncompleta: boolean
    advertencia: string
}

export interface ProyeccionMes {
    /** `yyyy-MM`. */
    mes: string
    total: number
    /** Solo las categorías con gasto ese mes. */
    porCategoria: Partial<Record<CategoriaCosto, number>>
}

export interface ProyeccionConcepto {
    concepto: string
    categoria: CategoriaCosto
    /** Un monto por cada mes de la proyección, en el mismo orden. */
    montos: number[]
    total: number
}

/** `GET /admin/finanzas/proyeccion`: los gastos anotados desde el mes en curso. */
export interface ProyeccionGastos {
    desde: string
    hasta: string
    meses: ProyeccionMes[]
    conceptos: ProyeccionConcepto[]
    total: number
}
