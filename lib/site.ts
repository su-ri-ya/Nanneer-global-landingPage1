/** Single source of truth for business details used across the page, metadata and emails. */
export const SITE = {
  name: "Nanneer Consultancy",
  url: "https://nanneerconsultancy.com",
  // TODO: placeholder contact details. Replace all four before going live.
  phoneDisplay: "+91 00000 00000",
  phoneHref: "tel:+910000000000",
  whatsappNumber: "910000000000",
  email: "contact@example.com",
  city: "Chennai",
} as const

/** Phone, email and WhatsApp links stay hidden until the placeholders above are replaced. */
export const CONTACT_READY = !(SITE.email as string).endsWith("@example.com") && !(SITE.whatsappNumber as string).endsWith("0000000000")

export const NAV_ITEMS = [
  { label: "Services", href: "#services", id: "services" },
  { label: "Our Approach", href: "#our-approach", id: "our-approach" },
  { label: "Performance", href: "#performance", id: "performance" },
  { label: "Case studies", href: "#case-study", id: "case-study" },
  { label: "Contact", href: "#contact", id: "contact" },
] as const

export function whatsappLink(text: string) {
  return `https://wa.me/${SITE.whatsappNumber}?text=${encodeURIComponent(text)}`
}

export const BUILDINGS = ["Commercial Office / IT Park", "Hotel & Hospitality", "Shopping Mall", "Other Commercial Property"] as const
export const PRIORITIES = ["Overall plant performance", "Existing O&M contractor transition", "Treated water circular reuse", "Breakdowns & compliance issues", "Technical assessment", "O&M proposal"] as const

export const PLANTS = ["STP", "ETP", "WTP", "More than one"] as const

/** The service sections and the recovery model hand what they know to the contact form through this event. */
export type Lead = { service: (typeof PLANTS)[number]; capacity?: string; improvement?: (typeof PRIORITIES)[number] }
export const LEAD_EVENT = "nanneer:lead"
export const REPORT_EVENT = "nanneer:report"
