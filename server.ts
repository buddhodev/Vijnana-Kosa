import 'dotenv/config';
import express from 'express';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { GoogleGenAI, ThinkingLevel, Type } from '@google/genai';
import { IKS_CATALOG } from './src/data/iksCatalog.ts';
import {
  buildOaiPmhResponse,
  ExportFormat,
  normalizeForSearch,
  serializeCatalogBulk,
  serializeRecord,
  toIiifCollection,
  toIiifManifest,
} from './src/lib/metadataEngine.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const IS_PROD = process.env.NODE_ENV === 'production';

const VALID_ITEM_FORMATS: ExportFormat[] = [
  'bibtex',
  'ris',
  'csl',
  'dublincore',
  'tei',
  'marc21',
  'jsonld',
];

const VALID_BULK_FORMATS = ['bibtex', 'ris', 'csl', 'dublincore', 'jsonld', 'csv'] as const;
type BulkFormat = (typeof VALID_BULK_FORMATS)[number];

interface TranslationRequestItem {
  id: string;
  sanskrit?: string;
  english?: string;
  hindi?: string;
  summary?: string;
  technicalNote?: string;
}

interface TranslationResultItem {
  id: string;
  translation: string;
  summary?: string;
  technicalNote?: string;
}

const MAX_TRANSLATE_ITEMS = 15;
const MAX_FIELD_CHARS = 6000;
const MAX_NOTE_CHARS = 2500;
const MAX_SERVER_CACHE_ENTRIES = 4000;
const translationCache = new Map<string, Omit<TranslationResultItem, 'id'>>();

function cacheGet(key: string): Omit<TranslationResultItem, 'id'> | undefined {
  const hit = translationCache.get(key);
  if (hit !== undefined) {
    // Refresh LRU recency
    translationCache.delete(key);
    translationCache.set(key, hit);
  }
  return hit;
}

function cacheSet(key: string, value: Omit<TranslationResultItem, 'id'>): void {
  if (translationCache.has(key)) {
    translationCache.delete(key);
  } else if (translationCache.size >= MAX_SERVER_CACHE_ENTRIES) {
    const oldestKey = translationCache.keys().next().value;
    if (oldestKey !== undefined) {
      translationCache.delete(oldestKey);
    }
  }
  translationCache.set(key, value);
}

function hashTranslationItem(targetLanguage: string, item: TranslationRequestItem): string {
  return crypto
    .createHash('sha256')
    .update(
      JSON.stringify([
        targetLanguage.toLowerCase(),
        item.sanskrit ?? '',
        item.hindi ?? '',
        item.english ?? '',
        item.summary ?? '',
        item.technicalNote ?? '',
      ])
    )
    .digest('hex');
}

function sanitizeOptionalText(value: unknown, maxLen: number): string | undefined {
  if (typeof value !== 'string') return undefined;
  const trimmed = value.replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, '').trim();
  if (!trimmed) return undefined;
  return trimmed.length > maxLen ? trimmed.slice(0, maxLen) : trimmed;
}

function resolveBaseUrl(req: express.Request): string {
  if (process.env.APP_URL && process.env.APP_URL !== 'MY_APP_URL') {
    return process.env.APP_URL.replace(/\/$/, '');
  }
  const proto = req.headers['x-forwarded-proto']?.toString().split(',')[0] || req.protocol || 'http';
  const host = req.headers['x-forwarded-host']?.toString().split(',')[0] || req.get('host') || `localhost:${PORT}`;
  return `${proto}://${host}`;
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '512kb' }));

  app.use((req, res, next) => {
    // Enable CORS for external IIIF viewers (Mirador, Universal Viewer), OAI-PMH harvesters, and API routes
    res.setHeader('Access-Control-Allow-Origin', '*');
    res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Accept');
    if (req.method === 'OPTIONS') {
      res.sendStatus(204);
      return;
    }
    next();
  });

  // 1. Canonical JSON Catalog API with diacritic-insensitive query filtering
  app.get('/api/texts', (req, res) => {
    const q = typeof req.query.q === 'string' ? normalizeForSearch(req.query.q) : '';
    const discipline = typeof req.query.discipline === 'string' ? req.query.discipline : '';
    const era = typeof req.query.era === 'string' ? req.query.era : '';
    const script = typeof req.query.script === 'string' ? req.query.script : '';

    const results = IKS_CATALOG.filter((item) => {
      if (discipline && item.discipline !== discipline) return false;
      if (era && item.era !== era) return false;
      if (script && item.witness.script !== script) return false;
      if (q) {
        const haystack = normalizeForSearch(
          [
            item.titleIast,
            item.titleDevanagari,
            item.titleEnglish,
            item.author,
            item.accessionNumber,
            item.abstract,
            item.schoolTradition,
            ...item.iksKeywords,
            ...item.lcshSubjects,
          ].join(' ')
        );
        return haystack.includes(q);
      }
      return true;
    });

    res.json({
      count: results.length,
      repository: 'Bhāratīya-Vijñāna-Kośa — IKS Digital Repository',
      items: results,
    });
  });

  app.get('/api/texts/:id', (req, res) => {
    const record = IKS_CATALOG.find((item) => item.id === req.params.id);
    if (!record) {
      res.status(404).json({ error: 'Archival record not found.' });
      return;
    }
    res.json(record);
  });

  // 2. Single-Record Multi-Format Metadata Export
  app.get('/api/texts/:id/export/:format', (req, res) => {
    const record = IKS_CATALOG.find((item) => item.id === req.params.id);
    if (!record) {
      res.status(404).json({ error: 'Archival record not found.' });
      return;
    }
    const format = req.params.format as ExportFormat;
    if (!VALID_ITEM_FORMATS.includes(format)) {
      res.status(400).json({
        error: `Unsupported format "${format}". Supported formats: ${VALID_ITEM_FORMATS.join(', ')}.`,
      });
      return;
    }

    const { content, mimeType, extension } = serializeRecord(record, format, resolveBaseUrl(req));
    const download = req.query.download === '1' || req.query.download === 'true';
    res.setHeader('Content-Type', mimeType);
    if (download) {
      res.setHeader('Content-Disposition', `attachment; filename="${record.id}.${extension}"`);
    }
    res.send(content);
  });

  // 3. Bulk Catalog / Reading-List Export
  app.get('/api/catalog/export/:format', (req, res) => {
    const format = req.params.format as BulkFormat;
    if (!VALID_BULK_FORMATS.includes(format)) {
      res.status(400).json({
        error: `Unsupported bulk format "${format}". Supported formats: ${VALID_BULK_FORMATS.join(', ')}.`,
      });
      return;
    }

    const idsParam = typeof req.query.ids === 'string' ? req.query.ids : '';
    const requestedIds = idsParam
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);

    const records =
      requestedIds.length > 0
        ? IKS_CATALOG.filter((r) => requestedIds.includes(r.id))
        : IKS_CATALOG;

    const { content, mimeType, extension } = serializeCatalogBulk(
      records,
      format,
      resolveBaseUrl(req)
    );
    const download = req.query.download === '1' || req.query.download === 'true';
    res.setHeader('Content-Type', mimeType);
    if (download) {
      res.setHeader(
        'Content-Disposition',
        `attachment; filename="bharatiya-vijnana-kosa-iks-catalog.${extension}"`
      );
    }
    res.send(content);
  });

  // 4. Genuine OAI-PMH 2.0 XML Harvesting Endpoint
  app.get('/api/oai', (req, res) => {
    const xml = buildOaiPmhResponse(
      {
        verb: typeof req.query.verb === 'string' ? req.query.verb : undefined,
        identifier: typeof req.query.identifier === 'string' ? req.query.identifier : undefined,
        metadataPrefix:
          typeof req.query.metadataPrefix === 'string' ? req.query.metadataPrefix : undefined,
        set: typeof req.query.set === 'string' ? req.query.set : undefined,
      },
      resolveBaseUrl(req)
    );
    res.setHeader('Content-Type', 'application/xml; charset=utf-8');
    res.send(xml);
  });

  // 5. Genuine IIIF Presentation API 3.0 Collection & Item Manifests
  app.get('/api/iiif/collection.json', (req, res) => {
    res.setHeader('Content-Type', 'application/ld+json; profile="http://iiif.io/api/presentation/3/context.json"');
    res.json(toIiifCollection(resolveBaseUrl(req)));
  });

  app.get('/api/iiif/:id/manifest.json', (req, res) => {
    const record = IKS_CATALOG.find((item) => item.id === req.params.id);
    if (!record) {
      res.status(404).json({ error: 'IIIF manifest not found.' });
      return;
    }
    res.setHeader('Content-Type', 'application/ld+json; profile="http://iiif.io/api/presentation/3/context.json"');
    res.json(toIiifManifest(record, resolveBaseUrl(req)));
  });

  // 6. Universal Multilingual Anuvāda (Translation) API — Server-side Gemini 4 Hydrogen
  app.post('/api/translate', async (req, res) => {
    const body = req.body as Record<string, unknown> | null;
    if (!body || typeof body !== 'object' || Array.isArray(body)) {
      res.status(400).json({ error: 'Invalid translation request body.' });
      return;
    }

    const rawTarget = typeof body.targetLanguage === 'string' ? body.targetLanguage.trim() : '';
    const targetLanguage = rawTarget.replace(/[\u0000-\u001F\u007F]/g, '').trim();
    if (
      targetLanguage.length < 2 ||
      targetLanguage.length > 96 ||
      !/^[\p{L}\p{M}\p{N}\s().,·'\-/]+$/u.test(targetLanguage)
    ) {
      res.status(400).json({
        error: 'Please provide a valid target language name (2–96 characters).',
      });
      return;
    }

    const sourceTitle = sanitizeOptionalText(body.sourceTitle, 180) ?? 'Classical Indian Knowledge Systems Treatise';

    if (!Array.isArray(body.items) || body.items.length === 0 || body.items.length > MAX_TRANSLATE_ITEMS) {
      res.status(400).json({
        error: `Request must include between 1 and ${MAX_TRANSLATE_ITEMS} items to translate.`,
      });
      return;
    }

    const sanitizedItems: TranslationRequestItem[] = [];
    for (const rawItem of body.items) {
      if (!rawItem || typeof rawItem !== 'object' || Array.isArray(rawItem)) {
        res.status(400).json({ error: 'Each translation item must be an object.' });
        return;
      }
      const obj = rawItem as Record<string, unknown>;
      const id = sanitizeOptionalText(obj.id, 160);
      if (!id) {
        res.status(400).json({ error: 'Each translation item must include a non-empty id.' });
        return;
      }
      const sanskrit = sanitizeOptionalText(obj.sanskrit, MAX_FIELD_CHARS);
      const english = sanitizeOptionalText(obj.english, MAX_FIELD_CHARS);
      const hindi = sanitizeOptionalText(obj.hindi, MAX_FIELD_CHARS);
      const summary = sanitizeOptionalText(obj.summary, MAX_NOTE_CHARS);
      const technicalNote = sanitizeOptionalText(obj.technicalNote, MAX_NOTE_CHARS);

      if (!sanskrit && !english && !hindi && !summary && !technicalNote) {
        res.status(400).json({ error: `Item "${id}" has no source text to translate.` });
        return;
      }

      sanitizedItems.push({ id, sanskrit, english, hindi, summary, technicalNote });
    }

    // Check server-side LRU cache first
    const resultById = new Map<string, TranslationResultItem>();
    const misses: { item: TranslationRequestItem; cacheKey: string }[] = [];

    for (const item of sanitizedItems) {
      const cacheKey = hashTranslationItem(targetLanguage, item);
      const cached = cacheGet(cacheKey);
      if (cached) {
        resultById.set(item.id, { id: item.id, ...cached });
      } else {
        misses.push({ item, cacheKey });
      }
    }

    if (misses.length === 0) {
      res.json({
        targetLanguage,
        cachedCount: sanitizedItems.length,
        translations: sanitizedItems.map((i) => resultById.get(i.id)!),
      });
      return;
    }

    const apiKey = process.env.GEMINI_API_KEY?.trim();
    if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') {
      res.status(503).json({
        error: 'Server translation service is unavailable because GEMINI_API_KEY is not configured.',
      });
      return;
    }

    try {
      const ai = new GoogleGenAI({
        apiKey,
        httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
      });

      const systemInstruction = [
        'You are an authoritative scholarly translator for an Indian Knowledge Systems (IKS) digital critical edition repository covering Āyurveda, Gaṇita, Jyotiṣa, Rasāyana, Śilpa-śāstra, Kṛṣi-śāstra, and classical Sanskrit treatises.',
        `Your task is to render accurate, natural, idiomatic scholarly Anuvāda (translation) into ${targetLanguage} for every item in the input array.`,
        'CRITICAL GUIDELINES:',
        '1. When translating into Bengali (বাংলা) or any other Indian language, and a Hindi anuvāda (`hindi`) is provided alongside `sanskrit` and `english`, use the `hindi` anuvāda and `sanskrit` original as your primary semantic and stylistic anchors so the Bengali/Indic rendering preserves authentic Indian medical, alchemical, mathematical, and philosophical terminology (natural tatsama/tadbhava scholarly phrasing rather than stiff English calques), cross-checking `english` for precision.',
        '2. When `hindi` is not provided, translate faithfully from `sanskrit` and `english` into natural, scholarly, readable prose in the requested target language.',
        '3. If an item includes `summary`, also translate `summary` into the target language in the `summary` output field; otherwise return an empty string "".',
        '4. If an item includes `technicalNote`, also translate `technicalNote` into the target language in the `technicalNote` output field; otherwise return an empty string "".',
        '5. Preserve every item `id` verbatim. Do not omit any item, do not add markdown fences or meta-commentary, and keep technical terms clear and accurate.',
      ].join('\n');

      const promptPayload = {
        treatise: sourceTitle,
        targetLanguage,
        items: misses.map(({ item }) => ({
          id: item.id,
          ...(item.sanskrit ? { sanskrit: item.sanskrit } : {}),
          ...(item.hindi ? { hindi: item.hindi } : {}),
          ...(item.english ? { english: item.english } : {}),
          ...(item.summary ? { summary: item.summary } : {}),
          ...(item.technicalNote ? { technicalNote: item.technicalNote } : {}),
        })),
      };

      const response = await ai.models.generateContent({
        model: 'gemini-4-hydrogen',
        contents: JSON.stringify(promptPayload),
        config: {
          systemInstruction,
          thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              translations: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    id: { type: Type.STRING },
                    translation: { type: Type.STRING },
                    summary: { type: Type.STRING },
                    technicalNote: { type: Type.STRING },
                  },
                  required: ['id', 'translation'],
                },
              },
            },
            required: ['translations'],
          },
        },
      });

      const rawText = response.text?.trim();
      if (!rawText) {
        res.status(502).json({ error: 'Translation model returned an empty response.' });
        return;
      }

      let parsed: { translations?: TranslationResultItem[] };
      try {
        parsed = JSON.parse(rawText) as { translations?: TranslationResultItem[] };
      } catch {
        res.status(502).json({ error: 'Translation model returned malformed JSON.' });
        return;
      }

      const cacheKeyById = new Map(misses.map((m) => [m.item.id, m.cacheKey]));
      for (const row of parsed.translations ?? []) {
        if (!row || typeof row.id !== 'string' || typeof row.translation !== 'string') continue;
        const cleanEntry: Omit<TranslationResultItem, 'id'> = {
          translation: row.translation.trim(),
          summary: typeof row.summary === 'string' && row.summary.trim() ? row.summary.trim() : undefined,
          technicalNote:
            typeof row.technicalNote === 'string' && row.technicalNote.trim()
              ? row.technicalNote.trim()
              : undefined,
        };
        if (cleanEntry.translation) {
          const ck = cacheKeyById.get(row.id);
          if (ck) cacheSet(ck, cleanEntry);
          resultById.set(row.id, { id: row.id, ...cleanEntry });
        }
      }

      const orderedResults = sanitizedItems
        .map((i) => resultById.get(i.id))
        .filter((x): x is TranslationResultItem => Boolean(x));

      res.json({
        targetLanguage,
        cachedCount: sanitizedItems.length - misses.length,
        translations: orderedResults,
      });
    } catch (err) {
      const status =
        typeof (err as { status?: unknown })?.status === 'number'
          ? (err as { status: number }).status
          : 502;
      const safeStatus = status >= 400 && status < 600 ? status : 502;
      const message =
        safeStatus === 429
          ? 'Translation rate limit reached. Please wait a moment and try again.'
          : err instanceof Error && err.message
            ? `Translation service error: ${err.message.slice(0, 200)}`
            : 'Unable to complete translation right now.';
      console.error('[/api/translate] upstream error:', err instanceof Error ? err.message : err);
      res.status(safeStatus).json({ error: message });
    }
  });

  // Vite dev middleware or production static serving
  if (!IS_PROD) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      const indexFile = path.join(distDir, 'index.html');
      if (fs.existsSync(indexFile)) {
        res.sendFile(indexFile);
      } else {
        res.status(404).send('Build output not found.');
      }
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Bhāratīya-Vijñāna-Kośa IKS Repository listening on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
