from fastapi import FastAPI, APIRouter, Form, File, UploadFile, HTTPException
from fastapi.responses import Response, StreamingResponse
from dotenv import load_dotenv
from starlette.middleware.cors import CORSMiddleware
from motor.motor_asyncio import AsyncIOMotorClient
import os
import io
import csv
import zipfile
import logging
import re
from pathlib import Path
from typing import Optional
from datetime import datetime, timezone

import qrcode
from qrcode.constants import ERROR_CORRECT_L, ERROR_CORRECT_M, ERROR_CORRECT_Q, ERROR_CORRECT_H
from PIL import Image


ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

# MongoDB connection (kept for env parity; not used by QR logic)
mongo_url = os.environ['MONGO_URL']
client = AsyncIOMotorClient(mongo_url)
db = client[os.environ['DB_NAME']]

app = FastAPI(title="Scan & Go — QR Ticket Generator")
api_router = APIRouter(prefix="/api")

EC_MAP = {
    "L": ERROR_CORRECT_L,
    "M": ERROR_CORRECT_M,
    "Q": ERROR_CORRECT_Q,
    "H": ERROR_CORRECT_H,
}

HEX_RE = re.compile(r"^#(?:[0-9a-fA-F]{3}|[0-9a-fA-F]{6})$")


def _normalize_url(u: str) -> str:
    u = u.strip()
    if not u:
        return u
    if not re.match(r"^https?://", u, re.IGNORECASE):
        # allow data:, mailto:, tel:, etc.; else prepend https
        if not re.match(r"^[a-zA-Z][a-zA-Z0-9+.-]*:", u):
            u = "https://" + u
    return u


def _safe_filename(name: str, fallback: str = "qr") -> str:
    name = (name or "").strip()
    name = re.sub(r"[^A-Za-z0-9_\-\. ]+", "_", name)
    name = re.sub(r"\s+", "_", name).strip("._-")
    return name or fallback


def _build_qr_image(
    text: str,
    size: int,
    color_dark: str,
    color_light: str,
    ec_level: str,
    logo_bytes: Optional[bytes],
) -> Image.Image:
    if not HEX_RE.match(color_dark):
        color_dark = "#231F1A"
    if not HEX_RE.match(color_light):
        color_light = "#FFFFFF"

    ec = EC_MAP.get(ec_level.upper(), ERROR_CORRECT_H if logo_bytes else ERROR_CORRECT_M)

    qr = qrcode.QRCode(
        version=None,
        error_correction=ec,
        box_size=10,
        border=2,
    )
    qr.add_data(text)
    qr.make(fit=True)

    img = qr.make_image(fill_color=color_dark, back_color=color_light).convert("RGBA")

    # Resize to requested pixel size (square)
    size = max(120, min(int(size or 512), 2048))
    img = img.resize((size, size), Image.NEAREST)

    if logo_bytes:
        try:
            logo = Image.open(io.BytesIO(logo_bytes)).convert("RGBA")
            # Logo occupies ~22% of QR width (safe with EC=H)
            logo_size = int(size * 0.22)
            logo.thumbnail((logo_size, logo_size), Image.LANCZOS)

            # White padded background behind logo for scanability
            pad = int(logo_size * 0.12)
            bg_size = (logo.width + pad * 2, logo.height + pad * 2)
            bg = Image.new("RGBA", bg_size, color_light)
            bg.paste(logo, (pad, pad), logo)

            pos = ((size - bg.width) // 2, (size - bg.height) // 2)
            img.paste(bg, pos, bg)
        except Exception as e:
            logging.warning(f"Logo embed failed: {e}")

    return img


def _img_to_png_bytes(img: Image.Image) -> bytes:
    buf = io.BytesIO()
    img.save(buf, format="PNG", optimize=True)
    return buf.getvalue()


def _parse_csv_lines(text: str):
    """
    Accepts:
      - one URL per line
      - "name,url" per line
      - CSV with header row (name,url) — auto-detected
    Returns: list of (filename, url)
    """
    rows = []
    if not text or not text.strip():
        return rows

    lines = [ln for ln in text.splitlines() if ln.strip()]
    if not lines:
        return rows

    # Try CSV reader
    try:
        reader = csv.reader(io.StringIO("\n".join(lines)))
        parsed = list(reader)
    except Exception:
        parsed = [[ln] for ln in lines]

    # Detect header
    start_idx = 0
    if parsed and len(parsed[0]) >= 2:
        h0 = parsed[0][0].strip().lower()
        h1 = parsed[0][1].strip().lower()
        if h0 in {"name", "filename", "label"} and h1 in {"url", "link", "href"}:
            start_idx = 1

    for i, row in enumerate(parsed[start_idx:], start=1):
        if not row:
            continue
        if len(row) == 1:
            url = row[0].strip()
            if not url:
                continue
            name = f"qr_{i:03d}"
        else:
            name = row[0].strip() or f"qr_{i:03d}"
            url = row[1].strip()
            if not url:
                continue
        rows.append((_safe_filename(name, f"qr_{i:03d}"), _normalize_url(url)))
    return rows


@api_router.get("/")
async def root():
    return {"service": "Scan & Go QR API", "status": "ok", "time": datetime.now(timezone.utc).isoformat()}


@api_router.post("/qr/generate")
async def generate_qr(
    url: str = Form(...),
    size: int = Form(512),
    color_dark: str = Form("#231F1A"),
    color_light: str = Form("#FFFFFF"),
    ec_level: str = Form("M"),
    logo: Optional[UploadFile] = File(None),
):
    url = _normalize_url(url)
    if not url:
        raise HTTPException(status_code=400, detail="URL is required")

    logo_bytes = None
    if logo is not None:
        contents = await logo.read()
        if contents:
            logo_bytes = contents

    img = _build_qr_image(url, size, color_dark, color_light, ec_level, logo_bytes)
    png = _img_to_png_bytes(img)
    return Response(
        content=png,
        media_type="image/png",
        headers={"Content-Disposition": 'inline; filename="qr-code.png"'},
    )


@api_router.post("/qr/batch")
async def batch_qr(
    csv_text: str = Form(""),
    size: int = Form(512),
    color_dark: str = Form("#231F1A"),
    color_light: str = Form("#FFFFFF"),
    ec_level: str = Form("M"),
    logo: Optional[UploadFile] = File(None),
    csv_file: Optional[UploadFile] = File(None),
):
    # Merge csv_text and uploaded csv_file
    combined_text = csv_text or ""
    if csv_file is not None:
        file_data = await csv_file.read()
        if file_data:
            try:
                decoded = file_data.decode("utf-8-sig")
            except UnicodeDecodeError:
                decoded = file_data.decode("latin-1", errors="ignore")
            combined_text = (combined_text + "\n" + decoded).strip()

    entries = _parse_csv_lines(combined_text)
    if not entries:
        raise HTTPException(status_code=400, detail="No valid URLs provided")

    if len(entries) > 500:
        raise HTTPException(status_code=400, detail="Batch limit is 500 entries")

    logo_bytes = None
    if logo is not None:
        contents = await logo.read()
        if contents:
            logo_bytes = contents

    zip_buf = io.BytesIO()
    manifest_lines = ["filename,url"]
    with zipfile.ZipFile(zip_buf, "w", zipfile.ZIP_DEFLATED) as zf:
        used = {}
        for name, url in entries:
            base = name
            n = used.get(base, 0)
            used[base] = n + 1
            fname = f"{base}.png" if n == 0 else f"{base}_{n+1}.png"

            img = _build_qr_image(url, size, color_dark, color_light, ec_level, logo_bytes)
            zf.writestr(fname, _img_to_png_bytes(img))
            manifest_lines.append(f"{fname},{url}")

        zf.writestr("manifest.csv", "\n".join(manifest_lines))

    zip_buf.seek(0)
    return StreamingResponse(
        zip_buf,
        media_type="application/zip",
        headers={"Content-Disposition": 'attachment; filename="qr-codes.zip"'},
    )


app.include_router(api_router)

app.add_middleware(
    CORSMiddleware,
    allow_credentials=True,
    allow_origins=os.environ.get('CORS_ORIGINS', '*').split(','),
    allow_methods=["*"],
    allow_headers=["*"],
)

logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s'
)
logger = logging.getLogger(__name__)


@app.on_event("shutdown")
async def shutdown_db_client():
    client.close()
