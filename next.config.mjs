const isExport = process.env.NEXT_EXPORT === "true"
const isLive = process.env.NODE_ENV === "production"

// The page only loads things from its own address. The page's own small scripts and styles are written into the HTML, so those stay allowed.
const contentPolicy = [
  "default-src 'self'",
  "script-src 'self' 'unsafe-inline'",
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data: blob:",
  "font-src 'self'",
  "connect-src 'self'",
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  "frame-ancestors 'self'",
].join("; ")

/** @type {import('next').NextConfig} */
const nextConfig = {
  // Lets the finished site and "npm run dev" run side by side, each with its own build folder
  distDir: process.env.NEXT_DIST_DIR || ".next",
  output: isExport ? "export" : undefined,
  poweredByHeader: false,
  images: {
    unoptimized: true,
  },
  // Custom headers are not supported by static export
  ...(isExport
    ? {}
    : {
        async headers() {
          return [
            {
              source: "/:path*",
              headers: [
                { key: "X-Content-Type-Options", value: "nosniff" },
                { key: "X-Frame-Options", value: "SAMEORIGIN" },
                { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
                { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
                ...(isLive
                  ? [
                      { key: "Strict-Transport-Security", value: "max-age=31536000" },
                      { key: "Content-Security-Policy", value: contentPolicy },
                    ]
                  : []),
              ],
            },
            // Browsers keep pictures and films for 30 days. A changed picture therefore needs a new file name.
            ...(isLive
              ? ["/films/:file*", "/images/:file*"].map((source) => ({
                  source,
                  headers: [{ key: "Cache-Control", value: "public, max-age=2592000, stale-while-revalidate=2592000" }],
                }))
              : []),
          ]
        },
      }),
}

export default nextConfig
