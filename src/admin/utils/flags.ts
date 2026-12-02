/** Cómo se llama cada interruptor en pantalla; la clave es el contrato con el servidor. */
const NOMBRES: Record<string, string> = {
    DESCUBRE: 'Descubre',
    WHATSAPP: 'WhatsApp',
    FACTURACION: 'Facturación',
    PAIS_COLOMBIA: 'Colombia',
}

export const nombreDeFlag = (clave: string) => NOMBRES[clave] ?? clave
