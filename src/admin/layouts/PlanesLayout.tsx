import { Outlet } from 'react-router'
import { Pestanas } from '../components/Pestanas'

export const PlanesLayout = () => (
    <div className="space-y-6">
        <Pestanas
            etiqueta="Planes"
            pestanas={[
                { to: '/planes', etiqueta: 'Planes', fin: true },
                { to: '/planes/complementos', etiqueta: 'Complementos' },
            ]}
        />
        <Outlet />
    </div>
)
