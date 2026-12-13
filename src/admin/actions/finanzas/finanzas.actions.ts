import { adminApi } from '@/api/AdminApi'
import { normalizeApiError } from '@/api/apiError'
import type { Finanzas, ProyeccionGastos } from '../../interfaces/finanzas.interface'

export const getFinanzas = async (desde: string, hasta: string, signal?: AbortSignal): Promise<Finanzas> => {
    try {
        const { data } = await adminApi.get<Finanzas>('/admin/finanzas', {
            params: { desde, hasta, agrupar: 'mes' },
            signal,
        })
        return data
    } catch (error) {
        throw normalizeApiError(error)
    }
}

export const getProyeccionGastos = async (meses: number, signal?: AbortSignal): Promise<ProyeccionGastos> => {
    try {
        const { data } = await adminApi.get<ProyeccionGastos>('/admin/finanzas/proyeccion', { params: { meses }, signal })
        return data
    } catch (error) {
        throw normalizeApiError(error)
    }
}
