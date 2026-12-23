import { BackSide, BufferGeometry, Mesh, ShaderMaterial, type Material, type Object3D } from 'three'
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js'

// Group the painted vertex colors into cool shadows, flat midtones and a hard key light.
function celPaint() {
  return new ShaderMaterial({
    vertexColors: true,
    vertexShader: `
      varying vec3 paint;
      varying vec3 normalView;
      void main() {
        paint = color.rgb;
        normalView = normalMatrix * normal;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: `
      varying vec3 paint;
      varying vec3 normalView;
      void main() {
        vec3 n = normalize(normalView);
        float light = dot(n, normalize(vec3(-0.65, 0.9, 0.45)));
        vec3 shade = mix(vec3(0.38, 0.39, 0.55), vec3(0.78, 0.75, 0.82), step(0.02, light));
        shade = mix(shade, vec3(1.05, 1.0, 0.99), step(0.46, light));
        vec3 rgb = paint * shade;
        float shine = step(0.947, dot(n, normalize(vec3(-0.45, 0.70, 0.56))));
        rgb += (0.13 * shine + 0.18 * step(n.z, 0.31) * step(0.2, light)) * sqrt(paint);
        gl_FragColor = vec4(rgb, 1.0);
        #include <colorspace_fragment>
      }
    `,
  })
}

function inkOutline() {
  return new ShaderMaterial({
    side: BackSide,
    vertexShader: `
      void main() {
        vec4 view = modelViewMatrix * vec4(position, 1.0);
        view.xy += (normalMatrix * normal).xy * 0.009;
        gl_Position = projectionMatrix * view;
      }
    `,
    fragmentShader: `
      void main() {
        gl_FragColor = vec4(0.004, 0.005, 0.014, 1.0);
        #include <colorspace_fragment>
      }
    `,
  })
}

// Blender bakes the helmet graphics, fabric and lettering into vertex colors.
export async function loadInkModel(url: string) {
  const { scene } = await new GLTFLoader().loadAsync(url)
  const paint = celPaint()
  const outline = inkOutline()
  const parts: Mesh[] = []
  scene.traverse((part) => {
    if (part instanceof Mesh) parts.push(part)
  })
  const originals = new Set(parts.flatMap((part) => part.material))
  for (const part of parts) {
    part.castShadow = true
    part.material = paint
    part.add(new Mesh(part.geometry, outline))
  }
  originals.forEach((material) => material.dispose())
  return scene
}

export function disposeMeshes(root: Object3D) {
  const geometries = new Set<BufferGeometry>()
  const materials = new Set<Material>()
  root.traverse((part) => {
    if (part instanceof Mesh) {
      geometries.add(part.geometry)
      if (Array.isArray(part.material)) part.material.forEach((material) => materials.add(material))
      else materials.add(part.material)
    }
  })
  geometries.forEach((geometry) => geometry.dispose())
  materials.forEach((material) => material.dispose())
}
