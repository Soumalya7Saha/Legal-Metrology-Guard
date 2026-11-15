# LegalMetrology Guard (SIH 2026 — PS SIH26034)

**Packaged Commodities Compliance Verification System** built for the **Directorate of Legal Metrology, Department of Consumer Affairs, Government of India**.

LegalMetrology Guard inspects retail packaged commodity labels against the **Legal Metrology (Packaged Commodities) Rules, 2011** (including **GSR 779(E)** Unit Sale Price amendments) and produces print-ready **Form LM-01 Statutory Inspection & Show-Cause Notices**.

---

## Core Principle (Non-Negotiable)

**AI never decides compliance.**

- Vision / LLM models only:
  1. Extract raw declaration text and approximate bounding coordinates from label images.
  2. Explain deterministic findings in plain language for the inspecting officer.
- **Pass/Fail status, penalty weights, and compliance scores (0–100) are computed exclusively by a deterministic, pure-function rules engine (`src/rules/` & `src/services/compliance/ComplianceEngine.ts`).**
- Every AI narrative is explicitly labeled **"Advisory only — must be reviewed by an authorized Legal Metrology Officer"** and exposes its exact prompt + raw response via the **Prompt Debugger** modal.

---

## Key Features

- **7-Stage Inspection Pipeline (`/scan`)**: Drag-and-drop image upload (JPG/PNG/WEBP, 12 MB client + server limit) or live camera capture (`getUserMedia` with framing overlay & stream cleanup) feeding Preprocessing → Edge Detection → OCR → Field Classification → Deterministic Rule Engine → Risk Scoring → Form LM-01 compilation.
- **Interactive Bounding-Box Verification (`/results/[id]`)**: Hover or click bounding boxes on the package image to jump to the corresponding form field (low-confidence fields `< 60%` highlighted in amber). Editing any field re-runs the deterministic rules engine live (debounced) and records a `FIELD_EDIT` audit entry.
- **Print-Ready Form LM-01 Notice (`/report/[id]`)**: Official Government of India / Department of Consumer Affairs format with National Emblem, deterministic QR verification stamp, Exhibit A package photo, statutory declarations schedule, broken-rules matrix, digital signature seal, and `@media print` A4 styling.
- **Searchable Inspection Registry (`/history`)**: Filter by status, commodity category, date range, or text query; sort columns; delete records (`ADMIN` only); and export formula-injection-safe CSV (`= + - @` prefixed cells escaped).
- **Rules Configurator & Security Audit Trail (`/admin`)**: Enable/disable rules, adjust severity/weights, reset to Gazette defaults, and inspect chronological audit events (`SCAN`, `FIELD_EDIT`, `RULE_CHANGE`, `NOTICE_DOWNLOAD`, `DELETE`).
- **Offline Demo Mode**: 5 curated Indian product scenarios work immediately with zero environment variables configured.

---

## Architecture Overview

```
Browser (React + Vite + Tailwind)
  ├── Pages: /, /scan, /results/:id, /report/:id, /history, /admin
  ├── Services: RealOCRService / MockOCRService, RealAIService / MockAIService
  ├── Deterministic Engine: src/rules/* + ComplianceEngine + RiskScorer + ReportGenerator
  └── Fallback Persistence: src/lib/storage.ts (localStorage when MongoDB is unset)
         │
         ▼  (HTTP JSON API)
Express Server (server.ts, port 3000)
  ├── POST /api/ocr          -> OpenRouter Vision (or Mock fallback)
  ├── POST /api/compliance   -> Pure ComplianceEngine.evaluate()
  ├── POST /api/ai/summary   -> OpenRouter Text LLM (or Mock fallback)
  └── /api/inspections       -> MongoDB Atlas driver (or localStorage fallback)
```

> **Runtime Note:** This workspace runs as a full-stack React + TypeScript + Express (`server.ts`) application on port 3000 (Vite dev middleware in development, static `dist/` bundle in production), keeping the `src/rules/`, `src/services/`, `src/data/`, `src/lib/`, `src/components/`, and `src/pages/` modular architecture cleanly decoupled.

---

## Quick Start

```bash
npm install
npm test        # Runs Vitest unit suite for all 11 rules & 5 demo products
npm run build   # Builds frontend bundle
npm run dev     # Starts Express + Vite dev server on http://localhost:3000
```

Zero `.env` configuration is required to run Demo Mode, live field editing, Form LM-01 printing, CSV export, and admin audit logging.

---

## Environment Setup (Optional Live Integrations)

Copy `.env.example` to `.env` or set environment variables in your host:

### 1. MongoDB Atlas (Free Tier M0)
1. Create a free M0 cluster at MongoDB Atlas.
2. Create a database user (`Database Access`) with read/write access.
3. Add your server IP (or `0.0.0.0/0` for development) in `Network Access`.
4. Copy the connection string into `MONGODB_URI` and set `MONGODB_DB=legal_metrology`.
   - When unset or unreachable, the app automatically falls back to browser `localStorage` and displays a storage-mode banner on the Dashboard.

### 2. OpenRouter (Vision OCR & Officer Briefing)
1. Generate an API key at OpenRouter and set `OPENROUTER_API_KEY` (server-side only; never exposed to the client bundle).
2. Set `OPENROUTER_MODEL` (default: `meta-llama/llama-3.3-70b-instruct:free`) and `OPENROUTER_VISION_MODEL` (e.g. `qwen/qwen2.5-vl-72b-instruct:free`).
3. **Free-Tier Rate Limits & Confidence**: Free OpenRouter models enforce per-minute rate limits (`HTTP 429`). Any `429`, non-vision model error, or invalid JSON response gracefully falls back to `MockOCRService` / `MockAIService` with a clear status notice. Note that VLM-reported confidence scores are approximate heuristics and must be verified by an officer.

---

## Demo Scenarios (Offline Benchmark)

| # | Product | Expected Status | Score | Test Focus |
|---|---|---|---|---|
| 1 | Shree Annapurna Basmati Rice (5 kg) | `COMPLIANT` | **98** | Complete address + PIN, SI units (`5 kg`), valid USP (`₹125.00/kg`), dual consumer care contacts (optical font-height confidence < 0.6 deducts half minor weight = 2 pts) |
| 2 | FreshHarvest Mustard Oil (1 L) | `NEEDS_REVIEW` | **82** | Blurred shrink-sleeve consumer care email (`0.44` confidence), non-standard date abbreviation (`JAN'26` / `12M`) |
| 3 | CrispyBite Masala Potato Chips (150 g) | `NON_COMPLIANT` | **56** | Missing Unit Sale Price on pack > 100 g, missing consumer care email, generic commodity name omitted on PDP |
| 4 | GlowSkin Korean Face Wash (100 ml) | `NON_COMPLIANT` | **42** | Imported commodity missing Country of Origin & Indian importer details (Rule 6(1)(b)), foreign address without PIN, missing tax clause |
| 5 | PowerMax Pro Protein Bar (60 g) | `NON_COMPLIANT` | **32** | Illegal unit `"60 gms"`, incomplete manufacturer address (no PIN), missing batch number, missing `"inclusive of all taxes"` clause |

---

## API Route Reference

| Method & Path | Request Body / Query | Description |
|---|---|---|
| `GET /api/health` | — | Reports MongoDB & OpenRouter configuration flags (no secrets) |
| `POST /api/ocr` | `{ imageBase64, mimeType }` | Validates MIME (`jpg/png/webp`) & size (`<= 12 MB`), calls OpenRouter Vision or offline mock fallback |
| `POST /api/compliance` | `{ declarations, rules?, commodityType? }` | Runs deterministic `ComplianceEngine.evaluate()` |
| `POST /api/ai/summary` | `{ productName, result, declarations }` | Generates advisory `OfficerBriefing` with `promptUsed` |
| `GET /api/inspections` | Optional `?id=` | Lists or retrieves inspection records from MongoDB |
| `POST /api/inspections` | `Inspection` JSON | Upserts inspection record by `id` |
| `DELETE /api/inspections` | `?id=` | Deletes inspection record by `id` |

---

## How to Add a New Statutory Rule

1. Add the rule definition (id, `ruleRef`, default severity, weight, legal basis, recommended action) to `DEFAULT_RULES` and `RULE_RELEVANT_KEYS` in `src/rules/defaults.ts`.
2. Write a pure validator function `(ctx, rule) => Violation | null` in `src/rules/validators.ts` and register it in `VALIDATOR_MAP`.
3. Add pass and fail unit tests in `tests/rules.test.ts` and run `npm test`.

---

## Testing

```bash
npm test      # Vitest rules engine & demo benchmark tests
npm run lint  # TypeScript strict typecheck (tsc --noEmit)
npm run build # Production Vite build
```

---

## Honest Limitations & Production Readiness Notice

- **Not a Certified Legal Decision System**: This prototype demonstrates automated packaged-commodity screening for SIH 2026 (PS SIH26034). Statutory thresholds (especially Rule 9 font-height minimums and food/cosmetic category exemptions) must be validated by qualified Legal Metrology legal staff before operational enforcement.
- **Demo Role Switcher Only**: The header/sidebar `ADMIN / INSPECTOR / VIEWER` switcher is a client-side RBAC demonstration persisted in `localStorage` — **it is not real authentication**. Production deployment requires SSO/OAuth2 + server-side JWT/session RBAC enforcement on every API endpoint.
- **Audit Immutability & Data Retention**: Production environments require append-only server-side audit storage (e.g., WORM logs), signed Form LM-01 PDFs with eSign/DSC, and statutory retention schedules.
