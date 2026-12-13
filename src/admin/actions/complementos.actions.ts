import { adminApi } from '@/api/AdminApi'
import { normalizeApiError } from '@/api/apiError'
import type { AdminComplemento, ComplementoPayload, NuevoComplementoPayload } from '../interfaces/complemento.interface'

export const getComplementosEmpresa = async (empresaId: number, signal?: AbortSignal): Promise<AdminComplemento[]> => {
    try {
        const { data } = await adminApi.get<AdminComplemento[]>(`/admin/empresas/${empresaId}/complementos`, { signal })
        return data
    } catch (error) {
        throw normalizeApiError(error)
    }
}

export const activarComplemento = async (empresaId: number, complementoId: number, cantidad: number): Promise<AdminComplemento[]> => {
    try {
        const { data } = await adminApi.post<AdminComplemento[]>(`/admin/empresas/${empresaId}/complementos`, { complementoId, cantidad })
        return data
    } catch (error) {
        throw normalizeApiError(error)
    }
}

export const cancelarComplemento = async (empresaId: number, complementoId: number): Promise<AdminComplemento[]> => {
    try {
        const { data } = await adminApi.delete<AdminComplemento[]>(`/admin/empresas/${empresaId}/complementos/${complementoId}`)
        return data
    } catch (error) {
        throw normalizeApiError(error)
    }
}

export const getCatalogoComplementos = async (signal?: AbortSignal): Promise<AdminComplemento[]> => {
    try {
        const { data } = await adminApi.get<AdminComplemento[]>('/admin/complementos', { signal })
        return data
    } catch (error) {
        throw normalizeApiError(error)
    }
}

export const editarComplemento = async (id: number, payload: ComplementoPayload): Promise<AdminComplemento> => {
    try {
        const { data } = await adminApi.put<AdminComplemento>(`/admin/complementos/${id}`, payload)
        return data
    } catch (error) {
        throw normalizeApiError(error)
    }
}

export const crearComplemento = async (payload: NuevoComplementoPayload): Promise<AdminComplemento> => {
    try {
        const { data } = await adminApi.post<AdminComplemento>('/admin/complementos', payload)
        return data
    } catch (error) {
        throw normalizeApiError(error)
    }
}
