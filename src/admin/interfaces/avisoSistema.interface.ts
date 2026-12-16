export type DestinoAviso = 'TODOS' | 'EMPRESA' | 'USUARIO'

export interface Destinatarios {
    destino: DestinoAviso
    empresaId?: number
    correo?: string
}

export interface AvisoSistema extends Destinatarios {
    titulo: string
    mensaje: string
}

export interface AlcanceAviso {
    usuarios: number
    empresas: number
}
