import * as THREE from "three"
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js"
import { EffectComposer } from "three/examples/jsm/postprocessing/EffectComposer.js"
import { GTAOPass } from "three/examples/jsm/postprocessing/GTAOPass.js"
import { OutputPass } from "three/examples/jsm/postprocessing/OutputPass.js"
import { RenderPass } from "three/examples/jsm/postprocessing/RenderPass.js"
import { Kit, mix, smooth, weather, type V3 } from "./kit"

const HAZE = "#e3eff5"
type Act = (s: number, t: number, dt: number) => void
/** target, distance, turn and height angle in degrees */
export type Stop = { to: V3; d: number; turn: number; lift: number; act?: number }

const E = 72, W = 144
/** The camera's stops, in the same order as the text on the page. */
export const STOPS: Stop[] = [
  { to: [14, 1, 0], d: 88, turn: -38, lift: 13 },
  { to: [9, 1, 0], d: 80, turn: -16, lift: 16 },
  { to: [30, 2, 1], d: 34, turn: -26, lift: 17, act: 0 },
  { to: [-6, 1.8, 4], d: 27, turn: -22, lift: 13, act: 1 },
  { to: [12.6, 1.7, 8], d: 13, turn: 18, lift: 8, act: 2 },
  { to: [0, 2.6, 0], d: 38, turn: 24, lift: 22, act: 3 },
  { to: [E + 6, 1, 0], d: 70, turn: -16, lift: 15 },
  { to: [E - 9, 2.2, 2], d: 27, turn: -20, lift: 14, act: 4 },
  { to: [E + 26.6, 1.8, 4], d: 16, turn: -24, lift: 10, act: 5 },
  { to: [E + 0.5, 2, 6], d: 20, turn: 20, lift: 12, act: 6 },
  { to: [E + 13, 1, 9], d: 25, turn: 22, lift: 17, act: 7 },
  { to: [W + 5, 1, 0], d: 62, turn: -16, lift: 13 },
  { to: [W + 2, 1.6, 8], d: 15, turn: -18, lift: 9, act: 8 },
  { to: [W - 5.5, 2.8, 0], d: 22, turn: -20, lift: 8, act: 9 },
  { to: [W + 9.5, 2.1, 2], d: 19, turn: 22, lift: 10, act: 10 },
  { to: [W + 20, 2.4, 2], d: 24, turn: -22, lift: 11, act: 11 },
]

/** The three plants as one 3D scene. Only used by render.ts to make the films: the website itself never loads it. */
export async function createWorld(canvas: HTMLCanvasElement, small = false) {
  const gl = new THREE.WebGLRenderer({ canvas, antialias: true, preserveDrawingBuffer: true, powerPreference: "high-performance" })
  gl.setPixelRatio(1)
  gl.toneMapping = THREE.NeutralToneMapping
  gl.toneMappingExposure = 1.08
  gl.shadowMap.enabled = true
  gl.shadowMap.type = THREE.PCFSoftShadowMap
  gl.shadowMap.autoUpdate = false
  const scene = new THREE.Scene()
  scene.background = new THREE.Color(HAZE)
  const fog = new THREE.Fog(HAZE, 72, 185)
  scene.fog = fog
  const pm = new THREE.PMREMGenerator(gl)
  scene.environment = pm.fromScene(new RoomEnvironment(), 0.04).texture
  scene.environmentIntensity = 0.36
  scene.add(new THREE.HemisphereLight("#dcecf7", "#8f9a86", 0.75))
  const sun = new THREE.DirectionalLight("#ffe9c4", 3.3)
  sun.castShadow = true
  sun.shadow.mapSize.set(4096, 4096)
  sun.shadow.bias = -0.0004
  sun.shadow.normalBias = 0.05
  sun.shadow.radius = 4
  scene.add(sun, sun.target)
  const cam = new THREE.PerspectiveCamera(28, 1, 1, 320)

  const k = new Kit(), M = k.mat, acts: Act[] = [], always: ((t: number, dt: number) => void)[] = []
  scene.add(k.root)
  // Sky: haze at the horizon, blue above.
  const dome = new THREE.Mesh(new THREE.SphereGeometry(290, 32, 16), new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, fog: false, uniforms: { a: { value: new THREE.Color(HAZE) }, b: { value: new THREE.Color("#7fb6da") } }, vertexShader: "varying vec3 p; void main() { p = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }", fragmentShader: "uniform vec3 a; uniform vec3 b; varying vec3 p; void main() { gl_FragColor = vec4(mix(a, b, smoothstep(0.03, 0.45, normalize(p).y)) + (fract(sin(dot(gl_FragCoord.xy, vec2(12.9898, 78.233))) * 43758.5453) - 0.5) * 0.008, 1.0);\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n}" }))
  scene.add(dome)
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(900, 700), weather(new THREE.MeshStandardMaterial({ color: "#93ad8a", roughness: 1 }), "lawn", 0.5))
  ground.rotation.x = -Math.PI / 2
  ground.position.set(80, -0.02, 0)
  ground.receiveShadow = true
  scene.add(ground)

  const bubbles = (b: { x0: number; x1: number; z0: number; z1: number; h: number; y0: number }, n: number) => {
    const mesh = new THREE.InstancedMesh(new THREE.SphereGeometry(1, 8, 6), new THREE.MeshStandardMaterial({ color: "#fff", roughness: 0.1, transparent: true, opacity: 0.8 }), n)
    mesh.frustumCulled = false
    const seeds = Array.from({ length: n }, (_, i) => ({ x: mix(b.x0 + 0.6, b.x1 - 0.6, Math.random()), z: i % 3 ? b.z1 + 0.02 - Math.random() * 0.08 : mix(b.z0 + 0.5, b.z1 - 0.5, Math.random()), q: Math.random(), v: 0.22 + Math.random() * 0.2, r: 0.025 + Math.random() * 0.05 })), m = new THREE.Matrix4()
    k.root.add(mesh)
    return (power: number, t: number, dt: number) => {
      seeds.forEach((o, i) => { o.q += dt * o.v; if (o.q > 1) o.q = 0; const r = o.r * smooth(power * 1.6 - i / n) * (0.6 + o.q * 0.7); m.makeScale(r, r, r).setPosition(o.x + Math.sin(t * 2 + i) * 0.08, b.y0 + o.q * b.h, o.z); mesh.setMatrixAt(i, m) })
      mesh.instanceMatrix.needsUpdate = true
    }
  }
  /** A clear pipe with water running through it: the stripes travel while power is above 0. */
  const flow = (points: V3[], r: number) => {
    const c = document.createElement("canvas"); c.width = 64; c.height = 8
    const x = c.getContext("2d")!; const run = x.createLinearGradient(0, 0, 64, 0); run.addColorStop(0, "#0a6fb8"); run.addColorStop(0.55, "#49aee6"); run.addColorStop(0.72, "#a5e0f8"); run.addColorStop(0.78, "#0a6fb8"); run.addColorStop(1, "#0a6fb8"); x.fillStyle = run; x.fillRect(0, 0, 64, 8)
    const map = new THREE.CanvasTexture(c); map.wrapS = map.wrapT = THREE.RepeatWrapping; map.colorSpace = THREE.SRGBColorSpace
    const path = k.curve(points, r * 2.4), len = path.getLength()
    map.repeat.set(len / 1.7, 1)
    const m = new THREE.MeshStandardMaterial({ map, roughness: 0.25, color: "#fff" })
    k.mesh(new THREE.TubeGeometry(path, Math.ceil(len * 3), r, 14), m, [0, 0, 0])
    return (power: number, dt: number) => { map.offset.x -= dt * 1.1 * power; m.color.setScalar(mix(0.42, 1, power)) }
  }
  const rotor = (p: V3, r: number, blades: number, m: THREE.Material = M.steel, axis: "y" | "z" = "y") => {
    const g = new THREE.Group()
    for (let i = 0; i < blades; i++) { const b = new THREE.Mesh(new THREE.BoxGeometry(r, 0.05, r * 0.26), m); b.position.x = r / 2; b.rotation.x = 0.5; const a = new THREE.Group(); a.rotation.y = (i / blades) * Math.PI * 2; a.add(b); g.add(a) }
    if (axis === "z") { const o = new THREE.Group(); g.rotation.x = 0; o.rotation.x = Math.PI / 2; o.add(g); k.moving(o, p) } else k.moving(g, p)
    return (v: number) => { g.rotation.y += v }
  }
  const slab = (x0: number, x1: number, z0: number, z1: number) => k.box(M.slab, [(x0 + x1) / 2, -0.02, (z0 + z1) / 2], [x1 - x0, 0.18, z1 - z0])
  const clarifier = (x: number, r: number, colour: string) => {
    k.add(new THREE.CylinderGeometry(r + 0.35, r + 0.35, 3.6, 64, 1, true), M.concrete, [x, 1.8, 0])
    k.add(new THREE.RingGeometry(r, r + 0.35, 64), M.concrete, [x, 3.6, 0], [-Math.PI / 2, 0, 0])
    const inner = M.concrete.clone(); inner.side = THREE.BackSide
    k.add(new THREE.CylinderGeometry(r, r, 3.6, 64, 1, true), inner, [x, 1.8, 0])
    const map = k.ripple.clone(); map.repeat.set(2, 2); map.needsUpdate = true
    const m = new THREE.MeshStandardMaterial({ color: colour, roughness: 0.06, normalMap: map, normalScale: new THREE.Vector2(0.14, 0.14), envMapIntensity: 1.25 })
    const top = k.mesh(new THREE.CircleGeometry(r, 64), m, [x, 3.1, 0], false); top.rotation.x = -Math.PI / 2
    k.cyl(M.concrete, [x, 1.9, 0], 0.9, 3.8)
    k.add(new THREE.TorusGeometry(r - 0.5, 0.06, 6, 72), M.steel, [x, 3.2, 0], [Math.PI / 2, 0, 0])
    const bridge = new THREE.Group(), b = (s: V3, p: V3, mm: THREE.Material) => { const o = new THREE.Mesh(new THREE.BoxGeometry(...s), mm); o.position.set(...p); o.castShadow = true; bridge.add(o) }
    const paint = new THREE.MeshStandardMaterial({ color: "#ffbe1a", roughness: 0.5 }), metal = new THREE.MeshStandardMaterial({ color: "#8c9ba3", roughness: 0.5, metalness: 0.5 })
    b([r + 0.4, 0.14, 1], [r / 2, 0, 0], metal)
    for (const z of [-0.48, 0.48]) { b([r + 0.4, 0.06, 0.06], [r / 2, 1.05, z], paint); b([r + 0.4, 0.05, 0.05], [r / 2, 0.55, z], paint); for (let i = 0; i <= 4; i++) b([0.06, 1.05, 0.06], [0.1 + (i / 4) * r, 0.52, z], paint) }
    b([0.7, 0.7, 0.7], [0, 0.4, 0], new THREE.MeshStandardMaterial({ color: "#0067b1", roughness: 0.4 }))
    k.moving(bridge, [x, 3.95, 0])
    always.push((t, dt) => { bridge.rotation.y -= dt * 0.09; map.offset.set(t * 0.012, t * 0.008) })
    return m
  }
  const vessel = (x: number, z: number, r: number, h: number, bed: THREE.Material, colour: string) => {
    const y = 0.9
    for (const a of [0.8, 2.4, 3.9, 5.5]) k.cyl(M.dark, [x + Math.cos(a) * r * 0.8, y / 2, z + Math.sin(a) * r * 0.8], 0.08, y + 0.4, [0, 0, 0], 8)
    // The front third is cut away to show the bed.
    const open = 1.15, shell = new THREE.CylinderGeometry(r, r, h, 48, 1, true, open / 2, Math.PI * 2 - open)
    k.add(shell, M.white, [x, y + h / 2, z])
    const inner = M.steel.clone(); inner.side = THREE.BackSide
    k.add(new THREE.CylinderGeometry(r - 0.05, r - 0.05, h, 48, 1, true, open / 2, Math.PI * 2 - open), inner, [x, y + h / 2, z])
    for (const up of [1, -1]) { const d = new THREE.SphereGeometry(r, 36, 12, 0, Math.PI * 2, 0, Math.PI / 2); d.scale(1, 0.5, 1); k.add(d, M.white, [x, y + (up > 0 ? h : 0), z], [up > 0 ? 0 : Math.PI, 0, 0]) }
    for (const s of [0.02, 0.98]) k.add(new THREE.TorusGeometry(r, 0.07, 8, 48), M.blue, [x, y + h * s, z], [Math.PI / 2, 0, 0])
    k.cyl(bed, [x, y + h * 0.3, z], r - 0.12, h * 0.5, [0, 0, 0], 40)
    k.cyl(M.slab, [x, y + h * 0.03, z], r - 0.12, h * 0.08, [0, 0, 0], 40)
    const m = new THREE.MeshStandardMaterial({ color: colour, roughness: 0.12, transparent: true, opacity: 0.86 })
    k.mesh(new THREE.CylinderGeometry(r - 0.12, r - 0.12, h * 0.4, 40), m, [x, y + h * 0.75, z], false)
    return m
  }
  const pump = (x: number, z: number) => {
    k.box(M.dark, [x, 0.2, z], [2.6, 0.22, 1.1]); k.cyl(M.blue, [x - 0.45, 0.82, z], 0.42, 1.25, [0, 0, Math.PI / 2]); k.cyl(M.steel, [x + 0.35, 0.82, z], 0.14, 0.7, [0, 0, Math.PI / 2])
    k.cyl(M.blue, [x + 0.85, 0.85, z], 0.55, 0.42, [0, 0, Math.PI / 2])
    for (let i = 0; i < 6; i++) k.cyl(M.blue, [x - 0.95 + i * 0.2, 0.82, z], 0.47, 0.04, [0, 0, Math.PI / 2])
  }

  // ---------- Site: road and planting ----------
  k.box(M.tar, [75, -0.05, 21], [420, 0.14, 9], [0, 0, 0], 0.01)
  for (const z of [16.3, 25.7]) k.box(M.concrete, [75, 0.02, z], [420, 0.24, 0.35], [0, 0, 0], 0.03)
  for (let x = -60; x < 210; x += 6) k.box(M.white, [x, 0.03, 21], [2.6, 0.02, 0.14], [0, 0, 0], 0.005)
  for (const x of [52, 122]) k.box(M.tar, [x - 4, -0.04, 6], [7, 0.14, 21], [0, 0, 0], 0.01)
  const plots: [number, number, number][] = [[-30, -14, 4.2], [-24, -13, 3.4], [-9, -13, 3.8], [6, -14, 4.6], [20, -13, 3.6], [31, -13.5, 4.4], [47, -5, 4.6], [48.5, 6, 3.6], [62, -13, 4], [82, -13.5, 4.6], [97, -13, 3.8], [111, -4, 4.8], [118, -13, 4], [134, -13, 4.4], [152, -13.5, 3.8], [168, -13, 4.6], [180, -5, 4.4]]
  for (const [x, z, h] of plots) { k.tree(x, z, h) }
  k.finish()

  // ---------- STP ----------
  slab(-22, 44, -9, 12)
  const s1 = k.basin(-19, -13, 4, "#7c7a4a"), s2 = k.basin(-13, 1, 4, "#7f8a4c")
  for (let i = 0; i < 9; i++) k.box(M.steel, [-16.4 + i * 0.02, 2.2, -3.4 + i * 0.85], [0.1, 4.6, 0.12], [0, 0, 0.22], 0.02)
  k.walk(-19, 1, -5.6, -4.2, 4); k.rail([[-19, 4, -5.6], [1, 4, -5.6]]); k.walk(-13.6, -12.4, -4.2, 4.2, 4.06); k.rail([[-13.6, 4.1, -4.2], [-13.6, 4.1, 4.2]]); k.rail([[-12.4, 4.1, -4.2], [-12.4, 4.1, 4.2]]); k.stairs(-19, -4.9, 4)
  for (let x = -11.5; x < 0.5; x += 1.6) { k.pipe([[x, 4.6, -4.4], [x, 0.7, -3.4], [x, 0.7, 3.4]], 0.07, M.steel) }
  k.pipe([[-13, 4.6, -4.4], [1, 4.6, -4.4]], 0.16)
  const air = bubbles(s2, small ? 90 : 220)
  const cl = clarifier(7.6, 4.6, "#6fa39a")
  k.pipe([[1.2, 2.6, 0], [2.7, 2.6, 0]], 0.3)
  vessel(16, -1.4, 1.2, 3.2, M.sand, "#7cc0cd"); vessel(19.2, -1.4, 1.2, 3.2, M.carbon, "#90d2e2")
  k.pipe([[12.4, 1.2, -1], [13.6, 1.2, -1], [13.6, 5.6, -1.4], [16, 5.6, -1.4], [16, 4.6, -1.4]], 0.2); k.pipe([[16, 0.5, -1.4], [17.6, 0.5, -1.4], [17.6, 5.6, -1.4], [19.2, 5.6, -1.4], [19.2, 4.6, -1.4]], 0.2); k.pipe([[19.2, 0.5, -1.4], [21, 0.5, -1.4], [21, 3.3, -1.4], [22.2, 3.3, -1.4]], 0.2)
  const s3 = k.basin(22, 29, 3.6, "#8fd3e6")
  // cooling tower and garden
  k.add(new THREE.CylinderGeometry(2.1, 2.7, 4.6, 40, 1, true), M.white, [36, 3.2, -3.4]); const lip = M.dark.clone(); lip.side = THREE.DoubleSide; k.add(new THREE.CylinderGeometry(2.05, 2.05, 0.9, 40, 1, true), lip, [36, 5.7, -3.4])
  for (let i = 0; i < 10; i++) k.box(M.dark, [36 + Math.cos(i * 0.628) * 2.6, 0.5, -3.4 + Math.sin(i * 0.628) * 2.6], [0.14, 1, 0.14]); k.cyl(M.concrete, [36, 0.2, -3.4], 3.1, 0.4)
  const fan = rotor([36, 5.85, -3.4], 1.9, 6)
  k.box(M.grass, [36.5, 0.12, 5.4], [10, 0.24, 7.4]); for (const [x, z, h] of [[33, 4, 2.8], [35.4, 7, 3.4], [38, 3.6, 3], [40, 6.4, 2.5], [33.6, 7.8, 2]]) k.tree(x, z, h)
  const reuse1 = flow([[29.3, 1.2, -1.5], [31.2, 1.2, -1.5], [31.2, 1.2, -3.4], [33.6, 1.2, -3.4]], 0.26), reuse2 = flow([[29.3, 1.2, 1.6], [31, 1.2, 1.6], [31, 0.45, 5.4], [32.6, 0.45, 5.4]], 0.26)
  const spill = k.mesh(new THREE.CircleGeometry(1, 40), new THREE.MeshStandardMaterial({ color: "#7cc6da", roughness: 0.05, transparent: true, opacity: 0.85 }), [25.5, 0.1, 6.6], false); spill.rotation.x = -Math.PI / 2
  const fall = k.mesh(new THREE.BoxGeometry(1.4, 3.4, 0.08), new THREE.MeshStandardMaterial({ color: "#bfeaf5", roughness: 0.1, transparent: true, opacity: 0.7 }), [25.5, 1.75, 4.35], false)
  acts.push((s, _t, dt) => { s3.level(mix(3.28, 2.7, s)); fall.visible = s < 0.6; fall.scale.set(1 - s, 1, 1); const r = mix(3.1, 0.01, s); spill.visible = s < 0.97; spill.scale.set(r * 1.25, r * 0.62, 1); reuse1(s, dt); reuse2(s, dt); fan(dt * 5 * s) })
  pump(-7, 7.6); pump(-3, 7.6); k.pipe([[-6.1, 1.3, 7.6], [-6.1, 2.2, 7.6], [-1.4, 2.2, 7.6], [1.6, 2.2, 7.6], [1.6, 4.6, 7.6], [1.6, 4.6, -4.4], [1, 4.6, -4.4]], 0.16)
  const blow = [-5.93, -1.93].map((x) => { const g = rotor([x + 0.02, 0.85, 7.6], 0.5, 5, M.white, "z"); return g }), lamp1 = k.lamp(-8.4, 1.6, 7.6); k.box(M.dark, [-8.4, 0.6, 7.6], [0.5, 1.2, 0.4])
  acts.push((s, t, dt) => { air(s, t, dt); blow.forEach((g) => g(dt * 14 * s)); lamp1(s, t); s2.colour("#5a5636", "#87934f", s); cl.color.set("#7b8a62").lerp(new THREE.Color("#74b0ab"), s) })
  // three operators come on, one per shift
  const crew = [[-8.5, 4.05, -4.9, 0.4], [-2, 4.05, -4.9, 0.2], [3.2, 0.1, 6.6, -0.6]].map(([x, y, z, r]) => { const one = new Kit(k); one.person(0, 0, 0, r); one.finish(); const o = k.moving(one.root, [x, y, z]); const ring = new THREE.Mesh(new THREE.RingGeometry(0.55, 0.7, 40), new THREE.MeshBasicMaterial({ color: "#ffc933", transparent: true })); ring.rotation.x = -Math.PI / 2; ring.position.y = 0.05; o.add(ring); return { o, ring } })
  acts.push((s, t) => crew.forEach(({ o, ring }, i) => { const a = smooth(s * 3 - i); o.scale.setScalar(Math.max(0.001, a)); ring.scale.setScalar(1 + Math.sin(t * 2 + i) * 0.08) }))

  k.finish()

  // ---------- ETP ----------
  k.at.x = E
  slab(-22, 34, -9, 14)
  const e1 = k.basin(-19, -14.5, 4, "#7d2850"), e2 = k.basin(-14.5, -3.5, 4, "#8a3a66"), e3 = k.basin(-3.5, 1.8, 4, "#8d6a98"), e5 = k.basin(13.5, 22, 4, "#7fb3cc")
  k.box(M.sand, [-17.9, 3.72, 0], [1.6, 0.16, 7.2]); k.box(M.steel, [-16.8, 2.9, 0], [0.12, 2.6, 7.4])
  k.walk(-19, 1.8, -5.6, -4.2, 4); k.rail([[-19, 4, -5.6], [1.8, 4, -5.6]]); k.stairs(-19, -4.9, 4); k.walk(-9.6, -8.4, -4.2, 4.2, 4.06); k.rail([[-9.6, 4.1, -4.2], [-9.6, 4.1, 4.2]]); k.rail([[-8.4, 4.1, -4.2], [-8.4, 4.1, 4.2]])
  k.pipe([[-24, 5.2, -1], [-19.4, 5.2, -1], [-17, 5.2, -1], [-17, 4.2, -1]], 0.34)
  k.cyl(M.blue, [-9, 4.7, 1], 0.32, 1.1); k.cyl(M.steel, [-9, 2.6, 1], 0.07, 3.8); const mixr = rotor([-9, 1.1, 1], 1.3, 4)
  k.cyl(M.blue, [-0.8, 4.7, 1], 0.26, 0.9); k.cyl(M.steel, [-0.8, 2.6, 1], 0.06, 3.8); const mix2 = rotor([-0.8, 1.3, 1], 0.9, 4)
  k.box(M.grate, [-0.8, 4.12, 1], [5.4, 0.12, 0.7]); k.pipe([[1.9, 2.6, 0], [3.4, 2.6, 0]], 0.28)
  const ec = clarifier(8, 4.2, "#8d9fbd"); k.pipe([[12.4, 2.4, 0], [13.4, 2.4, 0]], 0.28)
  const eAir = bubbles(e5, small ? 50 : 110), lamp4 = k.lamp(-14.5, 4.5, 4.05)
  always.push((t, dt) => { eAir(1, t, dt); mix2(dt * 2.4); ec.color.set("#8d9fbd") })
  acts.push((s, t, dt) => {
    const swing = (1 - s) * (Math.sin(t * 1.7) * 0.42 + Math.sin(t * 2.9) * 0.2)
    e2.level(3.05 + swing); e1.level(3.25 - swing * 0.35)
    e2.colour("#5c1238", "#9a5580", s); e3.colour("#7a3a68", "#9a7aa8", s); mixr(dt * mix(0.1, 3, s)); lamp4(s, t)
  })
  // sampling bench
  k.box(M.dark, [26.6, 0.6, 5], [5.4, 1, 1.3]); k.box(M.white, [26.6, 1.14, 5], [5.6, 0.1, 1.5]); k.box(M.white, [26.6, 2.3, 4.4], [5.6, 2.3, 0.08])
  const jars = [0, 1, 2, 3].map((i) => { const x = 24.7 + i * 1.25, m = new THREE.MeshStandardMaterial({ roughness: 0.08, transparent: true, opacity: 0.9 }); k.mesh(new THREE.CylinderGeometry(0.3, 0.3, 1.05, 32), m, [x, 1.74, 5.1]); const g = new THREE.Mesh(new THREE.CylinderGeometry(0.35, 0.35, 1.4, 32, 1, true), k.glass); k.moving(g, [x, 1.9, 5.1]); k.cyl(M.steel, [x, 1.21, 5.1], 0.38, 0.05); return { m, lamp: k.lamp(x, 3.8, 4.4) } })
  k.person(29.6, 0.1, 6.6, -2.2); k.pipe([[22.2, 1, 0], [24, 1, 0], [30, 1, 0], [33.5, 1, 0]], 0.3)
  const from = ["#7d2850", "#8a5a86", "#8b7fa6", "#8f8fae"], clean = ["#8d6a98", "#8fb0c8", "#a4d9ea", "#c4eef8"], cc = new THREE.Color()
  acts.push((s, t) => jars.forEach((j, i) => { const a = smooth(s * 2.2 - i * 0.35); j.m.color.set(from[i]).lerp(cc.set(clean[i]), a); j.lamp(a, t) }))
  // dosing skid
  k.box(M.dark, [0.6, 0.2, 7.4], [6.2, 0.25, 2.6]); const chem = [-1.2, 2.4].map((x, i) => { const g = new THREE.Mesh(new THREE.CylinderGeometry(1.05, 1.05, 2.5, 40, 1, true), k.glass); k.moving(g, [x, 1.6, 7.4]); for (const y of [0.4, 2.85]) k.add(new THREE.TorusGeometry(1.06, 0.06, 8, 40), M.steel, [x, y, 7.4], [Math.PI / 2, 0, 0]); k.cyl(M.white, [x, 2.95, 7.4], 1.08, 0.12, [0, 0, 0], 40); const m = k.mesh(new THREE.CylinderGeometry(1, 1, 1, 40), new THREE.MeshStandardMaterial({ color: i ? "#2d9bd6" : "#ffc933", roughness: 0.15 }), [x, 1, 7.4]); return m })
  k.box(M.blue, [0.6, 0.8, 7.4], [0.7, 0.9, 0.7]); k.pipe([[0.6, 1.3, 7.4], [0.6, 4.8, 7.4], [0.6, 4.8, 3], [0.6, 4.3, 3]], 0.09, M.yellow)
  const drops = new THREE.InstancedMesh(new THREE.SphereGeometry(0.13, 12, 10), new THREE.MeshStandardMaterial({ color: "#ffc933", roughness: 0.2 }), 14); drops.frustumCulled = false; k.root.add(drops); const dm = new THREE.Matrix4()
  acts.push((s, t) => { const n = mix(14, 2, s), lv = mix(0.35 + ((Math.sin(t * 0.6) + 1) / 2) * 0.2, 1.95, s); chem.forEach((m) => { m.scale.y = lv; m.position.y = 0.42 + lv / 2 }); for (let i = 0; i < 14; i++) { const q = (t * 0.9 + i / Math.max(1, Math.round(n))) % 1, v = i < Math.round(n) ? 1 : 0.001; dm.makeScale(v, v * 1.3, v).setPosition(E + 0.6 + (i % 3 - 1) * 0.12 * (1 - s), 4.2 - q * 0.9, 3); drops.setMatrixAt(i, dm) } drops.instanceMatrix.needsUpdate = true })
  // sludge: a heap becomes pressed cake in a skip
  const heapG = new THREE.SphereGeometry(1, 40, 20, 0, Math.PI * 2, 0, Math.PI / 2), hp = heapG.attributes.position; for (let i = 0; i < hp.count; i++) { const x = hp.getX(i), z = hp.getZ(i), n = 1 + Math.sin(x * 9 + z * 5) * 0.07 + Math.sin(z * 14 - x * 6) * 0.05; hp.setXYZ(i, x * n, hp.getY(i) * n * (0.8 + Math.cos(Math.hypot(x, z) * 2) * 0.2), z * n) } heapG.computeVertexNormals()
  const heap = k.mesh(heapG, new THREE.MeshStandardMaterial({ color: "#4d3b32", roughness: 0.75 }), [9.4, 0.05, 9.6])
  k.box(M.blue, [14.6, 0.55, 8.8], [6, 0.3, 0.3]); for (const x of [11.8, 17.4]) k.box(M.blue, [x, 1.1, 8.8], [0.4, 2.2, 1.9]); for (const z of [8, 9.6]) k.box(M.steel, [14.6, 1.7, z], [5.4, 0.14, 0.14])
  const plateG = new THREE.BoxGeometry(0.2, 1.5, 1.5), plateM = new THREE.MeshStandardMaterial({ color: "#eef3f4", roughness: 0.6 }), cakeG = new THREE.BoxGeometry(0.5, 0.22, 0.6), cakeM = new THREE.MeshStandardMaterial({ color: "#6a5344", roughness: 0.95 })
  const plates = Array.from({ length: 14 }, () => k.mesh(plateG, plateM, [14.6, 1.4, 8.8]))
  k.box(M.yellow, [20.4, 0.95, 9], [3.2, 0.14, 2.2]); for (const x of [18.85, 21.95]) k.box(M.yellow, [x, 1.3, 9], [0.12, 0.9, 2.2]); for (const z of [7.95, 10.05]) k.box(M.yellow, [20.4, 1.3, z], [3.2, 0.9, 0.12]); for (const x of [19.4, 21.4]) k.box(M.dark, [x, 0.45, 9], [0.3, 0.9, 1.8])
  const cakes = Array.from({ length: 15 }, (_, i) => k.mesh(cakeG, cakeM, [19.35 + (i % 5) * 0.52, 1.15 + Math.floor(i / 5) * 0.24, 8.5 + (i % 2) * 0.8]))
  acts.push((s, t) => { const r = mix(1, 0.02, s); heap.visible = s < 0.97; heap.scale.set(3 * r, 2.1 * r, 2.6 * r); plates.forEach((p, i) => { p.position.x = E + 12.3 + i * mix(0.37, 0.27, smooth(Math.sin(t * 0.8) * s + s)) }); cakes.forEach((c, i) => c.scale.setScalar(Math.max(0.001, smooth(s * 16 - i)))) })

  k.finish()

  // ---------- WTP ----------
  k.at.x = W
  slab(-22, 32, -9, 12)
  const steelTank = (x: number, r: number, h: number) => { k.cyl(M.steel, [x, h / 2, 0], r, h, [0, 0, 0], 64); for (let i = 1; i < 4; i++) k.add(new THREE.TorusGeometry(r + 0.01, 0.05, 6, 64), M.grate, [x, (h * i) / 4, 0], [Math.PI / 2, 0, 0]); const d = new THREE.ConeGeometry(r + 0.15, 0.9, 64); k.add(d, M.steel, [x, h + 0.45, 0]); k.rail([[x - r * 0.7, h + 0.2, r * 0.72], [x + r * 0.7, h + 0.2, r * 0.72]]); for (let i = 0; i < h * 3; i++) k.box(M.yellow, [x + r * 0.72, 0.3 + i * 0.32, r * 0.74], [0.5, 0.04, 0.04], [0, 0.75, 0], 0.01) }
  steelTank(-16, 3.6, 6)
  const v1 = vessel(-8.4, 0, 1.5, 3.8, M.sand, "#a99f6b"), v2 = vessel(-3.6, 0, 1.5, 3.8, M.carbon, "#9fae8f"), v3 = vessel(1.2, 0, 1.5, 3.8, M.resin, "#8fd0e0")
  k.pipe([[-12.3, 1, 0], [-11.2, 1, 0], [-11.2, 6.5, 0], [-8.4, 6.5, 0], [-8.4, 5.4, 0]], 0.22); k.pipe([[-8.4, 0.4, 0], [-6, 0.4, 0], [-6, 6.5, 0], [-3.6, 6.5, 0], [-3.6, 5.4, 0]], 0.22); k.pipe([[-3.6, 0.4, 0], [-1.2, 0.4, 0], [-1.2, 6.5, 0], [1.2, 6.5, 0], [1.2, 5.4, 0]], 0.22); k.pipe([[1.2, 0.4, 0], [4.4, 0.4, 0], [4.4, 1, 0], [5.8, 1, 0]], 0.22)
  // hard water: a pipe cut open
  for (const x of [-0.7, 4.7]) k.box(M.dark, [x, 0.6, 8], [0.4, 1.2, 1.5])
  const cut = new THREE.CylinderGeometry(0.95, 0.95, 6.6, 48, 1, true, Math.PI * 0.12, Math.PI * 1.26); cut.rotateZ(Math.PI / 2); const pipeM = M.blue.clone(); pipeM.side = THREE.DoubleSide; const halfR: V3 = [0, 0, 0]; k.add(cut, pipeM, [2, 1.95, 8], halfR)
  for (const x of [-1.3, 5.3]) k.add(new THREE.TorusGeometry(1.05, 0.13, 10, 48), M.steel, [x, 1.95, 8], [0, Math.PI / 2, 0])
  const n = small ? 260 : 520, scale = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(1, 0), new THREE.MeshStandardMaterial({ color: "#efe6d2", roughness: 0.95, flatShading: true }), n); scale.frustumCulled = false; scale.castShadow = true; k.root.add(scale)
  const lumps = Array.from({ length: n }, () => ({ x: W - 1.2 + Math.random() * 6.4, a: Math.PI * (0.62 + Math.random() * 1.05), r: 0.09 + Math.random() * 0.16, o: Math.random() }))
  const run = k.mesh(new THREE.CylinderGeometry(0.62, 0.62, 6.5, 40), new THREE.MeshStandardMaterial({ color: "#7fd0ea", roughness: 0.06, transparent: true, opacity: 0.72, normalMap: k.ripple, normalScale: new THREE.Vector2(0.4, 0.4) }), [2, 1.95, 8], false); run.rotation.z = Math.PI / 2
  acts.push((s, t) => { lumps.forEach((l, i) => { const r = l.r * smooth(1.35 - s * 1.35 + l.o * 0.35 - 0.35 * s) * (1 - smooth(s * 1.6 - l.o * 0.6)); dm.makeScale(r * 1.3, r, r).setPosition(l.x, 1.95 - Math.sin(l.a - Math.PI / 2) * 0.86 * -1 * (l.a > 0 ? 1 : 1), 8 + Math.cos(l.a - Math.PI / 2) * 0.86 * -1); scale.setMatrixAt(i, dm) }); scale.instanceMatrix.needsUpdate = true; const w = mix(0.5, 1.32, s); run.scale.set(w, 1, w); k.ripple.offset.y = -t * mix(0.05, 0.4, s) })
  const c1 = new THREE.Color(), tint = (m: THREE.MeshStandardMaterial, a: string, b: string, s: number) => m.color.set(a).lerp(c1.set(b), s)
  const lamp9 = k.lamp(-6, 1.6, 2.4); k.box(M.dark, [-6, 0.6, 2.4], [0.4, 1.2, 0.4])
  acts.push((s, t) => { tint(v1, "#8a6a34", "#a8c9c0", s); tint(v2, "#9a8450", "#a4dbe6", s); tint(v3, "#a59a70", "#b4e8f3", s); v1.opacity = v2.opacity = v3.opacity = mix(0.98, 0.72, s); lamp9(s, t) })
  // reverse osmosis rack
  for (const x of [6.4, 9.5, 12.6]) for (const z of [0.4, 2.4]) k.box(M.blue, [x, 2.1, z], [0.16, 4.2, 0.16]); for (const y of [0.4, 4.15]) for (const z of [0.4, 2.4]) k.box(M.blue, [9.5, y, z], [6.4, 0.16, 0.16])
  const tubes = [0, 1, 2, 3].flatMap((r) => [0, 1].map((c) => { const m = new THREE.MeshStandardMaterial({ color: "#fff", roughness: 0.3 }); const o = k.mesh(new THREE.CylinderGeometry(0.33, 0.33, 6.2, 32), m, [9.5, 0.95 + r * 0.92, 0.75 + c * 1.35]); o.rotation.z = Math.PI / 2; for (const x of [6.35, 12.65]) k.cyl(M.steel, [x, 0.95 + r * 0.92, 0.75 + c * 1.35], 0.37, 0.16, [0, 0, Math.PI / 2]); return m }))
  k.pipe([[13, 0.9, 2.1], [13.4, 0.9, 2.1], [13.4, 3.7, 2.1], [13, 3.7, 2.1]], 0.1, M.steel); k.pipe([[13.4, 2.2, 1], [15.2, 2.2, 1], [15.2, 2.2, 0], [16, 2.2, 0]], 0.2)
  k.cyl(M.white, [9.5, 5.1, 2.4], 0.85, 0.16, [Math.PI / 2, 0, 0], 48); k.add(new THREE.TorusGeometry(0.86, 0.09, 10, 48), M.dark, [9.5, 5.1, 2.4]); for (let i = 0; i < 9; i++) { const a = -0.75 + (i / 8) * (Math.PI + 1.5); k.box(M.dark, [9.5 - Math.cos(a) * 0.66, 5.1 + Math.sin(a) * 0.66, 2.5], [0.16, 0.05, 0.03], [0, 0, -a], 0.01) }
  const needle = k.mesh(new THREE.BoxGeometry(0.62, 0.07, 0.04).translate(0.24, 0, 0), new THREE.MeshStandardMaterial({ color: "#e23b2e" }), [9.5, 5.1, 2.54], false)
  acts.push((s, t) => { tubes.forEach((m, i) => tint(m, "#b7a98a", "#f6fafb", smooth(s * 3 - i * 0.25))); needle.rotation.z = mix(3.5, 0.5, s) + Math.sin(t * 6) * 0.02 })
  // UV and storage
  k.cyl(M.steel, [17.6, 2.2, 0], 0.5, 2.8, [0, 0, Math.PI / 2]); const uv = k.mesh(new THREE.CylinderGeometry(0.52, 0.52, 1.5, 32), new THREE.MeshStandardMaterial({ color: "#a9b8ff", emissive: "#6a5cff", emissiveIntensity: 0, roughness: 0.2 }), [17.6, 2.2, 0], false); uv.rotation.z = Math.PI / 2; for (const x of [16.8, 18.4]) k.box(M.dark, [x, 0.9, 0], [0.24, 1.8, 0.8])
  k.pipe([[19, 2.2, 0], [20.4, 2.2, 0]], 0.2); const w3 = k.basin(20.4, 28, 4.4, "#a9dff0"); k.box(M.white, [24.2, 4.5, -1.4], [7.8, 0.16, 5.2]); k.rail([[20.4, 4.55, -4], [28, 4.55, -4]]); k.stairs(20.4, -4.6, 4.4)
  k.person(18.8, 0.1, 5, -0.5); const lamp11 = k.lamp(20.4, 4.9, 4)
  acts.push((s, t) => { (uv.material as THREE.MeshStandardMaterial).emissiveIntensity = s * 2.4; w3.colour("#9aa98a", "#8fdcf5", s); lamp11(s, t) })
  k.at.x = 0
  k.finish()
  always.push((t) => [s1, s2, s3, e1, e2, e3, e5, w3].forEach((b, i) => b.map.offset.set(t * 0.02 + i * 0.2, t * 0.013)))

  // Contact shadows, on devices that can afford them.
  let composer: EffectComposer | null = null, ao: GTAOPass | null = null
  if (!small) {
    composer = new EffectComposer(gl, new THREE.WebGLRenderTarget(1, 1, { type: THREE.HalfFloatType, samples: 4 }))
    ao = new GTAOPass(scene, cam, 1, 1)
    ao.updateGtaoMaterial({ radius: 0.9, distanceExponent: 1.4, thickness: 1.2, scale: 1.25, samples: 24 })
    composer.addPass(new RenderPass(scene, cam)); composer.addPass(ao); composer.addPass(new OutputPass())
  }
  const pos = new THREE.Vector3(), look = new THREE.Vector3(), a = new THREE.Vector3(), b = new THREE.Vector3()
  let w = 1, h = 1
  const place = (s: Stop, out: THREE.Vector3, far: number) => { const y = (s.lift * Math.PI) / 180, x = (s.turn * Math.PI) / 180, d = s.d * far; return out.set(s.to[0] + Math.sin(x) * Math.cos(y) * d, s.to[1] + Math.sin(y) * d, s.to[2] + Math.cos(x) * Math.cos(y) * d) }

  return {
    resize(width: number, height: number) { w = width; h = height; gl.setSize(w, h, false); composer?.setSize(w, h); cam.aspect = w / h },
    /** q: 0 to 1 on the way between two camera stops. side and up move the subject within the picture. */
    draw(from: Stop, to: Stop, q: number, solved: number[], t: number, dt: number, far: number, side: number, up: number) {
      const e = smooth(q)
      place(from, a, far); place(to, b, far); pos.lerpVectors(a, b, e)
      pos.y += Math.sin(e * Math.PI) * a.distanceTo(b) * 0.1
      look.set(...from.to).lerp(b.set(...to.to), e)
      cam.position.copy(pos); cam.lookAt(look)
      cam.setViewOffset(w, h, -w * side, -h * up, w, h)
      cam.updateProjectionMatrix()
      const size = Math.min(80, Math.max(18, (pos.distanceTo(look) / far) * 0.62))
      sun.target.position.copy(look); sun.position.copy(look).add(b.set(-52, 50, 40))
      const c = sun.shadow.camera; c.left = c.bottom = -size; c.right = c.top = size; c.near = 1; c.far = 190; c.updateProjectionMatrix()
      gl.shadowMap.needsUpdate = true
      acts.forEach((act, n) => act(solved[n], t, dt))
      always.forEach((fn) => fn(t, dt))
      dome.position.copy(cam.position)
      fog.near = 72 * Math.max(1, far * 0.95); fog.far = 185 * Math.max(1, far * 0.95)
      if (composer) composer.render(dt); else gl.render(scene, cam)
    },
  }
}
