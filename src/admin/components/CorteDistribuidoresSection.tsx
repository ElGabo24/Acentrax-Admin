import { useState, type FormEvent } from 'react'
import { Eye } from 'lucide-react'
import { toast } from 'sonner'
import { mensajeDeError } from '@/api/apiError'
import { IconoCarga } from '@/components/custom/LogoCarga'
import { Button } from '@/components/ui/button'
import { Dialog, DialogContent, DialogDescription, DialogTitle } from '@/components/ui/dialog'
import type { CorteDistribuidor, LineaComision } from '../interfaces/prospectos.interface'
import { useCortes, useRegistrarPagoComision, useVerCuenta } from '../queries/agentes.queries'
import { errorDePago, fechasDeCorte, totalConAjuste } from '../utils/comisiones'
import { aFechaIso, dinero, fechaCorta, fechaDia } from '../utils/formato'
import { Campo, inputClass } from './Campo'

export const CorteDistribuidoresSection = () => {
    const { data, isError, refetch } = useCortes()
    const [pagando, setPagando] = useState<CorteDistribuidor | null>(null)

    if (isError) {
        return (
            <div className="surface p-6 text-sm">
                <p className="text-destructive">No se pudieron cargar las comisiones.</p>
                <Button variant="outline" size="sm" className="mt-3" onClick={() => void refetch()}>Reintentar</Button>
            </div>
        )
    }
    if (!data?.length) return null

    const { actual, siguiente } = fechasDeCorte(new Date())
    const porPagar = data.reduce((suma, c) => suma + c.total, 0)
    const enCurso = data.reduce((suma, c) => suma + c.enCurso, 0)

    return (
        <section className="space-y-3">
            <div>
                <h2 className="text-base font-semibold">Comisiones por pagar</h2>
                <p className="text-xs text-muted-foreground">Se paga la primera semana de cada mes, desde tu banco.</p>
            </div>
            <div className="grid gap-3 sm:grid-cols-2">
                <Corte titulo="Corte actual" fechas={actual} monto={porPagar} />
                <Corte titulo="Próximo corte (va sumando)" fechas={siguiente} monto={enCurso} />
            </div>
            {data.map((c) => <Tarjeta key={c.userId} corte={c} onPagar={() => setPagando(c)} />)}

            <Dialog open={pagando !== null} onOpenChange={(a) => !a && setPagando(null)}>
                <DialogContent className="max-w-md">
                    {pagando && <FormularioPago corte={pagando} onClose={() => setPagando(null)} />}
                </DialogContent>
            </Dialog>
        </section>
    )
}

const Corte = ({ titulo, fechas, monto }: { titulo: string; fechas: ReturnType<typeof fechasDeCorte>['actual']; monto: number }) => (
    <div className="surface p-5">
        <div className="text-xs text-muted-foreground">{titulo}</div>
        <div className="text-xl font-semibold tabular-nums">{dinero(monto)}</div>
        <div className="text-sm">
            Pagar del {fechaDia(fechas.pagarDel)} al {fechaDia(fechas.pagarAl)}
        </div>
        <div className="text-xs text-muted-foreground">Cobrado hasta el {fechaDia(fechas.cobradoHasta)}</div>
    </div>
)

const Tarjeta = ({ corte, onPagar }: { corte: CorteDistribuidor; onPagar: () => void }) => {
    const verCuenta = useVerCuenta()

    return (
        <div className="surface space-y-3 p-5">
            <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                    <div className="font-medium">{corte.nombre}{!corte.activo && ' · de baja'}</div>
                    {corte.cuenta ? (
                        <div className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
                            {corte.cuenta.titular} · {corte.cuenta.banco} ·{' '}
                            <span className="font-mono">{verCuenta.data?.clabe ?? `•••• ${corte.cuenta.ultimos4}`}</span>
                            <Button
                                variant="ghost"
                                size="sm"
                                disabled={verCuenta.isPending}
                                onClick={() => (verCuenta.data ? verCuenta.reset() : verCuenta.mutate(corte.userId))}
                            >
                                <Eye /> {verCuenta.data ? 'Ocultar' : 'Mostrar CLABE'}
                            </Button>
                        </div>
                    ) : (
                        <div className="text-xs text-destructive">Todavía no registra su cuenta.</div>
                    )}
                    {verCuenta.error && (
                        <p role="alert" className="text-xs text-destructive">
                            {mensajeDeError(verCuenta.error, 'No se pudo mostrar la cuenta.')}
                        </p>
                    )}
                </div>
                <div className="flex items-center gap-4">
                    <div className="text-right">
                        <div className="text-lg font-semibold tabular-nums">{dinero(corte.total)}</div>
                        <div className="text-xs text-muted-foreground">En curso este mes: {dinero(corte.enCurso)}</div>
                    </div>
                    <Button disabled={corte.lineas.length === 0 || !corte.cuenta} onClick={onPagar}>Marcar pagado</Button>
                </div>
            </div>

            {corte.lineas.length > 0 && <Lineas lineas={corte.lineas} />}

            {corte.pagos.length > 0 && (
                <details className="text-sm">
                    <summary className="cursor-pointer font-medium">Pagos anteriores ({corte.pagos.length})</summary>
                    <div className="mt-2 space-y-3">
                        {corte.pagos.map((p) => (
                            <div key={p.id} className="space-y-1">
                                <div className="text-muted-foreground">
                                    {fechaDia(p.fecha)} · <span className="font-medium text-foreground">{dinero(p.total)}</span> · ref.{' '}
                                    {p.referencia} · {p.banco} •••• {p.ultimos4}
                                    {p.ajuste !== 0 && ` · ajuste ${dinero(p.ajuste)}: ${p.motivoAjuste}`}
                                </div>
                                <Lineas lineas={p.lineas} />
                            </div>
                        ))}
                    </div>
                </details>
            )}
        </div>
    )
}

const Lineas = ({ lineas }: { lineas: LineaComision[] }) => (
    <div className="overflow-x-auto">
        <table className="data-table">
            <thead>
                <tr>
                    <th>Negocio</th>
                    <th>Cobrado el</th>
                    <th>Mes</th>
                    <th className="text-right">Plan cobrado</th>
                    <th className="text-right">Comisión</th>
                </tr>
            </thead>
            <tbody>
                {lineas.map((l, i) => (
                    <tr key={i}>
                        <td>{l.negocio}</td>
                        <td className="whitespace-nowrap">{fechaCorta(l.cobradoEn)}</td>
                        <td className="whitespace-nowrap">{l.numeroMes} de {l.meses}</td>
                        <td className="text-right tabular-nums">{dinero(l.cobrado)}</td>
                        <td className="text-right tabular-nums">{dinero(l.comision)}</td>
                    </tr>
                ))}
            </tbody>
        </table>
    </div>
)

const FormularioPago = ({ corte, onClose }: { corte: CorteDistribuidor; onClose: () => void }) => {
    const [fecha, setFecha] = useState(aFechaIso(new Date()))
    const [referencia, setReferencia] = useState('')
    const [ajusteTexto, setAjusteTexto] = useState('')
    const [motivo, setMotivo] = useState('')
    const ajuste = Number(ajusteTexto) || 0
    const total = totalConAjuste(corte.total, ajuste)
    const invalido = errorDePago(corte.total, referencia, ajuste, motivo)

    const mutation = useRegistrarPagoComision({
        onSuccess: () => {
            toast.success(`Pago de ${corte.nombre} registrado.`)
            onClose()
        },
    })

    const onSubmit = (e: FormEvent) => {
        e.preventDefault()
        if (invalido || !fecha) return
        mutation.mutate({
            userId: corte.userId,
            payload: { fecha, referencia: referencia.trim(), total, ajuste, motivoAjuste: ajuste === 0 ? null : motivo.trim() },
        })
    }

    return (
        <form onSubmit={onSubmit} className="flex flex-col gap-4">
            <div>
                <DialogTitle>Pago a {corte.nombre}</DialogTitle>
                <DialogDescription>
                    Haz primero la transferencia. Aquí solo queda anotada y ya no se puede deshacer.
                </DialogDescription>
            </div>

            <Campo etiqueta="Fecha de la transferencia">
                <input type="date" className={inputClass} value={fecha} max={aFechaIso(new Date())} onChange={(e) => setFecha(e.target.value)} />
            </Campo>
            <Campo etiqueta="Referencia o folio">
                <input className={inputClass} value={referencia} maxLength={80} autoFocus onChange={(e) => setReferencia(e.target.value)} />
            </Campo>
            <Campo etiqueta="Ajuste (opcional)" ayuda="Negativo para descontar, por ejemplo un reembolso.">
                <input className={inputClass} type="number" step="0.01" value={ajusteTexto} onChange={(e) => setAjusteTexto(e.target.value)} />
            </Campo>
            {ajuste !== 0 && (
                <Campo etiqueta="Motivo del ajuste">
                    <input className={inputClass} value={motivo} maxLength={200} onChange={(e) => setMotivo(e.target.value)} />
                </Campo>
            )}

            <p className="text-sm">
                Total transferido: <span className="font-semibold tabular-nums">{dinero(total)}</span>
            </p>

            {mutation.error && (
                <p role="alert" className="text-sm text-destructive">
                    {mensajeDeError(mutation.error, 'No se pudo registrar el pago.')}
                </p>
            )}

            <div className="flex justify-end gap-2">
                <Button type="button" variant="outline" onClick={onClose}>Cancelar</Button>
                <Button type="submit" disabled={invalido !== null || mutation.isPending}>
                    {mutation.isPending && <IconoCarga className="animate-spin" />}
                    Registrar pago
                </Button>
            </div>
        </form>
    )
}
