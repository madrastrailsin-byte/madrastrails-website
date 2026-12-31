import { notFound, redirect } from 'next/navigation'
import { createSupabaseSessionClient } from '@/lib/supabase/session'
import { priceSummary, type AcceptedPrice } from '@/lib/team/acceptedPricing'
import ReturnToDashboard from '@/app/team/ReturnToDashboard'

export default async function PriceHistory({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const db = await createSupabaseSessionClient()
  if (!(await db.auth.getUser()).data.user) redirect('/')
  const { data, error } = await db.rpc('team_customer_price_history', { p_query_id: id }).order('revision', { ascending: false })
  if (error || !data?.length) notFound()
  const currency = new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', minimumFractionDigits: 0, maximumFractionDigits: 0})
  return <main className="mx-auto max-w-4xl space-y-5 p-6">
    <ReturnToDashboard />
    <h1>Accepted booking price history</h1>
    {data.map((row: Pick<AcceptedPrice,'id'|'revision'|'accepted_at'|'price'> & { agreement_reference: string | null }) => {
      const summary = priceSummary(row.price)
      return <section key={row.id} className="rounded border p-4">
        <h2>Revision {row.revision}</h2>
        <p>{new Date(row.accepted_at).toLocaleString('en-IN',{ timeZone:'Asia/Kolkata' })}</p>
        <p>Customer payable {summary ? currency.format(summary.payable / 100) : 'Pending'}</p>
        {row.agreement_reference && <p>Agreement reference {row.agreement_reference}</p>}
      </section>
    })}
  </main>
}
