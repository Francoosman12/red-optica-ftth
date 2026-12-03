const API_URL = import.meta.env.VITE_API_URL || (import.meta.env.DEV ? 'http://localhost:4000/api' : '/api')

export async function getPlans(category) {
  const query = category ? `?category=${encodeURIComponent(category)}` : ''
  const response = await fetch(`${API_URL}/plans${query}`, { credentials: 'include' })
  if (!response.ok) throw new Error('No pudimos cargar los planes.')
  const result = await response.json()
  return result.data
}

export async function apiRequest(path, options = {}) {
  const response = await fetch(`${API_URL}${path}`, {
    ...options,
    credentials: 'include',
    headers: { ...(options.body ? { 'Content-Type': 'application/json' } : {}), ...options.headers },
  })
  if (response.status === 204) return null
  const result = await response.json().catch(() => ({}))
  if (!response.ok) throw new Error(result.message || 'No se pudo completar la solicitud.')
  return result
}
