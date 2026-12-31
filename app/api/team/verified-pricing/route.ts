import { ownsQuery, currentTeamSession } from '@/lib/team/authorization'
import { createClient } from '@supabase/supabase-js'
import { createSupabaseSessionClient } from '@/lib/supabase/session'
import { parseTripType } from '@/lib/team/tripType'
import { calculate, type PricingQuote } from '@/app/team/queries/[id]/quotes/[quoteId]/pricing/pricingModel'
import { customerQuotePrice } from '@/app/team/queries/[id]/quotes/[quoteId]/pricing/customerQuotePrice'
import { priceSummary } from '@/lib/team/acceptedPricing'

const uuid = /^[0-9a-f]{8}-(?:[0-9a-f]{4}-){3}[0-9a-f]{12}$/i
const failure = (message: string, status: number) => Response.json({ error: message }, { status })

export async function POST(request: Request) {
  let input
  try { input = await request.json() } catch { return failure('Invalid pricing request.', 400) }
  const { queryId, quoteId, optionId, action, evidence, priorId } = input ?? {}
  if (typeof queryId !== 'string' || !uuid.test(queryId) || typeof quoteId !== 'string' ||
      !uuid.test(quoteId) || typeof optionId !== 'string' || optionId.length > 120 ||
      !['review','accept'].includes(action) || typeof evidence !== 'string' ||
      !evidence.trim() || evidence.trim().length > 500 ||
      (priorId != null && (typeof priorId !== 'string' || !uuid.test(priorId)))) {
    return failure('Select a package and enter an evidence reference.', 400)
  }
  const session = await createSupabaseSessionClient()
  const user = await currentTeamSession(session)
  if (!user) return failure('Sign in to continue.', 401)
  if (!await ownsQuery(session, user, queryId)) return failure('Access denied.', 403)
  if (user.role !== 'admin') return failure('Access denied.', 403)

  const [q, v] = await Promise.all([
    session.from('team_queries').select('trip_type').eq('id', queryId).maybeSingle(),
    session.from('team_vendor_quotes').select('options,travellers,updated_at,selected')
      .eq('id', quoteId).eq('query_id', queryId).maybeSingle(),
  ])
  if (q.error || v.error || !q.data || !v.data?.selected) return failure('The selected quotation is unavailable.', 403)
  const tripType = parseTripType(q.data.trip_type)
  const options = v.data.options as PricingQuote['options']
  const travellers = v.data.travellers as PricingQuote['travellers']
  const option = Array.isArray(options) && options.find(item => item.id === optionId)
  if (!tripType || !option) return failure('Complete the booking classification and supplier option.', 422)
  try {
    // Every foreign-currency line must have an independently saved and locked ROE.
    const result = calculate(option, travellers, null, tripType, queryId)
    if (!result.ready || !result.categoryCountsValid || !result.reconciled || !result.supplierObligations ||
        result.supplierReviewPending || !result.assessmentComplete || result.financialIssues.length ||
        !result.projection || result.projectedShareableProfit === null || !result.assessmentKey) {
      return failure('Complete supplier evidence, tax treatment and pricing before submitting.', 422)
    }
    const price = customerQuotePrice(option.id, result)
    if (!priceSummary(price)) return failure('Customer totals do not reconcile.', 422)
    const url = process.env.SUPABASE_URL || process.env.NEXT_PUBLIC_SUPABASE_URL
    const key = process.env.SUPABASE_SERVICE_ROLE_KEY
    if (!url || !key) return failure('Server pricing is unavailable.', 503)
    const service = createClient(url, key, { auth: { autoRefreshToken: false, persistSession: false } })
    const { data, error } = await service.rpc('post_team_verified_booking_price', {
      p_mt_session: user.session, p_actor: user.id, p_query: queryId, p_quote: quoteId, p_option: optionId,
      p_quote_revision: v.data.updated_at, p_trip: tripType, p_action: action,
      p_evidence: evidence.trim(), p_prior: priorId ?? null, p_tax_key: result.assessmentKey,
      p_price: price,
      p_financial: {
        supplierPayable: result.supplierTotals.payable,
        targetShareableProfit: result.projection.targetProfit,
        projectedShareableProfit: result.projectedShareableProfit,
        projectedSupplierTcs: result.projection.projectedSupplierTcs,
        enteredMarkupPercent: Number(result.settings.markupPct),
      },
    })
    if (error) return failure(error.code === '42501' ? 'An authorized reviewer or booking team member is required.'
      : error.code === 'PGRST202' ? 'Pricing verification is temporarily unavailable.'
        : 'Unable to verify this pricing. Refresh the quote and check its current revision.',
      error.code === '42501' ? 403 : error.code === 'PGRST202' ? 503 : 409)
    return Response.json({ id: data })
  } catch {
    return failure('The persisted pricing inputs could not be verified.', 422)
  }
}
