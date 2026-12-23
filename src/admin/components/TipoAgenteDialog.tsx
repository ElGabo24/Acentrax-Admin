import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import { Dialog, DialogContent, DialogDescription, DialogTitle } from '@/components/ui/dialog'
import { mensajeDeError } from '@/api/apiError'
import type { AdminAgente } from '../interfaces/prospectos.interface'
import { useCambiarTipoAgente } from '../queries/agentes.queries'
import { nombreDe } from '../utils/equipo'

export const TipoAgenteDialog = ({ agente, onClose }: { agente: AdminAgente | null; onClose: () => void }) => (
    <Dialog open={agente !== null} onOpenChange={(abierto) => !abierto && onClose()}>
        <DialogContent>{agente && <Confirmacion agente={agente} onClose={onClose} />}</DialogContent>
    </Dialog>
)

const Confirmacion = ({ agente, onClose }: { agente: AdminAgente; onClose: () => void }) => {
    const aDistribuidor = agente.tipo === 'PROPIO'
    const cambiar = useCambiarTipoAgente({
        onSuccess: () => {
            toast.success(aDistribuidor ? 'Ahora es distribuidor.' : 'Ahora es agente propio.')
            onClose()
        },
    })

    return (
        <>
            <div>
                <DialogTitle>
                    {aDistribuidor ? `Hacer distribuidor a ${nombreDe(agente)}` : `Hacer agente propio a ${nombreDe(agente)}`}
                </DialogTitle>
                <DialogDescription>
                    {aDistribuidor
                        ? 'Ganará comisión por lo que paguen desde hoy las empresas que nacieron de sus negocios. No puede estar en un equipo.'
                        : 'Dejará de calcularse comisión por sus empresas. Primero hay que pagarle lo que tenga pendiente.'}
                </DialogDescription>
            </div>
            {cambiar.error && (
                <p role="alert" className="text-sm text-destructive">
                    {mensajeDeError(cambiar.error, 'No se pudo cambiar el tipo.')}
                </p>
            )}
            <div className="flex justify-end gap-2">
                <Button variant="outline" onClick={onClose}>Cancelar</Button>
                <Button
                    disabled={cambiar.isPending}
                    onClick={() => cambiar.mutate({ userId: agente.userId, tipo: aDistribuidor ? 'DISTRIBUIDOR' : 'PROPIO' })}
                >
                    Confirmar
                </Button>
            </div>
        </>
    )
}
