"use client"

import { useEffect, useRef, useState } from "react"

/** Names of drawing programs that work without a graphics chip */
const NO_CHIP = /swiftshader|basic render|warp|llvmpipe|softpipe|software/i

/** One full-screen simulation. Where the browser has no graphics chip to draw with, or the chip is far too slow, a recorded film of the same scene plays instead. It runs only while it is on screen, lowers its own resolution on slow devices, and shows one still picture to people who ask for less motion. */
export function Live({ shader, picture }: { shader: string; picture: string }) {
  const ref = useRef<HTMLCanvasElement>(null), [film, setFilm] = useState(false)

  useEffect(() => {
    if (film) return
    const c = ref.current!, gl = c.getContext("webgl2", { alpha: false, antialias: false, failIfMajorPerformanceCaveat: true, powerPreference: "high-performance" })
    if (!gl) return setFilm(true)
    const chip = gl.getExtension("WEBGL_debug_renderer_info")
    if (NO_CHIP.test(String(gl.getParameter(chip ? chip.UNMASKED_RENDERER_WEBGL : gl.RENDERER)))) return setFilm(true)
    const program = gl.createProgram()!
    for (const [type, text] of [[gl.VERTEX_SHADER, "#version 300 es\nvoid main() { vec2 p = vec2(gl_VertexID == 1 ? 3. : -1., gl_VertexID == 2 ? 3. : -1.); gl_Position = vec4(p, 0., 1.); }"], [gl.FRAGMENT_SHADER, shader]] as const) {
      const s = gl.createShader(type)!; gl.shaderSource(s, text); gl.compileShader(s); gl.attachShader(program, s)
    }
    gl.linkProgram(program)
    // The graphics driver prepares the picture in the background; the page never waits for it
    const ready = gl.getExtension("KHR_parallel_shader_compile")
    let stop = () => {}, wait = 0
    const check = () => {
      if (ready && !gl.getProgramParameter(program, ready.COMPLETION_STATUS_KHR)) { wait = window.setTimeout(check, 50); return }
      if (gl.getProgramParameter(program, gl.LINK_STATUS)) { stop = start(c, gl, program, () => setFilm(true)); c.dataset.on = "" }
      else { setFilm(true); console.error(gl.getProgramInfoLog(program), ...(gl.getAttachedShaders(program) ?? []).map((s) => gl.getShaderInfoLog(s))) }
    }
    check()
    const lost = () => { stop(); delete c.dataset.on } // the still picture shows again
    c.addEventListener("webglcontextlost", lost)
    return () => { c.removeEventListener("webglcontextlost", lost); window.clearTimeout(wait); stop(); gl.deleteProgram(program) }
  }, [shader, film])

  return (
    <>
      <picture className="live-first"><source media="(orientation: portrait)" srcSet={`${picture}-tall.webp`} /><img src={`${picture}-wide.webp`} alt="" fetchPriority="high" decoding="async" /></picture>
      {film ? <Recording src={picture} /> : <canvas ref={ref} aria-hidden className="live" />}
    </>
  )
}

/** One full turn of the arm, silent and without a join. The sharpest film that suits the screen comes first; where it stutters, the next smaller one takes over. Plays only while it is on screen; people who ask for less motion or less data keep the still picture. */
function Recording({ src }: { src: string }) {
  const ref = useRef<HTMLVideoElement>(null)
  useEffect(() => {
    const v = ref.current!, tall = window.matchMedia("(orientation: portrait)"), net = (navigator as { connection?: { saveData?: boolean } }).connection
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches || net?.saveData) return
    let shown = false, down = 0
    const films = () => {
      const side = tall.matches ? "tall" : "wide", list = [`${src}-${side}.mp4`] // H.264, which every browser plays
      if (v.canPlayType('video/mp4; codecs="av01.0.08M.08"')) list.unshift(`${src}-${side}-hd.mp4`)
      if (side === "wide" && v.clientWidth * window.devicePixelRatio > 2100 && v.canPlayType('video/mp4; codecs="av01.0.12M.08"')) list.unshift(`${src}-wide-2k.mp4`)
      return list
    }
    const play = () => {
      if (!shown) return v.pause()
      const list = films(), url = list[Math.min(down, list.length - 1)]
      if (v.getAttribute("src") !== url) v.src = url
      v.play().catch(() => { /* the picture stays */ })
    }
    const smaller = () => { if (down < films().length - 1) { down++; play() } }
    // Every four seconds: did this computer keep up?
    let all = 0, lost = 0
    const timer = window.setInterval(() => {
      const q = v.getVideoPlaybackQuality(), n = q.totalVideoFrames - all, d = q.droppedVideoFrames - lost; all = q.totalVideoFrames; lost = q.droppedVideoFrames
      if (!v.paused && !document.hidden && n > 60 && d / n > 0.12) smaller()
    }, 4000)
    v.addEventListener("error", smaller)
    const seen = new IntersectionObserver(([e]) => { shown = e.isIntersecting; play() }); seen.observe(v)
    tall.addEventListener("change", play)
    return () => { window.clearInterval(timer); v.removeEventListener("error", smaller); seen.disconnect(); tall.removeEventListener("change", play); v.pause() }
  }, [src])
  return <video ref={ref} aria-hidden tabIndex={-1} className="live" muted loop playsInline preload="none" disablePictureInPicture onPlaying={(e) => { e.currentTarget.dataset.on = "" }} />
}

function start(c: HTMLCanvasElement, gl: WebGL2RenderingContext, program: WebGLProgram, tooSlow: () => void) {
  gl.useProgram(program)
  // Random numbers for the noise: every dot also carries its neighbours to the right, above and across
  const n = 256, one = new Uint8Array(n * n), all = new Uint8Array(n * n * 4); let seed = 7
  for (let i = 0; i < one.length; i++) one[i] = ((seed = (seed * 16807) % 2147483647) >> 8) & 255
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) all.set([one[y * n + x], one[y * n + ((x + 1) % n)], one[((y + 1) % n) * n + x], one[((y + 1) % n) * n + ((x + 1) % n)]], (y * n + x) * 4)
  gl.bindTexture(gl.TEXTURE_2D, gl.createTexture()); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.NEAREST); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.NEAREST)
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, n, n, 0, gl.RGBA, gl.UNSIGNED_BYTE, all)
  const size = gl.getUniformLocation(program, "size"), time = gl.getUniformLocation(program, "time"), words = gl.getUniformLocation(program, "words")
  const still = window.matchMedia("(prefers-reduced-motion: reduce)")
  let scale = Math.min(Math.max(window.devicePixelRatio, 1.25), 2), clock = 40, last = 0, id = 0, shown = false, slow = 0, count = 0, heavy = 0

  const draw = () => { gl.uniform2f(size, c.width, c.height); gl.uniform1f(time, clock); gl.drawArrays(gl.TRIANGLES, 0, 3) }
  /** The right and lower edge of the text over the picture */
  const measure = () => {
    const box = c.getBoundingClientRect(), text = document.createRange(), area = c.parentElement?.querySelector("[data-words]")
    let right = 0, low = 0
    area?.querySelectorAll("h1 span, p, a, button").forEach((e) => { text.selectNodeContents(e); for (const r of [...Array.from(text.getClientRects()), ...(e.matches("a, button") ? [e.getBoundingClientRect()] : [])]) if (r.width < box.width * 0.9) { right = Math.max(right, r.right); low = Math.max(low, r.bottom) } })
    gl.uniform2f(words, right ? (right - box.left) / box.width : 0.6, low ? 1 - (low - box.top) / box.height : 0.5)
  }
  const fit = () => {
    measure()
    const w = c.clientWidth, h = c.clientHeight, k = Math.min(scale, Math.sqrt(3_700_000 / Math.max(1, w * h)))
    c.width = Math.max(1, Math.round(w * k)); c.height = Math.max(1, Math.round(h * k)); gl.viewport(0, 0, c.width, c.height); draw()
  }
  // Slow drawing gets a coarser picture. If that does not help, the browser itself is holding the speed down (to save battery, for example), so the sharp picture comes back and stays.
  let before = 0, settled = false, warm = 0
  const adapt = (gap: number) => {
    if (settled || ++warm < 4) return // the page is still busy starting up
    if (before && gap > before * 0.92) { scale /= 0.8; settled = true; fit() }
    else if (gap > 21 && scale > 0.6) { before = gap; scale *= 0.8; fit() }
    else before = 0
  }
  // The browser sets the rhythm; every refresh gets its own picture, so the turning arm moves evenly
  const tick = (now: number) => {
    id = requestAnimationFrame(tick)
    const gap = last ? now - last : 16; last = now; clock += Math.min(gap, 50) / 1000; draw()
    // Many very long waits in a row: this computer cannot draw the scene, so the film takes over
    if (gap > 70 && gap < 900 && !document.hidden) { if (++heavy > 12) { cancelAnimationFrame(id); return tooSlow() } } else heavy = Math.max(0, heavy - 0.5)
    if (gap < 200) { slow += gap; if (++count === 45) { adapt(slow / count); slow = count = 0 } }
  }
  const run = () => { cancelAnimationFrame(id); last = 0; if (shown && !still.matches) id = requestAnimationFrame(tick) }
  const sized = new ResizeObserver(fit); sized.observe(c)
  const seen = new IntersectionObserver(([e]) => { shown = e.isIntersecting; run() }); seen.observe(c)
  still.addEventListener("change", run); fit(); document.fonts.ready.then(() => { if (!gl.isContextLost()) fit() })
  return () => { cancelAnimationFrame(id); sized.disconnect(); seen.disconnect(); still.removeEventListener("change", run) }
}
