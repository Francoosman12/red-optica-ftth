export async function notifyNewInstallation(request) {
  const url = process.env.NOTIFICATION_WEBHOOK_URL
  if (!url) return false
  const payload = {
    type: 'installation_request.created',
    requestNumber: request.requestNumber,
    plan: request.plan?.name,
    customer: request.customer,
    address: request.address,
    contactPreference: request.contactPreference,
    createdAt: request.createdAt,
  }
  const headers = { 'Content-Type': 'application/json' }
  if (process.env.NOTIFICATION_WEBHOOK_TOKEN) headers.Authorization = `Bearer ${process.env.NOTIFICATION_WEBHOOK_TOKEN}`
  const response = await fetch(url, { method: 'POST', headers, body: JSON.stringify(payload), signal: AbortSignal.timeout(8000) })
  if (!response.ok) throw new Error(`Webhook de notificación devolvió HTTP ${response.status}.`)
  return true
}
