# Scan & Go — QR Ticket Generator

## Original problem statement
User provided a single-file HTML mockup of a vintage "admit one" ticket-stub QR generator and asked to upgrade it into a real full-stack web app with:
1. Single QR generation (link -> scannable code)
2. Batch mode — paste a CSV of links and download a ZIP of QR PNGs
3. Logo embedding — stamp a user-uploaded logo at the center of the QR
4. Turn it into a real deployable app (FastAPI backend + React frontend)

User choices: All 4 features. FastAPI+Mongo backend. NO analytics/redirect service. NO auth. User-uploadable logo.

## Architecture
- Backend: FastAPI, `qrcode[pil]`, `Pillow`. Endpoints:
  - `GET  /api/`               – health
  - `POST /api/qr/generate`    – multipart form: url, size, color_dark, color_light, ec_level, logo? → image/png
  - `POST /api/qr/batch`       – multipart form: csv_text, csv_file?, size, color, ec_level, logo? → application/zip (PNGs + manifest.csv)
- Frontend: React (CRA) + Tailwind + shadcn (kept but overridden with vintage ticket design) + sonner toasts. Vintage paper aesthetic — Special Elite + JetBrains Mono + IBM Plex Mono. Cream `#F3EEDC`, ink `#231F1A`, stamp red `#B33A3A`, teal `#3E6259`.
- Mongo present via env (unused in QR logic — reserved for future features).

## What's been implemented (2026-02)
- Ticket-stub hero, single generator, batch generator with `Load sample`, live count / 500 cap, empty-state toast.
- Logo upload + preview + clear (both single and batch). EC auto-upgrades to H when a logo is present so scanability is preserved.
- CSV parser accepts: single URL per line, `name,url` pairs, and CSV with header row (`name,url`).
- ZIP output includes `manifest.csv` mapping each PNG filename → source URL.
- Toasts, hard-shadow buttons, perforated divider, "stamp-in" animation on QR reveal.
- All key interactive elements have kebab-case `data-testid`.

## Backlog (P1 / P2, deferred)
- P1: Live "quick preview" using client-side qrcodejs while typing (so single mode feels instant).
- P1: Drag-and-drop CSV / logo drop zones.
- P2: Analytics redirect service (skipped by user, can be added later).
- P2: Save QR history to Mongo when user chooses to enable auth.
- P2: Print sheet mode — auto-layout multiple tickets on an A4/Letter PDF.
- P2: Vector output (SVG) alongside PNG.

## Test credentials
None — no auth required.
