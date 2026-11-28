import { keepPreviousData, queryOptions, useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { getConsumo, guardarTarifas } from '../actions/finanzas/consumo.actions'
import type { TarifasPayload, TarifasPlataforma } from '../interfaces/consumo.interface'
import { finanzasKeys } from './finanzas.queries'
import { invalidar, type OpcionesMutacion } from './shared'

export const consumoKeys = {
    all: [...finanzasKeys.all, 'consumo'] as const,
    mes: (mes: string) => [...consumoKeys.all, mes] as const,
}

export const consumoQueryOptions = (mes: string) =>
    queryOptions({
        queryKey: consumoKeys.mes(mes),
        queryFn: ({ signal }) => getConsumo(mes, signal),
        placeholderData: keepPreviousData,
    })

export const useConsumo = (mes: string) => useQuery(consumoQueryOptions(mes))

export const useGuardarTarifas = (opciones?: OpcionesMutacion<TarifasPlataforma, TarifasPayload>) => {
    const queryClient = useQueryClient()

    return useMutation({
        ...opciones,
        mutationFn: guardarTarifas,
        onSuccess: async (...args) => {
            // Todos los meses se calculan con estas tarifas.
            await invalidar(queryClient, consumoKeys.all)
            return opciones?.onSuccess?.(...args)
        },
    })
}
