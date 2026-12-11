export interface AdminComplemento {
    id: number
    codigo: string
    nombre: string
    descripcion: string | null
    precioMensual: number
    precioAnual: number
    moneda: string
    modulo: string | null
    limite: string | null
    cantidad: number | null
    planes: string[]
    porUnidad: boolean
    disponible: boolean
    activo: boolean
    tipo: 'RECURRENTE' | 'MES'
    contratados: number
    vigenteHasta: string | null
    cancelado: boolean
    origen: string | null
    /** Solo en el catálogo del admin: lo que cuesta fuera de México. */
    preciosPais?: PrecioPais[]
}

export interface PrecioPais {
    pais: string
    moneda: string
    precioMensual: number
    precioAnual: number
}

/** `planes` vacío = se ofrece en todos. Un precio de país en 0 o null = no se vende ahí. */
export interface ComplementoPayload {
    nombre: string
    descripcion: string
    precioMensual: number
    precioAnual: number | null
    disponible: boolean
    activo: boolean
    planes: string[]
    preciosPais: { pais: string; precioMensual: number | null; precioAnual: number | null }[]
}

/** Alta: además de lo editable, define qué suma (un módulo o un límite). */
export interface NuevoComplementoPayload extends ComplementoPayload {
    codigo: string
    tipo: 'RECURRENTE' | 'MES'
    modulo: string | null
    limite: string | null
    cantidad: number | null
    porUnidad: boolean
}
