'use client'

import { requiresBookingDetails, isProtectedBooking, type StoredBookingStatus } from '@/lib/team/bookingWorkflow'

import dynamic from 'next/dynamic'
const IdentityRecords = dynamic(() => import('./IdentityRecords'), {
  loading: () => <p role="status">Loading records…</p>,
})
import ReturnToDashboard from '@/app/team/ReturnToDashboard'
import { useEffect, useRef, useState, useSyncExternalStore, type FormEvent } from 'react'
import { createSupabaseBrowserClient } from '../../../../lib/supabase/browser'
import QueryWorkspaceHeader, { type WorkspaceTab } from '../[id]/quotes/QueryWorkspaceHeader'
import { useRouter } from 'next/navigation'
import motionStyles from '../[id]/quotes/QueryWorkspace.module.css'
import { parseTripType, tripTypeReview, type TripType } from '@/lib/team/tripType'

import {recipientSchema} from '@/lib/team/recipient'
import { focusBillingField, profileChanged, LocationFields, type LocationData, emptyLocation, loadLocation, saveLocation } from './CustomerLocationFields'

type Category = 'infants' | 'children' | 'adults' | 'seniors'

const categories: { key: Category; label: string; age: string }[] = [
  { key: 'infants', label: 'Infants', age: 'Under 2' },
  { key: 'children', label: 'Children', age: '2–11 years' },
  { key: 'adults', label: 'Adults', age: '12–59 years' },
  { key: 'seniors', label: 'Senior Citizens', age: '60+ years' },
]

const inputClass =
  'mt-1 w-full rounded-lg border border-[#d8d5cd] bg-white px-3 py-2 text-sm text-[#292929] outline-none focus:border-[#bdbbb4]'

export type ExistingQuery = {
  payment_booked?: boolean
  status?: StoredBookingStatus

  id: string
  customer_name: string
  phone: string
  email: string | null
  destination: string
  trip_type?: TripType | null
  travel_date: string
  number_of_days: number | null
  hotel_category: string | number | null
  infants: number
  children: number
  adults: number
  seniors: number
  child_ages: number[] | null
}

const subscribeToReview = () => () => {}
const emptyReview = () => null
function readReviewTripType() {
  try { return parseTripType(sessionStorage.getItem(tripTypeReview.storageKey)) } catch { return null }
}

export default function NewCustomerQueryPreview({
  initialQuery, localPricingReview = false, tripTypeAvailable = true, identityEnabled = false,
}: { initialQuery?: ExistingQuery; localPricingReview?: boolean; tripTypeAvailable?: boolean; identityEnabled?: boolean } = {}) {
  const reviewTrip = useSyncExternalStore(subscribeToReview, localPricingReview ? readReviewTripType : emptyReview, emptyReview)
  const router = useRouter()
  const formRef = useRef<HTMLFormElement>(null)
  const targetTab = useRef<WorkspaceTab>('quotation')
  const [counts, setCounts] = useState({
    infants: initialQuery?.infants ?? 0,
    children: initialQuery?.children ?? 0,
    adults: initialQuery?.adults ?? 2,
    seniors: initialQuery?.seniors ?? 0,
  })
  const [childAges, setChildAges] = useState<number[]>(initialQuery?.child_ages ?? [])
  const [message, setMessage] = useState('')
  const [location, setLocation] = useState<LocationData>(emptyLocation)
  const [locationReady, setLocationReady] = useState(!initialQuery || localPricingReview)
  const [locationError, setLocationError] = useState('')
  const locationOriginal = useRef<LocationData>(emptyLocation)
  const createdId = useRef<string | null>(null)
  const draftId = useRef<string | null>(null)
  const queryId = initialQuery?.id
  const [openedIdentity, setOpenedIdentity] = useState<string>()
  useEffect(() => {
    if (!queryId || localPricingReview) return
    let active = true
    void Promise.resolve().then(() => active ? loadLocation(queryId,true) : null).then(value => {
      if (!active || !value) return
      locationOriginal.current = value
      setLocation(value)
      setLocationReady(true)
    }).catch(() => { if (active) setLocationError('Could not load saved address details. Reload before saving.') })
    return () => { active = false }
  }, [queryId, localPricingReview])
  type QueryDetails = {
    customerName: string
    phone: string
    email: string
    destination: string
    tripType: TripType | null
    travelDate: string
    days: string
    hotelCategory: string
    travellers: typeof counts
    childAges: number[]
  }

  const [travelDate, setTravelDate] = useState(initialQuery?.travel_date ?? '')
  const [days, setDays] = useState(String(initialQuery?.number_of_days ?? ''))
  const returnDate = (() => {
    const n = Number(days)
    if (!travelDate || !Number.isSafeInteger(n) || n < 1 || n > 3650) return ''
    const date = new Date(`${travelDate}T00:00:00Z`)
    if (!Number.isFinite(date.getTime())) return ''
    date.setUTCDate(date.getUTCDate() + n - 1)
    return date.toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric', timeZone: 'UTC' })
  })()
  const [saving, setSaving] = useState(false)
  const saveLock = useRef(false)
  const autoSaving = useRef(false)
  const autoSaveTimer = useRef<ReturnType<typeof setTimeout> | null>(null)
  const [autoSaveStatus, setAutoSaveStatus] = useState('')

  useEffect(() => {
    return () => {
      if (autoSaveTimer.current) clearTimeout(autoSaveTimer.current)
    }
  }, [])

  const latestCustomerState = useRef({ counts, childAges, location })
  useEffect(() => {
    latestCustomerState.current = { counts, childAges, location }
  }, [counts, childAges, location])

  function scheduleAutoSave() {
    if (localPricingReview || !locationReady) return
    if (autoSaveTimer.current) clearTimeout(autoSaveTimer.current)

    autoSaveTimer.current = setTimeout(async () => {
      const form = formRef.current
      if (!form || !form.checkValidity() || saveLock.current) return
      if (autoSaving.current) {
        scheduleAutoSave()
        return
      }
      const current = latestCustomerState.current

      const fields = new FormData(form)
      const value = (key: string) => String(fields.get(key) ?? '').trim()
      const tripType = parseTripType(value('tripType'))

      if (tripTypeAvailable && !tripType) return
      if (!Object.values(current.counts).some(n => n > 0)) return

      draftId.current ??= crypto.randomUUID()
      autoSaving.current = true
      setAutoSaveStatus('Saving customer details…')

      try {
        const response = await fetch('/api/team/customer-save', {
          method: 'POST',
          credentials: 'same-origin',
          cache: 'no-store',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            id: initialQuery?.id ?? createdId.current,
            draftId: draftId.current,
            customer: {
              customer_name: `${value('salutation')} ${value('customerName').replace(/^(?:(?:Mr|Mrs|Ms)\.?\s+)+/i, '')}`.trim(),
              phone: value('phone'),
              email: value('email') || null,
              destination: value('destination'),
              ...(tripTypeAvailable ? { trip_type: tripType } : {}),
              travel_date: value('travelDate'),
              ...current.counts,
              child_ages: current.childAges,
              number_of_days: value('days') ? Number(value('days')) : null,
              hotel_category: value('hotelCategory') || null
            }
          })
        })

        const result = await response.json()
        if (!response.ok || !result?.id) throw new Error('Save failed')
        createdId.current = result.id
        const candidate = current.location

        if (candidate.version !== locationOriginal.current.version) {
          setAutoSaveStatus('Customer saved. Billing version changed. Review before saving.')
          return
        }

                  const mandatoryBilling = Boolean(
            initialQuery &&
            !isProtectedBooking(initialQuery.id) &&
            requiresBookingDetails({
              status: initialQuery.status as StoredBookingStatus ?? 'Draft',
              payment_booked: initialQuery.payment_booked
            })
          )

          if (mandatoryBilling || profileChanged(candidate, locationOriginal.current)) {
          const parsed = recipientSchema.safeParse({
            ...candidate.billing,
            ...candidate.recipient,
            version: candidate.version,
          })

          if (!parsed.success) {
            setAutoSaveStatus('Customer saved. Complete billing details.')
            return
          }

          const saved = await saveLocation(
            result.id, candidate,
            locationOriginal.current, true
          )

          const persisted = saved
            ? {...candidate, ...saved} : candidate

          locationOriginal.current = persisted
          setLocation(previous =>
            previous === current.location
              ? persisted
              : {...previous, version: persisted.version}
          )
        }

        setAutoSaveStatus('Customer and billing details saved')
      } catch {
        setAutoSaveStatus('Autosave unsuccessful. Use Save & Proceed.')
      } finally {
        autoSaving.current = false
      }
    }, 1800)
  }




  function changeCount(key: Category, value: number) {
    const quantity = Math.max(0, Math.min(30, value || 0))
    setCounts(previous => ({ ...previous, [key]: quantity }))

    if (key === 'children') {
      setChildAges(previous =>
        Array.from({ length: quantity }, (_, index) => previous[index] ?? 2)
      )
    }
    setMessage('')
  }

  function validateForm(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!locationReady) { setMessage('Wait for saved location details to load.'); return }
    const customerFields = new FormData(event.currentTarget)
    const billingLocation = profileChanged(location,locationOriginal.current)
      && location.recipient.type === 'individual'
      ? {
          ...location,
          recipient: {
            ...location.recipient,
            name: location.recipient.name ||
              `${customerFields.get('salutation') ?? ''} ${customerFields.get('customerName') ?? ''}`.trim(),
            registration: location.recipient.gstin
              ? location.recipient.registration : 'unregistered',
          },
        }
      : location

        const bookingDetailsRequired = Boolean(
      initialQuery &&
      !localPricingReview &&
      !isProtectedBooking(initialQuery.id) &&
      requiresBookingDetails({
        status: initialQuery.status as StoredBookingStatus ?? 'Draft',
        payment_booked: initialQuery.payment_booked
      })
    )

    if(bookingDetailsRequired || profileChanged(billingLocation,locationOriginal.current)){
      const parsed=recipientSchema.safeParse({...billingLocation.billing,...billingLocation.recipient,version:billingLocation.version})
      if(!parsed.success){
        const error = parsed.error.issues[0]
        const message = 'Billing details: ' + error.message
        setMessage(message)
        focusBillingField(event.currentTarget,String(error.path[0] ?? 'name'),message)
        return
      }
    }
    const total = Object.values(counts).reduce((sum, count) => sum + count, 0)

    if (total === 0) {
      const adults = event.currentTarget.querySelector<HTMLInputElement>('[data-count="adults"]')
      adults?.focus()
      adults?.setCustomValidity('Include at least one traveller.')
      adults?.reportValidity()
      adults?.setCustomValidity('')
      setMessage('Please include at least one traveller.')
      return
    }

    const fields = new FormData(event.currentTarget)
    const value = (key: string) => String(fields.get(key) ?? '').trim()

    const tripType = parseTripType(value('tripType'))
    if (tripTypeAvailable && !tripType) {
      setMessage('Select Domestic or International.')
      return
    }

    const details: QueryDetails = {
      tripType,
      customerName: `${value('salutation')} ${value('customerName').trim().replace(/^(?:(?:Mr|Mrs|Ms)\.?\s+)+/i, '')}`.trim(),
      phone: value('phone'),
      email: value('email'),
      destination: value('destination'),
      travelDate: value('travelDate'),
      days: value('days'),
      hotelCategory: value('hotelCategory'),
      travellers: { ...counts },
      childAges: [...childAges],
    }
    const target = targetTab.current
    targetTab.current = 'quotation'
    void submitQuery(details, target, billingLocation)
  }

  async function submitQuery(review: QueryDetails, target: WorkspaceTab, billingLocation: LocationData) {
    if (autoSaveTimer.current) clearTimeout(autoSaveTimer.current)
    if (autoSaving.current) {
      setMessage('Autosave in progress. Please retry shortly.')
      return
    }
    if (saving || saveLock.current) return
    if (localPricingReview) {
      try {
        if (review.tripType) sessionStorage.setItem(tripTypeReview.storageKey, review.tripType)
        router.push(`/team/queries/${tripTypeReview.queryId}/quotes/${tripTypeReview.quoteId}/pricing`)
      } catch {
        setMessage('Unable to save the local sample in this browser.')
      }
      return
    }

    saveLock.current = true
    setSaving(true)
    setMessage('')
    let navigating = false

    try {
      const supabase = createSupabaseBrowserClient()
      // customer-save authenticates and authorizes the session on the server.

      const payload = {

          customer_name: review.customerName,
          phone: review.phone,
          destination: review.destination,
          ...(tripTypeAvailable ? { trip_type: review.tripType } : {}),
          travel_date: review.travelDate,
          adults: review.travellers.adults,
          children: review.travellers.children,
          infants: review.travellers.infants,
          seniors: review.travellers.seniors,
          child_ages: review.childAges,
          email: review.email || null,
          number_of_days: review.days ? Number(review.days) : null,
          hotel_category: review.hotelCategory || null,
        }

      const existingId = initialQuery?.id ?? createdId.current
      const response = await fetch('/api/team/customer-save', {
        method: 'POST',
        credentials: 'same-origin',
        cache: 'no-store',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          id: existingId ?? null,
          draftId: draftId.current ?? (draftId.current = crypto.randomUUID()),
          customer: payload
        })
      })

      const data = await response.json()

      if (!response.ok || !data?.id) {
        setMessage('Unable to save customer query.')
        return
      }

      createdId.current = data.id
      try {
        const saved=await saveLocation(data.id,billingLocation,locationOriginal.current,true)
        locationOriginal.current = saved ? {...billingLocation,...saved} : billingLocation
        setLocation(locationOriginal.current)
      } catch {
        setMessage('Customer query saved, but location details could not be saved. Retry here without creating a duplicate query.')


        return
      }
      let href = `/team/queries/${data.id}/quotes`
      if (initialQuery && target !== 'quotation') {
        const { data: quotes, error: quoteError } = await supabase
          .from('team_vendor_quotes')
          .select('id,selected,itinerary')
          .eq('query_id', data.id)
          .order('created_at')
        const quote = quotes?.find(q => q.selected) ?? quotes?.[0]
        if (quoteError || !quote?.itinerary?.prices?.savedAt) {
          navigating = false
          setMessage('Complete pricing before accessing this stage.')
          return
        }
        href += `/${quote.id}/${target}`
      }
      setMessage(`Opening ${target === 'quotation' ? 'Package Options' : target === 'pricing' ? 'Pricing' : 'Itinerary & Preview'}…`)
      navigating = true
      router.replace(href)
    } catch {
      navigating = false
      setMessage('Unable to save. Please try again.')
    } finally {
      if (!navigating) { saveLock.current = false; setSaving(false) }
    }
  }

  return (
    <main className={`${motionStyles.customerMotion} crm-query-form min-h-screen bg-[#f5f3ec] px-6 py-5 text-[#292929]`}>
      <div className="mx-auto max-w-7xl">
        {localPricingReview ? <p className="text-sm">Local sample · Changes stay in this browser.</p> : <ReturnToDashboard />}

        <div className="mt-3">
          <p className="text-xs uppercase tracking-[0.25em] text-[#777771]">
            MadrasTrails · Private Workspace
          </p>
          <h1 className="mt-1 font-serif text-3xl">{initialQuery ? 'Edit Customer Query' : 'New Customer Query'}</h1>
          <p className="mt-1 text-xs text-[#777771]">
            Capture the essential details before preparing a personalised journey.
          </p>
        </div>



        {initialQuery && !localPricingReview && <div className="mt-3">
          <QueryWorkspaceHeader activeTab="customer"
            title="Customer Details"
            context={initialQuery.destination}
            busy={saving}
            onNavigate={async tab => {
              targetTab.current = tab
              formRef.current?.requestSubmit()
              targetTab.current = 'quotation'
            }} />
        </div>}
        <form ref={formRef} onSubmit={validateForm} onChange={scheduleAutoSave} aria-busy={saving} className="[&_:user-invalid]:outline-2 [&_:user-invalid]:outline-red-700 mt-4 grid grid-cols-1 lg:grid-cols-2 gap-4 items-start">
          <section className="rounded-xl border border-[#d8d5cd] bg-white p-4">
            <p className="text-xs uppercase tracking-widest text-[#777771]">01 · Holiday</p>
            <h2 className="font-serif text-2xl">Holiday Details</h2>
            <div className="mt-3 grid grid-cols-2 gap-x-3 gap-y-2">
              <label className="text-sm">
                Destination <span className="text-red-700" aria-hidden="true">*</span>
                <input name="destination" pattern=".*\S.*" maxLength={250} defaultValue={initialQuery?.destination ?? ""} required className={inputClass} placeholder="e.g. Singapore & Malaysia" />
              </label>
              {tripTypeAvailable && <label className="text-sm">
                Trip Type <span className="text-red-700" aria-hidden="true">*</span>
                <select key={reviewTrip ?? 'initial'} name="tripType" required className={inputClass}
                  defaultValue={reviewTrip ?? parseTripType(initialQuery?.trip_type) ?? ''}>
                  <option value="" disabled>Select trip type</option>
                  <option value="domestic">Domestic</option>
                  <option value="international">International</option>
                </select>
              </label>}

              <label className="text-sm">
                Travel Date <span className="text-red-700" aria-hidden="true">*</span>
                <input name="travelDate" value={travelDate} onChange={event => setTravelDate(event.target.value)} type="date" required className={inputClass} />
              </label>

              <label className="text-sm">
                Number of Days
                <input name="days" value={days} onChange={event => setDays(event.target.value)} type="number" min="1" max="3650" className={inputClass} placeholder="Optional" />
              </label>

              <label className="text-sm">
                Preferred Hotel Category
                <select name="hotelCategory" className={inputClass} defaultValue={String(initialQuery?.hotel_category ?? "")}>
                  <option value="">Not specified</option>
                  <option value="3">3 Star</option>
                  <option value="4">4 Star</option>
                  <option value="5">5 Star</option>
                </select>
              </label>
              <label className="text-sm">Estimated return date<input className={inputClass} readOnly value={returnDate} placeholder="Calculated from travel date and days" /></label>
              <LocationFields section="travel" value={location} onChange={setLocation} disabled={!locationReady || saving} />
            </div>
            <div className="mt-4 flex items-center justify-between border-t border-[#d8d5cd] pt-3"><h3 className="font-medium">Travellers <span className="text-red-700">*</span></h3><span className="text-sm text-[#526566]">{Object.values(counts).reduce((a,b)=>a+b,0)} pax</span></div>
            <div className="mt-3 grid grid-cols-2 sm:grid-cols-4 gap-2">
              {categories.map(category => (
                <label key={category.key} className="rounded-lg border border-[#d8d5cd] p-2">
                  <span className="block text-sm font-medium">{category.label}</span>
                  <span className="mt-1 block text-xs text-[#777771]">{category.age}</span>
                  <input
                    type="text"
                    inputMode="numeric"
                    pattern="[0-9]*"
                    data-count={category.key}
                    value={counts[category.key]}
                    onFocus={event => event.currentTarget.select()}
                    onClick={event => event.currentTarget.select()}
                    onChange={event => changeCount(category.key, Number(event.target.value))}
                    className={inputClass}
                  />
                </label>
              ))}
            </div>

            {counts.children > 0 && (
              <div className="mt-3">
                <h3 className="font-medium">Children&apos;s Ages</h3>
                <div className="mt-2 grid grid-cols-3 gap-2 max-h-28 overflow-y-auto">
                  {childAges.map((age, index) => (
                    <label key={index} className="text-sm">
                      Child {index + 1}
                      <select
                        value={age}
                        className={inputClass}
                        onChange={event => {
                          const updated = [...childAges]
                          updated[index] = Number(event.target.value)
                          setChildAges(updated)
                        }}
                      >
                        {Array.from({ length: 10 }, (_, i) => i + 2).map(value => (
                          <option key={value} value={value}>
                            {value} years
                          </option>
                        ))}
                      </select>
                    </label>
                  ))}
                </div>
              </div>
            )}
          </section>
          <section className="rounded-xl border border-[#d8d5cd] bg-white p-4">
            <p className="text-xs uppercase tracking-widest text-[#777771]">02 · Customer</p>
            <h2 className="font-serif text-2xl">Customer &amp; Traveller Details</h2>
            <div className="mt-3 grid grid-cols-2 gap-x-3 gap-y-2">
              <label className="text-sm">
                Lead Passenger Name <span className="text-red-700" aria-hidden="true">*</span>
                <span className="flex gap-2">
                <select name="salutation" required
                  className={`${inputClass} !w-24 shrink-0`}
                  defaultValue={['Mr.', 'Mrs.', 'Ms.'].find(title => title.toLowerCase() === ((initialQuery?.customer_name.trim().match(/^(Mr|Mrs|Ms)\.?\s+/i)?.[1] || '').toLowerCase() + '.')) || ''}>
                  <option value="">Title</option>
                  <option value="Mr.">Mr.</option>
                  <option value="Mrs.">Mrs.</option>
                  <option value="Ms.">Ms.</option>
                </select>
                <input name="customerName" pattern=".*\S.*" maxLength={195} defaultValue={(initialQuery?.customer_name ?? '').trim().replace(/^(?:(?:Mr|Mrs|Ms)\.?\s+)+/i, '')} required className={inputClass} placeholder="Full name" /></span>
              </label>

              <label className="text-sm">
                Phone Number <span className="text-red-700" aria-hidden="true">*</span>
                <input name="phone" pattern=".*\S.*" maxLength={80} defaultValue={initialQuery?.phone ?? ""} type="tel" required className={inputClass} placeholder="Contact number" />
              </label>

              <label className="text-sm">
                Email Address
                <input name="email" maxLength={254} defaultValue={initialQuery?.email ?? ""} type="email" className={inputClass} placeholder="Optional" />
              </label>

              {locationError && <p role="alert" className="col-span-2 text-sm text-red-700">{locationError}</p>}
            </div>
            <details key={queryId} className="mt-3" onToggle={e => { if (e.currentTarget.open) setOpenedIdentity(queryId) }}><summary className="cursor-pointer text-sm font-medium">Private identity records</summary>
            {identityEnabled && initialQuery && !localPricingReview ? (openedIdentity === initialQuery.id && <IdentityRecords key={initialQuery.id} query={initialQuery.id} disabled={saving}/>) : <>
            <div className="mt-4 border-t border-[#d8d5cd] pt-3">
              <h3 className="font-medium">Identity &amp; tax documents</h3>
              <p className="text-xs text-[#777771]">Layout preview only · secure storage integration pending. Do not enter or upload real documents yet.</p>
              <fieldset disabled className="mt-2 grid gap-2 opacity-70">
                {['Passport number','Masked Aadhaar (last 4 digits)','PAN number'].map(label => <div key={label} className="grid grid-cols-[minmax(0,1fr)_auto] items-end gap-2"><label className="text-sm">{label}<input className={inputClass} placeholder="Optional" /></label><button type="button" className="rounded-full border border-[#d8d5cd] px-3 py-2 text-xs">Upload</button></div>)}
                <div className="grid grid-cols-2 gap-3"><label className="text-sm">Passport expiry<input type="date" className={inputClass} /></label><label className="text-sm">Registered business name<input className={inputClass} placeholder="If applicable" /></label></div>
                <div className="flex items-center justify-between"><span className="text-sm">TCS declaration</span><button type="button" className="rounded-full border border-[#d8d5cd] px-3 py-2 text-xs">Upload</button></div>
              </fieldset>
              <p className="mt-2 text-xs text-[#777771]">PDF · JPG · JPEG · PNG</p>
            </div>
            <details className="mt-3 rounded-lg border border-[#d8d5cd] p-3"><summary className="cursor-pointer text-sm font-medium">Additional traveller profiles</summary><p className="mt-2 text-xs text-[#777771]">Optional individual profiles · secure data setup pending.</p><fieldset disabled className="mt-2 grid grid-cols-2 gap-2 opacity-70"><label className="text-sm">Full name<input className={inputClass}/></label><label className="text-sm">Date of birth<input type="date" className={inputClass}/></label><label className="text-sm">Passport number<input className={inputClass}/></label><label className="text-sm">Passport expiry<input type="date" className={inputClass}/></label><button type="button" className="rounded-full border border-[#d8d5cd] px-3 py-2 text-xs">Upload passport</button><button type="button" className="rounded-full border border-[#d8d5cd] px-3 py-2 text-xs">+ Add traveller</button></fieldset></details>
            </>}
            </details>
          </section>
          <details className="lg:col-span-2 rounded-xl border border-[#d8d5cd] bg-white p-4">
            <summary className="cursor-pointer font-serif text-xl">Billing &amp; Invoice Details</summary>
            <p className="text-xs text-[#777771]">Saved with the customer details.</p>
            {location.profileUnavailable&&<p role="alert" className="text-xs text-red-700">Finance profile unavailable. Billing is read only until secure storage is available.</p>}
            <LocationFields section="billing" admin={!location.profileUnavailable} value={location} onChange={setLocation} disabled={!locationReady||saving||!!location.profileUnavailable}/>
          </details>

          <div className="lg:col-span-2 flex items-center justify-between">
            <p role="status" aria-live="polite" className="text-sm text-[#777771]">{message || autoSaveStatus}</p>
            <button
              type="submit" disabled={saving || !locationReady}
              className="rounded-full bg-[#e8e6df] px-6 py-2.5 text-sm font-medium text-[#292929] border border-[#cbc8c0]"
            >
              {saving ? (message.startsWith('Opening ') ? 'Saved · Opening…' : 'Saving…') : 'Save & Proceed →'}
            </button>
          </div>
        </form>
      </div>
    </main>
  )
}
