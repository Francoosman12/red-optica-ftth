import { useEffect, useState } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { Building2, Check, Globe2, Headset, MapPin, Save } from 'lucide-react'
import { apiRequest } from '../services/api.js'

const defaults = { companyName: 'RED ÓPTICA FTTH', legalName: '', taxId: '', email: '', phone: '', whatsapp: '', website: '', address: '', city: '', province: '', businessHours: '', currency: 'ARS' }
const groups = [
  { title: 'Identidad comercial', description: 'Información institucional de la empresa.', icon: Building2, fields: [['companyName', 'Nombre de fantasía', 'text', true], ['legalName', 'Razón social', 'text'], ['taxId', 'CUIT', 'text']] },
  { title: 'Canales de atención', description: 'Datos que utiliza tu equipo para contactar clientes.', icon: Headset, fields: [['email', 'Correo de atención', 'email'], ['phone', 'Teléfono comercial', 'tel'], ['whatsapp', 'WhatsApp comercial', 'tel']] },
  { title: 'Ubicación y horarios', description: 'Sede y disponibilidad del equipo comercial.', icon: MapPin, fields: [['address', 'Domicilio', 'text'], ['city', 'Localidad', 'text'], ['province', 'Provincia', 'text'], ['businessHours', 'Horario de atención', 'textarea']] },
  { title: 'Presencia digital', description: 'Sitio institucional y moneda de referencia.', icon: Globe2, fields: [['website', 'Sitio web', 'url'], ['currency', 'Moneda de precios', 'select']] },
]

export default function AdminSettingsPage() {
  const client = useQueryClient()
  const [form, setForm] = useState(defaults)
  const { data, isPending, isError } = useQuery({ queryKey: ['company-settings'], queryFn: () => apiRequest('/admin/settings/company') })
  useEffect(() => { if (data?.data) setForm({ ...defaults, ...data.data }) }, [data])
  const save = useMutation({ mutationFn: (payload) => apiRequest('/admin/settings/company', { method: 'PATCH', body: JSON.stringify(payload) }), onSuccess: (response) => { client.setQueryData(['company-settings'], response); client.invalidateQueries({ queryKey: ['company-settings'] }) } })
  const change = (key, value) => setForm((current) => ({ ...current, [key]: value }))
  return <>
    <div className="admin-page-heading"><div><div className="eyebrow eyebrow-blue">Administración de empresa</div><h1>Configuración</h1><p>Centralizá los datos institucionales y los canales de atención.</p></div><button className="admin-primary-button settings-save-top" disabled={isPending || save.isPending} onClick={() => save.mutate(form)}><Save size={15} /> Guardar cambios</button></div>
    <div className="settings-banner"><div className="settings-banner-icon"><Building2 size={19} /></div><div><strong>{form.companyName || defaults.companyName}</strong><p>Esta información queda disponible para la operación del equipo y servirá como fuente única para futuras comunicaciones.</p></div><span className="status-pill status-green"><Check size={12} /> Perfil empresarial</span></div>
    {isError && <div className="admin-error">No pudimos cargar la configuración.</div>}{save.isError && <div className="admin-error">{save.error.message}</div>}{save.isSuccess && <div className="drawer-success settings-feedback"><Check size={15} /> Configuración guardada.</div>}{isPending ? <div className="admin-empty">Cargando configuración…</div> : <div className="settings-grid">{groups.map(({ title, description, icon: Icon, fields }) => <section className="admin-form-card settings-card" key={title}><div className="settings-card-heading"><span><Icon size={17} /></span><div><h2>{title}</h2><p>{description}</p></div></div><div className="settings-fields">{fields.map(([key, label, type, required]) => <label key={key} className={type === 'textarea' ? 'settings-full' : ''}>{label}{type === 'textarea' ? <textarea className="admin-field admin-textarea" value={form[key]} onChange={(event) => change(key, event.target.value)} rows={3} /> : type === 'select' ? <select className="admin-field" value={form[key]} onChange={(event) => change(key, event.target.value)}><option value="ARS">Peso argentino (ARS)</option><option value="USD">Dólar estadounidense (USD)</option></select> : <input className="admin-field" type={type} value={form[key]} onChange={(event) => change(key, event.target.value)} required={required} />}</label>)}</div></section>)}</div>}
    <div className="settings-bottom"><span>Los cambios se guardan en tu base de datos y se registran en la actividad administrativa.</span><button className="admin-primary-button" disabled={isPending || save.isPending} onClick={() => save.mutate(form)}><Save size={15} /> {save.isPending ? 'Guardando…' : 'Guardar configuración'}</button></div>
  </>
}
