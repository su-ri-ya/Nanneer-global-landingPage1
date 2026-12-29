import type { Metadata, Viewport } from "next"
import { Hanken_Grotesk } from "next/font/google"
import localFont from "next/font/local"
import { CONTACT_READY, SITE } from "@/lib/site"
import "./globals.css"

const hanken = Hanken_Grotesk({ subsets: ["latin"], variable: "--font-hanken", display: "swap" })
// Archivo (Google Fonts, SIL Open Font License), kept here so that its size can be matched to the stand-in in globals.css
const archivo = localFont({ src: "./fonts/archivo.woff2", weight: "100 900", declarations: [{ prop: "font-stretch", value: "62% 125%" }, { prop: "size-adjust", value: "110%" }], variable: "--font-archivo", display: "swap", adjustFontFallback: false, fallback: ["Heading Stand-in"] })

export const viewport: Viewport = {
  themeColor: "#f1f6f3",
  width: "device-width",
  initialScale: 1,
}

export const metadata: Metadata = {
  metadataBase: new URL("https://nanneerconsultancy.com"),
  title: {
    default: "Nanneer Consultancy | STP, ETP & WTP Operations & Maintenance",
    template: "%s | Nanneer Consultancy",
  },
  description:
    "24×7 operations and maintenance for sewage, effluent and water treatment plants in Chennai and Tamil Nadu. Water recovery, preventive maintenance and documented monthly reports.",
  keywords: [
    "Nanneer Consultancy",
    "STP operations and maintenance",
    "commercial sewage treatment plant",
    "ETP operations and maintenance",
    "effluent treatment plant Chennai",
    "WTP operations and maintenance",
    "water treatment plant Chennai",
    "STP plant operation Chennai",
    "STP maintenance Tamil Nadu",
    "MBBR sewage treatment plant",
    "sewage treatment plant AMC",
    "commercial water recycling",
    "tertiary filtration sand carbon",
    "STP water audit consultancy",
    "zero liquid discharge solutions",
    "TNPCB STP compliance",
    "SCADA STP monitoring",
    "commercial wastewater management",
    "STP operation contractor Chennai"
  ],
  authors: [{ name: "Nanneer Consultancy", url: "https://nanneerconsultancy.com" }],
  creator: "Nanneer Consultancy",
  publisher: "Nanneer Consultancy",
  alternates: {
    canonical: "https://nanneerconsultancy.com",
  },
  openGraph: {
    title: "Nanneer Consultancy | STP, ETP & WTP Operations & Maintenance",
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
    title: "Nanneer Consultancy | STP, ETP & WTP Operations & Maintenance",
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

const organizationSchema = {
  "@type": ["Organization", "ProfessionalService"],
  "@id": `${SITE.url}/#organization`,
  name: "Nanneer Consultancy",
  url: "https://nanneerconsultancy.com",
  logo: "https://nanneerconsultancy.com/logo.png",
  image: "https://nanneerconsultancy.com/og-image.jpg",
  description:
    "Premier environmental and sewage treatment plant (STP) operations & maintenance consultancy for commercial buildings, tech parks, hospitals, and residential townships across Tamil Nadu and India.",
  address: {
    "@type": "PostalAddress",
    ...((SITE.streetAddress as string) && { streetAddress: SITE.streetAddress, postalCode: SITE.postalCode || undefined }),
    addressLocality: "Chennai",
    addressRegion: "Tamil Nadu",
    addressCountry: "IN",
  },
  ...(CONTACT_READY && { telephone: SITE.phoneHref.replace("tel:", ""), email: SITE.email }),
  areaServed: [
    {
      "@type": "State",
      name: "Tamil Nadu",
    },
    {
      "@type": "Country",
      name: "India",
    },
  ],
  hasOfferCatalog: {
    "@type": "OfferCatalog",
    name: "STP Operation & Water Treatment Services",
    itemListElement: [
      {
        "@type": "Offer",
        itemOffered: { "@type": "Service", name: "Effluent Treatment Plant (ETP) Operations & Maintenance", description: "Equalisation, chemical dosing, biological treatment, sludge handling and discharge records." },
      },
      {
        "@type": "Offer",
        itemOffered: { "@type": "Service", name: "Water Treatment Plant (WTP) Operations & Maintenance", description: "Filtration, softening, reverse osmosis and disinfection, with outlet water quality records." },
      },
      {
        "@type": "Offer",
        itemOffered: {
          "@type": "Service",
          name: "24×7 STP, ETP & WTP Operations & Maintenance",
          description: "End-to-end operational management of MBBR, SBR, and ASP wastewater treatment plants.",
        },
      },
      {
        "@type": "Offer",
        itemOffered: {
          "@type": "Service",
          name: "Water Audit & Recovery Optimization",
          description: "Tertiary media filtration (PSF/ACF/Softener) calibration to maximize treated water reuse for flushing and landscaping.",
        },
      },
      {
        "@type": "Offer",
        itemOffered: {
          "@type": "Service",
          name: "Pollution Control Board (PCB) Compliance & Lab Testing",
          description: "Rigorous water quality testing, monthly parameter accountability, and statutory compliance reporting.",
        },
      },
    ],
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
    <html lang="en-IN" className={`${hanken.variable} ${archivo.variable}`}>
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

