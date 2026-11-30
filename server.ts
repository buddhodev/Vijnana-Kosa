import express from 'express';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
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

  app.use((_req, res, next) => {
    // Enable CORS for external IIIF viewers (Mirador, Universal Viewer) and OAI-PMH harvesters
    res.setHeader('Access-Control-Allow-Origin', '*');
    res.setHeader('Access-Control-Allow-Methods', 'GET, OPTIONS');
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Accept');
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
