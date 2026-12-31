import { publicMetadata } from '@/lib/publicMetadata'
import type { Metadata } from 'next'
import LegalPage from '@/components/legal/LegalPage'
import { legalPolicies } from '@/lib/legal-policies'

export const metadata: Metadata = publicMetadata(
  '/terms-and-conditions',
  'Terms & Conditions',
  'Understand the terms that apply to MadrasTrails travel enquiries, bookings and services.',
)

export default function TermsAndConditionsPage() {
  return <LegalPage policy={legalPolicies.terms} />
}
