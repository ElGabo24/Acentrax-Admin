import { cn } from '@/lib/utils'
import { dinero } from '../utils/formato'

export interface Renglon {
    nombre: string
    monto: number
    /** Parte de la base, de 0 a 1; `null` si no hay contra qué medir. */
    parte: number | null
    barra: string
    fuerte?: boolean
    /** Va después de una línea: el resultado de la resta. */
    total?: boolean
}

interface Props {
    etiqueta: string
    monto: number
    frase: React.ReactNode
    nota?: React.ReactNode
    renglones: Renglon[]
    formato?: (n: number) => string
}

/** La cifra que importa y, al lado, de dónde sale renglón por renglón. */
export const RepartoDinero = ({ etiqueta, monto, frase, nota, renglones, formato = dinero }: Props) => (
    <section className="surface grid gap-6 p-5 lg:grid-cols-[minmax(0,15rem)_minmax(0,1fr)] lg:gap-10">
        <div>
            <p className="text-sm text-muted-foreground">{etiqueta}</p>
            <p className={cn('text-4xl font-semibold tracking-tight', monto < 0 && 'text-destructive')}>{formato(monto)}</p>
            <p className="mt-2 text-sm">{frase}</p>
            {nota && <p className="mt-1 text-xs text-muted-foreground">{nota}</p>}
        </div>

        <dl className="space-y-2.5 text-sm">
            {renglones.map((r) => (
                <div
                    key={r.nombre}
                    className={cn(
                        'grid grid-cols-[minmax(0,1fr)_auto_3rem] items-center gap-3 sm:grid-cols-[minmax(0,9rem)_minmax(0,1fr)_6.5rem_3rem]',
                        r.total && 'border-t pt-2.5'
                    )}
                >
                    <dt className={cn('truncate', r.fuerte ? 'font-semibold' : 'text-muted-foreground')}>{r.nombre}</dt>
                    <dd aria-hidden className="hidden h-2.5 sm:block">
                        {!!r.parte && r.parte > 0 && (
                            <div className={cn('h-full min-w-1 rounded-r', r.barra)} style={{ width: `${Math.min(r.parte, 1) * 100}%` }} />
                        )}
                    </dd>
                    {/* `|| 0` evita un «-$0». */}
                    <dd className={cn('text-right tabular-nums', r.fuerte && 'font-semibold', r.total && r.monto < 0 && 'text-destructive')}>
                        {formato(r.monto || 0)}
                    </dd>
                    <dd className="text-right text-xs text-muted-foreground tabular-nums">
                        {r.parte === null ? '—' : r.parte > 0 && r.parte < 0.01 ? '<1 %' : `${Math.round(r.parte * 100)} %`}
                    </dd>
                </div>
            ))}
        </dl>
    </section>
)
