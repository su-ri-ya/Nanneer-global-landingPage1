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

export const NAV_ITEMS = [
  { label: "Why Nanneer", href: "#why-nanneer", id: "why-nanneer" },
  { label: "Our Approach", href: "#our-approach", id: "our-approach" },
  { label: "Performance", href: "#performance", id: "performance" },
  { label: "Contact", href: "#contact", id: "contact" },
] as const

export function whatsappLink(text: string) {
  return `https://wa.me/${SITE.whatsappNumber}?text=${encodeURIComponent(text)}`
}
