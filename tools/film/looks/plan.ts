// The live hero scene (components/plant/scene.ts) as a looping film, for computers that draw without a graphics chip.
import { PLAN } from "../../../components/plant/scene"
import { mp4 } from "./mp4"

/** One full turn of the clarifier arm: the film ends exactly where it begins. */
const ROUND = (2 * Math.PI) / 0.14, FADE = 1.2
const breathe = () => new Promise<void>((r) => { const c = new MessageChannel(); c.port1.onmessage = () => r(); c.port2.postMessage(0) })

function scene(w: number, h: number, words: [number, number]) {
  const c = document.createElement("canvas"); c.width = w; c.height = h
  const gl = c.getContext("webgl2", { alpha: false, preserveDrawingBuffer: true, powerPreference: "high-performance" })!, p = gl.createProgram()!
  for (const [type, text] of [[gl.VERTEX_SHADER, "#version 300 es\nvoid main() { vec2 p = vec2(gl_VertexID == 1 ? 3. : -1., gl_VertexID == 2 ? 3. : -1.); gl_Position = vec4(p, 0., 1.); }"], [gl.FRAGMENT_SHADER, PLAN]] as const) { const s = gl.createShader(type)!; gl.shaderSource(s, text); gl.compileShader(s); gl.attachShader(p, s) }
  gl.linkProgram(p); gl.useProgram(p)
  const n = 256, one = new Uint8Array(n * n), all = new Uint8Array(n * n * 4); let seed = 7
  for (let i = 0; i < one.length; i++) one[i] = ((seed = (seed * 16807) % 2147483647) >> 8) & 255
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) all.set([one[y * n + x], one[y * n + ((x + 1) % n)], one[((y + 1) % n) * n + x], one[((y + 1) % n) * n + ((x + 1) % n)]], (y * n + x) * 4)
  gl.bindTexture(gl.TEXTURE_2D, gl.createTexture()); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.NEAREST); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.NEAREST)
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, n, n, 0, gl.RGBA, gl.UNSIGNED_BYTE, all)
  gl.viewport(0, 0, w, h); const at = (k: string) => gl.getUniformLocation(p, k), time = at("time"); gl.uniform2f(at("size"), w, h); gl.uniform2f(at("words"), ...words)
  return { c, draw(t: number) { gl.uniform1f(time, t); gl.drawArrays(gl.TRIANGLES, 0, 3) }, end() { gl.getExtension("WEBGL_lose_context")?.loseContext() } }
}

Object.assign(window, {
  /** Drawn at twice the size and scaled down, which keeps thin lines calm. `only` stops early, to try a setting. */
  async planFilm(name: string, w: number, h: number, words: [number, number], fps: number, qp: number, progress: { at: string }, only = 1e9, av1 = false) {
    const s = scene(w * 2, h * 2, words), flat = document.createElement("canvas"); flat.width = w; flat.height = h
    const x = flat.getContext("2d", { alpha: false })!; x.imageSmoothingQuality = "high"
    const total = Math.round(ROUND * fps), level = w * h > 2_228_224 ? 12 : 8, film = mp4(w, h, fps, av1 ? [0x81, level, 0x0c, 0] : undefined); let failed: unknown
    const enc = new VideoEncoder({ output: (c, m) => film.add(c, m), error: (e) => { failed = e } })
    if (av1) enc.configure({ codec: `av01.0.${String(level).padStart(2, "0")}M.08`, width: w, height: h, framerate: fps, bitrateMode: "quantizer", latencyMode: "quality" })
    else enc.configure({ codec: w * h > 2_088_960 ? "avc1.640033" : "avc1.640028", width: w, height: h, framerate: fps, bitrateMode: "quantizer", latencyMode: "quality", avc: { format: "avc" } })
    for (let i = 0; i < Math.min(only, total); i++) {
      const t = (i / total) * ROUND, back = (t - (ROUND - FADE)) / FADE
      s.draw(40 + t); x.globalAlpha = 1; x.drawImage(s.c, 0, 0, w, h)
      if (back > 0) { s.draw(40 + t - ROUND); x.globalAlpha = back; x.drawImage(s.c, 0, 0, w, h) } // the water melts back into the first seconds
      if (i === 0) await fetch("/save/" + name, { method: "POST", body: await new Promise<Blob>((r) => flat.toBlob((b) => r(b!), "image/png")) })
      const f = new VideoFrame(flat, { timestamp: Math.round((i * 1e6) / fps), duration: Math.round(1e6 / fps) }); enc.encode(f, { keyFrame: i === 0, [av1 ? "av1" : "avc"]: { quantizer: i === 0 ? qp - 3 : qp } }); f.close()
      while (enc.encodeQueueSize > 4) await breathe()
      if (failed) throw failed
      progress.at = `${name} ${i + 1}/${total}`; await breathe()
    }
    await enc.flush(); if (failed) throw failed
    const out = film.end(); await fetch("/save/" + name + ".mp4", { method: "POST", body: out }); s.end(); progress.at = `${name} done`
    return Math.round(out.length / 1024)
  },
})
