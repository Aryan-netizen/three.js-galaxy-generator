import './style.css'
import * as THREE from 'three'
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js'
import * as dat from 'lil-gui'

/**
 * Base
 */
// Debug
const gui = new dat.GUI()

// Canvas
const canvas = document.querySelector('canvas.webgl')

// Scene
const scene = new THREE.Scene()

/**
 * Textures
 */
const textureLoader = new THREE.TextureLoader()
const shape=textureLoader.load("/textures/particles/11.png")
/**
 * Test cube
 */
const parameter = {}
parameter.count=500000
parameter.size=0.02
parameter.radius=5
parameter.branches=5
parameter.spin=3
parameter.randomness=0.2
parameter.randomnessPower=3
parameter.innerColor='#ff6030'
parameter.outerColor='#1b3984'

let particleGeo=null;
let particleMaterial=null;
let particle=null;

const galaxyGenerator=()=>{
    if(particle!=null){
        particleGeo.dispose()
        particleMaterial.dispose()
        scene.remove(particle)
    }
    particleGeo= new THREE.BufferGeometry();
    const insideColor= new THREE.Color(parameter.innerColor)
    const outerColor= new THREE.Color(parameter.outerColor)

    const postion= new Float32Array(parameter.count*3);
    const color= new Float32Array(parameter.count*3);

    for(let i=0;i<parameter.count;i++){
        const i3=i*3;
        const radius=Math.random()*parameter.radius
        const spinAngle=radius*parameter.spin
        const branchAngle=(i%parameter.branches)/parameter.branches * Math.PI*2

        const randomX=Math.pow(Math.random(),parameter.randomnessPower)*(Math.random()<0.5?1:-1)
        const randomY=Math.pow(Math.random(),parameter.randomnessPower)*(Math.random()<0.5?1:-1)
        const randomZ=Math.pow(Math.random(),parameter.randomnessPower)*(Math.random()<0.5?1:-1)

        
        postion[i3]=Math.cos(branchAngle+spinAngle)*radius + randomX
        postion[i3+1]=randomY
        postion[i3+2]=Math.sin(branchAngle+spinAngle)*radius + randomZ

        const mixedColor = insideColor.clone()
        mixedColor.lerp(outerColor, radius/parameter.radius)

        color[i3]=mixedColor.r
        color[i3+1]=mixedColor.g
        color[i3+2]=mixedColor.b
    }
    particleGeo.setAttribute('position',new THREE.BufferAttribute(postion,3))
    particleGeo.setAttribute('color',new THREE.BufferAttribute(color,3))
    particleMaterial=new THREE.PointsMaterial(
        {
            size:parameter.size,
            sizeAttenuation:true,
            transparent:true,
            alphaMap:shape,
            depthWrite:false,
            blending: THREE.AdditiveBlending,
            vertexColors:true
        }
    );
    particle= new THREE.Points(particleGeo,particleMaterial);
    scene.add(particle)
}
galaxyGenerator();

gui.add(parameter,'count').min(100).max(1000000).step(100).onFinishChange(galaxyGenerator)
gui.add(parameter,'size').min(0.001).max(0.1).step(0.001).onFinishChange(galaxyGenerator)
gui.add(parameter,'radius').min(0.01).max(20).step(0.01).onFinishChange(galaxyGenerator)
gui.add(parameter,'branches').min(2).max(20).step(1).onFinishChange(galaxyGenerator)
gui.add(parameter,'spin').min(-5).max(5).step(0.001).onFinishChange(galaxyGenerator)
gui.add(parameter,'randomness').min(0).max(2).step(0.001).onFinishChange(galaxyGenerator)
gui.add(parameter,'randomnessPower').min(1).max(10).step(0.001).onFinishChange(galaxyGenerator)
gui.addColor(parameter,'innerColor').onFinishChange(galaxyGenerator)
gui.addColor(parameter,'outerColor').onFinishChange(galaxyGenerator)
/**
 * Sizes
 */
const sizes = {
    width: window.innerWidth,
    height: window.innerHeight
}

window.addEventListener('resize', () =>
{
    // Update sizes
    sizes.width = window.innerWidth
    sizes.height = window.innerHeight

    // Update camera
    camera.aspect = sizes.width / sizes.height
    camera.updateProjectionMatrix()

    // Update renderer
    renderer.setSize(sizes.width, sizes.height)
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2))
})

/**
 * Camera
 */
// Base camera
const camera = new THREE.PerspectiveCamera(75, sizes.width / sizes.height, 0.1, 100)
camera.position.z = 3
scene.add(camera)

// Controls
const controls = new OrbitControls(camera, canvas)
controls.enableDamping = true

/**
 * Renderer
 */
const renderer = new THREE.WebGLRenderer({
    canvas: canvas
})
renderer.setSize(sizes.width, sizes.height)
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2))

/**
 * Animate
 */
const clock = new THREE.Clock()

const tick = () =>
{
    const elapsedTime = clock.getElapsedTime()
    // for(let i=0;i<count;i++){
    //     const i3=i*3;
    //     const x=particleGeo.attributes.position.array[i3];
    //     particleGeo.attributes.position.array[i3+1]=Math.sin(elapsedTime+x)
    // }
    // // Update controls
    // particleGeo.attributes.position.needsUpdate = true

    particle.rotation.y=elapsedTime
    particle.rotation.x=elapsedTime*0.2
    particle.rotation.z=elapsedTime*0.5

    


    controls.update()

    // Render
    renderer.render(scene, camera)

    // Call tick again on the next frame
    window.requestAnimationFrame(tick)
}

tick()