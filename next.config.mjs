const isExport = process.env.NEXT_EXPORT === "true"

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
              ],
            },
          ]
        },
      }),
}

export default nextConfig
