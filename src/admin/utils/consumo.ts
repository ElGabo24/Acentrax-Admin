import type { ConsumoEmpresa, ConsumoPlataforma, Cupo, TarifasPlataforma } from '../interfaces/consumo.interface'
import { costoPlan, TARIFA_STRIPE, type Supuestos } from './calculadora'

export const consumoDe = (e: ConsumoEmpresa) => e.costoMensajes + e.costoIa + e.costoTimbres

/** Lo que la calculadora esperaría que gastara esa empresa, con su uso supuesto. Un cupo sin tope cuenta en cero. */
export const calculadoDe = (e: ConsumoEmpresa, tarifas: TarifasPlataforma, supuestos: Supuestos) => {
    const costo = costoPlan(
        {
            id: e.planCodigo ?? '', nombre: e.planNombre ?? '', precio: e.precioMensual ?? 0, mezcla: 0,
            mensajes: e.mensajes.incluidos ?? 0, escaneos: e.lecturasIa.incluidos ?? 0, facturas: e.timbres.incluidos ?? 0,
        },
        { ...supuestos, whatsappUsd: tarifas.whatsappUsd, tipoCambio: tarifas.tipoCambio, costoTimbre: tarifas.costoTimbre },
        TARIFA_STRIPE
    )
    return costo.whatsapp + costo.iaFacturas
}

/** Parte del cupo usada entre todas; `null` si ninguna tiene un cupo con tope mayor que cero. */
export const usoDe = (cupos: Cupo[]): number | null => {
    const conTope = cupos.filter((c) => (c.incluidos ?? 0) > 0)
    const incluidos = conTope.reduce((suma, c) => suma + c.incluidos!, 0)
    return incluidos > 0 ? conTope.reduce((suma, c) => suma + c.usados, 0) / incluidos : null
}

export const resumirPorPlan = (empresas: ConsumoEmpresa[], tarifas: TarifasPlataforma, supuestos: Supuestos) => {
    const grupos = new Map<string, ConsumoEmpresa[]>()
    for (const e of empresas) {
        if (e.planCodigo) grupos.set(e.planCodigo, [...(grupos.get(e.planCodigo) ?? []), e])
    }
    return [...grupos.entries()]
        .map(([codigo, suyas]) => {
            const media = (valor: (e: ConsumoEmpresa) => number) => suyas.reduce((s, e) => s + valor(e), 0) / suyas.length
            return {
                codigo,
                nombre: suyas[0].planNombre ?? codigo,
                precio: suyas[0].precioMensual ?? 0,
                empresas: suyas.length,
                usoMensajes: usoDe(suyas.map((e) => e.mensajes)),
                usoLecturas: usoDe(suyas.map((e) => e.lecturasIa)),
                usoTimbres: usoDe(suyas.map((e) => e.timbres)),
                real: media(consumoDe),
                calculado: media((e) => calculadoDe(e, tarifas, supuestos)),
            }
        })
        .sort((a, b) => a.precio - b.precio)
}

/** Los últimos `n` meses como `yyyy-MM`, del actual hacia atrás. */
export const ultimosMeses = (hoy: Date, n: number): string[] =>
    Array.from({ length: n }, (_, i) => {
        const d = new Date(hoy.getFullYear(), hoy.getMonth() - i, 1)
        return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`
    })

/** En qué se va lo cobrado, en el orden en que se descuenta. */
export const repartoDe = (t: ConsumoPlataforma['totales']) =>
    [
        { clave: 'stripe', nombre: 'Stripe (estimado)', monto: t.comisionPasarela },
        { clave: 'whatsapp', nombre: 'WhatsApp', monto: t.costoMensajes },
        { clave: 'ia', nombre: 'Lecturas con IA', monto: t.costoIa },
        { clave: 'timbres', nombre: 'Timbres', monto: t.costoTimbres },
        { clave: 'distribuidores', nombre: 'Distribuidores', monto: t.comisionDistribuidor },
    ].map((r) => ({ ...r, parte: t.ingreso > 0 ? r.monto / t.ingreso : 0 }))
