import { createContext, useContext } from 'react'
import { Navigate, Outlet, useLocation } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import { apiRequest } from '../services/api.js'

const AuthContext = createContext(null)
export const useAdminUser = () => useContext(AuthContext)

export function AdminGate() {
  const location = useLocation()
  const { data, isPending } = useQuery({ queryKey: ['admin-me'], queryFn: () => apiRequest('/auth/me'), retry: false, staleTime: 60_000 })
  if (isPending) return <div className="admin-loading">Verificando acceso…</div>
  if (!data?.user) return <Navigate to="/admin/login" replace state={{ from: location.pathname }} />
  if (data.user.role === 'soporte' && location.pathname === '/admin') return <Navigate to="/admin/cobertura" replace />
  return <AuthContext.Provider value={data.user}><Outlet /></AuthContext.Provider>
}
