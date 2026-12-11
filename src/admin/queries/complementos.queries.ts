import { queryOptions, useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { crearComplemento, editarComplemento, getCatalogoComplementos } from '../actions/complementos.actions'
import type { AdminComplemento, ComplementoPayload, NuevoComplementoPayload } from '../interfaces/complemento.interface'
import { invalidar, STALE_CATALOGO, type OpcionesMutacion } from './shared'

export const complementosKeys = {
    all: ['admin', 'complementos'] as const,
    catalogo: () => [...complementosKeys.all, 'catalogo'] as const,
}

export const useCatalogoComplementos = () =>
    useQuery(
        queryOptions({
            queryKey: complementosKeys.catalogo(),
            queryFn: ({ signal }) => getCatalogoComplementos(signal),
            staleTime: STALE_CATALOGO,
        })
    )

export const useGuardarComplemento = (
    complemento: AdminComplemento | null,
    opciones?: OpcionesMutacion<AdminComplemento, ComplementoPayload | NuevoComplementoPayload>
) => {
    const queryClient = useQueryClient()

    return useMutation({
        ...opciones,
        mutationFn: (payload: ComplementoPayload | NuevoComplementoPayload) =>
            complemento ? editarComplemento(complemento.id, payload) : crearComplemento(payload as NuevoComplementoPayload),
        onSuccess: async (...args) => {
            await invalidar(queryClient, complementosKeys.all)
            return opciones?.onSuccess?.(...args)
        },
    })
}
