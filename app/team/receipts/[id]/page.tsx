import { notFound } from 'next/navigation'
import { createSupabaseSessionClient } from '@/lib/supabase/session'
import { privateCustomerDb } from '@/lib/team/privateCustomerDb.server'
import { revealFields } from '@/lib/team/customerBilling.server'
import { validGstin } from '@/lib/team/recipient'
import ReceiptClient from './ReceiptClient'

export default async function ReceiptPage({params}:{params:Promise<{id:string}>}) {
  const { id } = await params
  const db = await createSupabaseSessionClient()
  // Both paths enforce the active session. Only Admin can issue on first view.
  const [view, {service, identity}] = await Promise.all([
    db.rpc('team_receipt_view', {collection_id:id}),
    privateCustomerDb(db),
  ])
  if (view.error || !view.data?.receipt?.receipt_number || !view.data.booking) notFound()
  const {receipt, booking} = view.data
  const {data, error} = await service.rpc('mt_recipient_read', {...identity, p_query:booking})
  if (error || !data) return <p role="alert">Unable to check billing details. Reopen this receipt.</p>
  let billing = null
  if (data.verified === true && data.billing) {
    const fields = revealFields('team_customer_billing_details', booking, data.billing,
      ['recipient_profile','billing_address','gstin'])
    const name = fields?.recipient_profile ? JSON.parse(fields.recipient_profile).name : null
    const gstin = fields?.gstin?.trim().toUpperCase()
    if (gstin && !validGstin(gstin)) return <p role="alert">Check the saved billing GSTIN before printing.</p>
    billing = {
      name: typeof name === 'string' ? name.trim() : null,
      address: fields?.billing_address?.trim() || null,
      gstin: gstin || null,
    }
  }
  return <ReceiptClient issued={receipt} billing={billing}/>
}
