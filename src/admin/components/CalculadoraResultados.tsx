import { cn } from '@/lib/utils'
import {
    ESCALAS, proyectar, puntoDeEquilibrio, resumenPlan, type PlanSim, type Supuestos, type Tarifa,
} from '../utils/calculadora'
import { dinero, fraseDeMargen } from '../utils/formato'
import { RepartoDinero } from './RepartoDinero'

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
    const parte = (n: number) => (hoy.ingreso > 0 ? n / hoy.ingreso : null)
    const gasto = (nombre: string, monto: number) => ({ nombre, monto: -monto, parte: parte(monto), barra: 'bg-chart-1/55' })

    return (
        <RepartoDinero
            etiqueta={`Utilidad al mes con ${clientes(supuestos.negocios)}`}
            monto={hoy.utilidad}
            frase={fraseDeMargen(hoy.ingreso, hoy.utilidad)}
            nota={
                <>
                    Al año: {mxn(hoy.utilidad * 12)}, antes de impuestos. Consumos: Stripe, WhatsApp, IA y facturas.
                    <br />
                    {equilibrio === null ? 'No se alcanza el punto de equilibrio' : `Dejas de perder con ${clientes(equilibrio)}`}
                    {sinRedes !== null && ` (${sinRedes.toLocaleString('es-MX')} sin contar redes)`}.
                </>
            }
            formato={mxn}
            renglones={[
                { nombre: 'Ingreso', monto: hoy.ingreso, parte: parte(hoy.ingreso), barra: 'bg-chart-1', fuerte: true },
                gasto('Infraestructura', hoy.infra),
                gasto('Consumos', hoy.consumos),
                gasto('Distribuidor', hoy.distribuidor),
                gasto('Redes sociales', hoy.redes),
                gasto('Otros gastos', hoy.otros),
                { nombre: 'Utilidad', monto: hoy.utilidad, parte: parte(Math.max(hoy.utilidad, 0)), barra: 'bg-chart-2', fuerte: true, total: true },
            ]}
        />
    )
}

export type VistaResultados = 'cliente' | 'plan' | 'crecer'

export const CalculadoraResultados = ({ planes, supuestos, tarifa, vista }: Props & { vista: VistaResultados }) => {
    const resumen = planes.map((p) => resumenPlan(p, supuestos, tarifa))
    const escalas = [...new Set([...ESCALAS, supuestos.negocios])].sort((a, b) => a - b).map((n) => proyectar(n, planes, supuestos, tarifa))
    const mayor = supuestos.infra.reduce((m, t) => Math.max(m, t.hasta), 0)

    return (
        <>
            {vista === 'cliente' && <Seccion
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
            </Seccion>}

            {vista === 'plan' && <Seccion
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
            </Seccion>}

            {vista === 'crecer' && <Seccion titulo="Al crecer" detalle="El mismo reparto de planes con distinto número de clientes, al mes.">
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
            </Seccion>}

            {vista === 'crecer' && escalas.some((e) => e.negocios > mayor) && (
                <p className="text-xs text-muted-foreground">
                    Arriba de {mayor.toLocaleString('es-MX')} clientes se usa el último escalón de infraestructura.
                </p>
            )}
        </>
    )
}
