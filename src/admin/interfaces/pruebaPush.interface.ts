export type AppDePrueba = 'VENDIAA' | 'PROSPECTOS'

export interface DispositivoPrueba {
    id: number
    plataforma: 'ANDROID' | 'IOS' | 'WEB'
    tokenFinal: string
    actualizadoEn: string
    /** Nulo cuando solo se consulta. */
    enviado: boolean | null
    error: string | null
}

export interface PruebaPush {
    firebaseDisponible: boolean
    dispositivos: DispositivoPrueba[]
}

export interface PruebaPushRequest {
    correo: string
    app: AppDePrueba
    titulo: string
    mensaje: string
}
