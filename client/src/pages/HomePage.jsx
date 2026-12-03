import { ArrowDown, ArrowRight, ArrowUpRight, Building2, Check, House, MapPin, ShieldCheck, Sparkles, Waves, Wifi, Zap } from 'lucide-react'
import { Link } from 'react-router-dom'
import PlansSection from '../components/PlansSection.jsx'

const benefits = [
  { icon: Zap, title: 'Velocidad simétrica', text: 'La misma velocidad para subir y descargar: mejor para videollamadas, archivos y trabajo remoto.' },
  { icon: Waves, title: 'Fibra hasta tu hogar', text: 'Tecnología FTTH para una conexión estable, preparada para todo lo que hacés online.' },
  { icon: ShieldCheck, title: 'Soporte de acá', text: 'Atención técnica local en San Miguel de Tucumán, cerca cuando la necesitás.' },
]

export default function HomePage() {
  return <>
    <section className="hero-section">
      <div className="container hero-layout">
        <div className="hero-copy">
          <div className="eyebrow"><span className="live-dot" /> Fibra óptica en San Miguel de Tucumán</div>
          <h1>Una conexión<br />que va <span>con vos.</span></h1>
          <p>Internet de fibra óptica simétrica para tu casa y tu negocio. Velocidad que se siente, con soporte local.</p>
          <div className="hero-actions"><Link to="/cobertura" className="button button-primary">Consultar cobertura <ArrowRight size={18} /></Link><Link to="/planes" className="button button-light">Conocer los planes</Link></div>
          <div className="hero-proof"><div className="proof-icon"><MapPin size={16} /></div><span>Conectividad local, atención cercana</span></div>
        </div>
        <div className="hero-art" aria-label="Ilustración de una red de fibra óptica conectando hogares">
          <div className="art-orbit orbit-one" /><div className="art-orbit orbit-two" />
          <div className="art-glow" />
          <div className="fiber fiber-a" /><div className="fiber fiber-b" /><div className="fiber fiber-c" />
          <div className="connection-node node-one"><Wifi size={21} /></div><div className="connection-node node-two"><House size={20} /></div><div className="connection-node node-three"><Building2 size={20} /></div>
          <div className="art-center"><span className="brand-mark large"><span /><span /><span /></span><span>Conectamos<br />lo que importa</span></div>
          <div className="art-caption"><span className="caption-dot" /> Red FTTH · Tucumán</div>
          <div className="art-speed"><Zap size={15} /> Fibra simétrica</div>
        </div>
      </div>
      <div className="hero-bottom"><div className="container"><a href="#beneficios"><span>Descubrí RED ÓPTICA</span><ArrowDown size={15} /></a><span className="hero-bottom-line" /></div></div>
    </section>

    <section className="section benefits-section" id="beneficios"><div className="container">
      <div className="section-heading heading-row"><div><div className="eyebrow eyebrow-blue">Internet hecho para la vida real</div><h2>Conectividad con<br /><span>respaldo local.</span></h2></div><p>La tecnología importa. También importa quién está del otro lado cuando necesitás una mano.</p></div>
      <div className="benefit-grid">{benefits.map(({ icon: Icon, title, text }, index) => <article className="benefit-card" key={title}><div className="benefit-number">0{index + 1}</div><div className="benefit-icon"><Icon size={21} /></div><h3>{title}</h3><p>{text}</p></article>)}</div>
    </div></section>

    <section className="section plans-preview"><div className="container">
      <div className="section-heading centered"><div className="eyebrow eyebrow-blue">Elegí tu velocidad</div><h2>Un plan para cada <span>forma de conectarte.</span></h2><p>Opciones para disfrutar en casa, estudiar, trabajar y hacer crecer tu negocio.</p></div>
      <PlansSection category="hogar" limit={3} />
    </div></section>

    <section className="coverage-band"><div className="container coverage-band-inner"><div className="coverage-symbol"><MapPin size={25} /></div><div><div className="eyebrow">Tu próximo paso</div><h2>¿La fibra llega a tu casa?</h2><p>Dejanos tu dirección. Nuestro equipo local te ayuda a confirmar la factibilidad.</p></div><Link to="/cobertura" className="button button-white">Consultar cobertura <ArrowRight size={17} /></Link><div className="coverage-decoration"><span /><span /><span /></div></div></section>

    <section className="section solutions-preview"><div className="container solutions-layout"><div className="solutions-copy"><div className="eyebrow eyebrow-blue">Conectividad para crecer</div><h2>Proyectos que<br /><span>unen mucho más.</span></h2><p>Diseñamos soluciones de fibra, WiFi y cámaras para barrios cerrados, edificios y establecimientos rurales.</p><Link className="button button-primary" to="/soluciones">Conocé las soluciones <ArrowRight size={17} /></Link></div><div className="solution-tiles"><Link to="/soluciones#barrios" className="solution-tile tile-neighborhood"><span className="tile-icon"><House size={20} /></span><div><strong>Barrios privados</strong><small>Conectividad para toda la comunidad</small></div><ArrowUpRight size={17} /></Link><Link to="/soluciones#edificios" className="solution-tile tile-building"><span className="tile-icon"><Building2 size={20} /></span><div><strong>Edificios</strong><small>Fibra en cada departamento</small></div><ArrowUpRight size={17} /></Link><Link to="/soluciones#campos" className="solution-tile tile-fields"><span className="tile-icon"><Sparkles size={20} /></span><div><strong>Estancias y campos</strong><small>Redes para grandes extensiones</small></div><ArrowUpRight size={17} /></Link><div className="solution-stamp"><Check size={14} /> Diseño a medida</div></div></div></section>
    <section className="faq-section section"><div className="container faq-layout"><div><div className="eyebrow eyebrow-blue">Preguntas frecuentes</div><h2>Lo que querés<br /><span>saber primero.</span></h2><p>¿Te quedó alguna duda? Nuestro equipo local también puede ayudarte.</p><Link to="/contacto" className="section-link">Contactar al equipo <ArrowRight size={16} /></Link></div><div className="faq-list"><details><summary>¿La velocidad de internet es simétrica?<span>+</span></summary><p>Los planes publicados se presentan como simétricos, con la misma velocidad de subida y bajada. Confirmá las condiciones vigentes con el equipo comercial.</p></details><details><summary>¿Cómo sé si hay cobertura en mi dirección?<span>+</span></summary><p>Compartinos la calle y altura. El equipo técnico verifica la factibilidad de la red para ese domicilio antes de coordinar la instalación.</p></details><details><summary>¿Cuánto cuesta la instalación?<span>+</span></summary><p>El costo depende del tipo de plan. Consultanos para confirmar el valor y las condiciones actuales para tu domicilio.</p></details><details><summary>¿Cómo puedo contratar un plan?<span>+</span></summary><p>Primero verificamos cobertura y luego te orientamos con el plan y los pasos para solicitar la instalación.</p></details></div></div></section>
    <section className="home-cta"><div className="container home-cta-inner"><h2>¿Lo vemos juntos?</h2><p>Contanos qué necesitás. Estamos para ayudarte.</p><Link to="/contacto" className="button button-white">Contactar al equipo <ArrowRight size={17} /></Link></div></section>
  </>
}
