import type { SupabaseClient } from '@supabase/supabase-js'

export type Actor = { id: string; username: string; role: 'admin' | 'staff' }

export async function teamActor(db: SupabaseClient): Promise<Actor | null> {
  const { data: { user }, error } = await db.auth.getUser()
  if (error || !user?.id) return null
  const [session, { data, error: denied }] = await Promise.all([
    db.rpc('mt_active'),
    db.from('team_members').select('username,role,user_id').eq('user_id', user.id).maybeSingle(),
  ])
  if (session.error || session.data !== true) return null
  if (denied || !data || data.user_id !== user.id) return null
  const { role, username } = data
  if (!(role === 'admin' && username === 'admin') &&
      !(role === 'staff' && (username === 'sree' || username === 'subi'))) return null
  return { id: user.id, username, role }
}

const uuid = /^[a-f0-9]{8}-(?:[a-f0-9]{4}-){3}[a-f0-9]{12}$/i

// For server operations behind the authenticated team proxy. The session,
// member and role must all come from one live, JWT-bound database check.
export async function currentTeamSession(db: SupabaseClient): Promise<(Actor & {session:string}) | null> {
  const {data, error} = await db.rpc('mt_status')
  if (error || !data || !uuid.test(data.session)) return null
  if (data.active === undefined && data.member === undefined) {
    const actor = await teamActor(db)
    return actor ? {...actor, session:data.session} : null
  }
  if (data.active !== true || !uuid.test(data.member?.id)) return null
  const {id, username, role} = data.member
  if (!(role === 'admin' && username === 'admin') &&
      !(role === 'staff' && (username === 'sree' || username === 'subi'))) return null
  return {id, username, role, session:data.session}
}

export async function ownsQuery(db: SupabaseClient, actor: Actor, id: string) {
  if (typeof id !== 'string' || !uuid.test(id)) return false
  const { data, error } = await db.from('team_queries').select('owner_id').eq('id', id).maybeSingle()
  return !error && !!data && (actor.role === 'admin' || data.owner_id === actor.id)
}

export async function allowTeamPath(db: SupabaseClient, actor: Actor, path: string) {
  const route = path.replace(/\/$/, '')
  if (['/team', '/team/security', '/api/team/document', '/api/team/customer-save', '/api/team/customer-search', '/api/team/customer-billing', '/api/team/identity', '/team/queries/new', '/api/team/postal-lookup',
    '/api/team/extract-quotation', '/api/team/commercial-acceptance',
    '/api/team/verified-pricing'].includes(route)) return true
  const receipt = /^\/team\/receipts\/([^/]+)$/.exec(route)
  if (receipt && actor.role === 'staff' && (actor.username === 'sree' || actor.username === 'subi') && uuid.test(receipt[1])) {
    const {data,error}=await db.rpc('read_approved_receipt',{collection_id:receipt[1]})
    return !error && !!data?.receipt_number
  }
  if (/^\/team\/(receipts|tax-invoices|audit-documents)\/[^/]+$/.test(route)) return actor.role === 'admin'
  const match = /^\/team\/queries\/([^/]+)(?:\/price-history|\/quotes(?:\/([^/]+)(?:\/pricing|\/itinerary(?:\/print)?)?)?)?$/.exec(route)
  if (!match || !await ownsQuery(db, actor, match[1])) return false
  if (!match[2]) return true
  if (!uuid.test(match[2])) return false
  const { data, error } = await db.from('team_vendor_quotes').select('id')
    .eq('id', match[2]).eq('query_id', match[1]).maybeSingle()
  return !error && !!data
}
