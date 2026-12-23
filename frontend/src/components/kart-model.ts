import {
  BoxGeometry, CatmullRomCurve3, CylinderGeometry, Group, LatheGeometry, Mesh,
  MeshPhysicalMaterial, MeshStandardMaterial, MeshToonMaterial, SphereGeometry, TorusGeometry,
  TubeGeometry, Vector2, Vector3, type BufferGeometry, type DataTexture, type Material,
} from 'three'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'

type Dimensions = [number, number, number]

export function createKart(gradientMap: DataTexture) {
  const car = new Group()
  const wheels: Group[] = []
  const paint = new MeshToonMaterial({ color: 0xc65337, gradientMap })
  const frame = new MeshToonMaterial({ color: 0x344c50, gradientMap })
  const metal = new MeshStandardMaterial({ color: 0xaab7be, metalness: 0.73, roughness: 0.31 })
  const rubber = new MeshToonMaterial({ color: 0x242622, gradientMap })
  const leather = new MeshToonMaterial({ color: 0x263638, gradientMap })
  const suit = new MeshToonMaterial({ color: 0x4c6c79, gradientMap })
  const helmet = new MeshToonMaterial({ color: 0xffe7b5, gradientMap })
  const visor = new MeshPhysicalMaterial({ color: 0x202c3b, metalness: 0.76, roughness: 0.16, clearcoat: 0.85 })
  const tailLight = new MeshStandardMaterial({ color: 0xffab5e, emissive: 0xa02f0f, emissiveIntensity: 1.05, roughness: 0.3 })

  function part(parent: Group, geometry: BufferGeometry, material: Material, position: Dimensions) {
    const mesh = new Mesh(geometry, material)
    mesh.position.set(...position)
    mesh.castShadow = true
    mesh.receiveShadow = true
    parent.add(mesh)
    return mesh
  }

  function panel(dimensions: Dimensions, radius: number, material: Material, position: Dimensions) {
    return part(car, new RoundedBoxGeometry(...dimensions, 3, radius), material, position)
  }

  panel([0.72, 0.12, 1.48], 0.045, frame, [0, 0.205, 0])
  panel([0.58, 0.16, 0.53], 0.065, paint, [0, 0.32, 0.51]).rotation.x = 0.12
  panel([0.43, 0.035, 0.37], 0.012, metal, [0, 0.396, 0.5]).rotation.x = 0.12
  panel([0.8, 0.14, 0.24], 0.05, frame, [0, 0.25, -0.69])
  panel([0.39, 0.29, 0.19], 0.075, leather, [0, 0.43, -0.36]).rotation.x = -0.22
  panel([0.37, 0.09, 0.37], 0.04, leather, [0, 0.31, -0.17])

  for (const x of [-0.38, 0.38]) {
    panel([0.19, 0.16, 0.62], 0.07, paint, [x, 0.31, 0.05])
    panel([0.13, 0.048, 0.016], 0.016, tailLight, [x * 0.84, 0.277, -0.815])
    const bar = new CatmullRomCurve3([
      new Vector3(x, 0.275, -0.41),
      new Vector3(x * 1.22, 0.26, -0.72),
      new Vector3(x * 0.82, 0.235, -0.831),
      new Vector3(0, 0.235, -0.844),
    ])
    part(car, new TubeGeometry(bar, 18, 0.027, 8), metal, [0, 0, 0])
  }

  panel([0.243, 0.17, 0.255], 0.025, frame, [0.24, 0.32, -0.493])
  const fin = new BoxGeometry(0.23, 0.014, 0.21)
  for (let index = 0; index < 5; index++) {
    part(car, fin, metal, [0.24, 0.38 + 0.019 * index, -0.49])
  }
  const exhaust = new CatmullRomCurve3([
    new Vector3(0.29, 0.36, -0.44),
    new Vector3(0.43, 0.33, -0.54),
    new Vector3(0.43, 0.33, -0.76),
  ])
  part(car, new TubeGeometry(exhaust, 18, 0.037, 10), metal, [0, 0, 0])
  const exhaustOpening = part(car, new CylinderGeometry(0.028, 0.028, 0.006, 16), frame, [0.43, 0.33, -0.766])
  exhaustOpening.rotation.x = Math.PI / 2

  panel([0.47, 0.39, 0.28], 0.135, suit, [0, 0.532, -0.145]).rotation.x = 0.19
  const collar = part(car, new CylinderGeometry(0.09, 0.11, 0.1, 16), leather, [0, 0.741, -0.12])
  collar.scale.z = 0.9
  const shell = part(car, new SphereGeometry(0.237, 36, 24), helmet, [0, 0.913, -0.096])
  shell.scale.set(0.91, 1.02, 0.97)
  for (const angle of [Math.PI / 2, Math.PI * 1.5]) {
    const stripe = part(car, new SphereGeometry(0.239, 10, 24, angle - 0.17, 0.34), paint, [0, 0.913, -0.096])
    stripe.scale.copy(shell.scale)
  }
  const shield = part(car, new SphereGeometry(0.198, 32, 16, Math.PI, Math.PI), visor, [0, 0.902, 0.015])
  shield.scale.set(1.02, 0.5, 0.8)
  const steering = part(car, new TorusGeometry(0.128, 0.022, 10, 28), leather, [0, 0.49, 0.23])
  steering.rotation.x = -0.66

  const tire = new LatheGeometry([
    new Vector2(0.138, -0.115), new Vector2(0.198, -0.115), new Vector2(0.217, -0.087),
    new Vector2(0.222, -0.045), new Vector2(0.222, 0.045), new Vector2(0.216, 0.087),
    new Vector2(0.198, 0.115), new Vector2(0.138, 0.115), new Vector2(0.138, -0.115),
  ], 38)
  const wheelCenter = new CylinderGeometry(0.111, 0.111, 0.212, 30)
  const rim = new TorusGeometry(0.133, 0.014, 7, 32)
  const spoke = new BoxGeometry(0.025, 0.015, 0.082)
  const ring = new TorusGeometry(0.174, 0.005, 5, 32)
  for (const x of [-0.472, 0.472]) {
    for (const z of [-0.46, 0.48]) {
      const axle = new Group()
      const wheel = new Group()
      axle.rotation.z = Math.PI / 2
      axle.position.set(x, 0.222, z)
      axle.add(wheel)
      car.add(axle)
      wheels.push(wheel)

      part(wheel, tire, rubber, [0, 0, 0])
      part(wheel, wheelCenter, frame, [0, 0, 0])
      const outside = -Math.sign(x) * 0.111
      part(wheel, rim, metal, [0, outside, 0]).rotation.x = Math.PI / 2
      part(wheel, ring, frame, [0, outside, 0]).rotation.x = Math.PI / 2
      for (let index = 0; index < 5; index++) {
        const angle = index * Math.PI * 2 / 5
        const mesh = part(wheel, spoke, metal, [Math.sin(angle) * 0.073, outside, Math.cos(angle) * 0.073])
        mesh.rotation.y = angle
      }
    }
  }

  return { car, wheels }
}
