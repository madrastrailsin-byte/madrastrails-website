import { notFound } from 'next/navigation'
import { createSupabaseSessionClient } from '@/lib/supabase/session'
import PrintTaxInvoice from './PrintTaxInvoice'
import styles from '../../CustomerInvoice.module.css'
import { Lato } from 'next/font/google'
const invoiceLato = Lato({ subsets: ['latin'], weight: ['400', '700'], display: 'swap' })

type Line = { description: string; sac: string; taxable: string; rate: string; cgst: string; sgst: string; igst: string }
type Snapshot = {
  issuer: string; issuerAddress: string; gstin: string; customer: string; recipientAddress: string;
  recipientGstin?: string; recipientPan?: string; placeOfSupply: string; reverseCharge: string; bookingReference: string;
  authorizedBy: string; taxableTotal: number; gstTotal: number; tcs: number; lines: Line[]
}

const money = new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', minimumFractionDigits: 0, maximumFractionDigits: 2})
export default async function TaxInvoicePage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  if (!/^[\da-f-]{36}$/i.test(id)) notFound()
  const db = await createSupabaseSessionClient()
  const { data, error } = await db.from('team_client_tax_invoices').select('invoice_number, invoice_date, snapshot')
    .eq('id', id).eq('kind', 'customer').maybeSingle()
  if (error || !data?.snapshot) notFound()
  const s = data.snapshot as Snapshot
  return <main className={styles.paper} style={{fontFamily:invoiceLato.style.fontFamily}}>
    <PrintTaxInvoice />
    <header className={styles.paperHeader}><img src="/images/brand/madrastrails-invoice-logo.png" alt="MadrasTrails"/><h1>Tax Invoice</h1></header>
    <p>{data.invoice_number} · Issued {data.invoice_date} · Booking {s.bookingReference}</p>
    <div className={styles.parties}><section><h2>Supplier</h2><p>{s.issuer}</p><p className="whitespace-pre-line">{s.issuerAddress}</p><p>GSTIN {s.gstin}</p></section>
    <section><h2>Recipient</h2><p>{s.customer}</p><p className="whitespace-pre-line">{s.recipientAddress}</p>
      {s.recipientGstin && <p>GSTIN {s.recipientGstin}</p>}
      {s.recipientPan && <p>PAN {s.recipientPan}</p>}
      <p>Place of supply {s.placeOfSupply}</p><p>Reverse charge {s.reverseCharge}</p>
    </section></div>
    <table className="w-full border-collapse border text-right">
      <thead><tr>{['Service','SAC','Taxable value','GST rate','CGST','SGST / UTGST','IGST'].map(label =>
        <th key={label} className="border p-2">{label}</th>)}</tr></thead>
      <tbody>{s.lines.map((line, index) => <tr key={index}>
        {[line.description, line.sac, money.format(Number(line.taxable)), line.rate + '%',
          money.format(Number(line.cgst)), money.format(Number(line.sgst)), money.format(Number(line.igst))]
          .map((value, column) => <td key={column} className="border p-2">{value}</td>)}
      </tr>)}</tbody>
    </table>
    <div className={styles.totals}><p>Taxable total {money.format(s.taxableTotal)}</p><p>GST {money.format(s.gstTotal)}</p>
    <p className="font-semibold">Invoice total {money.format((Math.round(s.taxableTotal * 100) + Math.round(s.gstTotal * 100)) / 100)}</p>
    {s.tcs > 0 && <p>Recorded TCS, outside GST invoice total {money.format(s.tcs)}</p>}
    </div><footer>Authorized signatory: {s.authorizedBy}</footer>
  </main>
}
