import { describe, expect, it } from 'vitest'
import type { AdminPlan } from '../interfaces/plan.interface'
import {
    infraPara, PLANES_PROPUESTA, planesDelSistema, planesSinTope, proyectar, puntoDeEquilibrio, resumenPlan,
    SUPUESTOS_BASE, TARIFA_STRIPE as tarifa, tarifaDe,
} from './calculadora'

// Las cifras esperadas son las de docs/futuro/Planes-complementos-y-utilidad.docx, que usa 20 % en todos los meses.
const s = { ...SUPUESTOS_BASE, distPrimerPct: 20 }
const plan = (id: string) => PLANES_PROPUESTA.find((p) => p.id === id)!
const pct = (n: number | null) => Math.round(n! * 100)

describe('resumenPlan', () => {
    it('Local: lo que queda directo y con distribuidor y redes', () => {
        const r = resumenPlan(plan('LOCAL'), s, tarifa)
        expect(Math.round(r.tipico.consumo)).toBe(31)
        expect(Math.round(r.tipico.total)).toBe(106)
        expect(pct(r.margenDirecto)).toBe(88)
        expect(pct(r.margenTodo)).toBe(58)
        expect(Math.round(r.comisionPorCliente)).toBe(299)
        expect(Math.round(r.topeRedes)).toBe(654)
    })

    it('Multi con cupos llenos deja 14 %', () => {
        expect(pct(resumenPlan(plan('MULTI'), s, tarifa).margenPeor)).toBe(14)
    })

    it('un plan sin precio no tiene margen ni comisión de pasarela', () => {
        const r = resumenPlan({ ...plan('LOCAL'), precio: 0 }, s, tarifa)
        expect(r.margenDirecto).toBeNull()
        expect(r.tipico.pasarela).toBe(0)
    })
})

describe('proyectar', () => {
    it.each([
        [10, 773],
        [100, 23668],
        [1000, 247782],
    ])('con %i negocios la utilidad es %i', (n, utilidad) => {
        expect(Math.round(proyectar(n, PLANES_PROPUESTA, s, tarifa).utilidad)).toBe(utilidad)
    })

    it('una mezcla que no suma 100 se reparte en proporción', () => {
        const doble = PLANES_PROPUESTA.map((p) => ({ ...p, mezcla: p.mezcla * 2 }))
        expect(proyectar(100, doble, s, tarifa).utilidad).toBeCloseTo(proyectar(100, PLANES_PROPUESTA, s, tarifa).utilidad)
    })

    it('sin planes con clientes no hay ingreso de planes ni división entre cero', () => {
        const vacios = PLANES_PROPUESTA.map((p) => ({ ...p, mezcla: 0 }))
        const r = proyectar(10, vacios, { ...s, complementoPct: 0 }, tarifa)
        expect(r.ingreso).toBe(0)
        expect(r.margen).toBeNull()
    })
})

describe('puntoDeEquilibrio', () => {
    it('3 negocios sin redes y 8 con redes', () => {
        expect(puntoDeEquilibrio(PLANES_PROPUESTA, s, tarifa, false)).toBe(3)
        expect(puntoDeEquilibrio(PLANES_PROPUESTA, s, tarifa)).toBe(8)
    })

    it('es nulo si cada cliente pierde dinero', () => {
        expect(puntoDeEquilibrio(PLANES_PROPUESTA, { ...s, distPrimerPct: 100, distPct: 100, distClientesPct: 100 }, tarifa)).toBeNull()
    })
})

describe('comisión del primer pago', () => {
    it('30 y luego 20 da un promedio mayor que 20 parejo', () => {
        const base = resumenPlan(plan('LOCAL'), s, tarifa).comisionPorCliente
        const nueva = resumenPlan(plan('LOCAL'), SUPUESTOS_BASE, tarifa).comisionPorCliente
        expect(nueva / base).toBeCloseTo((30 + 20 * 5) / (20 * 6))
    })
})

describe('infraPara', () => {
    it('toma el primer escalón que alcanza y se queda en el último', () => {
        expect(infraPara(11, s.infra)).toBe(1100)
        expect(infraPara(5000, s.infra)).toBe(4400)
        expect(infraPara(5, [])).toBe(0)
    })
})

describe('planes del sistema', () => {
    const delSistema = (cambios: Partial<AdminPlan>): AdminPlan => ({
        id: 1, codigo: 'X', nombre: 'X', descripcion: null, precioMensual: 100, precioAnual: 1000, moneda: 'MXN',
        maxUsuarios: null, maxProductos: null, maxUbicaciones: null, maxSucursales: null, maxDispositivos: null, maxMensajesMes: 10,
        maxTicketsMes: 5, maxTimbresMes: null, modulos: [], stripePriceMensual: null, stripePriceAnual: null,
        cobrable: true, orden: 1, activo: true, visible: true, empresas: 0, updatedAt: '', ...cambios,
    })

    it('solo los que están a la venta, con la mezcla según sus empresas', () => {
        const planes = planesDelSistema([
            delSistema({ codigo: 'B', orden: 2, empresas: 1 }),
            delSistema({ codigo: 'A', orden: 1, empresas: 3 }),
            delSistema({ codigo: 'VIEJO', visible: false, empresas: 50 }),
        ])
        expect(planes.map((p) => [p.id, p.mezcla])).toEqual([['A', 75], ['B', 25]])
    })

    it('las facturas solo cuentan con el módulo, y sin tope se avisa', () => {
        const sinModulo = delSistema({ nombre: 'Sin', maxTimbresMes: 20 })
        const sinTope = delSistema({ nombre: 'Abierto', modulos: ['FACTURACION'] })
        expect(planesDelSistema([sinModulo])[0].facturas).toBe(0)
        expect(planesSinTope([sinModulo, sinTope])).toEqual(['Abierto'])
    })
})

describe('tarifaDe', () => {
    it('lo escrito en la calculadora gana a la tarifa guardada', () => {
        expect(tarifaDe(s, { porcentaje: 4, fijo: 5 })).toEqual({ porcentaje: 4, fijo: 5 })
        expect(tarifaDe({ ...s, pasarelaPct: 0 }, { porcentaje: 4, fijo: 5 })).toEqual({ porcentaje: 0, fijo: 5 })
    })
})
