import { notFound } from 'next/navigation'
import type { ReactNode } from 'react'
import { createSupabaseSessionClient } from '@/lib/supabase/session'
import { ownsQuery, teamActor } from '@/lib/team/authorization'

export default async function QueryAccess({ children, params }: {
  children: ReactNode
  params: Promise<{ id: string }>
}) {
  const db = await createSupabaseSessionClient()
  const actor = await teamActor(db)
  if (!actor || !await ownsQuery(db, actor, (await params).id)) notFound()
  return children
}
