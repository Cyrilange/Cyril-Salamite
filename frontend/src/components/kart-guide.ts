import {
  CircleGeometry, CylinderGeometry, Group, MathUtils, Mesh, MeshBasicMaterial, MeshToonMaterial,
  Object3D, Sprite, SpriteMaterial, Vector3, type DataTexture, type Texture,
} from 'three'
import guideUrl from '../assets/kart-guide.glb?url'
import { disposeMeshes, loadInkModel } from './kart-ink'

function animateSupporter(model: Object3D) {
  const head = model.getObjectByName('Cap')!
  const shoulder = model.getObjectByName('Salute')!
  const elbow = model.getObjectByName('Wave')!
  const legs = ['Left', 'Right'].map((side) => ({
    thigh: model.getObjectByName(side + 'Thigh')!,
    shin: model.getObjectByName(side + 'Shin')!,
  }))

  return (progress: number) => {
    const stride = MathUtils.smoothstep(progress, 0, 0.12) * (1 - MathUtils.smoothstep(progress, 0.77, 1))
    const cycle = progress * Math.PI * 4
    legs.forEach(({ thigh, shin }, index) => {
      const phase = cycle + index * Math.PI
      const lift = Math.max(0, Math.cos(phase)) * stride
      thigh.rotation.x = Math.sin(phase) * stride * 0.42 + lift * 0.28
      shin.rotation.x = -lift * 0.64
    })
    const wave = MathUtils.smoothstep(progress, 0.28, 1)
    shoulder.rotation.z = MathUtils.lerp(1.13, -0.22, wave)
    elbow.rotation.z = MathUtils.lerp(1.18, 0.14, wave) + Math.sin(wave * Math.PI * 4) * wave * 0.38
    head.rotation.z = 0.13 * wave
    head.rotation.x = -0.07 * Math.sin(cycle) * stride
    return Math.abs(Math.sin(cycle)) * stride * 0.044
  }
}

export function createKartGuide(gradientMap: DataTexture) {
  const group = new Group()
  const marker = new Object3D()
  const sign = new Sprite(new SpriteMaterial({ toneMapped: false }))
  const pole = new Mesh(
    new CylinderGeometry(0.027, 0.033, 1.65, 10),
    new MeshToonMaterial({ color: 0x68422b, gradientMap }),
  )
  const shadow = new Mesh(
    new CircleGeometry(1, 16),
    new MeshBasicMaterial({ color: 0x263320, transparent: true, opacity: 0.26, depthWrite: false }),
  )

  group.visible = false
  // The left glove and pole share the same center, even during the walk.
  marker.position.set(0.32, 1.94, -0.272)
  sign.center.set(0.5, 0)
  sign.scale.set(1.43, 0.41, 1)
  pole.position.set(marker.position.x, 1.12, marker.position.z)
  shadow.rotation.x = -Math.PI / 2
  shadow.position.y = 0.012
  shadow.scale.set(0.26, 0.18, 1)
  const carrier = new Group()
  carrier.add(pole, marker, sign)
  group.add(carrier, shadow)

  const forward = new Vector3()
  let animate: ReturnType<typeof animateSupporter> | undefined
  let disposed = false

  return {
    group,
    marker,
    async load(onLoaded: () => void) {
      const model = await loadInkModel(guideUrl)
      if (disposed) {
        disposeMeshes(model)
        return
      }
      animate = animateSupporter(model)
      carrier.add(model)
      onLoaded()
    },
    display(texture: Texture | null) {
      sign.material.map = texture
      sign.material.needsUpdate = true
      sign.visible = texture !== null
      group.visible = true
    },
    pose(cameraPosition: Vector3, travel: Vector3, progress: number) {
      carrier.position.y = animate?.(progress) ?? 0
      forward.copy(cameraPosition).sub(group.position).normalize()
      forward.lerp(travel, Math.sin(Math.PI * progress) * 0.64)
      group.rotation.y = Math.atan2(-forward.x, -forward.z)
      sign.position.copy(marker.position)
      if (progress === 1) sign.visible = false
    },
    dispose() {
      disposed = true
      sign.material.dispose()
    },
  }
}
