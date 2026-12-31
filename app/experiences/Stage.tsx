'use client'
import {Canvas,useFrame,useLoader} from '@react-three/fiber'
import {Sparkles} from '@react-three/drei'
import {useMemo,useRef,useState,useEffect,type RefObject} from 'react'
import * as T from 'three'
import s from './Theatre.module.css'
import first from './acts-a.webp'
import second from './acts-b.webp'

type Props={motion:RefObject<{target:number,x:number,y:number}>,index:number,tone:string}
function Turntable({motion,index,tone,ready}:Props & {ready:()=>void}){
 useEffect(()=>{ready()},[ready])
 const maps=useLoader(T.TextureLoader,[first.src,second.src])
 const base=useRef<T.Group>(null!), sets=useRef<T.Group>(null!), light=useRef<T.SpotLight>(null!)
 const state=useRef({position:0,speed:0})
 const reduced=useMemo(()=>matchMedia('(prefers-reduced-motion: reduce)').matches,[])
 const relief=useMemo(()=>{
 const geo=new T.PlaneGeometry(8.6,5.73,100,60)
 const p=geo.attributes.position
 for(let k=0;k<p.count;k++){
 const x=p.getX(k),y=p.getY(k)
 p.setZ(k,1.45-.067*x*x-.32*y)
 }
 return geo
 },[])
 useFrame(({camera,clock},dt)=>{
 const {target,x,y}=motion.current
 const a=state.current
 const t=Math.min(dt,.05)
 // Substep the damped spring to keep it stable on slow devices.
 for(let j=0;j<5;j++){
 a.speed+=((target-a.position)*126-a.speed*20)*t/5
 a.position+=a.speed*t/5
 }
 if(reduced)a.position=target
 base.current.rotation.y=-a.position*Math.PI/4
 sets.current.children.forEach((mesh,n)=>{
 const delta=((a.position-n+4)%8+8)%8-4
 const f=Math.max(0,1-Math.abs(delta))
 mesh.visible=f>0
 if(!mesh.visible)return
 mesh.rotation.y=-delta*1.36
 mesh.position.set(-delta*3,2.55-(1-f)*1.8,0)
 mesh.scale.setScalar(.55+.45*f)
 const material=(mesh as T.Mesh<T.BufferGeometry,T.ShaderMaterial>).material
 material.uniforms.fade.value=T.MathUtils.smoothstep(f,.04,.88)
 })
 camera.position.x=T.MathUtils.damp(camera.position.x,reduced?0:x*3,4,t)
 camera.position.y=T.MathUtils.damp(camera.position.y,5.4+(reduced?0:y*1.6),4,t)
 camera.lookAt(0,1.78,0)
 light.current.position.x=reduced?-2:-2+Math.sin(clock.elapsedTime*.48)+x*5
 })
 return <>
 <ambientLight intensity={.68}/>
 <spotLight ref={light} position={[-2,9,3]} intensity={720} angle={.69} penumbra={.8} color={tone} castShadow shadow-bias={-.0004} shadow-mapSize={[512,512]}/>
 <pointLight position={[4,3,-3]} color={tone} intensity={140}/>
 <group ref={base}>
 {[[4.75,-.45,.22],[4.57,-.23,.26],[4.61,-.07,.14]].map(([r,y,h])=><mesh key={r} position-y={y} receiveShadow><cylinderGeometry args={[r,r,h,160]}/><meshStandardMaterial color="#392721" metalness={.55} roughness={.42}/></mesh>)}
 {[[4.62,0],[4.61,-.11],[4.76,-.36],[4.75,-.54],[4.32,.01],[4.2,.01]].map(([r,y])=><mesh key={r} rotation-x={Math.PI/2} position-y={y}><torusGeometry args={[r,.018,8,160]}/><meshStandardMaterial color="#efbc72" emissive={tone} emissiveIntensity={.38}/></mesh>)}
 <Sparkles count={reduced?0:250} scale={[12,7,8]} position-y={3} size={2.1} speed={.28} color={tone}/>
 {Array.from({length:48},(_,k)=><group key={k} rotation-y={k*Math.PI/24}><mesh position={[0,-.235,4.58]} rotation-z={.785}><boxGeometry args={[.068,.068,.026]}/><meshBasicMaterial color={tone}/></mesh></group>)}
 </group>
 <group ref={sets}>{Array.from({length:8},(_,n)=><mesh key={n} geometry={relief}>
 <shaderMaterial transparent depthWrite={false} uniforms={{atlas:{value:maps[n>>2]},offset:{value:new T.Vector2(n%2*.5,n%4<2?.5:0)},fade:{value:n===index?1:0}}}
 vertexShader={`varying vec2 v;void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`}
 fragmentShader={`varying vec2 v;uniform sampler2D atlas;uniform vec2 offset;uniform float fade;
 void main(){vec3 c=texture2D(atlas,offset+v*.5).rgb;
 float a=smoothstep(.024,.105,max(c.r,max(c.g,c.b)));
 gl_FragColor=vec4(c,fade*a);}`}/>
 </mesh>)}</group>
 <mesh castShadow position={[0,.65,0]} scale={[3,.65,1.6]}><sphereGeometry/><meshBasicMaterial colorWrite={false} depthWrite={false}/></mesh>
 </>
}
export default function Stage(props:Props){
 const [retry,setRetry]=useState(false)
 const [active,setActive]=useState(false)
 const [ready]=useState(()=>()=>setActive(true))
 const i=props.index
 return <>
 <div className={s.backup} hidden={active}>
 <svg width="0" height="0" aria-hidden="true"><filter id="blackKey" colorInterpolationFilters="sRGB"><feColorMatrix type="matrix" values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  5 5 5 0 -0.25"/></filter></svg>
 <div key={i} style={{backgroundImage:'url('+(i<4?first:second).src+')',backgroundPosition:(i%2?'100%':'0%')+' '+(i%4<2?'0%':'100%')}}/>
 </div>
 <Canvas key={String(retry)} style={{opacity:active?1:0}} gl={{antialias:false,powerPreference:"low-power"}} onCreated={({gl})=>{
 const canvas=gl.domElement
 canvas.addEventListener('webglcontextlost',()=>{setActive(false);if(!retry)setRetry(true)})
 canvas.addEventListener('webglcontextrestored',ready)
 }} shadows="percentage" dpr={[1,1.25]} camera={{position:[0,5.4,18],fov:23}}><Turntable {...props} ready={ready}/></Canvas>
 </>
}
