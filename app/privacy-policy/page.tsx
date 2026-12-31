import { publicMetadata } from '@/lib/publicMetadata'
import type { Metadata } from 'next'
import LegalPage from '@/components/legal/LegalPage'
import { legalPolicies } from '@/lib/legal-policies'

export const metadata: Metadata = publicMetadata(
  '/privacy-policy',
  'Privacy Policy',
  'Learn how MadrasTrails handles personal information when you enquire about or book travel.',
)

export default function PrivacyPolicyPage() {
  return <LegalPage policy={legalPolicies.privacy} />
}
