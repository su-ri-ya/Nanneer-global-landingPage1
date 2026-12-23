"use client"

import React from "react"
import Image from "next/image"
import { motion } from "framer-motion"
import { HardHat, Droplets, Laptop, Building2, Hotel, ShoppingBag, Warehouse } from "lucide-react"
import { SectionTag } from "@/components/ui/SectionTag"

const stations = [
  {
    title: "24×7 Plant Operations",
    description:
      "Trained operators across three shifts, supported by defined SOPs, supervision, and preventive maintenance.",
    icon: HardHat,
    image: "/images/crops/solution_op_indian.webp",
    alt: "STP operator monitoring a plant control panel during a shift",
    step: "01",
    badge: "3-Shift Coverage",
  },
  {
    title: "Maximum Water Recovery",
    description:
      "Measure, treat, and maximize safe reuse of wastewater for cooling towers, toilet flushing, and gardening.",
    icon: Droplets,
    image: "/images/crops/solution_water.webp",
    alt: "Clear treated water flowing over a weir at a sewage treatment plant",
    step: "02",
    badge: "≥99% Recovery",
  },
  {
    title: "Digital Monitoring & Accountability",
    description:
      "Track water quantity, quality, tank levels, equipment health, and scheduled activities with documented evidence.",
    icon: Laptop,
    image: "/images/crops/solution_digital_indian.webp",
    alt: "Engineer reviewing STP data on control room screens",
    step: "03",
    badge: "Verified Logs",
  },
]

const verticals = [
  { label: "Commercial Office / IT Park", icon: Building2 },
  { label: "Hotel & Hospitality", icon: Hotel },
  { label: "Shopping Mall", icon: ShoppingBag },
  { label: "Other Commercial Property", icon: Warehouse },
]

function FlowRail() {
  return (
    <svg className="pointer-events-none absolute inset-x-0 top-[28%] z-0 hidden h-24 w-full md:block" preserveAspectRatio="none" aria-hidden="true">
      <path
        d="M0 46 C 180 46, 240 12, 420 12 S 660 78, 840 78 S 1100 30, 1440 30"
        fill="none"
        stroke="#7DD3FC"
        strokeOpacity="0.75"
        strokeWidth="2"
        strokeDasharray="7 9"
        className="motion-safe:animate-[dash_18s_linear_infinite]"
      />
    </svg>
  )
}

/** One continuous treatment journey, told through three connected image stations. */
export function FlowJourney() {
  return (
    <section
      id="our-approach"
      className="relative w-full overflow-hidden bg-white py-24 sm:py-28 lg:py-32 roomy:flex roomy:h-screen roomy:min-h-[720px] roomy:flex-col roomy:pb-16 roomy:pt-24"
    >
      <div className="network-grid pointer-events-none absolute inset-0" aria-hidden="true" />
      <div className="pointer-events-none absolute -left-40 top-24 h-[420px] w-[420px] rounded-full bg-sky-100/70 blur-[120px]" aria-hidden="true" />

      <div className="relative z-10 mx-auto flex h-full min-h-0 w-full max-w-[1400px] flex-col px-5 sm:px-8">
        <motion.div
          initial={{ opacity: 1, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-60px" }}
          transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
          className="mx-auto max-w-4xl shrink-0 text-center"
        >
          <SectionTag className="mx-auto">THE SOLUTION</SectionTag>
          <h2 className="mt-5 font-display text-[clamp(2rem,4vw,3.4rem)] font-bold leading-[1.02] tracking-[-0.045em] text-navy-900 text-balance roomy:mt-2 roomy:text-[clamp(1.8rem,2.8vw,2.6rem)]">
            One Partner. Complete STP Responsibility.
          </h2>
          <p className="mx-auto mt-3 max-w-[92ch] text-[13px] leading-[1.7] text-slate-600 roomy:mt-2">
            From operator deployment to water recovery and monthly reporting, we bring the
            essential elements of STP operations under one accountable service.
          </p>
        </motion.div>

        <div className="relative mx-auto mt-8 flex w-full max-w-6xl min-h-0 flex-1 flex-col roomy:mt-4">
          <FlowRail />

          <div className="relative z-10 grid min-h-0 flex-1 grid-cols-1 gap-5 md:grid-cols-3 md:gap-6 roomy:gap-5">
            {stations.map((station, index) => {
              const Icon = station.icon
              return (
                <motion.article
                  key={station.step}
                  initial={{ opacity: 1, y: 18 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, margin: "-50px" }}
                  transition={{ duration: 0.55, delay: index * 0.08, ease: [0.22, 1, 0.36, 1] }}
                  className={`group flex min-h-0 flex-col ${index === 1 ? "md:mt-8" : index === 2 ? "md:mt-3" : ""}`}
                >
                  <div className="relative h-56 w-full shrink-0 overflow-hidden rounded-t-[2rem] rounded-b-2xl border border-navy-900/10 bg-ice-100 shadow-soft transition-[translate,box-shadow,border-color] duration-300 group-hover:-translate-y-1 group-hover:border-sky-300 group-hover:shadow-float sm:h-72 roomy:h-auto roomy:min-h-[180px] roomy:flex-1">
                    <Image
                      src={station.image}
                      alt={station.alt}
                      fill
                      sizes="(max-width: 768px) 100vw, 33vw"
                      className="object-cover transition-transform duration-700 group-hover:scale-105"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-navy-950/60 via-transparent to-navy-900/10" aria-hidden="true" />

                    <div className="absolute inset-x-4 top-4 flex flex-wrap items-center gap-2">
                      <span className="mono-label rounded-full bg-white/90 px-3 py-1.5 text-[11px] font-bold text-navy-900 shadow-soft backdrop-blur-md">
                        MODULE // {station.step}
                      </span>
                      <span className="mono-label inline-flex items-center gap-1.5 rounded-full bg-white/90 px-3 py-1.5 text-[11px] font-bold text-sky-700 shadow-soft backdrop-blur-md">
                        <Icon className="h-3 w-3" />
                        {station.badge}
                      </span>
                    </div>

                    <div className="absolute inset-x-5 bottom-5">
                      <h3 className="font-display text-[clamp(1.2rem,2vw,1.7rem)] font-bold leading-tight tracking-tight text-white text-balance">
                        {station.title}
                      </h3>
                    </div>
                  </div>

                  <p className="mx-auto mt-3 max-w-[42ch] text-center text-[12px] leading-relaxed text-slate-600 roomy:mt-2">
                    {station.description}
                  </p>
                </motion.article>
              )
            })}
          </div>
        </div>

        <div className="mx-auto mt-6 flex shrink-0 flex-wrap items-center justify-center gap-2">
          {verticals.map((vertical) => {
            const Icon = vertical.icon
            return (
              <span key={vertical.label} className="inline-flex items-center gap-2 rounded-full border border-navy-900/10 bg-ice-50/80 px-3.5 py-2 text-[11px] font-semibold text-slate-700 roomy:py-1.5">
                <Icon className="h-3.5 w-3.5 text-sky-700" />
                {vertical.label}
              </span>
            )
          })}
        </div>
      </div>
    </section>
  )
}
