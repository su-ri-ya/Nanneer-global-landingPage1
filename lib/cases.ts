import type { Lead } from "./site"

export interface Case { plant: Extract<Lead["service"], "STP" | "ETP">; name: string; photo: string; focus: string; title: string; rows: [string, string][]; close: string }

/** Tells the case study section which story to show. */
export const CASE_EVENT = "nanneer:case"

// The photos are not of the plants in the stories.
export const CASES: Case[] = [
  {
    // Kept general on purpose: no client name or figures. Based on the sample report (MBBR inlet flow, treated water tank level).
    plant: "STP", name: "Sewage treatment", photo: "/images/services/stp-3.webp", focus: "50% 8%",
    title: "The flow kept changing. Every day is on record.",
    rows: [
      ["The problem", "At a tech park, sewage flow into the STP rose and fell widely from one day to the next."],
      ["What we track", "Flowmeter readings and tank levels are plotted every day against set limits, so anything unusual stands out."],
      ["What it shows", "Treated water level stayed within its expected range on almost every day of the month, and the exception was clearly marked."],
    ],
    close: "Every day recorded. Every exception marked.",
  },
  {
    // From Nanneer's ETP brief.
    plant: "ETP", name: "Effluent treatment", photo: "/images/services/etp-2.webp", focus: "50% 55%",
    title: "The pump was running. The entire ETP was paying the price.",
    rows: [
      ["The problem", "At a pharmaceutical facility in Sri Lanka, chemical use, energy costs and biological instability kept rising, although effluent quality was largely acceptable."],
      ["What we found", "Water Wiser spotted a recurring pattern: changes in equalisation pump flow, followed by process disturbances downstream."],
      ["The result", "A more stable process, lower chemical, energy and polymer use, and more predictable effluent quality."],
    ],
    close: "One hidden inefficiency. Multiple operational improvements.",
  },
]
