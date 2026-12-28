import { Film } from "./Film"
import { ReportButton } from "./ReportDialog"

export function Hero() {
  return (
    <section id="why-nanneer" aria-labelledby="question" className="hero">
      <Film />
      <div className="shell pointer-events-none relative pt-[calc(4rem+4svh)] md:pt-[calc(4rem+7svh)]">
        <h1 id="question" className="title text-[clamp(2.1rem,min(10.4vw,5.6svh),4.5rem)] leading-[1.02] md:text-[clamp(2.1rem,min(5.6vw,10svh),6.4rem)]"><span className="block"><span className="max-md:block">Your plant</span> <span className="max-md:block">is running.</span></span> <span className="block"><span className="max-md:block">But is it</span> <span className="max-md:block">delivering?</span></span></h1>
        <div className="mt-6 max-md:hidden"><Lead /></div>
      </div>
      <div className="relative bg-paper px-5 py-5 md:hidden"><Lead /></div>
    </section>
  )
}

function Lead() {
  return (
    <div className="pointer-events-auto">
      <p className="text-[1.0625rem] leading-snug font-medium md:text-xl">We run your STP, ETP and WTP 24×7.<br />Not just manpower. Complete accountability.</p>
      <div className="mt-4 flex gap-2.5 max-md:*:flex-auto max-md:*:px-2 max-md:*:text-[0.95rem] md:mt-6">
        <a href="#contact" className="btn bg-brand text-center text-white hover:bg-ink">Discuss your plant</a>
        <ReportButton className="btn-line text-center">See sample report</ReportButton>
      </div>
    </div>
  )
}
