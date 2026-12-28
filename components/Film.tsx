"use client"

import { Pause, Play } from "lucide-react"
import { useEffect, useRef, useState } from "react"

/** The silent opening film. It loads after the page, plays only while it is on screen, and can be paused. */
export function Film() {
  const video = useRef<HTMLVideoElement>(null), held = useRef(false)
  const [playing, setPlaying] = useState(false)

  const load = () => { const v = video.current!; if (!v.src) v.src = `/films/hero-${window.innerWidth < 768 ? "tall" : "wide"}.mp4` }

  useEffect(() => {
    const v = video.current!
    held.current = window.matchMedia("(prefers-reduced-motion: reduce)").matches
    const seen = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting || held.current) return v.pause()
      load(); v.play().catch(() => { /* the picture stays */ })
    }, { threshold: 0.3 })
    const begin = () => seen.observe(v)
    if (document.readyState === "complete") begin()
    else window.addEventListener("load", begin, { once: true })
    return () => { seen.disconnect(); window.removeEventListener("load", begin); v.pause() }
  }, [])

  const toggle = () => {
    const v = video.current!
    held.current = !v.paused
    if (v.paused) { load(); v.play().catch(() => {}) } else v.pause()
  }

  return (
    <div className="film">
      <picture><source media="(max-width: 47.99rem)" srcSet="/films/hero-tall.webp" /><img src="/films/hero-wide.webp" alt="" fetchPriority="high" decoding="async" /></picture>
      <video ref={video} aria-hidden tabIndex={-1} muted loop playsInline preload="auto" disablePictureInPicture onPlay={() => setPlaying(true)} onPause={() => setPlaying(false)} />
      <button type="button" onClick={toggle} aria-label={`${playing ? "Pause" : "Play"} the opening film`} className="film-button">{playing ? <Pause aria-hidden size={18} /> : <Play aria-hidden size={18} />}</button>
    </div>
  )
}
