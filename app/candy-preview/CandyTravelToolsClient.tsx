'use client'

import { useEffect, useRef, useState, type ChangeEvent } from 'react'
import { useRouter } from 'next/navigation'
import { searchVisaDestinations, type VisaDestination } from '@/lib/visa-guide'
import type { ForexRate } from '@/lib/forex'
import TripEnquiry from '@/components/TripEnquiry'
import s from './CandyTravelTools.module.css'

const number = new Intl.NumberFormat('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })
const dateFormat = new Intl.DateTimeFormat('en-IN', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' })
const formatDate = (value: string) => dateFormat.format(new Date(`${value}T00:00:00Z`))

export function CandyVisa({ showEnquiry = true }: { showEnquiry?: boolean } = {}) {
  const [query, setQuery] = useState('')
  const [selected, setSelected] = useState<VisaDestination | null>(null)
  const [open, setOpen] = useState(false)
  const [active, setActive] = useState(-1)
  const countryInput = useRef<HTMLInputElement>(null)
  const { destinations } = searchVisaDestinations(selected ? '' : query)

  function chooseCountry(country: VisaDestination) {
    setSelected(country)
    setQuery(country.name)
    setOpen(false)
    setActive(-1)
  }

  useEffect(() => {
    if (open && active >= 0) {
      const option = document.getElementById(`candy-country-option-${active}`)
      const list = document.getElementById('candy-country-options')
      if (option && list) {
        const top = option.offsetTop
        const bottom = top + option.offsetHeight
        if (top < list.scrollTop) list.scrollTop = top
        else if (bottom > list.scrollTop + list.clientHeight) list.scrollTop = bottom - list.clientHeight
      }
    }
  }, [open, active])
  const guidance = selected?.guidance
  const topics = guidance ? [
    { key: 'visaTypes' as const, title: 'Visa types & eligibility', items: [...guidance.visaTypes, ...guidance.eligibility] },
    { key: 'documents' as const, title: 'Required documents', items: guidance.documents },
    { key: 'processing' as const, title: 'Processing times', items: guidance.processing },
    { key: 'validity' as const, title: 'Validity, permitted stay & entry types', items: guidance.validity },
    { key: 'steps' as const, title: 'Application steps', items: guidance.steps },
    { key: 'requirements' as const, title: 'Important requirements', items: guidance.requirements },
  ] : []

  return (
    <section id="candy-visa" className={s.visa} aria-labelledby="candy-visa-title">
      <div className={s.folio}><span>VISA CONCIERGE</span><span>KNOW BEFORE YOU GO.</span></div>
      <div className={s.visaTop}>
        <div><h2 id="candy-visa-title">VISA <em>SORTED</em></h2><p>Tourism guidance for Indian ordinary passport holders applying from India.</p></div>
        <div className={s.controls}>
          <label htmlFor="candy-visa-search">Find your destination</label>
          <div className={s.countryPicker} onBlur={e => {
            if (!e.currentTarget.contains(e.relatedTarget as Node | null)) {
              setOpen(false)
              setActive(-1)
            }
          }}>
            <div className={s.countryField}>
              <input ref={countryInput} id="candy-visa-search" type="text" role="combobox"
                autoComplete="off" spellCheck={false} aria-autocomplete="list" aria-expanded={open}
                aria-controls="candy-country-options"
                aria-activedescendant={open && active >= 0 && active < destinations.length ? `candy-country-option-${active}` : undefined}
                placeholder="Choose or type a country" value={query}
                onFocus={() => { setOpen(true); setActive(-1) }}
                onChange={e => { setQuery(e.target.value); setSelected(null); setOpen(true); setActive(-1) }}
                onKeyDown={e => {
                  if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
                    e.preventDefault()
                    setOpen(true)
                    const step = e.key === 'ArrowDown' ? 1 : -1
                    setActive(i => !destinations.length ? -1 : i < 0 ? (step > 0 ? 0 : destinations.length - 1) : (i + step + destinations.length) % destinations.length)
                  } else if (e.key === 'Enter' && open && destinations.length) {
                    e.preventDefault()
                    const country = destinations[active] ?? destinations.find(d => d.name.toLowerCase() === query.trim().toLowerCase()) ?? (destinations.length === 1 ? destinations[0] : undefined)
                    if (country) chooseCountry(country)
                  } else if (e.key === 'Escape') {
                    e.preventDefault()
                    setOpen(false)
                    setActive(-1)
                  } else if (e.key === 'Tab') {
                    setOpen(false)
                    setActive(-1)
                  }
                }} />
              <button type="button" className={s.countryToggle} tabIndex={-1}
                aria-label={open ? 'Close country choices' : 'Show country choices'}
                aria-controls="candy-country-options" aria-expanded={open}
                onMouseDown={e => e.preventDefault()}
                onClick={() => { if (open) { setOpen(false); setActive(-1) } else { countryInput.current?.focus(); setOpen(true); setActive(-1) } }} />
            </div>
            <div id="candy-country-options" role="listbox" aria-label="Destinations" className={s.countryOptions} hidden={!open}>
              {destinations.map((d, i) => <div key={d.id} id={`candy-country-option-${i}`}
                role="option" aria-selected={selected?.id === d.id}
                data-active={active === i} className={s.countryOption}
                onMouseDown={e => e.preventDefault()} onClick={() => chooseCountry(d)}>{d.name}</div>)}
              {!destinations.length && <div className={s.noCountries} role="status">No matching destinations</div>}
            </div>
          </div>
        </div>
      </div>
      {selected && <div className={s.visaResult}>
        <div className={s.resultTop}><h3>{selected.name}</h3><button type="button" onClick={() => { setSelected(null); setQuery(''); setOpen(false); setActive(-1) }}>Clear ×</button></div>
        {guidance ? <>
          <p className={s.note}>Last verified: {formatDate(guidance.verifiedOn)} · Official sources reviewed; not a live feed.</p>
          <p>{guidance.overview}</p>
          {guidance.scope && <p className={s.note}>{guidance.scope}</p>}
          {Object.keys(guidance.gaps ?? {}).length > 0 && <p className={s.warning}>Some details are not yet verified. Check the marked sections below.</p>}
          {topics.map(topic => <details key={topic.key} className={s.accordion}>
            <summary>{topic.title}{guidance.gaps?.[topic.key] && <span>Partially verified</span>}</summary>
            {guidance.gaps?.[topic.key] && <p className={s.warning}>{guidance.gaps[topic.key]}</p>}
            {topic.key === 'steps' ? <ol>{topic.items.map((item, i) => <li key={i}>{item}</li>)}</ol> : <ul>{topic.items.map((item, i) => <li key={i}>{item}</li>)}</ul>}
          </details>)}
          <details className={s.accordion}><summary>FAQs</summary>
            {guidance.gaps?.faqs && <p className={s.warning}>{guidance.gaps.faqs}</p>}
            {guidance.faqs.map(faq => <details key={faq.question} className={s.faq}><summary>{faq.question}</summary><p>{faq.answer}</p></details>)}
          </details>
          <details className={s.accordion}><summary>Official references</summary><ul>{guidance.sources.map(source => <li key={source.url}><a href={source.url} target="_blank" rel="noopener noreferrer">{source.label}</a></li>)}</ul></details>
        </> : <><p className={s.warning}>Guidance not yet verified. Confirm your circumstances with the relevant government authority before applying.</p>{selected.reference && <a href={selected.reference.url} target="_blank" rel="noopener noreferrer">{selected.reference.label}</a>}</>}
        {showEnquiry && <div className={s.enquiry}><TripEnquiry kind="visa" destination={selected.name} /></div>}
      </div>}
      <p className={s.disclaimer}>General tourism guidance, not an eligibility decision. Requirements can change. Confirm with the official authority; visa approval and entry are not guaranteed.</p>
    </section>
  )
}

function groupedAmount(raw: string, indian: boolean) {
  if (!raw) return ''
  const [whole, fraction] = raw.split('.')
  const grouped = indian && whole.length > 3
    ? whole.slice(0, -3).replace(/\B(?=(\d{2})+(?!\d))/g, ',') + ',' + whole.slice(-3)
    : whole.replace(/\B(?=(\d{3})+(?!\d))/g, ',')
  return grouped + (fraction !== undefined ? '.' + fraction : '')
}

export function CandyForex({ rates, loading = false, showEnquiry = true }: { rates: ForexRate[]; loading?: boolean; showEnquiry?: boolean }) {
  const router = useRouter()
  const [code, setCode] = useState('USD')
  const [currencyOpen, setCurrencyOpen] = useState(false)
  const [currencyActive, setCurrencyActive] = useState(-1)
  const currencyTrigger = useRef<HTMLButtonElement>(null)
  const [amount, setAmount] = useState('10000')
  const [reverse, setReverse] = useState(false)
  function updateAmount(event: ChangeEvent<HTMLInputElement>) {
    const input = event.currentTarget
    const raw = input.value.replace(/[,₹\s]/g, '')
    if (!/^\d*(?:\.\d*)?$/.test(raw)) return
    const before = input.value.slice(0, input.selectionStart ?? input.value.length).replace(/[^\d.]/g, '').length
    setAmount(raw)
    const formatted = groupedAmount(raw, !reverse)
    requestAnimationFrame(() => {
      if (document.activeElement !== input) return
      let position = 0, count = 0
      while (position < formatted.length && count < before) {
        if (/[\d.]/.test(formatted[position])) count++
        position++
      }
      input.setSelectionRange(position, position)
    })
  }
  const chosen = rates.find(r => r.code === code) ?? rates[0]
  function chooseCurrency(nextCode: string) {
    setCode(nextCode)
    setCurrencyOpen(false)
    setCurrencyActive(-1)
    currencyTrigger.current?.focus()
  }
  function openCurrency() {
    setCurrencyActive(Math.max(0, rates.findIndex(r => r.code === chosen?.code)))
    setCurrencyOpen(true)
  }
  const rate = chosen?.rate
  const validRate = typeof rate === 'number' && Number.isFinite(rate) && rate > 0
  const n = Number(amount)
  const validAmount = amount.trim() !== '' && Number.isFinite(n) && n >= 0
  const converted = validRate && validAmount ? (reverse ? n * rate : n / rate) : null
  const unavailable = !loading && !rates.some(r => typeof r.rate === 'number' && r.rate > 0)

  useEffect(() => {
    let refreshed = Date.now()
    const refresh = () => {
      if (document.visibilityState === 'visible' && Date.now() - refreshed >= 3600000) {
        refreshed = Date.now()
        router.refresh()
      }
    }
    const timer = window.setInterval(refresh, 3600000)
    document.addEventListener('visibilitychange', refresh)
    return () => { window.clearInterval(timer); document.removeEventListener('visibilitychange', refresh) }
  }, [router])

  return (
    <section id="candy-forex" className={s.forex} aria-labelledby="candy-forex-title" aria-busy={loading} data-enquiry-enabled={showEnquiry}>
      <div className={s.folio}><span>FOREIGN EXCHANGE</span><span>{loading ? 'CONNECTING…' : unavailable ? 'FEED UNAVAILABLE' : 'DAILY REFERENCE RATES'}</span></div>
      <h2 id="candy-forex-title">MONEY <em>MOVES</em></h2>
      <p className={s.forexIntro}>Daily indicative rates and a quick currency converter.</p>
      <div className={s.scoreboard}>
        {rates.map(({code, name, rate, date, previousRate, previousDate}) => {
          const change = rate !== null && previousRate !== null && previousRate > 0 ? (rate - previousRate) / previousRate * 100 : null
          return <button type="button" key={code} aria-pressed={chosen?.code === code} onClick={() => setCode(code)} className={s.quote}>
            <span>{code} <small>/ INR</small></span><b>{rate === null ? '—' : `₹${number.format(rate)}`}</b><small>{name}</small>
            <small>{change === null ? 'No comparison' : `${change > 0 ? '+' : ''}${change.toFixed(2)}%${previousDate ? ` vs ${formatDate(previousDate)}` : ''}`}</small>
            <small>{date && rate !== null ? `As of ${formatDate(date)}` : 'Reference date unavailable'}</small>
          </button>
        })}
      </div>
      <div className={s.converter}>
        <div className={s.converterCopy}><small>THE QUICK CONVERTER</small><h3>CONVERT<br/>AND GO</h3></div>
        <div className={s.converterFields}>
          <label id="candy-currency-label" htmlFor="candy-currency">Currency</label>
          <div className={s.currencyPicker} onBlur={e => {
            if (!e.currentTarget.contains(e.relatedTarget as Node | null)) {
              setCurrencyOpen(false); setCurrencyActive(-1)
            }
          }}>
            <button id="candy-currency" ref={currencyTrigger} type="button" role="combobox"
              className={s.currencyTrigger} aria-expanded={currencyOpen} aria-haspopup="listbox"
              aria-controls="candy-currency-options" aria-labelledby="candy-currency-label candy-currency-value"
              aria-activedescendant={currencyOpen && currencyActive >= 0 && currencyActive < rates.length ? `candy-currency-option-${currencyActive}` : undefined}
              disabled={!rates.length}
              onClick={() => { if (currencyOpen) { setCurrencyOpen(false); setCurrencyActive(-1) } else openCurrency() }}
              onKeyDown={e => {
                if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
                  e.preventDefault()
                  if (!currencyOpen) openCurrency()
                  else setCurrencyActive(i => rates.length ? (i + (e.key === 'ArrowDown' ? 1 : -1) + rates.length) % rates.length : -1)
                } else if (currencyOpen && (e.key === 'Enter' || e.key === ' ')) {
                  e.preventDefault()
                  if (rates[currencyActive]) chooseCurrency(rates[currencyActive].code)
                } else if (e.key === 'Escape') {
                  e.preventDefault(); setCurrencyOpen(false); setCurrencyActive(-1)
                } else if (currencyOpen && (e.key === 'Home' || e.key === 'End')) {
                  e.preventDefault(); setCurrencyActive(e.key === 'Home' ? 0 : rates.length - 1)
                } else if (e.key === 'Tab') {
                  setCurrencyOpen(false); setCurrencyActive(-1)
                }
              }}>
              <span id="candy-currency-value">{chosen ? <><b>{chosen.code}</b><span>{chosen.name}</span></> : 'Currency unavailable'}</span>
              <i aria-hidden="true" />
            </button>
            <div id="candy-currency-options" role="listbox" aria-label="Currencies" className={s.currencyOptions} hidden={!currencyOpen}>
              {rates.map((r,i) => <div key={r.code} id={`candy-currency-option-${i}`} role="option"
                aria-selected={chosen?.code === r.code} data-active={currencyActive === i}
                className={s.currencyOption} onMouseDown={e => e.preventDefault()}
                onClick={() => chooseCurrency(r.code)}><b>{r.code}</b><span>{r.name}</span></div>)}
            </div>
          </div>
          <button className={s.swap} type="button" onClick={() => setReverse(v => !v)}>{reverse ? 'Foreign currency to INR' : 'INR to foreign currency'}</button>
          <label htmlFor="candy-amount">Amount in {reverse ? chosen?.code : 'INR'}</label>
          <input id="candy-amount" type="text" inputMode="decimal" autoComplete="off" value={groupedAmount(amount, !reverse)} onChange={updateAmount} />
          <div className={s.total} role="status"><small>INDICATIVE CONVERSION</small><strong>{converted !== null && Number.isFinite(converted) ? (reverse ? `₹${number.format(converted)}` : `${number.format(converted)} ${chosen?.code}`) : 'Unavailable'}</strong></div>
        </div>
      </div>
      <p className={s.disclaimer}><a href="https://frankfurter.dev/" target="_blank" rel="noopener noreferrer">Frankfurter</a> · Indicative daily rates; actual rates may differ.</p>
    </section>
  )
}
