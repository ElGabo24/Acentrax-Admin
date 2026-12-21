import { useMutation, useQuery } from '@tanstack/react-query'
import type { AppDePrueba } from '../interfaces/pruebaPush.interface'
import { enviarPushDePrueba, getDispositivosDePrueba } from '../actions/notificaciones/pruebaPush.actions'

export const useDispositivosDePrueba = (correo: string, app: AppDePrueba) =>
    useQuery({
        queryKey: ['admin', 'prueba-push', app, correo],
        queryFn: ({ signal }) => getDispositivosDePrueba(correo, app, signal),
        enabled: correo !== '',
        retry: false,
    })

export const useEnviarPushDePrueba = () => useMutation({ mutationFn: enviarPushDePrueba })
