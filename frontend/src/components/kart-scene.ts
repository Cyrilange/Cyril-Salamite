import {
  ACESFilmicToneMapping, BoxGeometry, BufferGeometry, CanvasTexture, CatmullRomCurve3, CircleGeometry,
  Color, CylinderGeometry, DirectionalLight, DoubleSide, EquirectangularReflectionMapping,
  Float32BufferAttribute, Fog, HemisphereLight, InstancedMesh, LatheGeometry, MathUtils, Mesh,
  MeshBasicMaterial, MeshStandardMaterial, Object3D, PCFShadowMap, PerspectiveCamera, PlaneGeometry,
  RepeatWrapping, Scene, Sprite, SpriteMaterial, SRGBColorSpace, TextureLoader, Vector2, Vector3, WebGLRenderer,
  type Material, type Texture,
} from 'three'
import { HDRLoader } from 'three/addons/loaders/HDRLoader.js'
import asphaltUrl from '../assets/kart-asphalt.webp'
import skyUrl from '../assets/kart-sky.hdr?url'
import { createKart } from './kart-model'
import { kartStops, type KartStopId } from './kart-stops'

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

const stops: Record<KartStopId, number> = { about: 0.16, experience: 0.47, projects: 0.79, contact: 0.9 }
const paint = { coral: 0xd4674c, slate: 0x4a6178, steel: 0x8aa2b9 }

function ribbon(width: number, offset: number, height: number, material: MeshStandardMaterial) {
  const coordinates: number[] = []
  const faces: number[] = []
  const uv: number[] = []
  const steps = 144
  const pathLength = track.getLength()
  for (let index = 0; index <= steps; index++) {
    const point = track.getPointAt(index / steps)
    const tangent = track.getTangentAt(index / steps)
    for (const edge of [offset - width / 2, offset + width / 2]) {
      coordinates.push(point.x + tangent.z * edge, height, point.z - tangent.x * edge)
      uv.push(edge / 2 + 0.5, (index / steps) * pathLength / 2)
    }
    const start = index * 2
    if (index < steps) faces.push(start, start + 1, start + 2, start + 1, start + 3, start + 2)
  }

  const geometry = new BufferGeometry()
  geometry.setAttribute('position', new Float32BufferAttribute(coordinates, 3))
  geometry.setAttribute('uv', new Float32BufferAttribute(uv, 2))
  geometry.setIndex(faces)
  geometry.computeVertexNormals()
  const strip = new Mesh(geometry, material)
  strip.receiveShadow = true
  return strip
}

function curbs() {
  const segments = 118
  const curb = new InstancedMesh(
    new BoxGeometry(0.172, 0.045, 0.30),
    new MeshStandardMaterial({ roughness: 0.81 }),
    segments * 2,
  )
  const piece = new Object3D()
  const colors = [new Color(0xdbd6c9), new Color(paint.coral)]
  for (let index = 0; index < segments; index++) {
    const position = index / segments
    const point = track.getPointAt(position)
    const tangent = track.getTangentAt(position)
    piece.rotation.y = Math.atan2(tangent.x, tangent.z)
    for (const side of [-1, 1]) {
      const instance = index + (side === 1 ? segments : 0)
      piece.position.set(point.x + tangent.z * side * 0.99, -0.003, point.z - tangent.x * side * 0.99)
      piece.updateMatrix()
      curb.setMatrixAt(instance, piece.matrix)
      curb.setColorAt(instance, colors[Math.floor(index / 3) % 2])
    }
  }
  curb.receiveShadow = true
  return curb
}

function terrainHeight(x: number, z: number) {
  const distance = Math.hypot(x / 8.6, z / 5.85)
  const edge = MathUtils.smoothstep(distance, 0.94, 2.8)
  const ridge = 0.56 + 0.44 * Math.sin(x * 0.17 + z * 0.24) * Math.cos(z * 0.24 - x * 0.08)
  return -0.075 + edge * ridge * 6.5
}

function landscape(scene: Scene) {
  const terrain = new PlaneGeometry(115, 115, 105, 105)
  terrain.rotateX(-Math.PI / 2)
  const coordinates = terrain.getAttribute('position')
  const colors: number[] = []
  const meadow = new Color(0x5b6552)
  const firFloor = new Color(0x35483e)
  const rock = new Color(0x687579)
  const shade = new Color()
  for (let index = 0; index < coordinates.count; index++) {
    const x = coordinates.getX(index)
    const z = coordinates.getZ(index)
    const height = terrainHeight(x, z)
    coordinates.setY(index, height)
    const variation = 0.5 + 0.5 * Math.sin(x * 0.85) * Math.cos(z * 0.91)
    shade.copy(meadow).lerp(firFloor, variation).lerp(rock, MathUtils.smoothstep(height, 1.8, 5) * 0.8)
    colors.push(shade.r, shade.g, shade.b)
  }
  terrain.setAttribute('color', new Float32BufferAttribute(colors, 3))
  terrain.computeVertexNormals()
  const ground = new Mesh(terrain, new MeshStandardMaterial({ vertexColors: true, roughness: 0.96 }))
  ground.receiveShadow = true
  scene.add(ground)

  const lake = new Mesh(new CircleGeometry(1, 42), new MeshStandardMaterial({ color: 0x506f7e, metalness: 0.42, roughness: 0.29 }))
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
      if (lakeDistance < 1 || route.some((point) => (point.x - x) ** 2 + (point.z - z) ** 2 < 3.2)) continue
      treePlots.push({ x, z, height: 0.68 + (noise + 0.2) * 0.9 })
    }
  }

  const trunks = new InstancedMesh(
    new CylinderGeometry(0.055, 0.085, 0.45, 5),
    new MeshStandardMaterial({ color: 0x554539, roughness: 0.9 }),
    treePlots.length,
  )
  const needles = new LatheGeometry([
    new Vector2(0, 0.2), new Vector2(0.3, 0.23), new Vector2(0.36, 0.32),
    new Vector2(0.23, 0.53), new Vector2(0.29, 0.54), new Vector2(0.18, 0.74),
    new Vector2(0.22, 0.75), new Vector2(0.12, 0.96), new Vector2(0.15, 0.97),
    new Vector2(0.01, 1.27),
  ], 11)
  const crowns = new InstancedMesh(needles, new MeshStandardMaterial({ roughness: 0.94 }), treePlots.length)
  const tree = new Object3D()
  const crownColors = [0x2d4943, 0x37534a, 0x3e5b4c, 0x435f53]
  treePlots.forEach(({ x, z, height }, index) => {
    const base = terrainHeight(x, z)
    tree.scale.set(1, height, 1)
    tree.position.set(x, base + height * 0.19, z)
    tree.updateMatrix()
    trunks.setMatrixAt(index, tree.matrix)
    tree.scale.setScalar(height)
    tree.rotation.y = index * 0.69
    tree.position.y = base
    tree.updateMatrix()
    crowns.setMatrixAt(index, tree.matrix)
    crowns.setColorAt(index, new Color(crownColors[index % crownColors.length]))
  })
  crowns.castShadow = true
  scene.add(trunks, crowns)
}

function roadSign(label: string) {
  const sign = document.createElement('canvas')
  sign.width = 448
  sign.height = 128
  const context = sign.getContext('2d')
  if (!context) return null

  context.fillStyle = '#1b344c'
  context.fillRect(0, 0, sign.width, sign.height)
  context.strokeStyle = '#8296a8'
  context.lineWidth = 5
  context.strokeRect(12, 12, 424, 104)
  context.font = '700 54px system-ui, sans-serif'
  context.fillStyle = '#f2eee5'
  context.textAlign = 'center'
  context.textBaseline = 'middle'
  context.fillText(label, 224, 65)

  const texture = new CanvasTexture(sign)
  texture.colorSpace = SRGBColorSpace
  const board = new Sprite(new SpriteMaterial({ map: texture, toneMapped: false }))
  board.scale.set(1.86, 0.53, 1)
  return board
}

export function createKartScene(canvas: HTMLCanvasElement) {
  const context = canvas.getContext('webgl2', { alpha: true, antialias: true })
  if (!context) return null

  const renderer = new WebGLRenderer({ canvas, context })
  renderer.toneMapping = ACESFilmicToneMapping
  renderer.toneMappingExposure = 1.12
  renderer.shadowMap.type = PCFShadowMap

  const scene = new Scene()
  scene.background = new Color(0x9db4c5)
  scene.fog = new Fog(0x9db4c5, 23, 71)
  const camera = new PerspectiveCamera(55, 1, 0.08, 100)

  const light = new DirectionalLight(0xffe6ca, 2.4)
  light.position.set(-9, 12, 4)
  light.castShadow = true
  light.shadow.mapSize.set(1024, 1024)
  Object.assign(light.shadow.camera, { left: -12, right: 12, top: 10, bottom: -10, near: 0.5, far: 32 })
  light.shadow.normalBias = 0.014
  scene.add(light, new HemisphereLight(0xe0edf8, 0x555644, 1.15))
  landscape(scene)

  const shoulder = new MeshStandardMaterial({ color: 0x7e898e, roughness: 0.95, side: DoubleSide })
  const asphalt = new MeshStandardMaterial({ color: 0x45535e, roughness: 0.89, side: DoubleSide })
  const stripe = new MeshStandardMaterial({ color: 0xd7d8d0, roughness: 0.76, side: DoubleSide })
  scene.add(
    ribbon(2.37, 0, -0.045, shoulder),
    ribbon(2.08, 0, 0, asphalt),
    ribbon(0.025, -0.85, 0.005, stripe),
    ribbon(0.025, 0.85, 0.005, stripe),
    curbs(),
  )

  const checkpoints = kartStops.map(({ id, label }) => {
    const offset = stops[id]
    const point = track.getPointAt(offset)
    const tangent = track.getTangentAt(offset)
    const pin = new Mesh(
      new CylinderGeometry(0.055, 0.09, 1.35, 10),
      new MeshStandardMaterial({ color: paint.steel, metalness: 0.52, roughness: 0.45 }),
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

  const { car, wheels } = createKart()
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
  let lastProgress = progress
  let distanceTravelled = 0
  let frame = 0
  let portrait = false
  let kartScale = 1
  let disposed = false
  const textures = new Set<Texture>()

  const renderCar = () => {
    track.getPointAt(progress, car.position)
    track.getTangentAt(progress, direction)
    car.rotation.y = Math.atan2(direction.x, direction.z)
    distanceTravelled += MathUtils.euclideanModulo(progress - lastProgress, 1) * track.getLength()
    lastProgress = progress
    for (const wheel of wheels) wheel.rotation.y = -distanceTravelled / (0.222 * kartScale)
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
    kartScale = portrait ? 0.84 : 1.04
    car.scale.setScalar(kartScale)
    shadow.scale.set(kartScale * 0.58, kartScale * 0.79, 1)
    camera.updateProjectionMatrix()
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, portrait ? 1.35 : 1.65))
    renderer.shadowMap.enabled = width >= 760 && !portrait
    shadow.visible = !renderer.shadowMap.enabled
    renderer.setSize(width, height, false)
    renderCar()
  }

  const observer = new ResizeObserver(resize)
  observer.observe(canvas)
  resize()

  new TextureLoader().load(asphaltUrl, (texture) => {
    if (disposed) { texture.dispose(); return }
    textures.add(texture)
    texture.colorSpace = SRGBColorSpace
    texture.wrapS = RepeatWrapping
    texture.wrapT = RepeatWrapping
    texture.anisotropy = Math.min(renderer.capabilities.getMaxAnisotropy(), 4)
    asphalt.color.setHex(0xffffff)
    asphalt.map = texture
    asphalt.bumpMap = texture
    asphalt.bumpScale = 0.009
    asphalt.needsUpdate = true
    renderCar()
  })

  new HDRLoader().load(skyUrl, (texture) => {
    if (disposed) { texture.dispose(); return }
    textures.add(texture)
    texture.mapping = EquirectangularReflectionMapping
    scene.background = texture
    scene.backgroundIntensity = 0.82
    scene.environment = texture
    scene.environmentIntensity = 0.48
    renderCar()
  })

  canvas.dataset.stop = 'start'

  return {
    moveTo(section: KartStopId, onArrival: (id: KartStopId) => void) {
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
      disposed = true
      cancelAnimationFrame(frame)
      observer.disconnect()
      textures.forEach((texture) => texture.dispose())
      for (const { board } of checkpoints) {
        board?.material.map?.dispose()
        board?.material.dispose()
      }
      const geometries = new Set<BufferGeometry>()
      const materials = new Set<Material>()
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
