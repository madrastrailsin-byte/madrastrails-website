'use client'

import { useEffect, useRef, useState } from 'react'
import { isCandyPath } from '@/lib/candyRoutes'
import { usePathname } from 'next/navigation'
import dynamic from 'next/dynamic'
import styles from './ManiTravelCompanion.module.css'
// CANDY MANI WEBSITE ASSISTANT V1
import type { ManiMessage } from '../app/candy-preview/ManiWebsiteChat'

const ManiWebsiteChat = dynamic(() => import('../app/candy-preview/ManiWebsiteChat'), { ssr: false })

const whatsappHref = 'https://wa.me/917891876918'
const telephoneHref = 'tel:+917891876918'

export default function ManiTravelCompanion() {
  const pathname = usePathname()
  const [maniHistory,setManiHistory]=useState<ManiMessage[]>([])
  return <CompanionControls key={pathname} pathname={pathname} maniHistory={maniHistory} setManiHistory={setManiHistory} />
}

function CompanionControls({pathname, maniHistory, setManiHistory}: {
  pathname: string
  maniHistory: ManiMessage[]
  setManiHistory: React.Dispatch<React.SetStateAction<ManiMessage[]>>
}) {
  const isCandy = isCandyPath(pathname)
  const [open, setOpen] = useState(false)
  // CANDY MANI DUAL FLOATING CONTROLS V4.5
  const [phoneOpen,setPhoneOpen]=useState(false)
  const phoneTrigger=useRef<HTMLButtonElement>(null)

  // CANDY MANI EXPLICIT DOCK V5
  const [candyRoaming,setCandyRoaming]=useState(false)
  const candyDockPage=pathname==='/' || pathname==='/candy-preview'
  useEffect(()=>{
    if(!candyDockPage)return
    const docked=()=>{setCandyRoaming(false);setOpen(false)}
    // CANDY MANI SINGLE CLICK CHAT V2
    const showChat=()=>{if(candyDockPage&&document.getElementById('candy-mani-isolated')?.dataset.maniPhase==='active'){setPhoneOpen(false);setOpen(true)}}
    window.addEventListener('candy-mani:open-chat-v2',showChat)
    window.addEventListener('candy-mani:docked-v5',docked)
    return()=>{window.removeEventListener('candy-mani:open-chat-v2',showChat);window.removeEventListener('candy-mani:docked-v5',docked);delete document.documentElement.dataset.candyManiRequested}
  },[candyDockPage])
  function candyFaceClick(){
    if(candyDockPage&&!candyRoaming&&new URLSearchParams(window.location.search).get('mani')!=='0'){
      setPhoneOpen(false);setOpen(false);setCandyRoaming(true)
      document.documentElement.dataset.candyManiRequested='true'
      window.dispatchEvent(new Event('candy-mani:launch-v5'))
    }else if(candyDockPage&&candyRoaming){
      setOpen(false);setPhoneOpen(false)
      window.dispatchEvent(new Event('candy-mani:return-v45'))
    }else if(!candyDockPage)setOpen(v=>!v)
  }

  const [scrolling, setScrolling] = useState(false)
  const shell = useRef<HTMLElement>(null)
  const trigger = useRef<HTMLButtonElement>(null)
  const hidden = !pathname || pathname.startsWith('/team') || pathname.startsWith('/itinerary/') || pathname.startsWith('/api/')

  useEffect(() => {
    if (hidden) return
    let timer: ReturnType<typeof setTimeout> | undefined
    let moving = false
    const onScroll = (event: Event) => {
      if (isCandy && (document.getElementById('candy-mani-conversation') || (event.target instanceof Node && shell.current?.contains(event.target)))) return
      const focused = document.activeElement
      if (focused && shell.current?.contains(focused) && focused.matches(':focus-visible')) return
      if (focused instanceof HTMLElement && shell.current?.contains(focused)) focused.blur()
      if (!moving) {
        moving = true
        setScrolling(true)
      }
      setOpen(false)
      clearTimeout(timer)
      timer = setTimeout(() => { moving = false; setScrolling(false) }, 500)
    }
    const closeConversation=()=>setOpen(false)
    if(isCandy)window.addEventListener('candy-mani:close-chat-v3',closeConversation)
    const outside = (e: PointerEvent) => {
      if(isCandy&&e.composedPath().some(node=>node instanceof HTMLElement&&(node.id==='candy-mani-isolated'||node.hasAttribute('data-mani-conversation'))))return
      if (e.target instanceof Node && !shell.current?.contains(e.target)){setOpen(false);setPhoneOpen(false)}
    }
    // Capture nested horizontal scroll containers as well as normal page scroll.
    window.addEventListener('scroll', onScroll, {capture: true, passive: true})
    window.addEventListener('wheel', onScroll, {passive: true})
    window.addEventListener('touchmove', onScroll, {passive: true})
    document.addEventListener('pointerdown', outside)
    return () => {
      window.removeEventListener('scroll', onScroll, true)
      window.removeEventListener('wheel', onScroll)
      window.removeEventListener('touchmove', onScroll)
      document.removeEventListener('pointerdown', outside)
      window.removeEventListener('candy-mani:close-chat-v3',closeConversation)
      clearTimeout(timer)
    }
  }, [pathname, hidden, isCandy])

  if (hidden) return null
  return (
    <aside ref={shell} className={styles.shell} data-candy-mani={isCandy} data-candy-dock-page={candyDockPage} data-candy-roaming={candyDockPage&&candyRoaming} data-candy-phone-open={candyDockPage&&phoneOpen} data-scrolling={scrolling} aria-label="MadrasTrails travel assistance"
      onKeyDown={e => { if (e.key === 'Escape') { if(phoneOpen){setPhoneOpen(false);phoneTrigger.current?.focus({preventScroll:true})}else{setOpen(false);trigger.current?.focus({preventScroll:true})} } }}>
      {/* CANDY MANI SPEECH BUBBLE V4 */}
      {open && isCandy && <ManiWebsiteChat messages={maniHistory} setMessages={setManiHistory} onClose={()=>{setOpen(false);trigger.current?.focus({preventScroll:true})}}/>}
      {open && !isCandy && <div id="mani-contact-options" className={styles.panel}>
        <a href={whatsappHref} target={whatsappHref.startsWith('https://') ? '_blank' : undefined} rel={whatsappHref.startsWith('https://') ? 'noopener noreferrer' : undefined}>
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20.5 11.7a8.5 8.5 0 0 1-12.6 7.4L3 20.5l1.4-4.7A8.5 8.5 0 1 1 20.5 11.7Z" fill="none" stroke="currentColor" strokeWidth="1.7"/><path d="M8.5 7.5c.6-.3 1 .1 1.3.8l.7 1.5c.2.4-.4.9-.8 1.2.6 1.3 1.9 2.4 3.2 2.9.4-.4.8-1 1.2-.9l1.9.8c.5.3.2 1.4-.4 1.8-1.8 1.1-4.8-.9-6.3-2.5-1.6-1.8-2.3-4.5-.8-5.6Z" fill="currentColor"/></svg>
          Drop me a message
        </a>
        <a href={telephoneHref}>
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="m6 3 4 4-2.5 3a14 14 0 0 0 6.5 6.5l3-2.5 4 4-1.3 2.1c-.8 1.2-2.6 1.2-3.9.7A22 22 0 0 1 3.2 8.2C2.7 6.9 2.7 5.1 3.9 4.3L6 3Z" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round"/></svg>
          Let&apos;s talk travel
        </a>
      </div>}
      <button ref={trigger} type="button" data-candy-mani-dock-v5={candyDockPage} className={styles.trigger} aria-label={candyDockPage?(candyRoaming?'Return Mani to his home':'Meet Mani, your travel buddy'):(open?'Close travel assistance':isCandy?'Chat with Mani':'Open travel assistance')} aria-expanded={candyDockPage?candyRoaming:open} aria-controls={candyDockPage?(candyRoaming?'candy-mani-isolated':undefined):open?(isCandy?'candy-mani-conversation':'mani-contact-options'):undefined} title={candyDockPage?(candyRoaming?'Return Mani':'Meet Mani!'):undefined} onClick={candyFaceClick}>
        <span className={styles.portrait}><img src={isCandy ? '/images/candy/mani-face.png' : '/images/mani/mani.webp'} alt="" draggable={false}/></span>
        <span className={styles.indicator} aria-hidden="true">{open ? '−' : '+'}</span>
      </button>

      {candyDockPage && <div className={styles.candyPhoneWrap}>
        {phoneOpen && <div id="candy-human-contact" className={styles.candyPhoneMenu} aria-label="Talk to the MadrasTrails team">
          <a href={whatsappHref} target="_blank" rel="noopener noreferrer" onClick={()=>setPhoneOpen(false)}>
            <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20.5 11.7a8.5 8.5 0 0 1-12.6 7.4L3 20.5l1.4-4.7A8.5 8.5 0 1 1 20.5 11.7Z" fill="none" stroke="currentColor" strokeWidth="1.7"/><path d="M8.5 7.5c.6-.3 1 .1 1.3.8l.7 1.5c.2.4-.4.9-.8 1.2.6 1.3 1.9 2.4 3.2 2.9.4-.4.8-1 1.2-.9l1.9.8c.5.3.2 1.4-.4 1.8-1.8 1.1-4.8-.9-6.3-2.5-1.6-1.8-2.3-4.5-.8-5.6Z" fill="currentColor"/></svg>
            <span>LET&apos;S CHAT!</span><span className={styles.candyPhoneArrow} aria-hidden="true">&#8594;</span>
          </a>
          <a href={telephoneHref} onClick={()=>setPhoneOpen(false)}>
            <svg viewBox="0 0 24 24" aria-hidden="true"><path d="m6 3 4 4-2.5 3a14 14 0 0 0 6.5 6.5l3-2.5 4 4-1.3 2.1c-.8 1.2-2.6 1.2-3.9.7A22 22 0 0 1 3.2 8.2C2.7 6.9 2.7 5.1 3.9 4.3L6 3Z" fill="currentColor"/></svg>
            <span>LET&apos;S TALK!</span><span className={styles.candyPhoneArrow} aria-hidden="true">&#8594;</span>
          </a>
        </div>}
        <button ref={phoneTrigger} type="button" className={styles.candyPhoneTrigger} aria-label={phoneOpen?'Close contact options':'Contact the MadrasTrails team'} aria-expanded={phoneOpen} aria-controls={phoneOpen?'candy-human-contact':undefined} title="Call or WhatsApp us" onClick={()=>{setOpen(false);setPhoneOpen(v=>!v)}}>
          <span className={styles.candyPhoneBell} aria-hidden="true"><img src="/images/candy/mani-rotary-phone.webp" alt="" draggable={false} width={192} height={170}/></span>
          <svg className={styles.candyPhoneRays} viewBox="0 0 66 54" aria-hidden="true"><path d="M12 5 L8 1 M8 13 L2 10 M54 5 L58 1 M58 13 L64 10" fill="none" stroke="currentColor" strokeWidth="2.7" strokeLinecap="round"/></svg>
        </button>
      </div>}
    </aside>
  )
}
