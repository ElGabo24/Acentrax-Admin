import { useState } from 'react'
import { Search } from 'lucide-react'
import { cn } from '@/lib/utils'
import type { ConsumoEmpresa, ConsumoPlataforma, Cupo } from '../interfaces/consumo.interface'
import { SUPUESTOS_BASE, type Supuestos } from '../utils/calculadora'
import { consumoDe, resumirPorPlan } from '../utils/consumo'
import { dinero } from '../utils/formato'
import { Pildora } from './EstadoBadge'

const numero = (n: number) => n.toLocaleString('es-MX')

/** Barra de cuánto del cupo se ha usado; se pone de aviso al 80 %. */
const Uso = ({ nombre, parte, texto }: { nombre: string; parte: number | null; texto: string }) => (
    <div className="grid grid-cols-[4.5rem_minmax(3rem,1fr)_auto] items-center gap-2 text-xs">
        <span className="text-muted-foreground">{nombre}</span>
        <span aria-hidden className="h-1.5 overflow-hidden rounded-full bg-muted">
            <span
                className={cn('block h-full rounded-full', (parte ?? 0) >= 0.8 ? 'bg-warning' : 'bg-chart-1')}
                style={{ width: `${Math.min(parte ?? 0, 1) * 100}%` }}
            />
        </span>
        <span className="min-w-14 text-right tabular-nums">{texto}</span>
    </div>
)

const Cupos = ({ empresa }: { empresa: ConsumoEmpresa }) => {
    const cupos: [string, Cupo][] = [['WhatsApp', empresa.mensajes], ['IA', empresa.lecturasIa], ['Timbres', empresa.timbres]]
    const conAlgo = cupos.filter(([, c]) => c.usados > 0 || c.incluidos !== 0)
    if (conAlgo.length === 0) return <span className="text-xs text-muted-foreground">Su plan no trae cupos</span>

    return (
        <div className="w-60 space-y-1">
            {conAlgo.map(([nombre, c]) => (
                <Uso
                    key={nombre}
                    nombre={nombre}
                    parte={c.incluidos ? c.usados / c.incluidos : null}
                    texto={`${numero(c.usados)} de ${c.incluidos === null ? '∞' : numero(c.incluidos)}`}
                />
            ))}
        </div>
    )
}

const Vacio = ({ children }: { children: React.ReactNode }) => (
    <p className="surface px-5 py-10 text-center text-sm text-muted-foreground">{children}</p>
)

export const ConsumoPorEmpresa = ({ datos }: { datos: ConsumoPlataforma }) => {
    const [texto, setTexto] = useState('')
    const buscado = texto.trim().toLowerCase()
    const empresas = datos.empresas.filter((e) => e.nombre.toLowerCase().includes(buscado))

    if (datos.empresas.length === 0) return <Vacio>Sin empresas con movimiento en este mes.</Vacio>

    return (
        <div className="space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="relative min-w-56 flex-1 sm:max-w-sm">
                    <Search className="pointer-events-none absolute top-1/2 left-2.5 size-4 -translate-y-1/2 text-muted-foreground" />
                    <input
                        type="search"
                        placeholder="Buscar empresa por nombre"
                        aria-label="Buscar por nombre"
                        className="field w-full pl-8"
                        value={texto}
                        onChange={(e) => setTexto(e.target.value)}
                    />
                </div>
                <p className="text-xs text-muted-foreground">Primero las que más consumen.</p>
            </div>

            <section className="surface overflow-x-auto">
                <table className="data-table">
                    <thead>
                        <tr>
                            <th>Empresa</th>
                            <th>Uso de su plan</th>
                            <th className="text-right">Pagó</th>
                            <th className="text-right">Te cuesta</th>
                            <th className="text-right">Te queda</th>
                        </tr>
                    </thead>
                    <tbody>
                        {empresas.length === 0 && (
                            <tr><td colSpan={5} className="py-8 text-center text-muted-foreground">Ninguna empresa con ese nombre.</td></tr>
                        )}
                        {empresas.map((e) => <FilaEmpresa key={e.empresaId} e={e} />)}
                    </tbody>
                </table>
            </section>

            {datos.mensajesSinEmpresa > 0 && (
                <p className="text-xs text-muted-foreground">
                    Además, {numero(datos.mensajesSinEmpresa)} mensajes de códigos y avisos de Vendiaa: {dinero(datos.costoSinEmpresa)},
                    ya incluidos en los totales.
                </p>
            )}
        </div>
    )
}

const FilaEmpresa = ({ e }: { e: ConsumoEmpresa }) => {
    const gastos = [
        { nombre: 'Stripe', monto: e.comisionPasarela },
        { nombre: 'consumo', monto: consumoDe(e) },
        { nombre: 'distribuidor', monto: e.comisionDistribuidor },
    ].filter((g) => g.monto > 0)

    return (
        <tr>
            <td className="min-w-44">
                <div className="flex flex-wrap items-center gap-2 font-medium">
                    {e.nombre}
                    {e.estado === 'PRUEBA' && <Pildora className="bg-secondary text-secondary-foreground">En prueba</Pildora>}
                </div>
                <div className="text-xs text-muted-foreground">
                    {[e.planNombre, e.distribuidor && `de ${e.distribuidor}`].filter(Boolean).join(' · ')}
                </div>
            </td>
            <td><Cupos empresa={e} /></td>
            <td className="text-right tabular-nums">{dinero(e.ingreso)}</td>
            <td className="text-right">
                <div className="tabular-nums">{dinero(gastos.reduce((s, g) => s + g.monto, 0))}</div>
                <div className="text-xs whitespace-nowrap text-muted-foreground">
                    {gastos.map((g) => `${g.nombre} ${dinero(g.monto)}`).join(' · ')}
                </div>
            </td>
            <td className={cn('text-right text-base font-semibold tabular-nums', e.queda < 0 && 'text-destructive')}>{dinero(e.queda)}</td>
        </tr>
    )
}

export const ConsumoPorPlan = ({ datos, supuestos = SUPUESTOS_BASE }: { datos: ConsumoPlataforma; supuestos?: Supuestos }) => {
    const planes = resumirPorPlan(datos.empresas, datos.tarifas, supuestos)
    if (planes.length === 0) return <Vacio>Ninguna empresa con plan tuvo movimiento en este mes.</Vacio>

    return (
        <div className="space-y-3">
            <p className="text-xs text-muted-foreground">
                Lo que gastó en promedio cada empresa, contra lo que esperaba la calculadora con {supuestos.usoPct} % de uso.
            </p>
            <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-4">
                {planes.map((p) => {
                    const diferencia = p.real - p.calculado
                    return (
                        <article key={p.codigo} className="surface space-y-4 p-5">
                            <div>
                                <h3 className="font-semibold">{p.nombre}</h3>
                                <p className="text-xs text-muted-foreground">
                                    {numero(p.empresas)} {p.empresas === 1 ? 'empresa' : 'empresas'}
                                </p>
                            </div>
                            <div>
                                <p className="text-2xl font-semibold tracking-tight">{dinero(p.real)}</p>
                                <p className="text-xs text-muted-foreground">gasto real por empresa · esperado {dinero(p.calculado)}</p>
                                <p className={cn('mt-1 text-xs font-medium', diferencia > 0.005 ? 'text-warning' : 'text-success')}>
                                    {Math.abs(diferencia) <= 0.005
                                        ? 'Igual a lo esperado'
                                        : `${dinero(Math.abs(diferencia))} ${diferencia > 0 ? 'más' : 'menos'} de lo esperado`}
                                </p>
                            </div>
                            <div className="space-y-1">
                                {([['WhatsApp', p.usoMensajes], ['IA', p.usoLecturas], ['Timbres', p.usoTimbres]] as const).map(([nombre, uso]) => (
                                    <Uso key={nombre} nombre={nombre} parte={uso} texto={uso === null ? '—' : `${Math.round(uso * 100)} %`} />
                                ))}
                            </div>
                        </article>
                    )
                })}
            </div>
        </div>
    )
}

export const ConsumoDistribuidores = ({ datos }: { datos: ConsumoPlataforma }) => {
    const { distribuidorPrimerPorcentaje, distribuidorPorcentaje, distribuidorMeses } = datos.tarifas

    return (
        <div className="space-y-3">
            <p className="text-xs text-muted-foreground">
                {distribuidorPrimerPorcentaje} % del primer pago de cada cliente y {distribuidorPorcentaje} % de los siguientes, hasta{' '}
                {distribuidorMeses} meses pagados. Lo que ya pagaste se ve en Prospectos → Agentes.
            </p>
            {datos.distribuidores.length === 0 ? (
                <Vacio>Ninguna empresa viene de un distribuidor. Marca a un agente como distribuidor en Prospectos → Agentes.</Vacio>
            ) : (
                <section className="surface overflow-x-auto">
                    <table className="data-table">
                        <thead>
                            <tr>
                                <th>Distribuidor</th>
                                <th className="text-right">Empresas</th>
                                <th className="text-right">Cobrado en el mes</th>
                                <th className="text-right">Comisión</th>
                            </tr>
                        </thead>
                        <tbody>
                            {datos.distribuidores.map((d) => (
                                <tr key={d.userId}>
                                    <td className="font-medium">
                                        {d.nombre}
                                        {!d.activo && <span className="ml-2 text-xs font-normal text-muted-foreground">De baja</span>}
                                    </td>
                                    <td className="text-right tabular-nums">{numero(d.empresas)}</td>
                                    <td className="text-right tabular-nums">{dinero(d.cobrado)}</td>
                                    <td className="text-right font-semibold tabular-nums">{dinero(d.comision)}</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </section>
            )}
        </div>
    )
}
