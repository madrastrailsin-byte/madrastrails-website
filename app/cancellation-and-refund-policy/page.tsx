import { publicMetadata } from '@/lib/publicMetadata'
import type { Metadata } from 'next'
import LegalPage from '@/components/legal/LegalPage'
import { legalPolicies } from '@/lib/legal-policies'

export const metadata: Metadata = publicMetadata(
  '/cancellation-and-refund-policy',
  'Cancellation & Refund Policy',
  'Read the MadrasTrails cancellation, amendments and refund policy.',
)

export default function CancellationAndRefundPolicyPage() {
  return <LegalPage policy={legalPolicies.refund} />
}
