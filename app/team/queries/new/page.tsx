import { currentTeamSession } from '@/lib/team/authorization'
import { redirect } from 'next/navigation'
import { createSupabaseSessionClient } from '../../../../lib/supabase/session'
import { queryTripTypeAvailable } from '@/lib/team/queryTripType'
import NewCustomerQueryForm from './NewCustomerQueryForm'

export default async function NewCustomerQueryPage() {
  const supabase = await createSupabaseSessionClient()
  const [member, tripTypeAvailable] = await Promise.all([
    currentTeamSession(supabase),
    queryTripTypeAvailable(supabase),
  ])
  if (!member) redirect('/')

  return <NewCustomerQueryForm tripTypeAvailable={tripTypeAvailable} />
}
