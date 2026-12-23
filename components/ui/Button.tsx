import React from "react"
import { ArrowRight } from "lucide-react"

type ButtonVariant = "primary" | "ghost" | "navy"

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant
  href?: string
  icon?: React.ReactNode
  children: React.ReactNode
  className?: string
}

const base =
  "group inline-flex items-center justify-center gap-2.5 rounded-full font-semibold text-sm sm:text-[15px] transition-all duration-300 ease-out active:translate-y-0 disabled:opacity-60 disabled:cursor-not-allowed"

const variants: Record<ButtonVariant, string> = {
  primary:
    "bg-sky-700 text-white shadow-[0_14px_34px_-14px_rgba(14,165,233,0.8)] hover:bg-sky-600 hover:-translate-y-0.5 hover:shadow-[0_20px_44px_-16px_rgba(14,165,233,0.9)]",
  ghost:
    "border border-navy-900/10 bg-white/80 text-navy-900 shadow-soft hover:bg-white hover:-translate-y-0.5",
  navy:
    "bg-navy-900 text-white shadow-soft hover:bg-navy-800 hover:-translate-y-0.5",
}

/**
 * Shared pill control. Renders an anchor when `href` is supplied,
 * otherwise a native button so existing handlers keep working.
 */
export function Button({
  variant = "primary",
  href,
  icon,
  children,
  className = "",
  ...rest
}: ButtonProps) {
  const classes = `${base} ${variants[variant]} px-6 py-3.5 sm:px-7 sm:py-4 ${className}`
  const content = (
    <>
      <span>{children}</span>
      {icon ?? <ArrowRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1" />}
    </>
  )

  if (href) {
    return (
      <a href={href} className={classes}>
        {content}
      </a>
    )
  }

  return (
    <button type="button" className={classes} {...rest}>
      {content}
    </button>
  )
}
