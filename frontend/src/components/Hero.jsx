import { ArrowDown, Asterisk } from "lucide-react";

export const Hero = ({ onCTA }) => {
  return (
    <section
      data-testid="hero-section"
      className="max-w-6xl mx-auto px-4 md:px-8 pt-12 md:pt-20 pb-8 md:pb-14"
    >
      <div className="grid grid-cols-12 gap-6 items-end">
        <div className="col-span-12 md:col-span-8">
          <div className="flex items-center gap-3 mb-6">
            <span className="text-[10px] font-mono uppercase tracking-[0.3em] text-[#5A5449]">
              № 0001 · Issued Locally
            </span>
            <div className="flex-1 h-px bg-[#231F1A] opacity-40" />
          </div>

          <h1
            data-testid="hero-title"
            className="font-heading text-4xl sm:text-5xl lg:text-6xl leading-[1.05] tracking-tight text-[#231F1A]"
          >
            Punch any link
            <br />
            into a <span className="relative inline-block">
              <span className="relative z-10">scannable</span>
              <span className="absolute left-0 right-0 bottom-1 md:bottom-2 h-3 md:h-4 bg-[#B33A3A]/40 -z-0" />
            </span>{" "}
            ticket.
            <Asterisk className="inline-block text-[#B33A3A] ml-2 -mt-6" size={40} strokeWidth={2.5} />
          </h1>

          <p className="mt-6 max-w-xl text-sm md:text-base leading-relaxed text-[#231F1A]/85 font-body">
            Generate a single QR, stamp your logo in the center, or paste a CSV
            of recruitment links and walk away with a ready-to-print ZIP archive.
            No accounts. No tracking. Just tickets.
          </p>

          <div className="mt-8 flex flex-wrap gap-3">
            <button
              data-testid="hero-cta-button"
              onClick={onCTA}
              className="font-heading text-sm md:text-base uppercase tracking-[0.2em] bg-[#B33A3A] text-[#F3EEDC] border-2 border-[#231F1A] px-5 md:px-7 py-3 hard-shadow-sm btn-press transition-all hover:bg-[#231F1A]"
            >
              Punch a code <ArrowDown className="inline ml-2" size={16} />
            </button>
            <a
              data-testid="hero-secondary-link"
              href="#batch"
              onClick={(e) => { e.preventDefault(); onCTA("batch"); }}
              className="font-mono text-xs md:text-sm uppercase tracking-widest text-[#231F1A] border-2 border-[#231F1A] px-5 py-3 bg-transparent hover:bg-[#E8E2C8] btn-press hard-shadow-sm transition-all"
            >
              Batch a CSV
            </a>
          </div>
        </div>

        <div className="col-span-12 md:col-span-4 hidden md:block">
          <div className="relative border-2 border-[#231F1A] bg-[#FAF7ED] p-5 hard-shadow rotate-2">
            <div className="text-[9px] uppercase tracking-[0.3em] text-[#B33A3A] mb-2">Admit one</div>
            <div className="font-heading text-2xl leading-tight">Scan &amp; Go</div>
            <div className="mt-3 text-[10px] font-mono text-[#5A5449]">
              Row A · Seat 07
              <br />
              Valid: forever
            </div>
            <div className="mt-4 grid grid-cols-8 gap-[2px]">
              {Array.from({ length: 24 }).map((_, i) => (
                <div
                  key={i}
                  className={`aspect-square ${i % 3 === 0 ? "bg-[#231F1A]" : "bg-[#231F1A]/20"}`}
                />
              ))}
            </div>
            <div className="absolute -top-3 -right-3 w-16 h-16 rounded-full border-2 border-[#B33A3A] text-[#B33A3A] flex items-center justify-center font-heading text-[10px] uppercase tracking-[0.2em] rotate-12 bg-[#F3EEDC]/80">
              Punched
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
