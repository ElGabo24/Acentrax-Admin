import { useState, type FormEvent } from 'react'
import { Link } from 'react-router'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import { mensajeDeError } from '@/api/apiError'
import type { TarifasPayload, TarifasPlataforma } from '../interfaces/consumo.interface'
import { useGuardarTarifas } from '../queries/consumo.queries'
import { dinero } from '../utils/formato'
import { Campo } from './Campo'
import { NumeroInput } from './NumeroInput'

const CAMPOS: { clave: keyof TarifasPayload; etiqueta: string; max: number }[] = [
    { clave: 'whatsappUsd', etiqueta: 'WhatsApp por mensaje (US$)', max: 10 },
    { clave: 'tipoCambio', etiqueta: 'Pesos por dólar', max: 1000 },
    { clave: 'distribuidorPrimerPorcentaje', etiqueta: 'Comisión del primer pago %', max: 100 },
    { clave: 'distribuidorPorcentaje', etiqueta: 'Comisión de los siguientes %', max: 100 },
    { clave: 'distribuidorMeses', etiqueta: 'Meses con comisión', max: 60 },
]

const GRUPOS: { titulo: string; claves: (keyof TarifasPayload)[] }[] = [
    { titulo: 'Mensajes y dólar', claves: ['whatsappUsd', 'tipoCambio'] },
    { titulo: 'Comisión del distribuidor', claves: ['distribuidorPrimerPorcentaje', 'distribuidorPorcentaje', 'distribuidorMeses'] },
]

export const TarifasSection = ({ tarifas }: { tarifas: TarifasPlataforma }) => {
    const [valores, setValores] = useState<TarifasPayload>({
        whatsappUsd: tarifas.whatsappUsd,
        tipoCambio: tarifas.tipoCambio,
        distribuidorPorcentaje: tarifas.distribuidorPorcentaje,
        distribuidorMeses: tarifas.distribuidorMeses,
        distribuidorPrimerPorcentaje: tarifas.distribuidorPrimerPorcentaje,
    })
    const guardar = useGuardarTarifas({ onSuccess: () => { toast.success('Tarifas guardadas.') } })
    const sinCambios = CAMPOS.every(({ clave }) => valores[clave] === tarifas[clave])

    const onSubmit = (e: FormEvent) => {
        e.preventDefault()
        guardar.mutate({ ...valores, distribuidorMeses: Math.round(valores.distribuidorMeses) })
    }

    return (
        <form onSubmit={onSubmit} className="surface space-y-4 p-5">
            <div>
                <h2 className="text-base font-semibold">Tarifas</h2>
                <p className="text-xs text-muted-foreground">
                    Las comparte todo el equipo y recalculan todos los meses. El timbre cuesta {dinero(tarifas.costoTimbre)} y se
                    cambia en <Link to="/facturacion" className="underline">Facturación</Link>; la IA usa el costo de cada lectura. Un cambio
                    de comisión o de meses aplica a los clientes que paguen por primera vez de ahora en adelante.
                </p>
            </div>
            {GRUPOS.map(({ titulo, claves }) => (
                <fieldset key={titulo} className="space-y-2">
                    <legend className="mb-2 text-sm font-semibold">{titulo}</legend>
                    <div className="grid items-start gap-3 sm:grid-cols-3">
                        {CAMPOS.filter((c) => claves.includes(c.clave)).map(({ clave, etiqueta, max }) => (
                            <Campo key={clave} etiqueta={etiqueta}>
                                <NumeroInput valor={valores[clave]} max={max} onCambio={(v) => setValores((a) => ({ ...a, [clave]: v }))} />
                            </Campo>
                        ))}
                    </div>
                </fieldset>
            ))}
            {guardar.error && (
                <p role="alert" className="text-sm text-destructive">
                    {mensajeDeError(guardar.error, 'No se pudieron guardar las tarifas.')}
                </p>
            )}
            <Button type="submit" disabled={sinCambios || guardar.isPending}>Guardar tarifas</Button>
        </form>
    )
}
