import { currentTeamSession } from '@/lib/team/authorization'
import { notFound, redirect } from 'next/navigation'
import { createSupabaseSessionClient } from '../../../../../../../lib/supabase/session'
import PricingCalculator from './PricingCalculator'
import { pricingReviewQuote } from './pricingReviewQuote'

export default async function PricingPage({ params, searchParams }: {
  params: Promise<{ id: string; quoteId: string }>
  searchParams: Promise<{ workspace?: string | string[] }>
}) {
  const { id, quoteId } = await params
  if (process.env.NODE_ENV === 'development' && process.env.CRM_PRICING_REVIEW === '1' &&
    id === pricingReviewQuote.queryId && quoteId === pricingReviewQuote.id) {
    return <PricingCalculator reviewQuote={pricingReviewQuote} />
  }
  const supabase = await createSupabaseSessionClient()
  const [member, {data:quote}] = await Promise.all([
    currentTeamSession(supabase),
    supabase.from('team_vendor_quotes').select('id').eq('id', quoteId).eq('query_id', id).maybeSingle(),
  ])
  if (!member) redirect('/')
  if (!quote) notFound()
  const { workspace } = await searchParams
  return <PricingCalculator compliance={workspace === 'compliance'} />
}
