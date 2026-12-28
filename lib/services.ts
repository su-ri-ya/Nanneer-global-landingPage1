/** The three plants we look after. ETP wording comes from Nanneer's ETP brief, STP wording from the original site. */
export type Service = {
  id: "stp" | "etp" | "wtp"
  short: "STP" | "ETP" | "WTP"
  name: string
  /** The line under the name in the details. */
  lead: string
  /** Opens the problems tab. */
  intro: { title: string; text: string }
  /** ask and signs: the problem as questions, for the details, which must not hint at the solution. why: what goes wrong. answer: what we do about it. photo: which numbered photo to show. focus: the part to keep when it is cropped. */
  problems: { problem: string; ask: string; signs: string; why: string; answer: string; photo: 1 | 2 | 3 | 4; focus?: string }[]
  solution: { title: string; text: string; parts: { title: string; text?: string; list?: string[] }[] }
  /** Each row is what we measure and its unit, target or method. */
  performance?: { title: string; text: string; rows: [what: string, how: string][] }
  /** Shows a link to the case study on the page. */
  caseStudy?: true
}

export const SERVICES: Service[] = [
  {
    id: "stp", short: "STP", name: "Sewage treatment", caseStudy: true,
    lead: "Your STP is running. But is it delivering?",
    intro: { title: "Managing an STP shouldn’t be a daily headache.", text: "Your STP should not need constant follow-ups, unexpected interventions or last-minute preparation for inspections." },
    problems: [
      { problem: "Manpower dependency", ask: "Is your STP too dependent on manpower?", signs: "Does it need constant supervision and follow-ups just to keep running?", why: "The plant needs constant supervision and follow-ups.", answer: "Trained operators, with clear SOPs and supervision.", photo: 1 },
      { problem: "Unexpected incidents", ask: "Do incidents keep catching you by surprise?", signs: "Do overflows, breakdowns or complaints come without warning?", why: "Overflows, breakdowns and complaints.", answer: "Preventive maintenance, so faults are found before things break.", photo: 2, focus: "22% 50%" },
      { problem: "Poor documentation", ask: "Are your records ready for an inspection?", signs: "Are logs incomplete right when an inspection is due?", why: "Logs are incomplete right when an inspection is due.", answer: "Water, tank levels, equipment and activities logged and reported monthly.", photo: 3 },
      { problem: "Water wastage", ask: "Is your treated water going to waste?", signs: "Are you buying fresh water while treated water goes unused?", why: "Treated water goes unused while fresh water is bought in.", answer: "Treated water reused for cooling towers, flushing and gardens.", photo: 4, focus: "62% 50%" },
    ],
    solution: {
      title: "One partner. Complete STP responsibility.",
      text: "We manage your STP 24×7 to maximise sewage treatment, recover reusable water, prevent operational failures and keep every activity documented.",
      parts: [
        { title: "24×7 plant operations", text: "Trained operators, supported by defined SOPs, supervision and preventive maintenance." },
        { title: "Maximum water recovery", text: "Measure, treat and maximise safe reuse of wastewater for cooling towers, toilet flushing and gardening." },
        { title: "Digital monitoring and accountability", text: "Track water quantity, quality, tank levels, equipment health and scheduled activities with documented evidence." },
      ],
    },
    performance: {
      title: "Performance you can measure. Documented every month.",
      text: "No vague verbal updates or missing logs. Monthly reports with statistical process control (SPC), equipment uptime and chemical stability.",
      rows: [
        ["Sewage treatment", "Target ≥99%"], ["STP availability", "Target ≥99.4%"], ["Manpower coverage", "Target 100%"],
        ["Water consumption", "Daily, against control limits"], ["Tank levels", "Daily, breaches marked"], ["Process stability", "Monthly analysis"],
      ],
    },
  },
  {
    id: "etp", short: "ETP", name: "Effluent treatment", caseStudy: true,
    lead: "Your ETP is running. But is it running efficiently?",
    intro: { title: "Managing your ETP shouldn’t be a daily challenge.", text: "Your ETP may be meeting discharge requirements while becoming increasingly expensive to operate." },
    problems: [
      { problem: "Rising operating costs", ask: "Are your operating costs rising?", signs: "Do chemical, energy and sludge disposal expenses keep increasing?", why: "Chemical, energy and sludge disposal expenses keep increasing.", answer: "Agreed commitments on chemicals, energy and water recovery.", photo: 2 },
      { problem: "Process instability", ask: "Is your treatment process unstable?", signs: "Do you see fluctuating effluent, poor settling or biological disturbances?", why: "Fluctuating effluent, poor settling and biological disturbances.", answer: "Root causes identified and treatment stabilised.", photo: 3 },
      { problem: "Manpower dependency", ask: "Is your ETP too dependent on manpower?", signs: "Do operating practices vary, even with constant supervision?", why: "Inconsistent operating practices and constant supervision.", answer: "Qualified operators, supervisors and technicians, with defined SOPs.", photo: 1 },
      { problem: "Limited visibility", ask: "Can you see where your ETP is losing efficiency?", signs: "Are disconnected records hiding process inefficiencies?", why: "Disconnected records hide process inefficiencies.", answer: "Operating data, equipment and lab results connected.", photo: 4 },
    ],
    solution: {
      title: "One partner. Complete ETP responsibility.",
      text: "We manage your ETP 24×7 to maintain consistent effluent quality, optimise chemical and energy consumption, maximise water recovery and minimise treatment costs.",
      parts: [
        { title: "Manpower-based O&M", text: "Qualified operators, supervisors and technicians, supported by defined SOPs, preventive maintenance and digital documentation." },
        { title: "Outcome-based O&M", text: "Performance-driven contracts with agreed commitments on treated water quality, plant availability, chemical consumption, energy efficiency and water recovery." },
        { title: "Digital monitoring and process optimisation", text: "Powered by Water Wiser, we connect operational data, equipment performance and laboratory results to find root causes, stabilise treatment and reduce operating costs. Available alongside your existing O&M contractor." },
      ],
    },
    performance: {
      title: "Performance you can measure. Documented every month.",
      text: "We track operational, environmental and financial performance through measurable KPIs, statistical process analysis and documented corrective actions.",
      rows: [
        ["Effluent treatment", "Quality compliance"], ["Treatment cost", "₹/KL"], ["Chemical consumption", "kg/KL"], ["Energy consumption", "kWh/KL"],
        ["Water recovery and reuse", "%"], ["Sludge", "Generation and disposal cost"], ["Equipment", "Availability"], ["Manpower", "Coverage"],
      ],
    },
  },
  {
    id: "wtp", short: "WTP", name: "Water treatment",
    lead: "From raw water to the tap.",
    intro: { title: "Managing a WTP shouldn’t be a daily worry.", text: "Small faults in filters, softeners or RO soon show up in the water." },
    problems: [
      { problem: "Falling RO output", ask: "Is your RO giving less water?", signs: "Are scaled or fouled membranes holding it back?", why: "Scaled or fouled membranes give less and less water.", answer: "Pressure, flow and TDS tracked, so cleaning happens in time.", photo: 1 },
      { problem: "Hard water", ask: "Is your water still hard?", signs: "Is scale forming in your pipes and equipment?", why: "A spent softener lets scale form in pipes and equipment.", answer: "Hardness checked and softeners regenerated on time.", photo: 2 },
      { problem: "Cloudy water", ask: "Is your water cloudy?", signs: "Are clogged filters letting fine particles through?", why: "Clogged filters let fine particles through.", answer: "Filters backwashed on schedule and media checked.", photo: 3 },
      { problem: "Doubtful quality", ask: "Can you prove your water quality?", signs: "Could you show how good the water was last week?", why: "Nobody can show how good the water was last week.", answer: "Water tested at the outlet, with results kept on file.", photo: 4 },
    ],
    solution: {
      title: "One partner. Complete WTP responsibility.",
      text: "We keep filters, softeners and RO working, and keep the test results to show for it.",
      parts: [
        { title: "How we solve it", list: ["Pressure, flow and TDS tracked, so cleaning happens in time.", "Hardness checked and softeners regenerated on time.", "Filters backwashed on schedule and media checked.", "Water tested at the outlet, with results kept on file."] },
        { title: "What we look after", list: ["Raw water tank", "Sand and carbon filters", "Softener", "RO system", "Disinfection", "Treated water tank and pumps"] },
        { title: "What is included", list: ["Trained operators", "Defined SOPs and supervision", "Preventive maintenance", "Monthly performance report"] },
      ],
    },
  },
]
