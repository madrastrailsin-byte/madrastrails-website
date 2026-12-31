import { createSupabaseSessionClient } from '@/lib/supabase/session'
import postalData from '@/data/postal/pincodes.json'
import { stateCodes } from '@/lib/team/recipient'

const directory = postalData as Record<string, string[][]>

export async function GET(request: Request) {
  const pin = new URL(request.url).searchParams.get('pin') ?? ''

  if (!/^[1-9]\d{5}$/.test(pin))
    return Response.json({ error: 'Invalid PIN' }, { status: 400 })

  const db = await createSupabaseSessionClient()
  const { data: { user } } = await db.auth.getUser()

  if (!user)
    return Response.json({ error: 'Sign in required' }, { status: 401 })

  const { data: member } = await db
    .from('team_members')
    .select('user_id')
    .eq('user_id', user.id)
    .maybeSingle()

  if (!member)
    return Response.json({ error: 'Team access required' }, { status: 403 })

  const records = directory[pin] ?? []
  const normalizeState = (value: string) =>
    Object.keys(stateCodes).find(
      state => state.toLowerCase() === value.trim().toLowerCase()
    ) ?? value.trim()

  const states = [...new Set(records.map(r => normalizeState(r[0])))]
  const districts = [...new Set(records.map(r => r[1]))]

  if (states.length !== 1)
    return Response.json({ error: 'Select location' }, { status: 404 })

  return Response.json({
    state: states[0],
    districts,
    cities: [],
    country: 'India'
  }, {
    headers: { 'Cache-Control': 'private, no-store' }
  })
}
