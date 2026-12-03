import { useState } from 'react'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { ArrowRight, LockKeyhole } from 'lucide-react'
import { useLocation, useNavigate } from 'react-router-dom'
import { apiRequest } from '../services/api.js'
import '../admin.css'

export default function AdminLoginPage() {
  const queryClient = useQueryClient()
  const navigate = useNavigate()
  const location = useLocation()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const login = useMutation({ mutationFn: (values) => apiRequest('/auth/login', { method: 'POST', body: JSON.stringify(values) }), onSuccess: async (data) => { queryClient.setQueryData(['admin-me'], { user: data.user }); navigate(location.state?.from || '/admin', { replace: true }) } })
  return <main className="admin-login-page"><div className="admin-login-card"><a className="brand" href="/"><span className="brand-mark"><span /><span /><span /></span><span className="brand-name">RED ÓPTICA <b>FTTH</b></span></a><div className="admin-login-icon"><LockKeyhole size={20} /></div><div className="eyebrow eyebrow-blue">Acceso interno</div><h1>Panel de gestión</h1><p>Ingresá con tu cuenta de RED ÓPTICA FTTH.</p><form onSubmit={(event) => { event.preventDefault(); login.mutate({ email, password }) }}><label>Correo electrónico<input type="email" autoComplete="username" value={email} onChange={(event) => setEmail(event.target.value)} required /></label><label>Contraseña<input type="password" autoComplete="current-password" value={password} onChange={(event) => setPassword(event.target.value)} required /></label>{login.isError && <div className="admin-error">{login.error.message}</div>}<button className="button button-primary button-full" disabled={login.isPending}>{login.isPending ? 'Ingresando…' : 'Ingresar'} <ArrowRight size={16} /></button></form><a className="admin-login-back" href="/">Volver al sitio público</a></div></main>
}
