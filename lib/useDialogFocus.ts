import { useEffect, type RefObject } from "react"

const FOCUSABLE =
  'a[href], button:not([disabled]), input:not([disabled]):not([tabindex="-1"]), select, textarea'

/** Moves focus into an open dialog, keeps Tab inside it, and restores focus on close. */
export function useDialogFocus(isOpen: boolean, ref: RefObject<HTMLElement>) {
  useEffect(() => {
    if (!isOpen) return
    const previouslyFocused = document.activeElement as HTMLElement | null
    ref.current?.focus({ preventScroll: true })
    // Panels that transition from visibility:hidden only become focusable a moment later
    const retry = window.setTimeout(() => {
      if (!ref.current?.contains(document.activeElement)) ref.current?.focus({ preventScroll: true })
    }, 60)

    const onKeyDown = (e: KeyboardEvent) => {
      const root = ref.current
      if (e.key !== "Tab" || !root) return
      const items = Array.from(root.querySelectorAll<HTMLElement>(FOCUSABLE))
      if (items.length === 0) return
      const first = items[0]
      const last = items[items.length - 1]
      const active = document.activeElement
      const outside = !root.contains(active)
      if (e.shiftKey && (active === first || active === root || outside)) {
        e.preventDefault()
        last.focus()
      } else if (!e.shiftKey && (active === last || outside)) {
        e.preventDefault()
        first.focus()
      }
    }

    document.addEventListener("keydown", onKeyDown)
    return () => {
      window.clearTimeout(retry)
      document.removeEventListener("keydown", onKeyDown)
      previouslyFocused?.focus({ preventScroll: true })
    }
  }, [isOpen, ref])
}
