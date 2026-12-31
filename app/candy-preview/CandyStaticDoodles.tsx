
'use client'

import { useLayoutEffect } from 'react'

function splitList(value:string):string[] {
    const result:string[] = []
    let depth=0, start=0, quoted=''

    for(let i=0;i<value.length;i++){
        const ch=value[i]

        if(ch==='\\'){i++;continue}

        if(quoted){
            if(ch===quoted) quoted=''
        } else if(ch==='"'||ch==="'"){
            quoted=ch
        } else if(ch==='('){
            depth++
        } else if(ch===')'){
            depth--
        } else if(ch===','&&depth===0){
            result.push(value.slice(start,i).trim())
            start=i+1
        }
    }

    result.push(value.slice(start).trim())
    return result
}

export default function CandyStaticDoodles(){
    useLayoutEffect(()=>{
        const nodes=Array.from(
            document.querySelectorAll<HTMLElement>(
                '[data-candy-doodle-surface]'
            )
        )

        const props=[
            'background-image',
            'background-size',
            'background-position',
            'background-repeat',
            'background-origin',
            'background-clip',
            'background-attachment',
            'background-blend-mode'
        ]

        const saved=nodes.map(node=>props.map(key=>({
            key,
            value:node.style.getPropertyValue(key),
            priority:node.style.getPropertyPriority(key)
        })))

        function restore(){
            nodes.forEach((node,i)=>{
                saved[i].forEach(({key,value,priority})=>{
                    if(value){
                        node.style.setProperty(key,value,priority)
                    }else{
                        node.style.removeProperty(key)
                    }
                })
            })
        }

        function paint(){
            restore()

            const values=nodes.map(node=>{
                const base=getComputedStyle(node)
                const count=splitList(base.backgroundImage).length

                const layers=[
                    base.getPropertyValue('--static-doodle').trim(),
                    'clamp(380px,27vw,510px) auto',
                    base.getPropertyValue('--static-position').trim(),
                    'repeat',
                    'padding-box',
                    'border-box',
                    'scroll',
                    'normal'
                ]

                return props.map((key,i)=>{
                    const existing=splitList(
                        base.getPropertyValue(key)
                    )

                    return [
                        layers[i],
                        ...Array.from({length:count},
                            (_,j)=>existing[j%existing.length])
                    ].join(', ')
                })
            })

            nodes.forEach((node,i)=>{
                props.forEach((key,j)=>{
                    node.style.setProperty(
                        key,values[i][j],'important'
                    )
                })
            })
        }

        paint()

        let width=window.innerWidth
        let frame=0

        function resize(){
            if(width===window.innerWidth)return
            width=window.innerWidth
            cancelAnimationFrame(frame)
            frame=requestAnimationFrame(paint)
        }

        window.addEventListener('resize',resize)

        return ()=>{
            window.removeEventListener('resize',resize)
            cancelAnimationFrame(frame)
            restore()
        }
    },[])

    return null
}
