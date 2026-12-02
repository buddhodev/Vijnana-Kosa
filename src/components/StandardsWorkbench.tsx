import React, { useEffect, useState } from 'react';
import { Check, Copy, Download, RefreshCw } from 'lucide-react';
import { DISCIPLINES, IKS_CATALOG } from '../data/iksCatalog';
import {
  buildOaiPmhResponse,
  toIiifCollection,
  toIiifManifest,
} from '../lib/metadataEngine';

interface StandardsWorkbenchProps {
  onAnnounce: (msg: string) => void;
}

type OaiVerb =
  | 'Identify'
  | 'ListMetadataFormats'
  | 'ListSets'
  | 'ListIdentifiers'
  | 'ListRecords'
  | 'GetRecord';

const COMPATIBILITY_MATRIX = [
  {
    tool: 'Zotero & Mendeley',
    standard: 'OpenURL COinS (Z39.88) + Highwire Press + RIS',
    integration: 'Automatic browser-extension capture on every catalog & text page; batch RIS download.',
    endpoint: '/api/catalog/export/ris',
  },
  {
    tool: 'DSpace, Omeka S, Islandora, BASE',
    standard: 'OAI-PMH 2.0 + Qualified Dublin Core XML',
    integration: 'Direct automated XML harvesting by discipline set (setSpec) or full repository.',
    endpoint: '/api/oai?verb=ListRecords&metadataPrefix=oai_dc',
  },
  {
    tool: 'Mirador, Universal Viewer, Tify',
    standard: 'IIIF Presentation API 3.0 (JSON-LD)',
    integration: 'CORS-enabled collection & item manifests with canvases, Sanskrit annotations, and TEI links.',
    endpoint: '/api/iiif/collection.json',
  },
  {
    tool: 'LaTeX, Overleaf, JabRef, Pandoc',
    standard: 'BibTeX (.bib) & CSL-JSON (.csl.json)',
    integration: 'Unicode/IAST-safe citation keys, persistent DOIs, ARKs, and critical edition fields.',
    endpoint: '/api/catalog/export/bibtex',
  },
  {
    tool: 'TEI Publisher, Oxygen XML, Perseus/CTS',
    standard: 'TEI P5 XML (<msDesc>, <lg xml:lang="sa-Deva">)',
    integration: 'Parallel Devanāgarī, IAST, English translation, and codicological witness descriptions.',
    endpoint: '/api/texts/iks-aryabhatiya-499/export/tei',
  },
  {
    tool: 'Koha, Ex Libris Alma, FOLIO, WorldCat',
    standard: 'MARC21-in-JSON + VIAF / Wikidata Authority URIs',
    integration: 'Library-grade 100/245/246/650 LCSH subject headings and Dewey/UDC classifications.',
    endpoint: '/api/texts/iks-aryabhatiya-499/export/marc21',
  },
  {
    tool: 'Google Scholar & Semantic Web Crawlers',
    standard: 'Schema.org DataCatalog / Manuscript JSON-LD + citation_*',
    integration: 'Dynamic <head> synchronization per archival record with canonical URLs and DOIs.',
    endpoint: '/api/catalog/export/jsonld',
  },
];

export const StandardsWorkbench: React.FC<StandardsWorkbenchProps> = ({ onAnnounce }) => {
  const [verb, setVerb] = useState<OaiVerb>('Identify');
  const [prefix, setPrefix] = useState<'oai_dc' | 'tei'>('oai_dc');
  const [selectedSet, setSelectedSet] = useState<string>('');
  const [selectedIdentifier, setSelectedIdentifier] = useState<string>(IKS_CATALOG[0].identifiers.oaiId);
  const [oaiResponse, setOaiResponse] = useState<string>('');
  const [oaiLoading, setOaiLoading] = useState<boolean>(false);

  const [iiifTarget, setIiifTarget] = useState<string>('collection');
  const [iiifResponse, setIiifResponse] = useState<string>('');
  const [iiifLoading, setIiifLoading] = useState<boolean>(false);

  const [copiedId, setCopiedId] = useState<string | null>(null);

  const origin = typeof window !== 'undefined' ? window.location.origin : '';

  const buildOaiQueryUrl = () => {
    const params = new URLSearchParams({ verb });
    if (verb === 'ListIdentifiers' || verb === 'ListRecords' || verb === 'GetRecord') {
      params.set('metadataPrefix', prefix);
    }
    if ((verb === 'ListIdentifiers' || verb === 'ListRecords') && selectedSet) {
      params.set('set', selectedSet);
    }
    if (verb === 'GetRecord') {
      params.set('identifier', selectedIdentifier);
    }
    return `/api/oai?${params.toString()}`;
  };

  const oaiUrl = buildOaiQueryUrl();
  const iiifUrl =
    iiifTarget === 'collection'
      ? '/api/iiif/collection.json'
      : `/api/iiif/${iiifTarget}/manifest.json`;

  useEffect(() => {
    let cancelled = false;
    setOaiLoading(true);
    const localOai = () =>
      buildOaiPmhResponse(
        {
          verb,
          metadataPrefix:
            verb === 'ListIdentifiers' || verb === 'ListRecords' || verb === 'GetRecord'
              ? prefix
              : undefined,
          set:
            (verb === 'ListIdentifiers' || verb === 'ListRecords') && selectedSet
              ? selectedSet
              : undefined,
          identifier: verb === 'GetRecord' ? selectedIdentifier : undefined,
        },
        origin || 'https://bharatiyavijnanakosa.iks-archive.org'
      );

    fetch(oaiUrl)
      .then(async (res) => {
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const txt = await res.text();
        if (!txt.trim().startsWith('<?xml') && !txt.includes('<OAI-PMH')) {
          throw new Error('Non-XML response');
        }
        return txt;
      })
      .then((txt) => {
        if (!cancelled) {
          setOaiResponse(txt);
          setOaiLoading(false);
        }
      })
      .catch(() => {
        if (!cancelled) {
          setOaiResponse(localOai());
          setOaiLoading(false);
        }
      });
    return () => {
      cancelled = true;
    };
  }, [oaiUrl, verb, prefix, selectedSet, selectedIdentifier, origin]);

  useEffect(() => {
    let cancelled = false;
    setIiifLoading(true);
    const localIiif = () => {
      const base = origin || 'https://bharatiyavijnanakosa.iks-archive.org';
      if (iiifTarget === 'collection') {
        return JSON.stringify(toIiifCollection(base), null, 2);
      }
      const rec = IKS_CATALOG.find((item) => item.id === iiifTarget);
      return rec
        ? JSON.stringify(toIiifManifest(rec, base), null, 2)
        : '{"error": "Manifest not found"}';
    };

    fetch(iiifUrl)
      .then(async (res) => {
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const ct = res.headers.get('content-type') || '';
        if (!ct.includes('json')) throw new Error('Non-JSON response');
        return res.json();
      })
      .then((json) => {
        if (!cancelled) {
          setIiifResponse(JSON.stringify(json, null, 2));
          setIiifLoading(false);
        }
      })
      .catch(() => {
        if (!cancelled) {
          setIiifResponse(localIiif());
          setIiifLoading(false);
        }
      });
    return () => {
      cancelled = true;
    };
  }, [iiifUrl, iiifTarget, origin]);

  const copyText = async (value: string, id: string, label: string) => {
    try {
      await navigator.clipboard.writeText(value);
      setCopiedId(id);
      onAnnounce(`Copied ${label}.`);
      window.setTimeout(() => setCopiedId(null), 2000);
    } catch {
      onAnnounce(`Failed to copy ${label}.`);
    }
  };

  const downloadBlob = (content: string, filename: string, mime: string) => {
    const blob = new Blob([content], { type: mime });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
    onAnnounce(`Downloaded ${filename}.`);
  };

  return (
    <section
      id="standards-workbench"
      className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16 space-y-14"
      aria-labelledby="standards-title"
    >
      {/* Header */}
      <div className="max-w-3xl">
        <p className="text-xs uppercase tracking-widest text-stone-500 dark:text-stone-400">
          Open Archival Standards &amp; Harvesting Endpoints
        </p>
        <h1
          id="standards-title"
          className="mt-2 text-3xl sm:text-4xl font-serif font-semibold text-stone-900 dark:text-stone-50 balance-text"
        >
          Digital Repository Interoperability &amp; Metadata Workbench
        </h1>
        <p className="mt-3 text-base leading-relaxed text-stone-600 dark:text-stone-400">
          Every record in Bhāratīya-Vijñāna-Kośa is exposed through live, CORS-enabled protocol endpoints designed for automated harvesting by institutional repositories, reference managers, IIIF manuscript viewers, and library catalogs.
        </p>
      </div>

      {/* Compatibility Matrix Table */}
      <div className="space-y-4">
        <h2 className="text-xl font-serif font-semibold text-stone-900 dark:text-stone-100">
          01. Supported Digital Repository &amp; Research Tools
        </h2>
        <div className="border border-[#E5D7BC] dark:border-[#3A2E24] bg-white dark:bg-[#1E1713] overflow-x-auto">
          <table className="w-full text-left border-collapse min-w-[680px]">
            <thead>
              <tr className="border-b border-[#E5D7BC] dark:border-[#3A2E24] bg-[#F3EBD8] dark:bg-[#16110E] text-xs uppercase tracking-wider text-stone-600 dark:text-stone-400">
                <th className="py-3.5 px-4 font-medium">Research / Repository Tool</th>
                <th className="py-3.5 px-4 font-medium">Protocol &amp; Metadata Schema</th>
                <th className="py-3.5 px-4 font-medium">Integration Mechanism</th>
                <th className="py-3.5 px-4 font-medium text-right">Live Endpoint</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-stone-200 dark:divide-stone-800 text-sm">
              {COMPATIBILITY_MATRIX.map((row) => (
                <tr
                  key={row.tool}
                  className="hover:bg-stone-50/70 dark:hover:bg-stone-800/40 transition-colors"
                >
                  <td className="py-3.5 px-4 font-medium text-stone-900 dark:text-stone-100 align-top">
                    {row.tool}
                  </td>
                  <td className="py-3.5 px-4 text-stone-700 dark:text-stone-300 align-top font-mono text-xs">
                    {row.standard}
                  </td>
                  <td className="py-3.5 px-4 text-stone-600 dark:text-stone-400 align-top max-w-sm">
                    {row.integration}
                  </td>
                  <td className="py-3.5 px-4 text-right align-top whitespace-nowrap">
                    <button
                      type="button"
                      onClick={() =>
                        copyText(`${origin}${row.endpoint}`, row.tool, `${row.tool} endpoint URL`)
                      }
                      className="inline-flex items-center gap-1.5 text-xs font-medium text-[#003B71] dark:text-[#7EB3E6] hover:underline min-h-[36px]"
                    >
                      {copiedId === row.tool ? (
                        <Check className="w-3.5 h-3.5" />
                      ) : (
                        <Copy className="w-3.5 h-3.5" />
                      )}
                      <span>{copiedId === row.tool ? 'Copied' : 'Copy URI'}</span>
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Interactive Live OAI-PMH 2.0 Harvester */}
      <div className="space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2">
          <div>
            <h2 className="text-xl font-serif font-semibold text-stone-900 dark:text-stone-100">
              02. Live OAI-PMH 2.0 XML Harvester Gateway
            </h2>
            <p className="text-sm text-stone-600 dark:text-stone-400">
              Test all six Open Archives Initiative Protocol for Metadata Harvesting verbs directly against the repository server.
            </p>
          </div>
          <span className="text-xs font-mono text-stone-500 dark:text-stone-400">
            Base URL: {origin}/api/oai
          </span>
        </div>

        <div className="border border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-900 p-5 sm:p-6 space-y-5">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <label className="block space-y-1.5">
              <span className="text-xs font-medium uppercase tracking-wider text-stone-500 dark:text-stone-400">
                OAI-PMH Verb
              </span>
              <select
                value={verb}
                onChange={(e) => setVerb(e.target.value as OaiVerb)}
                className="w-full min-h-[44px] px-3 py-2 text-sm bg-[#FBF6EC] dark:bg-[#16110E] border border-[#DFCFAF] dark:border-[#3A2E24] rounded text-stone-900 dark:text-stone-100"
              >
                <option value="Identify">Identify</option>
                <option value="ListMetadataFormats">ListMetadataFormats</option>
                <option value="ListSets">ListSets</option>
                <option value="ListIdentifiers">ListIdentifiers</option>
                <option value="ListRecords">ListRecords</option>
                <option value="GetRecord">GetRecord</option>
              </select>
            </label>

            {(verb === 'ListIdentifiers' || verb === 'ListRecords' || verb === 'GetRecord') && (
              <label className="block space-y-1.5">
                <span className="text-xs font-medium uppercase tracking-wider text-stone-500 dark:text-stone-400">
                  Metadata Prefix
                </span>
                <select
                  value={prefix}
                  onChange={(e) => setPrefix(e.target.value as 'oai_dc' | 'tei')}
                  className="w-full min-h-[44px] px-3 py-2 text-sm bg-[#FBF6EC] dark:bg-[#16110E] border border-[#DFCFAF] dark:border-[#3A2E24] rounded text-stone-900 dark:text-stone-100"
                >
                  <option value="oai_dc">oai_dc (Dublin Core)</option>
                  <option value="tei">tei (TEI P5 XML)</option>
                </select>
              </label>
            )}

            {(verb === 'ListIdentifiers' || verb === 'ListRecords') && (
              <label className="block space-y-1.5">
                <span className="text-xs font-medium uppercase tracking-wider text-stone-500 dark:text-stone-400">
                  IKS Discipline Set (Optional)
                </span>
                <select
                  value={selectedSet}
                  onChange={(e) => setSelectedSet(e.target.value)}
                  className="w-full min-h-[44px] px-3 py-2 text-sm bg-[#FBF6EC] dark:bg-[#16110E] border border-[#DFCFAF] dark:border-[#3A2E24] rounded text-stone-900 dark:text-stone-100"
                >
                  <option value="">All Repository Sets</option>
                  {DISCIPLINES.map((d) => (
                    <option key={d.id} value={d.id}>
                      {d.id} ({d.label})
                    </option>
                  ))}
                </select>
              </label>
            )}

            {verb === 'GetRecord' && (
              <label className="block space-y-1.5 sm:col-span-2">
                <span className="text-xs font-medium uppercase tracking-wider text-stone-500 dark:text-stone-400">
                  OAI Record Identifier
                </span>
                <select
                  value={selectedIdentifier}
                  onChange={(e) => setSelectedIdentifier(e.target.value)}
                  className="w-full min-h-[44px] px-3 py-2 text-sm bg-[#FBF6EC] dark:bg-[#16110E] border border-[#DFCFAF] dark:border-[#3A2E24] rounded text-stone-900 dark:text-stone-100"
                >
                  {IKS_CATALOG.map((item) => (
                    <option key={item.id} value={item.identifiers.oaiId}>
                      {item.titleIast} — {item.identifiers.oaiId}
                    </option>
                  ))}
                </select>
              </label>
            )}
          </div>

          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-stone-50 dark:bg-stone-950 px-3.5 py-2.5 border border-stone-200 dark:border-stone-800">
            <code className="text-xs font-mono text-stone-700 dark:text-stone-300 overflow-x-auto whitespace-nowrap">
              GET {origin}
              {oaiUrl}
            </code>
            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() => copyText(`${origin}${oaiUrl}`, 'oai-url', 'OAI-PMH request URL')}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 min-h-[36px] text-xs font-medium border border-stone-300 dark:border-stone-700 rounded text-stone-700 dark:text-stone-300 hover:border-stone-900 whitespace-nowrap"
              >
                {copiedId === 'oai-url' ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                <span>{copiedId === 'oai-url' ? 'Copied' : 'Copy URL'}</span>
              </button>
              <button
                type="button"
                onClick={() =>
                  downloadBlob(
                    oaiResponse,
                    `bharatiya-vijnana-kosa-oai-${verb.toLowerCase()}.xml`,
                    'application/xml'
                  )
                }
                className="inline-flex items-center gap-1.5 px-3 py-1.5 min-h-[36px] text-xs font-medium bg-[#003B71] text-white rounded hover:bg-[#002A52] whitespace-nowrap"
              >
                <Download className="w-3.5 h-3.5" />
                <span>Save XML</span>
              </button>
            </div>
          </div>

          <div className="relative">
            {oaiLoading && (
              <div className="absolute top-3 right-3 inline-flex items-center gap-1.5 text-xs text-stone-400">
                <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                <span>Querying endpoint…</span>
              </div>
            )}
            <pre className="p-4 bg-stone-950 text-stone-100 text-xs font-mono leading-relaxed overflow-x-auto max-h-[360px] rounded-sm">
              <code>{oaiResponse}</code>
            </pre>
          </div>
        </div>
      </div>

      {/* Live IIIF Presentation API 3.0 Explorer */}
      <div className="space-y-4">
        <div>
          <h2 className="text-xl font-serif font-semibold text-stone-900 dark:text-stone-100">
            03. IIIF Presentation API 3.0 Manifest Explorer
          </h2>
          <p className="text-sm text-stone-600 dark:text-stone-400">
            Copy any manifest URI directly into Mirador, Universal Viewer, or Tify for deep-zoom scholarly manuscript comparison.
          </p>
        </div>

        <div className="border border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-900 p-5 sm:p-6 space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <label className="block space-y-1.5 flex-1 max-w-md">
              <span className="text-xs font-medium uppercase tracking-wider text-stone-500 dark:text-stone-400">
                IIIF Resource
              </span>
              <select
                value={iiifTarget}
                onChange={(e) => setIiifTarget(e.target.value)}
                className="w-full min-h-[44px] px-3 py-2 text-sm bg-[#FBF6EC] dark:bg-[#16110E] border border-[#DFCFAF] dark:border-[#3A2E24] rounded text-stone-900 dark:text-stone-100"
              >
                <option value="collection">Repository Top-Level Collection (/api/iiif/collection.json)</option>
                {IKS_CATALOG.map((item) => (
                  <option key={item.id} value={item.id}>
                    Manifest: {item.titleIast} ({item.accessionNumber})
                  </option>
                ))}
              </select>
            </label>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => copyText(`${origin}${iiifUrl}`, 'iiif-uri-box', 'IIIF Manifest URI')}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 min-h-[44px] text-xs font-medium border border-[#DFCFAF] dark:border-[#3A2E24] rounded text-stone-800 dark:text-stone-200 hover:border-[#6B0F0F] dark:hover:border-[#E5A94B] whitespace-nowrap"
              >
                {copiedId === 'iiif-uri-box' ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                <span>{copiedId === 'iiif-uri-box' ? 'URI Copied' : 'Copy Manifest URI'}</span>
              </button>
              <button
                type="button"
                onClick={() =>
                  downloadBlob(
                    iiifResponse,
                    iiifTarget === 'collection'
                      ? 'bharatiya-vijnana-kosa-iiif-collection.json'
                      : `${iiifTarget}-manifest.json`,
                    'application/ld+json'
                  )
                }
                className="inline-flex items-center gap-1.5 px-3.5 py-2 min-h-[44px] text-xs font-medium bg-[#6B0F0F] text-[#FFFDF8] rounded hover:bg-[#520A0A] whitespace-nowrap"
              >
                <Download className="w-3.5 h-3.5" />
                <span>Download JSON-LD</span>
              </button>
            </div>
          </div>

          <div className="relative">
            {iiifLoading && (
              <div className="absolute top-3 right-3 inline-flex items-center gap-1.5 text-xs text-stone-400">
                <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                <span>Loading manifest…</span>
              </div>
            )}
            <pre className="p-4 bg-stone-950 text-stone-100 text-xs font-mono leading-relaxed overflow-x-auto max-h-[340px] rounded-sm">
              <code>{iiifResponse}</code>
            </pre>
          </div>
        </div>
      </div>
    </section>
  );
};
