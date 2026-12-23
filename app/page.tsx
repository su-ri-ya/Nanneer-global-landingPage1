"use client"

import React, { useState } from "react"
import { Navbar } from "@/components/Navbar"
import { Hero } from "@/components/Hero"
import { ProblemTimeline } from "@/components/custom/ProblemTimeline"
import { FlowJourney } from "@/components/custom/FlowJourney"
import { PerformanceReport } from "@/components/PerformanceReport"
import { ContactForm } from "@/components/ContactForm"
import { ReportModal } from "@/components/ReportModal"
import { Footer } from "@/components/Footer"

export default function Draft3HomePage() {
  const [reportModalOpen, setReportModalOpen] = useState(false)

  return (
    <div className="min-h-screen bg-white text-navy-900 selection:bg-sky-200 selection:text-navy-950 font-body">
      <Navbar />

      <main className="w-full">
        {/* Screen 1: Dark hero + connected problem strip (#why-nanneer) */}
        <Hero onOpenReportModal={() => setReportModalOpen(true)} />

        {/* Screen 2: Managing an STP should not be a daily headache */}
        <ProblemTimeline />

        {/* Screen 3: The solution — connected treatment journey (#our-approach) */}
        <FlowJourney />

        {/* Screen 3: Performance control room + report viewer (#performance) */}
        <PerformanceReport onOpenReportModal={() => setReportModalOpen(true)} />

        {/* Screen 4: Assessment & contact (#contact) */}
        <ContactForm />

        <Footer />
      </main>

      <ReportModal isOpen={reportModalOpen} onClose={() => setReportModalOpen(false)} />
    </div>
  )
}
