import { useRef, useState } from "react";
import { toast } from "sonner";
import { Upload, Download, X, PackageCheck, FileText } from "lucide-react";
import { generateBatchQR, downloadBlob } from "@/lib/api";

const SAMPLE_CSV = `name,url
csi-webdev-lead,https://forms.gle/example-webdev
csi-design-head,https://forms.gle/example-design
csi-events-lead,https://forms.gle/example-events`;

const COLOR_OPTIONS = [
  { label: "Classic Ink", value: "#231F1A" },
  { label: "Ticket Teal", value: "#3E6259" },
  { label: "Stamp Red", value: "#B33A3A" },
  { label: "Midnight", value: "#1B2A41" },
];

export const BatchGenerator = () => {
  const [csvText, setCsvText] = useState("");
  const [csvFile, setCsvFile] = useState(null);
  const [size, setSize] = useState(512);
  const [color, setColor] = useState("#231F1A");
  const [logoFile, setLogoFile] = useState(null);
  const [logoPreview, setLogoPreview] = useState("");
  const [loading, setLoading] = useState(false);
  const [lastCount, setLastCount] = useState(null);
  const csvInputRef = useRef(null);
  const logoInputRef = useRef(null);

  const parsedCount = () => {
    if (!csvText.trim()) return 0;
    const lines = csvText.split(/\r?\n/).map((l) => l.trim()).filter(Boolean);
    // ignore possible header
    if (lines.length && /^(name|filename|label)\s*,\s*(url|link|href)/i.test(lines[0])) return lines.length - 1;
    return lines.length;
  };

  const handleLogoChange = (e) => {
    const f = e.target.files?.[0];
    if (!f) return;
    if (!f.type.startsWith("image/")) {
      toast.error("Logo must be an image");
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
  };

  const handleCsvFileChange = (e) => {
    const f = e.target.files?.[0];
    if (!f) return;
    setCsvFile(f);
    const rd = new FileReader();
    rd.onload = (ev) => setCsvText((prev) => (prev ? prev + "\n" + (ev.target?.result || "") : (ev.target?.result || "")));
    rd.readAsText(f);
  };

  const clearLogo = () => {
    setLogoFile(null);
    setLogoPreview("");
    if (logoInputRef.current) logoInputRef.current.value = "";
  };

  const clearCsv = () => {
    setCsvText("");
    setCsvFile(null);
    if (csvInputRef.current) csvInputRef.current.value = "";
  };

  const generate = async () => {
    const count = parsedCount();
    if (count === 0) {
      toast.error("Add at least one link");
      return;
    }
    if (count > 500) {
      toast.error("Batch limit is 500 links");
      return;
    }
    setLoading(true);
    try {
      const blob = await generateBatchQR({
        csvText,
        csvFile: null, // already merged into csvText for preview accuracy
        size,
        colorDark: color,
        colorLight: "#FFFFFF",
        ecLevel: logoFile ? "H" : "M",
        logoFile,
      });
      setLastCount(count);
      downloadBlob(blob, "qr-codes.zip");
      toast.success(`${count} tickets punched · ZIP downloaded`);
    } catch (e) {
      toast.error(e.message || "Batch failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      id="batch"
      data-testid="batch-generator"
      className="relative border-2 border-[#231F1A] bg-[#FAF7ED] hard-shadow"
    >
      <div className="flex flex-col md:flex-row">
        <div data-testid="batch-form-side" className="flex-1 p-6 md:p-8 space-y-6">
          <div className="flex items-baseline justify-between">
            <h2 className="font-heading text-2xl md:text-3xl tracking-tight">Batch roll</h2>
            <span className="text-[10px] uppercase tracking-[0.3em] text-[#5A5449]">FORM B · 02</span>
          </div>

          <p className="text-sm font-body text-[#231F1A]/85 leading-relaxed">
            Paste one URL per line, or use{" "}
            <code className="bg-[#E8E2C8] px-1.5 py-0.5 border border-[#231F1A]/40 text-xs">name,url</code>{" "}
            pairs. A ZIP with individual PNGs and a manifest is downloaded.
          </p>

          <div>
            <div className="flex items-center justify-between mb-2">
              <label htmlFor="csv-textarea" className="block text-[10px] uppercase tracking-[0.25em] text-[#5A5449] font-mono">
                CSV / URL list
              </label>
              <div className="flex items-center gap-2">
                <button
                  data-testid="load-sample-button"
                  type="button"
                  onClick={() => setCsvText(SAMPLE_CSV)}
                  className="font-mono text-[10px] uppercase tracking-widest px-2 py-1 border border-[#231F1A]/50 hover:border-[#231F1A] hover:bg-[#E8E2C8]"
                >
                  Load sample
                </button>
                {csvText && (
                  <button
                    data-testid="clear-csv-button"
                    type="button"
                    onClick={clearCsv}
                    className="font-mono text-[10px] uppercase tracking-widest px-2 py-1 border border-[#231F1A]/50 hover:border-[#B33A3A] hover:text-[#B33A3A]"
                  >
                    Clear
                  </button>
                )}
              </div>
            </div>
            <textarea
              id="csv-textarea"
              data-testid="input-csv-textarea"
              value={csvText}
              onChange={(e) => setCsvText(e.target.value)}
              rows={9}
              placeholder={"csi-webdev-lead,https://forms.gle/...\ncsi-design-head,https://forms.gle/..."}
              className="w-full bg-white border-2 border-[#231F1A] p-3 font-mono text-sm focus:outline-none focus:border-[#B33A3A] resize-y themed-scroll"
            />
            <div className="mt-2 flex flex-wrap items-center gap-3 justify-between">
              <label
                data-testid="upload-csv-button"
                htmlFor="csv-file-input"
                className="cursor-pointer inline-flex items-center gap-2 font-mono text-xs uppercase tracking-widest border-2 border-[#231F1A] bg-transparent px-3 py-2 hover:bg-[#E8E2C8] hard-shadow-sm btn-press transition-all"
              >
                <Upload size={14} /> Upload CSV
              </label>
              <input
                id="csv-file-input"
                ref={csvInputRef}
                type="file"
                accept=".csv,text/csv,text/plain"
                onChange={handleCsvFileChange}
                className="hidden"
                data-testid="csv-file-input"
              />
              <div
                data-testid="batch-count-indicator"
                className="text-[11px] font-mono uppercase tracking-widest text-[#231F1A]"
              >
                <span className="text-[#B33A3A] font-bold">{parsedCount()}</span> / 500 tickets
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
            <div>
              <label className="block text-[10px] uppercase tracking-[0.25em] text-[#5A5449] font-mono mb-2">Size (each)</label>
              <select
                data-testid="batch-size-select"
                value={size}
                onChange={(e) => setSize(parseInt(e.target.value, 10))}
                className="w-full bg-transparent border-0 border-b-2 border-[#231F1A] px-1 py-2 font-mono text-sm focus:outline-none focus:border-[#B33A3A]"
              >
                <option value={256}>256px</option>
                <option value={512}>512px</option>
                <option value={1024}>1024px</option>
              </select>
            </div>
            <div>
              <label className="block text-[10px] uppercase tracking-[0.25em] text-[#5A5449] font-mono mb-2">Ink color</label>
              <select
                data-testid="batch-color-select"
                value={color}
                onChange={(e) => setColor(e.target.value)}
                className="w-full bg-transparent border-0 border-b-2 border-[#231F1A] px-1 py-2 font-mono text-sm focus:outline-none focus:border-[#B33A3A]"
              >
                {COLOR_OPTIONS.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
              </select>
            </div>
          </div>

          <div>
            <label className="block text-[10px] uppercase tracking-[0.25em] text-[#5A5449] font-mono mb-2">Center logo (optional)</label>
            <div className="flex items-center gap-3">
              <label
                data-testid="batch-upload-logo-button"
                htmlFor="batch-logo-input"
                className="cursor-pointer inline-flex items-center gap-2 font-mono text-xs uppercase tracking-widest border-2 border-[#231F1A] bg-transparent px-4 py-2 hover:bg-[#E8E2C8] hard-shadow-sm btn-press transition-all"
              >
                <Upload size={14} /> Upload logo
              </label>
              <input
                id="batch-logo-input"
                ref={logoInputRef}
                type="file"
                accept="image/*"
                onChange={handleLogoChange}
                className="hidden"
                data-testid="batch-logo-file-input"
              />
              {logoPreview && (
                <div className="flex items-center gap-2">
                  <img src={logoPreview} alt="logo preview" className="w-10 h-10 object-contain border border-[#231F1A] bg-white" />
                  <button
                    data-testid="batch-logo-clear-button"
                    onClick={clearLogo}
                    aria-label="Remove logo"
                    className="w-8 h-8 border-2 border-[#231F1A] bg-transparent flex items-center justify-center hover:bg-[#B33A3A] hover:text-[#F3EEDC]"
                  >
                    <X size={14} />
                  </button>
                </div>
              )}
            </div>
          </div>

          <div className="pt-2">
            <button
              data-testid="generate-batch-button"
              onClick={generate}
              disabled={loading}
              className="font-heading text-sm md:text-base uppercase tracking-[0.2em] bg-[#B33A3A] text-[#F3EEDC] border-2 border-[#231F1A] px-6 py-3 hard-shadow-sm btn-press transition-all hover:bg-[#231F1A] disabled:opacity-60 disabled:cursor-not-allowed inline-flex items-center gap-2"
            >
              {loading ? "Punching roll…" : (<>Punch the roll <Download size={16} /></>)}
            </button>
          </div>
        </div>

        {/* Perforated */}
        <div className="relative">
          <div className="hidden md:block perforate-v h-full" />
          <div className="md:hidden perforate-h w-full" />
        </div>

        {/* Right stub — archive preview */}
        <div
          data-testid="batch-stub-side"
          className="w-full md:w-[280px] p-6 md:p-7 flex flex-col items-center justify-center gap-4 bg-[#F3EEDC]"
        >
          <span className="text-[10px] uppercase tracking-[0.3em] text-[#B33A3A] font-heading">Roll archive</span>

          <div className="relative w-[200px] h-[200px]">
            {/* Stacked ticket illusion */}
            <div className="absolute inset-0 bg-white border-2 border-[#231F1A] translate-x-2 translate-y-2" />
            <div className="absolute inset-0 bg-white border-2 border-[#231F1A] translate-x-1 translate-y-1" />
            <div className="absolute inset-0 bg-white border-2 border-[#231F1A] flex flex-col items-center justify-center gap-2">
              <PackageCheck size={40} className="text-[#3E6259]" strokeWidth={1.75} />
              <div className="font-heading text-lg leading-none">
                {lastCount ? `${lastCount} PNGs` : "ZIP archive"}
              </div>
              <div className="text-[9px] font-mono uppercase tracking-[0.25em] text-[#5A5449]">
                {lastCount ? "Downloaded" : "Ready when you are"}
              </div>
            </div>
          </div>

          <div className="text-[10px] font-mono text-[#5A5449] text-center leading-relaxed max-w-[220px]">
            Each ticket exported as its own PNG plus a
            <span className="inline-flex items-center gap-1 mx-1">
              <FileText size={11} /> manifest.csv
            </span>
            inside the ZIP.
          </div>
        </div>
      </div>
    </div>
  );
};
