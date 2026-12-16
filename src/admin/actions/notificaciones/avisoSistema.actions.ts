import { adminApi } from '@/api/AdminApi'
import { normalizeApiError } from '@/api/apiError'
import type { AlcanceAviso, AvisoSistema, Destinatarios } from '../../interfaces/avisoSistema.interface'

const RUTA = '/admin/notificaciones/sistema'

export const getAlcanceDeAviso = async (destinatarios: Destinatarios): Promise<AlcanceAviso> => {
    try {
        const { data } = await adminApi.get<AlcanceAviso>(RUTA, { params: destinatarios })
        return data
    } catch (error) {
        throw normalizeApiError(error)
    }
}

export const enviarAvisoDeSistema = async (aviso: AvisoSistema): Promise<AlcanceAviso> => {
    try {
        const { data } = await adminApi.post<AlcanceAviso>(RUTA, aviso)
        return data
    } catch (error) {
        throw normalizeApiError(error)
    }
}
