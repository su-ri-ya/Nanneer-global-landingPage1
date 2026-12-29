// Opens a page that can render the plant in each look and save the picture to build/looks.
//   node tools/film/looks/serve.mjs   then, in a browser at http://localhost:3300:  await shoot("model", 2400, 1350, {...}, 160)
import { mkdirSync, writeFileSync } from "node:fs"
import { createServer } from "node:http"
import { fileURLToPath } from "node:url"
import { build } from "esbuild"
const out = fileURLToPath(new URL("../../../build/looks/", import.meta.url)); mkdirSync(out, { recursive: true })
createServer(async (q, r) => {
  if (q.method === "POST" && /^\/save\/[\w-]+(\.mp4)?$/.test(q.url)) { const p = []; for await (const d of q) p.push(d); writeFileSync(out + q.url.slice(6) + (q.url.endsWith(".mp4") ? "" : ".png"), Buffer.concat(p)); return r.end() }
  if (q.url === "/studio.js") { try { const b = await build({ entryPoints: [fileURLToPath(new URL("night.ts", import.meta.url))], bundle: true, write: false, format: "iife" }); r.setHeader("content-type", "text/javascript"); return r.end(b.outputFiles[0].text) } catch (e) { r.statusCode = 500; return r.end(String(e)) } }
  r.setHeader("content-type", "text/html"); r.end("<!doctype html><title>Plant looks</title><script src=/studio.js></script>")
}).listen(3300, "127.0.0.1")
