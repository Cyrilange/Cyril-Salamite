import { BufferAttribute, BufferGeometry, Color, DoubleSide, Mesh, MeshBasicMaterial } from 'three'
import racerUrl from '../assets/kart-racer.glb?url'
import { loadInkModel } from './kart-ink'

function racingScarf() {
  const segments = 22
  const bands = [0x161328, 0xab1832, 0xf62c26, 0xff7840, 0x161328].map((hex) => new Color(hex))
  const edges = [0, 0.08, 0.31, 0.8, 0.92, 1]
  const geometry = new BufferGeometry()
  const rowSize = bands.length * 2
  const positions = new BufferAttribute(new Float32Array((segments + 1) * rowSize * 3), 3)
  const colors = new BufferAttribute(new Float32Array(positions.array.length), 3)
  const faces: number[] = []
  for (let row = 0; row <= segments; row++) {
    bands.forEach((color, band) => {
      const start = row * rowSize + band * 2
      colors.setXYZ(start, color.r, color.g, color.b)
      colors.setXYZ(start + 1, color.r, color.g, color.b)
      if (row === segments) return
      const next = start + rowSize
      faces.push(start, start + 1, next, next, start + 1, next + 1)
    })
  }
  geometry.setIndex(faces)
  geometry.setAttribute('position', positions)
  geometry.setAttribute('color', colors)
  const cloth = new Mesh(geometry, new MeshBasicMaterial({ vertexColors: true, side: DoubleSide, toneMapped: false }))
  cloth.position.set(0.143, 0.33, -0.144)
  cloth.frustumCulled = false

  // Each cross section trails the knot with a phase delay along the fabric.
  function flutter(speed: number, phase: number, turn: number) {
    let vertex = 0
    for (let row = 0; row <= segments; row++) {
      const t = row / segments
      const wave = Math.sin(t * 9 - phase)
      const width = 0.09 + 0.037 * t
      const x = t * (0.49 - 0.17 * turn + 0.07 * speed)
      const y = t * (0.13 * speed - 0.07 + wave * (0.052 + 0.065 * speed))
      const z = -t * (0.34 + 0.31 * speed)
      for (let band = 0; band < bands.length; band++) {
        for (const edge of [edges[band] - 0.5, edges[band + 1] - 0.5]) {
          positions.setXYZ(vertex++, x + edge * 0.028, y + edge * width, z + Math.abs(edge) * 0.14 * t ** 10)
        }
      }
    }
    positions.needsUpdate = true
  }
  return { cloth, flutter }
}

export async function loadRacer() {
  const model = await loadInkModel(racerUrl)
  const lamps = new MeshBasicMaterial({ color: 0xff3836, toneMapped: false })
  const lenses = model.getObjectByName('StopLamps')!.children[0] as Mesh
  lenses.material = lamps
  const rider = model.getObjectByName('Rider')!
  const helmet = model.getObjectByName('Helmet')!
  const front = [model.getObjectByName('FrontLeft')!, model.getObjectByName('FrontRight')!]
  const wheels = [...front, model.getObjectByName('RearLeft')!, model.getObjectByName('RearRight')!]
  const { cloth, flutter } = racingScarf()
  rider.add(cloth)
  for (const wheel of wheels) wheel.rotation.order = 'YXZ'

  return {
    model,
    pose(roll: number, speed: number, turn: number, braking: number, greeting: number) {
      for (const wheel of wheels) wheel.rotation.x = roll
      for (const wheel of front) wheel.rotation.y = turn * 0.36
      rider.rotation.z = -turn * 0.19
      rider.rotation.x = speed * 0.13 + braking * 0.11
      helmet.rotation.z = -turn * 0.09
      helmet.rotation.y = turn * 0.41 - greeting * 0.52
      helmet.rotation.x = -speed * 0.087 - greeting * 0.12
      lamps.color.setHex(braking > 0.12 ? 0xffeb83 : 0xff3836)
      flutter(speed, roll * 0.31, turn)
    },
  }
}
