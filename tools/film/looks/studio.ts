import * as THREE from "three"
import { plant, type Part, type V3 } from "./plant"

type Paint = { color: string; roughness: number; metalness?: number; glow?: string; power?: number; wave?: number; stain?: number }
type Look = { back: string; ground: string; groundRough?: number; sun: [string, number]; sunAt: V3; soft: number; sky: [string, number]; fill: number; env: [string, string, number]; exposure: number; parts: Partial<Record<Part, Paint>>; lamps?: [string, number]; under?: [string, number]; lines?: [ink: string, paper: string, water: string]; fog?: [number, number] }

const model = "#eceeec"
export const LOOKS: Record<string, Look> = {
  // An architect's white model. Water is the only colour.
  model: {
    back: "#eef2f0", ground: "#eef2f0", sun: ["#fff1dd", 3.1], sunAt: [-46, 44, 20], soft: 0.06, sky: ["#dfeaf3", 1.9], fill: 0.25, env: ["#ffffff", "#cfd8da", 0.35], exposure: 0.92,
    parts: { concrete: { color: model, roughness: 0.9 }, floor: { color: "#e4e8e6", roughness: 0.95 }, steel: { color: "#dfe4e4", roughness: 0.7 }, pipe: { color: "#f3f5f4", roughness: 0.6 }, dark: { color: "#c3cccf", roughness: 0.7 }, rail: { color: "#cfd7d9", roughness: 0.7 }, vessel: { color: "#f6f8f7", roughness: 0.5 }, glass: { color: "#a9bcc4", roughness: 0.2 }, roof: { color: model, roughness: 0.9 }, lamp: { color: model, roughness: 0.9 }, air: { color: "#1f86c9", roughness: 0.32, wave: 0.55 }, still: { color: "#0067b1", roughness: 0.08, wave: 0.05 }, clear: { color: "#3fb2dc", roughness: 0.06, wave: 0.05 } },
  },
  // Three in the morning, still running: 24x7.
  night: {
    back: "#04121f", ground: "#0a1c2b", groundRough: 0.55, sun: ["#8fbbe8", 0.75], sunAt: [44, 40, -46], soft: 0.12, sky: ["#4a86b8", 0.62], fill: 0.16, env: ["#235a88", "#061726", 0.75], exposure: 1.25, fog: [215, 430], lamps: ["#ffbe78", 120], under: ["#27b4e8", 0.6],
    parts: { concrete: { color: "#7f8b93", roughness: 0.8, stain: 0.3 }, floor: { color: "#47545e", roughness: 0.5, stain: 0.35 }, steel: { color: "#96a4ad", roughness: 0.4, metalness: 0.7 }, pipe: { color: "#2a6ea8", roughness: 0.35 }, dark: { color: "#101a22", roughness: 0.6 }, rail: { color: "#a4b2bb", roughness: 0.4, metalness: 0.6 }, vessel: { color: "#c6d0d6", roughness: 0.28, metalness: 0.6 }, glass: { color: "#ffc27a", roughness: 0.3, glow: "#ffb765", power: 1.5 }, roof: { color: "#46525b", roughness: 0.8 }, lamp: { color: "#fff", roughness: 0.4, glow: "#ffdcae", power: 9 }, air: { color: "#0b5f8e", roughness: 0.34, wave: 0.8, glow: "#0f8fca", power: 0.5, stain: 0.8 }, still: { color: "#06476e", roughness: 0.06, wave: 0.07, glow: "#0a86c8", power: 0.5 }, clear: { color: "#1692be", roughness: 0.05, wave: 0.06, glow: "#25b9e6", power: 0.6 } },
  },
  // The engineer's drawing of the same plant.
  drawing: { lines: ["#dcecf5", "#062b45", "#0067b1"] } as Look,
  sheet: { lines: ["#062b45", "#f1f6f3", "#8fd0e6"] } as Look,
}
export type Shot = { to: V3; d: number; turn: number; lift: number; fov: number; side: number; up: number }

export const noise = (n: number, waves: number, low: number, high: number) => {
  let s = 7; const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647
  const w = Array.from({ length: waves }, () => { const a = rnd() * Math.PI * 2, f = low + rnd() * (high - low); return [Math.round(Math.cos(a) * f), Math.round(Math.sin(a) * f), rnd() * 6.3, 1 / f] }), d = new Uint8Array(n * n * 4)
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { let dx = 0, dy = 0, h = 0; for (const [a, b, p, m] of w) { const t = ((a * x + b * y) / n) * Math.PI * 2 + p; dx += Math.cos(t) * a * m; dy += Math.cos(t) * b * m; h += Math.sin(t) } const k = 1.6 / Math.sqrt(waves), l = Math.hypot(dx * k, dy * k, 1), o = (y * n + x) * 4; d[o] = ((dx * k) / l * 0.5 + 0.5) * 255; d[o + 1] = ((dy * k) / l * 0.5 + 0.5) * 255; d[o + 2] = (1 / l * 0.5 + 0.5) * 255; d[o + 3] = Math.max(0, Math.min(255, (h / Math.sqrt(waves) * 0.35 + 0.5) * 255)) }
  const t = new THREE.DataTexture(d, n, n); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearMipmapLinearFilter; t.generateMipmaps = true; t.anisotropy = 8; t.needsUpdate = true; return t
}

export const halton = (i: number, b: number) => { let f = 1, r = 0; while (i > 0) { f /= b; r += f * (i % b); i = Math.floor(i / b) } return r }

/** Renders one picture. Many passes, each with the sun and a patch of sky in a slightly different place, are averaged: that gives real soft shadows. */
export function render(name: string, w: number, h: number, shot: Shot, passes: number): HTMLCanvasElement {
  const L = LOOKS[name], canvas = document.createElement("canvas"), gl = new THREE.WebGLRenderer({ canvas, preserveDrawingBuffer: true, powerPreference: "high-performance" })
  gl.setPixelRatio(1); gl.setSize(w, h, false); gl.shadowMap.enabled = true; gl.shadowMap.type = THREE.PCFShadowMap; gl.toneMapping = THREE.NoToneMapping
  const { parts, lights } = plant(), scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(shot.fov, w / h, 10, 900)
  const y = (shot.lift * Math.PI) / 180, x = (shot.turn * Math.PI) / 180
  cam.position.set(shot.to[0] + Math.sin(x) * Math.cos(y) * shot.d, shot.to[1] + Math.sin(y) * shot.d, shot.to[2] + Math.cos(x) * Math.cos(y) * shot.d); cam.lookAt(...shot.to)
  const jitter = (i: number, s = 1) => { cam.setViewOffset(w * s, h * s, (-shot.side * w + halton(i + 1, 2) - 0.5) * s, (-shot.up * h + halton(i + 1, 3) - 0.5) * s, w * s, h * s); cam.updateProjectionMatrix() }
  const quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2)), flat = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1), over = new THREE.Scene().add(quad); quad.frustumCulled = false
  const buf = (s = 1) => new THREE.WebGLRenderTarget(w * s, h * s, { type: THREE.FloatType, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter })
  const vs = "varying vec2 v; void main(){ v = uv; gl_Position = vec4(position.xy, 0., 1.); }"
  const pass = (frag: string, u: Record<string, THREE.IUniform>, to: THREE.WebGLRenderTarget | null, blend?: Partial<THREE.ShaderMaterialParameters>) => { quad.material = new THREE.ShaderMaterial({ vertexShader: vs, fragmentShader: "varying vec2 v;" + frag, uniforms: u, depthTest: false, depthWrite: false, ...blend }); gl.setRenderTarget(to); gl.render(over, flat); (quad.material as THREE.Material).dispose() }
  gl.autoClear = false
  const sum = buf(), one = new THREE.WebGLRenderTarget(w, h, { type: THREE.HalfFloatType, samples: 4 })
  gl.setRenderTarget(sum); gl.setClearColor(0, 0); gl.clear()
  const addIn = (tex: THREE.Texture, n: number) => pass("uniform sampler2D t; uniform float n; void main(){ gl_FragColor = vec4(texture2D(t, v).rgb / n, 1.); }", { t: { value: tex }, n: { value: n } }, sum, { blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneFactor, transparent: true })

  if (L.lines) {
    // Lines come from the surfaces themselves: wherever the direction or the depth changes.
    const s = 2, g = new THREE.WebGLRenderTarget(w * s, h * s, { type: THREE.FloatType }), n = 12
    const mat = (id: number) => new THREE.ShaderMaterial({ side: THREE.DoubleSide, vertexShader: "varying vec3 n; varying float d; void main(){ n = normal; vec4 p = modelViewMatrix * vec4(position, 1.); d = -p.z; gl_Position = projectionMatrix * p; }", fragmentShader: `varying vec3 n; varying float d; void main(){ gl_FragColor = vec4(normalize(n) * 0.5 + 0.5 + ${id.toFixed(1)} * 2., d); }` })
    parts.forEach((geo, m) => scene.add(new THREE.Mesh(geo, mat(({ air: 1, still: 2, clear: 3 } as Record<string, number>)[m] ?? 0))))
    for (let i = 0; i < n; i++) {
      jitter(i, s); gl.setRenderTarget(g); gl.setClearColor(0, 0); gl.clear(); gl.render(scene, cam)
      pass(`uniform sampler2D t; uniform vec2 p; uniform vec3 ink, paper, water;
        void main(){ vec4 c = texture2D(t, v); float e = 0., far = 1e9; vec4 a, b;
          for (int i = 0; i < 4; i++) { vec2 o = i == 0 ? vec2(1,0) : i == 1 ? vec2(0,1) : i == 2 ? vec2(1,1) : vec2(1,-1); a = texture2D(t, v + o * p); b = texture2D(t, v - o * p);
            e = max(e, smoothstep(.25, .6, length(a.rgb - b.rgb))); float dd = abs(a.a + b.a - 2. * c.a); if (c.a > 0.) e = max(e, smoothstep(.12, .4, dd)); if ((a.a == 0.) != (b.a == 0.)) e = 1.; }
          float id = floor(c.r / 2. + .001); bool any = c.a > 0.; vec3 base = paper;
          if (any && id > .5) base = mix(paper, water, id > 2.5 ? .95 : id > 1.5 ? .8 : .6);
          else if (any) { vec3 nn = (c.rgb - .5) * 2.; base = mix(paper, ink, .025 + .055 * clamp(-dot(nn, normalize(vec3(-.6, .75, .35))) * .7 + .3, 0., 1.)); }
          if (!any && a.a < 0.) base = paper;
          gl_FragColor = vec4(mix(base, ink, e * (id > .5 ? .75 : .8)), 1.); }`, { t: { value: g.texture }, p: { value: new THREE.Vector2(0.75 / (w * s), 0.75 / (h * s)).multiplyScalar(w / 1600 < 1 ? 1 : w / 1600) }, ink: { value: new THREE.Color().setStyle(L.lines[0], THREE.LinearSRGBColorSpace) }, paper: { value: new THREE.Color().setStyle(L.lines[1], THREE.LinearSRGBColorSpace) }, water: { value: new THREE.Color().setStyle(L.lines[2], THREE.LinearSRGBColorSpace) } }, one)
      addIn(one.texture, n)
    }
    pass("uniform sampler2D t; void main(){ gl_FragColor = vec4(texture2D(t, v).rgb, 1.); }", { t: { value: sum.texture } }, null)
    return canvas
  }

  // Surroundings that shiny parts reflect
  const pm = new THREE.PMREMGenerator(gl), room = new THREE.Scene(); room.add(new THREE.Mesh(new THREE.SphereGeometry(50, 48, 24), new THREE.ShaderMaterial({ side: THREE.BackSide, uniforms: { a: { value: new THREE.Color(L.env[0]) }, b: { value: new THREE.Color(L.env[1]) }, s: { value: new THREE.Vector3(...L.sunAt).normalize() }, c: { value: new THREE.Color(L.sun[0]).multiplyScalar(L.sun[1] * 2) } }, vertexShader: "varying vec3 p; void main(){ p = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }", fragmentShader: "varying vec3 p; uniform vec3 a, b, s, c; void main(){ vec3 d = normalize(p); float k = smoothstep(-.12, .1, d.y); vec3 sky = mix(a * 1.5, a * .75, smoothstep(0., .8, d.y)); gl_FragColor = vec4(mix(b, sky, k) + c * pow(max(0., dot(d, s)), 180.), 1.); }" })))
  scene.environment = pm.fromScene(room, 0).texture; scene.environmentIntensity = L.env[2]
  gl.setRenderTarget(null)
  scene.background = new THREE.Color(L.back); if (L.fog) scene.fog = new THREE.Fog(L.back, ...L.fog)
  const rough = noise(512, 70, 3, 60), calm = noise(512, 40, 2, 26)
  const material = (p: Paint) => {
    const m = new THREE.MeshStandardMaterial({ color: p.color, roughness: p.roughness, metalness: p.metalness ?? 0, side: THREE.DoubleSide, emissive: p.glow ?? "#000", emissiveIntensity: p.glow ? p.power : 0 })
    if (p.wave || p.stain) m.onBeforeCompile = (s) => {
      s.uniforms.nz = { value: p.wave && p.wave < 0.3 ? calm : rough }
      s.vertexShader = s.vertexShader.replace("#include <common>", "#include <common>\nvarying vec3 at;").replace("#include <project_vertex>", "#include <project_vertex>\nat = (modelMatrix * vec4(transformed, 1.)).xyz;")
      s.fragmentShader = s.fragmentShader.replace("#include <common>", "#include <common>\nvarying vec3 at; uniform sampler2D nz;")
      if (p.wave) s.fragmentShader = s.fragmentShader.replace("#include <normal_fragment_maps>", `vec3 w1 = texture2D(nz, at.xz * .11).xyz * 2. - 1., w2 = texture2D(nz, at.zx * .047 + .3).xyz * 2. - 1.; vec2 ww = (w1.xy + w2.xy) * ${(p.wave * 0.5).toFixed(3)}; normal = normalize((viewMatrix * vec4(normalize(vec3(ww.x, 1., ww.y)), 0.)).xyz);`)
      if (p.stain) s.fragmentShader = s.fragmentShader.replace("#include <color_fragment>", p.wave
        ? `#include <color_fragment>\nfloat fo = texture2D(nz, at.xz * .09).a * .6 + texture2D(nz, at.zx * .031).a * .6; float foam = smoothstep(.62, .95, fo); diffuseColor.rgb = mix(diffuseColor.rgb * (.7 + fo * .5), vec3(.62, .6, .5), foam * ${(p.stain * 0.55).toFixed(2)});`
        : `#include <color_fragment>\nvec3 gn = abs(normalize(cross(dFdx(at), dFdy(at)))); float st = mix(texture2D(nz, vec2(at.x + at.z, at.y * .22) * .07).a, texture2D(nz, at.zx * .017 + .4).a, step(.5, gn.y)) * .55 + texture2D(nz, at.xz * .023 + at.y * .01).a * .45; float fine = texture2D(nz, (at.xz + at.yy) * .19).a; diffuseColor.rgb *= 1. + (st - .5) * ${(p.stain * 1.5).toFixed(2)} + (fine - .5) * ${(p.stain * 0.35).toFixed(2)};`)
      if (p.wave && p.glow) s.fragmentShader = s.fragmentShader.replace("#include <emissivemap_fragment>", "#include <emissivemap_fragment>\nfloat gl1 = texture2D(nz, at.xz * .06).a; totalEmissiveRadiance *= .55 + gl1 * .9;")
    }
    m.customProgramCacheKey = () => JSON.stringify(p)
    return m
  }
  parts.forEach((geo, m) => { const o = new THREE.Mesh(geo, material(L.parts[m]!)); o.castShadow = !["air", "still", "clear", "lamp", "glass"].includes(m); o.receiveShadow = true; scene.add(o) })
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(1600, 1600), material({ color: L.ground, roughness: L.groundRough ?? 1, stain: name === "model" ? 0 : 0.35 })); ground.rotation.x = -Math.PI / 2; ground.position.y = -0.4; ground.receiveShadow = true
  scene.add(ground)
  const make = (c: string, p: number) => { const l = new THREE.DirectionalLight(c, p); l.castShadow = true; l.shadow.mapSize.set(4096, 4096); l.shadow.bias = -0.0003; l.shadow.normalBias = 0.03; Object.assign(l.shadow.camera, { left: -46, right: 46, top: 46, bottom: -46, near: 1, far: 220 }); l.shadow.camera.updateProjectionMatrix(); scene.add(l, l.target); return l }
  const sun = make(...L.sun), sky = make(...L.sky); scene.add(new THREE.HemisphereLight(L.sky[0], L.ground, L.fill))
  if (L.lamps) { for (const p of lights) { const l = new THREE.PointLight(L.lamps[0], L.lamps[1], 26, 1.9); l.position.set(...p); scene.add(l) } const inside = new THREE.PointLight(L.lamps[0], 130, 24, 1.8); inside.position.set(29, 2.4, 17.6); scene.add(inside) }
  if (L.under) for (const [px, pz, k] of [[-20, -6, 1], [-8, -6, 1], [-20, 0, 1], [-8, 0, 1], [-20, 6, 1], [-8, 6, 1], [9.4, -8.6, 1.3], [9.4, 6.4, 1.3], [29, -11, 1.8], [29, -2.5, 1.8]]) { const l = new THREE.PointLight(L.under[0], 26 * k * L.under[1], 15, 1.7); l.position.set(px, 3.9, pz); scene.add(l) }
  const s0 = new THREE.Vector3(...L.sunAt).normalize(), u = new THREE.Vector3(0, 1, 0).cross(s0).normalize(), v = s0.clone().cross(u)
  for (let i = 0; i < passes; i++) {
    jitter(i)
    const a = halton(i + 1, 5) * Math.PI * 2, r = Math.sqrt(halton(i + 1, 7)) * L.soft
    sun.position.copy(s0).addScaledVector(u, Math.cos(a) * r).addScaledVector(v, Math.sin(a) * r).multiplyScalar(110)
    const b = halton(i + 1, 2) * Math.PI * 2, q = Math.sqrt(halton(i + 1, 3)) * 0.985
    sky.position.set(Math.cos(b) * q, Math.sqrt(1 - q * q), Math.sin(b) * q); sky.intensity = L.sky[1] / Math.max(0.25, sky.position.y); sky.position.multiplyScalar(110); sky.intensity *= Math.max(0.25, Math.sqrt(1 - q * q))
    gl.setRenderTarget(one); gl.clear(); gl.render(scene, cam); addIn(one.texture, passes)
  }
  // Glow: the bright parts, made small and blurred both ways.
  const g1 = buf(0.25), g2 = buf(0.25)
  if (L.lamps) {
    pass("uniform sampler2D t; void main(){ gl_FragColor = vec4(max(vec3(0.), min(texture2D(t, v).rgb, vec3(5.)) - .4), 1.); }", { t: { value: sum.texture } }, g1)
    for (const k of [1, 2.5, 6]) for (const [a, b, dx, dy] of [[g1, g2, k / w, 0], [g2, g1, 0, k / h]] as const) pass("uniform sampler2D t; uniform vec2 d; void main(){ vec3 c = vec3(0.); float n = 0.; for (int i = -8; i <= 8; i++) { float q = exp(-float(i * i) / 24.); c += texture2D(t, v + d * float(i)).rgb * q; n += q; } gl_FragColor = vec4(c / n, 1.); }", { t: { value: a.texture }, d: { value: new THREE.Vector2(dx, dy).multiplyScalar(w / 600) } }, b)
  }
  pass(`uniform sampler2D t, g; uniform float e; uniform float night;
    vec3 aces(vec3 x){ x *= .72; return clamp((x * (2.51 * x + .03)) / (x * (2.43 * x + .59) + .14), 0., 1.); }
    void main(){ vec3 c = texture2D(t, v).rgb; 
      c = (c + texture2D(g, v).rgb * .5 * night) * e; c = aces(c);
      c = mix(c * 12.92, 1.055 * pow(c, vec3(1. / 2.4)) - .055, step(.0031308, c));
      c += (fract(sin(dot(gl_FragCoord.xy, vec2(12.9898, 78.233))) * 43758.5453) - .5) / 255.; gl_FragColor = vec4(c, 1.); }`, { t: { value: sum.texture }, e: { value: L.exposure }, g: { value: g1.texture }, night: { value: L.lamps ? 1 : 0 } }, null)
  return canvas
}

Object.assign(window, {
  /** Where points of the plant land in the picture, in percent. */
  spots(w: number, h: number, shot: Shot, at: V3[]) {
    const cam = new THREE.PerspectiveCamera(shot.fov, w / h, 10, 900), y = (shot.lift * Math.PI) / 180, x = (shot.turn * Math.PI) / 180
    cam.position.set(shot.to[0] + Math.sin(x) * Math.cos(y) * shot.d, shot.to[1] + Math.sin(y) * shot.d, shot.to[2] + Math.cos(x) * Math.cos(y) * shot.d); cam.lookAt(...shot.to); cam.updateMatrixWorld()
    cam.setViewOffset(w, h, -shot.side * w, -shot.up * h, w, h); cam.updateProjectionMatrix()
    return at.map((p) => { const q = new THREE.Vector3(...p).project(cam); return [+((q.x + 1) * 50).toFixed(2), +((1 - q.y) * 50).toFixed(2)] })
  },
  async shoot(name: string, w: number, h: number, shot: Shot, passes: number, as = name) {
    const t = performance.now(), c = render(name, w, h, shot, passes), b = await new Promise<Blob>((r) => c.toBlob((x) => r(x!), "image/png"))
    c.getContext("webgl2")?.getExtension("WEBGL_lose_context")?.loseContext()
    await fetch("/save/" + as, { method: "POST", body: b }); return `${as} ${Math.round(performance.now() - t)} ms`
  },
})
