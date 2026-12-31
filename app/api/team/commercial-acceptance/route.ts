import { ownsQuery, currentTeamSession } from '@/lib/team/authorization'
import { createClient } from '@supabase/supabase-js'
import { createSupabaseSessionClient } from '@/lib/supabase/session'
import { existingBookingSale } from '@/lib/team/bookingPricingMode'
import { moneyInput, paise } from '@/lib/team/pricingFinance'
import { parseTripType } from '@/lib/team/tripType'
import { calculate, type PricingQuote } from '@/app/team/queries/[id]/quotes/[quoteId]/pricing/pricingModel'

const uuid = /^[0-9a-f]{8}-(?:[0-9a-f]{4}-){3}[0-9a-f]{12}$/i
const failure = (error: string, status: number) => Response.json({ error }, { status })

export async function POST(request: Request) {
  let input
  try { input = await request.json() } catch { return failure('Invalid acceptance request.', 400) }
  const { queryId, quoteId = null, optionId = null, agreedPaise, reference } = input ?? {}
  if (typeof queryId !== 'string' || !existingBookingSale(queryId) ||
      !Number.isSafeInteger(agreedPaise) || agreedPaise <= 0 ||
      (reference !== undefined && (typeof reference !== 'string' || !reference.trim() || reference.trim().length > 500)) ||
      (quoteId === null ? optionId !== null : typeof quoteId !== 'string' || !uuid.test(quoteId) ||
        typeof optionId !== 'string' || !optionId.length || optionId.length > 120)) {
    return failure('Check the historical enquiry and agreed amount.', 400)
  }

  const session = await createSupabaseSessionClient()
  const user = await currentTeamSession(session)
  if (!user) return failure('Sign in to continue.', 401)
  if (!await ownsQuery(session, user, queryId)) return failure('Access denied.', 403)

  let revision: string | null = null
  if (quoteId) {
    const [query, quote] = await Promise.all([
      session.from('team_queries').select('trip_type').eq('id', queryId).maybeSingle(),
      session.from('team_vendor_quotes').select('options,travellers,updated_at,selected')
        .eq('id', quoteId).eq('query_id', queryId).maybeSingle(),
    ])
    if (query.error || quote.error || !query.data || !quote.data?.selected) {
      return failure('The preferred quotation is unavailable.', 403)
    }
    const options = quote.data.options as PricingQuote['options']
    const option = Array.isArray(options) && options.find(candidate => candidate.id === optionId)
    if (!option) return failure('The selected package option is unavailable.', 404)
    const result = calculate(option, quote.data.travellers, null, parseTripType(query.data.trip_type), queryId)
    const persistedAmount = result.fixedSale?.mode === 'gross' ? moneyInput(result.fixedSale.amount)
      : result.ready && result.assessmentComplete ? paise(result.total) : null
    if (persistedAmount !== agreedPaise) return failure('The saved price has changed. Check the agreed amount and retry.', 409)
    revision = quote.data.updated_at
  }

  if (reference === undefined) {
    const records = session.from('team_commercial_acceptances')
      .select('id,agreed_paise,recorded_at').eq('query_id', queryId).eq('agreed_paise', agreedPaise)
    const matching = quoteId ? records.eq('quote_id', quoteId).eq('option_id', optionId)
      : records.is('quote_id', null)
    const { data: recorded, error } = await matching.order('recorded_at', { ascending: false }).limit(1).maybeSingle()
    if (error) return failure('Unable to check the existing booking confirmation.', 503)
    if (recorded) return Response.json(recorded)
  }

  const url = process.env.SUPABASE_URL || process.env.NEXT_PUBLIC_SUPABASE_URL
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY
  if (!url || !key) return failure('Commercial acceptance is unavailable.', 503)
  const service = createClient(url, key, { auth: { autoRefreshToken: false, persistSession: false } })
  const { data, error } = await service.rpc('record_team_commercial_acceptance', {
    p_mt_session: user.session, p_actor: user.id, p_query: queryId, p_quote: quoteId, p_option: optionId, p_revision: revision,
    p_agreed: agreedPaise, p_reference: reference?.trim() ?? `Booking confirmation · ${quoteId ?? 'historical'} · ${optionId ?? ''} · ${agreedPaise}`,
  })
  if (error) {
    if (error.code === '42501') return failure('Only the assigned booking owner or an administrator can record acceptance.', 403)
    if (['23505', '22023', '40001'].includes(error.code)) return failure('Unable to record acceptance for this revision. Refresh the quote and check the agreed amount.', 409)
    return failure('Unable to record commercial acceptance.', 503)
  }
  const record = Array.isArray(data) ? data[0] : data
  if (!record?.id) return failure('Unable to confirm commercial acceptance.', 503)
  const { id, agreed_paise, agreement_reference, recorded_at } = record
  return Response.json({ id, agreed_paise, agreement_reference, recorded_at })
}
