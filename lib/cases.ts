import type { Lead } from "./site"

export interface Case { plant: Extract<Lead["service"], "STP" | "ETP">; name: string; photo: string; focus: string; title: string; rows: [string, string][]; close: string }

/** Tells the case study section which story to show. */
export const CASE_EVENT = "nanneer:case"

// The photos are not of the plants in the stories.
export const CASES: Case[] = [
  {
    // Kept general on purpose: no client name or figures. Based on the sample report (MBBR inlet flow, treated water tank level).
    plant: "STP", name: "Sewage treatment", photo: "/images/services/stp-3.webp", focus: "50% 18%",
    title: "Variable inflow. Consistent oversight.",
    rows: [
      ["The problem", "At a commercial facility, daily sewage inflow varied widely, so the treatment process needed close and continuous oversight."],
      ["Our approach", "Inflow and tank levels are measured daily and reviewed against control limits, so every deviation is identified and recorded."],
      ["The result", "Treated water levels remained within the expected range on almost every day of the reporting month, with the exception clearly documented."],
    ],
    close: "Measured daily. Documented monthly.",
  },
  {
    // From Nanneer's ETP brief.
    plant: "ETP", name: "Effluent treatment", photo: "/images/services/etp-2.webp", focus: "50% 45%",
    title: "The pump was running. The entire ETP was paying the price.",
    rows: [
      ["The problem", "At a pharmaceutical facility in Sri Lanka, chemical use, energy costs and biological instability kept rising, although effluent quality was largely acceptable."],
      ["What we found", "Water Wiser spotted a recurring pattern: changes in equalisation pump flow, followed by process disturbances downstream."],
      ["The result", "A more stable process, lower chemical, energy and polymer use, and more predictable effluent quality."],
    ],
    close: "One hidden inefficiency. Multiple operational improvements.",
  },
]
