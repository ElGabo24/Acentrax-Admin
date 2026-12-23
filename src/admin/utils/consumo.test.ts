import { describe, expect, it } from 'vitest'
import type { ConsumoEmpresa, TarifasPlataforma } from '../interfaces/consumo.interface'
import { SUPUESTOS_BASE } from './calculadora'
import { calculadoDe, repartoDe, resumirPorPlan, ultimosMeses, usoDe } from './consumo'

const tarifas: TarifasPlataforma = {
    whatsappUsd: 0.01, tipoCambio: 20, distribuidorPorcentaje: 20, distribuidorMeses: 6, distribuidorPrimerPorcentaje: 30, costoTimbre: 2, updatedAt: '',
}

const empresa = (cambios: Partial<ConsumoEmpresa>): ConsumoEmpresa => ({
    empresaId: 1, nombre: 'Lety', estado: 'ACTIVA', planCodigo: 'LOCAL', planNombre: 'Local', precioMensual: 249,
    mensajes: { usados: 40, incluidos: 100 }, lecturasIa: { usados: 3, incluidos: 30 }, timbres: { usados: 0, incluidos: 0 },
    ingreso: 249, comisionPasarela: 12, costoMensajes: 8, costoIa: 1, costoTimbres: 0, comisionDistribuidor: 0, queda: 228,
    distribuidor: null, ...cambios,
})

describe('usoDe', () => {
    it('suma usados entre incluidos e ignora los cupos sin tope o en cero', () => {
        expect(usoDe([{ usados: 40, incluidos: 100 }, { usados: 60, incluidos: 100 }, { usados: 999, incluidos: null }])).toBe(0.5)
        expect(usoDe([{ usados: 5, incluidos: 0 }])).toBeNull()
    })
})

describe('calculadoDe', () => {
    it('usa las tarifas del servidor con el uso supuesto de la calculadora', () => {
        // 100 mensajes * 0.20 * 35 % + 30 lecturas * 0.10 * 35 %
        expect(calculadoDe(empresa({}), tarifas, SUPUESTOS_BASE)).toBeCloseTo(7 + 1.05)
    })
})

describe('resumirPorPlan', () => {
    it('promedia por empresa, ordena por precio y salta a las que no tienen plan', () => {
        const r = resumirPorPlan(
            [
                empresa({ empresaId: 1 }),
                empresa({ empresaId: 2, costoMensajes: 0, costoIa: 0, mensajes: { usados: 0, incluidos: 100 } }),
                empresa({ empresaId: 3, planCodigo: 'INICIAL', planNombre: 'Inicial', precioMensual: 129 }),
                empresa({ empresaId: 4, planCodigo: null }),
            ],
            tarifas,
            SUPUESTOS_BASE
        )
        expect(r.map((p) => [p.codigo, p.empresas])).toEqual([['INICIAL', 1], ['LOCAL', 2]])
        expect(r[1].real).toBe(4.5)
        expect(r[1].usoMensajes).toBe(0.2)
        expect(r[1].usoTimbres).toBeNull()
    })
})

describe('ultimosMeses', () => {
    it('cruza el año', () => {
        expect(ultimosMeses(new Date(2027, 0, 31), 3)).toEqual(['2027-01', '2026-12', '2026-11'])
    })
})

describe('repartoDe', () => {
    const totales = {
        ingreso: 200, comisionPasarela: 10, costoMensajes: 20, costoIa: 0, costoTimbres: 0, comisionDistribuidor: 50, queda: 120,
    }

    it('da la parte de cada gasto sobre lo cobrado', () => {
        expect(repartoDe(totales).map((r) => r.parte)).toEqual([0.05, 0.1, 0, 0, 0.25])
    })

    it('sin ingreso no divide entre cero', () => {
        expect(repartoDe({ ...totales, ingreso: 0 }).every((r) => r.parte === 0)).toBe(true)
    })
})
