/** Single source of truth for business details used across the page, metadata and emails. */
export const SITE = {
  name: "Nanneer Consultancy",
  url: "https://nanneerconsultancy.com",
  // TODO: placeholder phone and email. Replace all three before going live.
  phoneDisplay: "+91 00000 00000",
  phoneHref: "tel:+910000000000",
  email: "contact@example.com",
  /** Street, area and PIN code. While this is empty the page shows only the city. */
  streetAddress: "",
  postalCode: "",
  city: "Chennai",
} as const

/** Address line on the page: the full address once the street is filled in, the city until then. */
export const ADDRESS = (SITE.streetAddress as string) ? `${SITE.streetAddress}, ${`${SITE.city} ${SITE.postalCode}`.trim()}` : SITE.city

/** While the phone and email above are placeholders, the page shows them but search engines are not given them. */
export const CONTACT_READY = !(SITE.email as string).endsWith("@example.com") && !(SITE.phoneHref as string).endsWith("0000000000")

export const NAV_ITEMS = [
  { label: "Services", href: "#services", id: "services" },
  { label: "Our Approach", href: "#our-approach", id: "our-approach" },
  { label: "Performance", href: "#performance", id: "performance" },
  { label: "Case studies", href: "#case-study", id: "case-study" },
  { label: "Contact", href: "#contact", id: "contact" },
] as const

export const BUILDINGS = ["Commercial Office / IT Park", "Hotel & Hospitality", "Shopping Mall", "Other Commercial Property"] as const
export const PRIORITIES = ["Overall plant performance", "Existing O&M contractor transition", "Treated water circular reuse", "Breakdowns & compliance issues", "Technical assessment", "O&M proposal"] as const

export const PLANTS = ["STP", "ETP", "WTP", "More than one"] as const

/** The service sections and the recovery model hand what they know to the contact form through this event. */
export type Lead = { service: (typeof PLANTS)[number]; capacity?: string; improvement?: (typeof PRIORITIES)[number] }
export const LEAD_EVENT = "nanneer:lead"
export const REPORT_EVENT = "nanneer:report"
