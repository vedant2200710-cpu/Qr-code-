import { useRef, useState } from "react";
import { Upload } from "lucide-react";

/**
 * Vintage-styled drag-and-drop zone.
 * Falls back to a click-to-upload interaction.
 *
 * Props:
 *  - accept: input accept string
 *  - onFile(file): callback when a valid file is picked / dropped
 *  - label: main line ("Drop logo here")
 *  - hint: subtext under the label
 *  - testId: base testid; the input gets `${testId}-input`, the zone gets `${testId}-zone`
 *  - compact: bool -> tighter padding
 *  - accentColor: hex for the drag-over highlight (default stamp red)
 */
export const Dropzone = ({
  accept,
  onFile,
  label = "Drop file here",
  hint = "or click to browse",
  testId = "dropzone",
  compact = false,
  accentColor = "#B33A3A",
  children,
}) => {
  const [isOver, setIsOver] = useState(false);
  const inputRef = useRef(null);

  const handleFiles = (files) => {
    if (!files || !files.length) return;
    onFile?.(files[0]);
  };

  const onDragOver = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (!isOver) setIsOver(true);
  };
  const onDragLeave = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setIsOver(false);
  };
  const onDrop = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setIsOver(false);
    handleFiles(e.dataTransfer?.files);
  };

  return (
    <div
      data-testid={`${testId}-zone`}
      onDragOver={onDragOver}
      onDragEnter={onDragOver}
      onDragLeave={onDragLeave}
      onDrop={onDrop}
      onClick={() => inputRef.current?.click()}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => (e.key === "Enter" || e.key === " ") && inputRef.current?.click()}
      className={`cursor-pointer border-2 border-dashed transition-all select-none ${
        compact ? "p-3" : "p-5"
      } ${
        isOver
          ? "bg-[#F3EEDC]"
          : "bg-transparent hover:bg-[#F3EEDC]/60"
      }`}
      style={{
        borderColor: isOver ? accentColor : "#231F1A",
      }}
    >
      <input
        ref={inputRef}
        data-testid={`${testId}-input`}
        type="file"
        accept={accept}
        onChange={(e) => handleFiles(e.target.files)}
        className="hidden"
      />
      {children ? children : (
        <div className="flex items-center gap-3">
          <div
            className="w-9 h-9 border-2 border-[#231F1A] bg-[#F3EEDC] flex items-center justify-center shrink-0"
            style={isOver ? { borderColor: accentColor, color: accentColor } : {}}
          >
            <Upload size={16} strokeWidth={2} />
          </div>
          <div className="min-w-0">
            <div className="font-mono text-xs uppercase tracking-widest text-[#231F1A]">
              {label}
            </div>
            <div className="text-[10px] font-mono text-[#5A5449] mt-0.5">{hint}</div>
          </div>
        </div>
      )}
    </div>
  );
};
