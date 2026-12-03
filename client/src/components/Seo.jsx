import { useEffect } from 'react'
import { useLocation } from 'react-router-dom'

const pages = {
  '/': ['Internet de fibra óptica en Tucumán | RED ÓPTICA FTTH', 'Conectividad de fibra óptica simétrica para hogares, comercios y proyectos especiales en San Miguel de Tucumán.'],
  '/planes': ['Planes de internet por fibra óptica | RED ÓPTICA FTTH', 'Conocé los planes simétricos de internet para hogares y comercios en San Miguel de Tucumán.'],
  '/cobertura': ['Consultar cobertura de fibra óptica | RED ÓPTICA FTTH', 'Consultá la factibilidad de instalación de fibra óptica en tu domicilio en San Miguel de Tucumán.'],
  '/soluciones': ['Fibra para barrios, edificios y campos | RED ÓPTICA FTTH', 'Soluciones de fibra óptica, WiFi y cámaras para barrios cerrados, edificios, estancias y campos.'],
  '/contacto': ['Contacto | RED ÓPTICA FTTH Tucumán', 'Contactá al equipo local de RED ÓPTICA FTTH en San Miguel de Tucumán.'],
  '/contratar': ['Solicitar instalación | RED ÓPTICA FTTH', 'Completá la solicitud para contratar internet de fibra óptica en Tucumán.'],
}

export default function Seo() {
  const { pathname } = useLocation()
  useEffect(() => {
    const [title, description] = pages[pathname] || pages['/']
    document.title = title
    document.querySelector('meta[name="description"]')?.setAttribute('content', description)
    document.querySelector('meta[property="og:title"]')?.setAttribute('content', title)
    document.querySelector('meta[property="og:description"]')?.setAttribute('content', description)
    let canonical = document.querySelector('link[rel="canonical"]')
    if (!canonical) {
      canonical = document.createElement('link')
      canonical.rel = 'canonical'
      document.head.appendChild(canonical)
    }
    canonical.href = `https://www.redopticaftth.com.ar${pathname}`
  }, [pathname])
  return null
}
