"use client"

import React, { useEffect, useRef, useState } from "react"
import Image from "next/image"
import { motion, AnimatePresence } from "framer-motion"
import { useDialogFocus } from "@/lib/useDialogFocus"
import {
  FileText,
  ZoomIn,
  ZoomOut,
  X,
  ChevronLeft,
  ChevronRight,
  ArrowRight,
} from "lucide-react"

export interface LightboxSheet {
  id: string
  pageBadge: string
  title: string
  subtitle: string
  docCategory: string
  image: string
  finding: string
}

interface LightboxProps {
  sheets: LightboxSheet[]
  activeIndex: number | null
  onIndexChange: React.Dispatch<React.SetStateAction<number | null>>
  onRequestReport?: () => void
}

/**
 * Fit-to-screen document viewer with click-to-zoom, drag-to-pan,
 * wheel paging and keyboard navigation. All interaction state lives here.
 */
export function Lightbox({
  sheets,
  activeIndex,
  onIndexChange,
  onRequestReport,
}: LightboxProps) {
  const [zoomScale, setZoomScale] = useState<number>(1)
  const [panOffset, setPanOffset] = useState<{ x: number; y: number }>({ x: 0, y: 0 })
  const modalRef = useRef<HTMLDivElement>(null)
  const isDraggingRef = useRef(false)
  const hasDraggedRef = useRef(false)
  const dragStartRef = useRef<{ x: number; y: number }>({ x: 0, y: 0 })
  const isWheelThrottled = useRef(false)

  const isOpen = activeIndex !== null
  useDialogFocus(isOpen, modalRef)
  const activeSheet = isOpen ? sheets[activeIndex] : null

  useEffect(() => {
    setZoomScale(1)
    setPanOffset({ x: 0, y: 0 })
  }, [activeIndex])

  // Lock body scroll while the lightbox is active
  useEffect(() => {
    if (!isOpen) return
    const originalOverflow = document.body.style.overflow
    document.body.style.overflow = "hidden"
    return () => {
      document.body.style.overflow = originalOverflow
    }
  }, [isOpen])

  // Isolate wheel events: Ctrl/Meta + wheel = zoom, scaled wheel = pan, plain wheel = page
  useEffect(() => {
    const el = modalRef.current
    if (!el || !isOpen) return

    const onWheelNative = (e: WheelEvent) => {
      e.preventDefault()
      e.stopPropagation()

      if (e.ctrlKey || e.metaKey) {
        if (e.deltaY < 0) {
          setZoomScale((prev) => Math.min(2.5, +(prev + 0.25).toFixed(2)))
        } else {
          setZoomScale((prev) => {
            const next = Math.max(1, +(prev - 0.25).toFixed(2))
            if (next <= 1) setPanOffset({ x: 0, y: 0 })
            return next
          })
        }
        return
      }

      if (zoomScale > 1) {
        setPanOffset((prev) => ({
          x: prev.x,
          y: Math.max(
            -550 * (zoomScale - 1),
            Math.min(550 * (zoomScale - 1), prev.y - e.deltaY * 0.9)
          ),
        }))
        return
      }

      if (isWheelThrottled.current) return
      if (Math.abs(e.deltaY) < 18) return

      isWheelThrottled.current = true
      setTimeout(() => {
        isWheelThrottled.current = false
      }, 320)

      if (e.deltaY > 0) {
        onIndexChange((prev) => (prev !== null && prev < sheets.length - 1 ? prev + 1 : 0))
      } else {
        onIndexChange((prev) => (prev !== null && prev > 0 ? prev - 1 : sheets.length - 1))
      }
    }

    el.addEventListener("wheel", onWheelNative, { passive: false })
    return () => el.removeEventListener("wheel", onWheelNative)
  }, [isOpen, zoomScale, sheets.length, onIndexChange])

  const handleMouseDown = (e: React.PointerEvent) => {
    isDraggingRef.current = true
    hasDraggedRef.current = false
    dragStartRef.current = { x: e.clientX - panOffset.x, y: e.clientY - panOffset.y }
  }

  const handleMouseMove = (e: React.PointerEvent) => {
    if (!isDraggingRef.current) return
    const dx = e.clientX - dragStartRef.current.x - panOffset.x
    const dy = e.clientY - dragStartRef.current.y - panOffset.y
    if (Math.abs(dx) > 4 || Math.abs(dy) > 4) hasDraggedRef.current = true
    if (zoomScale <= 1) return

    const maxPanX = 350 * (zoomScale - 1)
    const maxPanY = 550 * (zoomScale - 1)
    setPanOffset({
      x: Math.max(-maxPanX, Math.min(maxPanX, e.clientX - dragStartRef.current.x)),
      y: Math.max(-maxPanY, Math.min(maxPanY, e.clientY - dragStartRef.current.y)),
    })
  }

  const handleMouseUp = () => {
    isDraggingRef.current = false
  }

  const toggleZoom = (e?: React.MouseEvent) => {
    if (e) e.stopPropagation()
    if (hasDraggedRef.current) return
    if (zoomScale > 1) {
      setZoomScale(1)
      setPanOffset({ x: 0, y: 0 })
    } else {
      setZoomScale(1.8)
    }
  }

  // Keyboard navigation
  useEffect(() => {
    if (!isOpen) return

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onIndexChange(null)
      if (e.key === "ArrowRight" || e.key === "PageDown") {
        onIndexChange((prev) => (prev !== null && prev < sheets.length - 1 ? prev + 1 : 0))
      }
      if (e.key === "ArrowLeft" || e.key === "PageUp") {
        onIndexChange((prev) => (prev !== null && prev > 0 ? prev - 1 : sheets.length - 1))
      }
      if (e.key === "+" || e.key === "=") {
        setZoomScale((prev) => Math.min(2.5, +(prev + 0.3).toFixed(1)))
      }
      if (e.key === "-" || e.key === "_") {
        setZoomScale((prev) => {
          const next = Math.max(1, +(prev - 0.3).toFixed(1))
          if (next <= 1) setPanOffset({ x: 0, y: 0 })
          return next
        })
      }
      if (e.key === "0") {
        setZoomScale(1)
        setPanOffset({ x: 0, y: 0 })
      }
    }

    window.addEventListener("keydown", handleKeyDown)
    return () => window.removeEventListener("keydown", handleKeyDown)
  }, [isOpen, sheets.length, onIndexChange])

  return (
    <AnimatePresence>
      {activeSheet && (
        <div
          className="fixed inset-0 z-[70] flex items-center justify-center overflow-hidden p-2 select-none sm:p-4"
          role="dialog"
          aria-modal="true"
          aria-label={activeSheet.title}
        >
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => onIndexChange(null)}
            className="fixed inset-0 bg-navy-950/35 backdrop-blur-md"
          />

          <motion.div
            ref={modalRef}
            tabIndex={-1}
            initial={{ opacity: 0, scale: 0.96, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 12 }}
            transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
            className="relative z-10 flex h-[92dvh] max-h-[92dvh] w-full max-w-5xl flex-col outline-none overflow-hidden rounded-tile border border-navy-900/10 bg-white shadow-float overscroll-contain"
          >
            {/* Header */}
            <div className="flex shrink-0 flex-col gap-2.5 border-b border-navy-900/10 bg-ice-50 px-4 py-3 text-navy-900 md:flex-row md:items-center md:justify-between">
              <div className="flex items-start gap-3">
                <div className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-xl border border-sky-200/70 bg-white text-sky-700 shadow-soft">
                  <FileText className="h-4 w-4" />
                </div>
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="mono-label rounded border border-sky-200/70 bg-white px-2 py-0.5 text-[11px] font-bold text-sky-700">
                      {activeSheet.docCategory}
                    </span>
                    <h4 className="font-display text-xs font-bold tracking-tight text-navy-900 sm:text-sm">
                      {activeSheet.title}
                    </h4>
                  </div>
                  <p className="mt-1 flex max-w-2xl items-start gap-1.5 text-[11px] font-medium leading-snug text-slate-600 sm:text-[11px]">
                    <span className="mt-1 inline-block h-1.5 w-1.5 shrink-0 rounded-full bg-live-500" />
                    <span>
                      <strong className="font-bold text-navy-900">What this shows: </strong>
                      {activeSheet.finding}
                    </span>
                  </p>
                </div>
              </div>

              <div className="flex shrink-0 items-center gap-2 self-end md:self-auto sm:gap-2.5">
                <div className="flex items-center rounded-xl border border-navy-900/10 bg-white p-0.5 shadow-soft">
                  <button
                    type="button"
                    onClick={() => {
                      const newScale = Math.max(1, +(zoomScale - 0.4).toFixed(1))
                      setZoomScale(newScale)
                      if (newScale <= 1) setPanOffset({ x: 0, y: 0 })
                    }}
                    disabled={zoomScale <= 1}
                    className="rounded p-2 text-slate-600 transition hover:bg-ice-100 hover:text-navy-900 disabled:opacity-40"
                    title="Zoom Out"
                    aria-label="Zoom out"
                  >
                    <ZoomOut className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setZoomScale(1)
                      setPanOffset({ x: 0, y: 0 })
                    }}
                    className="rounded px-1.5 py-0.5 font-mono text-[11px] font-bold text-navy-900 transition hover:bg-ice-100"
                    title="Click to Reset to 100% Fit"
                  >
                    {Math.round(zoomScale * 100)}%
                  </button>
                  <button
                    type="button"
                    onClick={() => setZoomScale((prev) => Math.min(2.5, +(prev + 0.4).toFixed(1)))}
                    disabled={zoomScale >= 2.5}
                    className="rounded p-2 text-slate-600 transition hover:bg-ice-100 hover:text-navy-900 disabled:opacity-40"
                    title="Zoom In"
                    aria-label="Zoom in"
                  >
                    <ZoomIn className="h-3.5 w-3.5" />
                  </button>
                </div>

                <div className="flex items-center rounded-xl border border-navy-900/10 bg-white p-0.5 shadow-soft">
                  <button
                    type="button"
                    onClick={() =>
                      onIndexChange((prev) =>
                        prev !== null && prev > 0 ? prev - 1 : sheets.length - 1
                      )
                    }
                    className="rounded p-2 text-slate-600 transition hover:bg-ice-100 hover:text-navy-900"
                    title="Previous Page (Up / Left Arrow / Scroll Up)"
                    aria-label="Previous page"
                  >
                    <ChevronLeft className="h-4 w-4" />
                  </button>
                  <span className="px-2 font-mono text-[11px] font-bold text-navy-900">
                    {(activeIndex ?? 0) + 1} / {sheets.length}
                  </span>
                  <button
                    type="button"
                    onClick={() =>
                      onIndexChange((prev) =>
                        prev !== null && prev < sheets.length - 1 ? prev + 1 : 0
                      )
                    }
                    className="rounded p-2 text-slate-600 transition hover:bg-ice-100 hover:text-navy-900"
                    title="Next Page (Down / Right Arrow / Scroll Down)"
                    aria-label="Next page"
                  >
                    <ChevronRight className="h-4 w-4" />
                  </button>
                </div>

                <button
                  type="button"
                  onClick={() => onIndexChange(null)}
                  className="rounded-xl p-2 text-slate-600 transition hover:bg-ice-100 hover:text-navy-900"
                  title="Close (Esc)"
                  aria-label="Close document viewer"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>
            </div>

            {/* Canvas */}
            <div
              className={`relative flex min-h-0 flex-1 touch-none items-center justify-center overflow-hidden bg-slate-100/90 p-2 select-none sm:p-3 ${
                zoomScale > 1 ? "cursor-grab active:cursor-grabbing" : "cursor-zoom-in"
              }`}
              onPointerDown={handleMouseDown}
              onPointerMove={handleMouseMove}
              onPointerUp={handleMouseUp}
              onPointerCancel={handleMouseUp}
              onPointerLeave={handleMouseUp}
            >
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation()
                  onIndexChange((prev) =>
                    prev !== null && prev > 0 ? prev - 1 : sheets.length - 1
                  )
                }}
                className="absolute left-3 z-20 flex h-10 w-10 items-center justify-center rounded-full border border-slate-200/90 bg-white/95 text-slate-700 shadow-lg transition-all hover:scale-110 hover:bg-sky-600 hover:text-white sm:left-6"
                title="Previous Page"
                aria-label="Previous page"
              >
                <ChevronLeft className="h-5 w-5" />
              </button>

              <AnimatePresence mode="wait">
                <motion.div
                  key={activeSheet.id}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.2 }}
                  className="relative mx-auto flex h-full max-h-[calc(90vh-105px)] select-none items-center justify-center aspect-[1654/2339]"
                >
                  <div
                    onClick={toggleZoom}
                    className="relative h-full w-full overflow-hidden rounded-xl border border-slate-300 bg-white shadow-float transition-transform duration-150 ease-out"
                    style={{
                      transform: `translate(${panOffset.x}px, ${panOffset.y}px) scale(${zoomScale})`,
                      transformOrigin: "center center",
                      cursor: zoomScale > 1 ? "grab" : "zoom-in",
                    }}
                  >
                    <Image
                      src={activeSheet.image}
                      alt={activeSheet.title}
                      fill
                      className="object-contain pointer-events-none"
                      priority
                    />
                  </div>
                </motion.div>
              </AnimatePresence>

              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation()
                  onIndexChange((prev) =>
                    prev !== null && prev < sheets.length - 1 ? prev + 1 : 0
                  )
                }}
                className="absolute right-3 z-20 flex h-10 w-10 items-center justify-center rounded-full border border-slate-200/90 bg-white/95 text-slate-700 shadow-lg transition-all hover:scale-110 hover:bg-sky-600 hover:text-white sm:right-6"
                title="Next Page"
                aria-label="Next page"
              >
                <ChevronRight className="h-5 w-5" />
              </button>

              <div className="pointer-events-none absolute bottom-2.5 z-20 flex items-center gap-1.5 rounded-full border border-navy-900/10 bg-white/95 px-3.5 py-1 font-mono text-[11px] text-navy-900 shadow-soft backdrop-blur-md">
                {zoomScale > 1 ? (
                  <span>Tap to reset • Drag to move</span>
                ) : (
                  <span>Tap the page to zoom in</span>
                )}
              </div>
            </div>

            {/* Footer */}
            <div className="flex shrink-0 items-center justify-end border-t border-slate-200 bg-white px-4 py-2.5">
              <button
                type="button"
                onClick={() => {
                  onIndexChange(null)
                  onRequestReport?.()
                }}
                className="flex items-center gap-1.5 rounded-full bg-sky-700 px-5 py-2 font-display text-xs font-bold text-white shadow-soft transition-all hover:bg-sky-600"
              >
                <span>Request Sample Report</span>
                <ArrowRight className="h-3.5 w-3.5 stroke-[2.5]" />
              </button>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  )
}
