import { MetadataRoute } from "next"

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Nanneer Consultancy - STP, ETP & WTP Operations",
    short_name: "Nanneer Consultancy",
    description:
      "Complete 24×7 STP, ETP and WTP operations, water recovery, and monthly performance reporting with absolute accountability.",
    start_url: "/",
    display: "standalone",
    background_color: "#f1f6f3",
    theme_color: "#0067b1",
    icons: [
      {
        src: "/favicon.ico",
        sizes: "48x48",
        type: "image/x-icon",
      },
      {
        src: "/icon-192.png",
        sizes: "192x192",
        type: "image/png",
      },
      {
        src: "/icon-512.png",
        sizes: "512x512",
        type: "image/png",
      },
    ],
  }
}
