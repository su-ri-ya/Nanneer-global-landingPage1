"use client"

import { Check, Plus } from "lucide-react"
import { useEffect, useRef, useState } from "react"
import { SERVICES } from "@/lib/services"
import { Discuss } from "./Discuss"
import { ServiceDetails } from "./ServiceDetails"

/** Three photo panels. Pointing at one opens it (a tap on touch screens, Tab on a keyboard). The open one is wide; each of its four problems has its own photo, what goes wrong and what we do about it. The rest is in the details. */
export function Services() {
  const [open, setOpen] = useState(0)
  const [word, setWord] = useState([0, 0, 0])
  const [seen, setSeen] = useState(false) // the photos behind the first one wait until the section comes into view
  const pause = useRef<number>()
  const section = useRef<HTMLElement>(null)
  const picked = useRef<{ x: number; y: number } | null>(null)
  const details = useRef<HTMLDialogElement>(null)

  // The short pause keeps a panel shut when the pointer only passes over it.
  const point = (i: number) => (e: React.PointerEvent) => {
    // After a pick in the menu the pointer rests over some panel; it only counts again once it really moves.
    if (picked.current && Math.hypot(e.clientX - picked.current.x, e.clientY - picked.current.y) < 48) return
    picked.current = null
    if (e.pointerType !== "mouse" || i === open || pause.current) return
    pause.current = window.setTimeout(() => { pause.current = undefined; setOpen(i) }, 70)
  }
  const leave = () => { window.clearTimeout(pause.current); pause.current = undefined }

  useEffect(() => {
    const near = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setSeen(true); near.disconnect() } }, { rootMargin: "0px 0px -80px" })
    near.observe(section.current!)
    return () => near.disconnect()
  }, [])

  useEffect(() => {
    // Links to #stp, #etp and #wtp open that panel and show the whole section, not just the panel's name.
    const go = (hash: string) => {
      const i = SERVICES.findIndex((s) => `#${s.id}` === hash)
      if (i < 0) return false
      window.clearTimeout(pause.current); pause.current = undefined
      setOpen(i)
      requestAnimationFrame(() => { document.getElementById(SERVICES[i].id)?.focus({ preventScroll: true }); section.current?.scrollIntoView() })
      return true
    }
    const fromHash = () => { go(window.location.hash) }
    const onClick = (e: MouseEvent) => {
      const hash = (e.target as Element).closest?.("a")?.getAttribute("href")
      if (!hash || e.button || e.ctrlKey || e.metaKey || e.shiftKey || e.altKey || !go(hash)) return
      e.preventDefault()
      picked.current = e.detail ? { x: e.clientX, y: e.clientY } : null
      if (window.location.hash !== hash) window.history.pushState(null, "", hash)
    }
    fromHash()
    window.addEventListener("hashchange", fromHash)
    document.addEventListener("click", onClick)
    return () => { window.removeEventListener("hashchange", fromHash); document.removeEventListener("click", onClick) }
  }, [])

  const show = (i: number, k: number) => setWord((w) => w.map((v, n) => (n === i ? k : v)))

  return (
    <section ref={section} id="services" aria-labelledby="services-title" className="plants on-dark">
      <h2 id="services-title" className="sr-only">STP, ETP and WTP operation and maintenance</h2>
      {SERVICES.map((s, i) => (
        <article key={s.id} onPointerEnter={point(i)} onPointerMove={point(i)} onPointerLeave={leave} className="plant" data-open={open === i || undefined}>
          {s.problems.map((p, k) => ((seen && open === i) || k === word[i]) && (
            // eslint-disable-next-line @next/next/no-img-element
            <picture key={p.problem}><source media="(max-width: 47.99rem)" srcSet={`/images/services/${s.id}-${p.photo}-phone.webp`} /><img loading="lazy" src={`/images/services/${s.id}-${p.photo}.webp`} style={p.focus ? { objectPosition: p.focus } : undefined} alt="" decoding="async" data-on={k === word[i] || undefined} /></picture>
          ))}
          <h3><button id={s.id} type="button" aria-expanded={open === i} aria-controls={`${s.id}-panel`} onClick={() => setOpen(i)} onFocus={(e) => { if (e.currentTarget.matches(":focus-visible")) setOpen(i) }} className="plant-name"><span className="title">{s.short}</span>{" "}<span className="plant-kind">{s.name}</span><Plus aria-hidden size={30} className="plant-plus" /></button></h3>
          <div id={`${s.id}-panel`} hidden={open !== i} className="plant-body">
            <div className="plant-more">
              <p className="plant-say"><strong>{s.problems[word[i]].why}</strong><span><Check aria-hidden size={22} strokeWidth={3} />{s.problems[word[i]].answer}</span></p>
              <div className="plant-acts">
                <button type="button" aria-haspopup="dialog" aria-label={`Full details, ${s.name}`} onClick={() => details.current?.showModal()} className="btn bg-white text-ink hover:bg-clear">Full details</button>
                <Discuss plant={s.short} className="bg-brand text-white hover:bg-white hover:text-ink" />
              </div>
            </div>
            <ul>
              {s.problems.map((p, k) => (
                <li key={p.problem}><button type="button" aria-pressed={k === word[i]} onClick={() => show(i, k)} onFocus={() => show(i, k)} onPointerEnter={(e) => { if (e.pointerType === "mouse") show(i, k) }} className="word"><strong>{p.problem}</strong><span><Check aria-hidden size={20} strokeWidth={3} />{p.answer}</span></button></li>
              ))}
            </ul>
          </div>
        </article>
      ))}
      <ServiceDetails ref={details} service={SERVICES[open]} />
    </section>
  )
}
