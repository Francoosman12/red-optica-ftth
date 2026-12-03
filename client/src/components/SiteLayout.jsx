import { useEffect, useState } from 'react'
import { Link, NavLink, Outlet, useLocation } from 'react-router-dom'
import { ArrowUpRight, Menu, X } from 'lucide-react'
import Seo from './Seo.jsx'
import AssistantWidget from './AssistantWidget.jsx'

const whatsapp = 'https://wa.me/543813947792'
const links = [
  ['/planes', 'Planes'], ['/cobertura', 'Cobertura'], ['/soluciones', 'Empresas'], ['/contacto', 'Contacto'],
]

export function Header() {
  const [open, setOpen] = useState(false)
  return <header className="site-header">
    <div className="container nav-wrap">
      <Link className="brand" to="/" aria-label="RED ÓPTICA FTTH, inicio" onClick={() => setOpen(false)}>
        <span className="brand-mark"><span /><span /><span /></span>
        <span className="brand-name">RED ÓPTICA <b>FTTH</b></span>
      </Link>
      <button className="menu-toggle" aria-label={open ? 'Cerrar menú' : 'Abrir menú'} onClick={() => setOpen(!open)}>{open ? <X /> : <Menu />}</button>
      <nav className={open ? 'main-nav is-open' : 'main-nav'}>
        {links.map(([to, label]) => <NavLink key={to} to={to} onClick={() => setOpen(false)}>{label}</NavLink>)}
        <a className="nav-cta" href={whatsapp} target="_blank" rel="noreferrer">Hablemos <ArrowUpRight size={16} /></a>
      </nav>
    </div>
  </header>
}

export function Footer() {
  return <footer className="site-footer">
    <div className="container footer-grid">
      <div><Link className="brand footer-brand" to="/"><span className="brand-mark"><span /><span /><span /></span><span className="brand-name">RED ÓPTICA <b>FTTH</b></span></Link><p>Fibra óptica, atención cercana y conectividad para crecer.</p></div>
      <div><div className="footer-label">Explorá</div><Link to="/planes">Planes de internet</Link><Link to="/cobertura">Consultar cobertura</Link><Link to="/soluciones">Soluciones empresariales</Link></div>
      <div><div className="footer-label">Estamos cerca</div><a href={whatsapp} target="_blank" rel="noreferrer">WhatsApp · 381 394 7792</a><a href="mailto:info@redfibraftth.com.ar">info@redfibraftth.com.ar</a><span>Lavaisse 55, San Miguel de Tucumán</span></div>
    </div>
    <div className="container footer-bottom"><span>© {new Date().getFullYear()} RED ÓPTICA FTTH</span><span>Conectividad local en Tucumán</span></div>
  </footer>
}

export default function SiteLayout() {
  const { pathname } = useLocation()
  useEffect(() => {
    const selector = '.section-heading,.benefit-card,.plan-card,.coverage-band-inner,.solutions-copy,.solution-tile,.faq-layout,.contact-card,.contact-lead-wrap,.location-copy,.location-map,.contact-bottom .container,.coverage-layout,.solutions-intro,.solution-detail,.project-process,.plans-footnote,.compare-wrap'
    const root = document.querySelector('main')
    if (!root) return undefined
    const pending = new Set()
    let scheduled = false
    const revealVisible = () => {
      scheduled = false
      const viewportHeight = document.documentElement.clientHeight
      pending.forEach((target) => {
        const bounds = target.getBoundingClientRect()
        if (bounds.top < viewportHeight - 24 && bounds.bottom > 24) {
          target.classList.add('is-visible')
          pending.delete(target)
        }
      })
    }
    const scheduleReveal = () => {
      if (scheduled) return
      scheduled = true
      window.requestAnimationFrame(revealVisible)
    }
    const register = (node) => {
      if (!(node instanceof Element)) return
      const targets = [...(node.matches(selector) ? [node] : []), ...node.querySelectorAll(selector)]
      targets.forEach((target) => {
        if (target.classList.contains('is-visible')) return
        if (!target.classList.contains('scroll-reveal')) {
          const siblings = [...(target.parentElement?.children || [])].filter((item) => item.matches(selector))
          const delay = Math.min(siblings.indexOf(target), 5) * 75
          target.style.setProperty('--scroll-reveal-delay', `${Math.max(0, delay)}ms`)
          target.classList.add('scroll-reveal')
        }
        pending.add(target)
      })
      scheduleReveal()
    }
    register(root)
    const mutations = new MutationObserver((records) => records.forEach((record) => record.addedNodes.forEach(register)))
    mutations.observe(root, { childList: true, subtree: true })
    window.addEventListener('scroll', scheduleReveal, { passive: true })
    window.addEventListener('resize', scheduleReveal)
    return () => { mutations.disconnect(); window.removeEventListener('scroll', scheduleReveal); window.removeEventListener('resize', scheduleReveal); pending.clear() }
  }, [pathname])
  return <><Seo /><Header /><main><Outlet /></main><Footer /><AssistantWidget /><a className="whatsapp-float" href={whatsapp} target="_blank" rel="noreferrer" aria-label="Escribinos por WhatsApp"><span>WhatsApp</span><ArrowUpRight size={17} /></a></>
}
