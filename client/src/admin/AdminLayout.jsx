import { useMutation, useQueryClient } from '@tanstack/react-query'
import { Activity, Building2, ClipboardList, LayoutDashboard, LifeBuoy, LogOut, Map, Settings, History, UserRound, Users, Wifi } from 'lucide-react'
import { NavLink, Outlet, useNavigate } from 'react-router-dom'
import { apiRequest } from '../services/api.js'
import { useAdminUser } from './AdminAuth.jsx'
import '../admin.css'

export default function AdminLayout() {
  const user = useAdminUser()
  const queryClient = useQueryClient()
  const navigate = useNavigate()
  const logout = useMutation({ mutationFn: () => apiRequest('/auth/logout', { method: 'POST' }), onSettled: () => { queryClient.clear(); navigate('/admin/login', { replace: true }) } })
  const items = [
    ['/admin', LayoutDashboard, 'Resumen', ['admin', 'comercial']],
    ['/admin/planes', Wifi, 'Planes', ['admin', 'comercial']],
    ['/admin/solicitudes', ClipboardList, 'Solicitudes', ['admin', 'comercial']],
    ['/admin/cobertura', Map, 'Cobertura', ['admin', 'soporte']],
    ['/admin/leads', Users, 'Leads', ['admin', 'comercial']],
    ['/admin/clientes', UserRound, 'Clientes', ['admin', 'comercial', 'soporte']],
    ['/admin/reclamos', LifeBuoy, 'Reclamos', ['admin', 'soporte']],
    ['/admin/usuarios', Building2, 'Usuarios', ['admin']],
    ['/admin/configuracion', Settings, 'Configuración', ['admin']],
    ['/admin/actividad', History, 'Actividad', ['admin']],
  ].filter(([, , , roles]) => roles.includes(user.role))
  return <div className="admin-shell"><aside className="admin-sidebar"><a className="brand admin-brand" href="/"><span className="brand-mark"><span /><span /><span /></span><span className="brand-name">RED ÓPTICA <b>FTTH</b></span></a><div className="admin-sidebar-label">Administración</div><nav>{items.map(([to, Icon, label]) => <NavLink key={to} to={to} end={to === '/admin'}><Icon size={17} /><span>{label}</span></NavLink>)}</nav><div className="admin-sidebar-bottom"><div className="admin-user"><span className="admin-avatar">{user.name?.slice(0, 1).toUpperCase()}</span><div><strong>{user.name}</strong><small>{user.role}</small></div></div><button className="admin-logout" onClick={() => logout.mutate()} disabled={logout.isPending}><LogOut size={16} /> Cerrar sesión</button></div></aside><main className="admin-main"><header className="admin-topbar"><a href="/" target="_blank" rel="noreferrer">Ver sitio público <Activity size={14} /></a></header><div className="admin-content"><Outlet /></div></main></div>
}
