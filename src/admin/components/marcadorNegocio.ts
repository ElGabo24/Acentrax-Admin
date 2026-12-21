/** Mezcla un color #rrggbb con otro (`t` = cuánto del segundo, de 0 a 1). */
const mezclar = (a: string, b: string, t: number): string => {
    const canal = (hex: string, i: number) => parseInt(hex.slice(1 + i * 2, 3 + i * 2), 16)
    return `#${[0, 1, 2].map((i) => Math.round(canal(a, i) * (1 - t) + canal(b, i) * t).toString(16).padStart(2, '0')).join('')}`
}

export const MARCADOR_ANCHO = 44
export const MARCADOR_ALTO = 57

/** El pin de tienda con personas, pintado del color del estado. Devuelve una URL de datos para usarla como ícono. */
export const marcadorNegocio = (color: string): string => {
    const oscuro = mezclar(color, '#000000', 0.6)
    const claro = mezclar(color, '#ffffff', 0.6)
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="225 50 805 1040">
<path d="M627 1080C610 1080 603 1070 597 1060C480 890 237 660 237 445A390 390 0 0 1 1017 445C1017 660 770 890 655 1060C650 1070 643 1080 627 1080Z" fill="${color}" stroke="#fff" stroke-width="14"/>
<circle cx="626" cy="450" r="318" fill="#fff" stroke="${claro}" stroke-width="22"/>
<rect x="443" y="244" width="358" height="36" rx="14" fill="${oscuro}"/>
<path d="M463 280H782L846 368C862 392 856 428 828 436H430C400 428 388 392 404 366Z" fill="${color}"/>
<path d="M523 282H585L578 385H490ZM655 282H720L752 385H665Z" fill="#fff"/>
<g fill="${color}" stroke="#fff" stroke-width="8"><circle cx="440" cy="405" r="42"/><circle cx="530" cy="405" r="42"/><circle cx="620" cy="405" r="42"/><circle cx="710" cy="405" r="42"/><circle cx="800" cy="405" r="42"/></g>
<rect x="428" y="440" width="22" height="170" fill="${oscuro}"/>
<rect x="786" y="440" width="22" height="100" fill="${oscuro}"/>
<rect x="472" y="462" width="132" height="148" rx="6" fill="${claro}" stroke="${oscuro}" stroke-width="10"/>
<rect x="577" y="528" width="14" height="46" rx="7" fill="${oscuro}"/>
<rect x="635" y="466" width="130" height="80" rx="6" fill="none" stroke="${oscuro}" stroke-width="12"/>
<rect x="398" y="612" width="268" height="28" rx="14" fill="${oscuro}"/>
<circle cx="788" cy="610" r="120" fill="#fff" stroke="${oscuro}" stroke-width="16"/>
<g fill="${oscuro}"><circle cx="788" cy="570" r="26"/><circle cx="733" cy="598" r="20"/><circle cx="844" cy="598" r="20"/><rect x="752" y="600" width="74" height="64" rx="28"/><rect x="706" y="620" width="40" height="42" rx="14"/><rect x="832" y="620" width="40" height="42" rx="14"/></g>
</svg>`
    return `data:image/svg+xml;charset=UTF-8,${encodeURIComponent(svg)}`
}
