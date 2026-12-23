"use client"

import React from "react"
import { motion } from "framer-motion"
import { Droplet, AlertTriangle, ClipboardList, Users } from "lucide-react"

const problems = [
  { title: "Water Wastage", desc: "Treated water goes unused while fresh water is bought in.", icon: Droplet },
  { title: "Unexpected Incidents", desc: "Overflows, breakdowns and complaints.", icon: AlertTriangle },
  { title: "Poor Documentation", desc: "Incomplete logs right when an inspection is due.", icon: ClipboardList },
  { title: "Manpower Dependency", desc: "Constant supervision and follow-ups.", icon: Users },
]

/**
 * Editorial centre-line timeline. Each item alternates sides on desktop
 * and stacks on a single rail on mobile — no card-row template.
 */
export function ProblemTimeline() {
  return (
    <section className="relative w-full bg-white pb-20 lg:pb-28 roomy:flex roomy:h-screen roomy:min-h-[700px] roomy:flex-col roomy:justify-center roomy:py-20">
      <div className="network-grid pointer-events-none absolute inset-0" aria-hidden="true" />
      <div className="relative z-10 mx-auto w-full max-w-[1400px] px-5 sm:px-8 roomy:flex roomy:min-h-0 roomy:flex-1 roomy:flex-col roomy:justify-center">
      <motion.div
        initial={{ opacity: 1, y: 18 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, margin: "-60px" }}
        transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
        className="mx-auto max-w-3xl text-center roomy:shrink-0"
      >
        <h2 className="font-display text-[clamp(2rem,4.4vw,3.6rem)] font-bold leading-[1.05] tracking-[-0.045em] text-navy-900 text-balance roomy:text-[clamp(1.9rem,3vw,2.7rem)]">
          Managing an STP Shouldn&apos;t Be a Daily Headache.
        </h2>
        <p className="mx-auto mt-5 max-w-[60ch] text-[15px] leading-[1.8] text-slate-600 sm:text-[17px] roomy:mt-3 roomy:text-[13px] roomy:leading-[1.6]">
          You have enough responsibilities managing your building. Your STP should not
          require constant follow-ups, unexpected interventions, or last-minute
          preparation for inspections.
        </p>
      </motion.div>

      <div className="relative mx-auto mt-12 w-full max-w-5xl roomy:mt-6 roomy:flex roomy:min-h-0 roomy:flex-1 roomy:flex-col roomy:justify-between">
        {/* Spine */}
        <span className="absolute left-4 top-0 h-full w-px bg-gradient-to-b from-sky-200 via-sky-400 to-sky-200 md:left-1/2 md:-translate-x-1/2" aria-hidden="true" />

        <div className="space-y-4 roomy:flex roomy:h-full roomy:flex-col roomy:justify-between roomy:space-y-0">
          {problems.map((item, index) => {
            const Icon = item.icon
            const left = index % 2 === 0

            return (
              <motion.div
                key={item.title}
                initial={{ opacity: 1, x: left ? -14 : 14 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true, margin: "-40px" }}
                transition={{ duration: 0.5, delay: index * 0.06, ease: [0.22, 1, 0.36, 1] }}
                className={`relative flex items-center gap-5 pl-12 md:w-1/2 md:pl-0 ${
                  left ? "md:pr-12" : "md:ml-auto md:pl-12"
                }`}
              >
                {/* Node */}
                <span
                  className={`absolute left-[11px] top-1/2 z-10 flex h-2.5 w-2.5 -translate-y-1/2 rounded-full border-2 border-sky-500 bg-white shadow-[0_0_0_5px_rgba(224,242,254,0.9)] ${
                    left ? "md:left-auto md:right-0 md:translate-x-1/2" : "md:left-0 md:-translate-x-1/2"
                  }`}
                  aria-hidden="true"
                />

                <div className="group flex w-full items-center gap-4 rounded-2xl border border-navy-900/10 bg-white/90 px-5 py-4 shadow-soft transition-all duration-300 hover:-translate-y-0.5 hover:border-sky-300 roomy:py-5">
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-sky-200/70 bg-sky-100/70 text-sky-700 roomy:h-12 roomy:w-12">
                    <Icon className="h-4 w-4" strokeWidth={1.8} />
                  </span>
                  <div className="min-w-0">
                    <h3 className="font-display text-[15px] font-bold text-navy-900 roomy:text-[14px]">
                      {item.title}
                    </h3>
                    <p className="mt-0.5 text-[12px] leading-relaxed text-slate-600">{item.desc}</p>
                  </div>
                </div>
              </motion.div>
            )
          })}
        </div>
      </div>
      </div>
    </section>
  )
}
