import { useState, type FormEvent } from 'react'
import { IconoCarga } from '@/components/custom/LogoCarga'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import { Dialog, DialogContent, DialogDescription, DialogTitle } from '@/components/ui/dialog'
import { mensajeDeError } from '@/api/apiError'
import type { AdminComplemento, NuevoComplementoPayload } from '../interfaces/complemento.interface'
import { useGuardarComplemento } from '../queries/complementos.queries'
import { usePlanes } from '../queries/planes.queries'

const inputClass =
    'h-9 w-full rounded-lg border border-input bg-card px-3 text-sm outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 disabled:opacity-60'

/** `'nuevo'` abre el alta; un complemento, su edición. */
export const ComplementoDialog = ({ complemento, onClose }: { complemento: AdminComplemento | 'nuevo' | null; onClose: () => void }) => (
    <Dialog open={complemento !== null} onOpenChange={(abierto) => !abierto && onClose()}>
        <DialogContent className="max-h-[90vh] max-w-2xl overflow-y-auto">
            {complemento && <Formulario complemento={complemento === 'nuevo' ? null : complemento} onClose={onClose} />}
        </DialogContent>
    </Dialog>
)

const MODULOS = [
    ['POS', 'Punto de venta'], ['INVENTARIO', 'Inventario'], ['CLIENTES', 'Clientes'], ['CAJA', 'Cortes de caja'],
    ['CREDITO', 'Crédito y préstamos'], ['FABRICACION', 'Producción'], ['COMPRAS', 'Proveedores y reabastecimiento'],
    ['EXPORTACION_AVANZADA', 'Exportación a Excel y PDF'], ['PERMISOS_FINOS', 'Permisos por empleado'],
    ['DESCUBRE', 'Perfil público en Descubre'], ['PEDIDOS', 'Pedidos en línea'], ['FACTURACION', 'Facturación electrónica'],
    ['VENTAS_EN_ESPERA', 'Ventas en espera'], ['LOTES', 'Lotes y caducidad'], ['REPOSITOR', 'Repositor'],
] as const

const LIMITES = [
    ['USUARIOS', 'Usuarios'], ['PRODUCTOS', 'Productos'], ['UBICACIONES', 'Ubicaciones'], ['SUCURSALES', 'Sucursales'],
    ['DISPOSITIVOS', 'Dispositivos'], ['MENSAJES_MES', 'Mensajes al mes'], ['TICKETS_MES', 'Escaneos de ticket al mes'],
    ['TIMBRES_MES', 'Timbres de facturación al mes'],
] as const

const Etiqueta = ({ etiqueta, ayuda, children }: { etiqueta: string; ayuda?: string; children: React.ReactNode }) => (
    <label className="space-y-1.5 text-sm font-medium">
        {etiqueta}
        {children}
        {ayuda && <span className="block text-xs font-normal text-muted-foreground">{ayuda}</span>}
    </label>
)

const texto = (n: number | null | undefined) => (n === null || n === undefined ? '' : String(n))
const aNumero = (s: string): number | null => (s.trim() === '' ? null : Number(s))

const Formulario = ({ complemento, onClose }: { complemento: AdminComplemento | null; onClose: () => void }) => {
    const { data: planes } = usePlanes()
    const nuevo = complemento === null
    const co = complemento?.preciosPais?.find((p) => p.pais === 'CO')

    const [nombre, setNombre] = useState(complemento?.nombre ?? '')
    const [descripcion, setDescripcion] = useState(complemento?.descripcion ?? '')
    const [mensual, setMensual] = useState(texto(complemento?.precioMensual))
    const [anual, setAnual] = useState(texto(complemento?.precioAnual))
    const [mensualCo, setMensualCo] = useState(texto(co?.precioMensual))
    const [anualCo, setAnualCo] = useState(texto(co?.precioAnual))
    const [seleccion, setSeleccion] = useState<string[]>(complemento?.planes ?? [])
    const [disponible, setDisponible] = useState(complemento?.disponible ?? true)
    const [codigo, setCodigo] = useState('')
    const [tipo, setTipo] = useState<'RECURRENTE' | 'MES'>('RECURRENTE')
    const [suma, setSuma] = useState<'MODULO' | 'LIMITE'>('MODULO')
    const [modulo, setModulo] = useState<string>(MODULOS[0][0])
    const [limite, setLimite] = useState<string>(LIMITES[0][0])
    const [cantidad, setCantidad] = useState('1')
    const [porUnidad, setPorUnidad] = useState(false)
    const [activo, setActivo] = useState(complemento?.activo ?? true)

    const mensualNum = Number(mensual)
    const anualNum = aNumero(anual)
    const problema = (() => {
        if (nuevo && !/^[A-Z][A-Z0-9_]{2,31}$/.test(codigo)) return 'El código va en mayúsculas, números y guion bajo (3 a 32), y empieza con letra.'
        if (!nombre.trim()) return 'Escribe el nombre.'
        if (nuevo && suma === 'LIMITE' && !(Number(cantidad) >= 1)) return 'Indica cuánto suma (1 o más).'
        if (mensual.trim() === '' || !(mensualNum >= 0)) return 'El precio mensual debe ser un número.'
        if (anualNum !== null && !(anualNum >= 0)) return 'El precio anual debe ser un número.'
        for (const v of [mensualCo, anualCo]) if (v.trim() !== '' && !(Number(v) >= 0)) return 'Los precios de Colombia deben ser números.'
        return null
    })()

    const mutation = useGuardarComplemento(complemento, {
        onSuccess: () => {
            toast.success(nuevo ? 'Complemento creado.' : 'Complemento actualizado.')
            onClose()
        },
    })

    const alternar = (codigo: string) =>
        setSeleccion((s) => (s.includes(codigo) ? s.filter((c) => c !== codigo) : [...s, codigo]))

    const onSubmit = (e: FormEvent) => {
        e.preventDefault()
        if (problema) return
        const base = {
            nombre: nombre.trim(),
            descripcion: descripcion.trim(),
            precioMensual: mensualNum,
            precioAnual: anualNum,
            disponible,
            activo,
            planes: seleccion,
            preciosPais: [{ pais: 'CO', precioMensual: aNumero(mensualCo), precioAnual: aNumero(anualCo) }],
        }
        if (!nuevo) return mutation.mutate(base)
        const alta: NuevoComplementoPayload = {
            ...base,
            codigo,
            tipo,
            modulo: suma === 'MODULO' ? modulo : null,
            limite: suma === 'LIMITE' ? limite : null,
            cantidad: suma === 'LIMITE' ? Number(cantidad) : null,
            porUnidad: suma === 'LIMITE' && porUnidad,
        }
        mutation.mutate(alta)
    }

    return (
        <form onSubmit={onSubmit} className="flex flex-col gap-4">
            <div>
                <DialogTitle>{nuevo ? 'Nuevo complemento' : `Editar ${complemento.nombre}`}</DialogTitle>
                <DialogDescription>
                    Los precios van sin IVA. El cambio vale para quien lo contrate desde ahora; lo que ya se cobra en Stripe conserva su precio.
                </DialogDescription>
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
                <Etiqueta etiqueta="Nombre">
                    <input className={inputClass} value={nombre} maxLength={64} onChange={(e) => setNombre(e.target.value)} />
                </Etiqueta>
                <Etiqueta etiqueta="Código" ayuda={nuevo ? 'Identifica al complemento; no se puede cambiar después.' : 'No se puede cambiar.'}>
                    {nuevo ? (
                        <input className={inputClass} value={codigo} maxLength={32} placeholder="SUCURSAL_EXTRA" onChange={(e) => setCodigo(e.target.value.toUpperCase().replace(/[^A-Z0-9_]/g, ''))} />
                    ) : (
                        <input className={inputClass} value={complemento.codigo} disabled readOnly />
                    )}
                </Etiqueta>
                <div className="sm:col-span-2">
                    <Etiqueta etiqueta="Descripción" ayuda="Es lo que lee el cliente al contratarlo.">
                        <input className={inputClass} value={descripcion} maxLength={255} onChange={(e) => setDescripcion(e.target.value)} />
                    </Etiqueta>
                </div>
                {nuevo && (
                    <>
                        <Etiqueta etiqueta="Qué suma">
                            <select className={inputClass} value={suma} onChange={(e) => setSuma(e.target.value as 'MODULO' | 'LIMITE')}>
                                <option value="MODULO">Un módulo</option>
                                <option value="LIMITE">Más capacidad (un límite)</option>
                            </select>
                        </Etiqueta>
                        {suma === 'MODULO' ? (
                            <Etiqueta etiqueta="Módulo">
                                <select className={inputClass} value={modulo} onChange={(e) => setModulo(e.target.value)}>
                                    {MODULOS.map(([v, et]) => <option key={v} value={v}>{et}</option>)}
                                </select>
                            </Etiqueta>
                        ) : (
                            <Etiqueta etiqueta="Límite">
                                <select className={inputClass} value={limite} onChange={(e) => setLimite(e.target.value)}>
                                    {LIMITES.map(([v, et]) => <option key={v} value={v}>{et}</option>)}
                                </select>
                            </Etiqueta>
                        )}
                        {suma === 'LIMITE' && (
                            <>
                                <Etiqueta etiqueta="Cuánto suma" ayuda="Por cada unidad contratada.">
                                    <input className={inputClass} inputMode="numeric" value={cantidad} onChange={(e) => setCantidad(e.target.value.replace(/\D/g, ''))} />
                                </Etiqueta>
                                <label className="flex items-center gap-2 self-end pb-2 text-sm">
                                    <input type="checkbox" className="size-4 accent-primary" checked={porUnidad} onChange={(e) => setPorUnidad(e.target.checked)} />
                                    Se puede contratar varias veces
                                </label>
                            </>
                        )}
                        <Etiqueta etiqueta="Cobro">
                            <select className={inputClass} value={tipo} onChange={(e) => setTipo(e.target.value as 'RECURRENTE' | 'MES')}>
                                <option value="RECURRENTE">Recurrente (con el plan)</option>
                                <option value="MES">Del mes (pago único)</option>
                            </select>
                        </Etiqueta>
                    </>
                )}
                <Etiqueta etiqueta={`Mensual (${complemento?.moneda ?? 'MXN'})`}>
                    <input className={inputClass} inputMode="decimal" value={mensual} onChange={(e) => setMensual(e.target.value)} />
                </Etiqueta>
                <Etiqueta etiqueta={`Anual (${complemento?.moneda ?? 'MXN'})`} ayuda="Vacío = 10 mensualidades.">
                    <input className={inputClass} inputMode="decimal" value={anual} onChange={(e) => setAnual(e.target.value)} />
                </Etiqueta>
                <Etiqueta etiqueta="Mensual en Colombia (COP)" ayuda="Vacío o 0 = no se vende en Colombia.">
                    <input className={inputClass} inputMode="decimal" value={mensualCo} onChange={(e) => setMensualCo(e.target.value)} />
                </Etiqueta>
                <Etiqueta etiqueta="Anual en Colombia (COP)" ayuda="Vacío = 10 mensualidades.">
                    <input className={inputClass} inputMode="decimal" value={anualCo} onChange={(e) => setAnualCo(e.target.value)} />
                </Etiqueta>
            </div>

            <fieldset className="space-y-2">
                <legend className="text-sm font-medium">Se ofrece en</legend>
                <div className="flex flex-wrap gap-2">
                    {planes?.map((p) => {
                        const marcado = seleccion.includes(p.codigo)
                        return (
                            <button
                                key={p.codigo}
                                type="button"
                                aria-pressed={marcado}
                                onClick={() => alternar(p.codigo)}
                                className={
                                    'rounded-full border px-3 py-1 text-sm transition-colors ' +
                                    (marcado ? 'border-primary bg-primary/10 font-semibold text-primary' : 'border-border text-muted-foreground hover:text-foreground')
                                }
                            >
                                {p.nombre}
                            </button>
                        )
                    })}
                </div>
                <p className="text-xs text-muted-foreground">
                    {seleccion.length === 0
                        ? 'Sin marcar ninguno se ofrece en todos los planes.'
                        : 'Solo se ofrece a las empresas de los planes marcados.'}
                </p>
            </fieldset>

            <div className="flex flex-wrap gap-x-6 gap-y-2">
                <label className="flex items-center gap-2 text-sm">
                    <input type="checkbox" className="size-4 accent-primary" checked={activo} onChange={(e) => setActivo(e.target.checked)} />
                    Activo
                    <span className="text-xs text-muted-foreground">(sin marcar, deja de ofrecerse)</span>
                </label>
                <label className="flex items-center gap-2 text-sm">
                    <input type="checkbox" className="size-4 accent-primary" checked={disponible} onChange={(e) => setDisponible(e.target.checked)} />
                    Disponible
                    <span className="text-xs text-muted-foreground">(sin marcar, sale «próximamente»)</span>
                </label>
            </div>

            {(mutation.error || problema) && (
                <p role="alert" className={mutation.error ? 'text-sm text-destructive' : 'text-sm text-muted-foreground'}>
                    {mutation.error ? mensajeDeError(mutation.error, 'No se pudo guardar el complemento.') : problema}
                </p>
            )}

            <div className="flex justify-end gap-2">
                <Button type="button" variant="outline" onClick={onClose}>Cancelar</Button>
                <Button type="submit" disabled={problema !== null || mutation.isPending}>
                    {mutation.isPending && <IconoCarga className="animate-spin" />}
                    {nuevo ? 'Crear complemento' : 'Guardar cambios'}
                </Button>
            </div>
        </form>
    )
}
