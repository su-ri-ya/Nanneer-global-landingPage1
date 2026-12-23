import React from "react"
import { ChevronDown } from "lucide-react"
import { SectionTag } from "@/components/ui/SectionTag"
import { FAQS } from "@/lib/faq"

export function Faq() {
  return (
    <section id="faq" className="relative w-full overflow-hidden bg-white pb-8 pt-20 sm:pt-24">
      <div className="network-grid pointer-events-none absolute inset-0" aria-hidden="true" />
      <div className="relative z-10 mx-auto w-full max-w-4xl px-5 sm:px-8">
        <div className="text-center">
          <SectionTag className="mx-auto">COMMON QUESTIONS</SectionTag>
          <h2 className="mt-5 font-display text-[clamp(2rem,4vw,3rem)] font-bold leading-[1.05] tracking-[-0.045em] text-navy-900 text-balance">
            STP Operations, Answered.
          </h2>
        </div>

        <div className="mt-10 space-y-3">
          {FAQS.map((faq) => (
            <details
              key={faq.question}
              className="group rounded-2xl border border-navy-900/10 bg-white/90 shadow-soft transition-colors open:border-sky-300"
            >
              <summary className="flex cursor-pointer list-none items-center justify-between gap-4 rounded-2xl px-5 py-4 [&::-webkit-details-marker]:hidden">
                <h3 className="font-display text-[15px] font-bold text-navy-900 sm:text-base">
                  {faq.question}
                </h3>
                <ChevronDown
                  className="h-4 w-4 shrink-0 text-sky-700 transition-transform duration-300 group-open:rotate-180"
                  aria-hidden="true"
                />
              </summary>
              <p className="px-5 pb-5 text-sm leading-[1.8] text-slate-600">{faq.answer}</p>
            </details>
          ))}
        </div>
      </div>
    </section>
  )
}
