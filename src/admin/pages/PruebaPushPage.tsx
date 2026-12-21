import { useState, type FormEvent } from 'react'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import { mensajeDeError } from '@/api/apiError'
import { Campo, inputClass } from '../components/Campo'
import { PageHeader } from '../components/PageHeader'
import { Pildora } from '../components/EstadoBadge'
import type { AppDePrueba } from '../interfaces/pruebaPush.interface'
import { useDispositivosDePrueba, useEnviarPushDePrueba } from '../queries/pruebaPush.queries'
import { explicarErrorDePush } from '../utils/pruebaPush'

export const PruebaPushPage = () => {
    const [correo, setCorreo] = useState('')
    const [buscado, setBuscado] = useState('')
    const [app, setApp] = useState<AppDePrueba>('VENDIAA')
    const [titulo, setTitulo] = useState('Prueba de Vendiaa')
    const [mensaje, setMensaje] = useState('Si ves esto, las notificaciones funcionan.')
    const consulta = useDispositivosDePrueba(buscado, app)
    const envio = useEnviarPushDePrueba()

    // El resultado del envío manda sobre la consulta mientras sea del mismo correo.
    const datos = envio.data && envio.variables.correo === buscado && envio.variables.app === app ? envio.data : consulta.data
    const dispositivos = datos?.dispositivos ?? []

    const buscar = (e: FormEvent) => {
        e.preventDefault()
        envio.reset()
        const limpio = correo.trim()
        if (limpio === buscado) void consulta.refetch()
        else setBuscado(limpio)
    }

    const enviar = (e: FormEvent) => {
        e.preventDefault()
        envio.mutate(
            { correo: buscado, app, titulo: titulo.trim(), mensaje: mensaje.trim() },
            {
                onError: (error) => {
                    const texto = mensajeDeError(error, 'No se pudo enviar la prueba.')
                    if (texto) toast.error(texto)
                },
            }
        )
    }

    return (
        <div className="space-y-6">
            <PageHeader
                titulo="Aviso de prueba"
                descripcion="Manda un aviso de prueba a los dispositivos de un usuario y ve qué responde Firebase por cada uno."
            />

            <form onSubmit={buscar} className="surface flex flex-wrap items-end gap-3 p-4">
                <Campo etiqueta="App">
                    <select
                        className={inputClass}
                        value={app}
                        onChange={(e) => {
                            envio.reset()
                            setApp(e.target.value as AppDePrueba)
                        }}
                    >
                        <option value="VENDIAA">Vendiaa</option>
                        <option value="PROSPECTOS">Prospectos</option>
                    </select>
                </Campo>
                <Campo etiqueta="Correo del usuario" className="min-w-64 flex-1">
                    <input type="email" required className={inputClass} value={correo} onChange={(e) => setCorreo(e.target.value)} />
                </Campo>
                <Button type="submit" variant="outline" disabled={consulta.isFetching}>
                    {consulta.isFetching ? 'Buscando…' : 'Buscar dispositivos'}
                </Button>
            </form>

            {consulta.isError && (
                <p role="alert" className="surface p-4 text-sm text-destructive">
                    {mensajeDeError(consulta.error, 'No se pudieron consultar los dispositivos.')}
                </p>
            )}

            {datos && !datos.firebaseDisponible && (
                <p role="alert" className="surface p-4 text-sm text-destructive">
                    Firebase no está configurado en este servidor: no se puede enviar nada.
                </p>
            )}

            {datos && (
                <div className="surface overflow-x-auto">
                    <table className="data-table">
                        <thead>
                            <tr>
                                <th>Plataforma</th>
                                <th>Token</th>
                                <th>Registrado o actualizado</th>
                                <th>Resultado</th>
                            </tr>
                        </thead>
                        <tbody>
                            {dispositivos.length === 0 && (
                                <tr>
                                    <td colSpan={4} className="py-10 text-center text-muted-foreground">
                                        Este usuario no tiene dispositivos registrados. Debe iniciar sesión en la app {app === 'PROSPECTOS' ? 'Prospectos' : 'Vendiaa'} y permitir los avisos.
                                    </td>
                                </tr>
                            )}
                            {dispositivos.map((d) => (
                                <tr key={d.id}>
                                    <td className="font-medium">{d.plataforma}</td>
                                    <td className="font-mono text-xs">…{d.tokenFinal}</td>
                                    <td className="tabular-nums text-muted-foreground">
                                        {new Date(d.actualizadoEn).toLocaleString('es-MX', { dateStyle: 'medium', timeStyle: 'short' })}
                                    </td>
                                    <td>
                                        {d.enviado === true && <Pildora className="bg-success/15 text-success">Aceptado por Firebase</Pildora>}
                                        {d.enviado === false && (
                                            <div className="space-y-1">
                                                <Pildora className="bg-destructive/15 text-destructive">Falló</Pildora>
                                                {d.error && (
                                                    <>
                                                        <p className="max-w-md text-xs">{explicarErrorDePush(d.error)}</p>
                                                        <p className="max-w-md font-mono text-xs break-words text-muted-foreground">{d.error}</p>
                                                    </>
                                                )}
                                            </div>
                                        )}
                                        {d.enviado === null && <span className="text-muted-foreground">Sin probar</span>}
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            )}

            {dispositivos.length > 0 && (
                <form onSubmit={enviar} className="surface grid gap-3 p-4">
                    <Campo etiqueta="Título">
                        <input required maxLength={100} className={inputClass} value={titulo} onChange={(e) => setTitulo(e.target.value)} />
                    </Campo>
                    <Campo etiqueta="Mensaje" ayuda={`Se manda a todos los dispositivos de ${buscado}.`}>
                        <input required maxLength={300} className={inputClass} value={mensaje} onChange={(e) => setMensaje(e.target.value)} />
                    </Campo>
                    <Button type="submit" className="justify-self-start" disabled={envio.isPending || !datos?.firebaseDisponible}>
                        {envio.isPending ? 'Enviando…' : 'Enviar prueba'}
                    </Button>
                </form>
            )}
        </div>
    )
}
