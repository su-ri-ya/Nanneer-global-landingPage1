"use client"

import React from "react"
import { StpProcessSimulation } from "@/components/StpProcessSimulation"

const telemetry = [
  { value: "≥99%", label: "Sewage Treatment Target" },
  { value: "≥99.4%", label: "STP Availability Target" },
  { value: "100%", label: "Manpower Coverage Target" },
]

/**
 * Bespoke "live screen" frame around the untouched process simulation,
 * with a telemetry rail built only from copy already on the page.
 */
export function LiveDashboard() {
  return (
    <div className="relative w-full">
      <div className="absolute -inset-4 rounded-[2.4rem] bg-sky-200/50 blur-3xl" aria-hidden="true" />
      <div className="relative overflow-hidden rounded-tile border border-sky-200/70 bg-white/95 shadow-float backdrop-blur-sm">
        <div className="relative">
          <StpProcessSimulation />
          <span className="absolute bottom-0 left-0 h-px w-full bg-gradient-to-r from-transparent via-sky-300 to-transparent" aria-hidden="true" />
        </div>

        <div className="grid grid-cols-3 divide-x divide-navy-900/10 border-t border-navy-900/10 bg-ice-50/80">
          {telemetry.map((item) => (
            <div key={item.label} className="flex min-w-0 flex-col items-center gap-1 px-2 py-3 text-center roomy:py-2">
              <span className="font-display text-lg font-bold leading-none tracking-tight text-navy-900 tabular roomy:text-[15px]">
                {item.value}
              </span>
              <span className="mono-label truncate text-[8px] font-bold text-slate-600 roomy:text-[7px]">
                {item.label}
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
