import 'dotenv/config';
import { GoogleGenAI, ThinkingLevel, Type } from '@google/genai';
import express, { type Request, type Response } from 'express';
import fs from 'fs';
import path from 'path';
import { buildMockBriefing } from './src/data/mockInspections.ts';
import { DECLARATION_FIELDS_META } from './src/lib/constants.ts';
import { getMongoDb, isMongoConfigured } from './src/lib/mongodb.ts';
import { validateBase64Image } from './src/lib/validateImage.ts';
import { DEFAULT_RULES } from './src/rules/index.ts';
import { ComplianceEngine } from './src/services/compliance/ComplianceEngine.ts';
import { buildGenericMockFields } from './src/services/ocr/MockOCRService.ts';
import type {
  CommodityCategory,
  ComplianceResult,
  DeclarationKey,
  ExtractedField,
  Inspection,
  OfficerBriefing,
  Rule,
} from './src/types/index.ts';

const PORT = Number(process.env.PORT || 3000);
const OPENROUTER_URL = 'https://openrouter.ai/api/v1/chat/completions';
const GEMINI_MODEL = 'gemini-4-hydrogen';

function hasValidGeminiKey(): boolean {
  const key = process.env.GEMINI_API_KEY?.trim();
  return Boolean(key && key !== 'MY_GEMINI_API_KEY');
}

function getGeminiClient(): GoogleGenAI {
  return new GoogleGenAI({
    apiKey: process.env.GEMINI_API_KEY!.trim(),
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

function stripJsonFences(raw: string): string {
  return raw
    .trim()
    .replace(/^```(?:json)?\s*/i, '')
    .replace(/\s*```$/i, '')
    .trim();
}

function clampPct(n: unknown, fallback: number): number {
  const num = Number(n);
  if (!Number.isFinite(num)) return fallback;
  return Math.max(0, Math.min(100, num));
}

function clampConfidence(n: unknown, fallback = 0.7): number {
  const num = Number(n);
  if (!Number.isFinite(num)) return fallback;
  return Math.max(0, Math.min(1, num));
}

function mapVisionJsonToFields(parsed: Record<string, unknown>): ExtractedField[] {
  return DECLARATION_FIELDS_META.map((meta, idx) => {
    const rawEntry = parsed[meta.key] as Record<string, unknown> | undefined;
    const col = idx % 2;
    const row = Math.floor(idx / 2);

    const boxRaw = (rawEntry?.boundingBox ?? {}) as Record<string, unknown>;
    const rawValue = rawEntry && 'value' in rawEntry ? rawEntry.value : rawEntry ?? null;

    let normalizedValue: string | boolean | number | null = null;
    if (meta.inputType === 'boolean') {
      if (typeof rawValue === 'boolean') normalizedValue = rawValue;
      else if (typeof rawValue === 'string') {
        normalizedValue = ['true', 'yes', '1'].includes(rawValue.trim().toLowerCase());
      } else {
        normalizedValue = false;
      }
    } else if (meta.inputType === 'number') {
      const parsedNum = Number(rawValue);
      normalizedValue =
        rawValue !== null && rawValue !== '' && Number.isFinite(parsedNum) ? parsedNum : null;
    } else {
      normalizedValue =
        rawValue === null || rawValue === undefined || typeof rawValue === 'object'
          ? ''
          : String(rawValue);
    }

    return {
      key: meta.key as DeclarationKey,
      label: meta.label,
      value: normalizedValue,
      confidence: clampConfidence(rawEntry?.confidence, normalizedValue ? 0.82 : 0.45),
      boundingBox: {
        x: clampPct(boxRaw.x, 6 + col * 46),
        y: clampPct(boxRaw.y, 12 + row * 7),
        w: clampPct(boxRaw.w, 40),
        h: clampPct(boxRaw.h, 5.5),
      },
      source: 'ocr',
    };
  });
}

async function createApp() {
  const app = express();
  app.use(express.json({ limit: '18mb' }));

  app.get('/api/health', async (_req: Request, res: Response) => {
    const mongoConfigured = isMongoConfigured();
    const db = mongoConfigured ? await getMongoDb() : null;
    res.json({
      ok: true,
      data: {
        mongoConfigured,
        mongoConnected: Boolean(db),
        openrouterConfigured: Boolean(process.env.OPENROUTER_API_KEY?.trim()),
        geminiConfigured: hasValidGeminiKey(),
      },
    });
  });

  app.post('/api/ocr', async (req: Request, res: Response) => {
    try {
      const { imageBase64, mimeType } = (req.body || {}) as {
        imageBase64?: string;
        mimeType?: string;
      };

      if (!imageBase64 || !mimeType) {
        res.status(400).json({ ok: false, error: 'Missing imageBase64 or mimeType.' });
        return;
      }

      const validation = validateBase64Image(imageBase64, mimeType);
      if (!validation.valid) {
        res.status(400).json({ ok: false, error: validation.error });
        return;
      }

      const cleanBase64 = imageBase64.replace(/^data:image\/[a-zA-Z+]+;base64,/, '').trim();
      const keysList = DECLARATION_FIELDS_META.map((m) => m.key).join(', ');
      const prompt = [
        'Extract packaged commodity declarations from this Indian retail product label.',
        'Return STRICT JSON ONLY (no markdown prose, no commentary).',
        `Top-level object must contain keys: ${keysList}.`,
        'Each key must map to { "value": string | boolean | number | null, "confidence": number (0..1 approximate), "boundingBox": { "x": number, "y": number, "w": number, "h": number } } where boundingBox coordinates are 0..100 percentages of the image.',
        'For boolean fields (mrpTaxClause, isImported), return true or false. For fontHeightMm, estimate numeral height in mm as a number or null.',
        'Do NOT evaluate legal compliance or guess missing statutory declarations; return empty string or null if absent on the label.',
      ].join(' ');

      const openrouterKey = process.env.OPENROUTER_API_KEY?.trim();
      const visionModel =
        process.env.OPENROUTER_VISION_MODEL?.trim() || 'qwen/qwen2.5-vl-72b-instruct:free';

      // 1. OpenRouter Vision when OPENROUTER_API_KEY is explicitly configured
      if (openrouterKey) {
        const dataUri = `data:${mimeType};base64,${cleanBase64}`;
        const orRes = await fetch(OPENROUTER_URL, {
          method: 'POST',
          headers: {
            Authorization: `Bearer ${openrouterKey}`,
            'Content-Type': 'application/json',
            'HTTP-Referer': process.env.APP_URL || 'http://localhost:3000',
            'X-Title': 'LegalMetrology Guard',
          },
          body: JSON.stringify({
            model: visionModel,
            temperature: 0.1,
            messages: [
              {
                role: 'user',
                content: [
                  { type: 'text', text: prompt },
                  { type: 'image_url', image_url: { url: dataUri } },
                ],
              },
            ],
          }),
        });

        if (orRes.ok) {
          const payload = (await orRes.json()) as {
            choices?: Array<{ message?: { content?: string } }>;
          };
          const content = payload.choices?.[0]?.message?.content;
          if (content) {
            try {
              const parsed = JSON.parse(stripJsonFences(content)) as Record<string, unknown>;
              const fields = mapVisionJsonToFields(parsed);
              res.json({
                ok: true,
                data: {
                  fields,
                  source: 'openrouter',
                  note: `Extracted via OpenRouter (${visionModel}) — confidence scores are approximate and require officer review.`,
                },
              });
              return;
            } catch {
              // Fall through to Gemini or offline mock
            }
          }
        }
      }

      // 2. Server-side Gemini Vision via @google/genai when GEMINI_API_KEY is available
      if (hasValidGeminiKey()) {
        try {
          const ai = getGeminiClient();
          const response = await ai.models.generateContent({
            model: GEMINI_MODEL,
            contents: {
              parts: [
                {
                  inlineData: {
                    mimeType,
                    data: cleanBase64,
                  },
                },
                { text: prompt },
              ],
            },
            config: {
              responseMimeType: 'application/json',
              thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
            },
          });

          const rawText = response.text;
          if (rawText) {
            const parsed = JSON.parse(stripJsonFences(rawText)) as Record<string, unknown>;
            const fields = mapVisionJsonToFields(parsed);
            res.json({
              ok: true,
              data: {
                fields,
                source: 'gemini',
                note: `Extracted via Gemini Vision (${GEMINI_MODEL}) — confidence values are approximate and require officer verification.`,
              },
            });
            return;
          }
        } catch (err) {
          const msg = err instanceof Error ? err.message : 'Vision extraction failed';
          res.json({
            ok: true,
            data: {
              fields: buildGenericMockFields(),
              source: 'mock-fallback',
              note: `Vision extraction encountered an issue (${msg}) — loaded offline OCR template for manual verification.`,
            },
          });
          return;
        }
      }

      // 3. Offline fallback when neither key is configured
      res.json({
        ok: true,
        data: {
          fields: buildGenericMockFields(),
          source: 'mock-fallback',
          note: 'No Vision AI key configured (GEMINI_API_KEY or OPENROUTER_API_KEY) — loaded offline OCR template for manual verification.',
        },
      });
    } catch {
      res.status(500).json({ ok: false, error: 'Failed to process OCR extraction request.' });
    }
  });

  app.post('/api/compliance', (req: Request, res: Response) => {
    try {
      const { declarations, rules, commodityType } = (req.body || {}) as {
        declarations?: ExtractedField[];
        rules?: Rule[];
        commodityType?: CommodityCategory;
      };

      if (!Array.isArray(declarations)) {
        res.status(400).json({ ok: false, error: 'declarations array is required.' });
        return;
      }

      const result = ComplianceEngine.evaluate(
        declarations,
        Array.isArray(rules) && rules.length > 0 ? rules : DEFAULT_RULES,
        commodityType
      );
      res.json({ ok: true, data: result });
    } catch {
      res.status(500).json({ ok: false, error: 'Compliance evaluation failed.' });
    }
  });

  app.post('/api/ai/summary', async (req: Request, res: Response) => {
    try {
      const { productName, result } = (req.body || {}) as {
        productName?: string;
        result?: ComplianceResult;
      };

      if (!productName || !result) {
        res.status(400).json({ ok: false, error: 'productName and result are required.' });
        return;
      }

      const mockFallback = buildMockBriefing(productName, result);
      const promptUsed = [
        'You are a technical assistant supporting an authorized Indian Legal Metrology Officer.',
        'Explain ONLY the deterministic compliance findings supplied below in clear, concise plain language.',
        'STRICT CONSTRAINTS: Do NOT invent new violations, do NOT state final legal verdicts, and end with concrete inspector next steps.',
        `Product: ${productName}`,
        `Deterministic Score: ${result.score}/100 | Status: ${result.status}`,
        `Passed Rules Count: ${result.passedRules.length}`,
        `Violations: ${JSON.stringify(result.violations)}`,
      ].join('\n');

      const openrouterKey = process.env.OPENROUTER_API_KEY?.trim();
      const textModel =
        process.env.OPENROUTER_MODEL?.trim() || 'meta-llama/llama-3.3-70b-instruct:free';

      // 1. OpenRouter when explicitly configured
      if (openrouterKey) {
        const orPrompt = `${promptUsed}\nReturn STRICT JSON ONLY with keys: { "plainSummary": string, "riskLevel": "LOW"|"MODERATE"|"HIGH"|"CRITICAL", "inspectorNextSteps": string[] }.`;
        const orRes = await fetch(OPENROUTER_URL, {
          method: 'POST',
          headers: {
            Authorization: `Bearer ${openrouterKey}`,
            'Content-Type': 'application/json',
            'HTTP-Referer': process.env.APP_URL || 'http://localhost:3000',
            'X-Title': 'LegalMetrology Guard',
          },
          body: JSON.stringify({
            model: textModel,
            temperature: 0.2,
            messages: [{ role: 'user', content: orPrompt }],
          }),
        });

        if (orRes.ok) {
          const payload = (await orRes.json()) as {
            choices?: Array<{ message?: { content?: string } }>;
          };
          const rawContent = payload.choices?.[0]?.message?.content;
          if (rawContent) {
            try {
              const parsed = JSON.parse(stripJsonFences(rawContent)) as {
                plainSummary?: string;
                riskLevel?: OfficerBriefing['riskLevel'];
                inspectorNextSteps?: string[];
              };
              const briefing: OfficerBriefing = {
                plainSummary: parsed.plainSummary || mockFallback.plainSummary,
                riskLevel: parsed.riskLevel || mockFallback.riskLevel,
                inspectorNextSteps:
                  Array.isArray(parsed.inspectorNextSteps) && parsed.inspectorNextSteps.length > 0
                    ? parsed.inspectorNextSteps
                    : mockFallback.inspectorNextSteps,
                promptUsed: orPrompt,
                rawResponse: rawContent,
                advisoryNotice: mockFallback.advisoryNotice,
                generatedAt: new Date().toISOString(),
                source: 'openrouter',
              };
              res.json({ ok: true, data: briefing });
              return;
            } catch {
              // Fall through to Gemini or offline fallback
            }
          }
        }
      }

      // 2. Server-side Gemini via @google/genai when GEMINI_API_KEY is available
      if (hasValidGeminiKey()) {
        try {
          const ai = getGeminiClient();
          const response = await ai.models.generateContent({
            model: GEMINI_MODEL,
            contents: promptUsed,
            config: {
              responseMimeType: 'application/json',
              thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
              responseSchema: {
                type: Type.OBJECT,
                properties: {
                  plainSummary: {
                    type: Type.STRING,
                    description:
                      'Clear 2-3 sentence advisory explanation of the deterministic findings without inventing violations or declaring legal verdicts.',
                  },
                  riskLevel: {
                    type: Type.STRING,
                    description: 'One of LOW, MODERATE, HIGH, CRITICAL.',
                  },
                  inspectorNextSteps: {
                    type: Type.ARRAY,
                    items: { type: Type.STRING },
                    description: '2 to 4 concrete field/documentary verification steps for the officer.',
                  },
                },
                required: ['plainSummary', 'riskLevel', 'inspectorNextSteps'],
              },
            },
          });

          const rawText = response.text;
          if (rawText) {
            const parsed = JSON.parse(stripJsonFences(rawText)) as {
              plainSummary?: string;
              riskLevel?: string;
              inspectorNextSteps?: string[];
            };
            const validRisk =
              parsed.riskLevel === 'LOW' ||
              parsed.riskLevel === 'MODERATE' ||
              parsed.riskLevel === 'HIGH' ||
              parsed.riskLevel === 'CRITICAL'
                ? parsed.riskLevel
                : mockFallback.riskLevel;

            const briefing: OfficerBriefing = {
              plainSummary: parsed.plainSummary || mockFallback.plainSummary,
              riskLevel: validRisk,
              inspectorNextSteps:
                Array.isArray(parsed.inspectorNextSteps) && parsed.inspectorNextSteps.length > 0
                  ? parsed.inspectorNextSteps
                  : mockFallback.inspectorNextSteps,
              promptUsed,
              rawResponse: rawText,
              advisoryNotice: mockFallback.advisoryNotice,
              generatedAt: new Date().toISOString(),
              source: 'gemini',
            };
            res.json({ ok: true, data: briefing });
            return;
          }
        } catch (err) {
          const msg = err instanceof Error ? err.message : 'AI summary error';
          res.json({
            ok: true,
            data: {
              ...mockFallback,
              promptUsed,
              rawResponse: `Fallback triggered: ${msg}`,
            },
          });
          return;
        }
      }

      // 3. Offline advisory fallback
      res.json({ ok: true, data: mockFallback });
    } catch {
      res.status(500).json({ ok: false, error: 'Failed to generate AI officer briefing.' });
    }
  });

  app.get('/api/inspections', async (req: Request, res: Response) => {
    try {
      const db = await getMongoDb();
      if (!db) {
        res.json({
          ok: true,
          data: null,
          meta: { storageMode: 'localStorage', reason: 'MongoDB not configured' },
        });
        return;
      }

      const id = typeof req.query.id === 'string' ? req.query.id.trim() : '';
      const collection = db.collection<Inspection>('inspections');

      if (id) {
        const doc = await collection.findOne({ id }, { projection: { _id: 0 } });
        res.json({ ok: true, data: doc ?? null, meta: { storageMode: 'mongodb' } });
        return;
      }

      const docs = await collection
        .find({}, { projection: { _id: 0 } })
        .sort({ updatedAt: -1 })
        .limit(200)
        .toArray();
      res.json({ ok: true, data: docs, meta: { storageMode: 'mongodb' } });
    } catch {
      res.status(500).json({ ok: false, error: 'Failed to load inspections.' });
    }
  });

  app.post('/api/inspections', async (req: Request, res: Response) => {
    try {
      const inspection = req.body as Inspection | undefined;
      if (!inspection || !inspection.id || !inspection.inspectionNumber) {
        res.status(400).json({ ok: false, error: 'Valid inspection payload with id is required.' });
        return;
      }

      const db = await getMongoDb();
      if (!db) {
        res.json({
          ok: true,
          data: inspection,
          meta: { storageMode: 'localStorage' },
        });
        return;
      }

      const collection = db.collection<Inspection>('inspections');
      await collection.updateOne(
        { id: inspection.id },
        { $set: inspection },
        { upsert: true }
      );
      res.json({ ok: true, data: inspection, meta: { storageMode: 'mongodb' } });
    } catch {
      res.status(500).json({ ok: false, error: 'Failed to save inspection.' });
    }
  });

  app.delete('/api/inspections', async (req: Request, res: Response) => {
    try {
      const id = typeof req.query.id === 'string' ? req.query.id.trim() : '';
      if (!id) {
        res.status(400).json({ ok: false, error: 'Inspection id query parameter is required.' });
        return;
      }

      const db = await getMongoDb();
      if (!db) {
        res.json({ ok: true, data: { deletedId: id }, meta: { storageMode: 'localStorage' } });
        return;
      }

      await db.collection<Inspection>('inspections').deleteOne({ id });
      res.json({ ok: true, data: { deletedId: id }, meta: { storageMode: 'mongodb' } });
    } catch {
      res.status(500).json({ ok: false, error: 'Failed to delete inspection.' });
    }
  });

  // Vite dev middleware in development, static dist/ bundle in production
  const distDir = path.resolve(process.cwd(), 'dist');
  const distIndexExists = fs.existsSync(path.join(distDir, 'index.html'));
  const isDev =
    process.env.npm_lifecycle_event === 'dev' ||
    (!distIndexExists && process.env.NODE_ENV !== 'production');

  if (isDev) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    app.use(express.static(distDir));
    app.get('*', (_req: Request, res: Response) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`LegalMetrology Guard listening on http://localhost:${PORT}`);
  });
}

createApp().catch((err) => {
  console.error('Fatal server startup error:', err);
  process.exit(1);
});
