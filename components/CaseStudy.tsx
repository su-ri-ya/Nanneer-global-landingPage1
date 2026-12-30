"use client"

import { Check } from "lucide-react"
import Image from "next/image"
import { useEffect, useState } from "react"
import { CASE_EVENT, CASES } from "@/lib/cases"
import { Discuss } from "./Discuss"

/** The photo melts into the navy, the headline stands beside it and the story runs along the bottom. Pick a plant and both change. */
export function CaseStudy() {
  const [open, setOpen] = useState(0)

  useEffect(() => {
    const pick = (e: Event) => setOpen((now) => { const i = CASES.findIndex((c) => c.plant === (e as CustomEvent<string>).detail); return i < 0 ? now : i })
    window.addEventListener(CASE_EVENT, pick)
    return () => window.removeEventListener(CASE_EVENT, pick)
  }, [])

  const onKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    const to = { ArrowRight: open + 1, ArrowLeft: open - 1, Home: 0, End: CASES.length - 1 }[e.key]
    if (to === undefined) return
    e.preventDefault()
    const next = (to + CASES.length) % CASES.length
    setOpen(next)
    ;(e.currentTarget.children[next] as HTMLElement).focus()
  }

  return (
    <section id="case-study" aria-label="Case studies" className="on-dark relative flex min-h-[calc(100svh-4rem)] flex-col overflow-hidden bg-night text-white">
      <div className="relative aspect-[5/4] mask-b-from-55% sm:aspect-[2/1] lg:absolute lg:top-0 lg:right-0 lg:bottom-[30%] lg:aspect-auto lg:w-[66%] lg:mask-b-from-45% lg:mask-l-from-55%">
        {CASES.map((c, i) => <Image key={c.plant} src={c.photo} alt="" fill sizes="(min-width: 64rem) 66vw, 100vw" style={{ objectPosition: c.focus }} className={`object-cover transition-opacity duration-700 motion-reduce:transition-none ${i === open ? "" : "opacity-0"}`} />)}
      </div>
      <div className="shell relative flex flex-1 flex-col pb-[clamp(1.5rem,5svh,3.5rem)] max-lg:-mt-10 lg:pt-[clamp(1.5rem,6svh,4.5rem)]">
        <div role="tablist" aria-label="Case studies" onKeyDown={onKeyDown} className="flex gap-6 sm:gap-8">
          {CASES.map((c, i) => <button key={c.plant} type="button" role="tab" id={`case-${c.plant}`} aria-selected={i === open} aria-controls={`case-${c.plant}-panel`} tabIndex={i === open ? 0 : -1} onClick={() => setOpen(i)} className="min-h-11 border-b-4 border-transparent font-semibold whitespace-nowrap transition-colors hover:border-white/50 aria-selected:border-clear lg:text-lg">{c.name}</button>)}
        </div>
        {/* The stories share one space, so nothing jumps when you switch. */}
        <div className="mt-4 grid flex-1 lg:mt-[clamp(1rem,4svh,2.5rem)]">
          {CASES.map((c, i) => (
            <div key={c.plant} role="tabpanel" id={`case-${c.plant}-panel`} aria-labelledby={`case-${c.plant}`} className={`col-start-1 row-start-1 flex flex-col justify-between gap-6 ${i === open ? "" : "invisible"}`}>
              <h2 className="title text-[clamp(1.5rem,min(3.5vw,7svh),4.2rem)] lg:max-w-[46%]">{c.title.split(/(?<=\.) /).map((s) => <span key={s} className="block">{s}{" "}</span>)}</h2>
              <div>
                <dl className="grid gap-x-[clamp(1.5rem,3vw,3.5rem)] gap-y-4 lg:grid-cols-3">
                  {c.rows.map(([name, text], r) => <div key={name} className={`border-t-2 pt-3 ${r === 2 ? "border-clear" : "border-white/30"}`}><dt className={`text-lg font-bold ${r === 2 ? "text-clear" : ""}`}>{name}</dt><dd className="mt-1 leading-snug">{text}</dd></div>)}
                </dl>
                <div className="mt-[clamp(1rem,3svh,2rem)] flex items-center justify-between gap-x-8 gap-y-4 max-sm:flex-col max-sm:items-stretch"><p className="flex gap-2.5 leading-snug font-bold lg:text-lg"><Check aria-hidden size={24} strokeWidth={3} className="shrink-0 text-clear" />{c.close}</p><Discuss plant={c.plant} className="shrink-0 bg-brand text-white hover:bg-white hover:text-ink" /></div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
