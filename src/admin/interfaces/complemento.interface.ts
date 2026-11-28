export interface AdminComplemento {
    id: number
    codigo: string
    nombre: string
    descripcion: string | null
    precioMensual: number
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
}
