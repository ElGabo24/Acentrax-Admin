import type { ConsumoPlataforma } from '../interfaces/consumo.interface'
import { repartoDe } from '../utils/consumo'
import { RepartoDinero } from './RepartoDinero'
import { fraseDeMargen } from '../utils/formato'

export const ConsumoDinero = ({ totales }: { totales: ConsumoPlataforma['totales'] }) => {
    const { ingreso, queda } = totales
    const parte = (n: number) => (ingreso > 0 ? n / ingreso : null)

    return (
        <RepartoDinero
            etiqueta="Te queda"
            monto={queda}
            frase={fraseDeMargen(ingreso, queda)}
            nota="Antes de gastos fijos e impuestos."
            renglones={[
                { nombre: 'Cobraste', monto: ingreso, parte: parte(ingreso), barra: 'bg-chart-1', fuerte: true },
                ...repartoDe(totales).map((r) => ({ nombre: r.nombre, monto: -r.monto, parte: parte(r.monto), barra: 'bg-chart-1/55' })),
                { nombre: 'Te queda', monto: queda, parte: parte(Math.max(queda, 0)), barra: 'bg-chart-2', fuerte: true, total: true },
            ]}
        />
    )
}
