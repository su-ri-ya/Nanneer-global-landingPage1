import "./plan"
import * as THREE from "three"
import { mp4 } from "./mp4"
import { plant, type Part, type V3 } from "./plant"
import { halton, noise, type Shot } from "./studio"

const HAZE = "#0f3148", WARM = "#ffcf9c"
/** World position, the way the surface faces, and noise that drifts yet repeats exactly once per film. */
const HEAD = `
varying vec3 at; uniform sampler2D nz, mir; uniform vec2 off; uniform float tm;
vec4 drift(vec2 p, vec2 v) { vec4 a = texture2D(nz, p + v * tm), b = texture2D(nz, p + v * (tm - 1.)); return .5 + (mix(a, b, tm) - .5) / sqrt(tm * tm + (1. - tm) * (1. - tm)); }
float hash(vec2 p) { return fract(sin(dot(floor(p), vec2(12.99, 78.23))) * 43758.55); }
float seam(float x, float w) { float d = abs(fract(x) - .5), f = fwidth(x); return 1. - smoothstep(w, w + f * 1.2, .5 - d); }`

const CONCRETE = `
vec3 gn = abs(normalize(cross(dFdx(at), dFdy(at)))); float side = 1. - step(.6, gn.y);
float u = gn.x > gn.z ? at.z : at.x; if (abs(at.x - 9.4) < 7.2 && abs(at.z + 1.1) < 15.) { vec2 q = at.xz - vec2(9.4, at.z < -1.1 ? -8.6 : 6.4); u = atan(q.y, q.x) * 6.88; }
vec2 pan = vec2(u / 2.4, at.y / 1.7); float tone = (hash(pan) - .5) * .11 * side;
float big = texture2D(nz, vec2(u * .021 + at.y * .013, at.y * .03 + at.z * .008)).a - .5, fine = texture2D(nz, vec2(u, at.y + at.z * (1. - side)) * .23).a - .5;
float lines = max(seam(pan.x, .006), seam(pan.y, .008)) * side; vec2 tie = abs(fract(pan * vec2(2., 2.) + .5) - .5) * vec2(1.2, .85); float hole = (1. - smoothstep(.035, .06, length(tie - vec2(.0)))) * side;
float damp = smoothstep(.55, 0., at.y) * .28 * side;
diffuseColor.rgb *= 1. + tone + big * .2 + fine * .09; diffuseColor.rgb *= (1. - lines * .42) * (1. - hole * .35) * (1. - damp);`

/** Lamps under the water are part of the surface: where they sit and how far they reach. */
const GLOW: Record<string, string> = {
  air: "float wz = min(min(abs(at.z + 9.), abs(at.z + 3.)), min(abs(at.z - 3.), abs(at.z - 9.))), wx = abs(fract((at.x + 26.) / 5.2) - .5) * 5.2; float lit = .16 + 1.5 * exp(-wx * wx / 2.2 - wz * wz / 2.4) + .3 * exp(-wz * .8);",
  still: "vec2 q = at.xz - vec2(9.4, at.z < -1.1 ? -8.6 : 6.4); float rr = length(q), an = atan(q.y, q.x); float lit = at.x < -20. ? .12 : .035 + pow(smoothstep(1.2, 6., rr), 2.4) * (.62 + .3 * pow(.5 + .5 * cos(an * 8.), 2.));",
  clear: "float ex = min(at.x - 24., 35. - at.x), ez = min(min(at.z + 15., 1.6 - at.z), abs(at.z + 6.75)), lx = abs(fract((at.x - 24.) / 3.67) - .5) * 3.67; float lit = at.x < 20. ? .5 : .24 + 1.1 * exp(-lx * lx / 1.6 - ez * ez / 3.) + .2 * exp(-ex);",
}

type Paint = { color: string; rough: number; metal?: number; glow?: string; power?: number; water?: "air" | "still" | "clear" }
const PAINT: Record<Part, Paint> = {
  concrete: { color: "#a9aaa8", rough: 0.88 }, floor: { color: "#3a4147", rough: 0.55 }, steel: { color: "#8d999f", rough: 0.42, metal: 0.75 }, pipe: { color: "#4d86ad", rough: 0.4 }, dark: { color: "#12181d", rough: 0.55 }, rail: { color: "#b3bdc3", rough: 0.36, metal: 0.8 }, vessel: { color: "#bcc6cb", rough: 0.27, metal: 0.85 },
  glass: { color: "#0e1a22", rough: 0.1 }, roof: { color: "#46525b", rough: 0.8 }, lamp: { color: "#fff", rough: 0.4, glow: "#ffe2bd", power: 7 }, cabin: { color: "#a9b3b8", rough: 0.42, metal: 0.15 }, screen: { color: "#04121f", rough: 0.2, glow: "#4fc3ee", power: 1.7 }, wall: { color: "#d9d6cf", rough: 0.9 },
  air: { color: "#0c3a47", rough: 0.3, glow: "#2796c4", water: "air" }, still: { color: "#03202f", rough: 0.07, glow: "#1786c4", water: "still" }, clear: { color: "#06415a", rough: 0.05, glow: "#2bb2e2", water: "clear" },
}

/** The same plant soon after sunrise, drawn as one row of a large works so that it reaches past every edge of the picture. */
const MIST = "#2f5268"
const DAY: Partial<Record<Part, Paint>> = {
  concrete: { color: "#a5a29a", rough: 0.9 }, floor: { color: "#8b8f8e", rough: 0.85 }, steel: { color: "#9aa5aa", rough: 0.45, metal: 0.6 }, pipe: { color: "#29587c", rough: 0.42 }, dark: { color: "#2a3238", rough: 0.6 }, rail: { color: "#d3d9db", rough: 0.45, metal: 0.4 }, vessel: { color: "#d6dcdf", rough: 0.35, metal: 0.55 }, cabin: { color: "#c3cbce", rough: 0.5, metal: 0.1 }, wall: { color: "#c9c5bc", rough: 0.9 }, lamp: { color: "#e9ecec", rough: 0.5 }, screen: { color: "#04121f", rough: 0.2 },
  air: { color: "#1b5a66", rough: 0.35, water: "air" }, still: { color: "#052f49", rough: 0.06, water: "still" }, clear: { color: "#0a6384", rough: 0.05, water: "clear" },
}

/** The night scene, built once. frame() draws it at a moment t between 0 and 1; 1 is the same picture as 0. */
function night(w: number, h: number, shot: Shot & { day?: boolean }) {
  const day = !!shot.day, paint = day ? { ...PAINT, ...DAY } : PAINT, air = day ? MIST : HAZE, rows = day ? [38, 0, -38, -76, -114].flatMap((z) => [-78.3, 0, 78.3].map((x) => [x, z])) : [[0, 0]]
  const canvas = document.createElement("canvas"), gl = new THREE.WebGLRenderer({ canvas, preserveDrawingBuffer: true, powerPreference: "high-performance" })
  gl.setPixelRatio(1); gl.setSize(w, h, false); gl.shadowMap.enabled = true; gl.shadowMap.type = THREE.PCFSoftShadowMap; gl.toneMapping = THREE.NoToneMapping; gl.autoClear = false
  const { parts, lights } = plant(true), scene = new THREE.Scene(), world = new THREE.Group(), cam = new THREE.PerspectiveCamera(shot.fov, w / h, 10, 900), low = new THREE.PerspectiveCamera(); scene.add(world)
  const buf = (s: number, type: THREE.TextureDataType = THREE.HalfFloatType, samples = 0) => new THREE.WebGLRenderTarget(Math.round(w * s), Math.round(h * s), { type, samples, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter })
  const sum = buf(1, THREE.FloatType), one = buf(1, THREE.HalfFloatType, 4), mirror = buf(0.5), g1 = buf(0.25), g2 = buf(0.25)
  const tm = { value: 0 }, nz = { value: noise(512, 70, 3, 60) as THREE.Texture }, calm = { value: noise(512, 40, 2, 26) as THREE.Texture }, mir = { value: mirror.texture as THREE.Texture | null }, off = { value: new THREE.Vector2() }

  const pm = new THREE.PMREMGenerator(gl), room = new THREE.Scene(); room.add(new THREE.Mesh(new THREE.SphereGeometry(50, 48, 24), new THREE.ShaderMaterial({ side: THREE.BackSide, vertexShader: "varying vec3 p; void main(){ p = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }", fragmentShader: `varying vec3 p; void main(){ vec3 d = normalize(p); vec3 sky = ${day ? "mix(vec3(.95, .82, .68), vec3(.2, .38, .58), smoothstep(0., .55, d.y)); sky += vec3(5., 3.6, 2.2) * pow(max(0., dot(d, normalize(vec3(-.72, .36, -.6)))), 60.)" : "mix(vec3(.075, .2, .34), vec3(.012, .04, .085), smoothstep(0., .7, d.y)); sky += vec3(.25, .5, .75) * pow(max(0., dot(d, normalize(vec3(.6, .45, -.66)))), 14.)"}; gl_FragColor = vec4(mix(${day ? "vec3(.2, .22, .2)" : "vec3(.012, .02, .03)"}, sky, smoothstep(-.1, .1, d.y)), 1.); }` })))
  scene.environment = pm.fromScene(room, 0).texture; scene.environmentIntensity = 0.95
  scene.background = new THREE.Color(air); scene.fog = new THREE.Fog(air, shot.d + (day ? 4 : 0), day ? shot.d + 78 : shot.d * 2.3)

  const wire = (m: THREE.MeshStandardMaterial, key: string, paint: string, extra?: (f: string) => string, calmly = false) => {
    m.onBeforeCompile = (s) => {
      Object.assign(s.uniforms, { tm, nz: calmly ? calm : nz, mir, off })
      s.vertexShader = s.vertexShader.replace("#include <common>", "#include <common>\nvarying vec3 at;").replace("#include <project_vertex>", `#include <project_vertex>\nat = (${key === "ground" ? "modelMatrix * " : ""}vec4(transformed, 1.)).xyz;`)
      s.fragmentShader = s.fragmentShader.replace("#include <common>", "#include <common>" + HEAD).replace("#include <color_fragment>", "#include <color_fragment>\n" + paint)
      if (extra) s.fragmentShader = extra(s.fragmentShader)
    }
    m.customProgramCacheKey = () => key
    return m
  }
  const material = (p: Paint, name: Part) => {
    const m = new THREE.MeshStandardMaterial({ color: p.color, roughness: p.rough, metalness: p.metal ?? 0, side: THREE.DoubleSide, emissive: p.glow ?? "#000", emissiveIntensity: p.power ?? (p.water ? 1 : 0) })
    if (name === "concrete") return wire(m, "concrete", day ? CONCRETE.replace("lines * .42", "lines * .16").replace("* .11 * side", "* .05 * side") : CONCRETE)
    if (!p.water) return m
    const rough = p.water === "air"
    return wire(m, p.water, rough
      ? `float cells = drift(at.xz * .16, vec2(.16, .1)).a, small = drift(at.zx * .47, vec2(-.3, .37)).a, rows = .5 + .5 * cos((at.x + 26.) * 2.618); float boil = cells * .55 + small * .45 + rows * .1; float foam = smoothstep(.56, .82, boil); diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.42, .5, .5), foam * .75);`
      : "", (f) => f
      .replace("#include <normal_fragment_maps>", rough
        ? "vec2 ww = (drift(at.xz * .16, vec2(.16, .1)).xy - .5) * 1.3 + (drift(at.zx * .47, vec2(-.3, .37)).xy - .5) * 1.1; normal = normalize((viewMatrix * vec4(normalize(vec3(ww.x, 1., ww.y)), 0.)).xyz);"
        : `vec2 ww = ((drift(at.xz * .09, vec2(.09, .06)).xy - .5) + (drift(at.zx * .041 + .3, vec2(-.06, .05)).xy - .5)) * ${p.water === "still" ? ".075" : ".12"}; normal = normalize((viewMatrix * vec4(normalize(vec3(ww.x, 1., ww.y)), 0.)).xyz);`)
      .replace("#include <emissivemap_fragment>", `#include <emissivemap_fragment>\n${GLOW[p.water!]}\n` + (rough
        ? "totalEmissiveRadiance *= lit * (.35 + boil * .75) ; totalEmissiveRadiance = mix(totalEmissiveRadiance, vec3(dot(totalEmissiveRadiance, vec3(.4))) * vec3(.8, 1.05, 1.1), foam * .35);"
        : `float web = drift(at.xz * .13, vec2(.1, .07)).a; float net = pow(1. - abs(web * 2. - 1.), 5.); totalEmissiveRadiance *= lit * (.78 + net * ${p.water === "clear" ? ".5" : ".25"});`)), !rough)
  }
  let bulbs!: THREE.Mesh
  parts.forEach((geo, name) => { const m = material(paint[name], name); for (const [x, z] of rows) { const o = new THREE.Mesh(geo, m); o.position.set(x, 0, z); o.castShadow = !["air", "still", "clear", "lamp", "screen"].includes(name); o.receiveShadow = true; world.add(o); if (name === "lamp") bulbs = o } })

  // Wet paving: joints near the plant, plain asphalt further out, and a true reflection of what stands on it
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(1600, 1600), wire(new THREE.MeshStandardMaterial({ color: day ? "#6d7274" : "#2b333a", roughness: day ? 0.9 : 0.62 }), "ground", `
    float yard = ${day ? "1." : "step(-38., at.x) * step(at.x, 40.) * step(-18.2, at.z) * step(at.z, 19.2)"}; float pud = (.25 + .6 * smoothstep(.38, .72, texture2D(nz, at.xz * .0045 + .2).a * .6 + texture2D(nz, at.zx * .011).a * .4)) * yard, grit = texture2D(nz, at.xz * .3).a - .5;
    float jt = max(seam(at.x / 4., .004), seam(at.z / 4., .004)) * yard; diffuseColor.rgb *= mix(.75, 1. + (hash(at.xz / 4.) - .5) * .12, yard) * (1. + grit * .16 * yard) * (1. - jt * .5) * (1. - pud * .38); ${day ? "diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.16, .2, .21), .5);" : ""}`, (f) => f
    .replace("#include <roughnessmap_fragment>", "float roughnessFactor = mix(.95, roughness * mix(1., .6, pud), yard);")
    .replace("#include <opaque_fragment>", `vec2 sc = gl_FragCoord.xy / vec2(${w.toFixed(1)}, ${h.toFixed(1)}); vec3 seen = texture2D(mir, vec2(1. - sc.x, sc.y) + off * mix(1., .25, pud) + vec2(0.)).rgb; float edge = pow(1. - max(0., dot(normalize(vViewPosition), normalize((viewMatrix * vec4(0., 1., 0., 0.)).xyz))), 3.); outgoingLight += ${day ? ".12 * " : ""}min(seen, vec3(.7)) * (.05 + edge * mix(.25, .9, pud)) * (1. - jt * .6);\n#include <opaque_fragment>`)))
  ground.rotation.x = -Math.PI / 2; ground.receiveShadow = true; scene.add(ground)

  // Moon and sky, soft; then the lamps on the site, each with its own shadow
  const far = (c: string) => { const l = new THREE.DirectionalLight(c, 1); l.castShadow = true; l.shadow.mapSize.set(day ? 4096 : 2048, day ? 4096 : 2048); l.shadow.bias = -0.0004; l.shadow.normalBias = 0.05; Object.assign(l.shadow.camera, day ? { left: -120, right: 120, top: 100, bottom: -100, near: 1, far: 460 } : { left: -46, right: 46, top: 46, bottom: -46, near: 1, far: 220 }); l.shadow.camera.updateProjectionMatrix(); scene.add(l, l.target); return l }
  const moon = far(day ? "#ffcb98" : "#9cc4ee"), sky = far(day ? "#bcd6ea" : "#4f8dc2"); scene.add(new THREE.HemisphereLight("#4a86b8", "#27323b", day ? 0.35 : 0.42))
  const spot = (p: V3, to: V3, power: number, angle: number, shadow: boolean, c = WARM, reach = 30) => { if (day) return; const l = new THREE.SpotLight(c, power, reach, angle, 1, 2); l.position.set(...p); l.target.position.set(...to); if (shadow) { l.castShadow = true; l.shadow.mapSize.set(1024, 1024); l.shadow.bias = -0.0008; l.shadow.normalBias = 0.03; l.shadow.radius = 5; l.shadow.camera.near = 0.3; l.shadow.autoUpdate = false; l.shadow.needsUpdate = true } scene.add(l, l.target) }
  for (const [x, y, z] of lights) spot([x, y, z], [x, 0, z + (z > 9 ? -0.6 : 0)], 190, 1.2, true)
  for (let i = 0; i < 6; i++) spot([-26 + 4.36 + i * 4.32, 2.9, 9.46], [-26 + 4.36 + i * 4.32, 0, 9.75], 48, 0.75, false, "#ffd9ad", 9)
  for (const a of [0.35, 1.0, 1.65, 2.3]) for (const z of [6.4]) spot([9.4 + Math.cos(a) * 7.1, 2.95, z + Math.sin(a) * 7.1], [9.4 + Math.cos(a) * 7.3, 0, z + Math.sin(a) * 7.3], 46, 0.75, false, "#ffd9ad", 9)
  for (const z of [-12, -5.5, 0]) spot([20.9, 5.2, z], [20, 0, z], 110, 0.95, false, "#e9f1f5", 14)
  if (!day) for (const x of [26.2, 29.5, 32.8]) { const l = new THREE.PointLight("#ffe0b8", 26, 13, 1.8); l.position.set(x, 3.6, 12); scene.add(l) }
  spot([29.5, 3.6, 15.2], [29.5, 0, 20.5], 90, 1.1, false, "#ffdcb2", 16)
  // A little of the water's light on the rails and walkways around it
  if (!day) for (const [x, z, k] of [[-19, 0, 1], [-7, 0, 1], [9.4, -8.6, 0.7], [9.4, 6.4, 0.7], [29.5, -6.7, 1.5]]) { const l = new THREE.PointLight("#2fb0d6", 13 * k, 14, 1.8); l.position.set(x, 5.6, z); scene.add(l) }

  const quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2)), flat = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1), over = new THREE.Scene().add(quad); quad.frustumCulled = false
  const shader = (frag: string, u: Record<string, THREE.IUniform>, more?: Partial<THREE.ShaderMaterialParameters>) => new THREE.ShaderMaterial({ vertexShader: "varying vec2 v; void main(){ v = uv; gl_Position = vec4(position.xy, 0., 1.); }", fragmentShader: "varying vec2 v;" + frag, uniforms: u, depthTest: false, depthWrite: false, ...more })
  const run = (m: THREE.ShaderMaterial, to: THREE.WebGLRenderTarget | null) => { quad.material = m; gl.setRenderTarget(to); gl.render(over, flat) }
  const adder = shader("uniform sampler2D t; uniform float n; void main(){ gl_FragColor = vec4(texture2D(t, v).rgb / n, 1.); }", { t: { value: one.texture }, n: { value: 1 } }, { blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneFactor, transparent: true })
  const bright = shader(`uniform sampler2D t; void main(){ gl_FragColor = vec4(max(vec3(0.), min(texture2D(t, v).rgb, vec3(5.)) - ${day ? "1.4" : ".5"}), 1.); }`, { t: { value: sum.texture } })
  const blur = shader("uniform sampler2D t; uniform vec2 d; void main(){ vec3 c = vec3(0.); float n = 0.; for (int i = -8; i <= 8; i++) { float q = exp(-float(i * i) / 24.); c += texture2D(t, v + d * float(i)).rgb * q; n += q; } gl_FragColor = vec4(c / n, 1.); }", { t: { value: g1.texture }, d: { value: new THREE.Vector2() } })
  const last = shader(`uniform sampler2D t, g; vec3 aces(vec3 x){ x *= ${day ? ".62" : "1.22"}; return clamp((x * (2.51 * x + .03)) / (x * (2.43 * x + .59) + .14), 0., 1.); }
    void main(){ vec3 c = aces(texture2D(t, v).rgb + texture2D(g, v).rgb * .42); c = mix(c * 12.92, 1.055 * pow(c, vec3(1. / 2.4)) - .055, step(.0031308, c)); gl_FragColor = vec4(c + (fract(sin(dot(gl_FragCoord.xy, vec2(12.9898, 78.233))) * 43758.5453) - .5) / 255., 1.); }`, { t: { value: sum.texture }, g: { value: g1.texture } })

  const s0 = new THREE.Vector3(...(day ? [-66, 25, -30] : [46, 44, -40])).normalize(), u0 = new THREE.Vector3(0, 1, 0).cross(s0).normalize(), v0 = s0.clone().cross(u0), flip = new THREE.Matrix4().makeScale(1, -1, 1)
  if (day) for (const l of [moon, sky]) l.target.position.set(0, 0, -44)
  low.matrixAutoUpdate = low.matrixWorldAutoUpdate = false
  const frame = (t: number, passes: number, sway = 0) => {
    tm.value = t
    const y = ((shot.lift + Math.sin(t * Math.PI * 2) * 0.35 * sway) * Math.PI) / 180, x = ((shot.turn + Math.sin(t * Math.PI * 2) * 0.4 * sway) * Math.PI) / 180, d = shot.d * (1 - Math.sin(t * Math.PI * 2) * 0.018 * sway)
    cam.position.set(shot.to[0] + Math.sin(x) * Math.cos(y) * d, shot.to[1] + Math.sin(y) * d, shot.to[2] + Math.cos(x) * Math.cos(y) * d); cam.lookAt(...shot.to); cam.updateMatrixWorld()
    gl.setRenderTarget(sum); gl.setClearColor(0, 0); gl.clear(); adder.uniforms.n.value = passes
    for (let i = 0; i < passes; i++) {
      cam.setViewOffset(w, h, -shot.side * w + halton(i + 1, 2) - 0.5, -shot.up * h + halton(i + 1, 3) - 0.5, w, h); cam.updateProjectionMatrix()
      const a = halton(i + 1, 5) * Math.PI * 2, r = Math.sqrt(halton(i + 1, 7)) * 0.1, b = halton(i + 1, 2) * Math.PI * 2, q = Math.sqrt(halton(i + 1, 3)) * 0.97
      moon.position.copy(s0).addScaledVector(u0, Math.cos(a) * r).addScaledVector(v0, Math.sin(a) * r).multiplyScalar(day ? 200 : 110); moon.intensity = day ? 6.2 : 0.95
      sky.position.set(Math.cos(b) * q, Math.sqrt(1 - q * q), Math.sin(b) * q).multiplyScalar(day ? 200 : 110); sky.intensity = day ? 0.75 : 0.75
      // The picture upside down under the ground. Also turned left to right, so faces keep their right side.
      low.matrixWorld.multiplyMatrices(flip, cam.matrixWorld); low.matrixWorldInverse.copy(low.matrixWorld).invert(); low.projectionMatrix.copy(cam.projectionMatrix); for (const k of [0, 4, 8, 12]) low.projectionMatrix.elements[k] *= -1; low.projectionMatrixInverse.copy(low.projectionMatrix).invert()
      ground.visible = bulbs.visible = false; gl.setRenderTarget(mirror); gl.clear(); gl.render(scene, low); ground.visible = bulbs.visible = true
      off.value.set((halton(i + 1, 5) - 0.5) * 0.006, (halton(i + 1, 7) - 0.5) * 0.034)
      gl.setRenderTarget(one); gl.clear(); gl.render(scene, cam); run(adder, sum)
    }
    run(bright, g1)
    for (const k of [1, 2.5, 6]) for (const [from, to, dx, dy] of [[g1, g2, k / w, 0], [g2, g1, 0, k / h]] as const) { blur.uniforms.t.value = from.texture; blur.uniforms.d.value.set(dx, dy).multiplyScalar(w / 600); run(blur, to) }
    run(last, null)
  }
  return { canvas, frame, end: () => gl.getContext().getExtension("WEBGL_lose_context")?.loseContext() }
}

/** Lets the browser work between frames. Timers would be slowed down while the page is hidden; messages are not. */
const breathe = () => new Promise<void>((r) => { const c = new MessageChannel(); c.port1.onmessage = () => { c.port1.close(); r() }; c.port2.postMessage(0) })
/** The two pictures on the site: seen straight from the front, so the plant lies level across the screen. Tall is for phones and shows its middle. */
const WIDE: Shot = { to: [1, 1, 0], d: 166, turn: 0, lift: 24, fov: 17, side: 0, up: 0.2 }, TALL: Shot = { to: [12, 1, 0], d: 205, turn: 0, lift: 40, fov: 17, side: 0, up: 0.15 }
const save = (name: string, body: Blob | Uint8Array<ArrayBuffer>) => fetch("/save/" + name, { method: "POST", body })
/** Daylight: closer and higher, so the row in front fills the picture and the next ones rise into the mist behind the words. */
const DAWN = { to: [1, 0, 0] as V3, d: 158, turn: 0, lift: 25, fov: 18.5, side: 0, up: 0.16, day: true }, DAWNTALL = { to: [9, 0, 0] as V3, d: 172, turn: 0, lift: 34, fov: 20, side: 0, up: 0.17, day: true }
Object.assign(window, { WIDE, TALL, DAWN, DAWNTALL,
  async nightStill(name: string, w: number, h: number, shot: Shot, passes: number, t = 0) {
    const t0 = performance.now(), n = night(w, h, shot); n.frame(t, passes, 1)
    await save(name, await new Promise<Blob>((r) => n.canvas.toBlob((b) => r(b!), "image/png"))); n.end(); return `${name} ${Math.round(performance.now() - t0)} ms`
  },
  /** Every frame gets the same quality (qp, lower is finer), so the first picture is as sharp as the last and the loop does not show. Draws every frame and packs them into an mp4 that loops without a join. */
  async nightTime(w: number, h: number, shot: Shot, passes: number) { const n = night(w, h, shot), px = new Uint8Array(4), gl = n.canvas.getContext("webgl2")!, ms: number[] = []; for (let i = 0; i < 6; i++) { const a = performance.now(); n.frame(i / 6, passes, 1); gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, px); ms.push(Math.round(performance.now() - a)) } n.end(); return ms },
  async nightFilm(name: string, w: number, h: number, shot: Shot, passes: number, seconds: number, fps: number, qp: number, progress: { at: string }, only = seconds * fps) {
    const n = night(w, h, shot), film = mp4(w, h, fps), total = seconds * fps
    let failed: unknown
    const enc = new VideoEncoder({ output: (c, m) => film.add(c, m), error: (e) => { failed = e } })
    enc.configure({ codec: "avc1.640028", width: w, height: h, framerate: fps, bitrateMode: "quantizer", latencyMode: "quality", avc: { format: "avc" } })
    for (let i = 0; i < only; i++) {
      n.frame(i / total, passes, 1)
      const f = new VideoFrame(n.canvas, { timestamp: Math.round((i * 1e6) / fps), duration: Math.round(1e6 / fps) }); enc.encode(f, { keyFrame: i === 0, avc: { quantizer: i === 0 ? qp - 3 : qp } }); f.close()
      while (enc.encodeQueueSize > 4) await breathe()
      if (failed) throw failed
      progress.at = `${name} ${i + 1}/${total}`; await breathe()
    }
    await enc.flush(); if (failed) throw failed
    const out = film.end(); await save(name + ".mp4", out); n.end(); progress.at = `${name} done ${Math.round(out.length / 1024)} KB`
  },
})
