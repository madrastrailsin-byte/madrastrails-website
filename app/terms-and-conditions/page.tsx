import type { Metadata } from 'next'
import LegalPage from '@/components/legal/LegalPage'
import StructuredData from '@/components/seo/StructuredData'
import { buildAgencyGraph, buildWebPageSchema } from '@/app/schema'
import { legalPolicies } from '@/lib/legal-policies'
import { publicMetadata } from '@/lib/publicMetadata'

const pageTitle = 'Terms & Conditions'
const pageDescription =
  'Review the Terms and Conditions governing MadrasTrails travel enquiries, custom itineraries, supplier bookings, payments, responsibilities and customer agreements.'

export const metadata: Metadata = publicMetadata('/terms-and-conditions', pageTitle, pageDescription)

export default function TermsAndConditionsPage() {
  return (
    <>
      <StructuredData data={buildAgencyGraph()} />
      <StructuredData
        data={buildWebPageSchema({
          path: '/terms-and-conditions',
          name: `${pageTitle} | MadrasTrails`,
          description: pageDescription,
          breadcrumbs: [
            { name: 'Home', path: '/' },
            { name: 'Terms & Conditions', path: '/terms-and-conditions' },
          ],
        })}
      />
      <LegalPage policy={legalPolicies.terms} />
    </>
  )
}
