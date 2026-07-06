import { useEffect, useRef, useState } from "react";
import { toast } from "sonner";
import QRCode from "qrcode";
import { Download, X, Sparkles } from "lucide-react";
import { generateSingleQR, downloadBlob } from "@/lib/api";
import { Dropzone } from "@/components/Dropzone";

const COLOR_OPTIONS = [
  { label: "Classic Ink", value: "#231F1A" },
  { label: "Ticket Teal", value: "#3E6259" },
  { label: "Stamp Red", value: "#B33A3A" },
  { label: "Midnight", value: "#1B2A41" },
];

const SIZE_OPTIONS = [
  { label: "Small — 256px", value: 256 },
  { label: "Medium — 512px", value: 512 },
  { label: "Large — 1024px", value: 1024 },
];

function normalizeUrl(u) {
  const s = (u || "").trim();
  if (!s) return "";
  if (/^https?:\/\//i.test(s)) return s;
  if (/^[a-zA-Z][a-zA-Z0-9+.-]*:/.test(s)) return s;
  return "https://" + s;
}

export const SingleGenerator = () => {
  const [url, setUrl] = useState("");
  const [size, setSize] = useState(512);
  const [color, setColor] = useState("#231F1A");
  const [logoFile, setLogoFile] = useState(null);
  const [logoPreview, setLogoPreview] = useState("");
  const [previewUrl, setPreviewUrl] = useState(""); // live client preview (data URL)
  const [finalUrl, setFinalUrl] = useState("");    // backend blob URL (for download)
  const [finalBlob, setFinalBlob] = useState(null);
  const [loading, setLoading] = useState(false);
  const [stampKey, setStampKey] = useState(0);

  // ---- Live client-side preview (debounced) ----
  useEffect(() => {
    if (!url.trim()) {
      setPreviewUrl("");
      return;
    }
    const t = setTimeout(async () => {
      try {
        const dataUrl = await QRCode.toDataURL(normalizeUrl(url), {
          width: 480,
          margin: 2,
          errorCorrectionLevel: logoFile ? "H" : "M",
          color: { dark: color, light: "#FFFFFF" },
        });
        setPreviewUrl(dataUrl);
      } catch {
        setPreviewUrl("");
      }
    }, 220);
    return () => clearTimeout(t);
  }, [url, color, logoFile]);

  useEffect(() => {
    return () => { if (finalUrl) URL.revokeObjectURL(finalUrl); };
  }, [finalUrl]);

  const acceptLogo = (f) => {
    if (!f) return;
    if (!f.type.startsWith("image/")) {
      toast.error("Logo must be an image (PNG, JPG, SVG)");
      return;
    }
    if (f.size > 5 * 1024 * 1024) {
      toast.error("Logo must be under 5MB");
      return;
    }
    setLogoFile(f);
    const rd = new FileReader();
    rd.onload = (ev) => setLogoPreview(ev.target?.result || "");
    rd.readAsDataURL(f);
    // clear previously-punched final download so user re-punches with the logo
    setFinalBlob(null);
    if (finalUrl) {
      URL.revokeObjectURL(finalUrl);
      setFinalUrl("");
    }
  };

  const clearLogo = () => {
    setLogoFile(null);
    setLogoPreview("");
  };

  const generate = async () => {
    if (!url.trim()) {
      toast.error("Please enter a link first");
      return;
    }
    setLoading(true);
    try {
      const blob = await generateSingleQR({
        url: url.trim(),
        size,
        colorDark: color,
        colorLight: "#FFFFFF",
        ecLevel: logoFile ? "H" : "M",
        logoFile,
      });
      if (finalUrl) URL.revokeObjectURL(finalUrl);
      const u = URL.createObjectURL(blob);
      setFinalBlob(blob);
      setFinalUrl(u);
      setStampKey((k) => k + 1);
      toast.success("QR punched. Ready to download.");
    } catch (e) {
      toast.error(e.message || "Generation failed");
    } finally {
      setLoading(false);
    }
  };

  const handleDownload = () => {
    if (!finalBlob) return;
    downloadBlob(finalBlob, "qr-code.png");
  };

  // What image to show in the stub:
  // 1) finalUrl (backend, includes logo) if available
  // 2) else the live preview data URL
  const displayedSrc = finalUrl || previewUrl;

  return (
    <div
      data-testid="single-generator"
      className="relative border-2 border-[#231F1A] bg-[#FAF7ED] hard-shadow"
    >
      <span className="notch top -top-3 left-1/4 md:left-auto md:top-1/4 md:-left-3" />
      <span className="notch top -top-3 right-1/4 md:right-auto md:top-3/4 md:-left-3" />

      <div className="flex flex-col md:flex-row">
        {/* Form side */}
        <div data-testid="single-form-side" className="flex-1 p-6 md:p-8 space-y-6">
          <div className="flex items-baseline justify-between">
            <h2 className="font-heading text-2xl md:text-3xl tracking-tight">Single ticket</h2>
            <span className="text-[10px] uppercase tracking-[0.3em] text-[#5A5449]">FORM A · 01</span>
          </div>

          <div>
            <label htmlFor="url-input" className="block text-[10px] uppercase tracking-[0.25em] text-[#5A5449] font-mono mb-2">
              Destination link
              {previewUrl && (
                <span className="ml-2 normal-case tracking-normal text-[#3E6259]">
                  · live preview
                </span>
              )}
            </label>
            <input
              id="url-input"
              data-testid="input-url"
              type="text"
              value={url}
              onChange={(e) => setUrl(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && generate()}
              placeholder="https://forms.gle/your-form"
              className="w-full bg-transparent border-0 border-b-2 border-[#231F1A] px-1 py-3 font-mono text-base focus:outline-none focus:border-[#B33A3A] placeholder:text-[#8a8478]"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
            <div>
              <label htmlFor="size-select" className="block text-[10px] uppercase tracking-[0.25em] text-[#5A5449] font-mono mb-2">Size</label>
              <select
                id="size-select"
                data-testid="input-size"
                value={size}
                onChange={(e) => setSize(parseInt(e.target.value, 10))}
                className="w-full bg-transparent border-0 border-b-2 border-[#231F1A] px-1 py-2 font-mono text-sm focus:outline-none focus:border-[#B33A3A]"
              >
                {SIZE_OPTIONS.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
              </select>
            </div>
            <div>
              <label htmlFor="color-select" className="block text-[10px] uppercase tracking-[0.25em] text-[#5A5449] font-mono mb-2">Ink color</label>
              <select
                id="color-select"
                data-testid="select-color"
                value={color}
                onChange={(e) => setColor(e.target.value)}
                className="w-full bg-transparent border-0 border-b-2 border-[#231F1A] px-1 py-2 font-mono text-sm focus:outline-none focus:border-[#B33A3A]"
              >
                {COLOR_OPTIONS.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
              </select>
            </div>
          </div>

          <div>
            <label className="block text-[10px] uppercase tracking-[0.25em] text-[#5A5449] font-mono mb-2">
              Center logo (optional)
            </label>
            {logoPreview ? (
              <div
                data-testid="logo-preview-wrapper"
                className="flex items-center gap-3 border-2 border-[#231F1A] bg-[#F3EEDC] p-3"
              >
                <img
                  src={logoPreview}
                  alt="logo preview"
                  className="w-12 h-12 object-contain border border-[#231F1A] bg-white"
                />
                <div className="flex-1 min-w-0">
                  <div className="font-mono text-xs uppercase tracking-widest text-[#231F1A] truncate">
                    {logoFile?.name || "Logo attached"}
                  </div>
                  <div className="text-[10px] font-mono text-[#5A5449] mt-0.5">
                    Will be stamped in the center · EC boosted to H
                  </div>
                </div>
                <button
                  data-testid="logo-clear-button"
                  onClick={clearLogo}
                  aria-label="Remove logo"
                  className="w-9 h-9 border-2 border-[#231F1A] bg-transparent flex items-center justify-center hover:bg-[#B33A3A] hover:text-[#F3EEDC] shrink-0"
                >
                  <X size={14} />
                </button>
              </div>
            ) : (
              <Dropzone
                testId="upload-logo"
                accept="image/*"
                onFile={acceptLogo}
                label="Drop logo here"
                hint="PNG · JPG · SVG · up to 5MB"
              />
            )}
          </div>

          <div className="pt-2">
            <button
              data-testid="generate-qr-button"
              onClick={generate}
              disabled={loading}
              className="font-heading text-sm md:text-base uppercase tracking-[0.2em] bg-[#B33A3A] text-[#F3EEDC] border-2 border-[#231F1A] px-6 py-3 hard-shadow-sm btn-press transition-all hover:bg-[#231F1A] disabled:opacity-60 disabled:cursor-not-allowed"
            >
              {loading ? "Punching…" : (<>Punch the code <Sparkles className="inline ml-2" size={16} /></>)}
            </button>
          </div>

          <p className="text-[10px] font-mono uppercase tracking-widest text-[#5A5449]">
            Valid for unlimited scans · no expiry · issued locally
          </p>
        </div>

        {/* Perforated divider */}
        <div className="relative">
          <div className="hidden md:block perforate-v h-full" />
          <div className="md:hidden perforate-h w-full" />
        </div>

        {/* Stub side */}
        <div
          data-testid="single-stub-side"
          className="w-full md:w-[280px] p-6 md:p-7 flex flex-col items-center justify-center gap-4 bg-[#F3EEDC] relative"
        >
          <div className="flex items-center gap-2">
            <span className="text-[10px] uppercase tracking-[0.3em] text-[#B33A3A] font-heading">
              {finalUrl ? "Punched" : previewUrl ? "Preview" : "Admit scanner"}
            </span>
          </div>

          <div
            data-testid="qr-preview-container"
            className="bg-white border-2 border-[#231F1A] p-3 min-h-[220px] min-w-[220px] flex items-center justify-center"
          >
            {displayedSrc ? (
              <img
                key={stampKey + (finalUrl ? "-final" : "-preview")}
                data-testid="qr-code-preview-image"
                src={displayedSrc}
                alt="QR code"
                className={`max-w-[200px] max-h-[200px] ${finalUrl ? "stamp-in" : "opacity-90"}`}
              />
            ) : (
              <p className="text-[10px] uppercase tracking-widest text-[#a39d8f] text-center max-w-[160px] font-mono">
                Your punched code
                <br />
                will appear here
              </p>
            )}
          </div>

          {finalUrl ? (
            <button
              data-testid="download-qr-button"
              onClick={handleDownload}
              className="font-mono text-xs uppercase tracking-widest border-2 border-[#3E6259] text-[#3E6259] px-4 py-2 bg-transparent hover:bg-[#3E6259] hover:text-[#F3EEDC] btn-press hard-shadow-sm transition-all inline-flex items-center gap-2"
            >
              <Download size={14} /> Download PNG
            </button>
          ) : previewUrl ? (
            <p className="text-[10px] font-mono uppercase tracking-widest text-[#5A5449] text-center">
              Punch the code<br />to lock &amp; download
            </p>
          ) : null}

          <div className="mt-2 text-[9px] font-heading uppercase tracking-[0.4em] text-[#231F1A]/50 vertical-text absolute right-2 top-4 hidden md:block">
            № {String(stampKey || 1).padStart(4, "0")}
          </div>
        </div>
      </div>
    </div>
  );
};
