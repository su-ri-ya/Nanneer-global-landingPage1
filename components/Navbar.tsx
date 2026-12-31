"use client"

import { ChevronDown, Menu, X } from "lucide-react"
import Image from "next/image"
import Link from "next/link"
import { useEffect, useRef, useState } from "react"
import { SERVICES } from "@/lib/services"
import { NAV_ITEMS } from "@/lib/site"

export function Navbar() {
  const [current, setCurrent] = useState("")
  const [services, setServices] = useState(false)
  const toggle = useRef<HTMLButtonElement>(null)
  const menu = useRef<HTMLDialogElement>(null)

  useEffect(() => {
    const seen = new IntersectionObserver((list) => list.forEach((e) => e.isIntersecting && setCurrent(e.target.id)), { rootMargin: "-45% 0px -54%" })
    const watched = [...NAV_ITEMS.map((n) => n.id), "faq"]
    watched.forEach((id) => { const el = document.getElementById(id); if (el) seen.observe(el) })
    return () => seen.disconnect()
  }, [])

  const link = (n: (typeof NAV_ITEMS)[number]) => <a href={n.href} aria-current={current === n.id ? "location" : undefined} className="block border-b-[3px] border-transparent py-2 font-semibold transition-colors hover:border-ink aria-[current]:border-brand">{n.label}</a>
  const logo = <Image src="/images/logo.webp" alt="Nanneer Consultancy" width={513} height={162} priority className="h-9 w-auto mix-blend-multiply sm:h-11" />
  return (
    <header className="fixed inset-x-0 top-0 z-40 bg-paper">
      <div className="shell flex h-16 items-center justify-between gap-4 whitespace-nowrap lg:gap-6">
        <Link href="/" aria-label="Nanneer Consultancy, home">{logo}</Link>
        <nav aria-label="Primary" className="hidden md:block">
          <ul className="flex gap-4 lg:gap-8 xl:gap-10">
            {/* Opens when pointed at; the arrow opens it by touch or keyboard, Escape closes it. */}
            <li
              className="relative flex h-16 items-center"
              onPointerEnter={(e) => e.pointerType === "mouse" && setServices(true)}
              onPointerLeave={(e) => e.pointerType === "mouse" && setServices(false)}
              onBlur={(e) => { if (!e.currentTarget.contains(e.relatedTarget)) setServices(false) }}
              onKeyDown={(e) => { if (e.key === "Escape" && services) { setServices(false); toggle.current?.focus() } }}
              onClick={(e) => (e.target as HTMLElement).closest("a") && setServices(false)}
            >
              {link(NAV_ITEMS[0])}
              <button ref={toggle} type="button" aria-label="Show the three services" aria-expanded={services} aria-controls="services-menu" onClick={(e) => setServices(e.detail && window.matchMedia("(hover: hover)").matches ? true : !services)} className="-mr-2 grid h-11 w-8 place-items-center"><ChevronDown aria-hidden size={18} strokeWidth={2.5} className={`transition-transform ${services ? "rotate-180" : ""}`} /></button>
              <ul id="services-menu" hidden={!services} className="absolute top-full -left-5 w-72 bg-paper pb-2">
                {SERVICES.map((s) => (
                  <li key={s.id}><a href={`#${s.id}`} className="flex min-h-14 items-center gap-4 px-5 transition-colors hover:bg-brand hover:text-white focus-visible:-outline-offset-4"><span className="title w-16 text-xl">{s.short}</span><span className="font-semibold">{s.name}</span></a></li>
                ))}
              </ul>
            </li>
            {NAV_ITEMS.slice(1, 4).map((n) => <li key={n.id} className={`flex h-16 items-center ${n.id === "case-study" ? "max-lg:hidden" : ""}`}>{link(n)}</li>)}
          </ul>
        </nav>
        <a href="#contact" className="btn hidden min-h-11 bg-brand px-4 py-2 text-white hover:bg-ink md:inline-flex lg:px-[1.4rem]">Discuss your plant</a>
        <button type="button" aria-label="Open menu" onClick={() => menu.current?.showModal()} className="-mr-2.5 grid size-11 place-items-center md:hidden"><Menu aria-hidden /></button>
      </div>

      <dialog ref={menu} aria-label="Menu" onClick={(e) => (e.target as HTMLElement).closest("a") && menu.current?.close()} className="h-dvh w-screen bg-clear">
        <div className="shell flex h-16 items-center justify-between">{logo}
          <button type="button" aria-label="Close menu" onClick={() => menu.current?.close()} className="-mr-2.5 grid size-11 place-items-center"><X aria-hidden /></button>
        </div>
        <ul className="shell mt-6 grid gap-1 pb-6">
          {NAV_ITEMS.map((n) => (
            <li key={n.id}>
              <a href={n.href} className="title block py-2 text-[clamp(1.6rem,8.6vw,2.1rem)]">{n.label}</a>
              {n.id === "services" && (
                <ul className="mb-3 border-l-[3px] border-brand pl-4">
                  {SERVICES.map((s) => <li key={s.id}><a href={`#${s.id}`} className="flex min-h-12 items-center gap-3"><span className="title w-16 text-xl">{s.short}</span><span className="font-semibold">{s.name}</span></a></li>)}
                </ul>
              )}
            </li>
          ))}
        </ul>
      </dialog>
    </header>
  )
}
