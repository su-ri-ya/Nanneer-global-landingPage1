import * as THREE from "three"
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js"
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js"

export type V3 = [number, number, number]
export const mix = (a: number, b: number, t: number) => a + (b - a) * t
export const smooth = (t: number) => { const x = Math.min(1, Math.max(0, t)); return x * x * (3 - 2 * x) }

const std = (color: string, roughness: number, metalness = 0) => new THREE.MeshStandardMaterial({ color, roughness, metalness, vertexColors: true })

/** Stains, streaks and joints worked out from the position in the world, so nothing needs a texture file. */
export function weather(m: THREE.MeshStandardMaterial, kind: "wall" | "floor" | "lawn" | "road", amount: number) {
  m.onBeforeCompile = (s) => {
    s.vertexShader = s.vertexShader.replace("#include <common>", "#include <common>\nvarying vec3 vAt;").replace("#include <project_vertex>", "#include <project_vertex>\nvAt = (modelMatrix * vec4(transformed, 1.0)).xyz;")
    const look = {
      wall: "float n = fbm(vec3(vAt.x * 1.6, vAt.y * 0.35, vAt.z * 1.6)) * 0.65 + fbm(vAt * 5.0) * 0.35; float j = 0.0;",
      floor: "float n = fbm(vAt * 0.45) * 0.6 + fbm(vAt * 4.0) * 0.4; vec2 q = abs(fract(vAt.xz / 5.0) - 0.5) * 5.0; float j = 1.0 - smoothstep(0.02, 0.05, min(2.5 - q.x, 2.5 - q.y));",
      lawn: "float n = fbm(vAt * 0.12) * 0.5 + fbm(vAt * 2.6) * 0.5; float j = 0.0;",
      road: "float n = fbm(vAt * 0.4) * 0.4 + fbm(vAt * 9.0) * 0.6; float j = 0.0;",
    }[kind]
    s.fragmentShader = s.fragmentShader.replace("#include <common>", `#include <common>
varying vec3 vAt;
float h3(vec3 p) { p = fract(p * 0.3183 + 0.1); p *= 17.0; return fract(p.x * p.y * p.z * (p.x + p.y + p.z)); }
float ns(vec3 x) { vec3 i = floor(x), f = fract(x); f = f * f * (3.0 - 2.0 * f); return mix(mix(mix(h3(i), h3(i + vec3(1,0,0)), f.x), mix(h3(i + vec3(0,1,0)), h3(i + vec3(1,1,0)), f.x), f.y), mix(mix(h3(i + vec3(0,0,1)), h3(i + vec3(1,0,1)), f.x), mix(h3(i + vec3(0,1,1)), h3(i + vec3(1,1,1)), f.x), f.y), f.z); }
float fbm(vec3 p) { return ns(p) * 0.55 + ns(p * 2.1 + 7.0) * 0.3 + ns(p * 4.3 + 3.0) * 0.15; }`).replace("#include <color_fragment>", `#include <color_fragment>
{ ${look} diffuseColor.rgb *= 1.0 + (n - 0.5) * ${amount.toFixed(2)}; diffuseColor.rgb *= 1.0 - j * 0.28; }`)
  }
  m.customProgramCacheKey = () => kind + amount
  return m
}

/** Tileable ripples, computed once and shared by every water surface. */
function ripples() {
  const n = 128, data = new Uint8Array(n * n * 4)
  const waves = [[1, 2, 0.9], [3, -1, 0.6], [-2, 4, 0.45], [5, 3, 0.3], [-6, 2, 0.22], [4, -7, 0.18]]
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
    let dx = 0, dy = 0
    waves.forEach(([a, b, amp], i) => { const c = Math.cos(((a * x + b * y) / n) * Math.PI * 2 + i * 1.9) * amp; dx += c * a * 0.16; dy += c * b * 0.16 })
    const l = Math.hypot(dx, dy, 1), o = (y * n + x) * 4
    data[o] = (dx / l * 0.5 + 0.5) * 255; data[o + 1] = (dy / l * 0.5 + 0.5) * 255; data[o + 2] = (1 / l * 0.5 + 0.5) * 255; data[o + 3] = 255
  }
  const t = new THREE.DataTexture(data, n, n)
  t.wrapS = t.wrapT = THREE.RepeatWrapping
  t.magFilter = THREE.LinearFilter
  t.minFilter = THREE.LinearMipmapLinearFilter
  t.generateMipmaps = true
  t.needsUpdate = true
  return t
}

/** Everything that never moves is collected here and merged into one mesh per material. */
export class Kit {
  root = new THREE.Group()
  at = new THREE.Vector3()
  ripple: THREE.Texture
  constructor(like?: Kit) { this.ripple = like ? like.ripple : ripples(); if (like) this.mat = like.mat }
  mat = {
    concrete: weather(std("#c9cdca", 0.88), "wall", 0.42), slab: weather(std("#a9b0b0", 0.94), "floor", 0.4), steel: std("#c9d2d6", 0.36, 0.4), dark: std("#1b3344", 0.55, 0.2), blue: std("#0067b1", 0.38, 0.1),
    yellow: std("#ffbe1a", 0.5), white: std("#f4f7f7", 0.5), grate: std("#73838b", 0.6, 0.5), green: weather(std("#4a6847", 0.95), "lawn", 0.9), leaf: weather(std("#647f52", 0.95), "lawn", 0.9), soil: std("#5b4a36", 1), sand: std("#dcb565", 1), carbon: std("#20282c", 1), resin: std("#d07a35", 1), skin: std("#c08d69", 0.8), grass: weather(std("#7f9670", 1), "lawn", 0.6), tar: weather(std("#6c7579", 0.96), "road", 0.35),
  }
  glass = new THREE.MeshStandardMaterial({ color: "#dff2f7", transparent: true, opacity: 0.16, roughness: 0.05, metalness: 0.1, depthWrite: false })
  private leaves?: THREE.BufferGeometry[]
  private bins = new Map<THREE.Material, THREE.BufferGeometry[]>()

  add(geo: THREE.BufferGeometry, mat: THREE.Material, p: V3 = [0, 0, 0], r: V3 = [0, 0, 0]) {
    const g = geo.index ? geo.toNonIndexed() : geo
    g.applyMatrix4(new THREE.Matrix4().compose(new THREE.Vector3(...p).add(this.at), new THREE.Quaternion().setFromEuler(new THREE.Euler(...r)), new THREE.Vector3(1, 1, 1)))
    // Ground contact shading, baked into the vertices.
    const pos = g.attributes.position, shade = new Float32Array(pos.count * 3)
    for (let i = 0; i < pos.count; i++) shade.fill(mix(0.72, 1, smooth(pos.getY(i) / 3 + 0.12)), i * 3, i * 3 + 3)
    g.setAttribute("color", new THREE.BufferAttribute(shade, 3))
    const bin = this.bins.get(mat) ?? []
    bin.push(g)
    this.bins.set(mat, bin)
  }
  box(m: THREE.Material, p: V3, s: V3, r: V3 = [0, 0, 0], round = 0.06) { this.add(new RoundedBoxGeometry(s[0], s[1], s[2], 2, Math.min(round, Math.min(...s) / 2.1)), m, p, r) }
  cyl(m: THREE.Material, p: V3, radius: number, h: number, r: V3 = [0, 0, 0], seg = 28, top = radius) { this.add(new THREE.CylinderGeometry(top, radius, h, seg), m, p, r) }
  ball(m: THREE.Material, p: V3, radius: number) { this.add(new THREE.SphereGeometry(radius, 20, 14), m, p) }

  curve(points: V3[], bend = 0.55) {
    const v = points.map((p) => new THREE.Vector3(...p)), path = new THREE.CurvePath<THREE.Vector3>()
    let from = v[0]
    for (let i = 1; i < v.length - 1; i++) {
      const a = v[i].clone().add(v[i - 1].clone().sub(v[i]).setLength(bend)), b = v[i].clone().add(v[i + 1].clone().sub(v[i]).setLength(bend))
      path.add(new THREE.LineCurve3(from, a)); path.add(new THREE.QuadraticBezierCurve3(a, v[i], b)); from = b
    }
    path.add(new THREE.LineCurve3(from, v[v.length - 1]))
    return path
  }
  pipe(points: V3[], radius = 0.22, m: THREE.Material = this.mat.blue) {
    const path = this.curve(points, radius * 2.4), segs = Math.ceil(path.getLength() * 3) + 8
    this.add(new THREE.TubeGeometry(path, segs, radius, 14), m)
    const flange = (a: V3, b: V3) => {
      const d = new THREE.Vector3(...b).sub(new THREE.Vector3(...a)).normalize()
      const e = new THREE.Euler().setFromQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d))
      this.cyl(this.mat.steel, [a[0] + d.x * 0.1, a[1] + d.y * 0.1, a[2] + d.z * 0.1], radius * 1.5, 0.12, [e.x, e.y, e.z], 20)
    }
    flange(points[0], points[1])
    flange(points[points.length - 1], points[points.length - 2])
  }
  rail(points: V3[]) {
    for (let i = 1; i < points.length; i++) {
      const a = new THREE.Vector3(...points[i - 1]), b = new THREE.Vector3(...points[i]), n = Math.max(1, Math.round(a.distanceTo(b) / 1.6))
      for (const y of [1.05, 0.55]) this.add(new THREE.TubeGeometry(new THREE.LineCurve3(a.clone().setY(a.y + y), b.clone().setY(b.y + y)), 1, 0.035, 6), this.mat.yellow)
      for (let k = 0; k <= n; k++) { const q = a.clone().lerp(b, k / n); this.cyl(this.mat.yellow, [q.x, q.y + 0.53, q.z], 0.035, 1.06, [0, 0, 0], 6) }
    }
  }
  walk(x0: number, x1: number, z0: number, z1: number, y: number) { this.box(this.mat.grate, [(x0 + x1) / 2, y, (z0 + z1) / 2], [x1 - x0, 0.1, z1 - z0], [0, 0, 0], 0.02) }
  stairs(x: number, z: number, h: number, dir = 1) {
    const n = Math.round(h / 0.25)
    for (let i = 0; i < n; i++) this.box(this.mat.grate, [x - dir * (n - i) * 0.27, (i + 0.8) * (h / n), z], [0.3, 0.06, 1], [0, 0, 0], 0.01)
    for (const side of [-0.52, 0.52]) this.rail([[x - dir * n * 0.27, 0, z + side], [x, h, z + side]])
  }
  person(x: number, y: number, z: number, turn = 0) {
    const c = Math.cos(turn), s = Math.sin(turn), at = (a: number, h: number, b: number): V3 => [x + a * c + b * s, y + h, z - a * s + b * c]
    for (const a of [-0.11, 0.11]) this.add(new THREE.CapsuleGeometry(0.09, 0.66, 4, 10), this.mat.dark, at(a, 0.42, 0))
    this.add(new THREE.CapsuleGeometry(0.2, 0.42, 6, 14), this.mat.blue, at(0, 1.12, 0))
    this.cyl(this.mat.yellow, at(0, 1.14, 0), 0.212, 0.09, [0, 0, 0], 16)
    this.add(new THREE.CapsuleGeometry(0.06, 0.5, 4, 8), this.mat.blue, at(-0.245, 1.1, 0.03), [0.15, turn, 0.12])
    this.add(new THREE.CapsuleGeometry(0.06, 0.34, 4, 8), this.mat.blue, at(0.235, 1.2, 0.13), [-0.9, turn, 0])
    this.box(this.mat.white, at(0.16, 1.12, 0.34), [0.24, 0.32, 0.03], [-0.5, turn, 0], 0.01)
    this.ball(this.mat.skin, at(0, 1.6, 0), 0.115)
    this.add(new THREE.SphereGeometry(0.145, 18, 10, 0, Math.PI * 2, 0, Math.PI / 2), this.mat.yellow, at(0, 1.62, 0))
    this.cyl(this.mat.yellow, at(0, 1.625, 0.03), 0.17, 0.02, [0, 0, 0], 18)
  }
  tree(x: number, z: number, h: number) {
    this.cyl(this.mat.soil, [x, h * 0.25, z], 0.09, h * 0.5, [0, 0, 0], 8)
    // Leaves in rough clumps, so the outline is broken up. The shape is made once, then scaled and turned.
    this.leaves ??= [0, 1].map((dark) => {
      const parts: THREE.BufferGeometry[] = []
      for (let i = 0; i < 26; i++) {
        if ((i % 3 ? 1 : 0) !== dark) continue
        const a = i * 2.4, up = (i + 0.5) / 26, wide = Math.sin(Math.pow(up, 0.8) * Math.PI) * 0.27 + 0.03, g = new THREE.SphereGeometry(0.13 + ((i * 7) % 5) * 0.012, 14, 10), q = g.attributes.position
        for (let v = 0; v < q.count; v++) { const n = 1 + Math.sin(q.getX(v) * 23 + i) * Math.sin(q.getY(v) * 27) * Math.sin(q.getZ(v) * 21 + i) * 0.4; q.setXYZ(v, q.getX(v) * n, q.getY(v) * n, q.getZ(v) * n) }
        g.computeVertexNormals()
        parts.push(g.translate(Math.cos(a) * wide, 0.42 + up * 0.55, Math.sin(a) * wide))
      }
      return mergeGeometries(parts).toNonIndexed()
    })
    this.leaves.forEach((g, dark) => this.add(g.clone().scale(h, h, h), dark ? this.mat.green : this.mat.leaf, [x, 0, z], [0, x, 0]))
  }

  /** A box of water: shaded sides, and a rippled reflecting top. */
  water(x0: number, x1: number, z0: number, z1: number, h: number, colour: string, y0 = 0.3) {
    const g = new THREE.Group(), w = x1 - x0, d = z1 - z0
    const body = new THREE.MeshStandardMaterial({ color: colour, roughness: 0.25, transparent: true, opacity: 0.9, vertexColors: true })
    const box = new THREE.BoxGeometry(w, 1, d, 1, 6, 1), c = new Float32Array(box.attributes.position.count * 3)
    for (let i = 0; i < box.attributes.position.count; i++) c.fill(mix(0.42, 1.15, box.attributes.position.getY(i) + 0.5), i * 3, i * 3 + 3)
    box.setAttribute("color", new THREE.BufferAttribute(c, 3))
    const sides = new THREE.Mesh(box, body)
    const map = this.ripple.clone(); map.repeat.set(w / 8, d / 8); map.needsUpdate = true
    const skin = new THREE.MeshStandardMaterial({ color: colour, roughness: 0.07, metalness: 0.05, normalMap: map, normalScale: new THREE.Vector2(0.17, 0.17), envMapIntensity: 1.25 })
    const top = new THREE.Mesh(new THREE.PlaneGeometry(w, d), skin)
    top.rotation.x = -Math.PI / 2
    top.receiveShadow = true
    g.add(sides, top)
    g.position.set((x0 + x1) / 2 + this.at.x, 0, (z0 + z1) / 2 + this.at.z)
    this.root.add(g)
    const level = (v: number) => { sides.scale.y = Math.max(0.01, v); sides.position.y = y0 + v / 2; top.position.y = y0 + v + 0.012 }
    level(h)
    const a = new THREE.Color()
    return { level, h, y0, x0: x0 + this.at.x, x1: x1 + this.at.x, z0, z1, colour: (from: string, to: string, t: number) => { a.set(from).lerp(TMP.set(to), t); body.color.copy(a); skin.color.copy(a) }, map }
  }
  /** Concrete basin with a glazed front, so the treatment inside can be seen. */
  basin(x0: number, x1: number, h: number, colour: string, z0 = -4, z1 = 4, fill = 0.82) {
    const c = this.mat.concrete, t = 0.35, cx = (x0 + x1) / 2, cz = (z0 + z1) / 2
    this.box(c, [cx, 0.15, cz], [x1 - x0 + t, 0.3, z1 - z0 + t])
    this.box(c, [cx, h / 2, z0], [x1 - x0 + t, h, t])
    for (const x of [x0, x1]) this.box(c, [x, h / 2, cz], [t, h, z1 - z0 + t])
    this.box(c, [cx, 0.42, z1], [x1 - x0, 0.5, t])
    this.box(this.mat.steel, [cx, h - 0.08, z1], [x1 - x0, 0.16, 0.18])
    const pane = new THREE.Mesh(new THREE.BoxGeometry(x1 - x0 - t, h - 0.8, 0.05), this.glass)
    pane.position.set(cx + this.at.x, h / 2 + 0.28, z1 + this.at.z)
    this.root.add(pane)
    for (let x = x0 + 2; x < x1 - 1; x += 2) this.box(this.mat.steel, [x, h / 2 + 0.25, z1 + 0.05], [0.07, h - 0.9, 0.1], [0, 0, 0], 0.01)
    return this.water(x0 + t / 2, x1 - t / 2, z0 + t / 2, z1 - 0.06, h * fill, colour)
  }
  moving<T extends THREE.Object3D>(o: T, p: V3) { o.position.set(p[0] + this.at.x, p[1] + this.at.y, p[2] + this.at.z); this.root.add(o); return o }
  mesh(geo: THREE.BufferGeometry, m: THREE.Material, p: V3, shadow = true) { const o = new THREE.Mesh(geo, m); o.castShadow = shadow; o.receiveShadow = true; return this.moving(o, p) }
  /** Status lamp on a post. t = 0 is alarm, 1 is healthy. */
  lamp(x: number, y: number, z: number) {
    this.cyl(this.mat.dark, [x, y - 0.22, z], 0.05, 0.44, [0, 0, 0], 12)
    const m = new THREE.MeshStandardMaterial({ color: "#d22", emissive: "#f22", emissiveIntensity: 1.6, roughness: 0.3 })
    this.mesh(new THREE.CylinderGeometry(0.085, 0.1, 0.22, 18), m, [x, y + 0.11, z], false)
    return (t: number, time: number) => { m.color.set("#e02a2a").lerp(TMP.set("#1fae5b"), t); m.emissive.copy(m.color); m.emissiveIntensity = t < 0.5 ? 0.9 + Math.sin(time * 7) * 0.8 : 0.45 }
  }
  /** Merges what was added since the last call. Called once per plant, so plants out of view cost nothing. */
  finish() {
    const bins = Array.from(this.bins)
    this.bins.clear()
    for (const [m, list] of bins) {
      const g = mergeGeometries(list)
      g.computeBoundingSphere()
      const o = new THREE.Mesh(g, m)
      o.castShadow = o.receiveShadow = true
      o.matrixAutoUpdate = false
      this.root.add(o)
    }
  }
}
const TMP = new THREE.Color()
