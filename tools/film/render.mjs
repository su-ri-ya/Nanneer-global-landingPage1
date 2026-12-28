// Makes the films in public/films from the 3D scene in world.ts.
//   node tools/film/render.mjs hero wide      the opening film: hero wide or hero tall
//   node tools/film/render.mjs hero wide 3    one still frame at 3 seconds, to check the picture
// Needs ffmpeg (FFMPEG=path if it is not on PATH) and Chrome (CHROME=path).
// CHROME_PROFILE=folder keeps one browser profile, so Chrome does not repeat its first-run checks each time.
import { spawn } from "node:child_process"
import { mkdirSync, readFileSync, writeFileSync } from "node:fs"
import { createServer } from "node:http"
import { build } from "esbuild"
import puppeteer from "puppeteer-core"

const [name, shape, still] = process.argv.slice(2), here = new URL(".", import.meta.url)
const plan = JSON.parse(readFileSync(new URL("plan.json", here), "utf8")), tall = shape === "tall"
// The last three: how far back the camera is, and how far the plant sits to the right and down in the picture.
const [w, h, fps, crf, ...view] = tall ? [1080, 1600, 30, 26, 1.42, 0.03, 0.19] : [1600, 900, 60, 23, 0.93, 0.06, 0.16]
const out = new URL("../../public/films/", here); mkdirSync(out, { recursive: true })
const path = (file) => decodeURIComponent(new URL(file, out).pathname).replace(/^\/(\w:)/, "$1")
const length = plan[name]
const run = process.env.FFMPEG || "ffmpeg"

const js = (await build({ entryPoints: [decodeURIComponent(new URL("film.ts", here).pathname).replace(/^\/(\w:)/, "$1")], bundle: true, write: false, format: "iife", define: { "process.env.NODE_ENV": '"production"' } })).outputFiles[0].text
// The first half second is played again over the end, so the loop has no visible join.
const L = plan.lead
const enc = still ? null : spawn(run, ["-y", "-loglevel", "error", "-f", "image2pipe", "-framerate", String(fps), "-c:v", "mjpeg", "-i", "-", "-filter_complex",
  `[0]split[a][b];[a]trim=start=${L},setpts=PTS-STARTPTS,settb=1/${fps * 100}[m];[b]trim=end=${L},setpts=PTS-STARTPTS,settb=1/${fps * 100}[s];[m][s]xfade=transition=fade:duration=${L}:offset=${length - L},scale=out_color_matrix=bt709:out_range=tv,format=yuv420p`,
  "-c:v", "libx264", "-preset", "slow", "-crf", String(crf), "-colorspace", "bt709", "-color_primaries", "bt709", "-color_trc", "bt709", "-movflags", "+faststart", "-an", path(`${name}-${shape}.mp4`)], { stdio: ["pipe", "inherit", "inherit"] })

const server = createServer((q, r) => {
  if (!q.url.startsWith("/frame")) { r.setHeader("content-type", "text/html"); r.end("<!doctype html><body></body>"); return }
  const parts = []; q.on("data", (d) => parts.push(d)); q.on("end", () => {
    const b = Buffer.concat(parts)
    if (still) { writeFileSync(process.env.STILL || path(`${name}-${shape}.jpg`), b); r.end(); return }
    if (enc.stdin.write(b)) r.end(); else enc.stdin.once("drain", () => r.end())
  })
})
await new Promise((r) => server.listen(0, "127.0.0.1", r))
const browser = await puppeteer.launch({ executablePath: process.env.CHROME || "C:/Program Files/Google/Chrome/Application/chrome.exe", headless: true, userDataDir: process.env.CHROME_PROFILE, protocolTimeout: 1_800_000, args: ["--use-angle=d3d11", "--enable-gpu", "--ignore-gpu-blocklist", "--force_high_performance_gpu"] })
const page = await browser.newPage()
page.on("pageerror", (e) => console.error(e.message)); page.on("console", (m) => m.type() === "error" && console.error(m.text()))
await page.goto(`http://127.0.0.1:${server.address().port}/`)
await page.addScriptTag({ content: js })
const t0 = Date.now(), n = await page.evaluate((...a) => window.film(...a), name, w, h, fps, view, still ? [Math.round(Number(still) * fps)] : undefined)
await browser.close(); server.close()
if (enc) { enc.stdin.end(); const code = await new Promise((r) => enc.on("close", r)); if (code) process.exit(code) }
console.log(`${name}-${shape}: ${n} frames, ${Math.round((Date.now() - t0) / 1000)} s`)
