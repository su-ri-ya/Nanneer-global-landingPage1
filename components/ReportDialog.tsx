"use client"

import { X } from "lucide-react"
import { useEffect, useRef, useState, type ReactNode } from "react"
import { send, value } from "@/lib/send"
import { REPORT_EVENT, type Lead } from "@/lib/site"

export function ReportButton({ plant = "STP", className, children }: { plant?: Lead["service"]; className: string; children: ReactNode }) {
  return <button type="button" aria-haspopup="dialog" className={`btn ${className}`} onClick={() => window.dispatchEvent(new CustomEvent(REPORT_EVENT, { detail: plant }))}>{children}</button>
}

export function ReportDialog() {
  const box = useRef<HTMLDialogElement>(null)
  const [state, setState] = useState<"idle" | "sending" | "sent">("idle")
  const [error, setError] = useState("")
  const [plant, setPlant] = useState<Lead["service"]>("STP")
  const [sentTo, setSentTo] = useState("")
  useEffect(() => {
    const open = (e: Event) => { setPlant((e as CustomEvent<Lead["service"]>).detail); setState("idle"); setError(""); box.current?.showModal() }
    window.addEventListener(REPORT_EVENT, open)
    return () => window.removeEventListener(REPORT_EVENT, open)
  }, [])

  const submit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    if (state === "sending") return
    const f = e.currentTarget
    const email = value(f, "email")
    setState("sending")
    setError("")
    const problem = await send({ type: "report", service: plant, name: value(f, "name"), email, website: value(f, "website") })
    if (problem) { setError(problem); setState("idle"); return }
    setSentTo(email)
    setState("sent")
  }

  return (
    <dialog ref={box} aria-labelledby="report-title" onClick={(e) => e.target === box.current && box.current?.close()} className="w-[min(36rem,calc(100vw-2rem))] bg-paper">
      <div className="p-6 sm:p-10">
        <div className="flex items-start justify-between gap-4">
          <h2 id="report-title" className="title text-[clamp(1.5rem,4vw,2.3rem)]">{state === "sent" ? "Request received" : "Request a sample report"}</h2>
          <button type="button" aria-label="Close" onClick={() => box.current?.close()} className="-mt-1 -mr-2 grid size-11 shrink-0 place-items-center hover:bg-ink hover:text-white"><X aria-hidden /></button>
        </div>
        {state === "sent" ? (
          <div role="status"><p className="mt-5 text-lg">Thank you. We review each request, then send the report to <strong className="break-words">{sentTo}</strong>.</p></div>
        ) : (
          <form onSubmit={submit} className="mt-6 grid gap-5">
            <label><span className="mb-1.5 block font-semibold">Work email</span><input name="email" type="email" required maxLength={200} autoComplete="email" className="field" /></label>
            <label><span className="mb-1.5 block font-semibold">Name</span><input name="name" required maxLength={120} autoComplete="name" className="field" /></label>
            <input type="text" name="website" tabIndex={-1} autoComplete="off" aria-hidden="true" className="absolute -left-[9999px] size-0 opacity-0" />
            <button type="submit" className="btn bg-brand text-white hover:bg-ink" aria-disabled={state === "sending"}>{state === "sending" ? "Sending…" : "Send me the report"}</button>
            <p role="alert" className="font-semibold empty:hidden">{error}</p>
          </form>
        )}
      </div>
    </dialog>
  )
}
