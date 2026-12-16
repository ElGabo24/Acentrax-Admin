import { useState, type FormEvent } from 'react'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import { Dialog, DialogContent, DialogDescription, DialogTitle } from '@/components/ui/dialog'
import { IconoCarga } from '@/components/custom/LogoCarga'
import { mensajeDeError } from '@/api/apiError'
import { Campo, inputClass } from '../components/Campo'
import { PageHeader } from '../components/PageHeader'
import type { AlcanceAviso, AvisoSistema, DestinoAviso } from '../interfaces/avisoSistema.interface'
import { useAlcanceDeAviso, useEnviarAvisoDeSistema } from '../queries/avisoSistema.queries'
import { useEmpresasOpciones } from '../queries/empresas.queries'

const DESTINOS: { valor: DestinoAviso; etiqueta: string }[] = [
    { valor: 'TODOS', etiqueta: 'Todos los usuarios' },
    { valor: 'EMPRESA', etiqueta: 'Una empresa' },
    { valor: 'USUARIO', etiqueta: 'Un usuario' },
]

export const AvisoSistemaPage = () => {
    const [destino, setDestino] = useState<DestinoAviso>('USUARIO')
    const [empresaId, setEmpresaId] = useState('')
    const [correo, setCorreo] = useState('')
    const [titulo, setTitulo] = useState('')
    const [mensaje, setMensaje] = useState('')
    const [porConfirmar, setPorConfirmar] = useState<{ aviso: AvisoSistema; alcance: AlcanceAviso } | null>(null)
    const empresas = useEmpresasOpciones()
    const alcance = useAlcanceDeAviso()
    const envio = useEnviarAvisoDeSistema()

    const avisarError = (error: unknown, respaldo: string) => {
        const texto = mensajeDeError(error, respaldo)
        if (texto) toast.error(texto)
    }

    const revisar = (e: FormEvent) => {
        e.preventDefault()
        const aviso: AvisoSistema = {
            destino,
            empresaId: destino === 'EMPRESA' ? Number(empresaId) : undefined,
            correo: destino === 'USUARIO' ? correo.trim() : undefined,
            titulo: titulo.trim(),
            mensaje: mensaje.trim(),
        }
        alcance.mutate(
            { destino, empresaId: aviso.empresaId, correo: aviso.correo },
            {
                onSuccess: (resultado) => {
                    if (resultado.usuarios === 0) toast.error('No hay usuarios activos que puedan recibirlo.')
                    else setPorConfirmar({ aviso, alcance: resultado })
                },
                onError: (error) => avisarError(error, 'No se pudo revisar a quién llega.'),
            }
        )
    }

    const enviar = (aviso: AvisoSistema) =>
        envio.mutate(aviso, {
            onSuccess: ({ usuarios }) => {
                toast.success(`Aviso enviado a ${usuarios} ${usuarios === 1 ? 'usuario' : 'usuarios'}.`)
                setPorConfirmar(null)
                setTitulo('')
                setMensaje('')
            },
            onError: (error) => avisarError(error, 'No se pudo enviar el aviso.'),
        })

    return (
        <div className="space-y-6">
            <PageHeader
                titulo="Aviso de sistema"
                descripcion="Queda en la campana de cada usuario y además llega como notificación a sus dispositivos."
            />

            <form onSubmit={revisar} className="surface grid gap-3 p-4">
                <Campo etiqueta="Para quién">
                    <select className={inputClass} value={destino} onChange={(e) => setDestino(e.target.value as DestinoAviso)}>
                        {DESTINOS.map((d) => <option key={d.valor} value={d.valor}>{d.etiqueta}</option>)}
                    </select>
                </Campo>

                {destino === 'EMPRESA' && (
                    <Campo etiqueta="Empresa">
                        <select required className={inputClass} value={empresaId} onChange={(e) => setEmpresaId(e.target.value)}>
                            <option value="">{empresas.isLoading ? 'Cargando…' : 'Elige una empresa'}</option>
                            {empresas.data?.map((emp) => <option key={emp.id} value={emp.id}>{emp.nombre}</option>)}
                        </select>
                    </Campo>
                )}

                {destino === 'USUARIO' && (
                    <Campo etiqueta="Correo del usuario">
                        <input type="email" required className={inputClass} value={correo} onChange={(e) => setCorreo(e.target.value)} />
                    </Campo>
                )}

                <Campo etiqueta="Título">
                    <input required maxLength={100} className={inputClass} value={titulo} onChange={(e) => setTitulo(e.target.value)} />
                </Campo>
                <Campo etiqueta="Mensaje">
                    <textarea
                        required
                        maxLength={300}
                        rows={3}
                        className={`${inputClass} h-auto py-2`}
                        value={mensaje}
                        onChange={(e) => setMensaje(e.target.value)}
                    />
                </Campo>
                <Button type="submit" className="justify-self-start" disabled={alcance.isPending}>
                    {alcance.isPending && <IconoCarga className="animate-spin" />}
                    Revisar y enviar
                </Button>
            </form>

            <Dialog open={porConfirmar !== null} onOpenChange={(abierto) => !abierto && setPorConfirmar(null)}>
                <DialogContent className="max-w-md">
                    {porConfirmar && (
                        <>
                            <div>
                                <DialogTitle>Enviar aviso</DialogTitle>
                                <DialogDescription>
                                    Lo recibirán {porConfirmar.alcance.usuarios} {porConfirmar.alcance.usuarios === 1 ? 'usuario' : 'usuarios'} de{' '}
                                    {porConfirmar.alcance.empresas} {porConfirmar.alcance.empresas === 1 ? 'empresa' : 'empresas'}. No se puede deshacer.
                                </DialogDescription>
                            </div>
                            <div className="surface p-3 text-sm">
                                <p className="font-medium">{porConfirmar.aviso.titulo}</p>
                                <p className="text-muted-foreground">{porConfirmar.aviso.mensaje}</p>
                            </div>
                            <div className="flex justify-end gap-2">
                                <Button type="button" variant="outline" onClick={() => setPorConfirmar(null)}>Cancelar</Button>
                                <Button type="button" disabled={envio.isPending} onClick={() => enviar(porConfirmar.aviso)}>
                                    {envio.isPending && <IconoCarga className="animate-spin" />}
                                    Enviar
                                </Button>
                            </div>
                        </>
                    )}
                </DialogContent>
            </Dialog>
        </div>
    )
}
