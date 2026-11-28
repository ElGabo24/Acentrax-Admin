import { describe, expect, it } from 'vitest'
import { cuandoCae, resumirProyeccion } from './proyeccion'

const meses = ['2026-11', '2026-12', '2027-01']

describe('cuandoCae', () => {
    it('distingue cada mes, uno solo, un tramo y meses sueltos', () => {
        expect(cuandoCae([1, 1, 1], meses)).toBe('Cada mes')
        expect(cuandoCae([0, 5, 0], meses)).toMatch(/^dic.*2026$/)
        expect(cuandoCae([0, 5, 5], meses)).toMatch(/^dic.*2026 a ene.*2027$/)
        expect(cuandoCae([5, 0, 5], meses)).toBe('2 meses')
        expect(cuandoCae([0, 0, 0], meses)).toBe('—')
    })
})

describe('resumirProyeccion', () => {
    const r = resumirProyeccion({
        desde: '2026-11', hasta: '2027-01', total: 900, conceptos: [],
        meses: [
            { mes: '2026-11', total: 100, porCategoria: { OTRO: 100 } },
            { mes: '2026-12', total: 700, porCategoria: { REDES: 600, OTRO: 100 } },
            { mes: '2027-01', total: 100, porCategoria: { OTRO: 100 } },
        ],
    })

    it('solo las categorías con gasto, con su suma', () => {
        expect(r.categorias).toEqual(['REDES', 'OTRO'])
        expect(r.totalPorCategoria).toEqual({ REDES: 600, OTRO: 300 })
    })

    it('promedio y mes más caro', () => {
        expect(r.promedio).toBe(300)
        expect(r.mayor.mes).toBe('2026-12')
    })
})
