// First pictures of the live hero, one for each kind of screen, taken from the live drawing itself so that nothing moves when it takes over.
// Take them again when the hero's words, heading font or plant change. With the site running: node tools/film/stills.mjs <folder for the PNG files> [address]
import puppeteer from "puppeteer-core"

const [, , out, url = "http://localhost:3200/"] = process.argv
/** Name, screen width and height, sharpness. The names are used in components/plant/Live.tsx. */
const SCREENS = [["wide", 1536, 730, 1.25], ["desk", 1920, 960, 1], ["laptop", 1440, 820, 1.33], ["square", 1180, 820, 1.5], ["tablet", 820, 1100, 1.5], ["phone", 390, 780, 2.5]]

const browser = await puppeteer.launch({ executablePath: process.env.CHROME ?? "C:/Program Files/Google/Chrome/Application/chrome.exe", headless: true, args: ["--no-first-run", "--enable-gpu", "--use-angle=d3d11"] })
try {
  const page = await browser.newPage()
  await page.emulateMediaFeatures([{ name: "prefers-reduced-motion", value: "reduce" }]) // the live drawing stands still on its first moment
  for (const [name, width, height, deviceScaleFactor] of SCREENS) {
    await page.setViewport({ width, height, deviceScaleFactor })
    await page.goto(url, { waitUntil: "load" })
    await page.waitForSelector("canvas.live[data-on]", { timeout: 20000 })
    await page.addStyleTag({ content: ".hero-words, .live-first { visibility: hidden !important; } header { visibility: hidden !important; }" })
    await new Promise((r) => setTimeout(r, 1000))
    await (await page.$(".hero")).screenshot({ path: `${out}/${name}.png` })
    console.log(name, "done")
  }
} finally { await browser.close() }
