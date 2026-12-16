import { useMutation, useQuery } from '@tanstack/react-query'
import { enviarPushDePrueba, getDispositivosDePrueba } from '../actions/notificaciones/pruebaPush.actions'

export const useDispositivosDePrueba = (correo: string) =>
    useQuery({
        queryKey: ['admin', 'prueba-push', correo],
        queryFn: ({ signal }) => getDispositivosDePrueba(correo, signal),
        enabled: correo !== '',
        retry: false,
    })

export const useEnviarPushDePrueba = () => useMutation({ mutationFn: enviarPushDePrueba })
