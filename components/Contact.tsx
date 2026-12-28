"use client"

import { useEffect, useRef, useState } from "react"
import { send, value } from "@/lib/send"
import { BUILDINGS, CONTACT_READY, LEAD_EVENT, PLANTS, PRIORITIES, SITE, whatsappLink, type Lead } from "@/lib/site"
import { Rows } from "./Rows"

export function Contact() {
  const form = useRef<HTMLFormElement>(null)
  const done = useRef<HTMLHeadingElement>(null)
  const [state, setState] = useState<"idle" | "sending" | "sent">("idle")
  const [error, setError] = useState("")
  const [sentTo, setSentTo] = useState("")
  const [lead, setLead] = useState<Required<Lead>>({ service: "STP", capacity: "", improvement: PRIORITIES[0] })

  useEffect(() => {
    const fill = (e: Event) => setLead((now) => ({ ...now, ...(e as CustomEvent<Lead>).detail }))
    window.addEventListener(LEAD_EVENT, fill)
    return () => window.removeEventListener(LEAD_EVENT, fill)
  }, [])
  useEffect(() => { if (state === "sent") done.current?.focus() }, [state])

  const submit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    if (state === "sending") return
    const f = e.currentTarget
    const email = value(f, "email")
    setState("sending")
    setError("")
    const problem = await send({
      type: "assessment", name: value(f, "name"), phone: value(f, "phone"), website: value(f, "website"), email, service: value(f, "service"),
      buildingType: value(f, "buildingType"), capacity: value(f, "capacity") || "Not specified", improvement: value(f, "improvement"),
    })
    if (problem) { setError(problem); setState("idle"); return }
    setSentTo(email)
    setState("sent")
  }

  return (
    <section id="contact" aria-labelledby="contact-title" className="screen contact relative overflow-hidden bg-clear">
      <Rows />
      <div className="shell relative grid gap-4 lg:grid-cols-[5fr_7fr] lg:items-center lg:gap-16">
        <div>
          <h2 id="contact-title" className="title text-[clamp(1.6rem,min(4.2vw,8.4svh),4.8rem)] max-sm:text-[min(1.6rem,6.3vw)]">Is your plant performing at its best?</h2>
          <p className="mt-2 max-w-[29em] leading-snug font-medium max-sm:hidden lg:mt-5 lg:text-xl">Tell us about it. Our engineers will review it with you.</p>
          {CONTACT_READY && (
            <ul className="mt-8 grid justify-items-start gap-1 text-lg font-semibold [&_a]:inline-block [&_a]:py-1.5 [&_a]:underline [&_a]:decoration-2 [&_a]:underline-offset-4">
              <li><a href={SITE.phoneHref}>{SITE.phoneDisplay}</a></li>
              <li><a href={`mailto:${SITE.email}`}>{SITE.email}</a></li>
              <li><a href={whatsappLink("Hello Nanneer Consultancy, I would like to discuss our treatment plant")} target="_blank" rel="noopener noreferrer">Chat on WhatsApp</a></li>
            </ul>
          )}
        </div>

        {state === "sent" ? (
          <div className="self-start border-2 border-ink bg-paper p-7 lg:p-12">
            <h3 ref={done} tabIndex={-1} className="title text-3xl outline-none lg:text-4xl">Request received</h3>
            <p className="mt-4 text-lg">Thank you. We will reply to <strong className="break-words">{sentTo}</strong>.</p>
            <button type="button" className="btn btn-line mt-8" onClick={() => setState("idle")}>Send another</button>
          </div>
        ) : (
          <form ref={form} onSubmit={submit} className="grid grid-cols-2 gap-x-3 gap-y-[clamp(0.5rem,1.6svh,1.1rem)] border-2 border-ink bg-paper p-3.5 sm:gap-x-5 sm:p-[clamp(1.1rem,3.2svh,2.25rem)]">
            <fieldset className="col-span-2">
              <legend className="mb-0.5 text-[0.95rem] font-semibold">Which plant?</legend>
              <div className="grid grid-cols-4 gap-1.5 sm:gap-2">
                {PLANTS.map((b) => (
                  <label key={b} className="flex min-h-11 cursor-pointer items-center gap-2 border-2 border-line px-1.5 py-1 max-sm:justify-center max-sm:text-center max-sm:text-sm sm:gap-3 sm:px-3 leading-tight transition-colors has-checked:border-brand has-checked:bg-clear has-checked:font-semibold has-focus-visible:outline-3 has-focus-visible:outline-offset-2 has-focus-visible:outline-ink">
                    <input type="radio" name="service" value={b} checked={lead.service === b} onChange={() => setLead({ ...lead, service: b })} className="size-5 shrink-0 accent-brand outline-none max-sm:sr-only" />{b}
                  </label>
                ))}
              </div>
            </fieldset>
            <label className="max-sm:col-span-2"><span className="mb-0.5 block text-[0.95rem] font-semibold">Work email</span><input name="email" type="email" required maxLength={200} autoComplete="email" className="field" /></label>
            <label><span className="mb-0.5 block text-[0.95rem] font-semibold">Name <span className="font-normal text-muted max-sm:hidden">(optional)</span></span><input name="name" maxLength={120} autoComplete="name" className="field" /></label>
            <label><span className="mb-0.5 block text-[0.95rem] font-semibold">Phone <span className="font-normal text-muted max-sm:hidden">(optional)</span></span><input name="phone" type="tel" maxLength={30} autoComplete="tel" className="field" /></label>
            <label className="max-sm:col-span-2"><span className="mb-0.5 block text-[0.95rem] font-semibold">Type of site</span>
              <select name="buildingType" className="field">{[...BUILDINGS, "Factory / Industrial Unit"].map((b) => <option key={b}>{b}</option>)}</select>
            </label>
            <label className="max-sm:hidden"><span className="mb-0.5 block text-[0.95rem] font-semibold">Plant capacity <span className="font-normal text-muted max-sm:hidden">(optional)</span></span><input name="capacity" maxLength={60} placeholder="e.g. 250 KLD" value={lead.capacity} onChange={(e) => setLead({ ...lead, capacity: e.target.value })} className="field placeholder:text-muted" /></label>
            <label className="max-sm:col-span-2"><span className="mb-0.5 block text-[0.95rem] font-semibold">What matters most</span>
              <select name="improvement" value={lead.improvement} onChange={(e) => setLead({ ...lead, improvement: e.target.value as (typeof PRIORITIES)[number] })} className="field">{PRIORITIES.map((o) => <option key={o}>{o}</option>)}</select>
            </label>
            {/* Honeypot: hidden from people, filled in by bots */}
            <input type="text" name="website" tabIndex={-1} autoComplete="off" aria-hidden="true" className="absolute -left-[9999px] size-0 opacity-0" />
            <div className="col-span-2">
              <button type="submit" className="btn w-full bg-brand text-lg text-white hover:bg-ink" aria-disabled={state === "sending"}>{state === "sending" ? "Sending…" : "Request an assessment"}</button>
              <p role="alert" className="mt-3 font-semibold empty:hidden">{error}</p>
            </div>
          </form>
        )}
      </div>
    </section>
  )
}
