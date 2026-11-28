import { cn } from '@/lib/utils'
import { Button } from '@/components/ui/button'
import { sumaMezcla, type PlanSim } from '../utils/calculadora'
import type { FuentePlanes } from '../utils/calculadoraGuardado'
import { NumeroInput } from './NumeroInput'

const FUENTES: { valor: FuentePlanes; etiqueta: string }[] = [
    { valor: 'PROPUESTA', etiqueta: 'Propuesta' },
    { valor: 'SISTEMA', etiqueta: 'Planes de hoy' },
]

const COLUMNAS = [
    { clave: 'precio', etiqueta: 'Precio $' },
    { clave: 'mensajes', etiqueta: 'WhatsApp' },
    { clave: 'escaneos', etiqueta: 'Escaneos' },
    { clave: 'facturas', etiqueta: 'Facturas' },
    { clave: 'mezcla', etiqueta: '% clientes' },
] as const

interface Props {
    fuente: FuentePlanes
    planes: PlanSim[]
    editado: boolean
    sinTope: string[]
    onFuente: (fuente: FuentePlanes) => void
    onPlanes: (planes: PlanSim[]) => void
    onDeshacer: () => void
}

export const CalculadoraPlanes = ({ fuente, planes, editado, sinTope, onFuente, onPlanes, onDeshacer }: Props) => {
    const suma = Math.round(sumaMezcla(planes) * 10) / 10

    return (
        <section className="surface overflow-hidden">
            <div className="flex flex-wrap items-center justify-between gap-3 px-5 pt-5 pb-3">
                <div>
                    <h3 className="text-base font-semibold">Planes</h3>
                    <p className="text-xs text-muted-foreground">Cupos al mes por cliente. Cambiarlos aquí no toca los planes reales.</p>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                    {editado && <Button variant="ghost" size="sm" onClick={onDeshacer}>Deshacer cambios</Button>}
                    <div role="group" aria-label="Planes a usar" className="inline-flex rounded-lg bg-muted p-0.5">
                        {FUENTES.map(({ valor, etiqueta }) => (
                            <button
                                key={valor}
                                type="button"
                                aria-pressed={valor === fuente}
                                onClick={() => onFuente(valor)}
                                className={cn(
                                    'rounded-md px-3 py-1 text-sm font-medium transition-colors outline-none focus-visible:ring-3 focus-visible:ring-ring/50',
                                    valor === fuente ? 'bg-card text-foreground shadow-xs' : 'text-muted-foreground hover:text-foreground'
                                )}
                            >
                                {etiqueta}
                            </button>
                        ))}
                    </div>
                </div>
            </div>

            <div className="overflow-x-auto">
                <table className="data-table">
                    <thead>
                        <tr>
                            <th>Plan</th>
                            {COLUMNAS.map((c) => <th key={c.clave}>{c.etiqueta}</th>)}
                        </tr>
                    </thead>
                    <tbody>
                        {planes.map((plan) => (
                            <tr key={`${fuente}-${plan.id}`}>
                                <td className="font-medium whitespace-nowrap">{plan.nombre}</td>
                                {COLUMNAS.map((c) => (
                                    <td key={c.clave}>
                                        <NumeroInput
                                            className="min-w-20"
                                            aria-label={`${c.etiqueta} de ${plan.nombre}`}
                                            valor={plan[c.clave]}
                                            onCambio={(v) =>
                                                onPlanes(planes.map((p) => (p.id === plan.id ? { ...p, [c.clave]: v } : p)))
                                            }
                                        />
                                    </td>
                                ))}
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>

            {(suma !== 100 || sinTope.length > 0) && (
                <div role="note" className="space-y-1 border-t bg-warning/10 px-5 py-2.5 text-xs">
                    {suma === 0 ? (
                        <p>Pon el porcentaje de clientes en al menos un plan.</p>
                    ) : (
                        suma !== 100 && <p>La columna «% clientes» suma {suma}; se reparte en proporción.</p>
                    )}
                    {sinTope.length > 0 && (
                        <p>Con algún cupo sin tope: {sinTope.join(', ')}. Cuenta en 0 hasta que escribas cuánto usaría.</p>
                    )}
                </div>
            )}
        </section>
    )
}
