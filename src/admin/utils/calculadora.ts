import type { AdminPlan } from '../interfaces/plan.interface'

export interface PlanSim {
    id: string
    nombre: string
    precio: number
    mensajes: number
    escaneos: number
    facturas: number
    /** Parte de los clientes, en %. */
    mezcla: number
}

export interface TramoInfra {
    hasta: number
    costo: number
}

export interface Supuestos {
    negocios: number
    usoPct: number
    anualPct: number
    distPrimerPct: number
    distPct: number
    distMeses: number
    distClientesPct: number
    redesMinimo: number
    redesPct: number
    otrosFijos: number
    infra: TramoInfra[]
    complementoPct: number
    complementoPrecio: number
    complementoCosto: number
    whatsappUsd: number
    tipoCambio: number
    costoEscaneo: number
    costoTimbre: number
    /** `null`: la tarifa de Stripe guardada en Finanzas. */
    pasarelaPct: number | null
    pasarelaFijo: number | null
}

export interface Tarifa {
    porcentaje: number
    fijo: number
}

export const TARIFA_STRIPE: Tarifa = { porcentaje: 3.6, fijo: 3 }
const IVA = 1.16
/** El año se cobra como diez meses. */
const MESES_REGALADOS = 2
export const ESCALAS = [10, 50, 100, 300, 1000]
const TOPE_EQUILIBRIO = 100_000

export const SUPUESTOS_BASE: Supuestos = {
    negocios: 100,
    usoPct: 35,
    anualPct: 30,
    distPrimerPct: 30,
    distPct: 20,
    distMeses: 6,
    distClientesPct: 30,
    redesMinimo: 1500,
    redesPct: 10,
    otrosFijos: 0,
    infra: [
        { hasta: 10, costo: 615 },
        { hasta: 50, costo: 1100 },
        { hasta: 100, costo: 1550 },
        { hasta: 300, costo: 2400 },
        { hasta: 1000, costo: 4400 },
    ],
    complementoPct: 20,
    complementoPrecio: 180,
    complementoCosto: 12.75,
    whatsappUsd: 0.0085,
    tipoCambio: 19,
    costoEscaneo: 0.1,
    costoTimbre: 2,
    pasarelaPct: null,
    pasarelaFijo: null,
}

export const PLANES_PROPUESTA: PlanSim[] = [
    { id: 'INICIAL', nombre: 'Inicial', precio: 129, mensajes: 50, escaneos: 10, facturas: 3, mezcla: 30 },
    { id: 'LOCAL', nombre: 'Local', precio: 249, mensajes: 100, escaneos: 30, facturas: 15, mezcla: 40 },
    { id: 'NEGOCIO', nombre: 'Negocio', precio: 549, mensajes: 500, escaneos: 150, facturas: 40, mezcla: 24 },
    { id: 'MULTI', nombre: 'Multi', precio: 1299, mensajes: 2000, escaneos: 500, facturas: 150, mezcla: 6 },
]

const planesALaVenta = (planes: AdminPlan[]) =>
    planes.filter((p) => p.activo && p.visible).sort((a, b) => a.orden - b.orden)

const conFacturas = (p: AdminPlan) => p.modulos.includes('FACTURACION')

/** Los planes a la venta; la mezcla sale de cuántas empresas hay en cada uno. */
export const planesDelSistema = (planes: AdminPlan[]): PlanSim[] => {
    const venta = planesALaVenta(planes)
    const empresas = venta.reduce((suma, p) => suma + p.empresas, 0)
    return venta.map((p) => ({
        id: p.codigo,
        nombre: p.nombre,
        precio: p.precioMensual,
        mensajes: p.maxMensajesMes ?? 0,
        escaneos: p.maxTicketsMes ?? 0,
        facturas: conFacturas(p) ? (p.maxTimbresMes ?? 0) : 0,
        mezcla: Math.round((empresas > 0 ? p.empresas / empresas : 1 / venta.length) * 1000) / 10,
    }))
}

/** Planes con algún cupo sin tope: la calculadora los cuenta en 0 hasta que se escriba uno. */
export const planesSinTope = (planes: AdminPlan[]): string[] =>
    planesALaVenta(planes)
        .filter((p) => p.maxMensajesMes === null || p.maxTicketsMes === null || (conFacturas(p) && p.maxTimbresMes === null))
        .map((p) => p.nombre)

export const tarifaDe = (s: Supuestos, guardada: Tarifa = TARIFA_STRIPE): Tarifa => ({
    porcentaje: s.pasarelaPct ?? guardada.porcentaje,
    fijo: s.pasarelaFijo ?? guardada.fijo,
})

/** El primer mes paga distinto: esto es el promedio de los meses con comisión. */
const comisionMedia = (s: Supuestos) =>
    s.distMeses > 0 ? (s.distPrimerPct + s.distPct * (s.distMeses - 1)) / s.distMeses : 0

export const costoPlan = (plan: PlanSim, s: Supuestos, tarifa: Tarifa, usoPct = s.usoPct) => {
    const uso = usoPct / 100
    const pasarela = plan.precio > 0 ? ((plan.precio * tarifa.porcentaje) / 100 + tarifa.fijo) * IVA : 0
    const whatsapp = plan.mensajes * s.whatsappUsd * s.tipoCambio * uso
    const iaFacturas = (plan.escaneos * s.costoEscaneo + plan.facturas * s.costoTimbre) * uso
    const consumo = pasarela + whatsapp + iaFacturas
    const distribuidor = (plan.precio * comisionMedia(s)) / 100
    const redes = (plan.precio * s.redesPct) / 100
    return { pasarela, whatsapp, iaFacturas, consumo, distribuidor, redes, total: consumo + distribuidor + redes }
}

export const resumenPlan = (plan: PlanSim, s: Supuestos, tarifa: Tarifa) => {
    const tipico = costoPlan(plan, s, tarifa)
    const lleno = costoPlan(plan, s, tarifa, 100)
    const margen = (costo: number) => (plan.precio > 0 ? 1 - costo / plan.precio : null)
    return {
        plan,
        tipico,
        margenDirecto: margen(tipico.consumo),
        quedaDirecto: plan.precio - tipico.consumo,
        margenTodo: margen(tipico.total),
        quedaTodo: plan.precio - tipico.total,
        margenPeor: margen(lleno.total),
        comisionPorCliente: tipico.distribuidor * s.distMeses,
        // Lo que el cliente deja en tres meses vendido directo.
        topeRedes: Math.max(0, 3 * (plan.precio - tipico.consumo)),
    }
}

export const sumaMezcla = (planes: PlanSim[]) => planes.reduce((suma, p) => suma + p.mezcla, 0)

export const infraPara = (negocios: number, tramos: TramoInfra[]): number => {
    const orden = [...tramos].sort((a, b) => a.hasta - b.hasta)
    return (orden.find((t) => negocios <= t.hasta) ?? orden.at(-1))?.costo ?? 0
}

export const proyectar = (negocios: number, planes: PlanSim[], s: Supuestos, tarifa: Tarifa) => {
    const total = sumaMezcla(planes)
    const promedio = (valor: (p: PlanSim) => number) =>
        total > 0 ? planes.reduce((suma, p) => suma + (valor(p) * p.mezcla) / total, 0) : 0

    const porPlan = (1 - ((s.anualPct / 100) * MESES_REGALADOS) / 12) * promedio((p) => p.precio)
    const complementos = s.complementoPct / 100

    const ingreso = negocios * (porPlan + complementos * s.complementoPrecio)
    const consumos =
        negocios * (promedio((p) => costoPlan(p, s, tarifa).consumo) + complementos * s.complementoCosto)
    const distribuidor = negocios * porPlan * (s.distClientesPct / 100) * (comisionMedia(s) / 100)
    const redes = Math.max(s.redesMinimo, (ingreso * s.redesPct) / 100)
    const infra = infraPara(negocios, s.infra)
    const costos = infra + consumos + distribuidor + redes + s.otrosFijos
    const utilidad = ingreso - costos

    return {
        negocios,
        ingreso,
        infra,
        consumos,
        distribuidor,
        redes,
        otros: s.otrosFijos,
        costos,
        utilidad,
        margen: ingreso > 0 ? utilidad / ingreso : null,
    }
}

export type Proyeccion = ReturnType<typeof proyectar>

/** Con cuántos negocios deja de perder; `null` si no llega. */
export const puntoDeEquilibrio = (planes: PlanSim[], s: Supuestos, tarifa: Tarifa, conRedes = true): number | null => {
    const supuestos = conRedes ? s : { ...s, redesMinimo: 0, redesPct: 0 }
    for (let n = 1; n <= TOPE_EQUILIBRIO; n++) {
        if (proyectar(n, planes, supuestos, tarifa).utilidad >= 0) return n
    }
    return null
}
