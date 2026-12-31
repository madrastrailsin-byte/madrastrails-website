
'use client'

import {useEffect} from 'react'

export default function SeasonHomePosition(){
  useEffect(()=>{
    const key='mt:season-home-position'
    const url=new URL(window.location.href)

    if(url.searchParams.get('returnFrom')==='seasons'){
      const saved=sessionStorage.getItem(key)

      if(saved!==null && Number.isFinite(Number(saved))){
        const y=Number(saved)
        requestAnimationFrame(()=>{
          requestAnimationFrame(()=>{
            window.scrollTo({top:y,behavior:'instant'})
          })
        })
      }

      sessionStorage.removeItem(key)
      url.searchParams.delete('returnFrom')

      if(saved!==null)url.hash=''

      window.history.replaceState(
        window.history.state,'',url.pathname+url.search+url.hash
      )
    }

    function remember(e:MouseEvent){
      if(e.ctrlKey||e.metaKey||e.altKey||e.shiftKey)return

      if(!(e.target instanceof Element))return

      const link=e.target.closest<HTMLAnchorElement>('a[href]')
      if(!link)return

      const target=new URL(link.href,window.location.href)

      if(target.origin===window.location.origin &&
         target.pathname==='/seasons'){
        sessionStorage.setItem(key,String(window.scrollY))
      }
    }

    document.addEventListener('click',remember,true)

    return ()=>document.removeEventListener('click',remember,true)
  },[])

  return null
}
