'use client'

import PaymentRequests from './PaymentRequests'

export default function ApprovalCentre() {
  return (
    <section className="space-y-5">
      <h2 className="text-xl font-semibold">Payment Approvals</h2>
      <p className="text-sm opacity-70">
        Cross-check the bank transaction before approving or rejecting.
      </p>
      <PaymentRequests />
    </section>
  )
}
