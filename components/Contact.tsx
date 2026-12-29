"use client"

import { Check, ChevronDown, CircleAlert } from "lucide-react"
import { useEffect, useRef, useState } from "react"
import { send, value } from "@/lib/send"
import { ADDRESS, BUILDINGS, LEAD_EVENT, PLANTS, SITE, type Lead } from "@/lib/site"

const SITES = [...BUILDINGS, "Factory / Industrial Unit"]
const KIND = { STP: "Sewage", ETP: "Effluent", WTP: "Water", "More than one": "plants" }
/** Same rule as the contact route. */
const EMAIL = /^[^\s@<>"]+@[^\s@<>"]+\.[^\s@<>"]+$/
const LABEL = "mb-1.5 block leading-tight font-semibold"
const FIELD = "block h-[clamp(2.9rem,6.8svh,3.25rem)] w-full border-2 border-muted/75 bg-white px-3.5 text-[1.0625rem] text-ink transition-colors placeholder:text-muted hover:border-ink focus:border-brand"

/** The closing screen returns to the plant at night: the words and direct contact details beside it, a white form card with plain labels and roomy fields. Only the email is required. */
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
      name: value(f, "name"), phone: value(f, "phone"), buildingType: value(f, "buildingType"), website: value(f, "website"),
    })
    if (problem) { setError(problem); setState("idle"); return }
    setSentTo(email.trim())
    setChecked(false)
    setState("sent")
  }

  return (
    <section id="contact" aria-labelledby="contact-title" className="contact on-dark">
      <div className="contact-scene">
        <picture><source media="(max-width: 63.99rem) and (orientation: portrait)" srcSet="/films/plant-tall.webp" /><img src="/films/plant-wide.webp" alt="" decoding="async" /></picture>
        <h2 id="contact-title" className="title"><span>Talk to an engineer</span> <span>about your plant.</span></h2>
      </div>
      <address className="reach">
        <p><span>Phone</span><a href={SITE.phoneHref}>{SITE.phoneDisplay}</a></p>
        <p><span>Email</span><a href={`mailto:${SITE.email}`}>{SITE.email}</a></p>
        <p><span>Headquarters</span>{ADDRESS}</p>
      </address>
      <div className="contact-form">
        {state === "sent" ? (
          <div className="py-6">
            <span className="grid size-14 place-items-center bg-clear"><Check aria-hidden size={30} strokeWidth={3} /></span>
            <h3 ref={done} tabIndex={-1} className="mt-5 text-3xl leading-tight font-bold outline-none">Request received</h3>
            <p className="mt-3 text-lg">Thank you. Our engineers will reply to <strong className="break-words">{sentTo}</strong>.</p>
            <button type="button" className="btn mt-7 bg-brand text-white" onClick={() => setState("idle")}>Send another request</button>
          </div>
        ) : (
          <form noValidate onSubmit={submit} aria-labelledby="form-title" className="grid grid-cols-2 gap-x-4 gap-y-[clamp(0.75rem,2.1svh,1.15rem)]">
            <div className="col-span-2">
              <h3 id="form-title" className="text-2xl leading-tight font-bold">Request a plant assessment</h3>
              <p className="mt-1 leading-snug text-muted">Only your email is required.</p>
            </div>
            <fieldset className="col-span-2">
              <legend className={LABEL}>Which plant do you need help with?</legend>
              <div className="grid grid-cols-4 gap-2">
                {PLANTS.map((p) => (
                  <label key={p} className="relative flex min-h-[clamp(3.25rem,8.4svh,4rem)] cursor-pointer flex-col items-center justify-center border-2 border-muted/75 px-1 text-center transition-colors hover:border-ink has-checked:border-brand has-checked:bg-brand has-checked:text-white has-focus-visible:outline-3 has-focus-visible:outline-offset-2 has-focus-visible:outline-ink">
                    <input type="radio" name="service" value={p} checked={lead.service === p} onChange={() => setLead({ ...lead, service: p })} className="sr-only" />
                    <span className="text-[clamp(1rem,4.4vw,1.125rem)] leading-tight font-bold">{p === "More than one" ? "Several" : p}</span><span className="text-sm leading-tight">{KIND[p]}</span>
                  </label>
                ))}
              </div>
            </fieldset>
            <div className="col-span-2">
              <label htmlFor="c-email" className={LABEL}>Work email</label>
              <div className="relative">
                <input id="c-email" name="email" type="email" inputMode="email" required maxLength={200} autoComplete="email" placeholder="name@company.com" value={email} onChange={(e) => setEmail(e.target.value)} onBlur={() => { if (email.trim()) setChecked(true) }} aria-invalid={wrong} aria-describedby={wrong ? "c-email-wrong" : undefined} className={`${FIELD} pr-11 aria-invalid:border-[#b3261e]`} />
                {good && <Check aria-hidden size={22} strokeWidth={3} className="pointer-events-none absolute top-1/2 right-3.5 -translate-y-1/2 text-brand" />}
              </div>
              {wrong && <p id="c-email-wrong" role="alert" className="mt-1.5 flex items-center gap-1.5 leading-tight font-medium text-[#b3261e]"><CircleAlert aria-hidden size={18} className="shrink-0" />{email.trim() ? "Check the email address, for example name@company.com" : "Enter your email so we can reply"}</p>}
            </div>
            <label className="min-w-0"><span className={LABEL}>Name</span><input name="name" maxLength={120} autoComplete="name" className={FIELD} /></label>
            <label className="min-w-0"><span className={LABEL}>Phone</span><input name="phone" type="tel" maxLength={30} autoComplete="tel" className={FIELD} /></label>
            <label className="relative col-span-2"><span className={LABEL}>Type of site</span><select name="buildingType" defaultValue="" className={`${FIELD} appearance-none pr-11 text-ellipsis`}><option value="">Choose a site</option>{SITES.map((s) => <option key={s}>{s}</option>)}</select><ChevronDown aria-hidden size={22} className="pointer-events-none absolute right-3.5 bottom-[clamp(0.75rem,1.7svh,0.95rem)]" /></label>
            {/* Honeypot: hidden from people, filled in by bots */}
            <input type="text" name="website" tabIndex={-1} autoComplete="off" aria-hidden="true" className="absolute -left-[9999px] size-0 opacity-0" />
            <button type="submit" className="btn col-span-2 mt-1 bg-brand text-lg text-white" aria-disabled={state === "sending"}>{state === "sending" ? "Sending…" : "Submit request"}</button>
            <p role="alert" className="col-span-2 leading-snug font-semibold text-[#b3261e] empty:hidden">{error}</p>
          </form>
        )}
      </div>
    </section>
  )
}
