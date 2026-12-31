import { search } from 'airport-data-js/lite'
import { createSupabaseSessionClient } from '@/lib/supabase/session'
import { teamActor } from '@/lib/team/authorization'

export async function GET(request: Request) {
  const db = await createSupabaseSessionClient()
  if (!await teamActor(db)) {
    return Response.json({ error: 'Access denied' }, { status: 403 })
  }

  const q = new URL(request.url).searchParams.get('q')?.trim() ?? ''

  if (q.length < 2 || q.length > 100) {
    return Response.json([])
  }

  const airports = await search(q, {
    scheduledOnly: true,
    limit: 12,
  })

  return Response.json(
    airports.filter(a => a.iata && a.time).map(a => ({
      code: a.iata,
      name: a.airport,
      city: a.city,
      country: a.country_code,
      timezone: a.time,
    }))
  )
}
