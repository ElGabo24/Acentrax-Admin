import { Outlet } from 'react-router'
import { Pestanas } from '../components/Pestanas'

export const FinanzasLayout = () => (
    <div className="space-y-6">
        <Pestanas
            etiqueta="Finanzas"
            pestanas={[
                { to: '/finanzas', etiqueta: 'Resumen', fin: true },
                { to: '/finanzas/gastos-futuros', etiqueta: 'Gastos futuros' },
                { to: '/finanzas/calculadora', etiqueta: 'Calculadora' },
                { to: '/finanzas/consumo', etiqueta: 'Consumo real' },
            ]}
        />
        <Outlet />
    </div>
)
