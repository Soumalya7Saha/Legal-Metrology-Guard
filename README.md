<div align="center">

# ⚖️ LegalMetrology Guard

**Packaged Commodities Compliance Verification System**  
*Built for Smart India Hackathon 2026 (PS SIH26034) — Directorate of Legal Metrology, Department of Consumer Affairs, Government of India*

[![SIH 2026](https://img.shields.io/badge/SIH_2026-PS_SIH26034-FF9933?style=for-the-badge&logo=government&logoColor=white)](#)
[![Rules](https://img.shields.io/badge/Legal_Metrology-PC_Rules_2011-138808?style=for-the-badge)](#)
[![React](https://img.shields.io/badge/React_+_Vite-20232A?style=for-the-badge&logo=react&logoColor=61DAFB)](#)
[![TypeScript](https://img.shields.io/badge/TypeScript-007ACC?style=for-the-badge&logo=typescript&logoColor=white)](#)
[![Express](https://img.shields.io/badge/Express-000000?style=for-the-badge&logo=express&logoColor=white)](#)
[![Vitest](https://img.shields.io/badge/Tested_with-Vitest-6E9F18?style=for-the-badge&logo=vitest&logoColor=white)](#)

<p align="center">
  <a href="#-quick-start">Quick Start</a> •
  <a href="#-key-features">Key Features</a> •
  <a href="#%EF%B8%8F-architecture">Architecture</a> •
  <a href="#-demo-scenarios-offline-benchmark">Demo Benchmark</a> •
  <a href="#-api-reference">API Reference</a>
</p>

</div>

---

**LegalMetrology Guard** inspects retail packaged commodity labels against the **Legal Metrology (Packaged Commodities) Rules, 2011** (including **GSR 779(E)** Unit Sale Price amendments) and compiles print-ready **Form LM-01 Statutory Inspection & Show-Cause Notices**.

> [!IMPORTANT]
> ### 🛡️ Core Principle (Non-Negotiable): AI Never Decides Compliance
> - **Vision / LLM models** *only* extract raw declaration text with approximate bounding coordinates and explain deterministic findings in plain language.
> - **Pass/Fail status, penalty weights, and compliance scores (0–100)** are computed exclusively by a **deterministic, pure-function rules engine** (`src/rules/` & `src/services/compliance/ComplianceEngine.ts`).
> - Every AI narrative is explicitly labeled **"Advisory only — must be reviewed by an authorized Legal Metrology Officer"** and exposes its exact prompt + raw response via the **Prompt Debugger** modal.

---

## ✨ Key Features

| Module | Route | Capabilities |
| :--- | :---: | :--- |
| **7-Stage Inspection Pipeline** | `/scan` | Drag-and-drop upload (JPG/PNG/WEBP, 12 MB limit) or live camera (`getUserMedia` with framing overlay & stream cleanup) → Preprocessing → Edge Detection → OCR → Field Classification → Rule Engine → Risk Scoring → Form LM-01. |
| **Interactive Bounding-Box Verification** | `/results/[id]` | Click/hover boxes on the package photo to jump to form fields (low-confidence `< 60%` highlighted in amber). Live edits re-run the rules engine (debounced) and log a `FIELD_EDIT` audit event. |
| **Print-Ready Form LM-01 Notice** | `/report/[id]` | Official GoI / DoCA format with National Emblem, deterministic QR verification stamp, Exhibit A photo, statutory declarations schedule, broken-rules matrix, digital signature seal, and `@media print` A4 layout. |
| **Searchable Inspection Registry** | `/history` | Filter by status, category, date range, or text; sortable columns; `ADMIN`-only delete; formula-injection-safe CSV export (`= + - @` cells escaped). |
| **Rules Configurator & Audit Trail** | `/admin` | Toggle rules, tune severity/weights, reset to Gazette defaults, and inspect chronological audit logs (`SCAN`, `FIELD_EDIT`, `RULE_CHANGE`, `NOTICE_DOWNLOAD`, `DELETE`). |
| **Zero-Config Offline Demo Mode** | `/` | 5 curated Indian product scenarios work out of the box with zero environment variables. |

---

## 🏗️ Architecture

```mermaid
flowchart TB
    subgraph Browser["🖥️ Browser (React + Vite + Tailwind)"]
        Pages["Pages: /  /scan  /results/:id  /report/:id  /history  /admin"]
        Engine["⚖️ Deterministic Engine<br/>src/rules/* • ComplianceEngine • RiskScorer • ReportGenerator"]
        Fallback["💾 localStorage Fallback<br/>src/lib/storage.ts"]
    end

    subgraph Server["⚙️ Express Server (server.ts — Port 3000)"]
        API_OCR["POST /api/ocr"]
        API_COMP["POST /api/compliance"]
        API_AI["POST /api/ai/summary"]
        API_DB["CRUD /api/inspections"]
    end

    subgraph External["☁️ Optional Live Integrations"]
        OR_V["OpenRouter Vision<br/>(MockOCR Fallback)"]
        OR_T["OpenRouter Text LLM<br/>(MockAI Fallback)"]
        MONGO["MongoDB Atlas<br/>(localStorage Fallback)"]
    end

    Browser -->|HTTP JSON API| Server
    API_OCR --> OR_V
    API_COMP --> Engine
    API_AI --> OR_T
    API_DB --> MONGO
```

> [!NOTE]
> **Runtime Note:** Runs as a full-stack React + TypeScript + Express (`server.ts`) app on port `3000` (Vite dev middleware in development, static `dist/` bundle in production), keeping `src/rules/`, `src/services/`, `src/data/`, `src/lib/`, `src/components/`, and `src/pages/` cleanly decoupled.

---

## 🚀 Quick Start

Zero `.env` configuration is required to run **Demo Mode**, live field editing, Form LM-01 printing, CSV export, and admin audit logging.

```bash
# 1. Install dependencies
npm install

# 2. Run Vitest unit suite (all 11 rules & 5 demo products)
npm test

# 3. Build frontend bundle
npm run build

# 4. Start Express + Vite dev server on http://localhost:3000
npm run dev
```

<details>
<summary><strong>🔧 Optional: Live Integrations Setup (MongoDB Atlas & OpenRouter)</strong></summary>

Copy `.env.example` to `.env` or set these variables in your host environment:

### 1. MongoDB Atlas (Free Tier M0)
1. Create a free M0 cluster on MongoDB Atlas and add a database user with read/write access.
2. Whitelist your server IP (or `0.0.0.0/0` for development) under **Network Access**.
3. Set `MONGODB_URI` to your connection string and `MONGODB_DB=legal_metrology`.
   - *When unset or unreachable, the app automatically falls back to browser `localStorage` and shows a storage-mode banner on the Dashboard.*

### 2. OpenRouter (Vision OCR & Officer Briefing)
1. Generate an API key at OpenRouter and set `OPENROUTER_API_KEY` *(server-side only; never exposed to the client bundle)*.
2. Configure models:
   - `OPENROUTER_MODEL` (default: `meta-llama/llama-3.3-70b-instruct:free`)
   - `OPENROUTER_VISION_MODEL` (e.g., `qwen/qwen2.5-vl-72b-instruct:free`)
3. **Graceful Rate-Limit Fallback:** Free OpenRouter models enforce per-minute rate limits (`HTTP 429`). Any `429`, non-vision model error, or malformed JSON automatically falls back to `MockOCRService` / `MockAIService` with a clear status notice. VLM confidence scores are approximate heuristics and must be verified by an officer.

</details>

---

## 🧪 Demo Scenarios (Offline Benchmark)

| # | Product | Status | Score | Statutory Test Focus |
| :-: | :--- | :---: | :-: | :--- |
| **1** | **Shree Annapurna Basmati Rice** (5 kg) | 🟢 `COMPLIANT` | **98** | Complete address + PIN, SI units (`5 kg`), valid USP (`₹125.00/kg`), dual consumer care contacts *(optical font-height confidence `< 0.6` deducts half minor weight = 2 pts)* |
| **2** | **FreshHarvest Mustard Oil** (1 L) | 🟡 `NEEDS_REVIEW` | **82** | Blurred shrink-sleeve consumer care email (`0.44` confidence), non-standard date abbreviation (`JAN'26` / `12M`) |
| **3** | **CrispyBite Masala Potato Chips** (150 g) | 🔴 `NON_COMPLIANT` | **56** | Missing Unit Sale Price on pack `> 100 g`, missing consumer care email, generic commodity name omitted on PDP |
| **4** | **GlowSkin Korean Face Wash** (100 ml) | 🔴 `NON_COMPLIANT` | **42** | Imported commodity missing Country of Origin & Indian importer details (Rule 6(1)(b)), foreign address without PIN, missing tax clause |
| **5** | **PowerMax Pro Protein Bar** (60 g) | 🔴 `NON_COMPLIANT` | **32** | Illegal unit `"60 gms"`, incomplete manufacturer address (no PIN), missing batch number, missing `"inclusive of all taxes"` clause |

---

## 📡 API Reference

<details>
<summary><strong>View All 7 Express API Endpoints</strong></summary>

| Method & Path | Payload / Query | Description |
| :--- | :--- | :--- |
| `GET /api/health` | — | Reports MongoDB & OpenRouter configuration flags *(no secrets)* |
| `POST /api/ocr` | `{ imageBase64, mimeType }` | Validates MIME (`jpg/png/webp`) & size (`<= 12 MB`), calls OpenRouter Vision or mock fallback |
| `POST /api/compliance` | `{ declarations, rules?, commodityType? }` | Runs deterministic `ComplianceEngine.evaluate()` |
| `POST /api/ai/summary` | `{ productName, result, declarations }` | Generates advisory `OfficerBriefing` with `promptUsed` |
| `GET /api/inspections` | Optional `?id=` | Lists or retrieves inspection records from MongoDB |
| `POST /api/inspections` | `Inspection` JSON | Upserts inspection record by `id` |
| `DELETE /api/inspections` | `?id=` | Deletes inspection record by `id` |

</details>

---

## 🛠️ Extending & Testing

### Adding a New Statutory Rule
1. Define the rule (`id`, `ruleRef`, default severity, weight, legal basis, recommended action) in `DEFAULT_RULES` and `RULE_RELEVANT_KEYS` inside `src/rules/defaults.ts`.
2. Write a pure validator function `(ctx, rule) => Violation | null` in `src/rules/validators.ts` and register it in `VALIDATOR_MAP`.
3. Add pass/fail unit tests in `tests/rules.test.ts` and verify with `npm test`.

### Quality Checks
```bash
npm test      # Vitest rules engine & demo benchmark tests
npm run lint  # TypeScript strict typecheck (tsc --noEmit)
npm run build # Production Vite build
```

---

> [!WARNING]
> ### Honest Limitations & Production Readiness Notice
> - **Not a Certified Legal Decision System:** This prototype demonstrates automated packaged-commodity screening for SIH 2026 (PS SIH26034). Statutory thresholds (especially Rule 9 font-height minimums and food/cosmetic exemptions) must be validated by qualified Legal Metrology legal staff before operational enforcement.
> - **Demo Role Switcher Only:** The `ADMIN / INSPECTOR / VIEWER` switcher is a client-side RBAC demo persisted in `localStorage` — **not real authentication**. Production requires SSO/OAuth2 + server-side JWT/session RBAC on every endpoint.
> - **Audit Immutability & Data Retention:** Production environments require append-only server-side audit storage (WORM logs), signed Form LM-01 PDFs with eSign/DSC, and statutory retention schedules.
