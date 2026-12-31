import type { billTo } from '@/lib/team/recipient'
export type InvoiceParty = NonNullable<ReturnType<typeof billTo>>
export function InvoiceRecipient({ party }: { party: InvoiceParty }) {
  return (
    <section>
      <small>BILL TO</small>
      <h3>{party.name}</h3>
      <p>{party.address}</p>
      {party.gstin && <p>GSTIN: {party.gstin}</p>}
      {party.pan && <p>PAN: {party.pan}</p>}
      {party.reference && <p>PO / reference: {party.reference}</p>}
    </section>
  )
}
