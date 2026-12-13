import { Outlet } from 'react-router'
import { Pestanas, type Pestana } from '../components/Pestanas'

const PESTANAS: Pestana[] = [
    { to: '/prospectos', etiqueta: 'Negocios', fin: true },
    { to: '/prospectos/mapa', etiqueta: 'Mapa' },
    { to: '/prospectos/seguimiento', etiqueta: 'Seguimiento' },
    { to: '/prospectos/productos', etiqueta: 'Productos' },
    { to: '/prospectos/cuestionario', etiqueta: 'Cuestionario' },
    { to: '/prospectos/agentes', etiqueta: 'Agentes' },
]

/** Todo lo de Acentrax Prospectos en una sola sección del menú, con sus pestañas. */
export const ProspectosLayout = () => (
    <div className="space-y-6">
        <Pestanas etiqueta="Prospectos" pestanas={PESTANAS} />
        <Outlet />
    </div>
)
