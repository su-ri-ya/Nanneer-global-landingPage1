import type { Metadata, Viewport } from "next"
import { Hanken_Grotesk } from "next/font/google"
import localFont from "next/font/local"
import { SERVICES } from "@/lib/services"
import { CONTACT_READY, SITE } from "@/lib/site"
import "./globals.css"

const hanken = Hanken_Grotesk({ subsets: ["latin"], variable: "--font-hanken", display: "swap" })
// Archivo (Google Fonts, SIL Open Font License), trimmed to the one weight (750) and width (108%) that headings use. Kept here so that its size can be matched to the stand-in in globals.css
const archivo = localFont({ src: "./fonts/archivo.woff2", weight: "100 900", declarations: [{ prop: "font-stretch", value: "62% 125%" }, { prop: "size-adjust", value: "110%" }], variable: "--font-archivo", display: "swap", adjustFontFallback: false, fallback: ["Heading Stand-in"] })

export const viewport: Viewport = {
  themeColor: "#f1f6f3",
  width: "device-width",
  initialScale: 1,
}

/** The blue line and the grey text in search results: at most about 60 and 155 letters are shown. */
const TITLE = "STP, ETP & WTP Operation & Maintenance in Chennai | Nanneer"
const DESCRIPTION = "24×7 operation and maintenance of sewage, effluent and water treatment plants in Chennai and Tamil Nadu, with trained operators and monthly reports."

export const metadata: Metadata = {
  metadataBase: new URL("https://nanneerconsultancy.com"),
  title: {
    default: TITLE,
    template: "%s | Nanneer Consultancy",
  },
  description: DESCRIPTION,
  authors: [{ name: "Nanneer Consultancy", url: "https://nanneerconsultancy.com" }],
  creator: "Nanneer Consultancy",
  publisher: "Nanneer Consultancy",
  alternates: {
    canonical: "https://nanneerconsultancy.com",
  },
  openGraph: {
    title: TITLE,
    description:
      "Your plant is running. But is it delivering? 24×7 operations, water recovery, and monthly performance reporting with absolute accountability.",
    url: "https://nanneerconsultancy.com",
    siteName: "Nanneer Consultancy",
    locale: "en_IN",
    type: "website",
    images: [
      {
        url: "/og-image.jpg",
        width: 1200,
        height: 630,
        alt: "Your plant is running. But is it delivering? Nanneer Consultancy",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: TITLE,
    description:
      "Complete 24×7 STP, ETP and WTP operations, water recovery, and monthly performance reporting with absolute accountability.",
    images: ["/og-image.jpg"],
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-video-preview": -1,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  },
  icons: {
    icon: [
      { url: "/favicon.ico", sizes: "48x48" },
      { url: "/icon-192.png", type: "image/png", sizes: "192x192" },
    ],
    apple: "/apple-touch-icon.png",
  },
  verification: process.env.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION
    ? { google: process.env.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION }
    : undefined,
}

/** What search engines are told about the business. Only what the page itself says. */
const organizationSchema = {
  "@type": ["Organization", "ProfessionalService"],
  "@id": `${SITE.url}/#organization`,
  name: SITE.name,
  url: SITE.url,
  logo: `${SITE.url}/logo.png`,
  image: `${SITE.url}/og-image.jpg`,
  description: DESCRIPTION,
  address: {
    "@type": "PostalAddress",
    ...((SITE.streetAddress as string) && { streetAddress: SITE.streetAddress, postalCode: SITE.postalCode || undefined }),
    addressLocality: SITE.city,
    addressRegion: "Tamil Nadu",
    addressCountry: "IN",
  },
  ...(CONTACT_READY && { telephone: SITE.phoneHref.replace("tel:", ""), email: SITE.email }),
  areaServed: [{ "@type": "City", name: SITE.city }, { "@type": "State", name: "Tamil Nadu" }],
  hasOfferCatalog: {
    "@type": "OfferCatalog",
    name: "Treatment plant operation and maintenance",
    itemListElement: SERVICES.map((s) => ({
      "@type": "Offer",
      itemOffered: { "@type": "Service", name: `${s.name} plant (${s.short}) operation and maintenance`, serviceType: `${s.short} operation and maintenance`, description: s.solution.text, url: `${SITE.url}/#${s.id}`, provider: { "@id": `${SITE.url}/#organization` } },
    })),
  },
}

const structuredData = {
  "@context": "https://schema.org",
  "@graph": [
    organizationSchema,
    {
      "@type": "WebSite",
      "@id": `${SITE.url}/#website`,
      name: SITE.name,
      url: SITE.url,
      inLanguage: "en-IN",
      publisher: { "@id": `${SITE.url}/#organization` },
    },
  ],
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en-IN" suppressHydrationWarning className={`${hanken.variable} ${archivo.variable}`}>
      <head>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData) }}
        />
      </head>
      <body className="antialiased">
        {children}
      </body>
    </html>
  )
}

