import * as THREE from "three"
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js"
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js"

export type V3 = [number, number, number]
export type Part = "concrete" | "floor" | "steel" | "pipe" | "dark" | "rail" | "vessel" | "glass" | "roof" | "lamp" | "air" | "still" | "clear" | "cabin" | "screen" | "wall"

/** One sewage treatment plant as an engineering model: no people, trees, road or cut-away tanks. Each part gets its material from the look. */
/** detail: the finer version used for the night film, standing on open ground instead of a tray. */
export function plant(detail = false) {
  const bins = new Map<Part, THREE.BufferGeometry[]>()
  const add = (m: Part, g: THREE.BufferGeometry, p: V3 = [0, 0, 0], r: V3 = [0, 0, 0]) => {
    g = g.index ? g.toNonIndexed() : g
    g.applyMatrix4(new THREE.Matrix4().compose(new THREE.Vector3(...p), new THREE.Quaternion().setFromEuler(new THREE.Euler(...r)), new THREE.Vector3(1, 1, 1)))
    for (const k of Object.keys(g.attributes)) if (!["position", "normal"].includes(k)) g.deleteAttribute(k)
    bins.set(m, [...(bins.get(m) ?? []), g])
  }
  const box = (m: Part, x0: number, x1: number, y0: number, y1: number, z0: number, z1: number, round = 0.03) => add(m, new RoundedBoxGeometry(x1 - x0, y1 - y0, z1 - z0, 2, Math.min(round, (x1 - x0) / 2.2, (y1 - y0) / 2.2, (z1 - z0) / 2.2)), [(x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2])
  const cyl = (m: Part, p: V3, r: number, h: number, rot: V3 = [0, 0, 0], seg = 48) => add(m, new THREE.CylinderGeometry(r, r, h, seg), p, rot)
  const ring = (m: Part, x: number, z: number, y: number, h: number, inner: number, outer: number) => {
    const s = new THREE.Shape().absarc(0, 0, outer, 0, Math.PI * 2, false); s.holes.push(new THREE.Path().absarc(0, 0, inner, 0, Math.PI * 2, true))
    add(m, new THREE.ExtrudeGeometry(s, { depth: h, bevelEnabled: false, curveSegments: 96 }), [x, y, z], [-Math.PI / 2, 0, 0])
  }
  const flange = (a: THREE.Vector3, d: THREE.Vector3, r: number) => { const e = new THREE.Euler().setFromQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d)); for (const o of [-0.05, 0.05]) cyl("pipe", [a.x + d.x * o, a.y + d.y * o, a.z + d.z * o], r * 1.5, 0.07, [e.x, e.y, e.z], 32) }
  /** A pipe with round bends and a flange pair every few metres. */
  const pipe = (pts: V3[], r: number, m: Part = "pipe") => {
    const v = pts.map((p) => new THREE.Vector3(...p)), path = new THREE.CurvePath<THREE.Vector3>(), b = r * 2.6
    let from = v[0]
    for (let i = 1; i < v.length; i++) {
      const last = i === v.length - 1, d = v[i].clone().sub(v[i - 1]).normalize(), to = last ? v[i] : v[i].clone().addScaledVector(d, -b), len = from.distanceTo(to), n = Math.max(1, Math.round(len / 4))
      path.add(new THREE.LineCurve3(from, to)); if (r > 0.12) for (let k = 0; k <= n; k++) flange(from.clone().lerp(to, k / n), d, r)
      if (!last) { const next = v[i].clone().add(v[i + 1].clone().sub(v[i]).setLength(b)); path.add(new THREE.QuadraticBezierCurve3(to, v[i], next)); from = next }
    }
    add(m, new THREE.TubeGeometry(path, Math.ceil(path.getLength() * 5) + 12, r, 24))
  }
  const rail = (pts: V3[], every = 1.5) => {
    for (let i = 1; i < pts.length; i++) {
      const a = new THREE.Vector3(...pts[i - 1]), b = new THREE.Vector3(...pts[i]), n = Math.max(1, Math.round(a.distanceTo(b) / every))
      for (const y of [1.1, 0.58]) add("rail", new THREE.TubeGeometry(new THREE.LineCurve3(a.clone().setY(a.y + y), b.clone().setY(b.y + y)), 1, 0.026, 8))
      for (let k = 0; k <= n; k++) { const q = a.clone().lerp(b, k / n); cyl("rail", [q.x, q.y + 0.55, q.z], 0.026, 1.1, [0, 0, 0], 8) }
    }
  }
  const sheet = (m: Part, x0: number, x1: number, z0: number, z1: number, y: number) => add(m, new THREE.PlaneGeometry(x1 - x0, z1 - z0), [(x0 + x1) / 2, y, (z0 + z1) / 2], [-Math.PI / 2, 0, 0])
  const valve = (x: number, y: number, z: number, r: number) => { cyl("dark", [x, y + r * 2, z], r * 0.3, r * 2.6, [0, 0, 0], 16); add("dark", new THREE.TorusGeometry(r * 1.2, r * 0.14, 10, 32), [x, y + r * 3.3, z], [Math.PI / 2, 0, 0]); cyl("dark", [x, y, z], r * 1.25, r * 2, [0, 0, Math.PI / 2], 32) }
  const stairs = (x: number, z: number, h: number) => { const n = Math.round(h / 0.2); for (let i = 0; i < n; i++) box("steel", x - (n - i) * 0.26, x - (n - i) * 0.26 + 0.28, ((i + 1) * h) / n - 0.05, ((i + 1) * h) / n, z - 0.5, z + 0.5, 0.01); for (const s of [-0.5, 0.5]) rail([[x - n * 0.26, 0, z + s], [x, h, z + s]]) }

  // Site
  if (!detail) box("floor", -36, 38, -0.4, 0, -18, 18, 0.05)
  else {
    for (const [a, b, c, d] of [[-38, 40, 19.2, 19.5], [-38, 40, -18.5, -18.2], [-38.3, -38, -18.5, 19.5], [40, 40.3, -18.5, 19.5]]) box("concrete", a, b, -0.1, 0.16, c, d)
    box("dark", -34, 22, 0, 0.02, 12.15, 12.45, 0.005); for (let x = -34; x < 22; x += 0.5) box("steel", x, x + 0.4, 0.01, 0.035, 12.18, 12.42, 0.005)
  }
  // Inlet channels with screens
  const H = 3.4, T = 0.35
  for (const z of [-9, -4.5, 0]) box("concrete", -33, -26, 0, H, z - T / 2, z + T / 2); box("concrete", -33 - T, -33, 0, H, -9 - T / 2, T / 2); box("concrete", -33, -26, 0, 0.3, -9, 0)
  sheet("still", -33, -26, -9, 0, 2.7)
  for (const z of [-6.75, -2.25]) { box("dark", -30.4, -29.6, 2.4, 5.2, z - 1.4, z + 1.4); cyl("pipe", [-30, 5.5, z], 0.28, 1.1, [Math.PI / 2, 0, 0]); for (let i = 0; i < 9; i++) box("steel", -31, -30.92, 1.8, 3.3, z - 1.3 + i * 0.32, z - 1.26 + i * 0.32, 0.01) }
  // Aeration: three lanes, walkways between, air headers with droppers
  const X0 = -26, X1 = 0, Z = [-9, -3, 3, 9]
  for (const z of Z) box("concrete", X0 - T / 2, X1 + T / 2, 0, H, z - T / 2, z + T / 2)
  for (const x of [X0, X1]) box("concrete", x - T / 2, x + T / 2, 0, H, -9 - T / 2, 9 + T / 2)
  for (let i = 0; i < 3; i++) sheet("air", X0, X1, Z[i], Z[i + 1], 2.75)
  for (let x = X0 + 2.2; x < X1; x += 4.32) for (const z of [-9 - T / 2 - 0.2, 9 + T / 2 + 0.2]) box("concrete", x - 0.18, x + 0.18, 0, H - 0.4, z - 0.2, z + 0.2)
  for (const z of [-3, 3]) { box("steel", X0, X1, H, H + 0.1, z - 0.65, z + 0.65); rail([[X0, H + 0.1, z - 0.62], [X1, H + 0.1, z - 0.62]]); rail([[X0, H + 0.1, z + 0.62], [X1, H + 0.1, z + 0.62]]); pipe([[X0 + 0.5, H + 0.42, z], [X1 - 0.5, H + 0.42, z]], 0.2) }
  box("steel", X0 - 0.65, X0 + 0.65, H, H + 0.1, -9.2, 9.2); rail([[X0 - 0.62, H + 0.1, 0.2], [X0 - 0.62, H + 0.1, 9.2]]); rail([[X0 - 0.62, H + 0.1, 9.2], [X1, H + 0.1, 9.2]]); rail([[X0, H + 0.1, -9.2], [X1, H + 0.1, -9.2]]); stairs(X0 - 0.65, 8.4, H)
  for (const z of [-3, 3]) for (let x = X0 + 2; x < X1; x += 2.4) for (const s of [-1, 1]) pipe([[x, H + 0.42, z + s * 0.2], [x, H + 0.42, z + s * 1.15], [x, 2.2, z + s * 1.15]], 0.07, "steel")
  // Blowers and the air main
  pipe([[-22, 1.1, 13.4], [-3, 1.1, 13.4], [1.6, 1.1, 13.4], [1.6, H + 1.5, 13.4], [1.6, H + 1.5, 3], [1.6, H + 0.42, 3], [-0.6, H + 0.42, 3]], 0.32); pipe([[1.6, H + 1.5, 4], [1.6, H + 1.5, -3], [1.6, H + 0.42, -3], [-0.6, H + 0.42, -3]], 0.28)
  if (!detail) for (let i = 0; i < 4; i++) { const x = -20 + i * 5; box("concrete", x - 1.6, x + 1.6, 0, 0.3, 14.1, 16.9); box("pipe", x - 1.3, x + 1.3, 0.3, 1.9, 14.5, 16.5, 0.08); for (let k = 0; k < 8; k++) box("dark", x - 1.0 + k * 0.26, x - 0.9 + k * 0.26, 0.6, 1.6, 16.48, 16.54, 0.01); cyl("steel", [x, 2.2, 15.5], 0.32, 0.7); pipe([[x, 1.1, 14.6], [x, 1.1, 13.6]], 0.2); valve(x, 1.1, 14.05, 0.2) }
  else for (let i = 0; i < 4; i++) {
    // Acoustic hoods: louvred intake, doors with handles, a silencer on top and the outlet at the back
    const x = -20 + i * 5
    box("concrete", x - 1.75, x + 1.75, 0, 0.18, 13.95, 17); box("dark", x - 1.5, x + 1.5, 0.18, 0.34, 14.3, 16.75); box("cabin", x - 1.5, x + 1.5, 0.34, 2.15, 14.3, 16.75, 0.05); box("cabin", x - 1.56, x + 1.56, 2.15, 2.23, 14.24, 16.81, 0.02)
    box("dark", x - 1.3, x - 0.35, 0.6, 1.9, 16.74, 16.77, 0.005); for (let k = 0; k < 11; k++) add("cabin", new THREE.BoxGeometry(0.93, 0.03, 0.12), [x - 0.825, 0.66 + k * 0.117, 16.79], [0.6, 0, 0])
    for (const u of [-0.24, 0.52, 1.28]) box("dark", x + u, x + u + 0.012, 0.42, 2.08, 16.75, 16.757, 0.002); for (const u of [0.42, 0.62]) box("dark", x + u, x + u + 0.035, 1.1, 1.38, 16.76, 16.82, 0.01)
    box("dark", x + 0.86, x + 1.16, 1.35, 1.72, 16.75, 16.8, 0.01); box("screen", x + 0.92, x + 1.1, 1.52, 1.64, 16.8, 16.81, 0.002)
    box("cabin", x - 1.1, x + 0.1, 2.23, 2.75, 14.7, 16.1, 0.04); for (let k = 0; k < 9; k++) box("dark", x - 1.0 + k * 0.12, x - 0.95 + k * 0.12, 2.32, 2.66, 16.09, 16.12, 0.004)
    cyl("steel", [x + 0.8, 2.62, 15.4], 0.24, 0.8); pipe([[x, 1.1, 14.4], [x, 1.1, 13.6]], 0.2); valve(x, 1.1, 14.02, 0.17)
  }
  // Two clarifiers: outer wall, launder, notched weir, feed well, bridge
  for (const [cx, cz, turn] of [[9.4, -8.6, 0.5], [9.4, 6.4, 2.2]]) {
    const R = 6.5
    ring("concrete", cx, cz, 0, 3.1, R, R + 0.35); ring("concrete", cx, cz, 2.1, 0.12, R - 0.75, R); ring("steel", cx, cz, 2.1, 0.62, R - 0.8, R - 0.75)
    for (let i = 0; i < 120; i++) { const a = (i / 120) * Math.PI * 2; add("steel", new THREE.BoxGeometry(0.2, 0.1, 0.05), [cx + Math.cos(a) * (R - 0.775), 2.76, cz + Math.sin(a) * (R - 0.775)], [0, -a + Math.PI / 2, 0]) }
    add("clear", new THREE.RingGeometry(R - 0.74, R, 96), [cx, 2.34, cz], [-Math.PI / 2, 0, 0]); add("still", new THREE.CircleGeometry(R - 0.8, 96), [cx, 2.66, cz], [-Math.PI / 2, 0, 0])
    ring("steel", cx, cz, 2.2, 0.85, 1.35, 1.42); cyl("concrete", [cx, 1.6, cz], 0.45, 3.4); cyl("pipe", [cx, 3.95, cz], 0.5, 0.7); cyl("dark", [cx, 4.5, cz], 0.26, 0.5)
    const c = Math.cos(turn), s = Math.sin(turn), at = (l: number, w: number, y: number): V3 => [cx + c * l - s * w, y, cz + s * l + c * w]
    add("steel", new RoundedBoxGeometry(R + 0.9, 0.14, 1.1, 1, 0.02), at((R + 0.9) / 2 - 0.5, 0, 3.4), [0, -turn, 0]); for (const w of [-0.52, 0.52]) { add("steel", new RoundedBoxGeometry(R + 0.9, 0.34, 0.08, 1, 0.02), at((R + 0.9) / 2 - 0.5, w, 3.24), [0, -turn, 0]); rail([at(-0.5, w, 3.45), at(R + 0.4, w, 3.45)], 1.2) }
    rail(Array.from({ length: 49 }, (_, i) => { const a = (i / 48) * Math.PI * 2; return [cx + Math.cos(a) * (R + 0.18), 3.1, cz + Math.sin(a) * (R + 0.18)] as V3 }), 1)
  }
  pipe([[0.2, 1.4, -6], [2.9, 1.4, -6]], 0.4); pipe([[0.2, 1.4, 6], [2.9, 1.4, 6]], 0.4)
  // Filters: six pressure vessels on one manifold
  for (let i = 0; i < 6; i++) {
    const x = 20, z = -13.6 + i * 3.3, r = 1.15
    for (const a of [0.8, 2.4, 3.9, 5.5]) cyl("dark", [x + Math.cos(a) * 0.9, 0.45, z + Math.sin(a) * 0.9], 0.07, 0.9, [0, 0, 0], 12)
    cyl("vessel", [x, 2.3, z], r, 2.6, [0, 0, 0], 64)
    for (const up of [1, -1]) { const d = new THREE.SphereGeometry(r, 64, 20, 0, Math.PI * 2, 0, Math.PI / 2); d.scale(1, 0.48, 1); add("vessel", d, [x, 2.3 + up * 1.3, z], [up > 0 ? 0 : Math.PI, 0, 0]) }
    for (const y of [1.02, 3.58]) add("vessel", new THREE.TorusGeometry(r, 0.035, 8, 64), [x, y, z], [Math.PI / 2, 0, 0])
    cyl("vessel", [x - r, 2.3, z], 0.34, 0.3, [0, 0, Math.PI / 2], 32)
    pipe([[x, 4.1, z], [x, 4.75, z], [x - 2, 4.75, z], [x - 2, 3.1, z]], 0.15); pipe([[x, 0.6, z], [x - 2, 0.6, z]], 0.15); valve(x - 1.3, 0.6, z, 0.17)
  }
  pipe([[18, 3.1, -14.6], [18, 3.1, 4.2]], 0.26); pipe([[18, 0.6, -14.6], [18, 0.6, 4.2], [18, 0.6, 5.4], [24, 0.6, 5.4], [24, 0.6, 2]], 0.26); for (let z = -14; z < 5; z += 3.3) { box("dark", 17.9, 18.1, 0, 2.85, z + 1.3, z + 1.5) }
  // Treated water tank, part covered
  box("concrete", 24 - T, 35 + T, 0, 0.3, -15 - T, 1.6 + T); for (const [a, b, c, d] of [[24 - T, 24, -15 - T, 1.6 + T], [35, 35 + T, -15 - T, 1.6 + T], [24, 35, -15 - T, -15], [24, 35, 1.6, 1.6 + T], [24, 35, -6.9, -6.6]]) box("concrete", a, b, 0, 3.6, c, d)
  sheet("clear", 24, 35, -15, 1.6, 3); box("steel", 28.9, 30.1, 3.6, 3.7, -15, 1.6); rail([[28.92, 3.7, -15], [28.92, 3.7, 1.6]]); rail([[30.08, 3.7, -15], [30.08, 3.7, 1.6]]); rail([[24, 3.6, 1.8], [35.2, 3.6, 1.8], [35.2, 3.6, -15.2], [24, 3.6, -15.2], [23.8, 3.6, 1.8]])
  // Control building: a plain box with a glazed front behind fins
  if (!detail) {
  box("concrete", 23, 36, 0, 0.35, 8, 16.4); box("concrete", 23.4, 35.6, 4.1, 4.6, 8.2, 16.2, 0.04); box("concrete", 23.4, 23.8, 0.3, 4.1, 8.4, 16); box("concrete", 35.2, 35.6, 0.3, 4.1, 8.4, 16); box("concrete", 23.8, 35.2, 0.3, 4.1, 8.4, 8.8)
  box("glass", 23.8, 35.2, 0.35, 4.1, 15.2, 15.3, 0.01); for (let x = 24.3; x < 35.2; x += 0.62) box("dark", x - 0.04, x + 0.04, 0.35, 4.1, 15.4, 15.9, 0.01); for (const x of [25.6, 29, 32.4]) box("steel", x - 1, x + 1, 4.6, 5.5, 10.6, 12.6, 0.06)
  box("lamp", 24, 35, 3.95, 4.02, 9, 15, 0.01)
  } else {
    // Lit control room: glass front with slim frames, the desk and wall screens can be seen inside
    box("concrete", 22.6, 36.4, 0, 0.3, 8, 17); box("concrete", 23, 36, 4.15, 4.5, 8.1, 16.9, 0.03); box("dark", 23.1, 35.9, 4.5, 4.56, 8.2, 16.8, 0.01); for (const [a, b, c, d] of [[23, 36, 8.1, 8.3], [23, 36, 16.7, 16.9], [23, 23.2, 8.1, 16.9], [35.8, 36, 8.1, 16.9]]) box("concrete", a, b, 4.5, 4.85, c, d)
    box("concrete", 23.4, 23.7, 0.3, 4.15, 8.4, 15.6); box("concrete", 35.3, 35.6, 0.3, 4.15, 8.4, 15.6); box("concrete", 23.7, 35.3, 0.3, 4.15, 8.4, 8.7); box("wall", 23.7, 35.3, 0.31, 4.14, 8.7, 8.76); box("wall", 23.7, 23.76, 0.31, 4.14, 8.76, 15.3); box("wall", 35.24, 35.3, 0.31, 4.14, 8.76, 15.3); box("wall", 23.7, 35.3, 4.08, 4.14, 8.76, 15.3); box("floor", 23.7, 35.3, 0.3, 0.33, 8.7, 15.4)
    for (let i = 0; i <= 6; i++) { const x = 23.7 + (i * 11.6) / 6; box("dark", x - 0.05, x + 0.05, 0.3, 4.15, 15.3, 15.45, 0.01) } for (const y of [0.32, 3.1, 4.08]) box("dark", 23.7, 35.3, y, y + 0.08, 15.32, 15.43, 0.01)
    for (const x of [25.6, 29.5, 33.4]) box("lamp", x - 1.3, x + 1.3, 4.02, 4.07, 11.4, 11.7, 0.01)
    for (let i = 0; i < 4; i++) box("screen", 25.6 + i * 2, 27.45 + i * 2, 1.75, 2.85, 8.78, 8.84, 0.01)
    box("dark", 25.6, 33.4, 1.05, 1.12, 11.6, 12.6, 0.02); for (const x of [25.8, 29.5, 33.2]) box("dark", x - 0.06, x + 0.06, 0.33, 1.05, 11.8, 12.4, 0.01); for (let i = 0; i < 5; i++) { box("dark", 26 + i * 1.5, 26.9 + i * 1.5, 1.25, 1.8, 11.85, 11.9, 0.01); box("screen", 26.04 + i * 1.5, 26.86 + i * 1.5, 1.29, 1.76, 11.9, 11.905, 0.002) }
    for (const x of [25.8, 32.4]) { box("cabin", x - 1.2, x + 1.2, 4.75, 5.75, 10.4, 12.6, 0.05); for (let k = 0; k < 16; k++) box("dark", x - 1.05 + k * 0.133, x - 0.99 + k * 0.133, 4.9, 5.6, 12.59, 12.62, 0.004); for (const u of [-0.55, 0.55]) { ring("dark", x + u, 11.5, 5.75, 0.08, 0.36, 0.44); cyl("dark", [x + u, 5.77, 11.5], 0.09, 0.05) } }
    pipe([[27.2, 4.9, 9.4], [31, 4.9, 9.4]], 0.09, "steel")
    // Ladders on the clarifiers and the treated water tank
    for (const [lx, lz, h, a] of [[9.4 + 6.95, 6.4, 3.1, 0], [23.55, -9.5, 3.6, 0]] as const) { for (const w of [-0.22, 0.22]) cyl("rail", [lx, (h + 1) / 2, lz + w], 0.022, h + 1, [0, a, 0], 8); for (let y = 0.3; y < h; y += 0.3) cyl("rail", [lx, y, lz], 0.016, 0.44, [Math.PI / 2, 0, 0], 8) }
    // Wall lights along the front of the aeration tank
    for (let i = 0; i < 6; i++) box("dark", X0 + 4.2 + i * 4.32, X0 + 4.52 + i * 4.32, 2.92, 3.06, 9.17, 9.4, 0.02)
  }
  // Path lights, seen only when lit
  const lights: V3[] = []
  for (const p of [[-24, 0, 11.4], [-14, 0, 11.4], [-4, 0, 11.4], [3.6, 0, -1.1], [16.2, 0, 14.6], [21.4, 0, 9.6], [-34.6, 0, 3]] as V3[]) { cyl("dark", [p[0], 1.9, p[2]], 0.05, 3.8, [0, 0, 0], 12); box("dark", p[0] - 0.3, p[0] + 0.3, 3.78, 3.86, p[2] - 0.12, p[2] + 0.12, 0.01); box("lamp", p[0] - 0.26, p[0] + 0.26, 3.74, 3.78, p[2] - 0.09, p[2] + 0.09, 0.005); lights.push([p[0], 3.6, p[2]]) }

  const parts = new Map<Part, THREE.BufferGeometry>()
  bins.forEach((l, m) => parts.set(m, mergeGeometries(l)))
  return { parts, lights }
}
