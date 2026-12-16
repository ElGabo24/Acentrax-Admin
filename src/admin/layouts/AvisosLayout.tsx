import { Outlet } from 'react-router'
import { Pestanas } from '../components/Pestanas'

export const AvisosLayout = () => (
    <div className="space-y-6">
        <Pestanas
            etiqueta="Avisos"
            pestanas={[
                { to: '/notificaciones', etiqueta: 'Prueba', fin: true },
                { to: '/notificaciones/sistema', etiqueta: 'Sistema' },
            ]}
        />
        <Outlet />
    </div>
)
