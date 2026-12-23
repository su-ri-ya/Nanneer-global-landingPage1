"use client"

import React from "react"
import Link from "next/link"
import Image from "next/image"
import { ShieldCheck, MapPin, ArrowUpRight, Phone, Mail } from "lucide-react"
import { NAV_ITEMS, SITE } from "@/lib/site"

const capabilities = [
  { label: "24×7 3-Shift Plant Operations", href: "#why-nanneer" },
  { label: "Circular Water Recovery (≥99%)", href: "#our-approach" },
  { label: "Digital SCADA Telemetry & Logs", href: "#performance" },
  { label: "Preventive Equipment Maintenance", href: "#contact" },
]

export function Footer() {
  return (
    <footer className="relative w-full overflow-hidden bg-white text-slate-600">
      <div className="network-grid pointer-events-none absolute inset-0 opacity-70" aria-hidden="true" />

      <div className="relative z-10 mx-auto flex w-full max-w-[1400px] flex-col px-5 pb-8 pt-14 sm:px-8 sm:pt-16">
        <div className="grid grid-cols-1 gap-12 pb-14 md:grid-cols-2 lg:grid-cols-12 lg:gap-10">
          {/* Brand column */}
          <div className="space-y-6 lg:col-span-4">
            <Link href="/" className="inline-flex rounded-2xl bg-ice-50 px-4 py-3 shadow-soft" aria-label="Nanneer Consultancy Home">
              <span className="relative h-9 w-40 sm:h-10 sm:w-48">
                <Image src="/logo.png" alt="Nanneer Consultancy" fill className="object-contain object-left" />
              </span>
            </Link>

            <p className="max-w-[52ch] text-[13px] leading-[1.9] text-slate-600 sm:text-sm">
              Complete Sewage Treatment Plant (STP) Operations &amp; Maintenance responsibility
              for Grade-A commercial buildings, IT parks, hospitality, and retail campuses.
            </p>

            <span className="mono-label inline-flex items-center gap-2 rounded-full border border-live-500/25 bg-live-500/10 px-4 py-2 text-[11px] font-bold text-emerald-800">
              <ShieldCheck className="h-3.5 w-3.5" />
              100% CPCB &amp; SPCB Compliant
            </span>
          </div>

          {/* Explore */}
          <nav className="lg:col-span-2" aria-label="Footer">
            <h2 className="mono-label text-[11px] font-bold text-sky-700">Explore</h2>
            <ul className="mt-5 space-y-1.5 text-[13px] text-slate-600">
              {NAV_ITEMS.map((item) => (
                <li key={item.id}>
                  <a href={item.href} className="inline-block py-1.5 transition-colors hover:text-sky-700">{item.label}</a>
                </li>
              ))}
              <li>
                <a href="#faq" className="inline-block py-1.5 transition-colors hover:text-sky-700">FAQ</a>
              </li>
            </ul>
          </nav>

          {/* Capabilities */}
          <div className="lg:col-span-3">
            <h2 className="mono-label text-[11px] font-bold text-sky-700">O&amp;M Capabilities</h2>
            <ul className="mt-5 space-y-1.5">
              {capabilities.map((item) => (
                <li key={item.label}>
                  <a
                    href={item.href}
                    className="group flex items-start gap-2.5 py-1.5 text-[13px] text-slate-600 transition-colors hover:text-sky-700"
                  >
                    <span className="mt-0.5 font-bold text-sky-600 transition-transform duration-300 group-hover:translate-x-0.5" aria-hidden="true">
                      ›
                    </span>
                    <span>{item.label}</span>
                    <ArrowUpRight className="ml-auto h-3.5 w-3.5 shrink-0 opacity-0 transition-opacity group-hover:opacity-100" />
                  </a>
                </li>
              ))}
            </ul>
          </div>

          {/* Headquarters */}
          <div className="lg:col-span-3">
            <h2 className="mono-label text-[11px] font-bold text-sky-700">Headquarters</h2>
            <div className="mt-5 flex items-start gap-3">
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-sky-200/70 bg-sky-100/70 text-sky-700">
                <MapPin className="h-4 w-4" />
              </span>
              <div>
                <div className="font-display text-base font-bold text-navy-900">Chennai</div>
                <div className="mt-0.5 font-mono text-[11px] text-slate-600">Tamil Nadu, India</div>
              </div>
            </div>
            <ul className="mt-4 space-y-1.5 text-[13px] text-slate-600">
              <li>
                <a href={SITE.phoneHref} className="inline-flex items-center gap-2.5 py-1.5 transition-colors hover:text-sky-700">
                  <Phone className="h-4 w-4 text-sky-700" aria-hidden="true" />
                  {SITE.phoneDisplay}
                </a>
              </li>
              <li>
                <a href={`mailto:${SITE.email}`} className="inline-flex items-center gap-2.5 py-1.5 transition-colors hover:text-sky-700">
                  <Mail className="h-4 w-4 text-sky-700" aria-hidden="true" />
                  {SITE.email}
                </a>
              </li>
            </ul>
          </div>
        </div>

        <div className="border-t border-navy-900/10 pt-7 text-center text-[11px] text-slate-600 md:text-left">
          &copy; {new Date().getFullYear()} Nanneer Consultancy. All rights reserved. Professional
          STP Operations &amp; Maintenance.
        </div>
      </div>
    </footer>
  )
}
