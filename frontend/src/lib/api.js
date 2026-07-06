const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
export const API = `${BACKEND_URL}/api`;

/**
 * Generate a single QR code. Returns a Blob (image/png).
 */
export async function generateSingleQR({ url, size, colorDark, colorLight, ecLevel, logoFile }) {
  const fd = new FormData();
  fd.append("url", url);
  fd.append("size", String(size));
  fd.append("color_dark", colorDark);
  fd.append("color_light", colorLight);
  fd.append("ec_level", ecLevel);
  if (logoFile) fd.append("logo", logoFile);

  const res = await fetch(`${API}/qr/generate`, { method: "POST", body: fd });
  if (!res.ok) {
    const err = await safeJson(res);
    throw new Error(err?.detail || `Request failed (${res.status})`);
  }
  return await res.blob();
}

/**
 * Batch generate. Returns a Blob (application/zip).
 */
export async function generateBatchQR({ csvText, csvFile, size, colorDark, colorLight, ecLevel, logoFile }) {
  const fd = new FormData();
  fd.append("csv_text", csvText || "");
  fd.append("size", String(size));
  fd.append("color_dark", colorDark);
  fd.append("color_light", colorLight);
  fd.append("ec_level", ecLevel);
  if (logoFile) fd.append("logo", logoFile);
  if (csvFile) fd.append("csv_file", csvFile);

  const res = await fetch(`${API}/qr/batch`, { method: "POST", body: fd });
  if (!res.ok) {
    const err = await safeJson(res);
    throw new Error(err?.detail || `Batch failed (${res.status})`);
  }
  return await res.blob();
}

async function safeJson(res) {
  try { return await res.json(); } catch { return null; }
}

export function downloadBlob(blob, filename) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
