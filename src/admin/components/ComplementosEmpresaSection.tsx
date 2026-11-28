import { useState } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import { mensajeDeError } from '@/api/apiError'
import { activarComplemento, cancelarComplemento, getComplementosEmpresa } from '../actions/complementos.actions'
import type { AdminComplemento } from '../interfaces/complemento.interface'
import { dinero } from '../utils/formato'

const inputClass =
    'h-8 w-16 rounded-lg border border-input bg-card px-2 text-sm tabular-nums outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50'

/** Alta manual de complementos (cobro fuera de la app) mientras no haya cobro en línea. */
export const ComplementosEmpresaSection = ({ empresaId }: { empresaId: number }) => {
    const qc = useQueryClient()
    const clave = ['admin', 'empresas', empresaId, 'complementos']
    const { data, isLoading } = useQuery({
        queryKey: clave,
        queryFn: ({ signal }) => getComplementosEmpresa(empresaId, signal),
    })

    const alTerminar = (lista: AdminComplemento[], texto: string) => {
        qc.setQueryData(clave, lista)
        void qc.invalidateQueries({ queryKey: ['admin', 'empresas'] })
        toast.success(texto)
    }
    const activar = useMutation({
        mutationFn: ({ id, cantidad }: { id: number; cantidad: number }) => activarComplemento(empresaId, id, cantidad),
        onSuccess: (lista) => alTerminar(lista, 'Complemento guardado.'),
        onError: (e) => toast.error(mensajeDeError(e, 'No se pudo guardar el complemento.')),
    })
    const cancelar = useMutation({
        mutationFn: (id: number) => cancelarComplemento(empresaId, id),
        onSuccess: (lista) => alTerminar(lista, 'Complemento quitado.'),
        onError: (e) => toast.error(mensajeDeError(e, 'No se pudo quitar el complemento.')),
    })
    const ocupado = activar.isPending || cancelar.isPending

    return (
        <section className="space-y-3 surface p-5">
            <div>
                <h2 className="text-base font-semibold">Complementos</h2>
                <p className="text-sm text-muted-foreground">Se suman al plan al instante. El cobro va por fuera hasta que exista el pago en línea.</p>
            </div>
            {isLoading || !data ? (
                <p className="text-sm text-muted-foreground">Cargando…</p>
            ) : (
                <ul className="divide-y divide-border">
                    {data.map((c) => (
                        <FilaComplemento
                            key={c.id}
                            c={c}
                            ocupado={ocupado}
                            onActivar={(cantidad) => activar.mutate({ id: c.id, cantidad })}
                            onCancelar={() => cancelar.mutate(c.id)}
                        />
                    ))}
                </ul>
            )}
        </section>
    )
}

const FilaComplemento = ({
    c,
    ocupado,
    onActivar,
    onCancelar,
}: {
    c: AdminComplemento
    ocupado: boolean
    onActivar: (cantidad: number) => void
    onCancelar: () => void
}) => {
    const [cantidad, setCantidad] = useState(String(Math.max(1, c.contratados)))
    const n = Number(cantidad)
    const valida = Number.isInteger(n) && n >= 1 && n <= 100
    const contratado = c.contratados > 0

    return (
        <li className="flex flex-wrap items-center justify-between gap-3 py-2.5">
            <div className="min-w-0">
                <p className="text-sm font-medium">
                    {c.nombre}
                    {contratado && <span className="ml-2 text-xs font-semibold text-primary">Activo{c.contratados > 1 ? ` ×${c.contratados}` : ''}{c.origen ? ` · ${c.origen}` : ''}{c.cancelado ? ' · cancelado' : ''}</span>}
                    {!c.disponible && <span className="ml-2 text-xs text-muted-foreground">Próximamente</span>}
                </p>
                <p className="text-xs text-muted-foreground">
                    {dinero(c.precioMensual, c.moneda, 0)}{c.tipo === 'MES' ? ' · solo este mes' : '/mes'}{c.porUnidad ? ' c/u' : ''}
                    {c.planes.length > 0 && ` · para ${c.planes.join(', ')}`}
                </p>
            </div>
            {c.disponible && (
                <div className="flex items-center gap-2">
                    {c.porUnidad && (
                        <input className={inputClass} inputMode="numeric" aria-label={`Cantidad de ${c.nombre}`} value={cantidad} onChange={(e) => setCantidad(e.target.value)} />
                    )}
                    <Button size="sm" variant="outline" disabled={ocupado || !valida} onClick={() => onActivar(c.porUnidad ? n : 1)}>
                        {contratado ? 'Guardar' : 'Activar'}
                    </Button>
                    {contratado && (
                        <Button size="sm" variant="ghost" disabled={ocupado} onClick={onCancelar}>Quitar</Button>
                    )}
                </div>
            )}
        </li>
    )
}
