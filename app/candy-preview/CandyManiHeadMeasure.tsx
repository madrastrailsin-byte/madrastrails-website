'use client'
// CANDY MANI EXPLICIT DOCK V5 — read-only projected head measurement.
import {useEffect,useRef} from 'react'
import {useFrame,useThree} from '@react-three/fiber'
import * as THREE from 'three'

export default function CandyManiHeadMeasure(){
  const invalidate=useThree(state=>state.invalidate)
  const alpha=useRef<{x:number;y:number}|null>(null)
  const measured=useRef('')
  const frames=useRef(0)
  useEffect(()=>{
    let alive=true
    const image=new Image()
    image.onload=()=>{
      if(!alive)return
      try{
        const c=document.createElement('canvas'), ratio=Math.min(1,512/Math.max(image.naturalWidth,image.naturalHeight))
        c.width=Math.max(1,Math.round(image.naturalWidth*ratio));c.height=Math.max(1,Math.round(image.naturalHeight*ratio))
        const ctx=c.getContext('2d');if(!ctx)return
        ctx.drawImage(image,0,0,c.width,c.height)
        const a=ctx.getImageData(0,0,c.width,c.height).data
        let l=c.width,r=-1,t=c.height,b=-1
        for(let y=0;y<c.height;y++)for(let x=0;x<c.width;x++)if(a[(y*c.width+x)*4+3]>32){l=Math.min(l,x);r=Math.max(r,x);t=Math.min(t,y);b=Math.max(b,y)}
        if(r>=l&&b>=t)alpha.current={x:(r-l+1)/c.width,y:(b-t+1)/c.height}
        invalidate()
      }catch{ /* Keep the compact fallback if image pixels are unavailable. */ }
    }
    image.src='/images/candy/mani-face.png'
    return()=>{alive=false;image.onload=null}
  },[invalidate])
  useFrame(({scene,camera,size})=>{
    const host=document.getElementById('candy-mani-isolated');if(!host)return
    const signature=`${size.width}x${size.height}`
    if(host.dataset.maniActorReady==='true'&&(measured.current===signature|| (host.dataset.maniClip&&host.dataset.maniClip!=='Idle')))return
    const meshes:THREE.SkinnedMesh[]=[]
    scene.traverse(o=>{if(o instanceof THREE.SkinnedMesh&&o.name!=='CandyOutline')meshes.push(o)})
    if(!meshes.length)return
    // Request only the warm-up frames needed by the dock measurement.
    if(++frames.current>=3)host.dataset.maniActorReady='true'
    else invalidate()
    if(frames.current<3||!alpha.current||!size.width||!size.height)return
    if(measured.current===signature|| (host.dataset.maniClip&&host.dataset.maniClip!=='Idle'))return
    scene.updateMatrixWorld(true);camera.updateMatrixWorld(true)
    const v=new THREE.Vector3();let l=Infinity,r=-Infinity,t=Infinity,b=-Infinity
    for(const mesh of meshes){
      const heads=new Set<number>()
      mesh.skeleton.bones.forEach((bone,i)=>{let p:THREE.Object3D|null=bone;while(p&&p.isObject3D){if(/(?:^|[:_. -]|mixamorig)head$/i.test(p.name)||/^head$/i.test(p.name)){heads.add(i);break}p=p.parent}})
      if(!heads.size)continue
      const indices=mesh.geometry.getAttribute('skinIndex'),weights=mesh.geometry.getAttribute('skinWeight'),positions=mesh.geometry.getAttribute('position')
      if(!indices||!weights||!positions)continue
      for(let i=0;i<positions.count;i++){
        const ids=[indices.getX(i),indices.getY(i),indices.getZ(i),indices.getW(i)]
        const ws=[weights.getX(i),weights.getY(i),weights.getZ(i),weights.getW(i)]
        if(ids.reduce((a,id,j)=>a+(heads.has(id)?ws[j]:0),0)<.55)continue
        mesh.getVertexPosition(i,v);mesh.localToWorld(v);v.project(camera)
        if(!Number.isFinite(v.x)||!Number.isFinite(v.y))continue
        const x=(v.x+1)*size.width/2,y=(1-v.y)*size.height/2
        l=Math.min(l,x);r=Math.max(r,x);t=Math.min(t,y);b=Math.max(b,y)
      }
    }
    measured.current=signature
    const w=r-l,h=b-t
    // Measure visible head, not the full 150–210 px character canvas.
    if(w>=12&&w<=size.width*.8&&h>=12&&h<=size.height*.7){
      const root=document.documentElement
      root.style.setProperty('--candy-mani-face-width',`${w/alpha.current.x}px`)
      root.style.setProperty('--candy-mani-face-height',`${h/alpha.current.y}px`)
      host.dataset.maniHeadSize=`${w.toFixed(1)}x${h.toFixed(1)}`
    }else host.dataset.maniHeadSize='fallback'
  })
  return null
}
