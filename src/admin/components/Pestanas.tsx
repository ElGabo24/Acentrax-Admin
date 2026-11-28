import { NavLink } from 'react-router'
import { cn } from '@/lib/utils'

export interface Pestana {
    to: string
    etiqueta: string
    fin?: boolean
}

export const Pestanas = ({ etiqueta, pestanas }: { etiqueta: string; pestanas: Pestana[] }) => (
    // La línea es una sombra: con borde y margen negativo sobraba 1px y salía una barra de desplazamiento.
    <nav
        className="-mx-1 flex gap-1 overflow-x-auto overflow-y-hidden px-1 shadow-[inset_0_-1px_0_var(--border)] [scrollbar-width:none]"
        aria-label={etiqueta}
    >
        {pestanas.map((p) => (
            <NavLink
                key={p.to}
                to={p.to}
                end={p.fin}
                className={({ isActive }) =>
                    cn(
                        'border-b-2 px-3 py-2 text-sm font-medium whitespace-nowrap transition-colors',
                        isActive ? 'border-primary text-foreground' : 'border-transparent text-muted-foreground hover:text-foreground'
                    )
                }
            >
                {p.etiqueta}
            </NavLink>
        ))}
    </nav>
)
