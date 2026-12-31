import Image from "next/image"

const PARTS = [
  ["24×7 plant operations", "Trained operators. Defined SOPs. Supervision.", "solution_op_indian", "Operator checking a plant control panel", "object-[72%_50%]"],
  ["Maximum water recovery", "Measured, treated and safely reused.", "solution_water", "Clear treated water flowing over a weir", ""],
  ["Digital monitoring", "Quantity, quality and equipment health, all logged.", "solution_digital_indian", "Engineer reading plant data on control room screens", "object-[32%_50%]"],
]

export function Approach() {
  return (
    <section id="our-approach" aria-labelledby="approach-title" className="one-screen portrait:min-h-0! on-dark bg-night text-white">
      <div className="shell">
        <h2 id="approach-title" className="title text-center text-[clamp(1.6rem,min(3.1vw,6.4svh),3.6rem)]">One partner. <span className="max-md:block">Complete plant responsibility.</span></h2>
        <ul className="mt-[clamp(1.5rem,5svh,3.5rem)] grid gap-3 md:grid-cols-3 md:gap-5">
          {PARTS.map(([name, line, file, alt, at]) => (
            <li key={name} className="relative flex min-h-[max(12rem,25svh)] flex-col justify-end overflow-hidden md:justify-start">
              <div className="overflow-hidden bg-ink max-md:absolute max-md:inset-0 max-md:after:absolute max-md:after:inset-0 max-md:after:bg-linear-to-t max-md:after:from-night max-md:after:from-15% max-md:after:via-night/70 max-md:after:via-45% max-md:after:to-transparent max-md:after:to-80% md:relative md:aspect-[3/5] lg:aspect-auto lg:h-[clamp(17rem,calc(100svh-20.5rem),min(40vw,36rem))]"><Image src={`/images/crops/${file}.webp`} alt={alt} fill sizes="(max-width: 48rem) 92vw, 50vw" className={`object-cover ${at}`} /></div>
              <div className="relative max-md:px-4 max-md:pb-3"><h3 className="text-lg leading-tight font-bold md:mt-3 md:text-2xl">{name}</h3><p className="mt-1 leading-snug md:text-lg">{line}</p></div>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}
