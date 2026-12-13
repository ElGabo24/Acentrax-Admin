import { cn } from '@/lib/utils'
import {
    ESCALAS, proyectar, puntoDeEquilibrio, resumenPlan, type PlanSim, type Supuestos, type Tarifa,
} from '../utils/calculadora'
import { dinero } from '../utils/formato'
import { StatTile } from './StatTile'

interface Props {
    planes: PlanSim[]
    supuestos: Supuestos
    tarifa: Tarifa
}

const mxn = (n: number) => dinero(Math.round(n) || 0, 'MXN', 0)
const pct = (n: number | null) => (n === null ? '—' : `${Math.round(n * 100)} %`)
const rojo = (n: number | null) => n !== null && n < 0 && 'text-destructive'
const clientes = (n: number) => `${n.toLocaleString('es-MX')} ${n === 1 ? 'cliente' : 'clientes'}`

const Seccion = ({ titulo, detalle, children }: { titulo: string; detalle: string; children: React.ReactNode }) => (
    <section className="surface overflow-hidden">
        <div className="px-5 pt-5 pb-3">
            <h3 className="text-base font-semibold">{titulo}</h3>
            <p className="text-xs text-muted-foreground">{detalle}</p>
        </div>
        <div className="overflow-x-auto">{children}</div>
    </section>
)

export const CalculadoraTotales = ({ planes, supuestos, tarifa }: Props) => {
    const hoy = proyectar(supuestos.negocios, planes, supuestos, tarifa)
    const equilibrio = puntoDeEquilibrio(planes, supuestos, tarifa)
    const sinRedes = puntoDeEquilibrio(planes, supuestos, tarifa, false)

    return (
        <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
            <StatTile
                destacado
                negativo={hoy.utilidad < 0}
                etiqueta={`Utilidad al mes con ${clientes(supuestos.negocios)}`}
                valor={mxn(hoy.utilidad)}
                detalle={hoy.margen === null ? 'Sin ingresos' : `Margen de ${pct(hoy.margen)}, antes de impuestos`}
                className="col-span-2 lg:col-span-1"
            />
            <StatTile etiqueta="Ingreso al mes" valor={mxn(hoy.ingreso)} detalle="Planes y complementos, sin IVA" />
            <StatTile etiqueta="Gasto al mes" valor={mxn(hoy.costos)} detalle="Todo lo de la tabla de abajo" />
            <StatTile
                etiqueta="Punto de equilibrio"
                valor={equilibrio === null ? 'No se alcanza' : clientes(equilibrio)}
                detalle={sinRedes === null ? 'Tampoco sin redes' : `${sinRedes.toLocaleString('es-MX')} sin contar redes`}
                className="col-span-2 lg:col-span-1"
            />
        </div>
    )
}

export const CalculadoraResultados = ({ planes, supuestos, tarifa }: Props) => {
    const hoy = proyectar(supuestos.negocios, planes, supuestos, tarifa)
    const resumen = planes.map((p) => resumenPlan(p, supuestos, tarifa))
    const escalas = [...new Set([...ESCALAS, supuestos.negocios])].sort((a, b) => a - b).map((n) => proyectar(n, planes, supuestos, tarifa))
    const gastos = [
        { nombre: 'Infraestructura', monto: hoy.infra },
        { nombre: 'Consumos (Stripe, WhatsApp, IA, facturas)', monto: hoy.consumos },
        { nombre: 'Distribuidor', monto: hoy.distribuidor },
        { nombre: 'Redes sociales', monto: hoy.redes },
        { nombre: 'Otros gastos', monto: hoy.otros },
    ]
    const mayor = supuestos.infra.reduce((m, t) => Math.max(m, t.hasta), 0)

    return (
        <>
            <Seccion titulo="En qué se va" detalle={`Gasto de un mes con ${clientes(supuestos.negocios)}.`}>
                <table className="data-table">
                    <thead>
                        <tr><th>Gasto</th><th className="text-right">Al mes</th><th className="text-right">Al año</th><th className="text-right">Del ingreso</th></tr>
                    </thead>
                    <tbody>
                        {gastos.map((g) => (
                            <tr key={g.nombre}>
                                <td>{g.nombre}</td>
                                <td className="text-right tabular-nums">{mxn(g.monto)}</td>
                                <td className="text-right text-muted-foreground tabular-nums">{mxn(g.monto * 12)}</td>
                                <td className="text-right text-muted-foreground tabular-nums">{pct(hoy.ingreso > 0 ? g.monto / hoy.ingreso : null)}</td>
                            </tr>
                        ))}
                    </tbody>
                    <tfoot>
                        <tr className="border-t bg-muted/40 font-semibold">
                            <td className="px-4 py-3">Total</td>
                            <td className="px-4 py-3 text-right tabular-nums">{mxn(hoy.costos)}</td>
                            <td className="px-4 py-3 text-right tabular-nums">{mxn(hoy.costos * 12)}</td>
                            <td className="px-4 py-3 text-right tabular-nums">{pct(hoy.ingreso > 0 ? hoy.costos / hoy.ingreso : null)}</td>
                        </tr>
                    </tfoot>
                </table>
            </Seccion>

            <Seccion
                titulo="Costo por cliente"
                detalle={`Un mes con ${supuestos.usoPct} % de los cupos, pagando distribuidor y apartando ${supuestos.redesPct} % para redes.`}
            >
                <table className="data-table">
                    <thead>
                        <tr>
                            <th>Plan</th>
                            {['Precio', 'Stripe', 'WhatsApp', 'IA y facturas', 'Distribuidor', 'Redes', 'Costo', 'Queda'].map((c) => (
                                <th key={c} className="text-right">{c}</th>
                            ))}
                        </tr>
                    </thead>
                    <tbody>
                        {resumen.map(({ plan, tipico, margenTodo }) => (
                            <tr key={plan.id}>
                                <td className="font-medium whitespace-nowrap">{plan.nombre}</td>
                                {[plan.precio, tipico.pasarela, tipico.whatsapp, tipico.iaFacturas, tipico.distribuidor, tipico.redes, tipico.total].map((v, i) => (
                                    <td key={i} className="text-right tabular-nums">{mxn(v)}</td>
                                ))}
                                <td className={cn('text-right font-medium tabular-nums', rojo(margenTodo))}>{pct(margenTodo)}</td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </Seccion>

            <Seccion
                titulo="Cuánto deja cada plan"
                detalle={`El peor caso gasta todos los cupos y paga distribuidor y redes. Comisión: total por cliente en ${supuestos.distMeses} meses. Tope: lo máximo en redes para conseguir un cliente (lo que deja en 3 meses).`}
            >
                <table className="data-table">
                    <thead>
                        <tr>
                            <th>Plan</th>
                            <th className="text-right">Directo</th>
                            <th className="text-right">Con distribuidor</th>
                            <th className="text-right">Peor caso</th>
                            <th className="text-right">Comisión</th>
                            <th className="text-right">Tope redes</th>
                        </tr>
                    </thead>
                    <tbody>
                        {resumen.map((r) => (
                            <tr key={r.plan.id}>
                                <td className="font-medium whitespace-nowrap">{r.plan.nombre}</td>
                                <td className={cn('text-right whitespace-nowrap tabular-nums', rojo(r.margenDirecto))}>
                                    {pct(r.margenDirecto)} <span className="text-muted-foreground">({mxn(r.quedaDirecto)})</span>
                                </td>
                                <td className={cn('text-right whitespace-nowrap tabular-nums', rojo(r.margenTodo))}>
                                    {pct(r.margenTodo)} <span className="text-muted-foreground">({mxn(r.quedaTodo)})</span>
                                </td>
                                <td className={cn('text-right tabular-nums', rojo(r.margenPeor))}>{pct(r.margenPeor)}</td>
                                <td className="text-right tabular-nums">{mxn(r.comisionPorCliente)}</td>
                                <td className="text-right tabular-nums">{mxn(r.topeRedes)}</td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </Seccion>

            <Seccion titulo="Al crecer" detalle="El mismo reparto de planes con distinto número de clientes, al mes.">
                <table className="data-table">
                    <thead>
                        <tr>
                            <th>Clientes</th>
                            {['Ingreso', 'Infra', 'Consumos', 'Distribuidor', 'Redes', 'Otros', 'Utilidad', 'Margen'].map((c) => (
                                <th key={c} className="text-right">{c}</th>
                            ))}
                        </tr>
                    </thead>
                    <tbody>
                        {escalas.map((e) => (
                            <tr key={e.negocios} className={cn(e.negocios === supuestos.negocios && 'bg-accent')}>
                                <td className="font-medium tabular-nums">{e.negocios.toLocaleString('es-MX')}</td>
                                {[e.ingreso, e.infra, e.consumos, e.distribuidor, e.redes, e.otros].map((v, i) => (
                                    <td key={i} className="text-right tabular-nums">{mxn(v)}</td>
                                ))}
                                <td className={cn('text-right font-medium tabular-nums', rojo(e.utilidad))}>{mxn(e.utilidad)}</td>
                                <td className={cn('text-right tabular-nums', rojo(e.margen))}>{pct(e.margen)}</td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </Seccion>

            {escalas.some((e) => e.negocios > mayor) && (
                <p className="text-xs text-muted-foreground">
                    Arriba de {mayor.toLocaleString('es-MX')} clientes se usa el último escalón de infraestructura.
                </p>
            )}
        </>
    )
}
