
import * as THREE from 'three'

export function renderCalendarProps(
    root: HTMLElement,
    classes: {ring:string; coffee:string; camera:string}
) {
    let renderer: THREE.WebGLRenderer

    try {
        renderer = new THREE.WebGLRenderer({
            alpha:true,
            antialias:true,
            preserveDrawingBuffer:true
        })
    } catch {
        return
    }

    renderer.setClearColor(0,0)
    renderer.outputColorSpace = THREE.SRGBColorSpace
    renderer.toneMapping = THREE.ACESFilmicToneMapping
    renderer.toneMappingExposure = 1.15

    const cleanup: (()=>void)[] = []

    function render(el:HTMLElement, kind:string) {
        const scene = new THREE.Scene()
        const model = new THREE.Group()
        scene.add(model)

        scene.add(new THREE.HemisphereLight(
            '#FFF6E8','#8F7863',1.8
        ))

        const light = new THREE.DirectionalLight('#FFF0D2',3.2)
        light.position.set(-3,5,5)
        scene.add(light)

        const rim = new THREE.DirectionalLight('#E4F4FF',1.3)
        rim.position.set(4,2,-3)
        scene.add(rim)

        const mat = (color:string, metalness=0, roughness=.45) =>
            new THREE.MeshStandardMaterial({
                color,metalness,roughness
            })

        const brass = mat('#C59642',.55,.24)
        const gold = mat('#E6BC68',.38,.28)
        const cream = mat('#F6E5C8',0,.48)
        const teal = mat('#216C66',.08,.48)
        const dark = mat('#172B30',.15,.3)

        function mesh(
            g:THREE.BufferGeometry,
            m:THREE.Material,
            x=0,y=0,z=0
        ){
            const obj = new THREE.Mesh(g,m)
            obj.position.set(x,y,z)
            model.add(obj)
            return obj
        }

        function roundedBox(
            w:number,h:number,d:number,
            m:THREE.Material,x=0,y=0,z=0
        ){
            const r = Math.min(.08,w/5,h/5,d/4)
            const s = new THREE.Shape()

            s.moveTo(-w/2+r,-h/2)
            s.lineTo(w/2-r,-h/2)
            s.quadraticCurveTo(w/2,-h/2,w/2,-h/2+r)
            s.lineTo(w/2,h/2-r)
            s.quadraticCurveTo(w/2,h/2,w/2-r,h/2)
            s.lineTo(-w/2+r,h/2)
            s.quadraticCurveTo(-w/2,h/2,-w/2,h/2-r)
            s.lineTo(-w/2,-h/2+r)
            s.quadraticCurveTo(-w/2,-h/2,-w/2+r,-h/2)

            const g = new THREE.ExtrudeGeometry(s,{
                depth:d,
                bevelEnabled:true,
                bevelSize:r/2,
                bevelThickness:r/2,
                bevelSegments:4,
                steps:1
            })

            g.translate(0,0,-d/2)
            return mesh(g,m,x,y,z)
        }

        let width=2.4,height=1.8

        if(kind==='ring'){
            width=1.35
            height=1.8

            const ring=mesh(
                new THREE.TorusGeometry(.49,.115,32,80),
                brass
            )

            ring.scale.set(.78,1.12,1)
            ring.rotation.y=.5
            ring.rotation.z=-.06
        }

        if(kind==='coffee'){
            width=1.85
            height=1.65

            const profile = [
                [.22,-.42],[.30,-.40],[.34,-.32],
                [.36,.15],[.40,.43],[.39,.48],
                [.34,.48],[.31,.39],[.29,-.28],
                [.22,-.34]
            ].map(([x,y])=>new THREE.Vector2(x,y))

            mesh(new THREE.LatheGeometry(profile,80),brass)

            const lip=mesh(
                new THREE.TorusGeometry(.37,.025,20,80),
                gold,0,.46,0
            )
            lip.rotation.x=Math.PI/2

            mesh(
                new THREE.CylinderGeometry(.33,.33,.015,64),
                mat('#69351A',0,.22),0,.36,0
            )

            mesh(
                new THREE.CylinderGeometry(.57,.43,.12,80),
                brass,0,-.49,0
            )

            const saucer=mesh(
                new THREE.TorusGeometry(.53,.055,24,80),
                gold,0,-.43,0
            )
            saucer.rotation.x=Math.PI/2
        }

        if(kind==='camera'){
            width=2.5
            height=1.9

            roundedBox(1.7,.96,.44,teal)
            roundedBox(1.71,.25,.45,cream,0,.37,0)
            roundedBox(1.71,.12,.45,cream,0,-.43,0)

            function lens(
                radius:number,depth:number,
                z:number,m:THREE.Material
            ){
                const obj=mesh(
                    new THREE.CylinderGeometry(
                        radius,radius,depth,64
                    ),m,.17,-.04,z
                )
                obj.rotation.x=Math.PI/2
            }

            lens(.38,.16,.29,brass)
            lens(.32,.18,.40,dark)
            lens(.29,.045,.51,gold)
            lens(.245,.045,.55,dark)

            const glass=mesh(
                new THREE.SphereGeometry(1,40,28),
                mat('#244E61',.2,.08),
                .17,-.04,.59
            )
            glass.scale.set(.225,.225,.065)

            const shine=mesh(
                new THREE.SphereGeometry(1,24,16),
                mat('#A3D2DA',.05,.18),
                .10,.04,.645
            )
            shine.scale.set(.045,.065,.012)

            roundedBox(.28,.13,.03,dark,-.50,.35,.25)
            roundedBox(.21,.11,.04,cream,.49,.35,.26)

            mesh(
                new THREE.CylinderGeometry(.11,.11,.08,32),
                brass,.51,.55,0
            )

            mesh(
                new THREE.CylinderGeometry(.14,.14,.08,32),
                dark,-.45,.55,0
            )

            model.rotation.y=-.27
            model.rotation.z=.07
        }

        const camera=new THREE.OrthographicCamera(
            -width/2,width/2,height/2,-height/2,.1,30
        )

        camera.position.set(
            kind==='ring'?0:2,
            kind==='ring'?0:1.8,
            7
        )
        camera.lookAt(0,0,0)

        renderer.setSize(
            320,Math.round(320*height/width),false
        )

        renderer.render(scene,camera)

        const canvas=document.createElement('canvas')
        canvas.width=renderer.domElement.width
        canvas.height=renderer.domElement.height
        canvas.setAttribute('aria-hidden','true')

        const ctx=canvas.getContext('2d')

        if(ctx){
            ctx.drawImage(renderer.domElement,0,0)
            el.appendChild(canvas)
            el.dataset.propReady='true'

            cleanup.push(()=>{
                canvas.remove()
                delete el.dataset.propReady
            })
        }

        scene.traverse(obj=>{
            if(obj instanceof THREE.Mesh)
                obj.geometry.dispose()
        })

        scene.traverse(obj=>{
            if(obj instanceof THREE.Mesh){
                const materials=Array.isArray(obj.material)
                    ?obj.material:[obj.material]
                materials.forEach(m=>m.dispose())
            }
        })
    }

    try {
        for(const kind of ['ring','coffee','camera'] as const){
            root.querySelectorAll<HTMLElement>(
                '.'+classes[kind]
            ).forEach(el=>render(el,kind))
        }
    } finally {
        renderer.dispose()
        renderer.forceContextLoss()
    }

    return ()=>{
        cleanup.forEach(fn=>fn())
    }
}
