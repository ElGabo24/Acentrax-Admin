import { createBrowserRouter, Navigate } from 'react-router'
import { AdminRoute, NotAuthenticatedRoute } from './components/routes/ProtectedRoutes'
import { LoginPage } from './auth/pages/LoginPage'
import { AdminLayout } from './admin/layouts/AdminLayout'
import { EmpresasPage } from './admin/pages/EmpresasPage'
import { FinanzasPage } from './admin/pages/FinanzasPage'
import { CalculadoraPage } from './admin/pages/CalculadoraPage'
import { FinanzasLayout } from './admin/layouts/FinanzasLayout'
import { ConsumoPage } from './admin/pages/ConsumoPage'
import { GastosFuturosPage } from './admin/pages/GastosFuturosPage'
import { PagosPage } from './admin/pages/PagosPage'
import { PruebaPushPage } from './admin/pages/PruebaPushPage'
import { AvisoSistemaPage } from './admin/pages/AvisoSistemaPage'
import { AvisosLayout } from './admin/layouts/AvisosLayout'
import { PaquetesMensajesPage } from './admin/pages/PaquetesMensajesPage'
import { FacturacionPage } from './admin/pages/FacturacionPage'
import { TicketsPage } from './admin/pages/TicketsPage'
import { FlagsPage } from './admin/pages/FlagsPage'
import { VersionesAppPage } from './admin/pages/VersionesAppPage'
import { PlanesPage } from './admin/pages/PlanesPage'
import { ComplementosPage } from './admin/pages/ComplementosPage'
import { PlanesLayout } from './admin/layouts/PlanesLayout'
import { EmpresaDetallePage } from './admin/pages/EmpresaDetallePage'
import { AgentesPage } from './admin/pages/AgentesPage'
import { CuestionarioPage } from './admin/pages/CuestionarioPage'
import { MapaPage } from './admin/pages/MapaPage'
import { ProductosRankingPage } from './admin/pages/ProductosRankingPage'
import { ProspectosPage } from './admin/pages/ProspectosPage'
import { SeguimientoPage } from './admin/pages/SeguimientoPage'
import { ProspectosLayout } from './admin/layouts/ProspectosLayout'

export const appRouter = createBrowserRouter([
    {
        element: <NotAuthenticatedRoute />,
        children: [{ path: '/login', element: <LoginPage /> }],
    },
    {
        element: <AdminRoute />,
        children: [
            {
                element: <AdminLayout />,
                children: [
                    { path: '/', element: <EmpresasPage /> },
                    { path: '/empresas/:id', element: <EmpresaDetallePage /> },
                    {
                        path: '/planes',
                        element: <PlanesLayout />,
                        children: [
                            { index: true, element: <PlanesPage /> },
                            { path: 'complementos', element: <ComplementosPage /> },
                        ],
                    },
                    { path: '/paquetes-mensajes', element: <PaquetesMensajesPage /> },
                    { path: '/versiones-app', element: <VersionesAppPage /> },
                    { path: '/tickets', element: <TicketsPage /> },
                    {
                        path: '/notificaciones',
                        element: <AvisosLayout />,
                        children: [
                            { index: true, element: <PruebaPushPage /> },
                            { path: 'sistema', element: <AvisoSistemaPage /> },
                        ],
                    },
                    { path: '/interruptores', element: <FlagsPage /> },
                    { path: '/facturacion', element: <FacturacionPage /> },
                    { path: '/pagos', element: <PagosPage /> },
                    {
                        path: '/finanzas',
                        element: <FinanzasLayout />,
                        children: [
                            { index: true, element: <FinanzasPage /> },
                            { path: 'gastos-futuros', element: <GastosFuturosPage /> },
                            { path: 'calculadora', element: <CalculadoraPage /> },
                            { path: 'consumo', element: <ConsumoPage /> },
                        ],
                    },
                    {
                        path: '/prospectos',
                        element: <ProspectosLayout />,
                        children: [
                            { index: true, element: <ProspectosPage /> },
                            { path: 'mapa', element: <MapaPage /> },
                            { path: 'seguimiento', element: <SeguimientoPage /> },
                            { path: 'productos', element: <ProductosRankingPage /> },
                            { path: 'cuestionario', element: <CuestionarioPage /> },
                            { path: 'agentes', element: <AgentesPage /> },
                        ],
                    },
                    // Antes los agentes eran una sección aparte.
                    { path: '/agentes', element: <Navigate to="/prospectos/agentes" replace /> },
                ],
            },
        ],
    },
    { path: '*', element: <Navigate to="/" replace /> },
])
