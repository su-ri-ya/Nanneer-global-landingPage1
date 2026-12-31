import { Approach } from "@/components/Approach"
import { CaseStudy } from "@/components/CaseStudy"
import { Contact } from "@/components/Contact"
import { Faq } from "@/components/Faq"
import { Footer } from "@/components/Footer"
import { Hero } from "@/components/Hero"
import { Navbar } from "@/components/Navbar"
import { Performance } from "@/components/Performance"
import { ReportDialog } from "@/components/ReportDialog"
import { Reveal } from "@/components/Reveal"
import { Services } from "@/components/Services"

export default function HomePage() {
  return (
    <>
      <a className="skip" href="#main">Skip to content</a>
      <Navbar />
      <main id="main">
        <Hero />
        <Services />
        <Approach />
        <Performance />
        <CaseStudy />
        <Faq />
        <Contact />
      </main>
      <Footer />
      <ReportDialog />
      <Reveal />
    </>
  )
}
