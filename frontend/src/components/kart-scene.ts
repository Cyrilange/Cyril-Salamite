import {
  BoxGeometry, BufferGeometry, CatmullRomCurve3, CylinderGeometry, DirectionalLight, DoubleSide,
  Float32BufferAttribute, Group, HemisphereLight, Mesh, MeshLambertMaterial,
  OrthographicCamera, Scene, SphereGeometry, Vector3, WebGLRenderer,
} from 'three'
import type { SectionId } from '../sections'

const track = new CatmullRomCurve3([
  new Vector3(-3.3, 0, 1.65),
  new Vector3(-0.85, 0, 1.75),
  new Vector3(1.9, 0, 1.55),
  new Vector3(2.95, 0, 0.1),
  new Vector3(2.15, 0, -1.65),
  new Vector3(-0.2, 0, -1.75),
  new Vector3(-3.05, 0, -1.7),
])

const stops: Record<SectionId, number> = { about: 0.09, experience: 0.46, projects: 0.89 }
const paint = { navy: 0x182637, blue: 0x486f98, coral: 0xf17861, paper: 0xf6e8d7, steel: 0x8aa2b9 }

function ribbon(width: number, offset: number, height: number, color: number) {
  const coordinates: number[] = []
  const faces: number[] = []
  const steps = 80
  for (let index = 0; index <= steps; index++) {
    const point = track.getPointAt(index / steps)
    const tangent = track.getTangentAt(index / steps)
    for (const edge of [offset - width / 2, offset + width / 2]) {
      coordinates.push(point.x + tangent.z * edge, height, point.z - tangent.x * edge)
    }
    const start = index * 2
    if (index < steps) faces.push(start, start + 1, start + 2, start + 1, start + 3, start + 2)
  }

  const geometry = new BufferGeometry()
  geometry.setAttribute('position', new Float32BufferAttribute(coordinates, 3))
  geometry.setIndex(faces)
  geometry.computeVertexNormals()
  return new Mesh(geometry, new MeshLambertMaterial({ color, side: DoubleSide }))
}

function kart() {
  const car = new Group()
  const box = (width: number, height: number, length: number, color: number, y: number, z: number) => {
    const mesh = new Mesh(new BoxGeometry(width, height, length), new MeshLambertMaterial({ color }))
    mesh.position.set(0, y, z)
    car.add(mesh)
  }

  box(0.78, 0.16, 1.23, paint.navy, 0.23, 0)
  box(0.65, 0.23, 0.62, paint.coral, 0.34, 0.31)
  box(0.32, 0.025, 0.48, paint.paper, 0.46, 0.34)
  box(0.52, 0.27, 0.38, paint.blue, 0.41, -0.37)

  const driver = new Mesh(new SphereGeometry(0.27, 16, 12), new MeshLambertMaterial({ color: paint.paper }))
  driver.scale.set(0.86, 1, 0.93)
  driver.position.set(0, 0.76, -0.15)
  car.add(driver)

  const visor = new Mesh(new SphereGeometry(0.18, 14, 8), new MeshLambertMaterial({ color: paint.navy }))
  visor.scale.set(1, 0.57, 0.32)
  visor.position.set(0, 0.77, 0.073)
  car.add(visor)

  const wheel = new CylinderGeometry(0.21, 0.21, 0.17, 16)
  const tire = new MeshLambertMaterial({ color: 0x14202d })
  const hub = new CylinderGeometry(0.089, 0.089, 0.18, 10)
  const metal = new MeshLambertMaterial({ color: paint.steel })
  for (const x of [-0.46, 0.46]) {
    for (const z of [-0.43, 0.44]) {
      const axle = new Group()
      axle.add(new Mesh(wheel, tire), new Mesh(hub, metal))
      axle.rotation.z = Math.PI / 2
      axle.position.set(x, 0.215, z)
      car.add(axle)
    }
  }

  return car
}

export function createKartScene(canvas: HTMLCanvasElement) {
  const context = canvas.getContext('webgl2', { alpha: true, antialias: true })
  if (!context) return null

  const renderer = new WebGLRenderer({ canvas, context })
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2))

  const scene = new Scene()
  const camera = new OrthographicCamera(-5, 5, 5, -5, 0.1, 40)
  camera.position.set(7.5, 8.5, 10.5)
  camera.lookAt(0, 0, 0)

  const light = new DirectionalLight(0xfff0e2, 2.1)
  light.position.set(-5, 9, 6)
  scene.add(light, new HemisphereLight(0xe4f0ff, 0x354455, 2.1))

  const deck = new Mesh(new BoxGeometry(8.35, 0.35, 5.85), new MeshLambertMaterial({ color: 0x445d77 }))
  deck.position.y = -0.24
  scene.add(deck, ribbon(1.4, 0, 0, 0x25394f), ribbon(0.035, -0.62, 0.012, paint.paper), ribbon(0.045, 0.62, 0.012, paint.coral))

  const checkpoints = Object.entries(stops).map(([id, offset]) => {
    const point = track.getPointAt(offset)
    const tangent = track.getTangentAt(offset)
    const pin = new Mesh(
      new CylinderGeometry(0.09, 0.12, 0.38, 12),
      new MeshLambertMaterial({ color: paint.steel }),
    )
    pin.position.set(point.x + tangent.z, 0.18, point.z - tangent.x)
    scene.add(pin)
    return { id, pin }
  })

  const car = kart()
  scene.add(car)

  const motion = window.matchMedia('(prefers-reduced-motion: reduce)')
  let progress = stops.about
  let destination: SectionId = 'about'
  let frame = 0
  let startTime = 0
  let travelFrom: number = progress
  let initialized = false
  let direction = 1

  const renderCar = () => {
    const tangent = track.getTangentAt(progress).multiplyScalar(direction)
    car.position.copy(track.getPointAt(progress))
    car.rotation.y = Math.atan2(tangent.x, tangent.z)
    renderer.render(scene, camera)
  }

  const resize = () => {
    const { width, height } = canvas.getBoundingClientRect()
    if (!width || !height) return
    const aspect = width / height
    const halfHeight = Math.max(4.15, 5.35 / aspect)
    camera.left = -halfHeight * aspect
    camera.right = halfHeight * aspect
    camera.top = halfHeight
    camera.bottom = -halfHeight
    camera.updateProjectionMatrix()
    renderer.setSize(width, height, false)
    renderCar()
  }

  const observer = new ResizeObserver(resize)
  observer.observe(canvas)
  resize()

  const animate = (now: number) => {
    const elapsed = Math.min((now - startTime) / 760, 1)
    progress = travelFrom + (stops[destination] - travelFrom) * (1 - (1 - elapsed) ** 3)
    renderCar()
    if (elapsed < 1) {
      frame = requestAnimationFrame(animate)
    } else {
      canvas.dataset.stop = destination
    }
  }

  return {
    moveTo(section: SectionId) {
      cancelAnimationFrame(frame)
      destination = section
      for (const { id, pin } of checkpoints) {
        pin.material.color.setHex(id === section ? paint.coral : paint.steel)
      }

      const remaining = stops[section] - progress
      if (remaining !== 0) direction = Math.sign(remaining)

      if (!initialized || motion.matches || remaining === 0) {
        progress = stops[section]
        canvas.dataset.stop = section
        renderCar()
      } else {
        travelFrom = progress
        startTime = performance.now()
        frame = requestAnimationFrame(animate)
      }
      initialized = true
    },
    dispose() {
      cancelAnimationFrame(frame)
      observer.disconnect()
      const geometries = new Set<BufferGeometry>()
      const materials = new Set<MeshLambertMaterial>()
      scene.traverse((object) => {
        if (object instanceof Mesh) {
          geometries.add(object.geometry)
          materials.add(object.material)
        }
      })
      geometries.forEach((geometry) => geometry.dispose())
      materials.forEach((material) => material.dispose())
      renderer.dispose()
    },
  }
}
