// CANDY MANI WEBSITE ASSISTANT V1
// CANDY MANI SINGLE CLICK CHAT V2
// CANDY MANI SPEECH BUBBLE V4
'use client'
import {useEffect,useLayoutEffect,useRef,useState} from 'react'
import type {Dispatch,SetStateAction,FormEvent} from 'react'
import {createPortal} from 'react-dom'
import Link from 'next/link'
import s from './ManiWebsiteChat.module.css'

export type ManiMessage={role:'user'|'assistant';content:string;link?:string;label?:string}
export default function ManiWebsiteChat({messages,setMessages,onClose}:{messages:ManiMessage[];setMessages:Dispatch<SetStateAction<ManiMessage[]>>;onClose:()=>void}){
  const [draft,setDraft]=useState('')
  const [busy,setBusy]=useState(false)
  const [error,setError]=useState('')
  const [reply,setReply]=useState<ManiMessage|null>(null)
  const [replyId,setReplyId]=useState(0)
  const [mode,setMode]=useState<'listen'|'answer'>('listen')
  const input=useRef<HTMLInputElement>(null)
  const bubble=useRef<HTMLElement>(null)
  const pending=useRef<AbortController|null>(null)
  useEffect(()=>{input.current?.focus({preventScroll:true});return()=>{pending.current?.abort()}},[])
  // CANDY MANI COMPACT BUBBLE V4.2
  useLayoutEffect(()=>{
    const el=bubble.current;if(!el)return
    const actor=document.getElementById('candy-mani-isolated')
    const dock=document.querySelector<HTMLElement>('[data-candy-mani=true] button[data-candy-mani-dock-v5]')
    let frame=0
    let previous=''
    const clamp=(v:number,min:number,max:number)=>Math.min(Math.max(min,max),Math.max(min,v))
    function position(){
      if(!el)return
      const active=actor?.dataset.maniPhase==='active'
      const anchor=(active?actor:dock)?.getBoundingClientRect()
      const margin=9,gap=7,w=el.offsetWidth,h=el.offsetHeight
      const r=anchor&&anchor.width>0?anchor:{left:innerWidth-65,right:innerWidth-15,top:innerHeight-75,bottom:innerHeight-20,height:55,width:50}
      // The canvas includes transparent margins. Use the existing interactive
      // silhouette bounds horizontally, never covering the drag/tap target.
      const grab=active?actor?.shadowRoot?.querySelector<HTMLElement>('.mani-grab')?.getBoundingClientRect():undefined
      const left=grab&&grab.width>0?grab.left:r.left
      const right=grab&&grab.width>0?grab.right:r.right
      // CANDY MANI SHOE ALIGNMENT V4.3
      // Align the complete bubble (including its gold shadow) with the
      // lower silhouette guide. Answers continue expanding upward.
      const footLine=active?(grab&&grab.height>0?grab.bottom:r.top+r.height*.82):r.top+r.height*.5+Math.min(17,h/2)
      const bottom=footLine-(active?3:0)
      const y=bottom-Math.min(16,h/2)
      const side=left-gap-w>=margin?'left':right+gap+w<=innerWidth-margin?'right':'above'
      const x=side==='left'?left-gap-w:side==='right'?right+gap:(left+right-w)/2
      const top=side==='above'?r.top-gap-h:bottom-h
      const px=Math.round(clamp(x,margin,innerWidth-w-margin))
      const py=Math.round(clamp(top,margin,innerHeight-h-margin))
      const tail=Math.round(clamp(y-py,10,h-10))
      const sig=`${px}/${py}/${side}/${tail}`
      if(sig===previous)return
      previous=sig
      el.style.left=`${px}px`;el.style.top=`${py}px`
      el.dataset.side=side;el.style.setProperty('--mani-tail-y',`${tail}px`)
    }
    // No recurring 90ms measurement timer: schedule only after actual movement,
    // an answer changes the bubble size, or a viewport resize. Coalesce events.
    function schedule(){if(!frame)frame=requestAnimationFrame(()=>{frame=0;position()})}
    position()
    const sizes=new ResizeObserver(schedule);sizes.observe(el)
    if(actor)sizes.observe(actor)
    if(dock)sizes.observe(dock)
    const changes=new MutationObserver(schedule)
    if(actor)changes.observe(actor,{attributes:true,attributeFilter:['style','data-mani-phase']})
    window.addEventListener('resize',schedule)
    return()=>{sizes.disconnect();changes.disconnect();cancelAnimationFrame(frame);window.removeEventListener('resize',schedule)}
  },[])
  useLayoutEffect(()=>{window.dispatchEvent(new Event('candy-mani:conversation-v3'))},[mode,replyId])
  useEffect(()=>()=>{queueMicrotask(()=>window.dispatchEvent(new Event('candy-mani:conversation-v3')))},[])
  async function send(e:FormEvent<HTMLFormElement>){
    e.preventDefault();const question=draft.trim()
    if(!question||question.length>1500||pending.current)return
    const controller=new AbortController();pending.current=controller
    setBusy(true);setError('');setDraft('');setReply(null);setMode('listen')
    try{
      const {respondCompact}=await import('./ManiWebsiteAnswers')
      const result=respondCompact(question,messages.filter(m=>m.role==='user').map(m=>m.content))
      if(controller.signal.aborted)return
      const answer:ManiMessage={role:'assistant',content:result.text,link:result.link,label:result.label}
      setMessages(previous=>[...previous,{role:'user',content:question},answer].slice(-12) as ManiMessage[])
      setReply(answer);setReplyId(n=>n+1);setMode('answer')
    }catch{if(!controller.signal.aborted){setError('Could not find that answer. Please try again.');setDraft(question)}}
    finally{if(pending.current===controller)pending.current=null;if(!controller.signal.aborted)setBusy(false)}
  }
  return createPortal(<section id="candy-mani-conversation" ref={bubble} className={s.bubble} data-mani-conversation={mode} data-mani-reply={replyId} aria-label="Ask Mani" onKeyDown={e=>{if(e.key==='Escape'){e.preventDefault();e.stopPropagation();onClose()}}}>
    <form className={s.composer} onSubmit={send}>
      <label className={s.srOnly} htmlFor="mani-ai-question">Ask Mani about MadrasTrails travel</label>
      <input id="mani-ai-question" ref={input} type="text" autoComplete="off" value={draft} maxLength={1500} placeholder="Ask me, Boss!" title="Ask about published travel information. Do not enter sensitive details." readOnly={busy} onChange={e=>{setDraft(e.target.value);setReply(null);setMode('listen')}}/>
      <button type="submit" className={s.send} disabled={busy||!draft.trim()} aria-label="Send question" title="Send question">&#10148;</button>
      <button type="button" className={s.close} onClick={onClose} aria-label="Close chat" title="Close chat">&times;</button>
    </form>
    {busy&&<p className={s.status} role="status">Finding your answer...</p>}
    {error&&<p className={s.error} role="alert">{error}</p>}
    {reply&&<div className={s.answer} aria-live="polite"><p>{reply.content}</p>{reply.link&&reply.label&&<Link href={reply.link} onClick={onClose}>{reply.label} <span aria-hidden="true">&#8599;</span></Link>}</div>}
  </section>,document.body)
}
