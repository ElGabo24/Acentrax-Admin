import { adminApi } from '@/api/AdminApi'
import { normalizeApiError } from '@/api/apiError'
import type { AppDePrueba, PruebaPush, PruebaPushRequest } from '../../interfaces/pruebaPush.interface'

const RUTA = '/admin/notificaciones/prueba'

export const getDispositivosDePrueba = async (correo: string, app: AppDePrueba, signal?: AbortSignal): Promise<PruebaPush> => {
    try {
        const { data } = await adminApi.get<PruebaPush>(RUTA, { params: { correo, app }, signal })
        return data
    } catch (error) {
        throw normalizeApiError(error)
    }
}

export const enviarPushDePrueba = async (body: PruebaPushRequest): Promise<PruebaPush> => {
    try {
        const { data } = await adminApi.post<PruebaPush>(RUTA, body)
        return data
    } catch (error) {
        throw normalizeApiError(error)
    }
}
