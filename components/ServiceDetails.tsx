import { Check, X } from "lucide-react"
import Image from "next/image"
import { forwardRef, useState } from "react"
import { CASE_EVENT } from "@/lib/cases"
import type { Service } from "@/lib/services"
import { Discuss } from "./Discuss"
import { ReportButton } from "./ReportDialog"

const Heading = ({ title, text }: { title: string; text?: string }) => (
  <><h3 className="title text-[clamp(1.2rem,2vw,1.7rem)]">{title}</h3>{text && <p className="mt-2 max-w-[46em] leading-snug text-muted">{text}</p>}</>
)

function Content({ service: s }: { service: Service }) {
  const [tab, setTab] = useState(0)
  const tabs = [
    { name: "Problems", body: <>
      <Heading {...s.intro} />
      <dl className="mt-4 grid gap-x-10 sm:grid-cols-2">
        {s.problems.map((p) => (
          <div key={p.problem} className="border-t-2 border-ink py-4 leading-snug">
            <dt className="text-lg font-bold sm:text-xl">{p.ask}</dt>
            <dd className="mt-1 sm:text-lg sm:leading-snug">{p.signs}</dd>
          </div>
        ))}
      </dl>
    </> },
    { name: "Solution", body: <>
      <Heading title={s.solution.title} text={s.solution.text} />
      <ul className={`mt-4 grid gap-x-8 ${s.solution.parts[0].list ? "sm:grid-cols-[3fr_2fr_2fr]" : "sm:grid-cols-3"}`}>
        {s.solution.parts.map((p) => (
          <li key={p.title} className="border-t-2 border-ink py-2.5 leading-snug">
            <h4 className="text-lg font-bold">{p.title}</h4>
            {p.text && <p className="mt-1.5">{p.text}</p>}
            {p.list && <ul className="mt-2 grid gap-1.5">{p.list.map((t) => <li key={t} className="flex gap-2"><Check aria-hidden size={20} strokeWidth={3} className="mt-0.5 shrink-0 text-brand" />{t}</li>)}</ul>}
          </li>
        ))}
      </ul>
    </> },
    s.performance && { name: "Performance", body: <>
      <Heading title={s.performance.title} text={s.performance.text} />
      <dl className="mt-4 grid gap-x-10 border-b-2 border-ink sm:grid-cols-2">
        {s.performance.rows.map(([what, how]) => (
          <div key={what} className="flex items-baseline justify-between gap-4 border-t-2 border-ink py-2 leading-snug"><dt className="font-semibold">{what}</dt><dd className="text-right font-bold text-brand">{how}</dd></div>
        ))}
      </dl>
      <div className="mt-4 flex flex-wrap gap-2.5">
        <ReportButton plant={s.short} className="btn-line min-h-11 py-2 max-sm:w-full">Request a sample report</ReportButton>
        {s.caseStudy && <a href="#case-study" onClick={() => window.dispatchEvent(new CustomEvent(CASE_EVENT, { detail: s.short }))} className="btn btn-line min-h-11 py-2 max-sm:w-full">Read the case study</a>}
      </div>
    </> },
  ].filter((t) => !!t)

  const onKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    const to = { ArrowRight: tab + 1, ArrowLeft: tab - 1, Home: 0, End: tabs.length - 1 }[e.key]
    if (to === undefined) return
    e.preventDefault()
    const next = (to + tabs.length) % tabs.length
    setTab(next)
    ;(e.currentTarget.children[next] as HTMLElement).focus()
  }

  return (
    <div className="flex max-h-[calc(100dvh-1.5rem)] flex-col max-sm:h-[calc(100dvh-1.5rem)]">
      <div className="on-dark relative flex shrink-0 flex-col justify-end overflow-hidden bg-ink px-5 pt-4 pb-3.5 text-white sm:min-h-[clamp(5.5rem,16svh,9rem)] sm:px-8">
        <Image src={`/images/services/${s.id}-2.webp`} alt="" fill sizes="74rem" className="object-cover opacity-30" />
        <h2 id="details-title" className="title relative pr-14 text-[clamp(1.3rem,3vw,2.6rem)]">{s.name}</h2>
        <p className="relative mt-1.5 pr-14 text-lg leading-snug font-semibold max-sm:text-base">{s.lead}</p>
        <button type="button" data-close aria-label="Close details" className="absolute top-3 right-3 grid size-12 place-items-center bg-paper text-ink hover:bg-ink hover:text-white"><X aria-hidden /></button>
      </div>
      <div role="tablist" aria-label={`${s.name} details`} onKeyDown={onKeyDown} className="flex shrink-0 border-b-2 border-ink px-2 sm:gap-6 sm:px-8">
        {tabs.map((t, i) => (
          <button key={t.name} type="button" role="tab" id={`tab-${i}`} aria-selected={i === tab} aria-controls={`tab-${i}-panel`} tabIndex={i === tab ? 0 : -1} onClick={() => setTab(i)} className="min-h-12 border-b-4 border-transparent px-1 font-semibold whitespace-nowrap text-muted transition-colors hover:text-ink focus-visible:-outline-offset-4 aria-selected:border-brand aria-selected:text-ink max-sm:flex-1 max-sm:text-sm">{t.name}</button>
        ))}
      </div>
      {/* All tabs share one space, so the window keeps its size when you switch. */}
      <div className="grid min-h-0 flex-1 overflow-auto" data-scroll>
        {tabs.map((t, i) => (
          <div key={t.name} role="tabpanel" id={`tab-${i}-panel`} aria-labelledby={`tab-${i}`} tabIndex={0} className={`col-start-1 row-start-1 px-5 py-4 focus-visible:-outline-offset-4 sm:px-8 sm:py-[clamp(1rem,2.8svh,1.75rem)] ${i === tab ? "" : "invisible max-sm:hidden"}`}>{t.body}</div>
        ))}
      </div>
      <div className="flex shrink-0 gap-2.5 border-t-2 border-ink p-3 sm:justify-end sm:px-8">
        <Discuss plant={s.short} improvement="Technical assessment" className="min-h-11 bg-brand py-2 text-white hover:bg-ink max-sm:flex-1">Request assessment</Discuss>
      </div>
    </div>
  )
}

/** Everything about one plant, in tabs. Opened from its photo panel. */
export const ServiceDetails = forwardRef<HTMLDialogElement, { service: Service }>(function ServiceDetails({ service }, ref) {
  const close = (e: React.MouseEvent<HTMLDialogElement>) => { if (e.target === e.currentTarget || (e.target as HTMLElement).closest("a, [data-close], [aria-haspopup=dialog]")) e.currentTarget.close() }
  return <dialog ref={ref} aria-labelledby="details-title" onClick={close} className="w-[min(74rem,calc(100vw-1.5rem))] overflow-hidden bg-paper"><Content key={service.id} service={service} /></dialog>
})
