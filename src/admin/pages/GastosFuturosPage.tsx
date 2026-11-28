import { cn } from '@/lib/utils'
import { Button } from '@/components/ui/button'
import { GastosSection } from '../components/GastosSection'
import { PageHeader } from '../components/PageHeader'
import { StatTile } from '../components/StatTile'
import type { ProyeccionGastos } from '../interfaces/finanzas.interface'
import { useProyeccionGastos } from '../queries/finanzas.queries'
import { CATEGORIA_LABEL, dinero, mesLabel, mesLargo } from '../utils/formato'
import { cuandoCae, resumirProyeccion } from '../utils/proyeccion'

const MESES = 12
const mxn = (n: number) => dinero(n, 'MXN', 0)

const Totales = ({ datos }: { datos: ProyeccionGastos }) => {
    const { promedio, mayor } = resumirProyeccion(datos)
    const meses = datos.meses.length

    return (
        <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
            <StatTile
                destacado
                etiqueta={`Próximos ${meses} meses`}
                valor={mxn(datos.total)}
                detalle={`${mesLabel(datos.desde)} a ${mesLabel(datos.hasta)}`}
                className="col-span-2 lg:col-span-1"
            />
            <StatTile etiqueta="Este mes" valor={mxn(datos.meses[0].total)} detalle={mesLargo(datos.meses[0].mes)} />
            <StatTile etiqueta="Promedio al mes" valor={mxn(promedio)} />
            <StatTile
                etiqueta="Mes más caro"
                valor={mxn(mayor.total)}
                detalle={mesLargo(mayor.mes)}
                className="col-span-2 lg:col-span-1"
            />
        </div>
    )
}

const Tablas = ({ datos }: { datos: ProyeccionGastos }) => {
    const { categorias, totalPorCategoria, mayor } = resumirProyeccion(datos)
    const meses = datos.meses.map((m) => m.mes)

    return (
        <>
            <section className="surface overflow-hidden">
                <h2 className="px-5 pt-5 pb-3 text-base font-semibold">Por mes</h2>
                <div className="overflow-x-auto">
                    <table className="data-table">
                        <thead>
                            <tr>
                                <th>Mes</th>
                                {categorias.map((c) => <th key={c} className="text-right">{CATEGORIA_LABEL[c]}</th>)}
                                <th className="text-right">Total</th>
                                <th className="w-1/5 max-lg:hidden"><span className="sr-only">Comparación</span></th>
                            </tr>
                        </thead>
                        <tbody>
                            {datos.meses.map((m) => (
                                <tr key={m.mes}>
                                    <td className="font-medium whitespace-nowrap capitalize">{mesLabel(m.mes)}</td>
                                    {categorias.map((c) => (
                                        <td key={c} className="text-right text-muted-foreground tabular-nums">
                                            {m.porCategoria[c] === undefined ? '—' : mxn(m.porCategoria[c])}
                                        </td>
                                    ))}
                                    <td className="text-right font-medium tabular-nums">{mxn(m.total)}</td>
                                    <td className="max-lg:hidden" aria-hidden="true">
                                        <div
                                            className={cn('h-2 rounded-full bg-primary', m.total === 0 && 'invisible')}
                                            style={{ width: `${mayor.total > 0 ? (m.total / mayor.total) * 100 : 0}%` }}
                                        />
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                        <tfoot>
                            <tr className="border-t bg-muted/40 font-semibold">
                                <td className="px-4 py-3">Total</td>
                                {categorias.map((c) => (
                                    <td key={c} className="px-4 py-3 text-right tabular-nums">{mxn(totalPorCategoria[c] ?? 0)}</td>
                                ))}
                                <td className="px-4 py-3 text-right tabular-nums">{mxn(datos.total)}</td>
                                <td className="max-lg:hidden" />
                            </tr>
                        </tfoot>
                    </table>
                </div>
            </section>

            <section className="surface overflow-hidden">
                <h2 className="px-5 pt-5 pb-3 text-base font-semibold">Por concepto</h2>
                <div className="overflow-x-auto">
                    <table className="data-table">
                        <thead>
                            <tr>
                                <th>Concepto</th>
                                <th>Categoría</th>
                                <th>Cuándo</th>
                                <th className="text-right">Este mes</th>
                                <th className="text-right">{meses.length} meses</th>
                            </tr>
                        </thead>
                        <tbody>
                            {datos.conceptos.map((c) => (
                                <tr key={`${c.categoria}-${c.concepto}`}>
                                    <td className="font-medium">{c.concepto}</td>
                                    <td className="whitespace-nowrap text-muted-foreground">{CATEGORIA_LABEL[c.categoria]}</td>
                                    <td className="whitespace-nowrap text-muted-foreground">{cuandoCae(c.montos, meses)}</td>
                                    <td className="text-right tabular-nums">{c.montos[0] > 0 ? mxn(c.montos[0]) : '—'}</td>
                                    <td className="text-right font-medium tabular-nums">{mxn(c.total)}</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </section>
        </>
    )
}

export const GastosFuturosPage = () => {
    const { data, isLoading, isError, refetch } = useProyeccionGastos(MESES)
    const hayGastos = !!data && data.conceptos.length > 0

    return (
        <div className="space-y-6">
            <PageHeader
                titulo="Gastos futuros"
                descripcion="Lo que se va a gastar en los próximos meses según los gastos anotados."
            />

            {isLoading ? (
                <p className="surface p-5 text-sm text-muted-foreground">Cargando…</p>
            ) : !data ? (
                <div className="surface p-5 text-sm">
                    <p className="text-destructive">No se pudo cargar la proyección.</p>
                    {isError && <Button variant="outline" size="sm" className="mt-3" onClick={() => void refetch()}>Reintentar</Button>}
                </div>
            ) : hayGastos ? (
                <Totales datos={data} />
            ) : (
                <p className="surface p-5 text-sm text-muted-foreground">
                    No hay gastos anotados para estos meses. Anota lo que viene: servidores, redes, comisiones o sueldos.
                </p>
            )}

            {/* Siempre en el mismo lugar: así sus diálogos no se cierran al cambiar la proyección. */}
            <GastosSection />

            {hayGastos && <Tablas datos={data} />}

            <p className="text-xs text-muted-foreground">
                En la proyección, los gastos anuales se reparten en 12 meses.
            </p>
        </div>
    )
}
