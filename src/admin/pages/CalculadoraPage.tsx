import { useEffect, useState } from 'react'
import { RotateCcw } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { CalculadoraPlanes } from '../components/CalculadoraPlanes'
import { CalculadoraResultados, CalculadoraTotales } from '../components/CalculadoraResultados'
import { CalculadoraSupuestos } from '../components/CalculadoraSupuestos'
import { PageHeader } from '../components/PageHeader'
import { useComisiones } from '../queries/comisiones.queries'
import { usePlanes } from '../queries/planes.queries'
import { PLANES_PROPUESTA, planesDelSistema, planesSinTope, TARIFA_STRIPE, tarifaDe } from '../utils/calculadora'
import { ESTADO_INICIAL, guardarEstado, leerEstado } from '../utils/calculadoraGuardado'

export const CalculadoraPage = () => {
    const [estado, setEstado] = useState(leerEstado)
    const planesQuery = usePlanes()
    const comisiones = useComisiones()

    useEffect(() => guardarEstado(estado), [estado])

    const { fuente, supuestos, ediciones } = estado
    const delSistema = fuente === 'SISTEMA'
    const base = delSistema ? planesDelSistema(planesQuery.data ?? []) : PLANES_PROPUESTA
    const planes = ediciones[fuente] ?? base

    const stripe = comisiones.data?.find((c) => c.proveedor === 'STRIPE')
    const guardada = stripe
        ? { porcentaje: stripe.porcentaje, fijo: stripe.monedaFijo === 'MXN' ? (stripe.fijo ?? 0) : TARIFA_STRIPE.fijo }
        : TARIFA_STRIPE
    const tarifa = tarifaDe(supuestos, guardada)

    const faltanPlanes = delSistema && !ediciones.SISTEMA && !planesQuery.data

    return (
        <div className="space-y-6">
            <PageHeader
                titulo="Calculadora de costos"
                descripcion="Mueve los supuestos y ve cuánto se gasta y cuánto queda. Son estimaciones: no cambia planes ni gastos."
                accion={
                    <Button variant="outline" onClick={() => setEstado(ESTADO_INICIAL)}>
                        <RotateCcw /> Restablecer
                    </Button>
                }
            />

            {!faltanPlanes && <CalculadoraTotales planes={planes} supuestos={supuestos} tarifa={tarifa} />}

            <div className="grid items-start gap-4 xl:grid-cols-[20rem_minmax(0,1fr)]">
                <CalculadoraSupuestos
                    supuestos={supuestos}
                    tarifa={tarifa}
                    onCambio={(cambios) => setEstado((e) => ({ ...e, supuestos: { ...e.supuestos, ...cambios } }))}
                />

                <div className="min-w-0 space-y-4">
                    <CalculadoraPlanes
                        fuente={fuente}
                        planes={faltanPlanes ? [] : planes}
                        editado={!!ediciones[fuente]}
                        sinTope={delSistema ? planesSinTope(planesQuery.data ?? []) : []}
                        onFuente={(f) => setEstado((e) => ({ ...e, fuente: f }))}
                        onPlanes={(nuevos) => setEstado((e) => ({ ...e, ediciones: { ...e.ediciones, [fuente]: nuevos } }))}
                        onDeshacer={() => setEstado((e) => ({ ...e, ediciones: { ...e.ediciones, [fuente]: undefined } }))}
                    />

                    {!faltanPlanes ? (
                        <CalculadoraResultados planes={planes} supuestos={supuestos} tarifa={tarifa} />
                    ) : planesQuery.isError ? (
                        <div className="surface p-5 text-sm">
                            <p className="text-destructive">No se pudieron cargar los planes.</p>
                            <Button variant="outline" size="sm" className="mt-3" onClick={() => void planesQuery.refetch()}>Reintentar</Button>
                        </div>
                    ) : (
                        <p className="surface p-5 text-sm text-muted-foreground">Cargando planes…</p>
                    )}
                </div>
            </div>
        </div>
    )
}
