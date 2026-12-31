type Mode = 'read' | 'invoice-read' | 'address' | 'profile' | 'verify' | 'travel'
export async function customerBillingRequest(id: string, mode: Mode, data?: Record<string, string | null>) {
  const response = await fetch('/api/team/customer-billing', {
    method: 'POST', credentials: 'same-origin', cache: 'no-store',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ id, mode, ...(data ? { data } : {}) })
  })
  if (!response.ok) throw new Error('Customer details unavailable.')
  return response.json()
}
