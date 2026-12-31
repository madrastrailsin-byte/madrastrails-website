'use client'

import { useParams, useRouter } from 'next/navigation'
import { createSupabaseBrowserClient } from '@/lib/supabase/browser'
import styles from './QueryWorkspace.module.css'
import { useEffect, useRef, useState, type ReactNode } from 'react'

export type WorkspaceTab = 'customer' | 'quotation' | 'pricing' | 'itinerary'

const tabs: { key: WorkspaceTab; label: string }[] = [
  { key: 'customer', label: 'Customer Details' },
  { key: 'quotation', label: 'Package Options' },
  { key: 'pricing', label: 'Pricing' },
  { key: 'itinerary', label: 'Itinerary & Preview' },
]

type Props = {
  activeTab: WorkspaceTab
  title: string
  context: string
  onNavigate?: (tab: WorkspaceTab) => Promise<void>
  actions?: ReactNode
  quotationId?: string
  localPricingReview?: boolean
  busy?: boolean
}

/** Route navigation stays with each editor so its existing save checks run first. */
export default function QueryWorkspaceHeader({ activeTab, title, context, onNavigate, actions, quotationId, localPricingReview = false, busy = false }: Props) {
  const params = useParams<{ id?: string; quoteId?: string }>()
  const router = useRouter()
  const requestedQuote = quotationId || params.quoteId
  const pricingContext = JSON.stringify([params.id, requestedQuote])
  const [pricedContext, setPricedContext] = useState<string>()
  const hasPrices = pricedContext === pricingContext

  useEffect(() => {
    let active = true
    if (localPricingReview || !params.id) return
    const supabase = createSupabaseBrowserClient()
    void (async () => {
      const { data } = await supabase.from('team_vendor_quotes')
        .select('id,selected,itinerary')
        .eq('query_id', params.id)
        .order('created_at')
      const quote = requestedQuote
        ? data?.find(q => q.id === requestedQuote)
        : data?.find(q => q.selected) ?? data?.[0]
      if (active) setPricedContext(quote?.itinerary?.prices?.savedAt ? pricingContext : undefined)
    })()
    return () => { active = false }
  }, [params.id, requestedQuote, pricingContext, localPricingReview])

  function allowed(tab: WorkspaceTab) {
    if (tab === activeTab) return true
    if (tab === 'customer') return Boolean(params.id)
    if (!onNavigate) return false
    if (activeTab === 'customer' && tab !== 'quotation') return hasPrices
    if (activeTab === 'quotation' && tab === 'itinerary') return hasPrices
    return true
  }

  const navigating = useRef(false)
  const [pending, setPending] = useState(false)
  const [pendingTab, setPendingTab] = useState<WorkspaceTab | null>(null)
  const [error, setError] = useState('')

  async function navigate(tab: WorkspaceTab) {
    if (busy || !allowed(tab) || tab === activeTab || navigating.current) return
    if (!onNavigate) {
      if (tab === 'customer' && params.id)
        router.push(`/team/queries/${encodeURIComponent(params.id)}`)
      return
    }
    navigating.current = true
    setPending(true)
    setPendingTab(tab)
    setError('')
    try {
      await onNavigate(tab)
    } catch {
      setError('Unable to switch tabs. Please check the save status and try again.')
    } finally {
      navigating.current = false
      setPending(false)
      setPendingTab(null)
    }
  }

  return (
    <header className={styles.header}>
      <p className={styles.eyebrow}>MadrasTrails · Internal Workspace</p>
      <div className={styles.heading}>
        <div>
          <h1 className="font-serif text-4xl">{title}</h1>
          <p className="mt-3 text-sm text-[#777771]">{context}</p>
        </div>
        {actions}
      </div>
      <nav aria-label="Customer query workspace" aria-busy={pending || busy} className={styles.tabs}>
        {tabs.filter(tab => !localPricingReview || tab.key === 'pricing' || tab.key === 'itinerary').map(tab => (
          <button key={tab.key} type="button"
            aria-current={tab.key === activeTab ? 'page' : undefined}
            disabled={pending || busy || !allowed(tab.key)}
            data-pending={pendingTab === tab.key ? "true" : undefined}
            onClick={() => { void navigate(tab.key) }}>
            {tab.label}
          </button>
        ))}
      </nav>
      {error && <p role="alert" className="mt-3 text-sm text-[#9b5550]">{error}</p>}
    </header>
  )
}
