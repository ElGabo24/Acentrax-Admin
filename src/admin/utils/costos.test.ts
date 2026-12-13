import { describe, expect, it } from 'vitest'
import { tieneMesesCerrados } from './costos'

const hoy = new Date(2026, 10, 25)

describe('tieneMesesCerrados', () => {
    it('un recurrente que empieza este mes o después se puede corregir', () => {
        expect(tieneMesesCerrados({ recurrente: true, fecha: '2026-11-01' }, hoy)).toBe(false)
        expect(tieneMesesCerrados({ recurrente: true, fecha: '2026-12-01' }, hoy)).toBe(false)
    })

    it('uno que empezó antes solo se cambia renovando', () => {
        expect(tieneMesesCerrados({ recurrente: true, fecha: '2026-10-31' }, hoy)).toBe(true)
    })

    it('un gasto puntual siempre se corrige', () => {
        expect(tieneMesesCerrados({ recurrente: false, fecha: '2020-01-01' }, hoy)).toBe(false)
    })
})
