'use client'
export default function PrintTaxInvoice() {
  return <button type="button" className="print:hidden" onClick={() => window.print()}>Print / Save as PDF</button>
}
