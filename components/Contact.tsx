"use client"

import { Check, CircleAlert, Mail, Phone } from "lucide-react"
import { useEffect, useRef, useState } from "react"
import { send, value } from "@/lib/send"
import { LEAD_EVENT, PLANTS, SITE, type Lead } from "@/lib/site"

const KIND = { STP: "Sewage", ETP: "Effluent", WTP: "Water", "More than one": "plants" }
/** Same rule as the contact route. */
const EMAIL = /^[^\s@<>"]+@[^\s@<>"]+\.[^\s@<>"]+$/

/** A short form beside one large picture, from edge to edge. Only the email is required. */
export function Contact() {
  const done = useRef<HTMLHeadingElement>(null)
  const [state, setState] = useState<"idle" | "sending" | "sent">("idle")
  const [error, setError] = useState("")
  const [sentTo, setSentTo] = useState("")
  const [email, setEmail] = useState("")
  const [checked, setChecked] = useState(false)
  const good = EMAIL.test(email.trim())
  const wrong = checked && !good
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
    if (!good) { setChecked(true); f.querySelector<HTMLInputElement>("[name=email]")?.focus(); return }
    setState("sending")
    setError("")
    const problem = await send({
      type: "assessment", service: lead.service, improvement: lead.improvement ?? "", email: email.trim(),
      name: value(f, "name"), phone: value(f, "phone"), message: value(f, "message"), website: value(f, "website"),
    })
    if (problem) { setError(problem); setState("idle"); return }
    setSentTo(email.trim())
    setChecked(false)
    setState("sent")
  }

  return (
    <section id="contact" aria-labelledby="contact-title" className="contact">
      <div className="contact-form">
        <h2 id="contact-title" className="title"><span>Talk to an engineer</span> <span>about your plant.</span></h2>
        <address>
          <a href={SITE.phoneHref}><Phone aria-hidden size={20} />{SITE.phoneDisplay}</a>
          <a href={`mailto:${SITE.email}`}><Mail aria-hidden size={20} />{SITE.email}</a>
        </address>
        {state === "sent" ? (
          <div className="contact-done">
            <Check aria-hidden size={56} strokeWidth={3} />
            <h3 ref={done} tabIndex={-1}>Request received</h3>
            <p>Thank you. Our engineers will reply to <strong>{sentTo}</strong>.</p>
            <button type="button" className="btn" onClick={() => setState("idle")}>Send another request</button>
          </div>
        ) : (
          <form noValidate onSubmit={submit} aria-label="Request a plant assessment">
            <fieldset>
              <legend>Which plant do you need help with?</legend>
              <div>
                {PLANTS.map((p) => (
                  <label key={p}>
                    <input type="radio" name="service" value={p} checked={lead.service === p} onChange={() => setLead({ ...lead, service: p })} className="sr-only" />
                    <strong>{p === "More than one" ? "Several" : p}</strong> <small>{KIND[p]}</small>
                  </label>
                ))}
              </div>
            </fieldset>
            <div>
              <label htmlFor="c-email">Work email</label>
              <div className="relative">
                <input id="c-email" name="email" type="email" inputMode="email" required maxLength={200} autoComplete="email" placeholder="name@company.com" value={email} onChange={(e) => setEmail(e.target.value)} onBlur={() => { if (email.trim()) setChecked(true) }} aria-invalid={wrong} aria-describedby={wrong ? "c-email-wrong" : undefined} />
                {good && <Check aria-hidden size={22} strokeWidth={3} className="pointer-events-none absolute top-1/2 right-3.5 -translate-y-1/2 text-brand" />}
              </div>
              {wrong && <p id="c-email-wrong" role="alert" className="contact-wrong"><CircleAlert aria-hidden size={18} className="shrink-0" />{email.trim() ? "Check the email address, for example name@company.com" : "Enter your email so we can reply"}</p>}
            </div>
            <div className="grid grid-cols-2 gap-x-3.5">
              <div><label htmlFor="c-name">Name <small>optional</small></label><input id="c-name" name="name" maxLength={120} autoComplete="name" /></div>
              <div><label htmlFor="c-phone">Phone <small>optional</small></label><input id="c-phone" name="phone" type="tel" maxLength={30} autoComplete="tel" /></div>
            </div>
            <div><label htmlFor="c-message">Message <small>optional</small></label><textarea id="c-message" name="message" rows={3} maxLength={2000} placeholder="Tell us about your plant" /></div>
            {/* Honeypot: hidden from people, filled in by bots */}
            <input type="text" name="website" tabIndex={-1} autoComplete="off" aria-hidden="true" className="absolute -left-[9999px] size-0 opacity-0" />
            <button type="submit" className="btn" aria-disabled={state === "sending"}>{state === "sending" ? "Sending…" : "Submit request"}</button>
            <p role="alert" className="contact-wrong">{error}</p>
          </form>
        )}
      </div>
      <picture className="contact-view">
        <source media="(max-width: 47.99rem)" srcSet="/images/services/etp-2-phone.webp" />
        <img src="/images/services/etp-2.webp" alt="Blue water pumps at a treatment plant" loading="lazy" decoding="async" />
      </picture>
    </section>
  )
}
