import { z } from 'zod'
import { SUPUESTOS_BASE, type PlanSim, type Supuestos } from './calculadora'

export type FuentePlanes = 'PROPUESTA' | 'SISTEMA'

export interface EstadoCalculadora {
    fuente: FuentePlanes
    supuestos: Supuestos
    /** Lo que se cambió a mano en cada tabla de planes. */
    ediciones: Partial<Record<FuentePlanes, PlanSim[]>>
}

export const ESTADO_INICIAL: EstadoCalculadora = { fuente: 'PROPUESTA', supuestos: SUPUESTOS_BASE, ediciones: {} }

const CLAVE = 'adm_calculadora'
const n = z.number().nonnegative()

const planSchema = z.object({
    id: z.string(), nombre: z.string(), precio: n, mensajes: n, escaneos: n, facturas: n, mezcla: n,
})

const supuestosSchema = z
    .object({
        negocios: n, usoPct: n, anualPct: n, distPrimerPct: n, distPct: n, distMeses: n, distClientesPct: n, redesMinimo: n,
        redesPct: n, otrosFijos: n, infra: z.array(z.object({ hasta: n, costo: n })), complementoPct: n,
        complementoPrecio: n, complementoCosto: n, whatsappUsd: n, tipoCambio: n, costoEscaneo: n,
        costoTimbre: n, pasarelaPct: n.nullable(), pasarelaFijo: n.nullable(),
    })
    .partial()

const estadoSchema = z.object({
    fuente: z.enum(['PROPUESTA', 'SISTEMA']),
    supuestos: supuestosSchema,
    ediciones: z.object({ PROPUESTA: z.array(planSchema).optional(), SISTEMA: z.array(planSchema).optional() }),
})

export const leerEstado = (): EstadoCalculadora => {
    try {
        const guardado = estadoSchema.parse(JSON.parse(localStorage.getItem(CLAVE) ?? 'null'))
        return { ...guardado, supuestos: { ...SUPUESTOS_BASE, ...guardado.supuestos } }
    } catch {
        return ESTADO_INICIAL
    }
}

export const guardarEstado = (estado: EstadoCalculadora) => {
    try {
        localStorage.setItem(CLAVE, JSON.stringify(estado))
    } catch {
        // Sin almacenamiento la calculadora funciona igual; solo no recuerda.
    }
}
