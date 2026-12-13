import { useState } from 'react'
import { cn } from '@/lib/utils'
import { inputClass } from './Campo'

interface Props {
    valor: number
    onCambio: (valor: number) => void
    max?: number
    className?: string
    'aria-label'?: string
}

/** Número no negativo que se puede borrar mientras se escribe: al salir vuelve al último válido. */
export const NumeroInput = ({ valor, onCambio, max, className, ...resto }: Props) => {
    const [borrador, setBorrador] = useState<string | null>(null)

    return (
        <input
            {...resto}
            type="number"
            inputMode="decimal"
            min={0}
            max={max}
            step="any"
            className={cn(inputClass, 'tabular-nums', className)}
            value={borrador ?? String(valor)}
            onChange={(e) => {
                const texto = e.target.value
                setBorrador(texto)
                const n = Number(texto)
                if (texto !== '' && n >= 0 && (max === undefined || n <= max)) onCambio(n)
            }}
            onBlur={() => setBorrador(null)}
        />
    )
}
