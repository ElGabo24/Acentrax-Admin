import { useEffect, useRef } from 'react'
import { APIProvider, Map, Marker, useMap } from '@vis.gl/react-google-maps'
import { MARCADOR_ALTO, MARCADOR_ANCHO, marcadorNegocio } from './marcadorNegocio'

const GOOGLE_MAPS_API_KEY = import.meta.env.VITE_GOOGLE_MAPS_API_KEY as string

/** Un punto ya listo para pintar: su color y lo que dice al pasarle el cursor. */
export interface PuntoPintado {
    id: string
    latitud: number
    longitud: number
    color: string
    etiqueta: string
}

interface Props {
    puntos: PuntoPintado[]
    onSeleccionar: (id: string) => void
    /**
     * El mapa solo se vuelve a encuadrar cuando esto cambia (otro filtro, datos nuevos). Prender o apagar una categoría
     * repinta los puntos pero NO mueve el mapa: quien está mirando una calle no quiere que se aleje.
     */
    encuadre: string
    alto?: string
}

/** Encuadra todos los puntos una vez por cada cambio de `encuadre` que ya tenga algo que enseñar. */
const Encuadrar = ({ puntos, encuadre }: { puntos: PuntoPintado[]; encuadre: string }) => {
    const map = useMap()
    const ultimo = useRef<string | null>(null)

    useEffect(() => {
        if (!map || puntos.length === 0 || ultimo.current === encuadre) return
        ultimo.current = encuadre
        const limites = new google.maps.LatLngBounds()
        for (const p of puntos) limites.extend({ lat: p.latitud, lng: p.longitud })
        map.fitBounds(limites, 48)
        // Con un solo punto fitBounds se acerca al máximo: se limita.
        google.maps.event.addListenerOnce(map, 'idle', () => {
            if ((map.getZoom() ?? 0) > 16) map.setZoom(16)
        })
    }, [map, puntos, encuadre])

    return null
}

/** Un ícono por color, no uno por punto. Se crea al pintar el primero: antes de eso `google` aún no existe. */
const iconosPorColor = new globalThis.Map<string, google.maps.Icon>()
const iconoDe = (color: string): google.maps.Icon => {
    let icono = iconosPorColor.get(color)
    if (!icono) {
        icono = {
            url: marcadorNegocio(color),
            scaledSize: new google.maps.Size(MARCADOR_ANCHO, MARCADOR_ALTO),
            anchor: new google.maps.Point(MARCADOR_ANCHO / 2, MARCADOR_ALTO),
        }
        iconosPorColor.set(color, icono)
    }
    return icono
}

const Punto = ({ punto, onSeleccionar }: { punto: PuntoPintado; onSeleccionar: (id: string) => void }) => (
    <Marker position={{ lat: punto.latitud, lng: punto.longitud }} title={punto.etiqueta} icon={iconoDe(punto.color)} onClick={() => onSeleccionar(punto.id)} />
)

/**
 * Los negocios en un mapa de Google. Cada punto es el pin de tienda pintado del color de su categoría; al tocarlo se
 * abre el detalle del negocio.
 */
export const MapaNegocios = ({ puntos, onSeleccionar, encuadre, alto = 'h-[34rem]' }: Props) => (
    <div className={`surface ${alto} w-full overflow-hidden`} role="application" aria-label="Mapa de negocios">
        <APIProvider apiKey={GOOGLE_MAPS_API_KEY}>
            <Map defaultCenter={{ lat: 23.6, lng: -102.5 }} defaultZoom={5} gestureHandling="greedy" clickableIcons={false} mapTypeControl={false} streetViewControl={false} fullscreenControl={false}>
                <Encuadrar puntos={puntos} encuadre={encuadre} />
                {puntos.map((p) => (
                    <Punto key={p.id} punto={p} onSeleccionar={onSeleccionar} />
                ))}
            </Map>
        </APIProvider>
    </div>
)
