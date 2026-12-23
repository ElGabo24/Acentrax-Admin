/** Lo que se transfiere: el corte más el ajuste, a centavos. */
export const totalConAjuste = (corte: number, ajuste: number): number => Math.round((corte + ajuste) * 100) / 100

export const errorDePago = (corte: number, referencia: string, ajuste: number, motivo: string): string | null => {
    if (!referencia.trim()) return 'Anota la referencia de la transferencia.'
    if (ajuste !== 0 && !motivo.trim()) return 'Explica el motivo del ajuste.'
    if (totalConAjuste(corte, ajuste) < 0) return 'El ajuste no puede ser mayor que el corte.'
    return null
}

const iso = (anio: number, mes: number, dia: number) => new Date(Date.UTC(anio, mes, dia)).toISOString().slice(0, 10)

/** El corte vigente junta lo cobrado hasta el mes pasado y se paga del 1 al 7; el siguiente, un mes después. */
export const fechasDeCorte = (ahora: Date) => {
    const [anio, mes] = new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Mexico_City' })
        .format(ahora)
        .split('-')
        .map(Number)
    // Date.UTC cuenta los meses desde 0: `mes - 1` es el actual.
    const corte = (despues: number) => ({
        cobradoHasta: iso(anio, mes - 1 + despues, 0),
        pagarDel: iso(anio, mes - 1 + despues, 1),
        pagarAl: iso(anio, mes - 1 + despues, 7),
    })
    return { actual: corte(0), siguiente: corte(1) }
}
