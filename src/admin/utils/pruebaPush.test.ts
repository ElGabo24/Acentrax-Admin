import { describe, expect, it } from 'vitest'
import { explicarErrorDePush } from './pruebaPush'

describe('explicarErrorDePush', () => {
    it('reconoce el código al inicio del motivo', () => {
        expect(explicarErrorDePush('SENDER_ID_MISMATCH: SenderId mismatch')).toContain('proyecto de Firebase')
    })

    it('trata como temporal lo que no conoce', () => {
        expect(explicarErrorDePush('null: timeout')).toContain('temporal')
    })
})
