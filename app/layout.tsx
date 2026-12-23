import type { Metadata, Viewport } from "next"
import { JetBrains_Mono, Plus_Jakarta_Sans, Space_Grotesk } from "next/font/google"
import { SITE } from "@/lib/site"
import "./globals.css"

const jakarta = Plus_Jakarta_Sans({ subsets: ["latin"], variable: "--font-jakarta", display: "swap" })
const grotesk = Space_Grotesk({ subsets: ["latin"], variable: "--font-grotesk", display: "swap" })
const jetbrains = JetBrains_Mono({ subsets: ["latin"], variable: "--font-jetbrains", display: "swap" })

export const viewport: Viewport = {
  themeColor: "#0284c7",
  width: "device-width",
  initialScale: 1,
}

export const metadata: Metadata = {
  metadataBase: new URL("https://nanneerconsultancy.com"),
  title: {
    default: "Nanneer Consultancy | Commercial STP Operations & Maintenance",
    template: "%s | Nanneer Consultancy",
  },
  description:
    "24×7 STP operations and maintenance for commercial buildings in Chennai and Tamil Nadu. Water recovery, preventive maintenance and documented monthly reports.",
  keywords: [
    "Nanneer Consultancy",
    "STP operations and maintenance",
    "commercial sewage treatment plant",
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
    title: "Nanneer Consultancy | Commercial STP Operations & Maintenance",
    description:
      "Your STP is running. But is it delivering? 24×7 operations, water recovery, and monthly performance reporting with absolute accountability.",
    url: "https://nanneerconsultancy.com",
    siteName: "Nanneer Consultancy",
    locale: "en_IN",
    type: "website",
    images: [
      {
        url: "/og-image.jpg",
        width: 1200,
        height: 630,
        alt: "Nanneer Consultancy - Commercial STP Operations",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Nanneer Consultancy | Commercial STP Operations & Maintenance",
    description:
      "Complete 24×7 STP operations, water recovery, and monthly performance reporting with absolute accountability.",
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
    addressLocality: "Chennai",
    addressRegion: "Tamil Nadu",
    addressCountry: "IN",
  },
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
        itemOffered: {
          "@type": "Service",
          name: "24×7 Commercial STP Operations & Maintenance",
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
    <html lang="en-IN" className={`${jakarta.variable} ${grotesk.variable} ${jetbrains.variable}`}>
      <head>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData) }}
        />
      </head>
      <body className="min-h-screen bg-slate-50 text-slate-900 antialiased selection:bg-teal-500 selection:text-white">
        {children}
      </body>
    </html>
  )
}

