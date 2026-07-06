import { Github, Ticket } from "lucide-react";

export const TicketHeader = ({ mode, setMode }) => {
  return (
    <header
      data-testid="site-header"
      className="border-b-2 border-[#231F1A] bg-[#F3EEDC]"
    >
      <div className="max-w-6xl mx-auto px-4 md:px-8 py-4 flex items-center justify-between">
        <div className="flex items-center gap-3" data-testid="header-logo">
          <div className="w-10 h-10 border-2 border-[#231F1A] flex items-center justify-center bg-[#B33A3A]">
            <Ticket className="text-[#F3EEDC]" size={20} strokeWidth={2.5} />
          </div>
          <div>
            <h1 className="font-heading text-xl leading-none tracking-wider">Scan &amp; Go</h1>
            <p className="text-[10px] uppercase tracking-[0.25em] text-[#5A5449] mt-1">Link → Punched Code</p>
          </div>
        </div>

        <nav className="flex items-center gap-2 md:gap-3">
          <button
            data-testid="nav-single-mode"
            onClick={() => setMode("single")}
            className={`font-mono text-xs uppercase tracking-widest px-3 py-2 border-2 border-[#231F1A] transition-all btn-press ${
              mode === "single"
                ? "bg-[#231F1A] text-[#F3EEDC] hard-shadow-sm"
                : "bg-transparent text-[#231F1A] hover:bg-[#E8E2C8]"
            }`}
          >
            Single
          </button>
          <button
            data-testid="nav-batch-mode"
            onClick={() => setMode("batch")}
            className={`font-mono text-xs uppercase tracking-widest px-3 py-2 border-2 border-[#231F1A] transition-all btn-press ${
              mode === "batch"
                ? "bg-[#231F1A] text-[#F3EEDC] hard-shadow-sm"
                : "bg-transparent text-[#231F1A] hover:bg-[#E8E2C8]"
            }`}
          >
            Batch
          </button>
          <a
            data-testid="header-github-link"
            href="https://github.com"
            target="_blank"
            rel="noopener noreferrer"
            className="hidden md:inline-flex items-center justify-center w-9 h-9 border-2 border-[#231F1A] bg-transparent hover:bg-[#E8E2C8]"
            aria-label="GitHub"
          >
            <Github size={16} />
          </a>
        </nav>
      </div>
    </header>
  );
};
