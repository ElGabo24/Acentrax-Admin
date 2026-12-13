import { useId } from "react"
import { cn } from "@/lib/utils"

/**
 * El logo de Acentrax como loader: la «A» se arma por piezas y la flecha se
 * dibuja de izquierda a derecha, en bucle. Es SVG puro (sin Lottie ni imágenes);
 * la animación vive en `index.css` (`.logo-carga-*`) y se detiene con
 * `prefers-reduced-motion`, dejando el logo quieto.
 *
 * La «A» toma el color del texto del contenedor (azul marino en claro, blanco en
 * oscuro); la flecha es siempre el azul claro de la marca.
 */
type Props = { size?: number; className?: string; mono?: boolean; decorativo?: boolean }

export const LogoCarga = ({ size = 96, className, mono = false, decorativo = false }: Props) => {
    // `useId` devuelve «:r1:» (o ««r1»»), que rompe `url(#…)`: sólo letras y números.
    const recorte = `logo-carga-${useId().replace(/[^a-zA-Z0-9]/g, "")}`

    return (
        <span
            {...(decorativo ? { "aria-hidden": true } : { role: "status", "aria-label": "Cargando" })}
            className={cn(
                "logo-carga inline-flex shrink-0",
                !mono && "text-[#0B3350] dark:text-white",
                className,
            )}
            style={size ? { width: size, height: size } : undefined}
        >
            <svg viewBox="200 290 650 480" width="100%" height="100%" aria-hidden="true">
                <defs>
                    <clipPath id={recorte}>
                        {/* Se destapa de izquierda a derecha y va descubriendo la flecha. */}
                        <rect className="logo-carga-barrido" x="360" y="290" width="475" height="480" />
                    </clipPath>
                </defs>

                <g fill="currentColor">
                    <path
                        className="logo-carga-a logo-carga-a1"
                        d="M268 684 L490 330 Q497 320 512 320 L556 320 Q572 320 579 332 L677 493 Q640 525 598 555 L533 437 L397 654 Q335 676 268 684 Z"
                    />
                    <path
                        className="logo-carga-a logo-carga-a2"
                        d="M252 708 Q320 702 385 681 L345 735 Q340 741 330 741 L230 741 Z"
                    />
                    <path
                        className="logo-carga-a logo-carga-a3"
                        d="M729 603 L805 737 Q807 741 800 741 L705 741 Q695 741 690 733 L648 655 Q690 631 729 603 Z"
                    />
                </g>

                <g clipPath={`url(#${recorte})`}>
                    <path
                        className="logo-carga-flecha"
                        fill={mono ? "currentColor" : "#06A9EE"}
                        d="M364 738 Q395 705 423 671 C 530 635 640 565 712 483 L689 458 Q688 455 693 453 L822 442 Q827 442 826 448 L797 563 Q795 567 791 563 L771 543 C 700 610 600 680 480 715 C 440 727 400 735 368 741 Q362 741 364 738 Z"
                    />
                </g>
            </svg>
        </span>
    )
}

/**
 * El loader chico para botones, filas y bloques que se están calculando (el
 * reemplazo de `Loader2`): mismo uso, `<IconoCarga className="size-4" />`.
 * Va en un solo color, el del texto de donde esté, para que se lea sobre
 * cualquier fondo (un botón azul, uno gris, el oscuro). Un `animate-spin` que
 * le llegue en `className` no lo hace girar.
 */
export const IconoCarga = ({ className }: { className?: string; "aria-hidden"?: boolean | "true" | "false" }) => (
    <LogoCarga mono decorativo size={0} className={cn("size-4 animate-none!", className)} />
)
