import { lazy, Suspense } from 'react'
import { Navigate, Route, Routes } from 'react-router-dom'
import SiteLayout from './components/SiteLayout.jsx'
import { AdminGate } from './admin/AdminAuth.jsx'
const HomePage = lazy(() => import('./pages/HomePage.jsx'))
const PlansPage = lazy(() => import('./pages/PlansPage.jsx'))
const CoveragePage = lazy(() => import('./pages/CoveragePage.jsx'))
const SolutionsPage = lazy(() => import('./pages/SolutionsPage.jsx'))
const ContactPage = lazy(() => import('./pages/ContactPage.jsx'))
const ContractPage = lazy(() => import('./pages/ContractPage.jsx'))
const AdminLoginPage = lazy(() => import('./admin/AdminLoginPage.jsx'))
const AdminLayout = lazy(() => import('./admin/AdminLayout.jsx'))
const AdminDashboard = lazy(() => import('./admin/AdminDashboard.jsx'))
const AdminPlansPage = lazy(() => import('./admin/AdminPlansPage.jsx'))
const AdminRequestsPage = lazy(() => import('./admin/AdminRequestsPage.jsx'))
const AdminCoveragePage = lazy(() => import('./admin/AdminCoveragePage.jsx'))
const AdminLeadsPage = lazy(() => import('./admin/AdminLeadsPage.jsx'))
const AdminUsersPage = lazy(() => import('./admin/AdminUsersPage.jsx'))
const AdminCustomersPage = lazy(() => import('./admin/AdminCustomersPage.jsx'))
const AdminTicketsPage = lazy(() => import('./admin/AdminTicketsPage.jsx'))
const AdminSettingsPage = lazy(() => import('./admin/AdminSettingsPage.jsx'))
const AdminActivityPage = lazy(() => import('./admin/AdminActivityPage.jsx'))
import './admin.css'
import './admin-extra.css'
import './forms-extra.css'
import './lead-form.css'
import './assistant.css'
import './admin-workspace.css'

export default function App() {
  return <Suspense fallback={<div className="admin-loading">Cargando…</div>}><Routes><Route element={<SiteLayout />}><Route index element={<HomePage />} /><Route path="planes" element={<PlansPage />} /><Route path="cobertura" element={<CoveragePage />} /><Route path="soluciones" element={<SolutionsPage />} /><Route path="contacto" element={<ContactPage />} /><Route path="contratar" element={<ContractPage />} /></Route><Route path="/admin/login" element={<AdminLoginPage />} /><Route element={<AdminGate />}><Route path="/admin" element={<AdminLayout />}><Route index element={<AdminDashboard />} /><Route path="planes" element={<AdminPlansPage />} /><Route path="solicitudes" element={<AdminRequestsPage />} /><Route path="cobertura" element={<AdminCoveragePage />} /><Route path="leads" element={<AdminLeadsPage />} /><Route path="usuarios" element={<AdminUsersPage />} /><Route path="clientes" element={<AdminCustomersPage />} /><Route path="reclamos" element={<AdminTicketsPage />} /><Route path="configuracion" element={<AdminSettingsPage />} /><Route path="actividad" element={<AdminActivityPage />} /></Route></Route><Route path="*" element={<Navigate to="/" replace />} /></Routes></Suspense>
}
