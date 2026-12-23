"use client"

import React from "react"
import { motion } from "framer-motion"
import { BarChart2, ShieldCheck, Sparkles } from "lucide-react"
import { LiveDashboard } from "@/components/custom/LiveDashboard"
import { SectionTag } from "@/components/ui/SectionTag"
import { Button } from "@/components/ui/Button"

interface HeroProps {
  onOpenReportModal?: () => void
}

const container = {
  hidden: { opacity: 1 },
  visible: {
    opacity: 1,
    transition: { staggerChildren: 0.1, delayChildren: 0.05 },
  },
}

const item = {
  hidden: { opacity: 1, y: 22 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.65, ease: [0.22, 1, 0.36, 1] as const },
  },
}

export function Hero({ onOpenReportModal }: HeroProps) {
  return (
    <section
      id="why-nanneer"
      className="relative w-full overflow-hidden bg-white pt-28 sm:pt-36 roomy:flex roomy:min-h-screen roomy:flex-col roomy:justify-center roomy:pt-24 roomy:pb-8"
    >
      <div className="network-grid pointer-events-none absolute inset-0" aria-hidden="true" />
      <div
        className="pointer-events-none absolute -right-40 -top-40 h-[560px] w-[560px] rounded-full bg-sky-100/70 blur-[120px]"
        aria-hidden="true"
      />
      <div
        className="pointer-events-none absolute -bottom-32 left-1/4 h-[420px] w-[420px] rounded-full bg-sky-50 blur-[120px]"
        aria-hidden="true"
      />

      <motion.div
        variants={container}
        initial="hidden"
        animate="visible"
        className="relative z-10 mx-auto grid w-full max-w-[1400px] grid-cols-1 items-center gap-12 px-5 pb-8 sm:px-8 lg:grid-cols-12 lg:gap-10 lg:pb-10 xl:gap-14"
      >
        {/* Copy column */}
        <div className="lg:col-span-6 xl:col-span-5">
          <motion.div variants={item}>
            <SectionTag>
              <Sparkles className="h-3.5 w-3.5 text-sky-600" />
              STP OPERATIONS &amp; MAINTENANCE FOR COMMERCIAL BUILDINGS
            </SectionTag>
          </motion.div>

          <motion.h1
            variants={item}
            className="mt-7 font-display text-[clamp(2.4rem,6vw,5rem)] lg:text-[clamp(2.5rem,4vw,4.5rem)] font-bold leading-[0.98] tracking-[-0.05em] text-navy-900 text-balance"
          >
            <span className="block">Your STP Is Running.</span>
            <span className="block bg-gradient-to-r from-sky-700 to-cyan-600 bg-clip-text text-transparent">
              But Is It Delivering?
            </span>
          </motion.h1>

          <motion.p
            variants={item}
            className="mt-7 max-w-[54ch] text-[15px] leading-[1.8] text-slate-600 sm:text-[17px]"
          >
            We manage your STP 24×7 to maximize sewage treatment, recover reusable water,
            prevent operational failures, and keep every activity documented.
          </motion.p>

          <motion.div variants={item} className="mt-8 flex flex-wrap items-center">
            <span className="inline-flex items-center gap-3 rounded-2xl border border-navy-900/10 bg-white/90 px-4 py-3 text-[13px] font-semibold text-navy-900 shadow-soft sm:text-sm backdrop-blur-sm">
              <span className="flex h-6 w-6 items-center justify-center rounded-lg bg-sky-100 text-sky-700">
                <ShieldCheck className="h-3.5 w-3.5" />
              </span>
              Not just manpower. Complete operational accountability.
            </span>
          </motion.div>

          <motion.div variants={item} className="mt-9 flex flex-wrap items-center gap-3">
            <Button href="#contact">Discuss Your STP</Button>
            <Button
              variant="ghost"
              onClick={onOpenReportModal}
              icon={<BarChart2 className="h-4 w-4 text-sky-700 transition-transform duration-300" />}
            >
              See Sample Report
            </Button>
          </motion.div>
        </div>

        {/* Live screen column */}
        <motion.div variants={item} className="relative lg:col-span-6 xl:col-span-7">
          <LiveDashboard />
        </motion.div>
      </motion.div>

    </section>
  )
}
