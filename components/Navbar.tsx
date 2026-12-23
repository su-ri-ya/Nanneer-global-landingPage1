"use client"

import React, { useState, useEffect, useRef } from "react"
import Link from "next/link"
import Image from "next/image"
import { ArrowRight, Menu, X } from "lucide-react"

import { NAV_ITEMS } from "@/lib/site"
import { useDialogFocus } from "@/lib/useDialogFocus"

export function Navbar() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const [scrolled, setScrolled] = useState(false)
  const [activeSection, setActiveSection] = useState<string>("why-nanneer")
  const drawerRef = useRef<HTMLElement>(null)
  useDialogFocus(mobileMenuOpen, drawerRef)

  const updateActiveSection = () => {
    const sectionIds = NAV_ITEMS.map((item) => item.id)
    const mainEl = document.querySelector("main")
    const isDesktopMainScroller = Boolean(
      mainEl && window.innerWidth >= 1024 && mainEl.scrollHeight > mainEl.clientHeight
    )

    const scrollY = isDesktopMainScroller && mainEl ? mainEl.scrollTop : window.scrollY
    setScrolled(scrollY > 20)

    let isBottom = false
    if (isDesktopMainScroller && mainEl) {
      isBottom = mainEl.scrollTop + mainEl.clientHeight >= mainEl.scrollHeight - 60
    } else {
      const docHeight = document.documentElement.scrollHeight
      isBottom = window.innerHeight + window.scrollY >= docHeight - 80
    }

    if (isBottom) {
      setActiveSection("contact")
      return
    }

    const navOffset = 96
    const viewportHeight = window.innerHeight
    let bestSection = sectionIds[0]
    let maxVisibleHeight = -1

    for (const id of sectionIds) {
      const el = document.getElementById(id)
      if (el) {
        const rect = el.getBoundingClientRect()
        const visibleTop = Math.max(rect.top, navOffset)
        const visibleBottom = Math.min(rect.bottom, viewportHeight)
        const visibleHeight = Math.max(0, visibleBottom - visibleTop)

        if (visibleHeight > maxVisibleHeight) {
          maxVisibleHeight = visibleHeight
          bestSection = id
        }
      }
    }

    if (maxVisibleHeight > 0) {
      setActiveSection(bestSection)
    }
  }

  useEffect(() => {
    let ticking = false
    const onScroll = () => {
      if (!ticking) {
        window.requestAnimationFrame(() => {
          updateActiveSection()
          ticking = false
        })
        ticking = true
      }
    }

    window.addEventListener("scroll", onScroll, { passive: true })
    updateActiveSection()

    return () => window.removeEventListener("scroll", onScroll)
  }, [])

  useEffect(() => {
    if (!mobileMenuOpen) return
    const desktop = window.matchMedia("(min-width: 768px)")
    const close = () => setMobileMenuOpen(false)
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") close()
    }
    window.addEventListener("keydown", onKeyDown)
    desktop.addEventListener("change", close)
    return () => {
      window.removeEventListener("keydown", onKeyDown)
      desktop.removeEventListener("change", close)
    }
  }, [mobileMenuOpen])

  useEffect(() => {
    if (mobileMenuOpen) {
      document.body.style.overflow = "hidden"
      updateActiveSection()
    } else {
      document.body.style.overflow = ""
    }
    return () => {
      document.body.style.overflow = ""
    }
  }, [mobileMenuOpen])

  const handleNavClick = (e: React.MouseEvent<HTMLAnchorElement>, targetId: string) => {
    e.preventDefault()
    setActiveSection(targetId)
    setMobileMenuOpen(false)

    setTimeout(() => {
      const targetElement = document.getElementById(targetId)
      if (targetElement) {
        targetElement.scrollIntoView()
        window.history.pushState(null, "", `#${targetId}`)
      }
    }, 20)
  }

  return (
    <>
      <header className="fixed inset-x-0 top-0 z-50 pt-3 sm:pt-5">
        <div className="mx-auto w-[calc(100%-1.25rem)] sm:w-[calc(100%-2rem)] max-w-[1280px]">
          <div
            className={`relative flex items-center justify-between gap-3 rounded-full border px-2.5 py-2 backdrop-blur-xl transition-all duration-500 sm:px-3 ${
              scrolled
                ? "border-navy-900/10 bg-white/95 shadow-[0_20px_60px_-24px_rgba(11,37,69,0.35)]"
                : "border-white/80 bg-white/90 shadow-soft"
            }`}
          >
            {/* Brand */}
            <Link
              href="/"
              className="flex shrink-0 items-center transition-transform duration-300 hover:scale-[1.03]"
              aria-label="Nanneer Consultancy home"
            >
              <span className="relative h-7 w-24 sm:h-9 sm:w-32 md:h-10 md:w-40">
                <Image
                  src="/logo.png"
                  alt="Nanneer Consultancy Logo"
                  fill
                  priority
                  sizes="(max-width: 640px) 96px, (max-width: 768px) 128px, 160px"
                  className="object-contain object-left"
                />
              </span>
            </Link>

            {/* Centre navigation */}
            <nav
              aria-label="Primary"
              className="hidden items-center gap-1 md:flex"
            >
              {NAV_ITEMS.map((item) => {
                const isActive = activeSection === item.id
                return (
                  <a
                    key={item.id}
                    href={item.href}
                    onClick={(e) => handleNavClick(e, item.id)}
                    aria-current={isActive ? "location" : undefined}
                    className={`relative rounded-full px-4 py-2 text-[13px] font-semibold transition-all duration-300 lg:text-sm ${
                      isActive
                        ? "bg-ice-100 text-sky-700"
                        : "text-navy-800/70 hover:bg-ice-50 hover:text-navy-900"
                    }`}
                  >
                    {item.label}
                  </a>
                )
              })}
            </nav>

            {/* CTA + mobile trigger */}
            <div className="flex shrink-0 items-center gap-2">
              <a
                href="#contact"
                onClick={(e) => handleNavClick(e, "contact")}
                className="group hidden items-center gap-2 rounded-full bg-sky-700 px-4 py-2.5 text-xs font-bold text-white shadow-[0_12px_30px_-12px_rgba(14,165,233,0.9)] transition-all duration-300 hover:-translate-y-0.5 hover:bg-sky-600 sm:inline-flex lg:px-5"
              >
                <span>Discuss Your STP</span>
                <ArrowRight className="h-3.5 w-3.5 transition-transform duration-300 group-hover:translate-x-1" />
              </a>

              <button
                type="button"
                onClick={() => setMobileMenuOpen(true)}
                className="flex h-11 w-11 items-center justify-center rounded-full text-navy-900 transition hover:bg-ice-100 md:hidden"
                aria-label="Open navigation menu"
                aria-expanded={mobileMenuOpen}
                aria-controls="mobile-navigation"
              >
                <Menu className="h-5 w-5" />
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* Mobile drawer backdrop */}
      <div
        className={`fixed inset-0 z-[60] bg-navy-950/30 backdrop-blur-sm transition-opacity duration-300 md:hidden ${
          mobileMenuOpen ? "opacity-100 pointer-events-auto" : "opacity-0 pointer-events-none"
        }`}
        onClick={() => setMobileMenuOpen(false)}
        aria-hidden="true"
      />

      {/* Mobile drawer */}
      <aside
        id="mobile-navigation"
        ref={drawerRef}
        role="dialog"
        aria-modal="true"
        tabIndex={-1}
        className={`fixed inset-y-0 right-0 z-[61] flex h-dvh w-[300px] max-w-[86vw] flex-col justify-between bg-white text-navy-900 shadow-float outline-none transition-[transform,visibility] duration-300 ease-out md:hidden ${
          mobileMenuOpen ? "visible translate-x-0" : "invisible translate-x-full"
        }`}
        aria-label="Mobile navigation"
      >
        <div className="flex items-center justify-between border-b border-navy-900/10 p-5">
          <div className="flex items-center">
            <div className="relative h-8 w-28">
              <Image src="/logo.png" alt="Nanneer Consultancy Logo" fill className="object-contain object-left" />
            </div>
          </div>
          <button
            type="button"
            onClick={() => setMobileMenuOpen(false)}
            className="flex h-11 w-11 items-center justify-center rounded-full text-navy-900/60 transition hover:bg-ice-100 hover:text-navy-900"
            aria-label="Close navigation menu"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <nav className="flex-1 space-y-2 overflow-y-auto px-4 py-6" aria-label="Mobile">
          <p className="mono-label px-3 pb-2 text-[11px] text-slate-600">On this page</p>
          {NAV_ITEMS.map((item) => {
            const isActive = activeSection === item.id
            return (
              <a
                key={item.id}
                href={item.href}
                onClick={(e) => handleNavClick(e, item.id)}
                aria-current={isActive ? "location" : undefined}
                className={`flex items-center justify-between rounded-2xl border px-4 py-3.5 text-sm transition-all duration-200 ${
                  isActive
                    ? "border-sky-500/25 bg-ice-100 font-bold text-sky-700"
                    : "border-navy-900/10 text-navy-800/70 hover:border-sky-300 hover:bg-ice-50"
                }`}
              >
                <span>{item.label}</span>
                <ArrowRight className={`h-4 w-4 transition ${isActive ? "text-sky-700 opacity-100" : "opacity-0"}`} />
              </a>
            )
          })}
        </nav>

        <div className="space-y-3 border-t border-navy-900/10 bg-ice-50/60 p-5">
          <a
            href="#contact"
            onClick={(e) => handleNavClick(e, "contact")}
            className="flex items-center justify-center gap-2 rounded-full bg-sky-700 px-5 py-3.5 text-sm font-bold text-white transition hover:bg-sky-600 active:scale-[0.99]"
          >
            <span>Discuss Your STP</span>
            <ArrowRight className="h-4 w-4" />
          </a>
          <p className="mono-label text-center text-[11px] text-slate-600">
            24×7 STP Operations • Chennai
          </p>
        </div>
      </aside>
    </>
  )
}
