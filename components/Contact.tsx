"use client"

import { ChevronDown } from "lucide-react"
import { useEffect, useRef, useState } from "react"
import { send, value } from "@/lib/send"
import { ADDRESS, BUILDINGS, CONTACT_READY, LEAD_EVENT, PLANTS, SITE, type Lead } from "@/lib/site"

const SITES = [...BUILDINGS, "Factory / Industrial Unit"]

/** The closing screen returns to the plant at night: the words and direct contact details beside it, a short form on the dark. */
export function Contact() {
  const done = useRef<HTMLHeadingElement>(null)
  const [state, setState] = useState<"idle" | "sending" | "sent">("idle")
  const [error, setError] = useState("")
  const [sentTo, setSentTo] = useState("")
  const [lead, setLead] = useState<Lead>({ service: "STP" })

  useEffect(() => {
    const fill = (e: Event) => setLead((e as CustomEvent<Lead>).detail)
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
      type: "assessment", service: lead.service, improvement: lead.improvement ?? "", email,
      name: value(f, "name"), phone: value(f, "phone"), buildingType: value(f, "buildingType"), website: value(f, "website"),
    })
    if (problem) { setError(problem); setState("idle"); return }
    setSentTo(email)
    setState("sent")
  }

  return (
    <section id="contact" aria-labelledby="contact-title" className="contact on-dark">
      <div className="contact-scene">
        <picture><source media="(max-width: 63.99rem) and (orientation: portrait)" srcSet="/films/plant-tall.webp" /><img src="/films/plant-wide.webp" alt="" decoding="async" /></picture>
        <h2 id="contact-title" className="title"><span>Talk to an engineer</span> <span>about your plant.</span></h2>
      </div>
      <address className="reach">
        {CONTACT_READY && (
          <>
            <p><span>Phone</span><a href={SITE.phoneHref}>{SITE.phoneDisplay}</a></p>
            <p><span>Email</span><a href={`mailto:${SITE.email}`}>{SITE.email}</a></p>
          </>
        )}
        <p><span>Headquarters</span>{ADDRESS}</p>
      </address>
      <div className="contact-form">
        {state === "sent" ? (
          <div>
            <h3 ref={done} tabIndex={-1} className="title text-[clamp(1.5rem,2.4vw,2.6rem)] outline-none">Request received</h3>
            <p className="mt-4 text-lg">Thank you. Our engineers will reply to <strong className="break-words">{sentTo}</strong>.</p>
            <button type="button" className="btn btn-line mt-8" onClick={() => setState("idle")}>Send another request</button>
          </div>
        ) : (
          <form onSubmit={submit} aria-labelledby="form-title" className="grid grid-cols-2 gap-2 sm:gap-3">
            <h3 id="form-title" className="col-span-2 text-xl leading-tight font-bold sm:mb-1 lg:text-2xl">Request a plant assessment</h3>
            <fieldset className="col-span-2">
              <legend className="sr-only">Which plant?</legend>
              <div className="picks">
                {PLANTS.map((p) => <label key={p}><input type="radio" name="service" value={p} checked={lead.service === p} onChange={() => setLead({ ...lead, service: p })} className="sr-only" />{p}</label>)}
              </div>
            </fieldset>
            <label className="cell col-span-2"><span>Site</span><select name="buildingType">{SITES.map((s) => <option key={s}>{s}</option>)}</select><ChevronDown aria-hidden size={22} /></label>
            <label className="cell col-span-2"><span>Work email</span><input name="email" type="email" required maxLength={200} autoComplete="email" placeholder="name@company.com" /></label>
            <label className="cell"><span>Name (optional)</span><input name="name" maxLength={120} autoComplete="name" /></label>
            <label className="cell"><span>Phone (optional)</span><input name="phone" type="tel" maxLength={30} autoComplete="tel" /></label>
            {/* Honeypot: hidden from people, filled in by bots */}
            <input type="text" name="website" tabIndex={-1} autoComplete="off" aria-hidden="true" className="absolute -left-[9999px] size-0 opacity-0" />
            <button type="submit" className="btn col-span-2 bg-brand text-lg text-white" aria-disabled={state === "sending"}>{state === "sending" ? "Sending…" : "Submit request"}</button>
            <p role="alert" className="col-span-2 leading-snug font-semibold empty:hidden">{error}</p>
          </form>
        )}
      </div>
    </section>
  )
}
