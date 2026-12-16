/** Traduce el motivo que devuelve Firebase a qué revisar. */
export const explicarErrorDePush = (error: string): string => {
    if (error.startsWith('UNREGISTERED')) return 'El token ya no existe: la app se desinstaló o generó otro.'
    if (error.startsWith('SENDER_ID_MISMATCH')) return 'La app usa un proyecto de Firebase distinto al del servidor.'
    if (error.startsWith('INVALID_ARGUMENT')) return 'Firebase rechazó el envío: revisa el nombre de paquete de la app.'
    if (error.startsWith('THIRD_PARTY_AUTH_ERROR')) return 'Falta o está mal la llave de Apple (APNs) en Firebase.'
    return 'Fallo temporal de Firebase: intenta de nuevo.'
}
