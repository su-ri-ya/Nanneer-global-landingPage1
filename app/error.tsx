"use client"

import { useEffect } from "react"

export default function Error({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  useEffect(() => { console.error("Application error boundary caught:", error) }, [error])
  return (
    <main className="shell flex min-h-svh flex-col items-start justify-center gap-6">
      <h1 className="title text-[clamp(2.2rem,6vw,6rem)]">Something went wrong</h1>
      <p className="text-xl">Please try again.</p>
      <button type="button" onClick={reset} className="btn bg-brand text-white hover:bg-ink">Try again</button>
    </main>
  )
}
