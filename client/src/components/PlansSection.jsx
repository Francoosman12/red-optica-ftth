import { useQuery } from '@tanstack/react-query'
import { ArrowRight, RefreshCw } from 'lucide-react'
import { Link } from 'react-router-dom'
import { getPlans } from '../services/api.js'
import PlanCard from './PlanCard.jsx'

export default function PlansSection({ category = 'hogar', limit }) {
  const { data: plans, isPending, isError, refetch } = useQuery({ queryKey: ['plans', category], queryFn: () => getPlans(category) })
  const shown = limit ? plans?.slice(0, limit) : plans
  return <div className="plans-content">
    {isPending && <div className="plans-state">Cargando planes…</div>}
    {isError && <div className="plans-state"><span>No pudimos conectar con el catálogo de planes.</span><button className="text-button" onClick={() => refetch()}><RefreshCw size={15} /> Reintentar</button></div>}
    {!isPending && !isError && plans?.length === 0 && <div className="plans-state">No hay planes activos para mostrar.</div>}
    {!!shown?.length && <div className="plans-grid">{shown.map((plan) => <PlanCard key={plan._id} plan={plan} />)}</div>}
    {limit && !!plans?.length && <Link className="section-link" to="/planes">Ver todos los planes <ArrowRight size={17} /></Link>}
    {plans?.some((plan) => !plan.commercialVerified) && <p className="data-note">Precios de referencia sujetos a confirmación comercial.</p>}
  </div>
}
