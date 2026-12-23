import React from "react"

type SectionTagTone = "light" | "dark"

interface SectionTagProps {
  children: React.ReactNode
  tone?: SectionTagTone
  className?: string
}

/**
 * Small mono overline used above section headlines.
 * `tone` controls whether it sits on a pale or navy surface.
 */
export function SectionTag({ children, tone = "light", className = "" }: SectionTagProps) {
  const isDark = tone === "dark"

  return (
    <span
      className={`inline-flex items-center gap-2.5 rounded-full px-3.5 py-1.5 mono-label text-[10px] sm:text-[11px] font-bold w-fit ${
        isDark
          ? "glass-dark text-sky-300"
          : "bg-ice-100/80 border border-sky-200/70 text-sky-700"
      } ${className}`}
    >
      <span className="relative flex h-1.5 w-1.5 shrink-0" aria-hidden="true">
        <span
          className={`absolute inline-flex h-full w-full rounded-full opacity-70 ${
            isDark ? "bg-sky-400" : "bg-sky-500"
          }`}
        />
        <span
          className={`relative inline-flex h-1.5 w-1.5 rounded-full ${
            isDark ? "bg-sky-300" : "bg-sky-600"
          }`}
        />
      </span>
      {children}
    </span>
  )
}
