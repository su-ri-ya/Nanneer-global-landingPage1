"use client"

import React, { useState } from "react"
import Image from "next/image"
import { motion } from "framer-motion"
import * as Tabs from "@radix-ui/react-tabs"
import { Droplet, Settings, Users, FileText, ArrowRight, ZoomIn, BookOpen, Layers } from "lucide-react"
import { SectionTag } from "@/components/ui/SectionTag"
import { Lightbox, type LightboxSheet } from "@/components/ui/Lightbox"

interface PerformanceReportProps {
  onOpenReportModal?: () => void
}

type TabValue = "water" | "tank"

const allSheets: LightboxSheet[] = [
  {
    id: "water-spc",
    pageBadge: "PAGE 03",
    title: "Water Consumption SPC Control Charts",
    subtitle: "30-Day Limits (UCL / LCL Bands) & Daily Anomaly Flags",
    docCategory: "Monthly Water Consumption Audit",
    image: "/images/reports/water_consumption_spc_p3.webp",
    finding:
      "Daily EMF flowmeter readings are plotted against control limits, so unusual consumption is flagged in red and can be investigated instead of going unnoticed.",
  },
  {
    id: "mbbr-stability",
    pageBadge: "PAGE 11",
    title: "MBBR Inlet Process Stability Analysis",
    subtitle: "Coefficient of Variation (CV = 49.21%) & Statistical Dispersion",
    docCategory: "Biological Process Audit",
    image: "/images/reports/water_consumption_stability_p11.webp",
    finding:
      "Inlet flow varied widely this month (CV 49.21%, rated High Variability). Reporting it openly shows where flow balancing needs attention.",
  },
  {
    id: "tank-levels",
    pageBadge: "PAGE 02",
    title: "Tank Level Control Charts & Breach Analytics",
    subtitle: "Continuous Volume Limits across Treated, Collection & Soft Water Tanks",
    docCategory: "Tank Volume & Level Audit",
    image: "/images/reports/tank_level_control_charts_p2.webp",
    finding:
      "Daily levels for the treated, collection and soft water tanks are tracked against upper and lower limits, and breaches are marked so they can be followed up.",
  },
  {
    id: "tank-stability",
    pageBadge: "PAGE 05",
    title: "Treated Water Tank Process Stability Analysis",
    subtitle: "Coefficient of Variation (CV = 29.04%) & Daily Level Zones",
    docCategory: "Water Availability Audit",
    image: "/images/reports/tank_level_stability_p5.webp",
    finding:
      "Treated water level stayed within ±2σ on 30 of 31 days (96.77%). Overall variation was rated Moderate, with the outlier day clearly identified.",
  },
]

const targets = [
  { icon: Droplet, label: "Sewage Treatment Target", value: "≥99%" },
  { icon: Settings, label: "STP Availability Target", value: "≥99.4%" },
  { icon: Users, label: "Manpower Coverage Target", value: "100%" },
]

interface ChartCardProps {
  title: string
  badge: string
  badgeTone?: "live" | "amber"
  image: string
  alt: string
  footerLeft: string
  footerRight: string
  onZoom: () => void
}

function ChartCard({ title, badge, badgeTone = "live", image, alt, footerLeft, footerRight, onZoom }: ChartCardProps) {
  return (
    <button
      type="button"
      onClick={onZoom}
      className="group flex h-full min-h-0 w-full flex-col overflow-hidden rounded-2xl border border-navy-900/10 bg-white text-left transition-all duration-300 hover:border-sky-400"
    >
      <div className="flex shrink-0 items-center justify-between gap-3 border-b border-navy-900/10 px-3 py-2">
        <span className="font-display text-[12px] font-bold text-navy-900 sm:text-[13px]">{title}</span>
        <span className={`mono-label shrink-0 rounded-full px-2.5 py-1 text-[11px] font-bold ${badgeTone === "live" ? "bg-live-500/10 text-emerald-800" : "bg-amber-50 text-amber-700"}`}>
          {badge}
        </span>
      </div>

      <div className="relative mt-2 h-64 w-full shrink-0 overflow-hidden sm:h-72 roomy:h-auto roomy:min-h-0 roomy:flex-1 rounded-xl border border-navy-900/10 bg-ice-50">
        <Image
          src={image}
          alt={alt}
          fill
          sizes="(max-width: 1024px) 100vw, 35vw"
          className="object-cover object-top select-none transition-transform duration-500 group-hover:scale-[1.03]"
        />
        <div className="absolute inset-0 z-10 flex items-center justify-center bg-navy-950/10 opacity-0 backdrop-blur-[1px] transition-opacity duration-200 group-hover:opacity-100 group-focus-visible:opacity-100">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-sky-200 bg-white px-3 py-1.5 text-[11px] font-bold text-navy-900 shadow-soft">
            <ZoomIn className="h-3 w-3 text-sky-700" />
            View full page
          </span>
        </div>
      </div>

      <div className="flex shrink-0 flex-wrap items-center justify-between gap-x-3 gap-y-1 border-t border-navy-900/10 px-3 py-2 text-[11px] text-slate-600">
        <span>{footerLeft}</span>
        <span className="mono-label shrink-0 font-bold text-sky-700">{footerRight}</span>
      </div>
    </button>
  )
}

/** Centered, quietly structured section — same visual language as the rest. */
export function PerformanceReport({ onOpenReportModal }: PerformanceReportProps) {
  const [zoomedPageIdx, setZoomedPageIdx] = useState<number | null>(null)
  const [activeTab, setActiveTab] = useState<TabValue>("water")

  return (
    <section
      id="performance"
      className="relative w-full overflow-clip bg-white py-24 sm:py-28 lg:pb-10 roomy:h-screen roomy:min-h-[720px] roomy:pb-8 roomy:pt-20"
    >
      <div className="network-grid pointer-events-none absolute inset-0" aria-hidden="true" />
      <div className="pointer-events-none absolute -right-40 top-0 h-[520px] w-[520px] rounded-full bg-sky-100/70 blur-[120px]" aria-hidden="true" />

      <div className="relative z-10 mx-auto flex h-full min-h-0 w-full max-w-[1400px] flex-col px-5 sm:px-8">
        {/* Centered header — matches Problem and Solution */}
        <motion.div
          initial={{ opacity: 1, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-60px" }}
          transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
          className="mx-auto max-w-4xl shrink-0 text-center"
        >
          <SectionTag className="mx-auto">STP OPERATIONS &amp; MAINTENANCE AUDIT</SectionTag>
          <h2 className="mt-5 font-display text-[clamp(2rem,4vw,3.4rem)] font-bold leading-[1.03] tracking-[-0.045em] text-navy-900 text-balance roomy:mt-3 roomy:text-[clamp(1.8rem,2.7vw,2.5rem)]">
            <span className="block">Performance You Can Measure.</span>
            <span className="block bg-gradient-to-r from-sky-700 to-cyan-600 bg-clip-text text-transparent">
              Documented Every Single Month.
            </span>
          </h2>
          <p className="mx-auto mt-4 max-w-[62ch] text-[13px] leading-[1.7] text-slate-600 roomy:mt-2">
            No vague verbal updates or missing logs. We deliver rigorous, data-driven monthly
            reports with Statistical Process Control (SPC), equipment uptime, and chemical
            stability metrics.
          </p>
        </motion.div>

        {/* Simple two-column stage */}
        <div className="mt-10 grid min-h-0 flex-1 grid-cols-1 gap-6 lg:grid-cols-12 roomy:mt-6">
          {/* Supporting column: three neat KPI cards + site photo */}
          <motion.div
            initial={{ opacity: 1, x: -14 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true, margin: "-60px" }}
            transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
            className="flex min-h-0 flex-col gap-4 lg:col-span-4"
          >
            <div className="flex shrink-0 flex-col gap-3">
              {targets.map((target) => {
                const Icon = target.icon
                return (
                  <div key={target.label} className="flex items-center justify-between gap-4 rounded-panel border border-navy-900/10 bg-white px-4 py-3 shadow-soft">
                    <div className="flex items-center gap-3">
                      <span className="flex h-9 w-9 items-center justify-center rounded-xl border border-sky-200/70 bg-sky-100/70 text-sky-700">
                        <Icon className="h-4 w-4" strokeWidth={2} />
                      </span>
                      <span className="text-[12px] font-medium text-slate-700 sm:text-[13px]">{target.label}</span>
                    </div>
                    <span className="font-display text-2xl font-bold leading-none tracking-tight text-navy-900 tabular">{target.value}</span>
                  </div>
                )
              })}
            </div>

            <div className="group relative min-h-[200px] flex-1 overflow-hidden rounded-panel border border-navy-900/10 bg-ice-100 shadow-soft roomy:min-h-[120px]">
              <Image
                src="/images/crops/perf_plant.webp"
                alt="STP Sewage Treatment Plant Operations"
                fill
                sizes="(max-width: 1024px) 100vw, 32vw"
                className="object-cover transition-transform duration-700 ease-out group-hover:scale-105"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-navy-950/65 via-transparent to-transparent" aria-hidden="true" />
              <div className="absolute bottom-4 left-4 inline-flex items-center gap-2 rounded-full border border-white/70 bg-white/90 px-3.5 py-1.5 shadow-soft backdrop-blur-md">
                <span className="relative flex h-2 w-2" aria-hidden="true">
                  <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-live-400 opacity-75" />
                  <span className="relative inline-flex h-2 w-2 rounded-full bg-live-500" />
                </span>
                <span className="mono-label text-[11px] font-bold text-navy-900 sm:text-[11px]">
                  Commercial STP Operations
                </span>
              </div>
            </div>
          </motion.div>

          {/* One tidy report card */}
          <motion.div
            initial={{ opacity: 1, x: 14 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true, margin: "-60px" }}
            transition={{ duration: 0.6, delay: 0.1, ease: [0.22, 1, 0.36, 1] }}
            className="min-h-0 lg:col-span-8"
          >
            <Tabs.Root
              value={activeTab}
              onValueChange={(value) => setActiveTab(value as TabValue)}
              className="flex h-full min-h-0 flex-col overflow-hidden rounded-tile border border-navy-900/10 bg-white shadow-soft"
            >
              <div className="flex shrink-0 flex-col gap-3 border-b border-navy-900/10 bg-ice-50 px-4 py-3 sm:flex-row sm:items-center sm:justify-between sm:px-5">
                <div className="flex items-center gap-3">
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-sky-200/70 bg-white text-sky-700 shadow-soft">
                    <FileText className="h-4 w-4" />
                  </span>
                  <div>
                    <h3 className="font-display text-[13px] font-bold tracking-tight text-navy-900 sm:text-sm">
                      STP Performance Report
                    </h3>
                    <p className="text-[11px] text-slate-600">
                      Pages from our monthly plant reports
                    </p>
                  </div>
                </div>

                <Tabs.List aria-label="Report sections" className="inline-flex shrink-0 items-center gap-1 self-start rounded-full border border-navy-900/10 bg-white p-1 shadow-soft sm:self-auto">
                  <Tabs.Trigger value="water" className="inline-flex items-center gap-1.5 rounded-full px-3 py-2.5 text-[11px] font-bold text-slate-600 transition-all data-[state=active]:bg-sky-700 data-[state=active]:text-white">
                    <BookOpen className="h-3 w-3" />
                    <span>Water Consumption</span>
                  </Tabs.Trigger>
                  <Tabs.Trigger value="tank" className="inline-flex items-center gap-1.5 rounded-full px-3 py-2.5 text-[11px] font-bold text-slate-600 transition-all data-[state=active]:bg-sky-700 data-[state=active]:text-white">
                    <Layers className="h-3 w-3" />
                    <span>Tank Level Management</span>
                  </Tabs.Trigger>
                </Tabs.List>
              </div>

              <div className="min-h-0 flex-1 bg-slate-50/60 p-3 roomy:overflow-hidden">
                <Tabs.Content value="water" className="h-full min-h-0 outline-none">
                  <div className="grid h-full min-h-0 grid-cols-1 gap-3 md:grid-cols-2">
                    <ChartCard
                      title="Water Consumption SPC"
                      badge="LIMIT CONTROL"
                      image="/images/reports/water_consumption_spc_p3.webp"
                      alt="Water consumption control charts"
                      footerLeft="Filter Feed, SBR & Flushing Lines"
                      footerRight="UCL / LCL Bands"
                      onZoom={() => setZoomedPageIdx(0)}
                    />
                    <ChartCard
                      title="MBBR Process Stability"
                      badge="CV: 49.21%"
                      badgeTone="amber"
                      image="/images/reports/water_consumption_stability_p11.webp"
                      alt="MBBR inlet flow stability report"
                      footerLeft="Mean 77.60 KL • Std Dev 38.19 KL"
                      footerRight="Variability Zones"
                      onZoom={() => setZoomedPageIdx(1)}
                    />
                  </div>
                </Tabs.Content>

                <Tabs.Content value="tank" className="h-full min-h-0 outline-none">
                  <div className="grid h-full min-h-0 grid-cols-1 gap-3 md:grid-cols-2">
                    <ChartCard
                      title="Tank Level Control Charts"
                      badge="BREACHES FLAGGED"
                      image="/images/reports/tank_level_control_charts_p2.webp"
                      alt="Tank level control charts"
                      footerLeft="Treated, Collection & Soft Water"
                      footerRight="31-Day Limits"
                      onZoom={() => setZoomedPageIdx(2)}
                    />
                    <ChartCard
                      title="Treated Tank Process Stability"
                      badge="CV: 29.04%"
                      badgeTone="amber"
                      image="/images/reports/tank_level_stability_p5.webp"
                      alt="Treated water tank stability report"
                      footerLeft="Mean Level 64.29% • Std Dev 18.67%"
                      footerRight="30 of 31 days in ±2σ"
                      onZoom={() => setZoomedPageIdx(3)}
                    />
                  </div>
                </Tabs.Content>
              </div>

              <div className="flex shrink-0 items-center justify-end border-t border-navy-900/10 bg-white px-4 py-3">
                <button
                  type="button"
                  onClick={onOpenReportModal}
                  className="group inline-flex items-center gap-2 rounded-full bg-sky-700 px-5 py-2.5 font-display text-[11px] font-bold text-white shadow-soft transition-all duration-300 hover:-translate-y-0.5 hover:bg-sky-600 sm:text-xs"
                >
                  <span>Request Sample Report</span>
                  <ArrowRight className="h-3.5 w-3.5 stroke-[2.5] transition-transform duration-300 group-hover:translate-x-1" />
                </button>
              </div>
            </Tabs.Root>
          </motion.div>
        </div>
      </div>

      <Lightbox
        sheets={allSheets}
        activeIndex={zoomedPageIdx}
        onIndexChange={setZoomedPageIdx}
        onRequestReport={onOpenReportModal}
      />
    </section>
  )
}
