import { NextResponse } from "next/server"
import nodemailer from "nodemailer"

interface ContactRequestBody {
  type?: "assessment" | "report"
  email: string
  name?: string
  service?: string
  buildingType?: string
  capacity?: string
  improvement?: string
  message?: string
  phone?: string
  /** Honeypot: must stay empty */
  website?: string
}

const EMAIL_PATTERN = /^[^\s@<>"]+@[^\s@<>"]+\.[^\s@<>"]+$/

/** Trim and length-limit untrusted input. */
function clean(value: unknown, maxLength: number) {
  return typeof value === "string" ? value.trim().slice(0, maxLength) : ""
}

function escapeHtml(value: string) {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;")
}

const singleLine = (value: string) => value.replace(/[\r\n]+/g, " ")

/** Stops one visitor, or a flood of them, from filling the inbox: 5 requests per visitor and 60 in total every 10 minutes. */
const WINDOW = 10 * 60_000
const recent = new Map<string, number[]>()

function tooMany(req: Request) {
  const now = Date.now()
  const who = req.headers.get("cf-connecting-ip") || req.headers.get("x-forwarded-for")?.split(",")[0].trim() || "unknown"
  let total = 0
  recent.forEach((times, key) => {
    const kept = times.filter((t) => now - t < WINDOW)
    if (kept.length) recent.set(key, kept)
    else recent.delete(key)
    total += kept.length
  })
  const mine = recent.get(who) ?? []
  if (mine.length >= 5 || total >= 60) return true
  recent.set(who, [...mine, now])
  return false
}

export async function POST(req: Request) {
  try {
    if (Number(req.headers.get("content-length")) > 20_000) {
      return NextResponse.json({ success: false, error: "Your message is too long." }, { status: 413 })
    }

    const body = (await req.json().catch(() => null)) as Partial<ContactRequestBody> | null
    if (!body || typeof body !== "object") {
      return NextResponse.json({ success: false, error: "Invalid request." }, { status: 400 })
    }

    // Bots fill the hidden field: accept silently without sending anything
    if (clean(body.website, 200)) {
      return NextResponse.json({ success: true })
    }

    const type = body.type === "report" ? "report" : "assessment"
    const rawEmail = clean(body.email, 200)
    const rawName = singleLine(clean(body.name, 120))
    const rawBuildingType = singleLine(clean(body.buildingType, 120))

    // Only the plants offered in the form; anything else falls back to STP
    const service = ["STP", "ETP", "WTP", "More than one"].find((s) => s === body.service) ?? "STP"

    // Escaped copies for the HTML email body
    const email = escapeHtml(rawEmail)
    const name = escapeHtml(rawName)
    const phone = escapeHtml(clean(body.phone, 30))
    const buildingType = escapeHtml(rawBuildingType)
    const capacity = escapeHtml(clean(body.capacity, 60))
    const improvement = escapeHtml(clean(body.improvement, 120))
    const message = escapeHtml(clean(body.message, 4000))

    if (!EMAIL_PATTERN.test(rawEmail)) {
      return NextResponse.json(
        { success: false, error: "A valid email address is required." },
        { status: 400 }
      )
    }

    if (tooMany(req)) {
      return NextResponse.json(
        { success: false, error: "Too many requests. Please try again in 10 minutes, or call us." },
        { status: 429, headers: { "Retry-After": "600" } }
      )
    }

    const host = process.env.SMTP_HOST || "smtp.gmail.com"
    const port = Number(process.env.SMTP_PORT) || 465
    const secure = process.env.SMTP_SECURE === "true" || port === 465
    const user = process.env.SMTP_USER || ""
    const pass = process.env.SMTP_PASS || ""
    const from = process.env.SMTP_FROM || `"Nanneer Consultancy" <${user || "no-reply@nanneerconsultancy.com"}>`
    const to = process.env.CONTACT_RECIPIENT_EMAIL || "info@nanneerconsultancy.com"

    const isPlaceholder = !user || user.includes("your-email@gmail.com") || !pass || pass.includes("your-16-char")

    const subject =
      type === "report"
        ? `[${service} Report Request] New Inquiry from ${rawName || rawEmail}`
        : `[Technical ${service === "More than one" ? "Multi-plant" : service} Assessment] New Inquiry ${rawBuildingType ? `for ${rawBuildingType}` : `from ${rawName || rawEmail}`}`

    const htmlContent = `
      <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; max-width: 600px; margin: 0 auto; background: #ffffff; border: 1px solid #e2e8f0; border-radius: 12px; overflow: hidden;">
        <div style="background: linear-gradient(135deg, #0284c7 0%, #0369a1 100%); padding: 24px 28px; color: #ffffff;">
          <h2 style="margin: 0 0 6px 0; font-size: 20px; font-weight: 800; letter-spacing: -0.02em;">NANNEER CONSULTANCY</h2>
          <p style="margin: 0; font-size: 13px; opacity: 0.9;">${type === "report" ? `Confidential Sample ${service} Report Request` : "Technical Plant Assessment Inquiry"}</p>
        </div>

        <div style="padding: 28px;">
          <div style="margin-bottom: 20px; padding: 14px 18px; background: #f0f9ff; border-left: 4px solid #0284c7; border-radius: 4px;">
            <p style="margin: 0; font-size: 14px; color: #0c4a6e; font-weight: 600;">
              New lead received from landing page contact form.
            </p>
          </div>

          <table style="width: 100%; border-collapse: collapse; font-size: 14px;">
            ${name ? `
            <tr>
              <td style="padding: 10px 0; border-bottom: 1px solid #f1f5f9; color: #64748b; width: 150px; font-weight: 500;">Requester Name:</td>
              <td style="padding: 10px 0; border-bottom: 1px solid #f1f5f9; color: #0f172a; font-weight: 600;">${name}</td>
            </tr>` : ""}
            <tr>
              <td style="padding: 10px 0; border-bottom: 1px solid #f1f5f9; color: #64748b; width: 150px; font-weight: 500;">Work Email:</td>
              <td style="padding: 10px 0; border-bottom: 1px solid #f1f5f9; color: #0284c7; font-weight: 600;">
                <a href="mailto:${email}" style="color: #0284c7; text-decoration: none;">${email}</a>
              </td>
            </tr>
            ${phone ? `
            <tr>
              <td style="padding: 10px 0; border-bottom: 1px solid #f1f5f9; color: #64748b; font-weight: 500;">Phone:</td>
              <td style="padding: 10px 0; border-bottom: 1px solid #f1f5f9; color: #0f172a;">${phone}</td>
            </tr>` : ""}
            ${type === "assessment" ? `
            <tr>
              <td style="padding: 10px 0; border-bottom: 1px solid #f1f5f9; color: #64748b; font-weight: 500;">Plant:</td>
              <td style="padding: 10px 0; border-bottom: 1px solid #f1f5f9; color: #0f172a; font-weight: 600;">${service}</td>
            </tr>` : ""}
            ${buildingType ? `
            <tr>
              <td style="padding: 10px 0; border-bottom: 1px solid #f1f5f9; color: #64748b; font-weight: 500;">Facility Type:</td>
              <td style="padding: 10px 0; border-bottom: 1px solid #f1f5f9; color: #0f172a;">${buildingType}</td>
            </tr>` : ""}
            ${capacity ? `
            <tr>
              <td style="padding: 10px 0; border-bottom: 1px solid #f1f5f9; color: #64748b; font-weight: 500;">Plant Capacity:</td>
              <td style="padding: 10px 0; border-bottom: 1px solid #f1f5f9; color: #0f172a;">${capacity}</td>
            </tr>` : ""}
            ${improvement ? `
            <tr>
              <td style="padding: 10px 0; border-bottom: 1px solid #f1f5f9; color: #64748b; font-weight: 500;">Priority Goal:</td>
              <td style="padding: 10px 0; border-bottom: 1px solid #f1f5f9; color: #0f172a;">${improvement}</td>
            </tr>` : ""}
            ${message ? `
            <tr>
              <td style="padding: 10px 0; border-bottom: 1px solid #f1f5f9; color: #64748b; font-weight: 500;">Details / Notes:</td>
              <td style="padding: 10px 0; border-bottom: 1px solid #f1f5f9; color: #0f172a; white-space: pre-line;">${message}</td>
            </tr>` : ""}
            <tr>
              <td style="padding: 10px 0; color: #64748b; font-weight: 500;">Received At:</td>
              <td style="padding: 10px 0; color: #64748b;">${new Date().toLocaleString("en-IN", { timeZone: "Asia/Kolkata" })}</td>
            </tr>
          </table>
        </div>

        <div style="background: #f8fafc; padding: 16px 28px; border-top: 1px solid #e2e8f0; font-size: 12px; color: #94a3b8; text-align: center;">
          Sent automatically from Nanneer Consultancy website
        </div>
      </div>
    `

    if (isPlaceholder) {
      // Never report success for a lead that was not delivered to anyone
      if (process.env.NODE_ENV === "production") {
        console.error("[Contact API] SMTP credentials are not configured; inquiry was not delivered.")
        return NextResponse.json(
          { success: false, error: "We could not send your request. Please call or email us." },
          { status: 503 }
        )
      }

      console.warn(
        "[Contact API] SMTP credentials not configured yet in .env.local. Submission logged successfully:\n",
        { type, service, email, name, buildingType, capacity, improvement, message }
      )

      return NextResponse.json({
        success: true,
        message: "Inquiry received. (SMTP running in development mode - add credentials to .env.local to send live emails).",
      })
    }

    const transporter = nodemailer.createTransport({
      host,
      port,
      secure,
      connectionTimeout: 10_000,
      greetingTimeout: 10_000,
      socketTimeout: 20_000,
      auth: {
        user,
        pass,
      },
    })

    await transporter.sendMail({
      from,
      to,
      replyTo: rawEmail,
      subject,
      html: htmlContent,
    })

    return NextResponse.json({
      success: true,
      message: "Thank you! Your inquiry has been sent successfully.",
    })
  } catch (error: unknown) {
    console.error("[Contact API Error]:", error)
    return NextResponse.json(
      {
        success: false,
        error: "We could not send your request. Please try again or call us.",
      },
      { status: 500 }
    )
  }
}
