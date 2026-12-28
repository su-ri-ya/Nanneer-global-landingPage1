import { Plus } from "lucide-react"
import { FAQS } from "@/lib/faq"

// One answer is open at a time, so the section keeps to one screen.
const together = { name: "faq" }

export function Faq() {
  return (
    <section id="faq" aria-labelledby="faq-title" className="screen bg-paper">
      <div className="shell grid gap-[clamp(1rem,3.6svh,2.5rem)]">
        <h2 id="faq-title" className="title text-center text-[clamp(1.8rem,min(4vw,8svh),4rem)]">FAQ</h2>
        <div className="mx-auto w-full max-w-[58rem] border-b-2 border-ink">
          {FAQS.map((f, i) => (
            <details key={f.question} {...together} open={i === 0} className="group border-t-2 border-ink">
              <summary className="flex items-center justify-between gap-6 py-[clamp(0.8rem,2.4svh,1.6rem)]">
                <h3 className="text-[clamp(1.1rem,min(1.7vw,3.2svh),1.6rem)] leading-snug font-semibold">{f.question}</h3>
                <Plus aria-hidden className="shrink-0 transition-transform duration-300 group-open:rotate-45" />
              </summary>
              <p className="max-w-[38em] pb-[clamp(0.9rem,2.6svh,1.75rem)] text-muted md:text-lg">{f.answer}</p>
            </details>
          ))}
        </div>
      </div>
    </section>
  )
}
