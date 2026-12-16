import { useMutation } from '@tanstack/react-query'
import { enviarAvisoDeSistema, getAlcanceDeAviso } from '../actions/notificaciones/avisoSistema.actions'

/** Mutación y no consulta: se pide al pulsar «Revisar», siempre con el dato del momento. */
export const useAlcanceDeAviso = () => useMutation({ mutationFn: getAlcanceDeAviso })

export const useEnviarAvisoDeSistema = () => useMutation({ mutationFn: enviarAvisoDeSistema })
