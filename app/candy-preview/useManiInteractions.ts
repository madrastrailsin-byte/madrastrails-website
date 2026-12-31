'use client'
// CONTINUOUS_COMPANION_V12
import {useEffect,useState} from 'react'
const D: Record<string,number> = {"Running": 633, "Walking": 1033, "Agree_Gesture": 13000, "Axe_Breathe_and_Look_Around": 11267, "Bar_Hang_Idle": 4667, "Confused_Scratch": 11500, "Idle": 4000, "Jump_Over_Obstacle_2": 867, "Jumping_Down": 3267, "Listening_Gesture": 9333, "Sit_to_Stand_Transition_M": 6167, "Sitting_Answering_Questions": 9667, "Step_Forward_and_Push": 4700, "Talk_with_Hands_Open": 3967, "Talk_with_Left_Hand_Raised": 4633, "Talk_with_Right_Hand_Open": 3733, "Thoughtful_Walk": 4700, "Walk_to_Sit": 8333, "Wave_One_Hand": 4100, "climbing_down_wall": 2000, "climbing_up_wall": 2000, "Mani_Carry_Protest": 3600}
type Point={x:number;y:number}
type Motion={clip:string;replay:number;once:boolean;heading:number}
const CARDS='#services a[href],#places a[href*="country="],#holidays a[href],#chasing-seasons a[href*="quarter="],#essentials a[href]'
export function useManiInteractions(target:ShadowRoot){
  const [motion,setMotion]=useState<Motion>({clip:'Idle',replay:0,once:false,heading:0})
  const [playing,setPlaying]=useState(false)
  useEffect(()=>{
    const element=document.getElementById('candy-mani-isolated')
    if(!element || element.shadowRoot!==target)return
    const host=element
    const found=target.querySelector<HTMLButtonElement>('.mani-grab')
    if(!found)return
    const handle:HTMLButtonElement=found
    const reduced=matchMedia('(prefers-reduced-motion: reduce)')
    let timer:ReturnType<typeof setTimeout>|undefined
    let scrollTimer:ReturnType<typeof setTimeout>|undefined
    let monitor:number|undefined
    let raf=0, epoch=0, cycle=0, climbCount=0
    let disposed=false,scrolling=false,suspended=false
    let phase:'hidden'|'entering'|'active'|'docking'='hidden'
    let introPending=false
    let drag:{id:number;pointer:Point;origin:Point;moved:boolean}|null=null
    let lastCard:Element|null=null
    // CANDY MANI COMPACT BUBBLE V4.2: avoid identical DOM style writes.
    const style=(k:string,v:string)=>{if(host.style.getPropertyValue(k)!==v||host.style.getPropertyPriority(k)!=='important')host.style.setProperty(k,v,'important')}
    const current=():Point=>{const r=host.getBoundingClientRect();return{x:r.left,y:r.top}}
    const clamp=(p:Point):Point=>({x:Math.max(0,Math.min(p.x,Math.max(0,innerWidth-host.offsetWidth))),y:Math.max(0,Math.min(p.y,Math.max(0,innerHeight-host.offsetHeight)))})
    let home=clamp(current())
    function place(p:Point){const q=clamp(p);style('left',`${q.x}px`);style('top',`${q.y}px`);style('right','auto');style('bottom','auto')}
    function blocked(){const f=document.activeElement;return document.hidden||!!document.querySelector('#mani-contact-options,#candy-megamenu,dialog[open],[role="dialog"][aria-modal="true"]')||(f instanceof HTMLElement&&f.matches('input,textarea,select,[contenteditable="true"]'))}
    function cancelWork(){epoch++;clearTimeout(timer);cancelAnimationFrame(raf)}
    function ready(){return phase==='active'&&!disposed&&!suspended&&!drag&&!scrolling&&!reduced.matches&&!blocked()}
    function play(clip:string,once=false,heading=0){
      host.dataset.maniClip=clip
      setMotion(m=>({clip,once,heading,replay:m.replay+1}))
      setPlaying(!suspended&&!reduced.matches)
    }
    function later(ms:number,next:()=>void){
      clearTimeout(timer);const token=epoch
      timer=setTimeout(()=>{if(token!==epoch)return;if(ready())next();else if(!disposed&&!drag)sync()},ms)
    }
    // Duration-controlled independent scheduler. No dependence on the renderer's
    // 'finished' event, no long paused Idle, no repeat of the same two-step walk.
    function act(clip:string,repeats:number,next=activity,once=false,heading=0){
      cancelWork();play(clip,once,heading)
      later(Math.max(1000,(D[clip]||4000)*repeats+80),next)
    }
    function patrol(clip:string,seconds:number,next=activity){
      cancelWork();const token=epoch
      const speed=clip==='Running'?115:clip==='Thoughtful_Walk'?38:60
      const reach=Math.min(290,Math.max(75,innerWidth*.24))
      let left=clamp({x:home.x-reach,y:home.y}).x
      let right=clamp({x:home.x+reach,y:home.y}).x
      if(right-left<50){act('Axe_Breathe_and_Look_Around',1,next);return}
      const p=current();left=Math.min(left,p.x);right=Math.max(right,p.x);let dir=p.x>(left+right)/2?-1:1
      // Use a full walking loop continuously; turning changes heading only.
      play(clip,false,dir*Math.PI*.43)
      const start=performance.now();let last=start
      function frame(now:number){
        if(token!==epoch)return;if(!ready()){if(!disposed&&!drag)sync();return}
        const dt=Math.min(.08,(now-last)/1000);last=now
        p.x+=dir*speed*dt
        if(p.x<=left||p.x>=right){p.x=Math.max(left,Math.min(right,p.x));dir*=-1;setMotion(m=>({...m,heading:dir*Math.PI*.43}))}
        place(p)
        if(now-start<seconds*1000)raf=requestAnimationFrame(frame)
        else next()
      }
      raf=requestAnimationFrame(frame)
    }
    function nearbyCard(){
      const p=current(),w=host.offsetWidth,h=host.offsetHeight
      const candidates:{el:Element;dist:number;side:number;x:number;y:number}[]=[]
      for(const el of document.querySelectorAll(CARDS)){
        if(el===lastCard)continue
        const r=el.getBoundingClientRect()
        if(r.width<70||r.height<50||r.top<20||r.bottom>innerHeight-20)continue
        if(r.bottom<p.y+h*.2||r.top>p.y+h*.9)continue
        for(const side of [-1,1]){
          const x=side<0?r.left-w*.82:r.right-w*.18
          const q=clamp({x,y:p.y});const dist=Math.abs(q.x-p.x)
          if(Math.abs(q.x-x)>8||dist<25||dist>Math.min(300,innerWidth*.35))continue
          candidates.push({el,dist,side,x:q.x,y:q.y})
        }
      }
      candidates.sort((a,b)=>a.dist-b.dist);return candidates[0]
    }
    function present(){
      const card=nearbyCard()
      if(!card){act('Talk_with_Hands_Open',2);return}
      lastCard=card.el;cancelWork();const token=epoch
      const from=current(),dx=card.x-from.x,span=Math.max(800,Math.abs(dx)/60*1000)
      const start=performance.now();play('Walking',false,Math.sign(dx)*Math.PI*.43)
      function frame(now:number){
        if(token!==epoch)return;if(!ready()){if(!disposed&&!drag)sync();return}
        const t=Math.min(1,(now-start)/span);place({x:from.x+dx*t,y:from.y})
        if(t<1)raf=requestAnimationFrame(frame)
        else act(card.side<0?'Talk_with_Left_Hand_Raised':'Talk_with_Right_Hand_Open',2)
      }
      raf=requestAnimationFrame(frame)
    }
    function sit(){act('Walk_to_Sit',1,()=>act('Sitting_Answering_Questions',2,()=>act('Sit_to_Stand_Transition_M',1,activity,true)),true)}
    // Card-side actions are optional, never block the activity sequence.
    function cardAction(kind:'push'|'climb'|'jump'){
      const card=nearbyCard()
      if(!card){act(kind==='push'?'Talk_with_Right_Hand_Open':kind==='jump'?'Agree_Gesture':'Confused_Scratch',1);return}
      lastCard=card.el;cancelWork();const token=epoch
      const from=current(),dx=card.x-from.x,span=Math.max(800,Math.abs(dx)/60*1000)
      const start=performance.now();play('Walking',false,Math.sign(dx)*Math.PI*.43)
      function frame(now:number){
        if(token!==epoch)return;if(!ready()){if(!disposed&&!drag)sync();return}
        const t=Math.min(1,(now-start)/span);place({x:from.x+dx*t,y:from.y})
        if(t<1){raf=requestAnimationFrame(frame);return}
        const heading=-card.side*Math.PI*.43
        if(kind==='push'){act('Step_Forward_and_Push',2,activity,false,heading);return}
        const r=card.el.getBoundingClientRect(), p=current()
        if(kind==='jump'){
          // Hop along the edge, not across the card's text or controls.
          const sign=card.side, to=clamp({x:p.x+sign*70,y:p.y})
          if(Math.abs(to.x-p.x)<35){act('Talk_with_Hands_Open',2);return}
          cancelWork();const id=epoch,started=performance.now(),ms=D['Jump_Over_Obstacle_2']*3
          play('Jump_Over_Obstacle_2',false,sign*Math.PI*.43)
          function hop(now:number){
            if(id!==epoch)return;if(!ready()){if(!disposed&&!drag)sync();return}
            const t=Math.min(1,(now-started)/ms);place({x:p.x+(to.x-p.x)*t,y:p.y})
            if(t<1)raf=requestAnimationFrame(hop);else activity()
          }
          raf=requestAnimationFrame(hop);return
        }
        const rise=Math.min(65,Math.max(0,p.y-8),r.height*.32)
        if(rise<28){act('Talk_with_Left_Hand_Raised',2);return}
        function climb(up:boolean,next:()=>void){
          cancelWork();const id=epoch,initial=current(),started=performance.now()
          const clip=up?'climbing_up_wall':'climbing_down_wall'
          const ms=D[clip]*2;play(clip,false,heading)
          function tick(now:number){
            if(id!==epoch)return;if(!ready()){if(!disposed&&!drag)sync();return}
            const t=Math.min(1,(now-started)/ms);place({x:initial.x,y:initial.y+(up?-rise:rise)*t})
            if(t<1)raf=requestAnimationFrame(tick);else next()
          }
          raf=requestAnimationFrame(tick)
        }
        climb(true,()=>act('Bar_Hang_Idle',2,()=>{
          if(climbCount++%2===0){climb(false,activity);return}
          cancelWork();const id=epoch,initial=current(),started=performance.now(),ms=D['Jumping_Down']
          play('Jumping_Down',true,heading)
          function descend(now:number){
            if(id!==epoch)return;if(!ready()){if(!disposed&&!drag)sync();return}
            const t=Math.min(1,(now-started)/ms);place({x:initial.x,y:initial.y+rise*t})
            if(t<1)raf=requestAnimationFrame(descend);else activity()
          }
          raf=requestAnimationFrame(descend)
        },false,heading))
      }
      raf=requestAnimationFrame(frame)
    }
    function activity(){
      if(!ready())return
      // Each activity occupies multiple seconds/cycles. All progress is explicit.
      switch(cycle++%16){
        case 0:patrol('Walking',16);break
        case 1:act('Axe_Breathe_and_Look_Around',1);break
        case 2:patrol('Thoughtful_Walk',14);break
        case 3:act('Confused_Scratch',1);break
        case 4:present();break
        case 5:sit();break
        case 6:patrol('Running',9);break
        case 7:act('Listening_Gesture',1);break
        case 8:act('Talk_with_Hands_Open',3);break
        case 9:patrol('Walking',16);break
        case 10:act('Agree_Gesture',1);break
        case 11:act('Talk_with_Left_Hand_Raised',2,()=>act('Talk_with_Right_Hand_Open',2));break
        case 12:cardAction('push');break
        case 13:cardAction('climb');break
        case 14:cardAction('jump');break
        case 15:act('Axe_Breathe_and_Look_Around',1,()=>act('Confused_Scratch',1));break
      }
    }

    // CANDY MANI EXPLICIT DOCK V5
    const dockButton=()=>document.querySelector<HTMLElement>('[data-candy-mani-dock-v5="true"]')
    function markDrop(on:boolean){const dock=dockButton();if(dock){if(on)dock.dataset.maniDropReady='true';else delete dock.dataset.maniDropReady}}
    // CANDY MANI DOCK POLISH V5.1
    function hitDock(e:PointerEvent){
      const dock=dockButton(),r=dock?.getBoundingClientRect()
      if(!r||r.width<1||r.height<1)return false
      // Forgive near misses: accept pointer proximity OR overlap of the
      // character's interactive body, not its entire transparent canvas.
      const pad=e.pointerType==='touch'?38:30
      const dx=Math.max(r.left-e.clientX,0,e.clientX-r.right)
      const dy=Math.max(r.top-e.clientY,0,e.clientY-r.bottom)
      if(Math.hypot(dx,dy)<=pad)return true
      const b=handle.getBoundingClientRect(),p=12
      const overlapX=Math.min(b.right,r.right+p)-Math.max(b.left,r.left-p)
      const overlapY=Math.min(b.bottom,r.bottom+p)-Math.max(b.top,r.top-p)
      return overlapX>=12&&overlapY>=12
    }
    function phaseTo(value:'hidden'|'entering'|'active'|'docking'){
      phase=value;monitorPhase();host.setAttribute('data-mani-phase',value)
      handle.disabled=value!=='active'
      handle.style.pointerEvents=value==='active'?'auto':'none'
    }
    function finishDock(){
      cancelWork();phaseTo('hidden');play('Idle',false);setPlaying(false);markDrop(false)
      style('visibility','hidden');style('opacity','0');style('transform','none')
      host.setAttribute('aria-hidden','true');delete document.documentElement.dataset.candyManiRequested
      window.dispatchEvent(new Event('candy-mani:docked-v5'))
    }
    function enterIdle(){
      style('transform','none');style('opacity','1');place(home)
      phaseTo('active');host.removeAttribute('aria-hidden');suspended=false
      if(reduced.matches){play('Idle',false);setPlaying(false);return}
      // Keep the genuine confused reaction, then one full neutral Idle clip before patrol.
      introPending=true;act('Confused_Scratch',1,()=>act('Idle',1,()=>{introPending=false;activity()},false),true)
    }
    function launch(){
      if(disposed||phase!=='hidden')return
      cancelWork();phaseTo('entering');cycle=0;introPending=false;suspended=false;scrolling=false;lastCard=null
      const token=epoch,waitStarted=performance.now()
      style('visibility','hidden');style('opacity','0');style('transform','none')
      play('Idle',false)
      function awaitActor(now:number){
        if(token!==epoch||disposed)return
        if(host.dataset.maniActorReady!=='true'){
          if(now-waitStarted>15000){finishDock();return}
          raf=requestAnimationFrame(awaitActor);return
        }
        const dock=dockButton(),r=dock?.getBoundingClientRect()
        if(!r||r.width<1||r.height<1){finishDock();return}
        const w=host.offsetWidth,h=host.offsetHeight
        home=clamp({x:r.left-w-Math.min(38,w*.20),y:r.bottom-h-10})
        place(home);style('visibility','visible');host.removeAttribute('aria-hidden')
        if(reduced.matches){enterIdle();return}
        const dx=r.left+r.width/2-(home.x+w/2),dy=r.top+r.height/2-(home.y+h/2)
        const flight=Math.max(760,D['Jump_Over_Obstacle_2']||867),settle=180,start=performance.now()
        style('transform-origin','50% 50%');style('transform',`translate(${dx}px,${dy}px) scale(.12)`);style('opacity','0')
        play('Jump_Over_Obstacle_2',true,-Math.PI*.43)
        function hop(time:number){
          if(token!==epoch||disposed)return
          const elapsed=time-start
          if(elapsed<flight){
            const t=Math.max(0,elapsed/flight)
            const travel=t*t*(3-2*t)
            const growth=1-Math.pow(1-t,2)
            const rise=4*t*(1-t)*Math.min(92,h*.40)
            const scale=.12+.88*growth
            style('opacity',String(Math.min(1,t*7)))
            style('transform',`translate(${dx*(1-travel)}px,${dy*(1-travel)-rise}px) scale(${scale})`)
            raf=requestAnimationFrame(hop);return
          }
          // A restrained landing squash followed by an elastic recovery.
          // Compensate translation to keep the bottom of the stage planted.
          const t=Math.min(1,(elapsed-flight)/settle)
          const squash=Math.sin(Math.PI*t)*(1-t)*.13
          style('opacity','1')
          style('transform',`translateY(${h*squash*.5}px) scale(${1+squash*.45},${1-squash})`)
          if(t<1)raf=requestAnimationFrame(hop)
          else{style('transform','none');enterIdle()}
        }
        raf=requestAnimationFrame(hop)
      }
      raf=requestAnimationFrame(awaitActor)
    }
    function dockMani(){
      if(disposed||phase==='hidden'||phase==='docking')return
      if(phase==='entering'){finishDock();return}
      cancelWork();chatStage='none';chatElement=null;lastReply=-1;window.dispatchEvent(new Event('candy-mani:close-chat-v3'));phaseTo('docking');markDrop(true)
      const r=dockButton()?.getBoundingClientRect(),p=current(),w=host.offsetWidth,h=host.offsetHeight
      if(!r||r.width<1||r.height<1||reduced.matches){finishDock();return}
      const dx=r.left+r.width/2-(p.x+w/2),dy=r.top+r.height/2-(p.y+h/2)
      const token=epoch,start=performance.now();style('transform-origin','50% 50%');style('visibility','visible');style('opacity','1')
      play('Mani_Carry_Protest',false)
      function tick(now:number){
        if(token!==epoch||disposed)return
        const t=Math.min(1,(now-start)/620),ease=t*t*(3-2*t)
        const lift=Math.sin(t*Math.PI)*18
        style('transform',`translate(${dx*ease}px,${dy*ease-lift}px) scale(${1-.94*ease})`)
        style('opacity',String(1-Math.max(0,(t-.7)/.3)))
        if(t<1)raf=requestAnimationFrame(tick);else finishDock()
      }
      raf=requestAnimationFrame(tick)
    }
    // CANDY MANI DUAL FLOATING CONTROLS V4.5
    function returnFromDockButton(){
      if(phase==='hidden'||phase==='docking')return
      if(drag){const id=drag.id;drag=null;if(handle.hasPointerCapture(id))handle.releasePointerCapture(id);handle.style.cursor='grab';markDrop(false)}
      dockMani()
    }
    function dockFromKey(e:KeyboardEvent){
      if(e.key!=='Escape'||phase==='hidden'||phase==='docking'||e.defaultPrevented||e.isComposing)return
      const target=e.target
      const ownChat=conversation()
      const inChat=target instanceof Node&&!!ownChat?.contains(target)
      if(document.querySelector('#candy-megamenu,dialog[open],[role="dialog"][aria-modal="true"]'))return
      if(inChat||blocked()&&!drag)return
      e.preventDefault();e.stopPropagation();returnFromDockButton()
    }


    // CANDY MANI SPEECH BUBBLE V4: separate conversation from the patrol scheduler.
    let chatStage:'none'|'listening'|'talking'='none'
    let lastReply=-1
    let chatElement:HTMLElement|null=null
    const conversation=()=>document.querySelector<HTMLElement>('#candy-mani-conversation[data-mani-conversation]')
    function conversationSync():boolean{
      if(drag)return false
      const el=conversation()
      if(!el){
        if(chatStage!=='none'){
          cancelWork();chatStage='none';chatElement=null;lastReply=-1
          introPending=false;suspended=true
        }
        return false
      }
      // The original scheduler hides Mani when an input is focused. Do not run
      // that path during his own conversation. Keep the known standing clips.
      const first=chatElement!==el||chatStage==='none'
      if(first){cancelWork();chatElement=el;lastReply=-1;chatStage='listening';introPending=false;suspended=false;play('Listening_Gesture',false)}
      style('visibility',document.hidden?'hidden':'visible');style('opacity','1');style('transform','none')
      if(document.hidden||reduced.matches){setPlaying(false);return true}
      suspended=false
      const reply=Number(el.dataset.maniReply||0)
      if(el.dataset.maniConversation==='answer'&&reply>0&&reply!==lastReply){
        lastReply=reply;cancelWork();chatStage='talking';play('Talk_with_Hands_Open',true)
        const token=epoch
        timer=setTimeout(()=>{
          if(token!==epoch||disposed||phase!=='active'||drag||!conversation())return
          chatStage='listening';play('Listening_Gesture',false)
        },(D['Talk_with_Hands_Open']||3967)+120)
      }else if(el.dataset.maniConversation==='listen'&&chatStage==='talking'){
        cancelWork();chatStage='listening';play('Listening_Gesture',false)
      }
      setPlaying(true)
      return true
    }
    function chatChanged(){if(phase==='active'&&!drag)sync()}

    function sync(){
      if(phase!=='active')return
      if(drag&&conversation())return
      if(conversationSync())return
      const hide=scrolling||blocked(),pause=hide||reduced.matches
      style('visibility',hide?'hidden':'visible')
      if(pause===suspended)return
      suspended=pause
      if(pause){cancelWork();markDrop(false);if(drag){const id=drag.id;drag=null;if(handle.hasPointerCapture(id))handle.releasePointerCapture(id);handle.style.cursor='grab'}
        if(reduced.matches)play('Idle',true)
        setPlaying(false)
      }else{place(current());if(introPending)enterIdle();else activity()}
    }
    function down(e:PointerEvent){if(phase!=='active'||e.button!==0||suspended||drag)return;if(chatStage==='none')cancelWork();drag={id:e.pointerId,pointer:{x:e.clientX,y:e.clientY},origin:current(),moved:false};try{handle.setPointerCapture(e.pointerId)}catch{/* Window tracking remains active. */}handle.style.cursor='grabbing';e.preventDefault()}
    function move(e:PointerEvent){if(!drag||drag.id!==e.pointerId)return;const dx=e.clientX-drag.pointer.x,dy=e.clientY-drag.pointer.y;if(!drag.moved&&Math.hypot(dx,dy)<5)return;if(!drag.moved){drag.moved=true;cancelWork();chatStage='none';chatElement=null;lastReply=-1;window.dispatchEvent(new Event('candy-mani:close-chat-v3'));play('Mani_Carry_Protest',false)}place({x:drag.origin.x+dx,y:drag.origin.y+dy});markDrop(hitDock(e))}
    function release(e:PointerEvent,cancelled=false){
      if(!drag||drag.id!==e.pointerId)return
      const moved=drag.moved;const docked=moved&&!cancelled&&hitDock(e);if(docked)e.preventDefault();drag=null;handle.style.cursor='grab';markDrop(false)
      if(handle.hasPointerCapture(e.pointerId))handle.releasePointerCapture(e.pointerId)
      home=clamp(current());place(home);lastCard=null
      if(docked){dockMani();return}
      // CANDY MANI SINGLE CLICK CHAT V2
      if(!moved&&!cancelled&&phase==='active'){
        if(conversation())return
        play('Idle',false);window.dispatchEvent(new Event('candy-mani:open-chat-v2'))
        later(450,()=>{if(!conversation())activity()})
        return
      }
      if(!ready())return
      if(moved&&!cancelled)act('Confused_Scratch',1)
      else activity()
    }
    const up=(e:PointerEvent)=>release(e)
    const cancel=(e:PointerEvent)=>release(e,true)
    function abortDrag(){
      if(!drag)return
      const id=drag.id;drag=null;markDrop(false);handle.style.cursor='grab'
      if(handle.hasPointerCapture(id))handle.releasePointerCapture(id)
      home=clamp(current());place(home)
      if(ready())activity()
    }
    function suppressDockClick(e:MouseEvent){
      const dock=dockButton()
      if(phase==='docking'&&dock&&e.composedPath().includes(dock)){e.preventDefault();e.stopPropagation()}
    }
    function click(e:MouseEvent){if(e.detail===0&&phase==='active'&&!conversation()){cancelWork();play('Idle',false);window.dispatchEvent(new Event('candy-mani:open-chat-v2'));later(450,()=>{if(!conversation())activity()})}}
    function onScroll(event?:Event){if(phase!=='active'||drag)return;if(event?.target instanceof Node&&conversation()?.contains(event.target))return;scrolling=true;clearTimeout(scrollTimer);sync();scrollTimer=setTimeout(()=>{scrolling=false;sync()},500)}
    function resize(){if(phase!=='active')return;home=clamp(home);place(current());onScroll()}
    handle.addEventListener('pointerdown',down);window.addEventListener('pointermove',move,{capture:true,passive:false});window.addEventListener('pointerup',up,{capture:true,passive:false});window.addEventListener('pointercancel',cancel,true);window.addEventListener('blur',abortDrag);document.addEventListener('click',suppressDockClick,true);handle.addEventListener('click',click)
    window.addEventListener('scroll',onScroll,{capture:true,passive:true});window.addEventListener('resize',resize);document.addEventListener('visibilitychange',sync);reduced.addEventListener('change',sync)
    phaseTo('hidden');host.setAttribute('aria-hidden','true');style('visibility','hidden');style('opacity','0');style('transform','none')
    window.addEventListener('candy-mani:conversation-v3',chatChanged);window.addEventListener('candy-mani:launch-v5',launch);window.addEventListener('candy-mani:return-v45',returnFromDockButton);document.addEventListener('keydown',dockFromKey,true)
    if(document.documentElement.dataset.candyManiRequested==='true')launch()
    // Monitor focus and modal changes only while the companion is active.
    function monitorPhase(){
      clearInterval(monitor)
      if(phase==='active'&&!document.hidden)monitor=window.setInterval(sync,250)
    }
    document.addEventListener('visibilitychange',monitorPhase)
    return()=>{disposed=true;markDrop(false);window.removeEventListener('candy-mani:conversation-v3',chatChanged);window.removeEventListener('candy-mani:launch-v5',launch);window.removeEventListener('candy-mani:return-v45',returnFromDockButton);document.removeEventListener('keydown',dockFromKey,true);cancelWork();clearTimeout(scrollTimer);clearInterval(monitor);document.removeEventListener('visibilitychange',monitorPhase);handle.removeEventListener('pointerdown',down);window.removeEventListener('pointermove',move,true);window.removeEventListener('pointerup',up,true);window.removeEventListener('pointercancel',cancel,true);window.removeEventListener('blur',abortDrag);document.removeEventListener('click',suppressDockClick,true);handle.removeEventListener('click',click);window.removeEventListener('scroll',onScroll,true);window.removeEventListener('resize',resize);document.removeEventListener('visibilitychange',sync);reduced.removeEventListener('change',sync)}
  },[target])
  return {...motion,playing,inPlace:true}
}
