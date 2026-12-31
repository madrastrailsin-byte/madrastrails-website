import { readCustomerContact } from '@/lib/team/customerContact.server'
import { notFound } from 'next/navigation'
import { createSupabaseSessionClient } from '../../../../lib/supabase/session'
import { readQueryWithTripType } from '@/lib/team/queryTripType'
import { tripTypeReview } from '@/lib/team/tripType'
import NewCustomerQueryForm, { type ExistingQuery } from '../new/NewCustomerQueryForm'

export default async function CustomerDetailsPage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const { id } = await params
  if (process.env.NODE_ENV === 'development' && process.env.CRM_PRICING_REVIEW === '1' && id === tripTypeReview.queryId) {
    return <NewCustomerQueryForm localPricingReview initialQuery={{
      id, customer_name: 'Mr. Sample traveller', phone: '9000000000', email: null,
      destination: 'Sample destination', travel_date: '2027-01-10', number_of_days: 4,
      hotel_category: null, infants: 0, children: 0, adults: 2, seniors: 0, child_ages: [],
      trip_type: 'international',
    }} />
  }
  const supabase = await createSupabaseSessionClient()
  // The RLS query scopes the booking. readCustomerContact independently checks
  // user, active session, membership and ownership before decrypting anything.
  const { data: query } = await readQueryWithTripType<Omit<ExistingQuery, 'phone' | 'email'> & { status: string }>(supabase, id,
    'id, customer_name, destination, travel_date, number_of_days, hotel_category, infants, children, adults, seniors, child_ages, status, payment_booked')

  if (!query) notFound()
  const contact = await readCustomerContact(supabase, id)


  return <>
    <NewCustomerQueryForm initialQuery={{ ...query, ...contact }} tripTypeAvailable={query.trip_type !== undefined} identityEnabled={process.env.MT_IDENTITY_DOCUMENTS_ENABLED === '1'} />
  </>
}
