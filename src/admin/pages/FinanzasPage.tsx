import { PageHeader } from '../components/PageHeader'
import { ResumenFinanciero } from '../components/ResumenFinanciero'

export const FinanzasPage = () => (
    <div className="space-y-6">
        <PageHeader titulo="Finanzas" descripcion="Cuánto entró, en qué se fue y cuánto quedó." />
        <ResumenFinanciero />
    </div>
)
