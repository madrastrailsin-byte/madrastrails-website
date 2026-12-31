'use client'
import { useEffectEvent, useEffect, useState, useRef, useId } from 'react'
import { customerBillingRequest } from '@/lib/team/customerBillingClient'

const regions: Record<string, string[]> = {
  'Andaman and Nicobar Islands': ['Sri Vijaya Puram'],
  'Andhra Pradesh': ['Visakhapatnam','Vijayawada','Tirupati','Guntur','Rajahmundry','Nellore','Kurnool','Anantapur'],
  'Arunachal Pradesh': ['Itanagar','Naharlagun','Pasighat'],
  'Assam': ['Guwahati','Dibrugarh','Silchar','Jorhat','Tezpur'],
  'Bihar': ['Patna','Gaya','Bhagalpur','Muzaffarpur','Darbhanga'],
  'Chandigarh': ['Chandigarh'],
  'Chhattisgarh': ['Raipur','Bilaspur','Durg','Bhilai','Jagdalpur'],
  'Dadra and Nagar Haveli and Daman and Diu': ['Silvassa','Daman','Diu'],
  'Delhi': ['New Delhi','Delhi'],
  'Goa': ['Panaji','Margao','Vasco da Gama','Mapusa'],
  'Gujarat': ['Ahmedabad','Surat','Vadodara','Rajkot','Bhuj','Jamnagar','Gandhinagar'],
  'Haryana': ['Gurugram','Faridabad','Ambala','Hisar','Karnal','Panipat'],
  'Himachal Pradesh': ['Shimla','Dharamshala','Kullu','Manali','Mandi','Solan'],
  'Jammu and Kashmir': ['Jammu','Srinagar','Anantnag','Udhampur'],
  'Jharkhand': ['Ranchi','Jamshedpur','Dhanbad','Deoghar','Bokaro'],
  'Karnataka': ['Bengaluru','Mysuru','Mangaluru','Hubballi','Belagavi','Shivamogga','Udupi','Kalaburagi'],
  'Kerala': ['Kochi','Thiruvananthapuram','Kozhikode','Kannur','Thrissur','Kottayam','Alappuzha','Palakkad','Kollam','Malappuram'],
  'Ladakh': ['Leh','Kargil'],
  'Lakshadweep': ['Kavaratti','Agatti'],
  'Madhya Pradesh': ['Bhopal','Indore','Jabalpur','Gwalior','Ujjain','Sagar'],
  'Maharashtra': ['Mumbai','Pune','Nagpur','Nashik','Chhatrapati Sambhajinagar','Kolhapur','Thane','Navi Mumbai','Shirdi'],
  'Manipur': ['Imphal','Churachandpur'],
  'Meghalaya': ['Shillong','Tura'],
  'Mizoram': ['Aizawl','Lunglei'],
  'Nagaland': ['Dimapur','Kohima'],
  'Odisha': ['Bhubaneswar','Cuttack','Puri','Rourkela','Sambalpur','Berhampur'],
  'Puducherry': ['Puducherry','Karaikal','Mahe','Yanam'],
  'Punjab': ['Amritsar','Ludhiana','Jalandhar','Patiala','Bathinda','Mohali'],
  'Rajasthan': ['Jaipur','Udaipur','Jodhpur','Jaisalmer','Bikaner','Ajmer','Kota'],
  'Sikkim': ['Gangtok','Namchi','Pakyong'],
  'Tamil Nadu': ['Chennai','Coimbatore','Madurai','Tiruchirappalli','Salem','Tiruppur','Erode','Tirunelveli','Thoothukudi','Vellore','Thanjavur','Dindigul','Nagercoil','Hosur','Kanchipuram','Chengalpattu','Tiruvallur','Cuddalore','Karur','Sivakasi','Virudhunagar','Ooty','Kumbakonam'],
  'Telangana': ['Hyderabad','Warangal','Nizamabad','Karimnagar','Khammam'],
  'Tripura': ['Agartala','Udaipur'],
  'Uttar Pradesh': ['Lucknow','Varanasi','Agra','Kanpur','Prayagraj','Noida','Ghaziabad','Gorakhpur','Bareilly','Ayodhya','Meerut'],
  'Uttarakhand': ['Dehradun','Haridwar','Rishikesh','Haldwani','Pantnagar','Nainital'],
  'West Bengal': ['Kolkata','Siliguri','Durgapur','Asansol','Darjeeling','Howrah'],
}
import {stateCodes,stateCode, type Profile, type Recipient, type Address as Billing} from '@/lib/team/recipient'
import {emptyProfile,loadProfile,saveProfile} from '@/lib/team/billingProfile'
const control = 'mt-1 w-full min-w-0 rounded-lg border border-[#d8d5cd] bg-white px-3 py-2 text-sm text-[#292929] outline-none focus:border-[#bdbbb4]'

type Travel = { state:string; city:string; requirements:string }
export type LocationData = Profile & {travel:Travel; managed?:boolean; profileUnavailable?:boolean}
export const emptyLocation: LocationData = { ...emptyProfile,travel:{state:'',city:'',requirements:''} }
const joinAddress = (b:Billing) => [b.line1.trim(),b.line2.trim(),b.city.trim(),b.state,b.pin,b.country].filter(Boolean).join(', ')
export async function loadLocation(id:string,admin=false):Promise<LocationData> {
  const [result, savedProfile] = await Promise.all([
    customerBillingRequest(id, 'read'),
    admin ? loadProfile(id).catch(()=>null) : null
  ])
  const b = { data: result.billing }, t = { data: result.travel }
  const billing:Billing = {line1:b.data?.address_line_1 ?? b.data?.billing_address ?? '',line2:b.data?.address_line_2 ?? '',city:b.data?.city ?? '',state:b.data?.state ?? '',pin:b.data?.postal_code ?? '',country:b.data?.country ?? 'India'}
  // An invoice editor may have updated the legacy address independently.
  // Preserve that text instead of silently restoring stale structured fields.
  if(b.data?.billing_address && b.data.address_line_1 && joinAddress(billing)!==b.data.billing_address) {
    Object.assign(billing,{line1:b.data.billing_address,city:'',state:'',pin:''})
  }
  // A read of the legacy address must not depend on rollout of the review RPC.
  // On failure permit travel-only edits, never save a blank profile over a protected one.
  const profile=admin && savedProfile !== emptyProfile ? savedProfile : {...emptyProfile,billing}
  return {...(profile??{...emptyProfile,billing}),profileUnavailable:!profile,managed:result.managed,travel:{state:t.data?.departure_state ?? '',city:t.data?.departure_city ?? '',requirements:t.data?.special_requirements ?? ''}}
}
export async function saveLocation(id:string,value:LocationData,original:LocationData,admin=false) {
  if(JSON.stringify(value.travel)!==JSON.stringify(original.travel)) {
    const t=value.travel
    await customerBillingRequest(id, 'travel', {departure_state:t.state||null,departure_city:t.city.trim()||null,special_requirements:t.requirements.trim()||null})
  }
  if(original.profileUnavailable && profileChanged(value,original))throw Error('Billing unavailable')
  if(admin && profileChanged(value,original)){
    return saveProfile(id,value)
  }
  if(JSON.stringify(value.billing)!==JSON.stringify(original.billing)) {
    const b=value.billing
    const payload={billing_address:joinAddress(b),address_line_1:b.line1.trim(),address_line_2:b.line2.trim()||null,city:b.city.trim(),state:b.state,postal_code:b.pin,country:b.country,place_of_supply:`${b.state} (${stateCodes[b.state] ?? ''})`}
    await customerBillingRequest(id, 'address', payload)
  }
}

export function profileChanged(value:LocationData,original:LocationData){
  return JSON.stringify(value.recipient)!==JSON.stringify(original.recipient) ||
    JSON.stringify(value.billing)!==JSON.stringify(original.billing)
}

function LocationDropdown({value,onChange,options,placeholder,editable=false}:{
  value:string;
  onChange:(s:string)=>void;
  options:string[];
  placeholder:string;
  editable?:boolean;
}) {
  const [open,setOpen]=useState(false)
  const [search,setSearch]=useState('')
  const root=useRef<HTMLDivElement>(null)
  const listId=useId()
  const filtered=options.filter(item =>
    item.toLowerCase().includes(search.toLowerCase())
  )

  useEffect(()=>{
    function close(event:PointerEvent){
      if(!root.current?.contains(event.target as Node)) setOpen(false)
    }
    document.addEventListener('pointerdown',close)
    return ()=>document.removeEventListener('pointerdown',close)
  },[])

  return <div ref={root} className="relative min-w-0"
    onBlur={e=>{
      if(!e.currentTarget.contains(e.relatedTarget as Node)) setOpen(false)
    }}
    onKeyDown={e=>{
      if(e.key==='Escape') setOpen(false)
    }}>
    <input
      className={control + " pr-9"}
      role="combobox"
      aria-expanded={open}
      aria-controls={listId}
      autoComplete="off"
      placeholder={placeholder}
      value={open ? search : value}
      onFocus={()=>{setSearch('');setOpen(true)}}
      onChange={e=>{
        setSearch(e.target.value)
        setOpen(true)
        if(editable) onChange(e.target.value)
      }}
      onKeyDown={e=>{
        if(e.key==='Enter' && open){
          e.preventDefault()
          if(filtered.length===1) onChange(filtered[0])
          setOpen(false)
        }
        if(e.key==='ArrowDown' && open){
          e.preventDefault()
          root.current?.querySelector<HTMLButtonElement>(
            '[data-location-option]'
          )?.focus()
        }
      }}
    />
    <button type="button"
      aria-label="Toggle location options"
      className="absolute right-3 top-3 text-xs text-[#777771]"
      onClick={()=>{setSearch('');setOpen(!open)}}>
      {open ? '^' : 'v'}
    </button>
    {open && <div id={listId} role="listbox"
      className="absolute z-50 mt-1 max-h-48 w-full overflow-y-auto rounded-xl border border-[#d8d5cd] bg-[#faf9f6] p-1 shadow-lg">
      {filtered.map(item=><button
        key={item} type="button" role="option"
        data-location-option
        aria-selected={item===value}
        className="block w-full rounded-md px-3 py-2 text-left text-sm font-normal text-[#292929] hover:bg-[#e8e6df] focus:bg-[#e8e6df] focus:outline-none"
        onMouseDown={e=>e.preventDefault()}
          onClick={e=>{e.preventDefault();onChange(item);setOpen(false)}}
      >{item}</button>)}
      {!filtered.length && <p className="px-3 py-2 text-xs text-[#777771]">
        {editable ? 'Use typed city name' : 'No matching location'}
      </p>}
    </div>}
  </div>
}

function StateSelect({value,onChange}:{
  value:string;onChange:(s:string)=>void
}) {
  return <LocationDropdown value={value}
    onChange={onChange}
    options={Array.from(new Set([
      ...Object.keys(regions),...(value?[value]:[])
    ])).sort()}
    placeholder="Select state" />
}

function CityInput({state,value,onChange,extra=[]}:{
  id:string;state:string;value:string;
  onChange:(s:string)=>void;extra?:string[]
}) {
  return <LocationDropdown value={value}
    onChange={onChange}
    options={Array.from(new Set([
      ...(regions[state]??[]),...extra
    ])).sort()}
    placeholder="Select or type city" editable />
}

export function focusBillingField(form: HTMLFormElement, key: string, message: string) {
  const field = form.querySelector<HTMLElement>(`[data-billing="${key}"]`)
  const details = field?.closest('details')
  if (details) details.open = true
  const input = field?.querySelector<HTMLInputElement | HTMLSelectElement>('input,select')
  if (!input) return
  input.setAttribute('aria-invalid','true')
  input.style.outline = '2px solid #b91c1c'
  input.setCustomValidity(message)
  input.focus()
  input.reportValidity()
  input.setCustomValidity('')
  const clear = () => {
    input.removeAttribute('aria-invalid')
    input.style.removeProperty('outline')
    input.removeEventListener('input', clear)
    input.removeEventListener('blur', clear)
  }
  input.addEventListener('input',clear)
  input.addEventListener('blur',clear)
}

const star = <span aria-hidden="true" className="text-red-700"> *</span>

export function LocationFields({section,value,onChange,disabled,admin=false}:{admin?:boolean;section:'travel'|'billing';value:LocationData;onChange:(value:LocationData | ((previous:LocationData)=>LocationData))=>void;disabled:boolean}) {
  const {billing:b,travel:t,recipient:r}=value
  const change=(patch:Partial<Recipient>)=>onChange(old=>({...old,verified:false,recipient:{...old.recipient,...patch}}))
  function field(key:keyof Recipient,label:string,maxLength:number){
    return <label data-billing={key} className="text-sm">{label}{(key==="name"||key==="district"||(key==="gstin"&&r.registration==="registered"))&&star}<input className={control} autoComplete="off" maxLength={maxLength} value={r[key]} onChange={e=>change({[key]:key==='pan'||key==='gstin'?e.target.value.toUpperCase():e.target.value})}/></label>
  }
  const [lookup,setLookup]=useState('')
  const [districts,setDistricts]=useState<string[]>([])
  const [cities,setCities]=useState<string[]>([])
  const [pinRequested,setPinRequested]=useState('')
  const updateB=(patch:Partial<Billing>)=>onChange(previous=>({...previous,verified:false,billing:{...previous.billing,...patch},
    recipient: previous.recipient.type==='individual' && !previous.recipient.gstin
      ? {...previous.recipient,registration:'unregistered',
         place:patch.state !== undefined
           ? (stateCode(patch.state) ? `${patch.state} (${stateCode(patch.state)})` : '')
           : previous.recipient.place}
      : previous.recipient}))
  const updateT=(patch:Partial<Travel>)=>onChange(previous=>({...previous,travel:{...previous.travel,...patch}}))
  // Trigger only after a user edits the PIN; never send saved customer addresses automatically.
  const applyLocation = useEffectEvent(onChange)
  useEffect(()=>{
    if(section!=='billing'||disabled||pinRequested!==b.pin||!(/^[1-9]\d{5}$/).test(pinRequested)) return
    let active=true
    const controller=new AbortController()
    const timer=setTimeout(()=>{
      setLookup('Finding postal district...')
      void fetch(`/api/team/postal-lookup?pin=${pinRequested}`,{signal:controller.signal}).then(async response=>{
        if(!response.ok) throw new Error('Lookup unavailable')
        const data:{state:string;districts:string[];cities:string[]}=await response.json()
        if(!active) return
        setDistricts(data.districts)
        setCities(data.cities ?? [])
        // Apply only to empty fields; do not overwrite a manually chosen city/state.
        applyLocation(previous=>previous.billing.pin!==pinRequested?previous:({...previous,billing:{...previous.billing,state:previous.billing.state||data.state,country:'India',city:previous.billing.city||((data.cities??[]).length===1?data.cities[0]:'')},
recipient:{...previous.recipient,
district:previous.recipient.district||(data.districts.length===1?data.districts[0]:''),
...(previous.recipient.type==='individual'&&!previous.recipient.gstin
?{registration:'unregistered',place:previous.recipient.place|| (stateCode(previous.billing.state||data.state)?`${previous.billing.state||data.state} (${stateCode(previous.billing.state||data.state)})`:'')}:{})}}))
        setLookup('Postal suggestions available; verify city and state.')
      }).catch(()=>{if(active) setLookup('PIN lookup unavailable. Select or enter the location.')})
    },350)
    return ()=>{active=false;clearTimeout(timer);controller.abort()}
  // Only a new PIN lookup should trigger a request. Other fields are kept editable.
  },[section,disabled,pinRequested,b.pin])
  if(section==='travel') return <fieldset disabled={disabled} className="col-span-2 grid grid-cols-2 gap-x-3 gap-y-2 min-w-0">
    <label className="text-sm">Departure state<StateSelect value={t.state} onChange={state=>updateT({state,city:''})}/></label>
    <label className="text-sm">Departure city<CityInput id="departure-cities" state={t.state} value={t.city} onChange={city=>updateT({city})}/></label>
    <button type="button" disabled={!b.city||!b.state||disabled} className="col-span-2 text-left text-xs text-[#526566] underline disabled:opacity-40" onClick={()=>updateT({state:b.state,city:b.city})}>Use billing city</button>
    <label className="col-span-2 text-sm">Special requirements<textarea className={control} rows={2} maxLength={2000} value={t.requirements} onChange={e=>updateT({requirements:e.target.value})} placeholder="Optional"/></label>
  </fieldset>
  return <fieldset disabled={disabled} className="col-span-2 grid grid-cols-2 lg:grid-cols-4 gap-x-3 gap-y-2 min-w-0 border-t border-[#d8d5cd] pt-3 mt-1">
    {admin && <>
      <label className="text-sm">Billing recipient<select className={control} value={r.type} onChange={e=>change({type:e.target.value,name:'',registration:e.target.value==='individual'?'unregistered':'unknown',pan:'',gstin:'',reference:'',contact:'',email:''})}><option value="individual">Individual</option><option value="company">Company / Business</option></select></label>
      {field('name',r.type==='company'?'Registered business name':'Invoice recipient name',200)}
      {field('pan',r.type==='company'?'Business PAN':'PAN number',10)}
      {(r.type==='company'||r.registration==='registered'||!!r.gstin) && <><label data-billing="registration" className="text-sm">GST registration{star}<select className={control} value={r.registration} onChange={e=>change({registration:e.target.value})}><option value="unknown">Not confirmed</option><option value="registered">Registered</option><option value="unregistered">Unregistered</option></select></label>
      {(r.registration==='registered'||r.gstin)&&field('gstin','GSTIN',15)}

      <label data-billing="place" className="text-sm">
        Place of Supply / State Code{star}
        <select className={control} value={r.place}
          onChange={e=>change({place:e.target.value})}>
          <option value="">Select place of supply</option>
          {Object.entries(stateCodes).sort(([a],[b])=>a.localeCompare(b)).map(([state,code])=>
            <option key={code} value={`${state} (${code})`}>{state} ({code})</option>
          )}
        </select>
      </label></>}
    </>}
    <label data-billing="line1" className="col-span-2 text-sm">{r.type==='company'?'Registered billing address':'Billing address'}{star}<input className={control} value={b.line1} maxLength={1000} onChange={e=>updateB({line1:e.target.value})} placeholder="Door number, building, street"/></label>
    <label data-billing="pin" className="text-sm">PIN code{star}<input className={control} value={b.pin} maxLength={6} inputMode="numeric" onChange={e=>{const pin=e.target.value.replace(/[^0-9]/g,'').slice(0,6);setDistricts([]);setCities([]);setLookup('');setPinRequested(pin);updateB({pin,city:'',state:''})}} placeholder="6-digit PIN"/></label>
    <label data-billing="city" className="text-sm">City{star}<LocationDropdown value={b.city} onChange={city=>updateB({city})} options={Array.from(new Set([...cities,...districts.filter(d=>(regions[b.state]??[]).includes(d)),...(regions[b.state]??[]),...(b.city?[b.city]:[])]))} placeholder="Select city" editable/></label>
    {admin&&<label data-billing="district" className="text-sm">District{star}
<LocationDropdown value={r.district}
onChange={district=>change({district})}
options={Array.from(new Set([...districts,...(r.district?[r.district]:[])]))}
placeholder="Select district" editable/>
</label>}
    <label data-billing="state" className="text-sm">State {star}{stateCode(b.state)&&'· '+stateCode(b.state)}<StateSelect value={b.state} onChange={state=>updateB({state,city:''})}/></label>
    <label className="text-sm">Country<input className={control} value={b.country} readOnly/></label>
    {admin&&<>
      {field('contact','Billing contact',160)}
      {field('email','Billing email',254)}
      {field('reference','PO / reference (optional)',160)}
    </>}
    {lookup && <p role="status" className="col-span-2 text-xs text-[#777771]">{lookup}</p>}
    <p className="col-span-2 text-xs text-[#777771]">Billing is optional at enquiry. Complete the marked fields when entering billing details.</p>
  </fieldset>
}
