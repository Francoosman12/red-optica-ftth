import { zodResolver } from '@hookform/resolvers/zod'
import { useMutation, useQuery } from '@tanstack/react-query'
import { ArrowRight, CheckCircle2, LocateFixed, MapPin, MessageCircle, ShieldCheck, Wifi } from 'lucide-react'
import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { Link } from 'react-router-dom'
import { z } from 'zod'
import { lazy, Suspense } from 'react'
import { apiRequest, getPlans } from '../services/api.js'
const CoveragePicker = lazy(() => import('./CoveragePicker.jsx'))

const addressSchema = z.object({ street: z.string().trim().min(2, 'Ingresá una calle.'), number: z.string().trim().min(1, 'Ingresá la altura.'), neighborhood: z.string().trim().optional(), city: z.string().trim().min(2, 'Ingresá la localidad.') })
const interestSchema = z.object({ name: z.string().trim().min(2, 'Ingresá tu nombre.'), phone: z.string().trim().min(6, 'Ingresá un teléfono válido.'), consent: z.literal(true, { error: 'Necesitamos tu consentimiento para guardar estos datos.' }) })

const statusInfo = {
  available: { title: 'La zona figura con cobertura', text: 'La disponibilidad final se confirma para cada domicilio antes de coordinar la instalación.', className: 'result-available' },
  upcoming: { title: 'Zona próxima a expansión', text: 'Todavía no confirmamos cobertura en esta ubicación. Si querés, registramos tu interés para futuras expansiones.', className: 'result-upcoming' },
  unavailable: { title: 'Aún no tenemos cobertura registrada', text: 'Podemos guardar tu interés y avisarte si la red llega a esta zona.', className: 'result-unavailable' },
}

export default function CoveragePage() {
  const [point, setPoint] = useState(null)
  const [result, setResult] = useState(null)
  const [interestSaved, setInterestSaved] = useState(false)
  const { register, handleSubmit, formState: { errors } } = useForm({ resolver: zodResolver(addressSchema), defaultValues: { city: 'San Miguel de Tucumán' } })
  const interestForm = useForm({ resolver: zodResolver(interestSchema) })
  const check = useMutation({ mutationFn: () => apiRequest('/coverage/check', { method: 'POST', body: JSON.stringify({ lat: point.lat, lng: point.lng }) }), onSuccess: (response) => { setResult(response); setInterestSaved(false) } })
  const saveInterest = useMutation({ mutationFn: (contact) => {
    const address = { ...check.getVariables(), coordinates: [point.lng, point.lat] }
    return apiRequest('/leads', { method: 'POST', body: JSON.stringify({ ...contact, source: 'coverage', address, consent: true, message: 'Interés registrado desde consulta de cobertura.' }) })
  }, onSuccess: () => setInterestSaved(true) })
  const { data: plans = [] } = useQuery({ queryKey: ['plans', 'hogar'], queryFn: () => getPlans('hogar'), enabled: result?.status === 'available' })
  const handleCheck = handleSubmit((values) => {
    if (!point) { check.reset(); setResult({ error: 'Marcá tu domicilio en el mapa o usá tu ubicación para consultar.' }); return }
    check.mutate(values)
  })
  const useCurrentLocation = () => {
    if (!navigator.geolocation) { setResult({ error: 'Este navegador no ofrece geolocalización. Marcá el domicilio en el mapa.' }); return }
    navigator.geolocation.getCurrentPosition(({ coords }) => { setPoint({ lat: Number(coords.latitude.toFixed(6)), lng: Number(coords.longitude.toFixed(6)) }); setResult(null) }, () => setResult({ error: 'No pudimos acceder a tu ubicación. Podés marcarla manualmente en el mapa.' }), { enableHighAccuracy: true, timeout: 10000 })
  }
  const info = result && statusInfo[result.status]
  return <>
    <section className="page-hero"><div className="container page-hero-inner"><div className="eyebrow eyebrow-blue">Consulta de cobertura</div><h1>Empezá por tu<br /><span>dirección.</span></h1><p>Marcá el domicilio en el mapa para consultar las zonas registradas. La factibilidad final se confirma para cada instalación.</p></div></section>
    <section className="section coverage-page-section"><div className="container coverage-layout">
      <div className="coverage-form-card"><div className="form-icon"><MapPin size={22} /></div><h2>¿Dónde querés conectarte?</h2><p>Completá la dirección y marcá el punto exacto en el mapa.</p>
        <form onSubmit={(event) => { event.preventDefault(); handleCheck() }} noValidate>
          <label>Calle<input {...register('street')} placeholder="Ej. 25 de Mayo" autoComplete="address-line1" />{errors.street && <small className="field-error">{errors.street.message}</small>}</label>
          <label>Altura<input {...register('number')} placeholder="Ej. 420" inputMode="numeric" />{errors.number && <small className="field-error">{errors.number.message}</small>}</label>
          <label>Barrio <span className="optional-label">Opcional</span><input {...register('neighborhood')} placeholder="Tu barrio" autoComplete="address-level3" /></label>
          <label>Localidad<input {...register('city')} placeholder="San Miguel de Tucumán" autoComplete="address-level2" />{errors.city && <small className="field-error">{errors.city.message}</small>}</label>
          <button className="location-button" type="button" onClick={useCurrentLocation}><LocateFixed size={15} /> Usar mi ubicación</button>
          <div className="picked-point">{point ? <><CheckCircle2 size={15} /> Punto seleccionado: {point.lat}, {point.lng}</> : <><MapPin size={15} /> Tocá el mapa para marcar tu domicilio</>}</div>
          <button className="button button-primary button-full" type="submit" disabled={check.isPending}>{check.isPending ? 'Consultando…' : 'Consultar cobertura'} <ArrowRight size={17} /></button>
        </form>
        {result?.error && <div className="coverage-result result-unavailable"><strong>{result.error}</strong></div>}
        {check.isError && <div className="coverage-result result-unavailable"><strong>No pudimos consultar las zonas.</strong><p>{check.error.message} Intentá nuevamente en unos minutos.</p></div>}
        {info && <div className={`coverage-result ${info.className}`}><strong>{info.title}</strong><p>{result.zoneName ? `Zona: ${result.zoneName}. ` : ''}{info.text}</p>
          {result.status === 'available' && <div className="coverage-plans"><div className="coverage-result-subhead"><Wifi size={15} /> Planes hogar disponibles</div>{plans.slice(0, 4).map((plan) => <div className="coverage-plan-row" key={plan._id}><span><strong>{plan.name}</strong><small>{plan.downloadMbps} Mbps simétricos</small></span><Link to={`/contratar?planId=${plan._id}&coverageInquiryId=${result.id}`}>Elegir <ArrowRight size={13} /></Link></div>)}</div>}
          {result.status !== 'available' && !interestSaved && <form className="interest-form" onSubmit={interestForm.handleSubmit((contact) => saveInterest.mutate({ name: contact.name, phone: contact.phone }))}><div className="coverage-result-subhead"><MessageCircle size={15} /> Avisame si se amplía la red</div><label>Tu nombre<input {...interestForm.register('name')} placeholder="Nombre y apellido" />{interestForm.formState.errors.name && <small className="field-error">{interestForm.formState.errors.name.message}</small>}</label><label>Teléfono<input {...interestForm.register('phone')} placeholder="381…" inputMode="tel" />{interestForm.formState.errors.phone && <small className="field-error">{interestForm.formState.errors.phone.message}</small>}</label><label className="consent-check"><input type="checkbox" {...interestForm.register('consent')} /><span>Autorizo el uso de mis datos para contactarme sobre cobertura.</span></label>{interestForm.formState.errors.consent && <small className="field-error">{interestForm.formState.errors.consent.message}</small>}{saveInterest.isError && <small className="field-error">{saveInterest.error.message}</small>}<button className="button button-primary button-full" disabled={saveInterest.isPending}>{saveInterest.isPending ? 'Guardando…' : 'Registrar mi interés'} <ArrowRight size={15} /></button></form>}
          {interestSaved && <div className="interest-success"><CheckCircle2 size={17} /> Registramos tu interés. Gracias por ayudarnos a planificar la expansión.</div>}
        </div>}
        <div className="privacy-note"><ShieldCheck size={15} /> Consultar cobertura no garantiza factibilidad de instalación.</div>
      </div>
      <aside className="coverage-info"><div className="coverage-map-visual coverage-map-container"><Suspense fallback={<div className="plans-state">Cargando mapa…</div>}><CoveragePicker value={point} onChange={(value) => { setPoint(value); setResult(null) }} /></Suspense><div className="map-instruction">Mapa OpenStreetMap · Tocá para marcar</div></div><div className="coverage-info-copy"><div className="eyebrow eyebrow-blue">Factibilidad real, atención humana</div><h3>Cada domicilio es distinto.</h3><p>La herramienta revisa las áreas que configuró el equipo de RED ÓPTICA. Cuando el mapa no alcanza, el equipo técnico confirma cada dirección.</p><div className="coverage-promise"><MessageCircle size={18} /><span>¿Preferís que te orientemos? <a href="https://wa.me/543813947792" target="_blank" rel="noreferrer">Escribinos por WhatsApp.</a></span></div></div></aside>
    </div></section>
  </>
}
