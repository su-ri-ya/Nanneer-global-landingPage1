"use client"

import { useEffect, useRef } from "react"

/** The silent opening film. It loads after the page, plays only while it is on screen, and stays a still picture for people who ask for less motion. */
export function Film() {
  const video = useRef<HTMLVideoElement>(null)

  useEffect(() => {
    const v = video.current!
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return
    const seen = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return v.pause()
      if (!v.src) v.src = `/films/hero-${window.matchMedia("(max-width: 37.49rem)").matches ? "tall" : "wide"}.mp4`
      v.play().catch(() => { /* the picture stays */ })
    }, { threshold: 0.3 })
    const begin = () => seen.observe(v)
    if (document.readyState === "complete") begin()
    else window.addEventListener("load", begin, { once: true })
    return () => { seen.disconnect(); window.removeEventListener("load", begin); v.pause() }
  }, [])

  return (
    <div className="film">
      <picture><source media="(max-width: 37.49rem)" srcSet="/films/hero-tall.webp" /><img src="/films/hero-wide.webp" alt="" fetchPriority="high" decoding="async" /></picture>
      <video ref={video} aria-hidden tabIndex={-1} muted loop playsInline preload="auto" disablePictureInPicture />
    </div>
  )
}
