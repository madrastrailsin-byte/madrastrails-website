import { createSupabaseSessionClient } from '@/lib/supabase/session'
import { getSupabaseAdmin } from '@/lib/supabase/server'
import { teamActor } from '@/lib/team/authorization'

export async function POST(request: Request) {
  const headers = { 'Cache-Control': 'private, no-store', 'X-Content-Type-Options': 'nosniff' }
  const denied = () => new Response(null, { status: 403, headers })
  if (request.headers.get('origin') !== new URL(request.url).origin ||
      request.headers.get('content-type')?.split(';')[0] !== 'application/json') return denied()
  const { bucket, path } = await request.json().catch(() => null) ?? {}
  if (!['team-supplier-tax-invoices','team-statutory-documents'].includes(bucket) ||
      typeof path !== 'string' || !/^[a-zA-Z0-9-]+\/[a-f0-9-]{36}\.pdf$/i.test(path)) return denied()
  const db = await createSupabaseSessionClient()
  if ((await teamActor(db))?.role !== 'admin') return denied()
  const allowed = async () => (await db.rpc('mt_document', { p_bucket: bucket, p_path: path })).data === true
  if (!await allowed()) return denied()
  const storage = getSupabaseAdmin()
  if (!storage) return denied()
  const file = await storage.storage.from(bucket).download(path)
  if (!file.data || !await allowed()) return denied()
  return new Response(file.data, { headers: { ...headers, 'Content-Type': 'application/pdf',
    'Content-Disposition': 'attachment; filename="MadrasTrails-document.pdf"' } })
}
