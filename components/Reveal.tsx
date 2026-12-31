"use client"

import { useEffect } from "react"

const TEXT = "#services .plant-name, #our-approach h2, #performance h2, #performance dl > div, #performance dl + button, #case-study [role=tablist], #case-study [role=tabpanel]:not(.invisible) :is(h2, dl > div, dl + div), #faq h2, #faq details, #contact h2, #contact address, #contact form"
const PHOTOS = "#our-approach li, #performance ul > li, #contact .contact-view"
const EASE = "cubic-bezier(0.22, 1, 0.36, 1)"

/** As you scroll, headings rise into view, photos open upwards and the rest fades in, once each. Without scripts everything simply shows, and nothing moves for people who ask for less motion. */
export function Reveal() {
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return
    const main = document.getElementById("main")!, photos = new Set(main.querySelectorAll<HTMLElement>(PHOTOS)), waiting = new Set<HTMLElement>()
    const show = (el: HTMLElement, delay = 0, move = true) => {
      if (!waiting.delete(el)) return
      seen.unobserve(el)
      el.style.opacity = ""
      if (!move) return
      const photo = photos.has(el), heading = el.matches("h2")
      const from: Keyframe = photo ? { clipPath: "inset(100% 0 0 0)" } : heading ? { clipPath: "inset(-10% -5% 110% -5%)", translate: "0 0.7em" } : { opacity: 0, translate: "0 28px" }
      const to: Keyframe = photo ? { clipPath: "inset(0 0 0 0)" } : heading ? { clipPath: "inset(-10% -5% -20% -5%)", translate: "0 0" } : { opacity: 1, translate: "0 0" }
      el.animate([from, to], { duration: photo || heading ? 800 : 600, delay, easing: EASE, fill: "backwards" })
      if (photo) el.querySelectorAll("img").forEach((i) => i.animate([{ scale: "1.18" }, { scale: "1" }], { duration: 1100, delay, easing: EASE, fill: "backwards" }))
    }
    const seen = new IntersectionObserver((list) => {
      let text = 0, photo = 0
      list.forEach((e) => {
        const el = e.target as HTMLElement
        if (e.isIntersecting) show(el, photos.has(el) ? photo++ * 80 : Math.min(text++, 5) * 45)
      })
      // Whatever a jump down the page skipped is simply there when you scroll back up
      waiting.forEach((el) => { if (el.getBoundingClientRect().bottom < 0) show(el, 0, false) })
    }, { rootMargin: "0px 0px -8%" })
    main.querySelectorAll<HTMLElement>(`${TEXT}, ${PHOTOS}`).forEach((el) => {
      if (el.getBoundingClientRect().top <= window.innerHeight * 0.92) return
      waiting.add(el)
      el.style.opacity = "0"
      seen.observe(el)
    })
    // Moving through the page with the keyboard never lands on something unseen, and printing shows everything
    const focus = (e: FocusEvent) => waiting.forEach((el) => { if (el.contains(e.target as Node)) show(el, 0, false) })
    const all = () => waiting.forEach((el) => show(el, 0, false))
    document.addEventListener("focusin", focus)
    window.addEventListener("beforeprint", all)
    return () => {
      document.removeEventListener("focusin", focus)
      window.removeEventListener("beforeprint", all)
      seen.disconnect()
      waiting.forEach((el) => { el.style.opacity = "" })
    }
  }, [])
  return null
}
