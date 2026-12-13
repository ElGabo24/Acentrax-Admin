import { useState } from 'react'
import { AlertTriangle } from 'lucide-react'
import { cn } from '@/lib/utils'
import { Button } from '@/components/ui/button'
import { mensajeDeError } from '@/api/apiError'
import { ConsumoDistribuidores, ConsumoPorEmpresa, ConsumoPorPlan } from '../components/ConsumoTablas'
import { PageHeader } from '../components/PageHeader'
import { StatTile } from '../components/StatTile'
import { TarifasSection } from '../components/TarifasSection'
import { useConsumo } from '../queries/consumo.queries'
import { leerEstado } from '../utils/calculadoraGuardado'
import { ultimosMeses } from '../utils/consumo'
import { dinero, mesLargo } from '../utils/formato'

export const ConsumoPage = () => {
    const [meses] = useState(() => ultimosMeses(new Date(), 12))
    const [mes, setMes] = useState(meses[0])
    // El uso supuesto con que se compara es el que quedó guardado en la calculadora.
    const [supuestos] = useState(() => leerEstado().supuestos)
    const { data, isLoading, error, isFetching, refetch } = useConsumo(mes)

    const totales = data?.totales
    const consumo = totales ? totales.costoMensajes + totales.costoIa + totales.costoTimbres : 0

    return (
        <div className="space-y-6">
            <PageHeader
                titulo="Consumo real"
                descripcion="Lo que de verdad gastó cada empresa y lo que le toca a cada distribuidor."
                accion={
                    <select aria-label="Mes" className="field font-medium capitalize" value={mes} onChange={(e) => setMes(e.target.value)}>
                        {meses.map((m) => <option key={m} value={m}>{mesLargo(m)}</option>)}
                    </select>
                }
            />

            {!data || !totales ? (
                isLoading ? (
                    <p className="surface p-5 text-sm text-muted-foreground">Cargando…</p>
                ) : (
                    <div className="surface p-5 text-sm">
                        <p className="text-destructive">{mensajeDeError(error, 'No se pudo cargar el consumo.')}</p>
                        <Button variant="outline" size="sm" className="mt-3" onClick={() => void refetch()}>Reintentar</Button>
                    </div>
                )
            ) : (
                <div className={cn('space-y-6', isFetching && 'opacity-70')}>
                    {mes === meses[0] && (
                        <p className="text-xs text-muted-foreground">Mes en curso: las cifras todavía van a subir.</p>
                    )}

                    <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
                        <StatTile
                            destacado
                            negativo={totales.queda < 0}
                            etiqueta="Queda"
                            valor={dinero(totales.queda)}
                            detalle="Antes de gastos fijos e impuestos"
                            className="col-span-2 lg:col-span-1"
                        />
                        <StatTile
                            etiqueta="Ingreso cobrado"
                            valor={dinero(totales.ingreso)}
                            detalle={`Stripe estimado: ${dinero(totales.comisionPasarela)}`}
                        />
                        <StatTile
                            etiqueta="Consumo"
                            valor={dinero(consumo)}
                            detalle={`WhatsApp ${dinero(totales.costoMensajes)} · IA ${dinero(totales.costoIa)} · Timbres ${dinero(totales.costoTimbres)}`}
                        />
                        <StatTile
                            etiqueta="Distribuidores"
                            valor={dinero(totales.comisionDistribuidor)}
                            detalle="Comisión generada en el mes"
                            className="col-span-2 lg:col-span-1"
                        />
                    </div>

                    {data.avisos.length > 0 && (
                        <ul role="note" className="space-y-1 rounded-lg border border-warning/40 bg-warning/10 px-3 py-2 text-xs">
                            {data.avisos.map((a) => (
                                <li key={a} className="flex gap-2">
                                    <AlertTriangle className="mt-0.5 size-3.5 shrink-0 text-warning" /> {a}
                                </li>
                            ))}
                        </ul>
                    )}

                    <ConsumoPorPlan datos={data} supuestos={supuestos} />
                    <ConsumoPorEmpresa datos={data} />
                    <ConsumoDistribuidores datos={data} />
                    <TarifasSection key={data.tarifas.updatedAt} tarifas={data.tarifas} />
                </div>
            )}
        </div>
    )
}
