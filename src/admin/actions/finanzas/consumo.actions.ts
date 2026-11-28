import { adminApi } from '@/api/AdminApi'
import { normalizeApiError } from '@/api/apiError'
import type { ConsumoPlataforma, TarifasPayload, TarifasPlataforma } from '../../interfaces/consumo.interface'

export const getConsumo = async (mes: string, signal?: AbortSignal): Promise<ConsumoPlataforma> => {
    try {
        const { data } = await adminApi.get<ConsumoPlataforma>('/admin/finanzas/consumo', { params: { mes }, signal })
        return data
    } catch (error) {
        throw normalizeApiError(error)
    }
}

export const guardarTarifas = async (payload: TarifasPayload): Promise<TarifasPlataforma> => {
    try {
        const { data } = await adminApi.put<TarifasPlataforma>('/admin/finanzas/tarifas', payload)
        return data
    } catch (error) {
        throw normalizeApiError(error)
    }
}
