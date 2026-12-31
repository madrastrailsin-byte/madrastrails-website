import type { SupabaseClient } from '@supabase/supabase-js'
import type { TripType } from './tripType'

type TripTypeField = { trip_type?: TripType | null }

function missingTripType(error: { code: string; message: string } | null): boolean {
  return error?.code === '42703' && error.message.includes('trip_type')
}

// Keep pre-migration databases readable. An absent field differs from an unclassified query.
export async function readQueryWithTripType<T extends object>(db: SupabaseClient, id: string, columns: string) {
  const result = await db.from('team_queries').select([columns, 'trip_type'].filter(Boolean).join(','))
    .eq('id', id).maybeSingle<T & TripTypeField>()
  if (!missingTripType(result.error)) return result
  return db.from('team_queries').select(columns || 'id').eq('id', id).maybeSingle<T & TripTypeField>()
}

export async function queryTripTypeAvailable(db: SupabaseClient) {
  const { error } = await db.from('team_queries').select('trip_type').limit(0)
  if (error && !missingTripType(error)) throw error
  return !error
}
