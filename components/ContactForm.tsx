"use client"

import React, { useState } from "react"
import Image from "next/image"
import { motion, AnimatePresence } from "framer-motion"
import {
  ArrowRight,
  Phone,
  Mail,
  CheckCircle2,
  Building2,
  Gauge,
  Sparkles,
  MapPin,
  Clock,
  ShieldCheck,
  Loader2,
  MessageSquare,
} from "lucide-react"
import { SectionTag } from "@/components/ui/SectionTag"
import { SITE, whatsappLink } from "@/lib/site"

export function ContactForm() {
  const [name, setName] = useState("")
  const [phone, setPhone] = useState("")
  const [website, setWebsite] = useState("")
  const [submitError, setSubmitError] = useState<string | null>(null)
  const [email, setEmail] = useState("")
  const [buildingType, setBuildingType] = useState("Commercial Office / IT Park")
  const [capacity, setCapacity] = useState("")
  const [improvement, setImprovement] = useState("Overall STP performance")
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [isSubmitted, setIsSubmitted] = useState(false)

  const buildingOptions = [
    "Commercial Office / IT Park",
    "Hotel & Hospitality",
    "Shopping Mall",
    "Other Commercial Property",
  ]

  const improvementOptions = [
    "Overall STP performance",
    "Existing O&M contractor transition",
    "Treated water circular reuse",
    "Breakdowns & compliance issues",
  ]

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!email || isSubmitting) return

    setIsSubmitting(true)
    setSubmitError(null)

    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          type: "assessment",
          name,
          phone,
          website,
          email,
          buildingType,
          capacity: capacity || "Not specified",
          improvement,
        }),
      })
      if (!res.ok) {
        throw new Error("Submission failed")
      }
      setIsSubmitted(true)
    } catch {
      setSubmitError(
        `We could not send your request. Please try again, call ${SITE.phoneDisplay} or email ${SITE.email}.`
      )
    } finally {
      setIsSubmitting(false)
    }
  }

  const fieldClass =
    "w-full rounded-xl border border-navy-900/10 bg-ice-50/70 px-4 py-3 text-base sm:text-sm text-navy-900 shadow-soft placeholder:text-slate-500 transition-all focus:border-sky-500 focus:bg-white focus:outline-none focus:ring-4 focus:ring-sky-500/15"

  return (
    <section
      id="contact"
      className="relative w-full overflow-hidden bg-white pb-20 pt-24 sm:pb-24 roomy:flex roomy:min-h-screen roomy:flex-col roomy:justify-center roomy:pb-12 roomy:pt-24"
    >
      <div className="network-grid pointer-events-none absolute inset-0 opacity-80" aria-hidden="true" />
      <div
        className="pointer-events-none absolute -right-40 bottom-0 h-[460px] w-[460px] rounded-full bg-sky-200/50 blur-[130px]"
        aria-hidden="true"
      />

      <div className="relative z-10 mx-auto grid w-full max-w-[1400px] grid-cols-1 gap-8 px-5 sm:px-8 lg:grid-cols-12 lg:gap-10 roomy:gap-6">
        {/* Left: photo panel + direct contact hub */}
        <motion.div
          initial={{ opacity: 1, x: -16 }}
          whileInView={{ opacity: 1, x: 0 }}
          viewport={{ once: true, margin: "-60px" }}
          transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
          className="flex flex-col gap-5 lg:col-span-5 roomy:gap-3"
        >
          <div className="group relative h-[320px] overflow-hidden rounded-tile bg-navy-900 shadow-soft sm:h-[420px] lg:h-[480px] roomy:h-[min(54vh,480px)]">
            <Image
              src="/images/crops/contact_plant.webp"
              alt="STP Aeration Facility & Control Station"
              fill
              sizes="(max-width: 1024px) 100vw, 42vw"
              className="object-cover transition-transform duration-700 ease-out group-hover:scale-105"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-navy-950/85 via-navy-950/10 to-transparent" aria-hidden="true" />

            <div className="absolute left-4 top-4 inline-flex items-center gap-2 rounded-full border border-white/20 bg-navy-950/70 px-3.5 py-1.5 backdrop-blur-md sm:left-5 sm:top-5">
              <span className="relative flex h-2 w-2" aria-hidden="true">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-live-400 opacity-75" />
                <span className="relative inline-flex h-2 w-2 rounded-full bg-live-500" />
              </span>
              <span className="mono-label text-[11px] font-bold text-white sm:text-[11px]">
                STP RAPID ASSESSMENT DESK
              </span>
            </div>

            <div className="absolute inset-x-4 bottom-4 flex items-center justify-between gap-3 rounded-2xl border border-white/10 bg-navy-950/85 px-4 py-3 backdrop-blur-md sm:inset-x-5 sm:bottom-5">
              <span className="mono-label flex items-center gap-1.5 text-[11px] font-bold text-sky-300">
                <Clock className="h-3.5 w-3.5 text-sky-400" />
                24×7 OPERATIONS DESK
              </span>
              <span className="mono-label flex items-center gap-1.5 text-[11px] font-bold text-live-400">
                <ShieldCheck className="h-3.5 w-3.5" />
                CPCB / SPCB
              </span>
            </div>
          </div>

          {/* Glass info card */}
          <div className="glass-light rounded-panel p-5 shadow-soft sm:p-6 roomy:flex-1 roomy:p-6">
            <div className="flex items-center justify-between border-b border-navy-900/10 pb-4">
              <span className="mono-label flex items-center gap-2 text-[11px] font-bold text-sky-700 sm:text-[11px]">
                <Sparkles className="h-3.5 w-3.5 text-sky-600" />
                DIRECT OPERATIONS LINE
              </span>
              <span className="mono-label inline-flex items-center gap-1.5 rounded-full border border-live-500/25 bg-live-500/10 px-2.5 py-1 text-[11px] font-bold text-emerald-800">
                <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-live-500" />
                Active Now
              </span>
            </div>

            <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-1 xl:grid-cols-2">
              <a
                href={SITE.phoneHref}
                className="group flex items-center gap-3 rounded-2xl border border-navy-900/10 bg-white/70 p-3 transition-all duration-300 hover:-translate-y-0.5 hover:border-sky-300 hover:bg-white"
              >
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-sky-600 text-white shadow-soft transition-transform duration-300 group-hover:scale-110">
                  <Phone className="h-4 w-4" />
                </span>
                <span className="min-w-0">
                  <span className="block font-mono text-[11px] text-slate-600">Call Operations</span>
                  <span className="block truncate font-mono text-[13px] font-bold text-navy-900 group-hover:text-sky-700">
                    {SITE.phoneDisplay}
                  </span>
                </span>
              </a>

              <a
                href={`mailto:${SITE.email}`}
                className="group flex items-center gap-3 rounded-2xl border border-navy-900/10 bg-white/70 p-3 transition-all duration-300 hover:-translate-y-0.5 hover:border-sky-300 hover:bg-white"
              >
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-sky-600 text-white shadow-soft transition-transform duration-300 group-hover:scale-110">
                  <Mail className="h-4 w-4" />
                </span>
                <span className="min-w-0">
                  <span className="block font-mono text-[11px] text-slate-600">Official Email</span>
                  <span className="block truncate font-mono text-[13px] font-bold text-navy-900 group-hover:text-sky-700">
                    {SITE.email}
                  </span>
                </span>
              </a>
            </div>

            <a
              href={whatsappLink("Hello Nanneer Consultancy, I would like to discuss our STP")}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-3 flex items-center justify-center gap-2 rounded-2xl border border-emerald-300 bg-emerald-50 px-4 py-3 text-[13px] font-bold text-emerald-800 transition hover:bg-emerald-100"
            >
              <MessageSquare className="h-4 w-4" aria-hidden="true" />
              Chat on WhatsApp
            </a>

            <p className="mt-4 flex items-center gap-1.5 font-mono text-[11px] text-slate-500">
              <MapPin className="h-3 w-3 text-sky-600" />
              Headquarters: Chennai
            </p>
          </div>
        </motion.div>

        {/* Right: form card */}
        <motion.div
          initial={{ opacity: 1, x: 16 }}
          whileInView={{ opacity: 1, x: 0 }}
          viewport={{ once: true, margin: "-60px" }}
          transition={{ duration: 0.6, delay: 0.1, ease: [0.22, 1, 0.36, 1] }}
          className="lg:col-span-7"
        >
          <div className="relative flex h-full flex-col justify-between overflow-hidden rounded-tile border border-navy-900/10 bg-white p-6 shadow-float sm:p-9 lg:p-10 roomy:p-8">
            <AnimatePresence mode="wait">
              {isSubmitted ? (
                <motion.div
                  key="success"
                  initial={{ opacity: 0, scale: 0.96 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.96 }}
                  transition={{ type: "spring", stiffness: 300, damping: 25 }}
                  role="status"
                  className="my-auto space-y-5 py-12 text-center"
                >
                  <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full border border-live-500/30 bg-live-500/10 text-live-600">
                    <CheckCircle2 className="h-9 w-9 stroke-[2.5]" />
                  </div>
                  <h3 className="font-display text-2xl font-bold text-navy-900 sm:text-3xl">
                    Assessment Request Received!
                  </h3>
                  <p className="mx-auto max-w-md text-sm leading-relaxed text-slate-600">
                    Thank you. We will reply to{" "}
                    <span className="font-mono font-bold text-sky-700">{email}</span>
                    {" "}to review your{" "}
                    <span className="font-semibold text-navy-900">{buildingType}</span> requirements.
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      setIsSubmitted(false)
                      setName("")
                      setPhone("")
                      setEmail("")
                      setCapacity("")
                    }}
                    className="rounded-full bg-sky-600 px-8 py-3 text-xs font-bold text-white shadow-soft transition-all hover:-translate-y-0.5 hover:bg-sky-700"
                  >
                    Submit Another Inquiry
                  </button>
                </motion.div>
              ) : (
                <motion.form
                  key="form"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  onSubmit={handleSubmit}
                  className="space-y-6 roomy:flex roomy:h-full roomy:flex-col roomy:justify-between roomy:space-y-4"
                >
                  <div>
                    <SectionTag>RAPID STP ASSESSMENT &amp; AUDIT</SectionTag>
                    <h2 className="mt-5 font-display text-[clamp(1.9rem,3.4vw,2.9rem)] font-bold leading-[1.05] tracking-[-0.04em] text-navy-900 text-balance roomy:mt-3 roomy:text-[2rem]">
                      Is Your STP Performing{" "}
                      <span className="bg-gradient-to-r from-sky-700 to-cyan-600 bg-clip-text text-transparent">
                        at Its Best?
                      </span>
                    </h2>
                    <p className="mt-3 max-w-[52ch] text-[13px] leading-relaxed text-slate-600 sm:text-sm">
                      Connect with our engineering team to review water recovery, compliance, and
                      O&amp;M reliability.
                    </p>
                  </div>

                  {/* Name + phone */}
                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <div className="space-y-2">
                      <label htmlFor="contact-name" className="block text-sm font-bold text-navy-900">
                        Your Name <span className="text-[11px] font-normal text-slate-600">(optional)</span>
                      </label>
                      <input
                        id="contact-name"
                        type="text"
                        autoComplete="name"
                        maxLength={120}
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        className={fieldClass}
                      />
                    </div>
                    <div className="space-y-2">
                      <label htmlFor="contact-phone" className="block text-sm font-bold text-navy-900">
                        Phone <span className="text-[11px] font-normal text-slate-600">(optional)</span>
                      </label>
                      <input
                        id="contact-phone"
                        type="tel"
                        autoComplete="tel"
                        maxLength={30}
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        className={fieldClass}
                      />
                    </div>
                  </div>

                  {/* Work email */}
                  <div className="space-y-2">
                    <label htmlFor="work-email" className="block text-sm font-bold text-navy-900">
                      Your Work Email <span className="text-sky-600">*</span>
                    </label>
                    <div className="relative">
                      <Mail className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                      <input
                        id="work-email"
                        type="email"
                        autoComplete="email"
                        maxLength={200}
                        required
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="facility.manager@yourcompany.com"
                        className={`${fieldClass} pl-11 font-mono`}
                      />
                    </div>
                  </div>

                  {/* Building type chips */}
                  <fieldset className="space-y-2">
                    <legend className="flex items-center gap-2 text-sm font-bold text-navy-900">
                      <Building2 className="h-4 w-4 text-sky-600" />
                      Type of building
                    </legend>
                    <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                      {buildingOptions.map((opt) => {
                        const isSelected = buildingType === opt
                        return (
                          <button
                            key={opt}
                            type="button"
                            onClick={() => setBuildingType(opt)}
                            aria-pressed={isSelected}
                            className={`flex items-center gap-3 rounded-2xl border px-4 py-3 text-left text-sm transition-all duration-300 roomy:py-3.5 ${
                              isSelected
                                ? "border-sky-500 bg-sky-50 font-bold text-sky-900 shadow-soft"
                                : "border-navy-900/10 bg-ice-50/60 text-slate-700 hover:border-sky-300 hover:bg-white"
                            }`}
                          >
                            <span
                              className={`flex h-4 w-4 shrink-0 items-center justify-center rounded-full border ${
                                isSelected ? "border-sky-600 bg-sky-600" : "border-slate-300 bg-white"
                              }`}
                            >
                              {isSelected && <span className="h-1.5 w-1.5 rounded-full bg-white" />}
                            </span>
                            <span>{opt}</span>
                          </button>
                        )
                      })}
                    </div>
                  </fieldset>

                  {/* Capacity + priority */}
                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <div className="space-y-2">
                      <label htmlFor="capacity" className="flex items-center gap-2 text-sm font-bold text-navy-900">
                        <Gauge className="h-4 w-4 text-sky-600" />
                        STP capacity <span className="text-[11px] font-normal text-slate-600">(optional)</span>
                      </label>
                      <input
                        id="capacity"
                        type="text"
                        maxLength={60}
                        value={capacity}
                        onChange={(e) => setCapacity(e.target.value)}
                        placeholder="e.g. 250 KLD"
                        className={`${fieldClass} font-mono`}
                      />
                    </div>

                    <div className="space-y-2">
                      <label htmlFor="priority" className="flex items-center gap-2 text-sm font-bold text-navy-900">
                        <Sparkles className="h-4 w-4 text-sky-600" />
                        Priority area
                      </label>
                      <select
                        id="priority"
                        value={improvement}
                        onChange={(e) => setImprovement(e.target.value)}
                        className={`${fieldClass} cursor-pointer font-body`}
                      >
                        {improvementOptions.map((opt) => (
                          <option key={opt} value={opt}>
                            {opt}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  {/* Submit */}
                  <div className="pt-2">
                    {/* Honeypot: hidden from people, filled in by bots */}
                    <input
                      type="text"
                      name="website"
                      value={website}
                      onChange={(e) => setWebsite(e.target.value)}
                      tabIndex={-1}
                      autoComplete="off"
                      aria-hidden="true"
                      className="absolute -left-[9999px] h-0 w-0 opacity-0"
                    />
                    {submitError && (
                      <p role="alert" className="mb-3 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-800">
                        {submitError}
                      </p>
                    )}
                    <button
                      type="submit"
                      disabled={isSubmitting}
                      className="group relative inline-flex w-full items-center justify-center gap-2 overflow-hidden rounded-full bg-sky-700 px-6 py-4 font-display text-sm font-bold text-white shadow-soft transition-all duration-300 hover:-translate-y-0.5 hover:bg-sky-600 disabled:cursor-not-allowed disabled:opacity-75 sm:text-base"
                    >
                      {isSubmitting ? (
                        <>
                          <Loader2 className="h-5 w-5 animate-spin" />
                          <span>Submitting Assessment Request...</span>
                        </>
                      ) : (
                        <>
                          <span className="absolute inset-0 w-full -translate-x-full bg-gradient-to-r from-transparent via-white/20 to-transparent transition-transform duration-700 group-hover:translate-x-full" aria-hidden="true" />
                          <span className="relative flex items-center justify-center gap-2">
                            <span>Request Technical STP Assessment</span>
                            <ArrowRight className="h-4 w-4 shrink-0 stroke-[2.5] transition-transform duration-300 group-hover:translate-x-1.5" />
                          </span>
                        </>
                      )}
                    </button>
                  </div>
                </motion.form>
              )}
            </AnimatePresence>
          </div>
        </motion.div>
      </div>
    </section>
  )
}
