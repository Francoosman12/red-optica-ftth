import { useState } from 'react'
import { ArrowRight, Check, GitCompareArrows } from 'lucide-react'
import PlansSection from '../components/PlansSection.jsx'
import { useQuery } from '@tanstack/react-query'
import { getPlans } from '../services/api.js'
import { formatPrice } from '../components/PlanCard.jsx'

export default function PlansPage() {
  const [category, setCategory] = useState('hogar')
  const { data: plans = [] } = useQuery({ queryKey: ['plans', category], queryFn: () => getPlans(category) })
  return <>
    <section className="page-hero"><div className="container page-hero-inner"><div className="eyebrow eyebrow-blue">Planes de internet</div><h1>Encontrá tu forma<br />de <span>estar conectado.</span></h1><p>Fibra óptica simétrica y opciones para acompañar tu día, en casa o en tu negocio.</p></div></section>
    <section className="section plans-page-section"><div className="container">
      <div className="category-tabs" role="tablist" aria-label="Categoría de planes"><button className={category === 'hogar' ? 'active' : ''} onClick={() => setCategory('hogar')} role="tab" aria-selected={category === 'hogar'}>Planes hogar</button><button className={category === 'comercio' ? 'active' : ''} onClick={() => setCategory('comercio')} role="tab" aria-selected={category === 'comercio'}>Planes comercio</button></div>
      <PlansSection category={category} />
      <div className="plans-footnote"><span>Los valores y condiciones deben confirmarse con el equipo comercial antes de contratar.</span><a href="https://wa.me/543813947792" target="_blank" rel="noreferrer">Consultar por WhatsApp <ArrowRight size={15} /></a></div>
      {!!plans.length && <div className="compare-wrap"><div className="compare-title"><GitCompareArrows size={19} /><div><h2>Compará los planes</h2><p>Revisá de un vistazo velocidad y precio mensual.</p></div></div><div className="compare-table-wrap"><table className="compare-table"><thead><tr><th>Plan</th><th>Descarga</th><th>Subida</th><th>Mensual</th><th>Instalación</th></tr></thead><tbody>{plans.map((plan) => <tr key={plan._id}><td><strong>{plan.name}</strong>{plan.featured && <span className="table-badge">Popular</span>}</td><td>{plan.downloadMbps} Mbps</td><td>{plan.uploadMbps} Mbps</td><td>{formatPrice(plan.monthlyPrice)}</td><td>{formatPrice(plan.installationPrice)}</td></tr>)}</tbody></table></div></div>}
    </div></section>
  </>
}
