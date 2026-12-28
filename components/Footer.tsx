import Image from "next/image"
import { CONTACT_READY, NAV_ITEMS, SITE } from "@/lib/site"

/** One slim line on computers, so that it shares the last screen with the contact form. */
export function Footer() {
  return (
    <footer className="bg-paper">
      <div className="shell flex items-center justify-between gap-x-8 gap-y-3 py-6 max-md:flex-wrap md:h-[var(--foot)] md:py-0">
        <Image src="/logo.png" alt="Nanneer Consultancy" width={513} height={162} className="h-10 w-auto mix-blend-multiply" />
        <nav aria-label="Footer" className="max-md:w-full"><ul className="flex flex-wrap gap-x-6">
          {[...NAV_ITEMS, { label: "FAQ", href: "#faq", id: "faq" }].map((n) => <li key={n.id}><a href={n.href} className="inline-block py-2 font-semibold underline decoration-transparent decoration-2 underline-offset-4 hover:decoration-brand">{n.label}</a></li>)}
          {CONTACT_READY && <li><a href={SITE.phoneHref} className="inline-block py-2 font-semibold">{SITE.phoneDisplay}</a></li>}
        </ul></nav>
        <p className="text-sm text-muted">&copy; {new Date().getFullYear()} {SITE.name}, {SITE.city}</p>
      </div>
    </footer>
  )
}
