import { useState } from 'react'
import { AlertTriangle } from 'lucide-react'
import { cn } from '@/lib/utils'
import { Button } from '@/components/ui/button'
import { mensajeDeError } from '@/api/apiError'
import { ConsumoDinero } from '../components/ConsumoDinero'
import { ConsumoDistribuidores, ConsumoPorEmpresa, ConsumoPorPlan } from '../components/ConsumoTablas'
import { PageHeader } from '../components/PageHeader'
import { TarifasSection } from '../components/TarifasSection'
import { Vistas } from '../components/Vistas'
import { useConsumo } from '../queries/consumo.queries'
import { leerEstado } from '../utils/calculadoraGuardado'
import { ultimosMeses } from '../utils/consumo'
import { mesLargo } from '../utils/formato'

const VISTAS = [
    { clave: 'empresas', etiqueta: 'Por empresa' },
    { clave: 'planes', etiqueta: 'Por plan' },
    { clave: 'distribuidores', etiqueta: 'Distribuidores' },
    { clave: 'tarifas', etiqueta: 'Tarifas' },
] as const

export const ConsumoPage = () => {
    const [vista, setVista] = useState<(typeof VISTAS)[number]['clave']>('empresas')
    const [meses] = useState(() => ultimosMeses(new Date(), 12))
    const [mes, setMes] = useState(meses[0])
    // El uso supuesto con que se compara es el que quedó guardado en la calculadora.
    const [supuestos] = useState(() => leerEstado().supuestos)
    const { data, isLoading, error, isFetching, refetch } = useConsumo(mes)

    return (
        <div className="space-y-6">
            <PageHeader
                titulo="Consumo real"
                descripcion="Cuánto cobraste, en qué se fue y cuánto te quedó."
                accion={
                    <select aria-label="Mes" className="field font-medium" value={mes} onChange={(e) => setMes(e.target.value)}>
                        {meses.map((m) => <option key={m} value={m}>{mesLargo(m).replace(/^./, (c) => c.toUpperCase())}</option>)}
                    </select>
                }
            />

            {!data ? (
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

                    <ConsumoDinero totales={data.totales} />

                    {data.avisos.length > 0 && (
                        <ul role="note" className="space-y-1 rounded-lg border border-warning/40 bg-warning/10 px-3 py-2 text-xs">
                            {data.avisos.map((a) => (
                                <li key={a} className="flex gap-2">
                                    <AlertTriangle className="mt-0.5 size-3.5 shrink-0 text-warning" /> {a}
                                </li>
                            ))}
                        </ul>
                    )}

                    <Vistas etiqueta="Detalle" vistas={VISTAS} actual={vista} onCambio={setVista} />

                    {vista === 'empresas' && <ConsumoPorEmpresa datos={data} />}
                    {vista === 'planes' && <ConsumoPorPlan datos={data} supuestos={supuestos} />}
                    {vista === 'distribuidores' && <ConsumoDistribuidores datos={data} />}
                    {vista === 'tarifas' && <TarifasSection key={data.tarifas.updatedAt} tarifas={data.tarifas} />}
                </div>
            )}
        </div>
    )
}
