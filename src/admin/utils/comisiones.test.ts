import { describe, expect, it } from 'vitest'
import { errorDePago, fechasDeCorte, totalConAjuste } from './comisiones'

describe('pago de comisiones', () => {
    it('suma el ajuste a centavos', () => {
        expect(totalConAjuste(99.6, -0.1)).toBe(99.5)
        expect(totalConAjuste(0.1, 0.2)).toBe(0.3)
    })

    it('pide referencia y motivo del ajuste', () => {
        expect(errorDePago(50, '', 0, '')).toMatch('referencia')
        expect(errorDePago(50, 'SPEI 1', -10, ' ')).toMatch('motivo')
        expect(errorDePago(50, 'SPEI 1', -60, 'Reembolso')).toMatch('mayor')
        expect(errorDePago(50, 'SPEI 1', -10, 'Reembolso')).toBeNull()
    })
})

describe('fechas de corte', () => {
    it('en diciembre se paga hasta noviembre y lo de diciembre en enero', () => {
        const { actual, siguiente } = fechasDeCorte(new Date('2026-12-23T18:00:00Z'))

        expect(actual).toEqual({ cobradoHasta: '2026-11-30', pagarDel: '2026-12-01', pagarAl: '2026-12-07' })
        expect(siguiente).toEqual({ cobradoHasta: '2026-12-31', pagarDel: '2027-01-01', pagarAl: '2027-01-07' })
    })

    it('usa el día de México, no el de UTC', () => {
        expect(fechasDeCorte(new Date('2027-01-01T03:00:00Z')).actual.pagarDel).toBe('2026-12-01')
    })
})
