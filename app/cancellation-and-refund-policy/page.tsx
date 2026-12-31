import type { Metadata } from 'next'
import LegalPage from '@/components/legal/LegalPage'
import StructuredData from '@/components/seo/StructuredData'
import { buildAgencyGraph, buildWebPageSchema } from '@/app/schema'
import { legalPolicies } from '@/lib/legal-policies'
import { publicMetadata } from '@/lib/publicMetadata'

const pageTitle = 'Cancellation & Refund Policy'
const pageDescription =
  'Read the MadrasTrails cancellation, date amendment, supplier charges and refund policy applicable to domestic and international holiday bookings and travel services.'

export const metadata: Metadata = publicMetadata(
  '/cancellation-and-refund-policy',
  pageTitle,
  pageDescription,
)

export default function CancellationAndRefundPolicyPage() {
  return (
    <>
      <StructuredData data={buildAgencyGraph()} />
      <StructuredData
        data={buildWebPageSchema({
          path: '/cancellation-and-refund-policy',
          name: `${pageTitle} | MadrasTrails`,
          description: pageDescription,
          breadcrumbs: [
            { name: 'Home', path: '/' },
            { name: 'Cancellation & Refund Policy', path: '/cancellation-and-refund-policy' },
          ],
        })}
      />
      <LegalPage policy={legalPolicies.refund} />
    </>
  )
}
