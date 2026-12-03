import { ArrowUpRight, Check, Wifi } from 'lucide-react'
import { Link } from 'react-router-dom'

const currency = new Intl.NumberFormat('es-AR', { style: 'currency', currency: 'ARS', maximumFractionDigits: 0 })
export function formatPrice(value) { return currency.format(value ?? 0) }

export default function PlanCard({ plan }) {
  return <article className={`plan-card ${plan.featured ? 'plan-featured' : ''}`}>
    {plan.featured && <span className="plan-ribbon">Recomendado</span>}
    <div className="plan-icon"><Wifi size={19} /></div>
    <div className="plan-name">{plan.name}</div>
    <div className="plan-speed"><strong>{plan.downloadMbps}</strong><span>Mbps simétricos</span></div>
    <p className="plan-description">{plan.description}</p>
    <div className="plan-price">{formatPrice(plan.monthlyPrice)}<span>/ mes</span></div>
    <div className="install-note">Instalación: {formatPrice(plan.installationPrice)}</div>
    <ul>{plan.benefits?.map((benefit) => <li key={benefit}><Check size={16} />{benefit}</li>)}</ul>
    <Link className={plan.featured ? 'button button-primary button-full' : 'button button-outline button-full'} to={`/contratar?planId=${plan._id}`}>Contratar plan <ArrowUpRight size={16} /></Link>
  </article>
}
