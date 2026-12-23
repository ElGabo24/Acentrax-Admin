export interface TarifasPlataforma {
    whatsappUsd: number
    tipoCambio: number
    distribuidorPorcentaje: number
    distribuidorMeses: number
    distribuidorPrimerPorcentaje: number
    /** Pesos por timbre; se cambia en Facturación. */
    costoTimbre: number
    updatedAt: string
}

/** Cuerpo de `PUT /admin/finanzas/tarifas`. */
export type TarifasPayload = Pick<
    TarifasPlataforma,
    'whatsappUsd' | 'tipoCambio' | 'distribuidorPorcentaje' | 'distribuidorMeses' | 'distribuidorPrimerPorcentaje'
>

export interface Cupo {
    usados: number
    /** `null` = sin tope. */
    incluidos: number | null
}

export interface ConsumoEmpresa {
    empresaId: number
    nombre: string
    estado: string | null
    planCodigo: string | null
    planNombre: string | null
    precioMensual: number | null
    mensajes: Cupo
    lecturasIa: Cupo
    timbres: Cupo
    ingreso: number
    comisionPasarela: number
    costoMensajes: number
    costoIa: number
    costoTimbres: number
    comisionDistribuidor: number
    /** Ingreso menos lo de arriba; no resta gastos fijos. */
    queda: number
    distribuidor: string | null
}

export interface ConsumoDistribuidor {
    userId: string
    nombre: string
    activo: boolean
    empresas: number
    cobrado: number
    comision: number
}

/** `GET /admin/finanzas/consumo`. */
export interface ConsumoPlataforma {
    /** `yyyy-MM`. */
    mes: string
    tarifas: TarifasPlataforma
    empresas: ConsumoEmpresa[]
    mensajesSinEmpresa: number
    costoSinEmpresa: number
    distribuidores: ConsumoDistribuidor[]
    totales: {
        ingreso: number
        comisionPasarela: number
        costoMensajes: number
        costoIa: number
        costoTimbres: number
        comisionDistribuidor: number
        queda: number
    }
    avisos: string[]
}
