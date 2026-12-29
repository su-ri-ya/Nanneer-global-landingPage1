"use client"

import { ArrowLeft, ArrowRight, X, ZoomIn, ZoomOut } from "lucide-react"
import Image from "next/image"
import { useRef, useState } from "react"
import { PAGES } from "@/lib/report"
import { ReportButton } from "./ReportDialog"

export function Performance() {
  const viewer = useRef<HTMLDialogElement>(null)
  const [page, setPage] = useState(0)
  const [large, setLarge] = useState(false)
  const turn = (by: number) => { setPage((n) => (n + by + PAGES.length) % PAGES.length); setLarge(false) }
  const p = PAGES[page]

  return (
    <section id="performance" aria-labelledby="performance-title" className="one-screen bg-paper">
      <div className="shell flex flex-1 flex-col gap-5 lg:grid lg:grid-cols-[5fr_6fr] lg:gap-16">
        <div className="flex flex-col lg:justify-center">
          <h2 id="performance-title" className="title text-[clamp(1.6rem,min(3.3vw,6.6svh),3.8rem)]">Performance you can measure. Documented every month.</h2>
          <dl className="mt-[clamp(1rem,4svh,2.75rem)] grid grid-cols-3 gap-x-3 border-t-2 border-ink">
            {[["≥99%", "Sewage treatment target"], ["≥99.4%", "Plant availability target"], ["100%", "Manpower coverage target"]].map(([n, what]) => (
              <div key={what} className="flex flex-col-reverse justify-end pt-[clamp(0.6rem,2svh,1.25rem)]">
                <dt className="mt-1 leading-snug font-medium max-md:text-sm">{what}</dt><dd className="title text-[clamp(1.3rem,min(2.1vw,5svh),2.3rem)] tabular-nums">{n}</dd>
              </div>
            ))}
          </dl>
          <ReportButton className="mt-[clamp(1rem,4svh,2.75rem)] self-start bg-brand text-white hover:bg-ink max-md:w-full">Request a sample report</ReportButton>
        </div>
        <ul className="grid flex-1 grid-cols-2 grid-rows-2 gap-3 lg:gap-5">
          {PAGES.map((q, i) => (
            <li key={q.title}>
              <button type="button" onClick={() => { setPage(i); setLarge(false); viewer.current?.showModal() }} className="group flex h-full min-h-28 w-full flex-col bg-white text-left md:min-h-44">
                <span className="relative block w-full flex-1 overflow-hidden"><Image src={q.image.replace(".webp", "-small.webp")} alt="" fill sizes="(min-width: 1024px) 27vw, 46vw" className="object-cover object-top transition-transform duration-500 ease-swell group-hover:scale-105" /></span>
                <span className="flex w-full items-center justify-between gap-2 bg-ink px-3 py-2 text-sm leading-tight font-semibold text-white transition-colors group-hover:bg-brand md:text-base">{q.title}<ZoomIn aria-hidden size={18} className="shrink-0" /></span>
              </button>
            </li>
          ))}
        </ul>
      </div>

      <dialog ref={viewer} aria-label="Sample report pages" onKeyDown={(e) => { if (e.key === "ArrowRight") turn(1); if (e.key === "ArrowLeft") turn(-1) }} className="h-dvh w-screen bg-paper text-ink">
        <div className="grid h-full grid-rows-[auto_1fr] lg:grid-cols-[1fr_24rem] lg:grid-rows-1">
          <div tabIndex={0} role="group" aria-label={`Page: ${p.title}`} className="min-h-0 overflow-auto bg-line max-lg:order-last">
            <Image src={p.image} alt={`Report page: ${p.title}. ${p.finding}`} width={1654} height={2339} sizes="(min-width: 1024px) 80vw, 100vw" className={large ? "mx-auto h-auto w-[1654px] max-w-none" : "h-full w-full object-contain p-2 lg:p-4"} />
          </div>
          <div className="flex flex-col gap-3 p-5 lg:gap-6 lg:p-8">
            <div className="flex items-center gap-2">
              <button type="button" aria-label="Previous page" onClick={() => turn(-1)} className="grid size-12 place-items-center border-2 border-ink hover:bg-ink hover:text-white"><ArrowLeft aria-hidden /></button>
              <button type="button" aria-label="Next page" onClick={() => turn(1)} className="grid size-12 place-items-center border-2 border-ink hover:bg-ink hover:text-white"><ArrowRight aria-hidden /></button>
              <button type="button" aria-pressed={large} aria-label="Full size" onClick={() => setLarge((v) => !v)} className="grid size-12 place-items-center border-2 border-ink hover:bg-ink hover:text-white">{large ? <ZoomOut aria-hidden /> : <ZoomIn aria-hidden />}</button>
              <button type="button" aria-label="Close" onClick={() => viewer.current?.close()} className="ml-auto grid size-12 place-items-center bg-ink text-white hover:bg-brand"><X aria-hidden /></button>
            </div>
            <div aria-live="polite"><h3 className="title text-xl lg:text-3xl">{p.title}</h3><p className="mt-2 text-muted max-lg:text-base max-lg:leading-snug">{p.finding}</p></div>
          </div>
        </div>
      </dialog>
    </section>
  )
}
