/** Posts to the existing contact route. Resolves with an error message, or null when it was accepted. */
export async function send(body: Record<string, string>): Promise<string | null> {
  try {
    const res = await fetch("/api/contact", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) })
    const data = await res.json().catch(() => null)
    if (res.ok && data?.success) return null
    return data?.error || "We could not send your request. Please try again."
  } catch {
    return "We could not send your request. Please check your connection and try again."
  }
}

export const value = (form: HTMLFormElement, name: string) => String(new FormData(form).get(name) ?? "")
