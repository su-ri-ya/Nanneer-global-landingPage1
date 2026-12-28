const rows = Array.from({ length: 16 }, (_, i) => `M0 ${10 + i * 11 + i * i * 1.6}q80 ${-5 - i * 0.7} 160 0t160 0${"t160 0".repeat(18)}`)

/** Lines of water behind the closing sections. */
export function Rows() {
  return <svg aria-hidden className="rows" height="560">{rows.map((d, i) => <path key={i} d={d} strokeWidth={1.1 + i * 0.06} opacity={0.55 - i * 0.03} />)}</svg>
}
