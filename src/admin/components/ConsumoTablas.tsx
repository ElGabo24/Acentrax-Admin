import { cn } from '@/lib/utils'
import type { ConsumoPlataforma, Cupo } from '../interfaces/consumo.interface'
import { SUPUESTOS_BASE, type Supuestos } from '../utils/calculadora'
import { consumoDe, resumirPorPlan } from '../utils/consumo'
import { dinero } from '../utils/formato'

const pct = (n: number | null) => (n === null ? '—' : `${Math.round(n * 100)} %`)
const rojo = (n: number) => n < 0 && 'text-destructive'
const numero = (n: number) => n.toLocaleString('es-MX')

const textoCupo = ({ usados, incluidos }: Cupo) => {
    if (incluidos === 0 && usados === 0) return '—'
    return `${numero(usados)} / ${incluidos === null ? '∞' : numero(incluidos)}`
}

const Seccion = ({ titulo, detalle, children }: { titulo: string; detalle: string; children: React.ReactNode }) => (
    <section className="surface overflow-hidden">
        <div className="px-5 pt-5 pb-3">
            <h2 className="text-base font-semibold">{titulo}</h2>
            <p className="text-xs text-muted-foreground">{detalle}</p>
        </div>
        <div className="overflow-x-auto">{children}</div>
    </section>
)

const Encabezado = ({ primera, resto }: { primera: string; resto: string[] }) => (
    <thead>
        <tr>
            <th>{primera}</th>
            {resto.map((c) => <th key={c} className="text-right">{c}</th>)}
        </tr>
    </thead>
)

export const ConsumoPorPlan = ({ datos, supuestos = SUPUESTOS_BASE }: { datos: ConsumoPlataforma; supuestos?: Supuestos }) => {
    const planes = resumirPorPlan(datos.empresas, datos.tarifas, supuestos)
    if (planes.length === 0) return null

    return (
        <Seccion
            titulo="Real contra calculado"
            detalle={`Cuánto de su cupo usó cada plan y cuánto gastó cada empresa en promedio. «Calculado» supone ${supuestos.usoPct} % de uso, como en la calculadora.`}
        >
            <table className="data-table">
                <Encabezado primera="Plan" resto={['Empresas', 'Uso WhatsApp', 'Uso IA', 'Uso timbres', 'Real', 'Calculado']} />
                <tbody>
                    {planes.map((p) => (
                        <tr key={p.codigo}>
                            <td className="font-medium whitespace-nowrap">{p.nombre}</td>
                            {[numero(p.empresas), pct(p.usoMensajes), pct(p.usoLecturas), pct(p.usoTimbres)].map((v, i) => (
                                <td key={i} className="text-right tabular-nums">{v}</td>
                            ))}
                            <td className="text-right font-medium tabular-nums">{dinero(p.real)}</td>
                            <td className="text-right text-muted-foreground tabular-nums">{dinero(p.calculado)}</td>
                        </tr>
                    ))}
                </tbody>
            </table>
        </Seccion>
    )
}

export const ConsumoPorEmpresa = ({ datos }: { datos: ConsumoPlataforma }) => (
    <Seccion titulo="Por empresa" detalle="Primero las que más consumen. «Queda» no resta gastos fijos.">
        <table className="data-table">
            <Encabezado
                primera="Empresa"
                resto={['WhatsApp', 'IA', 'Timbres', 'Ingreso', 'Stripe', 'Consumo', 'Distribuidor', 'Queda']}
            />
            <tbody>
                {datos.empresas.length === 0 && (
                    <tr><td colSpan={9} className="py-10 text-center text-muted-foreground">Sin empresas con movimiento en este mes.</td></tr>
                )}
                {datos.empresas.map((e) => (
                    <tr key={e.empresaId}>
                        <td className="min-w-40">
                            <div className="font-medium">{e.nombre}</div>
                            <div className="text-xs text-muted-foreground">
                                {[e.planNombre, e.estado === 'PRUEBA' ? 'en prueba' : null, e.distribuidor && `de ${e.distribuidor}`]
                                    .filter(Boolean)
                                    .join(' · ')}
                            </div>
                        </td>
                        {[e.mensajes, e.lecturasIa, e.timbres].map((c, i) => (
                            <td key={i} className="text-right whitespace-nowrap tabular-nums">{textoCupo(c)}</td>
                        ))}
                        {[e.ingreso, e.comisionPasarela, consumoDe(e), e.comisionDistribuidor].map((v, i) => (
                            <td key={i} className="text-right tabular-nums">{dinero(v)}</td>
                        ))}
                        <td className={cn('text-right font-medium tabular-nums', rojo(e.queda))}>{dinero(e.queda)}</td>
                    </tr>
                ))}
            </tbody>
        </table>
        {datos.mensajesSinEmpresa > 0 && (
            <p className="border-t px-5 py-2.5 text-xs text-muted-foreground">
                Además, {numero(datos.mensajesSinEmpresa)} mensajes de códigos y avisos de Acentrax: {dinero(datos.costoSinEmpresa)},
                ya incluidos en los totales.
            </p>
        )}
    </Seccion>
)

export const ConsumoDistribuidores = ({ datos }: { datos: ConsumoPlataforma }) => (
    <Seccion
        titulo="Distribuidores"
        detalle={`${datos.tarifas.distribuidorPorcentaje} % de lo cobrado en los primeros ${datos.tarifas.distribuidorMeses} meses de cada cliente. Se calcula sobre el monto registrado del pago; no registra si ya se pagó.`}
    >
        <table className="data-table">
            <Encabezado primera="Distribuidor" resto={['Empresas', 'Cobrado en el mes', 'Comisión']} />
            <tbody>
                {datos.distribuidores.length === 0 && (
                    <tr>
                        <td colSpan={4} className="py-8 text-center text-muted-foreground">
                            Ninguna empresa viene de un distribuidor. Marca a un agente como distribuidor en Prospectos → Agentes.
                        </td>
                    </tr>
                )}
                {datos.distribuidores.map((d) => (
                    <tr key={d.userId}>
                        <td className="font-medium">
                            {d.nombre}
                            {!d.activo && <span className="ml-2 text-xs font-normal text-muted-foreground">De baja</span>}
                        </td>
                        <td className="text-right tabular-nums">{numero(d.empresas)}</td>
                        <td className="text-right tabular-nums">{dinero(d.cobrado)}</td>
                        <td className="text-right font-medium tabular-nums">{dinero(d.comision)}</td>
                    </tr>
                ))}
            </tbody>
        </table>
    </Seccion>
)
