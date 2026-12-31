'use client'

import { useRef, useState } from 'react'
import { Copy, Download } from 'lucide-react'
import { exportBank } from './exportBank'
import styles from './BusinessAccounts.module.css'

const BANK = [['Bank Name','IndusInd Bank'],['Account Name','MADRASTRAILS'],['Account Number','257891876918'],['IFSC Code','INDB0001877']] as const

export default function OfficialBankCard({ qr, onUpload, busy = false }: {
  qr: string | null
  onUpload?: (file: File) => void
  busy?: boolean
}) {
  const card = useRef<HTMLDivElement>(null)
  const [notice,setNotice] = useState('')
  async function copy() {
    try {
      await navigator.clipboard.writeText(['MadrasTrails','Official bank details','',...BANK.map(([key,value]) => key + ': ' + value)].join('\n'))
      setNotice('Bank details copied.')
    } catch { setNotice('Clipboard unavailable. Select the displayed bank details to copy them.') }
  }
  async function download() {
    if (!card.current) return
    setNotice('')
    try { await exportBank(card.current) }
    catch { setNotice('Image unavailable. Check that the logo and Catamaran have loaded, then retry.') }
  }
  return <div className={styles.bankPanel}>

    <div ref={card} className={styles.bankCard}>
      <header>
        <img src="/images/brand/madrastrails-invoice-logo.png" alt="MadrasTrails"/>

      </header>

      <div className={styles.bankBody}>
        <div className={styles.cardInformation}>
          <div className={styles.cardBankName}>IndusInd Bank</div>
          <div className={styles.cardNumber}>2578 9187 6918</div>
          <div className={styles.cardCredentials}>
            <div>
              <small>ACCOUNT HOLDER</small>
              <strong>MADRASTRAILS</strong>
            </div>
            <div>
              <small>IFSC CODE</small>
              <strong>INDB0001877</strong>
            </div>
          </div>
        </div>
        <div className={styles.cardQrBlock}>
          <div className={styles.qr}>
            <img src="/images/brand/madrastrails-bank-qr.png"
              alt="MadrasTrails official bank QR code"/>
          </div>
          <small>SCAN &amp; PAY</small>
        </div>
      </div>
    </div>

    <div className={styles.actions}>
      <button type="button" onClick={copy}><Copy size={14}/> Copy details</button>
      <button type="button" disabled={busy} onClick={download}><Download size={14}/> Image</button>

    </div>
    {notice && <p role="status">{notice}</p>}
  </div>
}
