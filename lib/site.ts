/** Single source of truth for business details used across the page, metadata and emails. */
export const SITE = {
  name: "Nanneer Consultancy",
  url: "https://nanneerconsultancy.com",
  phoneDisplay: "+91 98400 23456",
  phoneHref: "tel:+919840023456",
  whatsappNumber: "919840023456",
  email: "contact@nanneer.com",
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
