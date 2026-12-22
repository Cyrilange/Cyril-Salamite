import {
  BoxGeometry, BufferGeometry, CanvasTexture, CatmullRomCurve3, CircleGeometry, Color, ConeGeometry,
  CylinderGeometry, DirectionalLight, DoubleSide, Float32BufferAttribute, Fog, Group, HemisphereLight,
  InstancedMesh, MathUtils, Mesh, MeshBasicMaterial, MeshLambertMaterial, Object3D, PerspectiveCamera,
  PlaneGeometry, Scene, SphereGeometry, Sprite, SpriteMaterial, SRGBColorSpace, Vector3, WebGLRenderer,
} from 'three'
import { sections, type SectionId } from '../sections'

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

  const hillGeometry = new ConeGeometry(1, 1, 7)
  const hillColors = [0x6e8b99, 0x7d99a6, 0x88a4b0]
  for (let index = 0; index < 17; index++) {
    const angle = index * Math.PI * 2 / 17
    const distance = 25 + (index % 3) * 5
    const width = 8 + index % 4
    const height = 4 + (index * 13 % 6)
    const hill = new Mesh(hillGeometry, new MeshLambertMaterial({ color: hillColors[index % hillColors.length] }))
    hill.scale.set(width, height, width)
    hill.rotation.y = index * 0.9
    hill.position.set(Math.cos(angle) * distance, height / 2 - 0.12, Math.sin(angle) * distance)
    scene.add(hill)
  }

  const route = track.getPoints(128)
  const treePlots: Array<{ x: number; z: number; height: number }> = []
  for (let column = -12; column <= 12; column++) {
    for (let row = -9; row <= 9; row++) {
      const noise = Math.sin(column * 23.7 + row * 67.2)
      if (noise < -0.18) continue
      const x = column * 1.32 + noise * 0.46
      const z = row * 1.19 + Math.cos(column * 41 - row * 17) * 0.45
      const lakeDistance = ((x - 1.4) / 3.25) ** 2 + ((z - 0.35) / 1.85) ** 2
      if (lakeDistance < 1 || route.some((point) => (point.x - x) ** 2 + (point.z - z) ** 2 < 3.2)) continue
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

function roadSign(label: string) {
  const sign = document.createElement('canvas')
  sign.width = 448
  sign.height = 128
  const context = sign.getContext('2d')
  if (!context) return null

  context.fillStyle = '#e4ebf1'
  context.fillRect(0, 0, sign.width, sign.height)
  context.strokeStyle = '#35516d'
  context.lineWidth = 5
  context.strokeRect(12, 12, 424, 104)
  context.font = '700 54px system-ui, sans-serif'
  context.fillStyle = '#192c42'
  context.textAlign = 'center'
  context.textBaseline = 'middle'
  context.fillText(label, 224, 65)

  const texture = new CanvasTexture(sign)
  texture.colorSpace = SRGBColorSpace
  const board = new Sprite(new SpriteMaterial({ map: texture }))
  board.scale.set(2.42, 0.69, 1)
  return board
}

export function createKartScene(canvas: HTMLCanvasElement) {
  const context = canvas.getContext('webgl2', { alpha: true, antialias: true })
  if (!context) return null

  const renderer = new WebGLRenderer({ canvas, context })
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2))

  const scene = new Scene()
  scene.background = new Color(0xa6c0d0)
  scene.fog = new Fog(0xa6c0d0, 16, 54)
  const camera = new PerspectiveCamera(55, 1, 0.08, 100)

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

  const checkpoints = sections.map(({ id, label }) => {
    const offset = stops[id]
    const point = track.getPointAt(offset)
    const tangent = track.getTangentAt(offset)
    const pin = new Mesh(
      new CylinderGeometry(0.055, 0.09, 1.35, 10),
      new MeshLambertMaterial({ color: paint.steel }),
    )
    pin.position.set(point.x + tangent.z * 1.8, 0.67, point.z - tangent.x * 1.8)
    scene.add(pin)
    const board = roadSign(label)
    if (board) {
      board.position.copy(pin.position)
      board.position.y = 1.56
      scene.add(board)
    }
    return { id, pin, board }
  })

  const car = kart()
  const shadow = new Mesh(
    new CircleGeometry(1, 24),
    new MeshBasicMaterial({ color: 0x101c27, transparent: true, opacity: 0.28, depthWrite: false }),
  )
  shadow.rotation.x = -Math.PI / 2
  scene.add(shadow, car)

  const motion = window.matchMedia('(prefers-reduced-motion: reduce)')
  const direction = new Vector3()
  const rear = new Vector3()
  const look = new Vector3()
  let progress = 0.025
  let frame = 0
  let portrait = false

  const renderCar = () => {
    track.getPointAt(progress, car.position)
    track.getTangentAt(progress, direction)
    car.rotation.y = Math.atan2(direction.x, direction.z)
    shadow.position.set(car.position.x, 0.016, car.position.z)
    shadow.rotation.z = -car.rotation.y

    track.getTangentAt(MathUtils.euclideanModulo(progress - 0.012, 1), rear)
    camera.position.copy(car.position).addScaledVector(rear, portrait ? -4.8 : -4.05)
    camera.position.y = portrait ? 1.48 : 1.54

    track.getPointAt(MathUtils.euclideanModulo(progress + 0.045, 1), look)
    look.lerp(car.position, portrait ? 0.42 : 0.18)
    look.y = 1.1
    camera.lookAt(look)
    renderer.render(scene, camera)
  }

  const resize = () => {
    const { width, height } = canvas.getBoundingClientRect()
    if (!width || !height) return
    camera.aspect = width / height
    portrait = camera.aspect < 0.9
    camera.fov = portrait ? 65 : 55
    const kartScale = portrait ? 0.84 : 1.04
    car.scale.setScalar(kartScale)
    shadow.scale.set(kartScale * 0.58, kartScale * 0.79, 1)
    camera.updateProjectionMatrix()
    renderer.setSize(width, height, false)
    renderCar()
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

      const remaining = MathUtils.euclideanModulo(stops[section] - progress, 1)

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
      const duration = 700 + remaining * 3200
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
      for (const { board } of checkpoints) {
        board?.material.map?.dispose()
        board?.material.dispose()
      }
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
