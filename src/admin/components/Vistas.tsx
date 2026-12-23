import { cn } from '@/lib/utils'

/** Pestañas dentro de una pantalla; las de rutas son `Pestanas`. */
export const Vistas = <C extends string>({ etiqueta, vistas, actual, onCambio }: {
    etiqueta: string
    vistas: readonly { clave: C; etiqueta: string }[]
    actual: C
    onCambio: (clave: C) => void
}) => (
    <div role="tablist" aria-label={etiqueta} className="flex gap-1 overflow-x-auto overflow-y-hidden shadow-[inset_0_-1px_0_var(--border)] [scrollbar-width:none]">
        {vistas.map((v) => (
            <button
                key={v.clave}
                type="button"
                role="tab"
                aria-selected={actual === v.clave}
                onClick={() => onCambio(v.clave)}
                className={cn(
                    'border-b-2 px-3 py-2 text-sm font-medium whitespace-nowrap transition-colors',
                    actual === v.clave ? 'border-primary text-foreground' : 'border-transparent text-muted-foreground hover:text-foreground'
                )}
            >
                {v.etiqueta}
            </button>
        ))}
    </div>
)
