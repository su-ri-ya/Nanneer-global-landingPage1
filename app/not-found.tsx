import Link from "next/link"
import { Rows } from "@/components/Rows"

export default function NotFound() {
  return (
    <main className="relative min-h-svh overflow-hidden bg-clear">
      <Rows />
      <div className="shell relative flex min-h-svh flex-col items-start justify-center gap-6">
        <h1 className="title text-[clamp(2.4rem,8vw,8rem)]">This pipe leads nowhere.</h1>
        <p className="text-xl font-medium">The page has moved or never existed.</p>
        <Link href="/" className="btn bg-brand text-white hover:bg-ink">Back to the start</Link>
      </div>
    </main>
  )
}
