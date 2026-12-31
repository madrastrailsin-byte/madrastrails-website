
import * as THREE from 'three'

const palettes = [
  ['#CE4935','#EFB94D','#F7DFC0'],
  ['#D77B90','#F4CEB6','#B94764'],
  ['#277C83','#E8C16B','#315A88'],
  ['#759A4B','#E7CF83','#477C66'],
  ['#86659D','#E7A458','#F3D9BB']
]

export function renderHolidayBalloons(root: HTMLElement) {
  let renderer: THREE.WebGLRenderer

  try {
    renderer = new THREE.WebGLRenderer({
      alpha: true,
      antialias: true,
      preserveDrawingBuffer: true
    })
  } catch {
    return
  }

  renderer.setSize(280,420,false)
  renderer.setClearColor(0,0)
  renderer.outputColorSpace = THREE.SRGBColorSpace
  renderer.toneMapping = THREE.ACESFilmicToneMapping
  renderer.toneMappingExposure = 1.1

  const camera = new THREE.OrthographicCamera(
    -.95,.95,1.425,-1.425,.1,50
  )
  camera.position.set(2.6,.8,7)
  camera.lookAt(0,.1,0)

  try {
    root.querySelectorAll<HTMLCanvasElement>('canvas:not([data-holiday-cloud])').forEach((canvas,i) => {
      const scene = new THREE.Scene()
      const model = new THREE.Group()
      scene.add(model)

      scene.add(new THREE.HemisphereLight('#FFF3DC','#806044',1.5))

      const light = new THREE.DirectionalLight('#FFF2D6',2.7)
      light.position.set(-3,5,4)
      scene.add(light)

      const fill = new THREE.DirectionalLight('#DAE8FF',.65)
      fill.position.set(4,1,-2)
      scene.add(fill)

      const profile = new THREE.SplineCurve([
        new THREE.Vector2(.13,-.49),
        new THREE.Vector2(.29,-.28),
        new THREE.Vector2(.52,.02),
        new THREE.Vector2(.72,.38),
        new THREE.Vector2(.75,.65),
        new THREE.Vector2(.65,.92),
        new THREE.Vector2(.39,1.14),
        new THREE.Vector2(0,1.22)
      ]).getPoints(64)

      const palette = palettes[i % palettes.length]

      for(let panel=0;panel<12;panel++){
        const geometry = new THREE.LatheGeometry(
          profile,16,panel*Math.PI/6,Math.PI/6
        )

        const pos = geometry.attributes.position

        for(let k=0;k<pos.count;k++){
          const x=pos.getX(k)
          const z=pos.getZ(k)
          const theta=Math.atan2(x,z)
          const bulge=1-.028*Math.cos(theta*12)
          pos.setX(k,x*bulge)
          pos.setZ(k,z*bulge)
        }

        pos.needsUpdate=true
        geometry.computeVertexNormals()

        model.add(new THREE.Mesh(
          geometry,
          new THREE.MeshStandardMaterial({
            color:palette[panel%3],
            roughness:.68,
            metalness:0
          })
        ))
      }

      const wicker = new THREE.MeshStandardMaterial({
        color:'#B17A42',roughness:.88
      })

      const trim = new THREE.MeshStandardMaterial({
        color:'#E4B97C',roughness:.78
      })

      const rope = new THREE.MeshStandardMaterial({
        color:'#806343',roughness:.95
      })

      function box(
        w:number,h:number,d:number,
        x:number,y:number,z:number,
        material:THREE.Material
      ){
        const mesh=new THREE.Mesh(
          new THREE.BoxGeometry(w,h,d),material
        )
        mesh.position.set(x,y,z)
        model.add(mesh)
      }

      box(.36,.25,.31,0,-.98,0,wicker)
      box(.39,.045,.34,0,-.85,0,trim)
      box(.38,.035,.33,0,-1.11,0,trim)

      for(let row=0;row<5;row++){
        const y=-1.08+row*.047
        box(.36,.015,.014,0,y,.16,trim)
        box(.36,.015,.014,0,y,-.16,trim)
        box(.014,.015,.31,.185,y,0,trim)
        box(.014,.015,.31,-.185,y,0,trim)
      }

      for(let col=0;col<7;col++){
        const x=-.15+col*.05
        box(.013,.22,.015,x,-.98,.167,wicker)
        box(.013,.22,.015,x,-.98,-.167,wicker)
      }

      for(const x of [-1,1]){
        for(const z of [-1,1]){
          const start=new THREE.Vector3(x*.09,-.48,z*.09)
          const end=new THREE.Vector3(x*.16,-.84,z*.13)
          const delta=end.clone().sub(start)

          const line=new THREE.Mesh(
            new THREE.CylinderGeometry(.009,.009,delta.length(),8),
            rope
          )

          line.position.copy(start.clone().add(end).multiplyScalar(.5))
          line.quaternion.setFromUnitVectors(
            new THREE.Vector3(0,1,0),delta.normalize()
          )
          model.add(line)
        }
      }

      model.rotation.z=i%2===0?-.07:.06
      model.rotation.y=i*.36

      renderer.render(scene,camera)

      const ctx=canvas.getContext('2d')
      if(ctx){
        ctx.drawImage(renderer.domElement,0,0)
        canvas.dataset.ready='true'
      }

      scene.traverse(object=>{
        if(object instanceof THREE.Mesh){
          object.geometry.dispose()
          const materials=Array.isArray(object.material)
            ? object.material : [object.material]
          materials.forEach(material=>material.dispose())
        }
      })
    })

    renderer.setSize(360,160,false)

    const cloudCamera = new THREE.OrthographicCamera(
      -2.25,2.25,1,-1,.1,30
    )
    cloudCamera.position.set(0,1.3,7)
    cloudCamera.lookAt(0,0,0)

    root.querySelectorAll<HTMLCanvasElement>(
      '[data-holiday-cloud]'
    ).forEach((canvas,i) => {
      const scene = new THREE.Scene()
      const model = new THREE.Group()
      scene.add(model)

      scene.add(new THREE.HemisphereLight(
        '#FFFAEF','#C3AF92',1.7
      ))

      const light = new THREE.DirectionalLight('#FFF1DB',2.5)
      light.position.set(-3,5,4)
      scene.add(light)

      const fill = new THREE.DirectionalLight('#DDEEFF',.65)
      fill.position.set(3,2,-3)
      scene.add(fill)

      const geometry = new THREE.SphereGeometry(1,40,32)

      const material = new THREE.MeshStandardMaterial({
        color:'#FFF5E3',
        roughness:.86,
        metalness:0
      })

      const puffs = [
        [-1.15,-.13,0,.67,.38,.55],
        [-.55,.17,-.05,.72,.65,.65],
        [.12,.25,-.1,.76,.73,.7],
        [.78,.07,0,.66,.54,.6],
        [1.26,-.16,.1,.52,.33,.45],
        [-.5,-.25,.35,.9,.34,.5],
        [.55,-.25,.35,.95,.34,.5]
      ]

      puffs.forEach(([x,y,z,sx,sy,sz])=>{
        const puff = new THREE.Mesh(geometry,material)
        puff.position.set(x,y,z)
        puff.scale.set(sx,sy,sz)
        model.add(puff)
      })

      model.rotation.y = (i-1)*.25

      renderer.render(scene,cloudCamera)

      const ctx = canvas.getContext('2d')
      if(ctx){
        ctx.clearRect(0,0,360,160)
        ctx.drawImage(renderer.domElement,0,0,360,160)
        canvas.dataset.ready='true'
      }

      geometry.dispose()
      material.dispose()
    })
  } finally {
    renderer.dispose()
    renderer.forceContextLoss()
  }
}
