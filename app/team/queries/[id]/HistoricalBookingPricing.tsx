import CommercialAcceptance from './quotes/[quoteId]/pricing/CommercialAcceptance'
import CustomerCostSummary from './quotes/[quoteId]/pricing/CustomerCostSummary'
import { existingBookingSale } from '@/lib/team/bookingPricingMode'
import type { SupabaseClient } from '@supabase/supabase-js'
import { readAcceptedPrice, priceSummary } from '@/lib/team/acceptedPricing'
import { reconcileBookingCash } from '@/lib/team/financialEngine'
import { postedFinanceTotals, type PostedFinance } from '@/lib/team/postedFinance'
import type { BookingRelease } from '@/lib/team/profitRelease'
import { paise } from '@/lib/team/pricingFinance'

export default async function HistoricalBookingPricing({ db, id, domestic = false, travellers }: { db: SupabaseClient; id: string; domestic?: boolean; travellers: number }) {
  const money = new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', minimumFractionDigits: 0, maximumFractionDigits: 0})
  const show = (amount: number | null) => amount === null ? 'Pending' : money.format(amount / 100)
  const { data: admin } = await db.rpc('is_team_admin')
  let accepted
  try {
    accepted = await readAcceptedPrice(db, id)
  } catch {
    return <p role="status">Unable to verify the saved booking price.</p>
  }
  const existingSale = existingBookingSale(id)
  const Breakdown = existingSale ? 'section' : 'details'
  const heading = existingSale ? 'Existing Sale' : accepted ? 'Accepted booking price' : 'Historical booking reconciliation'
  const summary = accepted ? priceSummary(accepted.price) : null
  const [booking, collections, payments, posted, released] = admin ? await Promise.all([
    db.from('team_booking_finance').select('customer_payable,vendor_payable,gst_amount,tcs_amount').eq('query_id', id).maybeSingle(),
    db.from('team_collections').select('amount').eq('query_id', id),
    db.from('team_payments').select('amount').eq('query_id', id),
    db.rpc('get_team_posted_finance', { p_query_id: id }),
    db.rpc('get_team_booking_profit_release', { p_query_id: id }),
  ]) : [null, null, null, null, null]
  const release = released?.data as BookingRelease | undefined
  const toPaise = (amount: unknown) =>
    amount === null || amount === undefined || !Number.isFinite(Number(amount)) ? null : paise(Number(amount))
  function sumCash(rows: Array<{ amount: number }> | null | undefined) {
    if (!rows || !rows.length || rows.length >= 1000) return null
    const total = rows.reduce((sum, row) => sum + (toPaise(row.amount) ?? NaN), 0)
    return Number.isSafeInteger(total) ? total : null
  }
  const ledger = posted?.data as PostedFinance | null
  const totals = ledger ? postedFinanceTotals(ledger) : null
  const collected = ledger ? toPaise(ledger.collected) : sumCash(collections?.data)
  const paid = ledger ? toPaise(ledger.supplier_paid) : sumCash(payments?.data)
  const finance = booking?.data
  const gst = toPaise(finance?.gst_amount)
  const tcs = toPaise(finance?.tcs_amount)
  const provisional = ledger ? totals?.cash.provisionalCash ?? null : collected !== null && paid !== null && gst !== null && tcs !== null
    ? reconcileBookingCash({
      collections: collected, refunds: null,
      suppliers: [{ paid, total: toPaise(finance?.vendor_payable) }],
      directExpenses: null,
      gst: { assessed: gst, cashRemitted: null, creditUtilized: null },
      tcs: { assessed: tcs, cashRemitted: null, creditUtilized: null },
      otherReserves: null, priorDistributions: null, approved: false,
    }).provisionalCash : null
  const { data: preferred } = existingSale ? await db.from('team_vendor_quotes')
    .select('id').eq('query_id', id).eq('selected', true).limit(1) : { data: null }
  const legacyOnly = existingSale && preferred?.length === 0 && !accepted
  const payable = summary?.payable ?? toPaise(ledger?.customer_payable ?? finance?.customer_payable)
  const supplierPayable = toPaise(ledger?.supplier_payable ?? finance?.vendor_payable)
  const net = payable !== null && gst !== null && tcs !== null ? payable - gst - tcs : null
  const profit = net !== null && supplierPayable !== null ? net - supplierPayable : null
  return <section className="mx-auto my-6 max-w-6xl rounded-lg border p-5">
    <h2 className="font-serif text-xl">{heading}</h2>
    <dl className="mt-3 grid grid-cols-2 gap-2">
      <dt>Agreed customer payable</dt><dd>{show(payable)}</dd>
      {existingSale && payable !== null && !accepted && <>
        <dt>Selling price before tax</dt><dd>{show(net)}</dd>
        <dt>Recorded customer GST</dt><dd>{show(gst)}</dd>
        {!domestic && <><dt>Recorded customer TCS</dt><dd>{show(tcs)}</dd></>}
        <dt>Provisional profit before other expenses</dt><dd>{show(profit)}</dd>
        <dt>Effective markup on recorded supplier payable</dt>
        <dd>{profit !== null && supplierPayable && supplierPayable > 0 ? (100 * profit / supplierPayable).toFixed(2) + '%' : 'Pending'}</dd>
      </>}
      {accepted?.financial && <>
        <dt>Markup at acceptance</dt><dd>{accepted.financial.enteredMarkupPercent}%</dd>
        <dt>Projected Shareable Profit</dt><dd>{show(accepted.financial.projectedShareableProfit)}</dd>
        {accepted.trip_type !== 'domestic' && <><dt>Projected Company Corpus tax asset</dt><dd>{show(accepted.financial.projectedSupplierTcs)}</dd></>}
      </>}
      {admin && <>
        <dt>Recorded gross collections</dt><dd>{show(collected)}</dd>
      </>}
    </dl>
    {legacyOnly && payable !== null && <div className="mt-4">
      <CustomerCostSummary cost={net !== null && gst !== null && tcs !== null ? {
        travellers, beforeTax: net / 100, gst: gst / 100, payable: payable / 100, estimated: true,
        ...(domestic ? {} : { tcs: tcs / 100 }),
      } : null} received={collected === null ? null : collected / 100}
        outstanding={totals?.customerBalance == null ? null : Math.max(0, totals.customerBalance) / 100} />
      <CommercialAcceptance queryId={id} agreedPaise={payable} />
    </div>}
    <Breakdown className="mt-4">
      {existingSale ? <h3 className="font-semibold">Financial Reconciliation</h3> : <summary>Detailed Financial Breakdown</summary>}
      <dl className="mt-3 grid grid-cols-2 gap-2">
      {admin && <>
        <dt>Recorded supplier payments</dt><dd>{show(paid)}</dd>
        {totals && <>
          <dt>Customer outstanding</dt><dd>{show(totals.customerBalance === null ? null : Math.max(0,totals.customerBalance))}</dd>
          {totals.customerBalance !== null && totals.customerBalance < 0 &&
            <><dt>Customer overpayment</dt><dd>{show(-totals.customerBalance)}</dd></>}
          <dt>Unallocated supplier payments</dt><dd>{show(totals.unallocated)}</dd>
          <dt>Verified supplier outstanding</dt><dd>{show(totals.supplierOutstanding)}</dd>
        </>}
        <dt>Provisional cash using recorded tax provisions</dt><dd>{show(provisional)}</dd>
      </>}
      <dt>Actual distributable cash</dt>
      <dd>{release?.approval_status === 'stale' ? 'Ledger changed · review required' : show(toPaise(release?.actual_distributable))}</dd>
      {release && <><dt>Recorded distributions</dt><dd>{show(toPaise(release.distributed))}</dd></>}
      </dl>
    </Breakdown>
  </section>
}
