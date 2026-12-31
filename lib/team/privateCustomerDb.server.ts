import 'server-only'
import { createClient, type SupabaseClient } from '@supabase/supabase-js'
import { currentTeamSession } from './authorization'

// Service credential never leaves the server. Each RPC independently checks the
// live MFA session and current ownership in PostgreSQL.
export async function privateCustomerDb(session: SupabaseClient) {
  const actor = await currentTeamSession(session)
  if (!actor) throw new Error('Access denied')
  const url = process.env.SUPABASE_URL || process.env.NEXT_PUBLIC_SUPABASE_URL
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY
  if (!url || !key) throw new Error('Private customer service unavailable')
  const service = createClient(url, key, { auth: { autoRefreshToken: false, persistSession: false } })
  const identity = { p_actor: actor.id, p_session: actor.session }
  return { actor, service, identity }
}
