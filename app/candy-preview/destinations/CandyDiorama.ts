// CANDY V8 — Storybook finish
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'
import * as T from 'three'

type Pair=[number,number]
const rad=Math.PI/180
const Y=new T.Vector3(0,1,0)
const clamp=(x:number,a=0,b=1)=>Math.max(a,Math.min(b,x))
const smooth=(a:number,b:number,x:number)=>{const q=clamp((x-a)/(b-a));return q*q*(3-2*q)}
// Mirror the longitude axis to match the existing CSS pin projection.
const normal=([lat,lon]:Pair)=>new T.Vector3(Math.cos(lat*rad)*Math.cos(lon*rad),Math.sin(lat*rad),-Math.cos(lat*rad)*Math.sin(lon*rad))
const col=(hex:string)=>new T.Color(hex)
const hash=(x:number,y:number,z:number)=>{const q=Math.sin(x*127.1+y*311.7+z*74.7)*43758.5453;return q-Math.floor(q)}
export function createDiorama(canvas:HTMLCanvasElement,img:HTMLImageElement){
 const pixels=document.createElement('canvas');pixels.width=img.naturalWidth;pixels.height=img.naturalHeight
 const ctx=pixels.getContext('2d',{willReadFrequently:true});if(!ctx)throw Error('Terrain unavailable')
 ctx.drawImage(img,0,0)
 const data=ctx.getImageData(0,0,pixels.width,pixels.height).data,W=pixels.width,H=pixels.height
 function sample(lat:number,lon:number){
   const u=((lon/360+.5)%1+1)%1,v=clamp(.5-lat/180)
   const fx=u*W-.5,fy=clamp(v*H-.5,0,H-1)
   const x0=Math.floor(fx),y0=Math.floor(fy),a=fx-x0,b=fy-y0
   const x1=(x0+1+W)%W,y1=Math.min(H-1,y0+1),xx=(x0+W)%W
   const p00=(y0*W+xx)*4,p10=(y0*W+x1)*4,p01=(y1*W+xx)*4,p11=(y1*W+x1)*4
   return [0,1,2].map(k=>((data[p00+k]*(1-a)+data[p10+k]*a)*(1-b)+(data[p01+k]*(1-a)+data[p11+k]*a)*b)/255)
 }
 // CANDY V5 CLAY WORLD
 function claySample(lat:number,lon:number){
   const center=sample(lat,lon)
   const near=[
     sample(lat+.55,lon),
     sample(lat-.55,lon),
     sample(lat,lon+.55),
     sample(lat,lon-.55)
   ]

   const mask=(center[0]*4+
     near.reduce((a,b)=>a+b[0],0))/8

   const relief=(center[1]*2+
     near.reduce((a,b)=>a+b[1],0))/6

   const vegetation=(center[2]*2+
     sample(lat+2,lon)[2]+
     sample(lat-2,lon)[2]+
     sample(lat,lon+2)[2]+
     sample(lat,lon-2)[2])/6

   return [mask,relief,vegetation]
 }

 function height(t:number[]){
   if(t[0]<.5)return 1
   return 1.014+
     .025*smooth(.5,.96,t[0])+
     .006*smooth(.25,.85,t[1])
 }

 const surfaceRadius=(p:Pair)=>height(claySample(...p))
 const renderer=new T.WebGLRenderer({canvas,alpha:true,antialias:true,powerPreference:'high-performance'})
 renderer.setClearColor(0x000000,0)
 renderer.outputColorSpace=T.SRGBColorSpace
 renderer.toneMapping=T.NeutralToneMapping
 renderer.toneMappingExposure=1.04
 renderer.shadowMap.enabled=true
 renderer.shadowMap.type=T.PCFShadowMap
 const scene=new T.Scene()
 const camera=new T.OrthographicCamera(-1,1,1,-1,.1,20)
 scene.add(new T.HemisphereLight(0xfffcf5,0x9cc5c6,1.25))
 const key=new T.DirectionalLight(0xffebc8,2.05)
 key.castShadow=true;key.shadow.mapSize.set(1024,1024)
 key.shadow.camera.left=-1.7;key.shadow.camera.right=1.7;key.shadow.camera.top=1.7;key.shadow.camera.bottom=-1.7
 key.shadow.camera.near=.1;key.shadow.camera.far=10
 key.shadow.bias=-.00015;key.shadow.normalBias=.003;key.shadow.radius=3
 scene.add(key,key.target)
 const fill=new T.DirectionalLight(0xd9f4ff,.72);scene.add(fill)
 const rim=new T.DirectionalLight(0xffeac1,.72);scene.add(rim)

 // CANDY V5 — Handcrafted planet surface

 // CANDY V11 — Separate ocean and continental shells.

 const geometry=new T.SphereGeometry(1,384,224)
 const pos=geometry.attributes.position

 const ocean=col('#00A9B1')
 const deepOcean=col('#008EA6')
 const coastal=col('#54DDCF')
 const golden=col('#F4B94D')
 const sand=col('#F8D88A')
 const meadow=col('#91CF48')
 const forest=col('#42AD57')
 const snow=col('#FFF3DB')

 const oceanColors=new Float32Array(pos.count*3)
 const samples:number[][]=[]
 const landPaint:T.Color[]=[]

 const seaColor=new T.Color()
 const landColor=new T.Color()
 const vegetation=new T.Color()

 for(let i=0;i<pos.count;i++){
   const x=pos.getX(i)
   const y=pos.getY(i)
   const z=pos.getZ(i)

   const lat=Math.asin(clamp(y,-1,1))/rad
   const lon=Math.atan2(-z,x)/rad

   const t=claySample(lat,lon)
   samples.push(t)

   const climate=(a:number,b:number,h:number,w:number)=>{
     const dl=((lon-b+540)%360)-180
     return Math.exp(-(
       Math.pow((lat-a)/h,2)+
       Math.pow(dl/w,2)
     ))
   }

   const desert=Math.max(
     climate(24,15,11,29),
     climate(24,48,10,18),
     climate(42,85,11,24),
     climate(-25,134,11,23),
     climate(34,-112,8,12),
     climate(-24,18,7,9)
   )

   const green=clamp(
     Math.max(.82,smooth(.15,.65,t[2]))
     *(1-desert*.94)
   )

   landColor.copy(golden).lerp(sand,1-green)

   vegetation.copy(meadow).lerp(
     forest,smooth(.58,.91,t[2])*.66
   )

   landColor.lerp(vegetation,green)
   landColor.lerp(snow,smooth(69,83,Math.abs(lat)))

   landPaint.push(landColor.clone())

   seaColor.copy(ocean).lerp(
     deepOcean,.13+.20*Math.abs(y)
   )

   const shallows=smooth(.025,.48,t[0])

   seaColor.lerp(coastal,shallows*.30)

   oceanColors[i*3]=seaColor.r
   oceanColors[i*3+1]=seaColor.g
   oceanColors[i*3+2]=seaColor.b
 }

 geometry.setAttribute(
   'color',
   new T.BufferAttribute(oceanColors,3)
 )

 // Generate independent land geometry by clipping
 // each geographic triangle against the coastline.

 const landPositions:number[]=[]
 const landColors:number[]=[]
 const landIndices:number[]=[]

 const vertexCache=new Map<number,number>()
 const boundaryCache=new Map<string,[number,number]>()

 function addVertex(
   direction:T.Vector3,radius:number,color:T.Color
 ){
   const index=landPositions.length/3

   landPositions.push(
     direction.x*radius,
     direction.y*radius,
     direction.z*radius
   )

   landColors.push(color.r,color.g,color.b)

   return index
 }

 function landVertex(i:number){
   const cached=vertexCache.get(i)
   if(cached!==undefined)return cached

   const direction=new T.Vector3()
     .fromBufferAttribute(pos,i).normalize()

   const index=addVertex(
     direction,height(samples[i]),landPaint[i]
   )

   vertexCache.set(i,index)
   return index
 }

 function coastVertex(a:number,b:number){
   const key=Math.min(a,b)+':'+Math.max(a,b)
   const cached=boundaryCache.get(key)

   if(cached)return cached

   const t=clamp(
     (.5-samples[a][0])/
     (samples[b][0]-samples[a][0])
   )

   const direction=new T.Vector3()
     .fromBufferAttribute(pos,a)
     .lerp(
       new T.Vector3().fromBufferAttribute(pos,b),
       t
     ).normalize()

   const paint=landPaint[a].clone()
     .lerp(landPaint[b],t)

   const top=addVertex(direction,1.014,paint)

   const bottom=addVertex(
     direction,1.0008,
     paint.clone().multiplyScalar(.73)
   )

   const edge:[number,number]=[top,bottom]
   boundaryCache.set(key,edge)

   return edge
 }

 const sourceIndices=geometry.index!.array

 for(let i=0;i<sourceIndices.length;i+=3){
   const triangle=[
     sourceIndices[i],
     sourceIndices[i+1],
     sourceIndices[i+2]
   ]

   const polygon:{
     top:number;
     bottom?:number
   }[]=[]

   for(let j=0;j<3;j++){
     const a=triangle[j]
     const b=triangle[(j+1)%3]

     const insideA=samples[a][0]>=.5
     const insideB=samples[b][0]>=.5

     if(insideA){
       polygon.push({top:landVertex(a)})
     }

     if(insideA!==insideB){
       const [top,bottom]=coastVertex(a,b)
       polygon.push({top,bottom})
     }
   }

   if(polygon.length<3)continue

   // Raised continental surface.
   for(let j=1;j<polygon.length-1;j++){
     landIndices.push(
       polygon[0].top,
       polygon[j].top,
       polygon[j+1].top
     )
   }

   // Continuous clay coastline sidewalls.
   for(let j=0;j<polygon.length;j++){
     const a=polygon[j]
     const b=polygon[(j+1)%polygon.length]

     if(a.bottom===undefined||
        b.bottom===undefined)continue

     landIndices.push(
       b.top,a.top,a.bottom,
       b.top,a.bottom,b.bottom
     )
   }
 }

 const landGeometry=new T.BufferGeometry()

 landGeometry.setAttribute(
   'position',
   new T.Float32BufferAttribute(landPositions,3)
 )

 landGeometry.setAttribute(
   'color',
   new T.Float32BufferAttribute(landColors,3)
 )

 landGeometry.setIndex(landIndices)
 landGeometry.computeVertexNormals()
 landGeometry.computeBoundingSphere()


 const surface=new T.MeshStandardMaterial({
   vertexColors:true,
   roughness:.94,
   metalness:0
 })

 surface.onBeforeCompile=shader=>{
   shader.fragmentShader=shader.fragmentShader.replace(
     '#include <opaque_fragment>',
     `
       outgoingLight=mix(
         outgoingLight,diffuseColor.rgb,.14
       );
       #include <opaque_fragment>
     `
   )
 }

 const earth=new T.Mesh(geometry,surface)
 earth.castShadow=true
 earth.receiveShadow=true
 scene.add(earth)

 const continents=new T.Mesh(landGeometry,surface)
 continents.castShadow=true
 continents.receiveShadow=true
 scene.add(continents)

  // CANDY REFINEMENT 02A / Ocean-only colour grading, preserving vertex texture.
  // Query-only preview options; no controls are added to the frozen layout.
  const candyOceanMode = typeof window !== 'undefined' ? new URLSearchParams(window.location.search).get('ocean') : null
  const candyOceanPalette = candyOceanMode === 'original' ? null :
    candyOceanMode === 'lagoon' ? {tint:'#159fae',mix:.48} :
    candyOceanMode === 'cobalt' ? {tint:'#247ab8',mix:.67} :
    {tint:'#176e91',mix:.58}
  const candyOceanColors = earth.geometry.getAttribute('color')
  // Do not recolour continents, even if a later engine revision shares buffers.
  if(candyOceanPalette && earth.geometry!==continents.geometry && candyOceanColors &&
      candyOceanColors!==continents.geometry.getAttribute('color') && candyOceanColors.itemSize>=3 &&
      !Array.isArray(earth.material) && earth.material instanceof T.MeshStandardMaterial && earth.material.vertexColors){
    const candyOceanTint = new T.Color(candyOceanPalette.tint)
    const candyOceanLuma = Math.max(.001,.2126*candyOceanTint.r+.7152*candyOceanTint.g+.0722*candyOceanTint.b)
    for(let i=0;i<candyOceanColors.count;i++){
      const r=candyOceanColors.getX(i),g=candyOceanColors.getY(i),b=candyOceanColors.getZ(i)
      const ratio=(.2126*r+.7152*g+.0722*b)/candyOceanLuma
      const mix=candyOceanPalette.mix
      candyOceanColors.setXYZ(i,
        Math.max(0,Math.min(1,r*(1-mix)+candyOceanTint.r*ratio*mix)),
        Math.max(0,Math.min(1,g*(1-mix)+candyOceanTint.g*ratio*mix)),
        Math.max(0,Math.min(1,b*(1-mix)+candyOceanTint.b*ratio*mix)))
    }
    candyOceanColors.needsUpdate=true
  }else if(candyOceanPalette){
    console.warn('Candy 02A: ocean buffer not isolated/vertex-coloured; original ocean preserved.')
  }


 // Shared geometry and materials; landmark meshes are batched by material below.
 const ball=new T.SphereGeometry(1,16,12),box=new RoundedBoxGeometry(1,1,1,2,.12),cyl=new T.CylinderGeometry(1,1,1,10),cone=new T.ConeGeometry(1,1,20),pyramid=new T.ConeGeometry(1,1,4)
 const material=(color:string,roughness=.85,metalness=0)=>
   new T.MeshStandardMaterial({
     color,
     roughness:Math.max(.76,roughness),
     metalness:Math.min(.04,metalness)
   })
 const limestone=material('#F5CB83'),cream=material('#fff3dd'),gold=material('#d6a858'),bronze=material('#B66A32',.85,0),brown=material('#86512f'),roof=material('#E05A40'),dark=material('#55402c'),stone=material('#cab9a0'),glass=material('#238DA2',.84,0),leaf=material('#43AE48'),lime=material('#B1DB4E'),pine=material('#287B51'),blossom=material('#d97d9b'),white=material('#fffefa',.43),blue=material('#087c8b',.39),red=material('#b3293c'),ice=material('#f1f8ff')
 const decor=new T.Group();scene.add(decor)
 function mesh(parent:T.Object3D,g:T.BufferGeometry,m:T.Material,x:number,y:number,z:number,sx:number,sy:number,sz:number,ry=0,rz=0,rx=0){
   const o=new T.Mesh(g,m);o.position.set(x,y,z);o.scale.set(sx,sy,sz);o.rotation.set(rx,ry,rz);o.castShadow=true;o.receiveShadow=true;parent.add(o);return o
 }
 function beam(parent:T.Object3D,a:T.Vector3,b:T.Vector3,r:number,m:T.Material){
   const d=b.clone().sub(a),p=a.clone().add(b).multiplyScalar(.5)
   const o=mesh(parent,cyl,m,p.x,p.y,p.z,r,d.length(),r);o.quaternion.setFromUnitVectors(Y,d.normalize());return o
 }
 function site(p:Pair,build:(g:T.Group)=>void,scale=1){
   const g=new T.Group(),n=normal(p),lon=p[1]*rad
   const east=new T.Vector3(-Math.sin(lon),0,-Math.cos(lon)),south=new T.Vector3().crossVectors(east,n).normalize()
   g.position.copy(n).multiplyScalar(surfaceRadius(p)-.006)
   g.quaternion.setFromRotationMatrix(new T.Matrix4().makeBasis(east,n,south))
   g.scale.setScalar(scale);decor.add(g)
   // Compress depth and lean hero silhouettes poleward, keeping the footprint anchored.
   const model=new T.Group();g.add(model)
   if(scale>1){
     model.matrixAutoUpdate=false
     const lean=p[0]>0?-.28:-.42
     model.matrix.set(1,0,0,0, 0,p[0]>0?.97:.90,0,0, 0,lean,p[0]>0?.92:.86,0, 0,0,0,1)
   }
   build(model);return g
 }
 const crown=new T.SphereGeometry(1,24,16),trunk=new T.CylinderGeometry(.72,1,1,6,1,true),needles=new T.LatheGeometry([
      new T.Vector2(0,-.5),
      new T.Vector2(.78,-.5),
      new T.Vector2(.98,-.36),
      new T.Vector2(.88,-.14),
      new T.Vector2(.63,.08),
      new T.Vector2(.35,.31),
      new T.Vector2(.12,.48),
      new T.Vector2(0,.5)
    ],16)
 // CANDY V10 — Hand-sculpted tree canopies.

 const foliageVertices=crown.attributes.position

 for(let i=0;i<foliageVertices.count;i++){
   const x=foliageVertices.getX(i)
   const y=foliageVertices.getY(i)
   const z=foliageVertices.getZ(i)

   const lobes=
     Math.cos(x*5.5)*Math.cos(z*5.5)
     +.45*Math.sin(y*8+x*3)
     +.35*Math.cos(z*9-y*4)

   const r=1+lobes*.065

   foliageVertices.setXYZ(
     i,x*r,y*r,z*r
   )
 }

 crown.computeVertexNormals()

 function tree(
   g:T.Object3D,x:number,z:number,
   h:number,pink=false
 ){
   const variation=hash(h,x,z)
   const canopy=pink?blossom:leaf
   const accent=pink?petal:lime

   mesh(g,trunk,brown,
     x,h*.25,z,
     h*.09,h*.50,h*.09
   )

   mesh(g,crown,canopy,
     x,h*.66,z,
     h*.40,h*.39,h*.36
   )

   mesh(g,crown,accent,
     x-h*.17,h*.77,z+h*.08,
     h*.26,h*.25,h*.26
   )

   mesh(g,crown,canopy,
     x+h*.18,h*(.70+variation*.12),z-h*.08,
     h*.27,h*.28,h*.25
   )

   mesh(g,crown,accent,
     x+h*.10,h*.93,z,
     h*.19,h*.18,h*.20
   )
 }

 const petal=material('#ffafcb')
 function profile(points:number[][],segments=24){
   return new T.LatheGeometry(points.map(([r,h])=>new T.Vector2(r,h)),segments)
 }
 function curve(g:T.Group,m:T.Material,r:number,...points:number[][]){
   const path=new T.CatmullRomCurve3(points.map(([x,y,z])=>new T.Vector3(x,y,z)))
   mesh(g,new T.TubeGeometry(path,12,r,6,false),m,0,0,0,1,1,1)
 }
 const clayMountain=profile([
   [0,0],[.76,0],[.98,.06],
   [1,.16],[.90,.30],[.68,.47],
   [.46,.66],[.27,.83],[.12,.96],[0,1]
 ],32)

 const claySnow=profile([
   [0,.64],[.49,.64],[.47,.66],
   [.28,.83],[.13,.96],[0,1.008]
 ],32)

 function peak(
   g:T.Group,x:number,z:number,
   h:number,w:number,fuji=false
 ){
   mesh(g,clayMountain,slate,
     x,0,z,w,h,w
   )

   mesh(g,claySnow,ice,
     x,0,z,w*1.018,h*1.008,w*1.018
   )

   if(!fuji){
     mesh(g,ball,leaf,
       x-w*.44,.006,z+w*.25,
       w*.51,h*.13,w*.42
     )
   }
 }

 const slate=material('#849BB0')
 function fir(g:T.Object3D,x:number,z:number,h:number){
   mesh(g,trunk,brown,x,h*.18,z,h*.06,h*.36,h*.06)
   for(let i=0;i<3;i++)mesh(g,needles,i===2?lime:pine,x,h*(.38+i*.22),z,h*(.27-i*.053),h*.46,h*(.27-i*.053))
 }
 // CANDY V9 — Egypt miniature landscape.

 site([29.98,31.13],g=>{
   const dune=material('#F4CA79')
   const warmStone=material('#F7D28C')
   const sandstone=material('#E3A34E')
   const shadowStone=material('#D08A40')

   mesh(g,ball,dune,0,-.004,0,
     .089,.015,.067
   )

   for(const [x,z,w,h] of [
     [-.042,-.016,.048,.082],
     [.034,.005,.035,.059],
     [.014,.043,.024,.037]
   ]){
     mesh(g,pyramid,sandstone,
       x,h*.5,z,w,h,w,Math.PI/4
     )

     for(let k=0;k<11;k++){
       const y=h*(k+.5)/12
       const r=w*(1-y/h)*1.414

       mesh(g,box,k%3?warmStone:sandstone,
         x,y,z,r,.004,r
       )
     }

     mesh(g,pyramid,warmStone,
       x,h*.94,z,w*.12,h*.14,w*.12,
       Math.PI/4
     )
   }

   // Rounded palm groves.
   for(let i=0;i<5;i++){
     const x=-.075+i*.017
     const z=.045+(i%2)*.013
     const h=.035+hash(i,2,4)*.018

     curve(g,brown,.0026,
       [x,0,z],
       [x-.003,h*.5,z],
       [x+.004,h,z]
     )

     for(let j=0;j<7;j++){
       const a=j*Math.PI*2/7

       mesh(g,ball,j%2?leaf:lime,
         x+.004+Math.cos(a)*.012,
         h-.002,
         z+Math.sin(a)*.012,
         .018,.0045,.005,-a
       )
     }
   }

   // Stylised reclining Sphinx.
   mesh(g,ball,warmStone,
     .054,.012,.044,.028,.013,.013
   )

   mesh(g,ball,sandstone,
     .071,.024,.044,.011,.020,.012
   )

   mesh(g,ball,warmStone,
     .078,.033,.044,.010,.012,.010
   )

   for(const z of [.034,.054]){
     mesh(g,ball,warmStone,
       .080,.007,z,.023,.006,.006
     )

     mesh(g,ball,shadowStone,
       .086,.035,z*.15+.037,
       .0018,.0018,.0018
     )
   }

   mesh(g,box,sandstone,
     .082,.019,.044,.008,.016,.006
   )

 },2.28)

 // CANDY V9 — Storybook Paris.

 site([48.858,2.294],g=>{
   const tower=material('#BC733E')
   const terrace=material('#E5A34C')
   const path=material('#F1CE98')

   mesh(g,ball,leaf,0,-.006,0,
     .070,.012,.066
   )

   mesh(g,ball,path,0,.004,0,
     .048,.006,.045
   )

   const levels=[
     [.008,.038],
     [.043,.025],
     [.083,.014],
     [.128,.006],
     [.161,.002]
   ]

   for(const a of [-1,1]){
     for(const b of [-1,1]){
       curve(g,tower,.0044,
         ...levels.map(([y,w])=>[
           a*w,y,b*w
         ])
       )
     }
   }

   for(let l=0;l<levels.length-1;l++){
     const [y,w]=levels[l]
     const [y2,w2]=levels[l+1]

     for(const k of [-1,1]){
       beam(g,
         new T.Vector3(-w,y,k*w),
         new T.Vector3(w2,y2,k*w2),
         .0023,tower
       )

       beam(g,
         new T.Vector3(w,y,k*w),
         new T.Vector3(-w2,y2,k*w2),
         .0023,tower
       )

       beam(g,
         new T.Vector3(k*w,y,-w),
         new T.Vector3(k*w2,y2,w2),
         .0023,tower
       )

       beam(g,
         new T.Vector3(k*w,y,w),
         new T.Vector3(k*w2,y2,-w2),
         .0023,tower
       )
     }
   }

   for(const [y,w] of [
     [.043,.029],[.083,.018],
     [.128,.009]
   ]){
     mesh(g,box,terrace,
       0,y,0,w*2,.008,w*2
     )
   }

   for(const z of [-.033,.033]){
     curve(g,tower,.004,
       [-.035,.006,z],
       [-.022,.029,z],
       [0,.036,z],
       [.022,.029,z],
       [.035,.006,z]
     )
   }

   mesh(g,cyl,tower,
     0,.168,0,.0018,.025,.0018
   )

   for(const x of [-.052,.052]){
     tree(g,x,.035,.026)
     tree(g,x,-.035,.022)
   }

   for(let i=0;i<7;i++){
     mesh(g,ball,petal,
       -.042+i*.014,.009,.054,
       .004,.005,.004
     )
   }

 },1.48)

 // Rome: concentric colosseum, open archways and tiered columns.
 site([41.89,12.49],g=>{
   mesh(g,cyl,limestone,0,.004,0,.049,.008,.039)
   for(let j=0;j<3;j++){
     const yy=.017+j*.021
     for(let i=0;i<14;i++){
       if(j===2&&i>9)continue
       const a=i*Math.PI*2/14,x=Math.cos(a)*.042,z=Math.sin(a)*.032
       mesh(g,cyl,limestone,x,yy,z,.0034,.021,.0034)
       const step=Math.PI/14
       curve(g,limestone,.0027,...[0,.22,.5,.78,1].map(t=>[
         Math.cos(a+step*2*t)*.042,yy+.007*Math.sin(t*Math.PI),Math.sin(a+step*2*t)*.032
       ]))
       if(i<13||j<2){const b=(i+.5)*Math.PI*2/14;mesh(g,box,gold,Math.cos(b)*.042,yy+.009,Math.sin(b)*.032,.020,.006,.009,-b-Math.PI/2)}
     }
   }
 },1.35)
 // Alps: sculpted mountain silhouettes, snowcaps and conifers.
 site([47.5,13.5],g=>{
   for(const [x,z,h,w] of [[-.032,.02,.092,.049],[.013,-.014,.131,.055],[.043,.027,.075,.034]]){
     peak(g,x,z,h,w)
   }
   for(let i=0;i<5;i++)fir(g,-.06+i*.029,.047,.028+(i%2)*.011)
 },.85)
 site([50.1,19.4],g=>{
   mesh(g,box,cream,0,.027,0,.068,.054,.041)
   for(const [x,z,h] of [[-.034,.018,.064],[.034,.018,.076],[0,-.02,.095]]){
     mesh(g,cyl,cream,x,h/2,z,.014,h,.014)
     mesh(g,cone,glass,x,h+.022,z,.021,.052,.021)
     mesh(g,ball,gold,x,h+.049,z,.003,.004,.003)
     mesh(g,box,dark,x,h-.014,z+.014,.005,.013,.002)
   }
 },1.12)
 // India: Taj Mahal-inspired marble silhouette, four minarets and garden.
 site([27.175,78.042],g=>{
   mesh(g,ball,leaf,0,-.006,0,
     .067,.012,.067
   )

   mesh(g,box,cream,0,.004,.033,
     .091,.007,.074
   )

   mesh(g,box,blue,0,.010,.069,
     .021,.003,.039
   )

   for(const side of [-1,1]){
     for(let i=0;i<4;i++){
       mesh(g,ball,lime,
         side*.026,.011,.045+i*.012,
         .008,.007,.007
       )
     }
   }

   mesh(g,box,limestone,0,.005,0,.102,.01,.092)
   mesh(g,box,cream,0,.036,0,.065,.055,.055)
   mesh(g,box,glass,0,.033,.028,.017,.038,.003)
   const dome=profile([[.02,0],[.02,.006],[.026,.014],[.027,.021],[.024,.029],[.018,.035],[.007,.041],[0,.048]])
   mesh(g,dome,white,0,.061,0,1,1,1)
   for(const x of [-.023,.023])for(const z of [-.02,.02])mesh(g,dome,cream,x,.061,z,.38,.47,.38)
   for(const x of [-.024,-.015,0,.015,.024]){
     const r=x===0?.009:.0033
     mesh(g,ball,glass,x,x===0?.05:.041,.028,r,r*1.25,.002)
     if(x)mesh(g,box,glass,x,.031,.028,r*2,.02,.002)
   }
   mesh(g,box,blue,0,.011,.061,.012,.003,.043)
   for(const side of [-1,1])for(let i=0;i<5;i++)
     mesh(g,ball,pine,side*.013,.016,.045+i*.008,.003,.01,.003)
   mesh(g,cone,gold,0,.112,0,.003,.015,.003)
   for(const x of [-.039,.039])for(const z of [-.034,.034]){
     mesh(g,cyl,cream,x,.047,z,.006,.083,.006)
     for(const h of [.033,.061,.082])mesh(g,cyl,gold,x,h,z,.0075,.002,.0075)
     mesh(g,ball,white,x,.092,z,.008,.009,.008)
   }
   for(const x of [-.022,.022])tree(g,x,.057,.025)
 },2.05)
 // Japan: Fuji, pagoda, blossoming trees.
 site([35.36,138.73],g=>{
    // CANDY JAPAN / FUJI PROPORTION CORRECTION

   mesh(g,ball,leaf,0,-.005,0,
     .080,.015,.067
   )

   mesh(g,ball,lime,-.032,.007,.021,
     .046,.009,.027
   )

   tree(g,-.058,.028,0.0387,true)
   tree(g,.049,-.022,0.0351,true)

   // Miniature vermilion torii.
   for(const x of [-.013,.013]){
     mesh(g,cyl,red,x,.020,.067,
       .003,.040,.003
     )
   }

   mesh(g,box,red,0,.034,.067,
     .039,.005,.009
   )

   mesh(g,box,roof,0,.043,.067,
     .049,.006,.011
   )

   peak(g,-.028,-.018,0.0693,0.0342,true)
   const eave=profile([[0,0],[1,0],[1,.16],[.74,.18],[.35,.62],[0,1]],4)
   const v=eave.attributes.position
   for(let i=0;i<v.count;i++)if(v.getY(i)<.17)v.setY(i,v.getY(i)+.2)
   eave.computeVertexNormals()
   for(let l=0;l<4;l++){
     const w=.028-l*.005,h=.014+l*.019
     mesh(g,box,cream,.026,h,.028,w*1.32,.016,w*1.32)
     mesh(g,eave,roof,.026,h+.006,.028,w*1.76,.019,w*1.76,Math.PI/4)
     for(const x of [-.5,0,.5])mesh(g,box,red,.026+x*w,h,.028+w*.76,.003,.016,.003)
   }
   mesh(g,cyl,gold,.026,.096,.028,.0015,.025,.0015)
   tree(g,-.04,.05,0.0351,true);tree(g,.055,.046,0.0288,true)
 },2.25)
 // Savannah: acacia canopy, small sculpted elephant and giraffe, no floating birds.
 site([-2.3,35.2],g=>{
   mesh(g,cyl,brown,-.035,.034,.006,.006,.068,.006,0,.10)
   mesh(g,ball,leaf,-.035,.071,.006,.042,.014,.032)
   mesh(g,ball,lime,-.055,.074,.008,.018,.01,.022)
   const gray=material('#9d9b88'),hide=material('#b58b49')
   mesh(g,ball,gray,.027,.027,.014,.027,.022,.015)
   mesh(g,ball,gray,.05,.033,.014,.016,.018,.014)
   mesh(g,ball,gray,.044,.035,.027,.008,.016,.004)
   mesh(g,ball,gray,.044,.035,.001,.008,.016,.004)
   curve(g,gray,.0037,[.06,.033,.014],[.068,.024,.014],[.069,.008,.014],[.076,.01,.014])
   for(const z of [.006,.022]){
     mesh(g,ball,dark,.062,.038,z,.002,.002,.002)
     curve(g,cream,.0015,[.06,.028,z],[.071,.022,z],[.076,.025,z])
   }
   for(let i=0;i<11;i++)mesh(g,ball,i%3?leaf:lime,-.035+.028*Math.cos(i*2.4),.073+.007*hash(i,1,2),.006+.022*Math.sin(i*2.4),.019,.011,.016)
   for(let i=0;i<6;i++)mesh(g,ball,brown,.006+i*.0014,.042+i*.007,-.027,.003,.002,.001)
   for(const z of [-.035,-.029])mesh(g,cyl,brown,.015,.097,z,.001,.009,.001)
   for(const x of [.012,.04])for(const z of [.005,.023])mesh(g,cyl,gray,x,.010,z,.005,.020,.005)
   mesh(g,ball,hide,-.005,.035,-.032,.016,.012,.008)
   for(const x of [-.014,.004])for(const z of [-.037,-.027])mesh(g,cyl,hide,x,.016,z,.0028,.032,.0028)
   beam(g,new T.Vector3(.006,.038,-.032),new T.Vector3(.014,.087,-.032),.005,hide)
   mesh(g,ball,hide,.018,.089,-.032,.009,.007,.005)
 },2.35)
 // Sydney: radial sail roofs, harbour base and turquoise glazing.
 const porcelain=material("#fff6df");porcelain.side=T.DoubleSide
 site([-33.857,151.215],g=>{
   mesh(g,box,limestone,0,.007,0,.10,.014,.063)
   for(let i=0;i<5;i++){
     const h=.036+Math.sin((i+.5)*Math.PI/5)*.035
     const shell=new T.PlaneGeometry(1,1,14,12),v=shell.attributes.position
     for(let j=0;j<v.count;j++){
       const t=v.getY(j)+.5,u=v.getX(j)*2
       v.setXYZ(j,.027*t*t-.014*u*u*(1-t),h*t*(1-u*u*.6),.027*u*(1-t))
     }
     shell.computeVertexNormals()
     mesh(g,shell,porcelain,-.049+i*.019,.013,0,1,1,1)
     mesh(g,box,glass,-.036+i*.018,.013,.018,.012,.013,.005)
   }
 },2.25)
 // New York: Statue of Liberty silhouette with a copper patina.
 site([40.69,-74.04],g=>{
   const copper=material('#73b8a1')
   mesh(g,box,stone,0,.012,0,.044,.024,.042)
   mesh(g,box,limestone,0,.032,0,.029,.025,.028)
   mesh(g,profile([[.019,0],[.016,.022],[.011,.041],[.015,.05],[.006,.058]]),copper,0,.045,0,1,1,1)
   for(let i=-2;i<=2;i++)curve(g,copper,.002,[i*.007,.046,.011],[i*.005,.068,.012],[.012,.093,.006])
   mesh(g,box,glass,-.013,.082,.011,.014,.024,.005,0,.3)
   mesh(g,ball,copper,0,.108,0,.009,.011,.009)
   beam(g,new T.Vector3(.008,.091,0),new T.Vector3(.026,.13,0),.004,copper)
   mesh(g,cyl,bronze,.026,.138,0,.003,.013,.003)
   mesh(g,cone,gold,.026,.148,0,.005,.012,.005)
   for(let i=0;i<7;i++){const a=i*Math.PI*2/7;beam(g,new T.Vector3(Math.cos(a)*.006,.112,Math.sin(a)*.006),new T.Vector3(Math.cos(a)*.016,.121,Math.sin(a)*.016),.0014,copper)}
 },1.75)
 // Tropical overwater villa and a palm-lined shore.
 site([-8.4,115.3],g=>{
   for(const x of [-.029,.029]){
     for(const z of [-.016,.016])mesh(g,cyl,brown,x,.012,z,.003,.024,.003)
     mesh(g,box,limestone,x,.033,0,.043,.027,.037)
     mesh(g,pyramid,brown,x,.055,0,.030,.023,.030,Math.PI/4)
     mesh(g,box,glass,x,.033,.019,.018,.018,.003)
   }
   for(const x of [-.052,.046]){
     curve(g,brown,.002,[x,0,-.02],[x-.006,.033,-.02],[x,.072,-.02])
     for(let i=0;i<8;i++){
       const a=i*Math.PI/4,u=.023*Math.cos(a),v=.023*Math.sin(a)
       curve(g,i%2?leaf:lime,.003,[x,.072,-.02],[x+u*.5,.075,v*.5-.02],[x+u,.061,v-.02])
     }
   }
   mesh(g,box,brown,0,.019,.021,.126,.005,.019)
 },2.1)
 // Region-specific forest groves, scattered deterministically and attached to the terrain.
 const groves:[number,number,number,number,boolean][]=[
  [55,-111,10,18,true],[47,-77,6,12,true],[-8,-62,12,15,false],
  [51,23,6,12,true],[60,72,8,25,true],[-2,20,8,12,false],
  [-17,27,5,8,false],[25,105,7,12,false],[-5,113,5,8,false],
  [-36,147,4,7,false],[-42,172,5,5,true],
   [47,3,5,7,false],
   [39,-84,6,9,false],
   [15,77,5,6,false],
   [37,127,5,5,false],
   [-13,-55,6,10,false]
 ]
 groves.forEach(([lat,lon,dy,dx,conifer],index)=>{
   for(let i=0;i<(index<11?54:28);i++){
     const a=hash(i,index,4),b=hash(i,index,11),p:Pair=[lat+(a-.5)*2*dy,lon+(b-.5)*2*dx]
     const t=sample(...p)
     if(t[0]<.86||t[2]<.26)continue
     site(p,g=>{
       const h=.027+hash(i,index,17)*.044
       if(conifer)fir(g,0,0,h);else tree(g,0,0,h)
     })
   }
 })

 // Corcovado and the folded ridges of the American cordilleras.
 site([-22.95,-43.21],g=>{
   peak(g,0,0,.06,.049)
   mesh(g,profile([[.014,0],[.008,.036],[.012,.048],[0,.053]]),cream,0,.048,0,1,1,1)
   mesh(g,ball,cream,0,.107,0,.007,.009,.007)
   for(const k of [-1,1])beam(g,new T.Vector3(0,.091,0),new T.Vector3(k*.043,.097,0),.005,cream)
 },1.8)
 for(const [lat,lon] of [[-14,-74],[-21,-68],[-29,-70],[-38,-71],[42,-111],[49,-117],[57,-126],[29,86],[31,92],[35,76]]){
   site([lat,lon],g=>peak(g,0,0,.054+hash(lat,lon,4)*.05,.074))
 }

// CANDY V7 — Storybook miniature environments.

 const coralHouse=material('#EB795B')
 const yellowHouse=material('#FFCD55')
 const tealHouse=material('#36B8AD')
 const peachHouse=material('#F5AB78')
 const streamBlue=material('#42BDD8')
 const streamLight=material('#C5F2F1')
 const rockClay=material('#B89067')

 const roofShape=new T.Shape()
 roofShape.moveTo(-.5,0)
 roofShape.lineTo(.5,0)
 roofShape.lineTo(0,.5)
 roofShape.closePath()

 const cottageRoof=new T.ExtrudeGeometry(roofShape,{
   depth:1,
   bevelEnabled:true,
   bevelSize:.035,
   bevelThickness:.025,
   bevelSegments:2,
   steps:1
 })
 cottageRoof.translate(0,0,-.5)

 function cottage(
   g:T.Group,x:number,z:number,w:number,h:number,
   paint:T.Material
 ){
   mesh(g,box,paint,x,h/2,z,w,h,w*.83)

   mesh(g,cottageRoof,roof,
     x,h,z,w*1.18,h*.9,w*1.06
   )

   mesh(g,box,dark,
     x,h*.23,z+w*.42,
     w*.20,h*.46,.002
   )

   for(const side of [-1,1]){
     mesh(g,box,cream,
       x+side*w*.28,h*.64,z+w*.425,
       w*.22,h*.24,.0025
     )

     mesh(g,box,glass,
       x+side*w*.28,h*.64,z+w*.44,
       w*.14,h*.16,.0015
     )
   }

   mesh(g,box,roof,
     x+w*.26,h*1.34,z,
     w*.15,h*.35,w*.15
   )
 }

 function village(p:Pair){
   site(p,g=>{
     const paints=[
       coralHouse,yellowHouse,tealHouse,peachHouse
     ]

     for(let i=0;i<4;i++){
       cottage(g,
         (i%2-.5)*.045,
         (Math.floor(i/2)-.5)*.044,
         .032,
         .035+hash(i,p[0],p[1])*.014,
         paints[i]
       )
     }

     tree(g,-.052,.02,.041)
     tree(g,.047,-.03,.037)
     tree(g,.044,.045,.027)
   })
 }

 village([55,12])
 village([46.8,-71.2])
 village([-34.6,-58.4])

 // Small clay waterfalls built into miniature rock terraces.
 function waterfall(p:Pair){
   site(p,g=>{
     mesh(g,ball,rockClay,0,.008,0,.055,.017,.043)
     mesh(g,ball,rockClay,0,.025,-.019,.042,.026,.025)
     mesh(g,ball,leaf,0,.046,-.022,.039,.009,.022)

     mesh(g,ball,streamBlue,0,.009,.032,
       .027,.004,.019
     )

     for(let i=0;i<5;i++){
       const x=(i-2)*.005

       curve(g,i%2?streamLight:streamBlue,.0038,
         [x,.053,-.031],
         [x,.051,-.001],
         [x,.036,.011],
         [x,.015,.022],
         [x,.011,.033]
       )
     }

     tree(g,-.039,.004,.041)
     tree(g,.037,-.019,.046)
     tree(g,.041,.021,.030)

     for(let i=0;i<4;i++){
       mesh(g,ball,petal,
         -.034+i*.006,.012,.033,
         .004,.004,.004
       )
     }
   })
 }

 waterfall([-17.92,25.86])
 waterfall([-25.69,-54.44])

 // CANDY V10 — Tiny flowering gardens.

 const flowerCoral=material('#EF796E')
 const flowerGold=material('#FFCF55')
 const flowerPink=material('#F39BC2')

 for(const point of [
   [46.2,5.4],
   [43.7,11.3],
   [25.5,79.1],
   [34.7,135.5],
   [-8.4,114.8],
   [-33.8,150.7]
 ] as Pair[]){

   site(point,g=>{
     for(let i=0;i<7;i++){
       const a=i*2.399
       const r=.016+hash(i,point[0],point[1])*.023
       const x=Math.cos(a)*r
       const z=Math.sin(a)*r

       mesh(g,crown,i%2?leaf:lime,
         x,.005,z,.009,.007,.008
       )

       mesh(g,ball,
         [flowerCoral,flowerGold,flowerPink][i%3],
         x,.013,z,.004,.004,.004
       )
     }
   })
 }

 // One instanced draw per shared geometry. Keep multi-material ridges intact.

  // CANDY REFINEMENT 01B / Read-only landmark occlusion metadata.
  // Nothing is added to the scene, and none of its materials or models are changed.
  const markerOccluders:{bounds:T.Box3;parts:T.Box3[]}[]=[]
  function captureMarkerOccluders(group:T.Group){
    markerOccluders.length=0
    for(const site of group.children){
      const parts:T.Box3[]=[]
      const bounds=new T.Box3()
      site.traverse(o=>{
        if(!(o instanceof T.Mesh)||!o.visible)return
        const geo=o.geometry
        if(!geo.boundingBox)geo.computeBoundingBox()
        if(!geo.boundingBox||geo.boundingBox.isEmpty())return
        const box=geo.boundingBox.clone().applyMatrix4(o.matrixWorld)
        if(box.isEmpty())return
        // A very small margin protects the reduced marker's visual footprint.
        box.expandByScalar(.004)
        parts.push(box);bounds.union(box)
      })
      if(parts.length)markerOccluders.push({bounds,parts})
    }
  }
 function batch(group:T.Group){
   group.updateMatrixWorld(true)
    if(group===decor)captureMarkerOccluders(group)

   const buckets=new Map<T.BufferGeometry,T.Mesh<T.BufferGeometry,T.MeshStandardMaterial>[]>()
   const singles:T.Mesh[]=[]
   group.traverse(o=>{
     if(!(o instanceof T.Mesh))return
     if(Array.isArray(o.material)){singles.push(o);return}
     const list=buckets.get(o.geometry)??[]
     list.push(o);buckets.set(o.geometry,list)
   })
   const result=new T.Group()
   // Bake the full matrix (including shear) before grouping snow and rock.
   if(singles.length){
     const rocks:T.BufferGeometry[]=[],caps:T.BufferGeometry[]=[]
     for(const o of singles){
       const geo=o.geometry.applyMatrix4(o.matrixWorld)
       for(const part of geo.groups){
         const piece=geo.clone()
         piece.clearGroups()
         piece.setIndex(Array.from(geo.index!.array.slice(part.start,part.start+part.count)))
         if(part.materialIndex===0)caps.push(piece);else rocks.push(piece)
       }
       geo.dispose()
     }
     for(const parts of [rocks,caps]){
       const ridge=new T.Mesh(mergeGeometries(parts),parts===rocks?slate:ice)
       ridge.castShadow=ridge.receiveShadow=true;result.add(ridge)
       parts.forEach(part=>part.dispose())
     }
   }
   const strokes=new Map<T.Material,T.BufferGeometry[]>()
   for(const [geo,list] of buckets){
     if(geo instanceof T.TubeGeometry&&list.length===1){
       const o=list[0],parts=strokes.get(o.material)??[]
       parts.push(geo.applyMatrix4(o.matrixWorld));strokes.set(o.material,parts)
       continue
     }
     if(list.length===1){
       const o=list[0]
       o.matrix.copy(o.matrixWorld);o.matrixAutoUpdate=false
       result.add(o);continue
     }
     const mat=material('#ffffff');mat.side=list[0].material.side
     const instances=new T.InstancedMesh(geo,mat,list.length)
     list.forEach((o,i)=>{instances.setMatrixAt(i,o.matrixWorld);instances.setColorAt(i,o.material.color)})
     instances.castShadow=instances.receiveShadow=true
     result.add(instances)
   }
   for(const [mat,parts] of strokes){
     const merged=new T.Mesh(mergeGeometries(parts),mat)
     merged.castShadow=merged.receiveShadow=true;result.add(merged)
     parts.forEach(part=>part.dispose())
   }
   group.clear();group.add(result)
 }
 batch(decor)
 // Hide the backs of distant buildings beyond the limb, preserving silhouettes.
 decor.traverse(o=>{
   if(!(o instanceof T.Mesh))return
   const mat:T.MeshStandardMaterial=o.material=o.material.clone()
   mat.onBeforeCompile=shader=>{
     shader.vertexShader=shader.vertexShader.replace('#include <project_vertex>',`
       vec4 world=modelMatrix
       #ifdef USE_INSTANCING
         *instanceMatrix
       #endif
         *vec4(transformed,1.);
       float facing=dot(normalize(cameraPosition),normalize(world.xyz));
       world.xyz=mix(normalize(world.xyz)*.985,world.xyz,smoothstep(-.31,-.06,facing));
       vec4 mvPosition=viewMatrix*world;
       gl_Position=projectionMatrix*mvPosition;
     `)
   }
 })

 // CANDY V7 — Continuous clay cloud surfaces.

 const cloudMaterial=new T.MeshStandardMaterial({
   color:'#FFFCF5',
   roughness:.96,
   metalness:0,
   emissive:'#FFE7C7',
   emissiveIntensity:.17
 })

 function sculptCloud(seed:number){
   const geo=new T.SphereGeometry(1,48,32)
   const v=geo.attributes.position

   const lobes=[
     [0,-.018,0,.135,.057,.073],
     [-.112,.002,0,.062,.061,.062],
     [.112,.006,0,.068,.066,.065],
     [-.052,.058,0,.074,.082,.071],
     [.026,.078,0,.083,.098,.075],
     [.092,.037,0,.066,.074,.064],
     [0,-.018,.038,.086,.049,.060]
   ]

   function field(x:number,y:number,z:number){
     let d=10

     for(const [cx,cy,cz,rx,ry,rz] of lobes){
       const a=(x-cx)/rx
       const b=(y-cy)/ry
       const c=(z-cz)/rz

       const q=(
         Math.sqrt(a*a+b*b+c*c)-1
       )*Math.min(rx,ry,rz)

       const k=.012
       const h=Math.max(k-Math.abs(d-q),0)/k
       d=Math.min(d,q)-h*h*k*.25
     }

     return d
   }

   for(let i=0;i<v.count;i++){
     const dx=v.getX(i)
     const dy=v.getY(i)
     const dz=v.getZ(i)

     let lo=0,hi=.32

     for(let j=0;j<17;j++){
       const r=(lo+hi)*.5

       if(field(dx*r,dy*r,dz*r)<0)lo=r
       else hi=r
     }

     const r=(lo+hi)*.5

     v.setXYZ(
       i,dx*r*(.94+seed*.07),
       dy*r,dz*r
     )
   }

   geo.computeVertexNormals()
   return geo
 }

 const cloudShapes=[0,1,2].map(sculptCloud)

 const clouds=Array.from({length:12},(_,i)=>{
   const group=new T.Group()

   group.add(new T.Mesh(
     cloudShapes[i%3],cloudMaterial
   ))

   scene.add(group)

   return {
     group,
     lat:[48,-38,15,-22,62,-54][i%6],
     lon:i*137.51,
     rate:.38+.32*hash(i,6,2),
     size:.68+.36*hash(i,3,4)
   }
 })

 // Sculpted passenger aircraft (not a flat screen-space sticker).
 const plane=new T.Group();scene.add(plane)
 const fuselage=profile([[0,-.076],[.006,-.067],[.012,-.042],[.014,-.023],[.014,.049],[.012,.06],[.009,.067],[.005,.072],[0,.074]])
 mesh(plane,fuselage,white,0,0,0,1,1,1,0,-Math.PI/2)
 mesh(plane,ball,glass,.058,.006,0,.009,.006,.012)
 for(const sign of [-1,1]){
   const wing=new T.Shape()
   wing.moveTo(.022,0);wing.lineTo(-.026,.076);wing.lineTo(-.04,.078);wing.lineTo(-.022,.016);wing.lineTo(-.02,0);wing.closePath()
   mesh(plane,new T.ExtrudeGeometry(wing,{depth:.002,bevelEnabled:false}),white,0,-.003,0,1,1,1,0,0,sign*Math.PI/2)
   mesh(plane,box,blue,-.034,-.002,sign*.076,.024,.005,.011,sign*.5)
   mesh(plane,cyl,white,.003,-.010,sign*.041,.008,.024,.008,0,Math.PI/2)
   mesh(plane,cyl,glass,.015,-.010,sign*.041,.006,.002,.006,0,Math.PI/2)
   mesh(plane,box,white,-.056,.002,sign*.019,.021,.004,.034,-sign*.40)
   for(let i=0;i<12;i++)mesh(plane,ball,glass,-.036+i*.0074,.003,sign*.0135,.0016,.002,.001)
 }
 mesh(plane,box,blue,-.056,.018,0,.019,.036,.004,0,.48)
 mesh(plane,ball,gold,-.058,.024,0,.005,.005,.0025)
 // A small cruise ship, sitting on the ocean rather than floating off the globe.
 const ship=new T.Group();scene.add(ship)
 mesh(ship,ball,blue,0,.003,0,.051,.010,.017)
 mesh(ship,box,cream,0,.014,0,.071,.015,.024)
 mesh(ship,box,white,-.006,.026,0,.054,.010,.018)
 mesh(ship,box,white,-.016,.034,0,.031,.009,.015)
 for(let i=0;i<5;i++)for(const k of [-1,1])mesh(ship,box,glass,-.027+i*.012,.017,k*.0125,.006,.005,.0015)
 for(const y of [.021,.032])mesh(ship,box,gold,-.004,y,0,.068,.002,.027)
 for(let i=0;i<7;i++)mesh(ship,box,glass,-.028+i*.008,.027,.009,.005,.004,.002)
 mesh(ship,cyl,red,-.02,.045,0,.005,.014,.005)

 mesh(ship,cyl,cream,-.02,.052,0,
   .006,.003,.006
 )

 for(const k of [-1,1]){
   mesh(ship,box,tealHouse,
     -.004,.013,k*.012,
     .068,.003,.002
   )

   for(let i=0;i<4;i++){
     mesh(ship,ball,flowerGold,
       -.024+i*.014,.030,k*.011,
       .004,.004,.002
     )
   }
 }

 mesh(ship,ball,white,
   .028,.023,0,.012,.007,.009
 )

 mesh(ship,box,glass,
   .029,.025,.001,.012,.005,.012
 )
 batch(plane);plane.scale.setScalar(2.42)
 batch(ship);ship.scale.setScalar(2.25)
 const yacht=new T.Group()
 mesh(yacht,ball,brown,0,.004,0,.043,.009,.013)
 mesh(yacht,cyl,bronze,0,.043,0,.0016,.086,.0016)
 for(const k of [-1,1]){
   const sail=new T.PlaneGeometry(1,1,10,10),v=sail.attributes.position
   for(let i=0;i<v.count;i++){
     const t=v.getY(i)+.5,u=v.getX(i)+.5
     v.setXYZ(i,k*(.002+.035*u*(1-t)),.015+t*(k>0?.058:.07),.011*Math.sin(u*Math.PI)*(1-t))
   }
   sail.computeVertexNormals();mesh(yacht,sail,porcelain,0,0,0,1,1,1)
 }
 scene.add(yacht);yacht.scale.setScalar(1.6)
 const wakes=[ship,yacht].map(boat=>{
   const wake=new T.Group();scene.add(wake);wake.scale.copy(boat.scale)
   for(const k of [-1,1]){
     curve(wake,streamLight,.0018,
       [.024,.004,k*.009],
       [-.005,.005,k*.014],
       [-.035,.003,k*.023],
       [-.063,.001,k*.034]
     )

     curve(wake,ice,.0009,
       [-.029,.004,k*.009],
       [-.052,.003,k*.014],
       [-.078,.001,k*.022]
     )
   }
   return wake
 })
 function sail(boat:T.Group,lat:number,lon:number){
   const n=normal([lat,lon]),east=normal([0,lon+90])
   boat.position.copy(n).multiplyScalar(1.014)
   boat.quaternion.setFromRotationMatrix(new T.Matrix4().makeBasis(east,n,east.clone().cross(n)))
   const wake=wakes[boat===ship?0:1]
   wake.position.copy(n);wake.quaternion.copy(boat.quaternion)
   boat.rotateX(-1.38+.04*Math.sin(elapsed*1.6))
 }
 let elapsed=0,lastSize=0,lastRadius=0,lastView=''
 const forward=new T.Vector3(),right=new T.Vector3(),up=new T.Vector3()
 function render(view:Pair,radius:number,size:number,dt:number){
   if(size<1)return
   const signature=`${view[0]}:${view[1]}:${radius}:${size}`
   if(!dt&&signature===lastView)return
   lastView=signature
   elapsed+=dt
   const dpr=Math.min(2,1320/size,Math.max(1.5,window.devicePixelRatio||1))
   if(lastSize!==size){renderer.setPixelRatio(dpr);renderer.setSize(size,size,false);lastSize=size}
   if(lastRadius!==radius){camera.left=-1/radius;camera.right=1/radius;camera.top=1/radius;camera.bottom=-1/radius;camera.updateProjectionMatrix();lastRadius=radius}
   const [lat,lon]=view.map(v=>v*rad)
   forward.copy(normal(view));right.set(-Math.sin(lon),0,-Math.cos(lon));up.set(-Math.sin(lat)*Math.cos(lon),Math.cos(lat),Math.sin(lat)*Math.sin(lon))
   camera.position.copy(forward).multiplyScalar(5);camera.up.copy(up);camera.lookAt(0,0,0)
   key.position.copy(forward).multiplyScalar(3.0).addScaledVector(up,3.6).addScaledVector(right,-3.2)
   fill.position.copy(forward).multiplyScalar(2).addScaledVector(right,3)
   rim.position.copy(forward).multiplyScalar(-2).addScaledVector(up,3).addScaledVector(right,2)
   for(const {group,lat,lon,rate,size} of clouds){
     const direction=normal([lat,lon+elapsed*rate])
     const facing=direction.dot(forward)

     group.position.copy(direction)
       .multiplyScalar(1.09)

     group.quaternion.copy(camera.quaternion)

     const visibility=
       smooth(-.48,-.23,facing)
       *(1-smooth(.24,.66,facing))

     group.scale.setScalar(
       size*Math.max(.001,visibility)
     )

     group.visible=visibility>.02
   }

   sail(ship,-24,68+6*Math.sin(elapsed*.07))
   sail(yacht,-12,88+5*Math.sin(elapsed*.09))
   const phase=elapsed*.105
   const along=normal([-5,60]),east=normal([0,150])
   const climb=normal([85,60])
   east.multiplyScalar(.97).addScaledVector(climb,.243).normalize()
   const n=along.clone().multiplyScalar(Math.cos(phase)).addScaledVector(east,Math.sin(phase))
   const tangent=east.multiplyScalar(Math.cos(phase)).addScaledVector(along,-Math.sin(phase))
   plane.position.copy(n).multiplyScalar(1.14)
   const axis=new T.Vector3().crossVectors(tangent,n).normalize()
   plane.quaternion.setFromRotationMatrix(new T.Matrix4().makeBasis(tangent,n,axis))
   plane.rotateX(-1.42)
   renderer.render(scene,camera)
 }
 function dispose(){
   const gs=new Set<T.BufferGeometry>(),ms=new Set<T.Material>()
   scene.traverse(o=>{if(o instanceof T.InstancedMesh)o.dispose();if(o instanceof T.Sprite)ms.add(o.material);if(o instanceof T.Mesh){gs.add(o.geometry);for(const m of Array.isArray(o.material)?o.material:[o.material])ms.add(m)}})
   // Cloud resources are disposed by scene traversal.
   gs.forEach(g=>g.dispose());ms.forEach(m=>m.dispose());key.shadow.map?.dispose();renderer.dispose()
 }

  const markerRay=new T.Raycaster(),markerNdc=new T.Vector2(),markerAnchor=new T.Vector3(),markerProjected=new T.Vector3(),markerHit=new T.Vector3(),markerDelta=new T.Vector3()
  function markerOccluded(p:Pair){
    // Compare a geographic surface anchor with foreground landmark geometry
    // using the very same orthographic camera that renders the diorama.
    markerAnchor.copy(normal(p)).multiplyScalar(surfaceRadius(p)+.016)
    markerProjected.copy(markerAnchor).project(camera)
    markerNdc.set(markerProjected.x,markerProjected.y)
    markerRay.setFromCamera(markerNdc,camera)
    const ray=markerRay.ray
    const anchorDepth=markerDelta.copy(markerAnchor).sub(ray.origin).dot(ray.direction)
    for(const site of markerOccluders){
      if(!ray.intersectBox(site.bounds,markerHit))continue
      if(markerDelta.copy(markerHit).sub(ray.origin).dot(ray.direction)>anchorDepth-.009)continue
      for(const part of site.parts){
        if(ray.intersectBox(part,markerHit)&&markerDelta.copy(markerHit).sub(ray.origin).dot(ray.direction)<anchorDepth-.009)return true
      }
    }
    return false
  }
  return {render,surfaceRadius,dispose,markerOccluded}

}
