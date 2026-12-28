"use client"

import type { ReactNode } from "react"
import { LEAD_EVENT, type Lead } from "@/lib/site"

/** Goes to the contact form with the right plant, and what is asked for, already chosen. */
export function Discuss({ plant, improvement, className, children }: { plant: Lead["service"]; improvement?: Lead["improvement"]; className: string; children?: ReactNode }) {
  return <a href="#contact" onClick={() => window.dispatchEvent(new CustomEvent<Lead>(LEAD_EVENT, { detail: { service: plant, ...(improvement && { improvement }) } }))} className={`btn ${className}`}>{children ?? `Discuss your ${plant}`}</a>
}
