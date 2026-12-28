import plan from "./plan.json"
import { STOPS, createWorld, type Stop } from "./world"

/** Draws every frame at its exact time and hands it over as a JPEG. The camera only sways. */
export async function film(name: "hero", width: number, height: number, fps: number, tall: boolean, only?: number[]) {
  const over = 1.5, big = document.createElement("canvas"), out = document.createElement("canvas"), x = out.getContext("2d")!
  out.width = width; out.height = height; x.imageSmoothingQuality = "high"
  const world = await createWorld(big), s = STOPS[0], solved = Array<number>(12).fill(1)
  world.resize(Math.round(width * over), Math.round(height * over))
  const frames = Math.round((plan.lead + plan[name]) * fps)
  let sent = 0
  for (let n = 0; n < frames; n++) {
    if (only && !only.includes(n)) continue
    const raw = n / fps, sway = Math.sin(((raw - plan.lead) / plan[name]) * Math.PI * 2)
    const at: Stop = { ...s, turn: s.turn + sway * 3.5, lift: s.lift + sway * 0.7 }
    world.draw(at, at, 0, solved, raw, only ? 0.03 : 1 / fps, tall ? 1.2 : 0.93, tall ? -0.02 : 0.06, tall ? 0.12 : 0.16)
    x.drawImage(big, 0, 0, width, height)
    const blob = await new Promise<Blob>((r) => out.toBlob((b) => r(b!), "image/jpeg", 0.96))
    await fetch("/frame", { method: "POST", body: blob })
    sent++
  }
  return sent
}
Object.assign(window, { film })
