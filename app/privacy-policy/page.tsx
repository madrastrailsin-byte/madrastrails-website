import type { Metadata } from 'next'
import LegalPage from '@/components/legal/LegalPage'
import StructuredData from '@/components/seo/StructuredData'
import { buildAgencyGraph, buildWebPageSchema } from '@/app/schema'
import { legalPolicies } from '@/lib/legal-policies'
import { publicMetadata } from '@/lib/publicMetadata'

const pageTitle = 'Privacy Policy'
const pageDescription =
  'Read how MadrasTrails collects, protects and uses personal information when you enquire about, plan or book domestic and international travel services.'

export const metadata: Metadata = publicMetadata('/privacy-policy', pageTitle, pageDescription)

export default function PrivacyPolicyPage() {
  return (
    <>
      <StructuredData data={buildAgencyGraph()} />
      <StructuredData
        data={buildWebPageSchema({
          path: '/privacy-policy',
          name: `${pageTitle} | MadrasTrails`,
          description: pageDescription,
          breadcrumbs: [
            { name: 'Home', path: '/' },
            { name: 'Privacy Policy', path: '/privacy-policy' },
          ],
        })}
      />
      <LegalPage policy={legalPolicies.privacy} />
    </>
  )
}
