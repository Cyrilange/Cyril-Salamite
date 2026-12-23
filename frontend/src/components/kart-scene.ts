import {
  ACESFilmicToneMapping, BackSide, BufferGeometry, CanvasTexture, CatmullRomCurve3, CircleGeometry,
  Color, CylinderGeometry, DataTexture, DirectionalLight, DoubleSide, EquirectangularReflectionMapping,
  Float32BufferAttribute, Fog, Group, HemisphereLight, InstancedMesh, LatheGeometry, MathUtils, Mesh,
  MeshBasicMaterial, MeshStandardMaterial, MeshToonMaterial, NearestFilter, Object3D, PCFShadowMap, PerspectiveCamera,
  PlaneGeometry, RedFormat, RepeatWrapping, Scene, ShaderMaterial, SphereGeometry, SRGBColorSpace,
  TextureLoader, Vector2, Vector3, WebGLRenderer,
  type Texture,
} from 'three'
import { HDRLoader } from 'three/addons/loaders/HDRLoader.js'
import asphaltUrl from '../assets/kart-asphalt.webp'
import skyUrl from '../assets/kart-sky.hdr?url'
import { createKartGuide } from './kart-guide'
import { createKart } from './kart-model'
import { disposeMeshes } from './kart-ink'
import { loadRacer } from './kart-racer'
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
const roadHalfWidth = 1.19
const roadSteps = 192

function ribbon(width: number, offset: number, height: number, material: MeshStandardMaterial) {
  const coordinates: number[] = []
  const faces: number[] = []
  const uv: number[] = []
  const pathLength = track.getLength()
  for (let index = 0; index <= roadSteps; index++) {
    const point = track.getPointAt(index / roadSteps)
    const tangent = track.getTangentAt(index / roadSteps)
    for (const edge of [offset - width / 2, offset + width / 2]) {
      coordinates.push(point.x + tangent.z * edge, height, point.z - tangent.x * edge)
      uv.push(edge / 2 + 0.5, (index / roadSteps) * pathLength / 2)
    }
    const start = index * 2
    if (index < roadSteps) faces.push(start, start + 2, start + 1, start + 1, start + 2, start + 3)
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

function curb(side: number) {
  const paint = new MeshStandardMaterial({ vertexColors: true, roughness: 0.85, side: DoubleSide })
  const edge = ribbon(0.17, side * (roadHalfWidth - 0.065), 0.012, paint)
  // Repeat a red and ivory stripe along the same curve as the tarmac.
  const colors = [new Color(0xf8edce), new Color(0xd64430)]
  const vertices: number[] = []
  for (let segment = 0; segment < roadSteps; segment++) {
    const color = colors[Math.floor(segment / 4) % 2]
    for (let i = 0; i < 6; i++) vertices.push(color.r, color.g, color.b)
  }
  edge.geometry = edge.geometry.toNonIndexed()
  edge.geometry.setAttribute('color', new Float32BufferAttribute(vertices, 3))
  return edge
}

function terrainHeight(x: number, z: number) {
  const distance = Math.hypot(x / 8.6, z / 5.85)
  const edge = MathUtils.smoothstep(distance, 0.94, 2.8)
  const ridge = 0.56 + 0.44 * Math.sin(x * 0.17 + z * 0.24) * Math.cos(z * 0.24 - x * 0.08)
  return -0.075 + edge * ridge * 6.5
}

function addSky(scene: Scene) {
  const sky = new Mesh(new SphereGeometry(58, 24, 12), new ShaderMaterial({
    side: BackSide,
    depthWrite: false,
    fog: false,
    uniforms: {
      horizon: { value: new Color(0xffe6bc) },
      zenith: { value: new Color(0x459cef) },
    },
    vertexShader: `
      varying vec3 skyDirection;

      void main() {
        skyDirection = position;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: `
      varying vec3 skyDirection;
      uniform vec3 horizon;
      uniform vec3 zenith;

      void main() {
        vec3 direction = normalize(skyDirection);
        float height = smoothstep(0.01, 0.43, direction.y);
        vec3 color = mix(horizon, zenith, height);
        float sun = dot(direction, normalize(vec3(-0.65, 0.4, 0.56)));
        color += vec3(0.42, 0.28, 0.1) * smoothstep(0.8, 1.0, sun);
        color += vec3(0.9, 0.62, 0.3) * smoothstep(0.996, 0.997, sun);
        gl_FragColor = vec4(color, 1.0);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }
    `,
  }))
  sky.renderOrder = -1
  scene.add(sky)

  // Flatten the cloud bases and paint one blue shadow below the sunlit tops.
  const puff = new SphereGeometry(1, 16, 12)
  const vertices = puff.getAttribute('position')
  const colors: number[] = []
  for (let i = 0; i < vertices.count; i++) {
    const height = vertices.getY(i)
    vertices.setY(i, Math.max(height, -0.5))
    if (height < -0.48) colors.push(0.7, 0.83, 0.97)
    else colors.push(1, 0.98, 0.91)
  }
  puff.setAttribute('color', new Float32BufferAttribute(colors, 3))
  const clusters = 9
  const lobes = [0.24, 0.72, 1, 0.55, 0.12]
  const clouds = new InstancedMesh(puff, new MeshBasicMaterial({
    vertexColors: true, fog: false, toneMapped: false,
  }), clusters * lobes.length)
  const stamp = new Object3D()
  for (let i = 0; i < clusters; i++) {
    const angle = 0.46 + i * Math.PI * 2 / clusters
    const base = 13 + 3.2 * Math.sin(i * 5)
    lobes.forEach((size, j) => {
      const offset = (j - 2) * 2.85
      stamp.position.set(41 * Math.cos(angle) - offset * Math.sin(angle), base + size,
        41 * Math.sin(angle) + offset * Math.cos(angle))
      stamp.scale.set(2.4 + size, 2.35 * size, 2.4 + size)
      stamp.updateMatrix()
      clouds.setMatrixAt(i * lobes.length + j, stamp.matrix)
    })
  }
  scene.add(clouds)
}

function meadowDetails(scene: Scene, gradientMap: DataTexture) {
  const tuft = new BufferGeometry()
  tuft.setAttribute('position', new Float32BufferAttribute([
    -0.035, 0, 0, 0.025, 0, 0, -0.063, 0.22, 0.02,
    0, 0, -0.033, 0, 0, 0.033, 0.05, 0.16, 0.065,
    -0.026, 0, 0.02, 0.038, 0, 0.01, 0.07, 0.28, -0.035,
  ], 3))
  tuft.computeVertexNormals()
  const samples = 240
  const grass = new InstancedMesh(tuft, new MeshToonMaterial({ gradientMap, side: DoubleSide }), samples * 2)
  const petal = new CircleGeometry(0.035, 5)
  petal.rotateX(-Math.PI / 2)
  const flowers = new InstancedMesh(petal, new MeshBasicMaterial({ side: DoubleSide }), samples)
  const stamp = new Object3D()
  const grassColors = [new Color(0x77ae60), new Color(0xb3cd66), new Color(0x48815a)]
  const petals = [new Color(0xffbf43), new Color(0xfff3cc), new Color(0xff826e)]
  let blossoms = 0

  for (let index = 0; index < samples * 2; index++) {
    const offset = (index % samples) / samples
    const point = track.getPointAt(offset)
    const tangent = track.getTangentAt(offset)
    const noise = Math.sin(index * 28.19)
    const side = index < samples ? 1 : -1
    const distance = side * (roadHalfWidth + 0.25 + (noise + 1) * 0.27)
    stamp.position.set(point.x + tangent.z * distance, 0, point.z - tangent.x * distance)
    stamp.position.y = terrainHeight(stamp.position.x, stamp.position.z)
    stamp.rotation.y = index * 2.4
    stamp.scale.setScalar(0.6 + (noise + 1) * 0.45)
    stamp.updateMatrix()
    grass.setMatrixAt(index, stamp.matrix)
    grass.setColorAt(index, grassColors[index % grassColors.length])

    if (noise < 0.79) continue
    stamp.position.y += 0.12
    stamp.rotation.x = Math.cos(index) * 0.35
    stamp.updateMatrix()
    flowers.setMatrixAt(blossoms, stamp.matrix)
    flowers.setColorAt(blossoms, petals[blossoms % petals.length])
    stamp.rotation.x = 0
    blossoms++
  }
  flowers.count = blossoms
  scene.add(grass, flowers)
}

function landscape(scene: Scene, gradientMap: DataTexture) {
  const terrain = new PlaneGeometry(115, 115, 105, 105)
  terrain.rotateX(-Math.PI / 2)
  const coordinates = terrain.getAttribute('position')
  const colors: number[] = []
  const meadow = new Color(0x9fc963)
  const firFloor = new Color(0x42805e)
  const rock = new Color(0x628f80)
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
  const ground = new Mesh(terrain, new MeshToonMaterial({ vertexColors: true, gradientMap }))
  ground.receiveShadow = true
  scene.add(ground)

  const lake = new Mesh(new CircleGeometry(1, 42), new MeshStandardMaterial({ color: 0x3394ad, metalness: 0.22, roughness: 0.35 }))
  lake.rotation.x = -Math.PI / 2
  lake.rotation.z = 0.24
  lake.scale.set(2.6, 1.28, 1)
  lake.position.set(1.4, -0.06, 0.35)
  scene.add(lake)

  const route = track.getPoints(128)
  const clearings = kartStops.map(({ id }) => guidePosition(stops[id]))
  const treePlots: Array<{ x: number; z: number; height: number }> = []
  for (let column = -12; column <= 12; column++) {
    for (let row = -9; row <= 9; row++) {
      const noise = Math.sin(column * 23.7 + row * 67.2)
      if (noise < -0.18) continue
      const x = column * 1.32 + noise * 0.46
      const z = row * 1.19 + Math.cos(column * 41 - row * 17) * 0.45
      const lakeDistance = ((x - 1.4) / 3.25) ** 2 + ((z - 0.35) / 1.85) ** 2
      if (lakeDistance < 1 || route.some((point) => (point.x - x) ** 2 + (point.z - z) ** 2 < 3.5)) continue
      if (clearings.some((point) => Math.hypot(point.x - x, point.z - z) < 1.15)) continue
      treePlots.push({ x, z, height: 1.5 + (noise + 0.2) * 1.7 })
    }
  }

  const trunks = new InstancedMesh(
    new CylinderGeometry(0.062, 0.096, 0.57, 7),
    new MeshToonMaterial({ color: 0x74503b, gradientMap }),
    treePlots.length,
  )
  const profile = [
    new Vector2(0, 0.2), new Vector2(0.3, 0.23), new Vector2(0.36, 0.32),
    new Vector2(0.23, 0.53), new Vector2(0.29, 0.54), new Vector2(0.18, 0.74),
    new Vector2(0.22, 0.75), new Vector2(0.12, 0.96), new Vector2(0.15, 0.97),
    new Vector2(0.01, 1.27),
  ]
  const needles = new LatheGeometry(profile, 18)
  const crownVertices = needles.getAttribute('position')
  const foliage = []
  for (let index = 0; index < crownVertices.count; index++) {
    const height = crownVertices.getY(index)
    const angle = Math.atan2(crownVertices.getZ(index), crownVertices.getX(index))
    // Alternate long tips and short boughs along the lower edge of each tier.
    const level = index % profile.length
    const tip = level > 0 && level % 2 === 0
    const branch = tip ? Math.sin(9 * angle) * 0.08 : 0
    const wobble = 1 + 0.12 * Math.cos(angle * 3 + height * 8) + branch
    crownVertices.setX(index, crownVertices.getX(index) * wobble + height ** 2 * 0.035)
    crownVertices.setY(index, height - branch * 0.85)
    crownVertices.setZ(index, crownVertices.getZ(index) * wobble)
    const tint = 0.58 + height * 0.58 + branch
    foliage.push(tint * tint, tint, 0.87 + height * 0.1)
  }
  needles.setAttribute('color', new Float32BufferAttribute(foliage, 3))
  needles.computeVertexNormals()
  const crowns = new InstancedMesh(needles, new MeshToonMaterial({ gradientMap, vertexColors: true }), treePlots.length)
  const tree = new Object3D()
  const crownColors = [0x2d685c, 0x49845c, 0x549765, 0x7ca857, 0x367871]
  treePlots.forEach(({ x, z, height }, index) => {
    const base = terrainHeight(x, z)
    tree.scale.set(0.45 * height, height, 0.45 * height)
    tree.position.set(x, base + height * 0.26, z)
    tree.updateMatrix()
    trunks.setMatrixAt(index, tree.matrix)
    tree.scale.set(height * 0.83, height, height * 0.88)
    tree.rotation.y = index * 0.69
    tree.position.y = base
    tree.updateMatrix()
    crowns.setMatrixAt(index, tree.matrix)
    crowns.setColorAt(index, new Color(crownColors[index % crownColors.length]))
  })
  crowns.castShadow = true
  scene.add(trunks, crowns)
  meadowDetails(scene, gradientMap)
}

function guidePosition(progress: number) {
  const point = track.getPointAt(progress)
  const tangent = track.getTangentAt(progress)
  point.addScaledVector(tangent, 1.35)
  point.addScaledVector(new Vector3(-tangent.z, 0, tangent.x), roadHalfWidth + 0.58)
  return point
}

function signTexture(label: string) {
  const sign = document.createElement('canvas')
  sign.width = 448
  sign.height = 128
  const context = sign.getContext('2d')
  if (!context) return null

  context.fillStyle = '#775337'
  context.fillRect(0, 0, sign.width, sign.height)
  context.fillStyle = '#f3e5bb'
  context.fillRect(13, 12, 422, 104)
  context.strokeStyle = '#af8d56'
  context.lineWidth = 4
  context.strokeRect(21, 20, 406, 88)
  context.font = '700 54px Georgia, serif'
  context.fillStyle = '#493622'
  context.textAlign = 'center'
  context.textBaseline = 'middle'
  context.fillText(label, 224, 65)

  const texture = new CanvasTexture(sign)
  texture.colorSpace = SRGBColorSpace
  return texture
}

export function createKartScene(canvas: HTMLCanvasElement) {
  const context = canvas.getContext('webgl2', { alpha: true, antialias: true })
  if (!context) return null

  const renderer = new WebGLRenderer({ canvas, context })
  renderer.toneMapping = ACESFilmicToneMapping
  renderer.toneMappingExposure = 1.12
  renderer.shadowMap.type = PCFShadowMap

  const scene = new Scene()
  scene.fog = new Fog(0xb9e3ed, 5, 23)
  const camera = new PerspectiveCamera(55, 1, 0.08, 100)

  const light = new DirectionalLight(0xffebc3, 2.1)
  light.position.set(-9, 12, 4)
  light.castShadow = true
  light.shadow.mapSize.set(1024, 1024)
  Object.assign(light.shadow.camera, { left: -12, right: 12, top: 10, bottom: -10, near: 0.5, far: 32 })
  light.shadow.normalBias = 0.014
  scene.add(light, new HemisphereLight(0xd6edff, 0x739299, 1.18))
  const gradient = new DataTexture(new Uint8Array([75, 156, 239]), 3, 1, RedFormat)
  gradient.minFilter = gradient.magFilter = NearestFilter
  gradient.needsUpdate = true
  addSky(scene)
  landscape(scene, gradient)

  const shoulder = new MeshStandardMaterial({ color: 0xa48b62, roughness: 0.95, side: DoubleSide })
  const asphalt = new MeshStandardMaterial({ color: 0x555650, roughness: 0.89, side: DoubleSide })
  const stripe = new MeshStandardMaterial({ color: 0xe5d6a5, roughness: 0.76, side: DoubleSide })
  scene.add(ribbon(roadHalfWidth * 2 + 0.32, 0, -0.045, shoulder), ribbon(roadHalfWidth * 2, 0, 0, asphalt))
  for (const side of [-1, 1]) {
    scene.add(ribbon(0.03, side * (roadHalfWidth - 0.2), 0.005, stripe), curb(side))
  }

  const signTextures = new Map(kartStops.map(({ id, label }) => [id, signTexture(label)]))
  const car = new Group()
  let fallback: ReturnType<typeof createKart> | undefined
  let racer: Awaited<ReturnType<typeof loadRacer>> | undefined
  const guide = createKartGuide(gradient)
  const shadow = new Mesh(
    new CircleGeometry(1, 24),
    new MeshBasicMaterial({ color: 0x101c27, transparent: true, opacity: 0.28, depthWrite: false }),
  )
  shadow.rotation.x = -Math.PI / 2
  scene.add(shadow, car, guide.group)

  const motion = window.matchMedia('(prefers-reduced-motion: reduce)')
  const direction = new Vector3()
  const rear = new Vector3()
  const ahead = new Vector3()
  const look = new Vector3()
  const marker = new Vector3()
  const guideEnd = new Vector3()
  const guideStart = new Vector3()
  const guideTravel = new Vector3()
  let progress = 0.025
  let wheelRoll = 0
  let speed = 0
  let braking = 0
  let frame = 0
  let portrait = false
  let kartScale = 1
  let disposed = false
  let greeting = 0
  const textures = new Set<Texture>()

  const renderCar = () => {
    track.getPointAt(progress, car.position)
    track.getTangentAt(progress, direction)
    car.rotation.y = Math.atan2(direction.x, direction.z)
    track.getTangentAt(MathUtils.euclideanModulo(progress + 0.028, 1), ahead)
    const bend = direction.z * ahead.x - direction.x * ahead.z
    const turn = MathUtils.clamp(bend * 1.8, -1, 1) * speed
    if (racer) {
      racer.pose(wheelRoll, speed, turn, braking, greeting)
    } else if (fallback) {
      for (const wheel of fallback.wheels) wheel.rotation.y = -wheelRoll
    }
    shadow.position.set(car.position.x, 0.016, car.position.z)
    shadow.rotation.z = -car.rotation.y

    track.getTangentAt(MathUtils.euclideanModulo(progress - 0.012, 1), rear)
    const followingDistance = portrait ? 4.8 + greeting * 0.92 : 4.05 + greeting * 0.34
    camera.position.copy(car.position).addScaledVector(rear, -followingDistance)
    camera.position.y = (portrait ? 1.48 : 1.54) + greeting * 0.26

    track.getPointAt(MathUtils.euclideanModulo(progress + 0.045, 1), look)
    look.lerp(car.position, portrait ? 0.42 : 0.18)
    look.y = 1.1
    if (guide.group.visible) {
      look.lerp(guideEnd, greeting * (portrait ? 0.41 : 0.32))
      look.y = 1.1 + greeting * (portrait ? 0.31 : 0.19)
      guide.pose(camera.position, guideTravel, greeting)
    }
    camera.lookAt(look)
    camera.rotateZ(-turn * 0.048)
    if (guide.group.visible && greeting === 1) {
      camera.updateMatrixWorld()
      guide.marker.getWorldPosition(marker).project(camera)
      canvas.parentElement?.style.setProperty('--guide-x', `${(1 + marker.x) * 50}%`)
      canvas.parentElement?.style.setProperty('--guide-y', `${(1 - marker.y) * 50}%`)
    }
    renderer.render(scene, camera)
  }

  const resize = () => {
    const { width, height } = canvas.getBoundingClientRect()
    if (!width || !height) return
    camera.aspect = width / height
    portrait = camera.aspect < 0.9
    camera.fov = portrait ? 65 : 55 + 21 * MathUtils.clamp((800 - height) / 490, 0, 1) ** 1.5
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

  const showFallback = () => {
    if (disposed || racer || fallback) return
    fallback = createKart(gradient)
    car.add(fallback.car)
    canvas.dataset.kartModel = 'fallback'
    renderCar()
  }
  // Avoid building and flashing a second kart on fast connections.
  const fallbackTimer = window.setTimeout(showFallback, 500)
  loadRacer().then((loaded) => {
    window.clearTimeout(fallbackTimer)
    if (disposed) {
      disposeMeshes(loaded.model)
      return
    }
    racer = loaded
    if (fallback) {
      car.remove(fallback.car)
      disposeMeshes(fallback.car)
      fallback = undefined
    }
    car.add(racer.model)
    canvas.dataset.kartModel = 'ready'
    renderCar()
  }).catch((error) => {
    console.warn('Kart model could not load', error)
    window.clearTimeout(fallbackTimer)
    showFallback()
  })

  guide.load(() => {
    canvas.dataset.guideModel = 'ready'
    renderCar()
  }).catch((error) => console.warn('Kart guide could not load', error))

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
    asphalt.color.setHex(0xb7af8e)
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
    scene.environment = texture
    scene.environmentIntensity = 0.33
    renderCar()
  })

  canvas.dataset.stop = 'start'

  const hideGuide = () => {
    greeting = 0
    guide.group.visible = false
    delete canvas.dataset.guide
  }

  return {
    moveTo(section: KartStopId, onArrival: (id: KartStopId) => void) {
      cancelAnimationFrame(frame)
      hideGuide()

      const remaining = MathUtils.euclideanModulo(stops[section] - progress, 1)

      const finish = () => {
        speed = 0
        braking = 0
        progress = stops[section]
        canvas.dataset.stop = section
        const tangent = track.getTangentAt(progress)
        guideEnd.copy(guidePosition(progress))
        guideStart.copy(guideEnd).add(new Vector3(-tangent.z, 0, tangent.x).multiplyScalar(2.5))
        guideTravel.copy(guideEnd).sub(guideStart).normalize()
        guide.display(signTextures.get(section) ?? null)
        const started = performance.now()
        const walkOut = (now: number) => {
          const elapsed = motion.matches ? 1 : Math.min((now - started) / 1450, 1)
          greeting = MathUtils.smoothstep(elapsed, 0, 1)
          guide.group.position.lerpVectors(guideStart, guideEnd, greeting)
          guide.group.position.y = terrainHeight(guide.group.position.x, guide.group.position.z) + 0.005
          canvas.dataset.guide = elapsed === 1 ? 'presenting' : 'approaching'
          renderCar()
          if (elapsed === 1) onArrival(section)
          else frame = requestAnimationFrame(walkOut)
        }
        walkOut(started)
      }

      if (motion.matches || Math.abs(remaining) < 0.0001) {
        finish()
        return
      }

      const from = progress
      const started = performance.now()
      const duration = 700 + remaining * 3200
      let travelled = 0
      const drive = (time: number) => {
        const elapsed = motion.matches ? 1 : MathUtils.clamp((time - started) / duration, 0, 1)
        const eased = MathUtils.smoothstep(elapsed, 0, 1)
        const distance = remaining * eased * track.getLength()
        wheelRoll += (distance - travelled) / (0.222 * kartScale)
        travelled = distance
        if (elapsed === 1) {
          finish()
          return
        }
        speed = 4 * elapsed * (1 - elapsed)
        braking = speed * MathUtils.smoothstep(elapsed, 0.58, 0.86)
        progress = MathUtils.euclideanModulo(from + remaining * eased, 1)
        renderCar()
        frame = requestAnimationFrame(drive)
      }
      frame = requestAnimationFrame(drive)
    },
    dismissGuide() {
      if (!guide.group.visible) return
      cancelAnimationFrame(frame)
      hideGuide()
      renderCar()
    },
    dispose() {
      disposed = true
      window.clearTimeout(fallbackTimer)
      cancelAnimationFrame(frame)
      observer.disconnect()
      guide.dispose()
      gradient.dispose()
      textures.forEach((texture) => texture.dispose())
      signTextures.forEach((texture) => texture?.dispose())
      scene.traverse((object) => {
        if (object instanceof InstancedMesh) object.dispose()
      })
      disposeMeshes(scene)
      renderer.dispose()
    },
  }
}
