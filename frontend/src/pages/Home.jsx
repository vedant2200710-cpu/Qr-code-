import { useEffect, useRef, useState } from "react";
import { TicketHeader } from "@/components/TicketHeader";
import { Hero } from "@/components/Hero";
import { SingleGenerator } from "@/components/SingleGenerator";
import { BatchGenerator } from "@/components/BatchGenerator";
import { Scissors, Stamp, PackageCheck } from "lucide-react";

const FEATURES = [
  {
    icon: Stamp,
    title: "Logo stamp",
    body: "Drop a PNG or SVG in the center. High error-correction is enabled automatically so the code still scans.",
  },
  {
    icon: PackageCheck,
    title: "Batch roll",
    body: "Paste name,url pairs (up to 500) and download a ZIP full of ready-to-print PNGs plus a manifest.",
  },
  {
    icon: Scissors,
    title: "Print-first design",
    body: "Sharp corners, high contrast, and clean margins — the codes look intentional on posters and flyers.",
  },
];

export default function Home() {
  const [mode, setMode] = useState("single");
  const singleRef = useRef(null);
  const batchRef = useRef(null);
  const didMount = useRef(false);

  useEffect(() => {
    if (!didMount.current) { didMount.current = true; return; }
    const target = mode === "single" ? singleRef.current : batchRef.current;
    if (target) target.scrollIntoView({ behavior: "smooth", block: "start" });
  }, [mode]);

  const handleCTA = (target) => {
    if (target === "batch") setMode("batch");
    else setMode("single");
  };

  return (
    <div data-testid="home-page" className="min-h-screen paper-noise">
      <TicketHeader mode={mode} setMode={setMode} />

      <Hero onCTA={handleCTA} />

      {/* Generator */}
      <section className="max-w-6xl mx-auto px-4 md:px-8 pb-16">
        <div className="mb-5 flex items-center gap-3">
          <div className="w-3 h-3 bg-[#B33A3A] border border-[#231F1A]" />
          <span className="font-mono text-[11px] uppercase tracking-[0.3em] text-[#5A5449]">
            {mode === "single" ? "Now punching · single" : "Now punching · batch roll"}
          </span>
          <div className="flex-1 h-px bg-[#231F1A]/30" />
        </div>

        <div ref={singleRef} className={mode === "single" ? "block" : "hidden"}>
          <SingleGenerator />
        </div>
        <div ref={batchRef} className={mode === "batch" ? "block" : "hidden"}>
          <BatchGenerator />
        </div>
      </section>

      {/* Feature strip */}
      <section data-testid="features-section" className="max-w-6xl mx-auto px-4 md:px-8 pb-16">
        <div className="border-t-2 border-[#231F1A] pt-10">
          <h3 className="font-heading text-2xl md:text-3xl mb-8">On the back of the ticket.</h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {FEATURES.map((f, i) => (
              <div
                key={f.title}
                data-testid={`feature-card-${i}`}
                className="border-2 border-[#231F1A] bg-[#FAF7ED] p-5 hard-shadow-sm"
              >
                <div className="w-10 h-10 border-2 border-[#231F1A] flex items-center justify-center bg-[#F3EEDC] mb-4">
                  <f.icon size={18} strokeWidth={2} />
                </div>
                <h4 className="font-heading text-lg leading-tight mb-2">{f.title}</h4>
                <p className="font-body text-sm text-[#231F1A]/85 leading-relaxed">{f.body}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* How-to */}
      <section data-testid="howto-section" className="max-w-6xl mx-auto px-4 md:px-8 pb-20">
        <div className="border-2 border-[#231F1A] bg-[#F3EEDC] p-6 md:p-10 hard-shadow">
          <div className="flex flex-col md:flex-row md:items-center gap-6 md:gap-10">
            <div className="md:w-1/3">
              <div className="text-[10px] uppercase tracking-[0.3em] text-[#B33A3A] font-heading mb-2">
                Reception window
              </div>
              <h3 className="font-heading text-2xl md:text-3xl leading-tight">Three punches. That&apos;s it.</h3>
            </div>
            <ol className="md:w-2/3 grid grid-cols-1 md:grid-cols-3 gap-6 list-none p-0 m-0">
              <li className="border-t-2 border-[#231F1A] pt-4">
                <div className="font-heading text-3xl text-[#B33A3A]">01</div>
                <div className="font-mono text-xs uppercase tracking-widest mt-1 mb-2">Paste link(s)</div>
                <p className="font-body text-sm text-[#231F1A]/85">Drop one URL or a whole CSV of them.</p>
              </li>
              <li className="border-t-2 border-[#231F1A] pt-4">
                <div className="font-heading text-3xl text-[#B33A3A]">02</div>
                <div className="font-mono text-xs uppercase tracking-widest mt-1 mb-2">Stamp a logo</div>
                <p className="font-body text-sm text-[#231F1A]/85">Optional — upload any image, we center it.</p>
              </li>
              <li className="border-t-2 border-[#231F1A] pt-4">
                <div className="font-heading text-3xl text-[#B33A3A]">03</div>
                <div className="font-mono text-xs uppercase tracking-widest mt-1 mb-2">Punch &amp; download</div>
                <p className="font-body text-sm text-[#231F1A]/85">PNG for single, ZIP+manifest for batches.</p>
              </li>
            </ol>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer data-testid="site-footer" className="border-t-2 border-[#231F1A] bg-[#F3EEDC]">
        <div className="max-w-6xl mx-auto px-4 md:px-8 py-6 flex flex-col md:flex-row items-start md:items-center justify-between gap-3">
          <div className="font-mono text-[11px] uppercase tracking-[0.25em] text-[#5A5449]">
            © Scan &amp; Go · issued locally · no expiry
          </div>
          <div className="font-heading text-sm tracking-widest text-[#231F1A]/70">
            KEEP THIS STUB
          </div>
        </div>
      </footer>
    </div>
  );
}
