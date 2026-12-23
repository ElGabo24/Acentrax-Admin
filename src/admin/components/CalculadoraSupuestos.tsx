import { ChevronDown } from 'lucide-react'
import type { Supuestos, Tarifa } from '../utils/calculadora'
import { Campo } from './Campo'
import { NumeroInput } from './NumeroInput'

interface Props {
    supuestos: Supuestos
    tarifa: Tarifa
    onCambio: (cambios: Partial<Supuestos>) => void
}

type CampoNumerico = {
    [K in keyof Supuestos]: Supuestos[K] extends number ? K : never
}[keyof Supuestos]

const Grupo = ({ titulo, abierto, children }: { titulo: string; abierto?: boolean; children: React.ReactNode }) => (
    <details open={abierto} className="surface group">
        <summary className="flex cursor-pointer list-none items-center justify-between p-4 text-sm font-semibold [&::-webkit-details-marker]:hidden">
            {titulo}
            <ChevronDown aria-hidden className="size-4 text-muted-foreground transition-transform group-open:rotate-180" />
        </summary>
        <div className="grid grid-cols-2 items-start gap-3 px-4 pb-4">{children}</div>
    </details>
)

export const CalculadoraSupuestos = ({ supuestos, tarifa, onCambio }: Props) => {
    const campo = (clave: CampoNumerico, etiqueta: string, opciones?: { ayuda?: string; max?: number; ancho?: boolean }) => (
        <Campo etiqueta={etiqueta} ayuda={opciones?.ayuda} className={opciones?.ancho ? 'col-span-2' : undefined}>
            <NumeroInput valor={supuestos[clave]} max={opciones?.max} onCambio={(v) => onCambio({ [clave]: v })} />
        </Campo>
    )

    return (
        <div className="space-y-3">
            <p className="text-sm font-semibold">Supuestos</p>
            <Grupo titulo="Negocios" abierto>
                {campo('negocios', 'Clientes')}
                {campo('usoPct', 'Uso de cupos %', { max: 100 })}
                {campo('anualPct', 'Pagan el año %', { max: 100, ancho: true, ayuda: 'El año cuesta diez meses.' })}
            </Grupo>

            <Grupo titulo="Distribuidor">
                {campo('distPrimerPct', 'Primer pago %', { max: 100 })}
                {campo('distPct', 'Siguientes %', { max: 100 })}
                {campo('distMeses', 'Meses que se paga')}
                {campo('distClientesPct', 'Clientes que llegan por distribuidor %', {
                    max: 100,
                    ancho: true,
                    ayuda: 'Para el mes se supone que todos siguen dentro de esos meses.',
                })}
            </Grupo>

            <Grupo titulo="Redes sociales">
                {campo('redesMinimo', 'Mínimo al mes $')}
                {campo('redesPct', '% del ingreso', { max: 100 })}
                <p className="col-span-2 text-xs text-muted-foreground">Se gasta lo que sea mayor.</p>
            </Grupo>

            <Grupo titulo="Gastos fijos al mes">
                {campo('otrosFijos', 'Otros gastos $', { ancho: true, ayuda: 'Sueldos, herramientas, lo que venga.' })}
                <fieldset className="col-span-2 space-y-2">
                    <legend className="mb-2 text-sm font-medium">Infraestructura según clientes</legend>
                    {supuestos.infra.map((tramo, i) => (
                        <div key={tramo.hasta} className="flex items-center gap-3 text-sm">
                            <span className="w-28 shrink-0 text-muted-foreground">Hasta {tramo.hasta.toLocaleString('es-MX')}</span>
                            <NumeroInput
                                aria-label={`Infraestructura hasta ${tramo.hasta} clientes, pesos al mes`}
                                valor={tramo.costo}
                                onCambio={(costo) =>
                                    onCambio({ infra: supuestos.infra.map((t, j) => (j === i ? { ...t, costo } : t)) })
                                }
                            />
                        </div>
                    ))}
                </fieldset>
            </Grupo>

            <Grupo titulo="Complementos">
                {campo('complementoPct', 'Clientes que compran %', { max: 100, ancho: true })}
                {campo('complementoPrecio', 'Precio medio $')}
                {campo('complementoCosto', 'Costo medio $')}
            </Grupo>

            <Grupo titulo="Costo por unidad">
                {campo('whatsappUsd', 'WhatsApp US$')}
                {campo('tipoCambio', 'Pesos por dólar')}
                {campo('costoEscaneo', 'Escaneo IA $')}
                {campo('costoTimbre', 'Timbre $')}
                <Campo etiqueta="Stripe %">
                    <NumeroInput valor={tarifa.porcentaje} max={100} onCambio={(pasarelaPct) => onCambio({ pasarelaPct })} />
                </Campo>
                <Campo etiqueta="Stripe fijo $">
                    <NumeroInput valor={tarifa.fijo} onCambio={(pasarelaFijo) => onCambio({ pasarelaFijo })} />
                </Campo>
                <p className="col-span-2 text-xs text-muted-foreground">
                    Stripe sale de la tarifa guardada en Resumen mientras no la cambies aquí. Se le suma IVA.
                </p>
            </Grupo>
        </div>
    )
}
