"use client"

import React, { useState, useEffect, useRef } from "react"
import { motion, AnimatePresence } from "framer-motion"
import {
  X,
  Mail,
  User,
  FileText,
  CheckCircle2,
  ArrowRight,
  ShieldCheck,
  Lock,
  MessageSquare,
  Loader2,
} from "lucide-react"

import { SITE, whatsappLink } from "@/lib/site"
import { useDialogFocus } from "@/lib/useDialogFocus"

interface ReportModalProps {
  isOpen: boolean
  onClose: () => void
}

export function ReportModal({ isOpen, onClose }: ReportModalProps) {
  const [name, setName] = useState("")
  const [email, setEmail] = useState("")
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [submitError, setSubmitError] = useState<string | null>(null)
  const [isSubmitted, setIsSubmitted] = useState(false)
  const [website, setWebsite] = useState("")
  const dialogRef = useRef<HTMLDivElement>(null)
  useDialogFocus(isOpen, dialogRef)

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose()
    }
    if (isOpen) {
      window.addEventListener("keydown", handleKeyDown)
      document.body.style.overflow = "hidden"
    }
    return () => {
      window.removeEventListener("keydown", handleKeyDown)
      document.body.style.overflow = ""
    }
  }, [isOpen, onClose])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!email || !name || isSubmitting) return

    setIsSubmitting(true)
    setSubmitError(null)

    try {
      const response = await fetch("/api/contact", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          type: "report",
          name,
          email,
          website,
        }),
      })

      const data = await response.json()
      if (data.success) {
        setIsSubmitted(true)
      } else {
        setSubmitError(data.error || "Failed to submit request. Please try again.")
      }
    } catch {
      setSubmitError(`We could not send your request. Please try again or call ${SITE.phoneDisplay}.`)
    } finally {
      setIsSubmitting(false)
    }
  }

  const handleReset = () => {
    setIsSubmitted(false)
    setIsSubmitting(false)
    setSubmitError(null)
    setName("")
    setEmail("")
    onClose()
  }

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-[70] flex items-center justify-center p-4 sm:p-6 overflow-y-auto">
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            onClick={onClose}
            className="fixed inset-0 bg-navy-950/35 backdrop-blur-md"
          />

          {/* Modal Container */}
          <motion.div
            ref={dialogRef}
            role="dialog"
            aria-modal="true"
            aria-labelledby="report-modal-title"
            tabIndex={-1}
            initial={{ opacity: 0, scale: 0.95, y: 15 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 15 }}
            transition={{ duration: 0.25, ease: "easeOut" }}
            className="relative z-10 my-auto flex max-h-[92dvh] w-full max-w-lg flex-col outline-none overflow-hidden rounded-tile border border-navy-900/10 bg-white text-slate-800 shadow-float"
          >
            {/* Header: Executive Deep Navy */}
            <div className="relative flex shrink-0 items-start justify-between border-b border-navy-900/10 bg-ice-50 p-4 text-navy-900 sm:p-6">
              <div className="flex items-start gap-3 sm:gap-3.5">
                <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-xl bg-white border border-sky-200/70 flex items-center justify-center text-sky-700 shrink-0 shadow-soft mt-0.5">
                  <FileText className="w-4 h-4 sm:w-5 sm:h-5" />
                </div>
                <div>
                  <div className="flex items-center gap-2 mb-1">
                    <span className="inline-flex items-center gap-1 text-[11px] font-mono font-bold px-2 py-0.5 rounded-full bg-sky-100 border border-sky-200 text-sky-700 uppercase tracking-wider">
                      <Lock className="w-2.5 h-2.5" />
                      Confidential Sample
                    </span>
                  </div>
                  <h2 id="report-modal-title" className="font-display text-base sm:text-xl font-bold text-navy-900 tracking-tight leading-snug">
                    Request Sample Performance Report
                  </h2>
                </div>
              </div>

              <button
                type="button"
                onClick={onClose}
                aria-label="Close modal"
                className="p-2.5 rounded-xl text-slate-600 hover:text-navy-900 hover:bg-ice-100 transition shrink-0 ml-2 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Modal Body */}
            <div className="p-4 sm:p-6 overflow-y-auto">
              <AnimatePresence mode="wait">
                {isSubmitted ? (
                  <motion.div
                    key="success"
                    initial={{ opacity: 0, scale: 0.95 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.95 }}
                    className="py-6 text-center space-y-3.5"
                  >
                    <div className="w-14 h-14 rounded-full bg-emerald-50 border border-emerald-300 text-emerald-600 flex items-center justify-center mx-auto shadow-sm">
                      <CheckCircle2 className="w-8 h-8 stroke-[2.5]" />
                    </div>
                    <h3 className="font-display text-xl sm:text-2xl font-black text-[#0B2545]">
                      Report Request Received!
                    </h3>
                    <p className="text-xs sm:text-sm text-slate-600 max-w-sm mx-auto leading-relaxed">
                      Thank you{name ? `, ${name}` : ""}. We have received your request.
                      The sample performance report will be sent to{" "}
                      <span className="font-mono font-bold text-sky-700">{email}</span>.
                    </p>

                    <div className="bg-slate-50 border border-slate-200 rounded-xl p-3 text-[11px] text-slate-500 font-mono text-left max-w-sm mx-auto space-y-1">
                      <div className="flex items-center gap-1.5 text-slate-700 font-bold">
                        <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
                        Verification Notice:
                      </div>
                      <p>
                        To protect proprietary operational benchmarks, our team verifies incoming requests. We will be in touch once your request is reviewed.
                      </p>
                    </div>

                    <div className="pt-2 flex flex-col sm:flex-row items-center justify-center gap-2">
                      <a
                        href={whatsappLink("Hello Nanneer Consultancy, I just requested the sample STP report from my work email")}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="w-full sm:w-auto px-4 py-2.5 rounded-full bg-emerald-50 hover:bg-emerald-100 border border-emerald-300 text-emerald-800 text-xs font-bold transition flex items-center justify-center gap-1.5"
                      >
                        <MessageSquare className="w-3.5 h-3.5 text-emerald-600 fill-current" />
                        <span>Follow up on WhatsApp</span>
                      </a>
                      <button
                        type="button"
                        onClick={handleReset}
                        className="w-full sm:w-auto px-5 py-2.5 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold transition cursor-pointer"
                      >
                        Done
                      </button>
                    </div>
                  </motion.div>
                ) : (
                  <motion.form
                    key="form"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    onSubmit={handleSubmit}
                    className="space-y-4"
                  >
                    {/* 1. Work Email (Required) */}
                    <div className="space-y-1">
                      <label htmlFor="report-email" className="text-xs font-bold text-[#0B2545] flex items-center justify-between">
                        <span>
                          Work Email Address <span className="text-sky-600">*</span>
                        </span>
                        <span className="font-mono font-normal text-[11px] text-slate-500">
                          Report will be sent here
                        </span>
                      </label>
                      <div className="relative">
                        <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
                          <Mail className="w-4 h-4" />
                        </div>
                        <input
                          id="report-email"
                          type="email"
                          autoComplete="email"
                          maxLength={200}
                          required
                          value={email}
                          onChange={(e) => setEmail(e.target.value)}
                          placeholder="facility.head@techpark.com"
                          className="w-full pl-9 pr-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-base sm:text-sm text-[#0B2545] placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-sky-500/20 focus:border-sky-500 focus:bg-white transition font-mono shadow-2xs"
                        />
                      </div>
                    </div>

                    {/* 2. Full Name (Required, Full Width) */}
                    <div className="space-y-1">
                      <label htmlFor="report-name" className="block text-xs font-bold text-[#0B2545]">
                        Your Name <span className="text-sky-600">*</span>
                      </label>
                      <div className="relative">
                        <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
                          <User className="w-4 h-4" />
                        </div>
                        <input
                          id="report-name"
                          type="text"
                          autoComplete="name"
                          maxLength={120}
                          required
                          value={name}
                          onChange={(e) => setName(e.target.value)}
                          placeholder="e.g. Rajesh Kumar"
                          className="w-full pl-9 pr-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-base sm:text-sm text-[#0B2545] placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-sky-500/20 focus:border-sky-500 focus:bg-white transition shadow-2xs"
                        />
                      </div>
                    </div>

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

                    {/* Submit CTA Button */}
                    <div className="pt-2">
                      <button
                        type="submit"
                        disabled={isSubmitting}
                        className="w-full py-3 rounded-full bg-sky-700 hover:bg-sky-600 disabled:opacity-75 disabled:cursor-not-allowed text-white font-display font-bold text-xs sm:text-sm flex items-center justify-center gap-2 transition-all duration-200 shadow-md shadow-sky-600/25 hover:shadow-sky-600/40 hover:-translate-y-0.5 active:translate-y-0 cursor-pointer"
                      >
                        {isSubmitting ? (
                          <>
                            <Loader2 className="w-4 h-4 animate-spin" />
                            <span>Sending Request...</span>
                          </>
                        ) : (
                          <>
                            <span>Send Me Sample Performance Report</span>
                            <ArrowRight className="w-4 h-4 stroke-[2.5]" />
                          </>
                        )}
                      </button>

                      {submitError && (
                        <p role="alert" className="text-xs text-rose-700 text-center mt-2 font-medium">
                          {submitError}
                        </p>
                      )}
                    </div>
                  </motion.form>
                )}
              </AnimatePresence>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  )
}
