import {
  BoxGeometry, BufferGeometry, CatmullRomCurve3, CircleGeometry, Color, ConeGeometry,
  CylinderGeometry, DirectionalLight, DoubleSide, Float32BufferAttribute, Group, HemisphereLight,
  InstancedMesh, MathUtils, Mesh, MeshLambertMaterial, Object3D, OrthographicCamera, PlaneGeometry,
  Scene, SphereGeometry, Vector3, WebGLRenderer,
} from 'three'
import { sections, type MapPositions, type SectionId } from '../sections'

const track = new CatmullRomCurve3([
  new Vector3(-6.25, 0, 1.7),
  new Vector3(-4.6, 0, 3.65),
  new Vector3(-1, 0, 3.25),
  new Vector3(2.8, 0, 4.1),
  new Vector3(5.85, 0, 2.45),
  new Vector3(6.6, 0, -0.5),
  new Vector3(4.5, 0, -3.1),
  new Vector3(1.2, 0, -3.7),
  new Vector3(-1.6, 0, -2.35),
  new Vector3(-4.4, 0, -3.1),
  new Vector3(-6.45, 0, -1.65),
], true)

const stops: Record<SectionId, number> = { about: 0.16, experience: 0.47, projects: 0.79 }
const paint = { navy: 0x182637, blue: 0x486f98, coral: 0xf17861, paper: 0xf6e8d7, steel: 0x8aa2b9 }

function ribbon(width: number, offset: number, height: number, color: number) {
  const coordinates: number[] = []
  const faces: number[] = []
  const steps = 144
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

function landscape(scene: Scene) {
  const ground = new Mesh(new PlaneGeometry(120, 120), new MeshLambertMaterial({ color: 0x687d83 }))
  ground.rotation.x = -Math.PI / 2
  ground.position.y = -0.075
  scene.add(ground)

  const lake = new Mesh(new CircleGeometry(1, 42), new MeshLambertMaterial({ color: 0x577e98 }))
  lake.rotation.x = -Math.PI / 2
  lake.rotation.z = 0.24
  lake.scale.set(2.6, 1.28, 1)
  lake.position.set(1.4, -0.06, 0.35)
  scene.add(lake)

  const route = track.getPoints(128)
  const treePlots: Array<{ x: number; z: number; height: number }> = []
  for (let column = -12; column <= 12; column++) {
    for (let row = -9; row <= 9; row++) {
      const noise = Math.sin(column * 23.7 + row * 67.2)
      if (noise < -0.18) continue
      const x = column * 1.32 + noise * 0.46
      const z = row * 1.19 + Math.cos(column * 41 - row * 17) * 0.45
      const lakeDistance = ((x - 1.4) / 3.25) ** 2 + ((z - 0.35) / 1.85) ** 2
      if (lakeDistance < 1 || route.some((point) => (point.x - x) ** 2 + (point.z - z) ** 2 < 2.3)) continue
      treePlots.push({ x, z, height: 0.7 + (noise + 0.2) * 0.65 })
    }
  }

  const trunks = new InstancedMesh(
    new CylinderGeometry(0.055, 0.085, 0.45, 5),
    new MeshLambertMaterial({ color: 0x40545a }),
    treePlots.length,
  )
  const crowns = new InstancedMesh(new ConeGeometry(0.37, 1.05, 6), new MeshLambertMaterial(), treePlots.length)
  const tree = new Object3D()
  const colors = [0x385b61, 0x466b69, 0x4e7273, 0x58777a]
  treePlots.forEach(({ x, z, height }, index) => {
    tree.scale.set(1, height, 1)
    tree.position.set(x, height * 0.19, z)
    tree.updateMatrix()
    trunks.setMatrixAt(index, tree.matrix)
    tree.scale.setScalar(height)
    tree.rotation.y = index * 0.69
    tree.position.y = height * 0.65
    tree.updateMatrix()
    crowns.setMatrixAt(index, tree.matrix)
    crowns.setColorAt(index, new Color(colors[index % colors.length]))
  })
  scene.add(trunks, crowns)
}

export function createKartScene(canvas: HTMLCanvasElement, onPositions: (positions: MapPositions) => void) {
  const context = canvas.getContext('webgl2', { alpha: true, antialias: true })
  if (!context) return null

  const renderer = new WebGLRenderer({ canvas, context })
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2))

  const scene = new Scene()
  const camera = new OrthographicCamera(-8, 8, 5, -5, 0.1, 100)

  const light = new DirectionalLight(0xfff0e2, 1.65)
  light.position.set(-6, 10, 4)
  scene.add(light, new HemisphereLight(0xe4f0ff, 0x354455, 1.45))
  landscape(scene)

  scene.add(
    ribbon(2.16, 0, -0.045, 0x81949c),
    ribbon(1.77, 0, 0, 0x293f55),
    ribbon(0.024, -0.73, 0.012, 0xa2b4bf),
    ribbon(0.024, 0.73, 0.012, 0xa2b4bf),
  )

  const checkpoints = sections.map(({ id }) => {
    const offset = stops[id]
    const point = track.getPointAt(offset)
    const tangent = track.getTangentAt(offset)
    const pin = new Mesh(
      new CylinderGeometry(0.09, 0.12, 0.38, 12),
      new MeshLambertMaterial({ color: paint.steel }),
    )
    pin.position.set(point.x + tangent.z * 1.08, 0.2, point.z - tangent.x * 1.08)
    scene.add(pin)
    return { id, pin }
  })

  const car = kart()
  car.scale.setScalar(1.12)
  scene.add(car)

  const motion = window.matchMedia('(prefers-reduced-motion: reduce)')
  let progress = 0.025
  let frame = 0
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
    const portrait = aspect < 0.9
    camera.position.set(portrait ? 13 : 1, 20, portrait ? 1.5 : 13)
    camera.lookAt(0, 0, 0)
    camera.updateMatrixWorld()
    const halfHeight = portrait ? Math.max(8, 4.9 / aspect) : Math.max(5.45, 8.15 / aspect)
    camera.left = -halfHeight * aspect
    camera.right = halfHeight * aspect
    camera.top = halfHeight
    camera.bottom = -halfHeight
    camera.updateProjectionMatrix()
    renderer.setSize(width, height, false)
    renderCar()
    const positions = {} as MapPositions
    for (const { id, pin } of checkpoints) {
      const projected = pin.position.clone().add(new Vector3(0, 0.7, 0)).project(camera)
      const x = MathUtils.clamp((projected.x / 2 + 0.5) * width, 59, width - 59)
      const y = MathUtils.clamp((0.5 - projected.y / 2) * height, 102, height - 57)
      positions[id] = { x: x * 100 / width, y: y * 100 / height }
    }
    onPositions(positions)
  }

  const observer = new ResizeObserver(resize)
  observer.observe(canvas)
  resize()

  canvas.dataset.stop = 'start'

  return {
    moveTo(section: SectionId, onArrival: (id: SectionId) => void) {
      cancelAnimationFrame(frame)
      for (const { id, pin } of checkpoints) {
        pin.material.color.setHex(id === section ? paint.coral : paint.steel)
      }

      const remaining = MathUtils.euclideanModulo(stops[section] - progress + 0.5, 1) - 0.5
      if (remaining !== 0) direction = Math.sign(remaining)

      const finish = () => {
        progress = stops[section]
        canvas.dataset.stop = section
        renderCar()
        onArrival(section)
      }

      if (motion.matches || Math.abs(remaining) < 0.0001) {
        finish()
        return
      }

      const from = progress
      const started = performance.now()
      const duration = 630 + Math.abs(remaining) * 1650
      const drive = (time: number) => {
        const elapsed = Math.min((time - started) / duration, 1)
        if (elapsed === 1) {
          finish()
          return
        }
        const eased = elapsed * elapsed * (3 - 2 * elapsed)
        progress = MathUtils.euclideanModulo(from + remaining * eased, 1)
        renderCar()
        frame = requestAnimationFrame(drive)
      }
      frame = requestAnimationFrame(drive)
    },
    dispose() {
      cancelAnimationFrame(frame)
      observer.disconnect()
      const geometries = new Set<BufferGeometry>()
      const materials = new Set<MeshLambertMaterial>()
      scene.traverse((object) => {
        if (object instanceof InstancedMesh) object.dispose()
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
