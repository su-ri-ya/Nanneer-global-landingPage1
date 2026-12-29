import { Live } from "./plant/Live"
import { PLAN } from "./plant/scene"
import { ReportButton } from "./ReportDialog"

export function Hero() {
  return (
    <section id="why-nanneer" aria-labelledby="question" className="hero on-dark">
      <Live shader={PLAN} picture="/films/above" />
      <div className="shell hero-words" data-words>
        <h1 id="question" className="title"><span>Your plant is&nbsp;running.</span> <span>But is&nbsp;it delivering?</span></h1>
        <div className="hero-lead">
          <p>We run your STP, ETP and WTP 24×7.<br />Not just manpower. Complete accountability.</p>
          <div><a href="#contact" className="btn bg-brand text-center text-white">Discuss your plant</a><ReportButton className="btn-line text-center">See sample report</ReportButton></div>
        </div>
      </div>
    </section>
  )
}
