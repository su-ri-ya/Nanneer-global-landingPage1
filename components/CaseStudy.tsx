"use client"

import { Check } from "lucide-react"
import Image from "next/image"
import { useEffect, useState } from "react"
import { CASE_EVENT, CASES } from "@/lib/cases"
import { Discuss } from "./Discuss"

/** One screen for all the stories: pick a plant and the photo and text change. */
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
    <section id="case-study" aria-label="Case studies" className="flex min-h-[calc(100svh-4rem)] flex-col on-dark bg-night text-white lg:grid lg:grid-cols-[5fr_7fr]">
      <div className="relative min-h-16 flex-1 overflow-hidden">
        {CASES.map((c, i) => <Image key={c.plant} src={c.photo} alt="" fill style={{ objectPosition: c.focus }} sizes="(min-width: 64rem) 42vw, 100vw" className={`object-cover transition-opacity duration-500 motion-reduce:transition-none ${i === open ? "" : "opacity-0"}`} />)}
      </div>
      <div className="flex flex-col justify-center px-5 py-4 sm:px-10 sm:py-[clamp(0.75rem,4svh,3.75rem)] lg:pr-[max(4.2vw,calc((100vw-98rem)/2+4.5rem))] lg:pl-[clamp(2.5rem,4.5vw,5rem)]">
        <div role="tablist" aria-label="Case studies" onKeyDown={onKeyDown} className="flex gap-6 sm:gap-8">
          {CASES.map((c, i) => (
            <button key={c.plant} type="button" role="tab" id={`case-${c.plant}`} aria-selected={i === open} aria-controls={`case-${c.plant}-panel`} tabIndex={i === open ? 0 : -1} onClick={() => setOpen(i)} className="min-h-11 border-b-4 border-transparent font-semibold whitespace-nowrap transition-colors hover:border-white/50 aria-selected:border-clear lg:text-lg">{c.name}</button>
          ))}
        </div>
        {/* The stories share one space, so nothing jumps when you switch. */}
        <div className="mt-3 grid sm:mt-[clamp(0.75rem,3svh,1.75rem)]">
          {CASES.map((c, i) => (
            <div key={c.plant} role="tabpanel" id={`case-${c.plant}-panel`} aria-labelledby={`case-${c.plant}`} className={`col-start-1 row-start-1 flex flex-col ${i === open ? "" : "invisible"}`}>
              <h2 className="title text-[clamp(1.3rem,min(3vw,5.6svh),3.4rem)]">{c.title}</h2>
              <dl className="mt-3 border-b border-white/30 sm:mt-[clamp(0.75rem,3.2svh,2.25rem)]">
                {c.rows.map(([name, text]) => (
                  <div key={name} className="gap-x-6 border-t border-white/30 py-2 leading-snug sm:grid sm:grid-cols-[8rem_1fr] sm:py-[clamp(0.45rem,1.8svh,1.25rem)] xl:grid-cols-[10rem_1fr] xl:text-[clamp(1rem,2.5svh,1.125rem)]">
                    <dt className="font-bold max-sm:mr-1.5 max-sm:inline max-sm:after:content-[':']">{name}</dt><dd className="max-sm:inline">{text}</dd>
                  </div>
                ))}
              </dl>
              <div className="mt-4 flex items-center justify-between gap-x-8 gap-y-3 max-lg:flex-wrap sm:mt-[clamp(0.75rem,2.8svh,2rem)]">
                <p className="flex gap-2.5 leading-snug font-bold max-sm:hidden xl:text-lg 2xl:text-xl"><Check aria-hidden size={24} strokeWidth={3} className="shrink-0 text-clear" />{c.close}</p>
                <Discuss plant={c.plant} className="shrink-0 bg-brand text-white hover:bg-white hover:text-ink max-sm:w-full" />
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
