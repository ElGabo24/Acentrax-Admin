import { useState } from 'react'
import { Plus } from 'lucide-react'
import { cn } from '@/lib/utils'
import { Button } from '@/components/ui/button'
import { PageHeader } from '../components/PageHeader'
import { Pildora } from '../components/EstadoBadge'
import { ComplementoDialog } from '../components/ComplementoDialog'
import type { AdminComplemento } from '../interfaces/complemento.interface'
import { useCatalogoComplementos } from '../queries/complementos.queries'
import { usePlanes } from '../queries/planes.queries'
import { dinero } from '../utils/formato'

const efecto = (c: AdminComplemento) => {
    if (c.modulo) return `Módulo ${c.modulo}`
    if (c.limite) return `+${c.cantidad ?? 1} ${c.limite.toLowerCase().replace('_', ' ')}`
    return '—'
}

export const ComplementosPage = () => {
    const [editando, setEditando] = useState<AdminComplemento | 'nuevo' | null>(null)
    const { data, isLoading, isError, refetch } = useCatalogoComplementos()
    const { data: planes } = usePlanes()
    const nombreDe = (codigo: string) => planes?.find((p) => p.codigo === codigo)?.nombre ?? codigo

    return (
        <div className="space-y-6">
            <PageHeader
                titulo="Complementos"
                descripcion="Lo que se puede sumar a un plan. Toca uno para cambiar su nombre, precio, planes donde se ofrece y si está disponible."
                accion={<Button size="lg" onClick={() => setEditando('nuevo')}><Plus /> Nuevo complemento</Button>}
            />

            {isError ? (
                <div className="surface p-6 text-sm">
                    <p className="text-destructive">No se pudieron cargar los complementos.</p>
                    <Button variant="outline" size="sm" className="mt-3" onClick={() => void refetch()}>Reintentar</Button>
                </div>
            ) : (
                <div className="surface overflow-x-auto">
                    <table className="data-table">
                        <thead>
                            <tr>
                                <th>Complemento</th>
                                <th>Suma</th>
                                <th className="text-right">Mensual</th>
                                <th className="text-right">Anual</th>
                                <th className="text-right">Colombia</th>
                                <th>Se ofrece en</th>
                                <th className="text-right">Empresas</th>
                                <th>Estado</th>
                            </tr>
                        </thead>
                        <tbody>
                            {isLoading && (
                                <tr><td colSpan={8} className="py-10 text-center text-muted-foreground">Cargando complementos…</td></tr>
                            )}
                            {data?.map((c) => {
                                const co = c.preciosPais?.find((p) => p.pais === 'CO')
                                return (
                                    <tr
                                        key={c.id}
                                        className={cn('cursor-pointer hover:bg-muted/50', !c.activo && 'text-muted-foreground')}
                                        onClick={() => setEditando(c)}
                                    >
                                        <td>
                                            <button
                                                type="button"
                                                className="text-left font-medium hover:underline"
                                                onClick={(e) => { e.stopPropagation(); setEditando(c) }}
                                            >
                                                {c.nombre}
                                            </button>
                                            <div className="font-mono text-xs text-muted-foreground">{c.codigo}</div>
                                        </td>
                                        <td className="text-muted-foreground">{efecto(c)}</td>
                                        <td className="text-right tabular-nums">{dinero(c.precioMensual, c.moneda)}</td>
                                        <td className="text-right tabular-nums">{dinero(c.precioAnual, c.moneda)}</td>
                                        <td className="text-right tabular-nums">{co ? dinero(co.precioMensual, co.moneda, 0) : '—'}</td>
                                        <td className="text-muted-foreground">
                                            {c.planes.length === 0 ? 'Todos' : c.planes.map(nombreDe).join(', ')}
                                        </td>
                                        <td className="text-right tabular-nums">{c.contratados}</td>
                                        <td>
                                            <div className="flex flex-wrap gap-1">
                                                {c.activo && c.disponible && <Pildora className="bg-success/15 text-success">Activo</Pildora>}
                                                {c.activo && !c.disponible && <Pildora className="bg-warning/15 text-warning">Próximamente</Pildora>}
                                                {!c.activo && <Pildora className="bg-muted text-muted-foreground">Retirado</Pildora>}
                                                {c.tipo === 'MES' && <Pildora className="bg-secondary text-secondary-foreground">Del mes</Pildora>}
                                            </div>
                                        </td>
                                    </tr>
                                )
                            })}
                        </tbody>
                    </table>
                </div>
            )}

            <ComplementoDialog complemento={editando} onClose={() => setEditando(null)} />
        </div>
    )
}
