/** Pages of the sample report that visitors can open. */
export const PAGES = [
  { title: "Tank level control charts", image: "/images/reports/tank_level_control_charts_p2.webp", finding: "Daily levels for the treated, collection and soft water tanks are tracked against upper and lower limits, and breaches are marked so they can be followed up." },
  { title: "Treated tank stability", image: "/images/reports/tank_level_stability_p5.webp", finding: "Treated water level stayed within ±2σ on 30 of 31 days (96.77%). Overall variation was rated Moderate, with the outlier day clearly identified." },
  { title: "Water consumption", image: "/images/reports/water_consumption_spc_p3.webp", finding: "Daily flowmeter readings are plotted against control limits, so unusual consumption is flagged in red and can be investigated instead of going unnoticed." },
  { title: "MBBR inlet stability", image: "/images/reports/water_consumption_stability_p11.webp", finding: "Inlet flow varied widely this month (CV 49.21%, rated High Variability). Reporting it openly shows where flow balancing needs attention." },
] as const
