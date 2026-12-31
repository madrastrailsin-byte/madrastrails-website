import { currentTeamSession } from '@/lib/team/authorization'
import { redirect } from 'next/navigation'
import { createSupabaseSessionClient } from '../../lib/supabase/session'
import DashboardClient from './DashboardClient'

export default async function TeamDashboardPage() {
  const supabase = await createSupabaseSessionClient()
  const member = await currentTeamSession(supabase)
  if (!member) redirect('/')

  return (
    <DashboardClient
      username={member.username}
      isAdmin={member.role === 'admin'}
    />
  )
}
