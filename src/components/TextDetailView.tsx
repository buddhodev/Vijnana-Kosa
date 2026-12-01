import React, { useMemo, useState } from 'react';
import {
  ArrowLeft,
  Bookmark,
  BookmarkCheck,
  BookOpen,
  Check,
  Copy,
  Download,
  ExternalLink,
  Eye,
  Link2,
  RotateCcw,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import { IksTextRecord } from '../data/iksCatalog';
import {
  CitationStyle,
  ExportFormat,
  formatFormattedCitation,
  serializeRecord,
  toCOinS,
  toIiifManifest,
} from '../lib/metadataEngine';
import { ArchivalImage } from './ArchivalImage';
import { ScientificDiagramPlate } from './ScientificDiagramPlate';
import { FullTextBookReader } from './FullTextBookReader';

import { ViewMode } from '../lib/firebase';

interface TextDetailViewProps {
  record: IksTextRecord;
  isSaved: boolean;
  defaultShowDevanagari: boolean;
  viewMode: ViewMode;
  initialSearchQuery?: string;
  backLabel?: string;
  onChangeViewMode: (mode: ViewMode) => void;
  onToggleSave: (id: string) => void;
  onBack: () => void;
  onAnnounce: (message: string) => void;
}

type InspectorTab = ExportFormat | 'iiif';

const FORMAT_TABS: { id: InspectorTab; label: string; toolHint: string }[] = [
  { id: 'bibtex', label: 'BibTeX', toolHint: 'LaTeX, Overleaf, JabRef' },
  { id: 'ris', label: 'RIS', toolHint: 'Zotero, Mendeley, EndNote' },
  { id: 'csl', label: 'CSL-JSON', toolHint: 'Pandoc, Citation.js, Zotero' },
  { id: 'tei', label: 'TEI P5 XML', toolHint: 'TEI Publisher, Oxygen, CTS' },
  { id: 'dublincore', label: 'Dublin Core', toolHint: 'DSpace, Omeka S, Islandora' },
  { id: 'marc21', label: 'MARC21', toolHint: 'Koha, Alma, FOLIO, OCLC' },
  { id: 'jsonld', label: 'Schema.org', toolHint: 'Google Scholar, Knowledge Graph' },
  { id: 'iiif', label: 'IIIF 3.0', toolHint: 'Mirador, Universal Viewer, Tify' },
];

export const TextDetailView: React.FC<TextDetailViewProps> = ({
  record,
  isSaved,
  defaultShowDevanagari,
  viewMode,
  initialSearchQuery = '',
  backLabel = 'Return to Knowledge Tree',
  onChangeViewMode,
  onToggleSave,
  onBack,
  onAnnounce,
}) => {
  const isScholarly = viewMode === 'scholarly';
  const [plateMode, setPlateMode] = useState<'conservation' | 'diagram'>('conservation');
  const [zoom, setZoom] = useState(1);
  const [highInkContrast, setHighInkContrast] = useState(false);

  const [showDevanagari, setShowDevanagari] = useState(defaultShowDevanagari);
  const [showIast, setShowIast] = useState(true);
  const [showTranslation, setShowTranslation] = useState(true);
  const [showCommentary, setShowCommentary] = useState(true);

  const [citationStyle, setCitationStyle] = useState<CitationStyle>('apa');
  const [activeSchema, setActiveSchema] = useState<InspectorTab>('bibtex');
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  const origin =
    typeof window !== 'undefined'
      ? window.location.origin
      : 'https://bharatiyavijnanakosa.iks-archive.org';

  const formattedCitation = useMemo(
    () => formatFormattedCitation(record, citationStyle, origin),
    [record, citationStyle, origin]
  );

  const schemaOutput = useMemo(() => {
    if (activeSchema === 'iiif') {
      return {
        content: JSON.stringify(toIiifManifest(record, origin), null, 2),
        mimeType: 'application/ld+json; charset=utf-8',
        extension: 'manifest.json',
        endpoint: `${origin}/api/iiif/${record.id}/manifest.json`,
      };
    }
    const serialized = serializeRecord(record, activeSchema, origin);
    return {
      ...serialized,
      endpoint: `${origin}/api/texts/${record.id}/export/${activeSchema}`,
    };
  }, [record, activeSchema, origin]);

  const coinsString = useMemo(() => toCOinS(record, origin), [record, origin]);

  const handleCopy = async (text: string, key: string, label: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedKey(key);
      onAnnounce(`Copied ${label} to clipboard.`);
      window.setTimeout(() => setCopiedKey(null), 2000);
    } catch {
      onAnnounce(`Unable to copy ${label} automatically.`);
    }
  };

  const handleDownload = () => {
    const blob = new Blob([schemaOutput.content], { type: schemaOutput.mimeType });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${record.id}.${schemaOutput.extension}`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
    onAnnounce(`Downloaded ${record.id}.${schemaOutput.extension}`);
  };

  const activeFormatMeta = FORMAT_TABS.find((t) => t.id === activeSchema);

  return (
    <article
      className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12"
      aria-labelledby="record-heading"
    >
      {/* Embedded OpenURL COinS for Zotero / Mendeley automatic browser capture */}
      <span className="Z3988 sr-only" title={coinsString} aria-hidden="true">
        {record.titleIast}
      </span>

      {/* Top Breadcrumb & Navigation */}
      <div className="flex flex-wrap items-center justify-between gap-4 pb-6 border-b border-stone-200 dark:border-stone-800">
        <button
          type="button"
          onClick={onBack}
          className="inline-flex items-center gap-2 min-h-[44px] px-2 -ml-2 text-sm font-medium text-stone-700 dark:text-stone-300 hover:text-[#1E3A8A] dark:hover:text-blue-300 transition-colors whitespace-nowrap shrink-0"
        >
          <ArrowLeft className="w-4 h-4" aria-hidden="true" />
          <span>{backLabel}</span>
        </button>

        {isScholarly ? (
          <div className="flex items-center gap-3 text-xs font-mono text-stone-500 dark:text-stone-400">
            <span>{record.accessionNumber}</span>
            <span aria-hidden="true">/</span>
            <span>{record.identifiers.ark}</span>
          </div>
        ) : (
          <button
            type="button"
            onClick={() => onChangeViewMode('scholarly')}
            className="text-xs font-medium text-[#1E3A8A] dark:text-blue-400 hover:underline"
          >
            Switch to Scholarly View for citations &amp; archival IDs
          </button>
        )}
      </div>

      {/* Museum Accession Header + 2-Column Plate & Metadata Presentation */}
      <div className="mt-8 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
        {/* Left Column: Interactive Archival Plate & Analytical Diagram Viewer */}
        <section className="lg:col-span-6 space-y-4" aria-label="Manuscript Plate Viewer">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div
              className="inline-flex items-center p-1 bg-stone-200/70 dark:bg-stone-800 rounded-md"
              role="tablist"
              aria-label="Plate view mode"
            >
              <button
                type="button"
                role="tab"
                aria-selected={plateMode === 'conservation'}
                onClick={() => setPlateMode('conservation')}
                className={`px-3 py-1.5 text-xs font-medium rounded transition-colors whitespace-nowrap shrink-0 min-h-[36px] ${
                  plateMode === 'conservation'
                    ? 'bg-white dark:bg-stone-950 text-stone-900 dark:text-stone-100 shadow-sm'
                    : 'text-stone-600 dark:text-stone-400 hover:text-stone-900 dark:hover:text-stone-200'
                }`}
              >
                Archival Plate
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={plateMode === 'diagram'}
                onClick={() => setPlateMode('diagram')}
                className={`px-3 py-1.5 text-xs font-medium rounded transition-colors whitespace-nowrap shrink-0 min-h-[36px] ${
                  plateMode === 'diagram'
                    ? 'bg-white dark:bg-stone-950 text-stone-900 dark:text-stone-100 shadow-sm'
                    : 'text-stone-600 dark:text-stone-400 hover:text-stone-900 dark:hover:text-stone-200'
                }`}
              >
                Analytical Diagram
              </button>
            </div>

            {plateMode === 'conservation' && (
              <div className="flex items-center gap-1">
                <button
                  type="button"
                  onClick={() => setZoom((z) => Math.max(1, Number((z - 0.25).toFixed(2))))}
                  disabled={zoom <= 1}
                  aria-label="Zoom out plate"
                  className="p-2 min-w-[40px] min-h-[40px] inline-flex items-center justify-center border border-stone-200 dark:border-stone-700 rounded text-stone-700 dark:text-stone-300 hover:bg-stone-100 dark:hover:bg-stone-800 disabled:opacity-40 transition-colors"
                >
                  <ZoomOut className="w-4 h-4" />
                </button>
                <span className="px-2 text-xs font-mono tabular-nums text-stone-600 dark:text-stone-400">
                  {Math.round(zoom * 100)}%
                </span>
                <button
                  type="button"
                  onClick={() => setZoom((z) => Math.min(2.5, Number((z + 0.25).toFixed(2))))}
                  disabled={zoom >= 2.5}
                  aria-label="Zoom in plate"
                  className="p-2 min-w-[40px] min-h-[40px] inline-flex items-center justify-center border border-stone-200 dark:border-stone-700 rounded text-stone-700 dark:text-stone-300 hover:bg-stone-100 dark:hover:bg-stone-800 disabled:opacity-40 transition-colors"
                >
                  <ZoomIn className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => setHighInkContrast((v) => !v)}
                  aria-pressed={highInkContrast}
                  title="Enhance manuscript ink contrast"
                  className={`px-2.5 min-h-[40px] inline-flex items-center gap-1.5 border rounded text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                    highInkContrast
                      ? 'border-[#1E3A8A] bg-[#1E3A8A] text-white'
                      : 'border-stone-200 dark:border-stone-700 text-stone-700 dark:text-stone-300 hover:bg-stone-100 dark:hover:bg-stone-800'
                  }`}
                >
                  <Eye className="w-3.5 h-3.5" aria-hidden="true" />
                  <span className="hidden sm:inline">Ink Clarity</span>
                </button>
                {zoom > 1 && (
                  <button
                    type="button"
                    onClick={() => setZoom(1)}
                    aria-label="Reset zoom"
                    className="p-2 min-w-[40px] min-h-[40px] inline-flex items-center justify-center border border-stone-200 dark:border-stone-700 rounded text-stone-600 dark:text-stone-400 hover:bg-stone-100 dark:hover:bg-stone-800"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
            )}
          </div>

          <figure className="border border-stone-200 dark:border-stone-800 bg-stone-100 dark:bg-stone-900 overflow-hidden">
            <div className="aspect-[4/3] overflow-auto">
              {plateMode === 'conservation' ? (
                <div
                  className="w-full h-full transition-transform duration-200 origin-center"
                  style={{
                    transform: `scale(${zoom})`,
                    filter: highInkContrast ? 'contrast(1.38) saturate(0.75)' : undefined,
                  }}
                >
                  <ArchivalImage
                    src={record.imageUrl}
                    alt={record.imageCaption}
                    title={record.titleIast}
                    accessionNumber={record.accessionNumber}
                    diagramType={record.diagramType}
                    className="w-full h-full"
                  />
                </div>
              ) : (
                <ScientificDiagramPlate
                  type={record.diagramType}
                  title={`${record.titleIast} — ${record.titleEnglish}`}
                  accessionNumber={record.accessionNumber}
                />
              )}
            </div>
            <figcaption className="px-4 py-3 bg-[#FBF9F5] dark:bg-stone-950 border-t border-stone-200 dark:border-stone-800 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
              <span className="text-xs font-serif italic text-stone-600 dark:text-stone-400">
                {record.imageCaption}
              </span>
              {isScholarly && (
                <button
                  type="button"
                  onClick={() =>
                    handleCopy(
                      `${origin}/api/iiif/${record.id}/manifest.json`,
                      'iiif-uri',
                      'IIIF 3.0 Manifest URI'
                    )
                  }
                  className="inline-flex items-center gap-1.5 text-xs font-medium text-[#1E3A8A] dark:text-blue-400 hover:underline whitespace-nowrap shrink-0 self-start sm:self-auto"
                >
                  {copiedKey === 'iiif-uri' ? (
                    <Check className="w-3.5 h-3.5" aria-hidden="true" />
                  ) : (
                    <Copy className="w-3.5 h-3.5" aria-hidden="true" />
                  )}
                  <span>{copiedKey === 'iiif-uri' ? 'Manifest URI Copied' : 'Copy IIIF 3.0 Manifest'}</span>
                </button>
              )}
            </figcaption>
          </figure>

          {/* Scientific Significance Callout — Hairline surface, zero thick left border */}
          <div className="p-5 bg-[#F4F0E8] dark:bg-stone-900/70 border border-stone-200 dark:border-stone-800">
            <h2 className="text-xs font-medium tracking-wider uppercase text-stone-500 dark:text-stone-400">
              Historical &amp; Scientific Contribution
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-stone-800 dark:text-stone-200">
              {record.scientificSignificance}
            </p>
          </div>
        </section>

        {/* Right Column: Curatorial Identification & Accession Metadata Definition List */}
        <section className="lg:col-span-6 space-y-6">
          <div>
            <div className="flex flex-wrap items-center gap-2 text-xs text-stone-500 dark:text-stone-400">
              <span>{record.disciplineLabel}</span>
              <span aria-hidden="true">·</span>
              <span lang="sa" className="font-devanagari">
                {record.disciplineSanskrit}
              </span>
              <span aria-hidden="true">·</span>
              <span>{record.era}</span>
            </div>

            <h1
              id="record-heading"
              className="mt-2 text-3xl sm:text-4xl lg:text-[2.75rem] font-serif font-semibold leading-tight text-stone-900 dark:text-stone-50 balance-text"
            >
              {record.titleIast}
            </h1>
            <p
              lang="sa"
              className="mt-1 text-xl sm:text-2xl font-devanagari text-stone-700 dark:text-stone-300"
            >
              {record.titleDevanagari}
            </p>
            <p className="mt-2 text-base text-stone-600 dark:text-stone-400 leading-relaxed">
              {record.titleEnglish}
            </p>
          </div>

          {/* Primary Record Actions */}
          <div className="flex flex-wrap items-center gap-3 pt-1">
            {record.fullTextBook && (
              <a
                href="#full-text-reader"
                className="inline-flex items-center gap-2 px-4 py-2.5 min-h-[44px] text-sm font-medium bg-[#1E3A8A] text-white rounded-md hover:bg-[#172E6E] transition-colors whitespace-nowrap shrink-0"
              >
                <BookOpen className="w-4 h-4" aria-hidden="true" />
                <span>Read Full Book</span>
              </a>
            )}

            <button
              type="button"
              onClick={() => onToggleSave(record.id)}
              className={`inline-flex items-center gap-2 px-4 py-2.5 min-h-[44px] text-sm font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                isSaved
                  ? 'bg-[#1E3A8A] text-white hover:bg-[#172E6E]'
                  : 'border border-stone-300 dark:border-stone-700 bg-white dark:bg-stone-900 text-stone-900 dark:text-stone-100 hover:border-[#1E3A8A]'
              }`}
            >
              {isSaved ? (
                <BookmarkCheck className="w-4 h-4" aria-hidden="true" />
              ) : (
                <Bookmark className="w-4 h-4" aria-hidden="true" />
              )}
              <span>
                {isSaved
                  ? isScholarly
                    ? 'In Export Basket'
                    : 'Saved'
                  : isScholarly
                    ? 'Save to Export Basket'
                    : 'Bookmark'}
              </span>
            </button>

            {isScholarly && (
              <>
                <button
                  type="button"
                  onClick={() =>
                    handleCopy(
                      `${origin}/?text=${record.id}`,
                      'citation-link',
                      `permanent citation link for ${record.titleIast}`
                    )
                  }
                  className="inline-flex items-center gap-2 px-4 py-2.5 min-h-[44px] text-sm font-medium border border-stone-300 dark:border-stone-700 bg-white dark:bg-stone-900 text-stone-800 dark:text-stone-200 rounded-md hover:border-[#1E3A8A] hover:text-[#1E3A8A] dark:hover:border-blue-400 dark:hover:text-blue-300 transition-colors whitespace-nowrap shrink-0"
                >
                  {copiedKey === 'citation-link' ? (
                    <Check className="w-4 h-4 text-[#1E3A8A] dark:text-blue-400" aria-hidden="true" />
                  ) : (
                    <Link2 className="w-4 h-4" aria-hidden="true" />
                  )}
                  <span>{copiedKey === 'citation-link' ? 'Citation Link Copied' : 'Copy Citation Link'}</span>
                </button>

                <a
                  href="#metadata-workbench"
                  className="inline-flex items-center gap-2 px-4 py-2.5 min-h-[44px] text-sm font-medium border border-stone-300 dark:border-stone-700 text-stone-800 dark:text-stone-200 rounded-md hover:border-stone-900 dark:hover:border-stone-400 transition-colors whitespace-nowrap shrink-0"
                >
                  <Download className="w-4 h-4" aria-hidden="true" />
                  <span>Cite &amp; Export Metadata</span>
                </a>
              </>
            )}
          </div>

          <p className="text-[15px] leading-relaxed text-stone-700 dark:text-stone-300 max-w-prose">
            {record.abstract}
          </p>

          {/* Museum Accession Definition List */}
          <dl className="border-t border-stone-200 dark:border-stone-800 divide-y divide-stone-200 dark:divide-stone-800 text-sm">
            <div className="py-3 grid grid-cols-1 sm:grid-cols-3 gap-1 sm:gap-4">
              <dt className="text-xs font-medium uppercase tracking-wider text-stone-500 dark:text-stone-400">
                Author / Redactor
              </dt>
              <dd className="sm:col-span-2 text-stone-900 dark:text-stone-100">
                <div>
                  {record.author}{' '}
                  <span className="text-stone-500 dark:text-stone-400">({record.authorDates})</span>
                </div>
                {isScholarly && (
                  <div className="mt-1 flex flex-wrap gap-3 text-xs">
                    <a
                      href={record.authorViaf}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1 text-[#1E3A8A] dark:text-blue-400 hover:underline"
                    >
                      <span>VIAF Authority</span>
                      <ExternalLink className="w-3 h-3" aria-hidden="true" />
                    </a>
                    <a
                      href={record.authorWikidata}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1 text-[#1E3A8A] dark:text-blue-400 hover:underline"
                    >
                      <span>Wikidata ({record.identifiers.wikidataQid})</span>
                      <ExternalLink className="w-3 h-3" aria-hidden="true" />
                    </a>
                  </div>
                )}
              </dd>
            </div>

            <div className="py-3 grid grid-cols-1 sm:grid-cols-3 gap-1 sm:gap-4">
              <dt className="text-xs font-medium uppercase tracking-wider text-stone-500 dark:text-stone-400">
                Date &amp; Provenance
              </dt>
              <dd className="sm:col-span-2 text-stone-900 dark:text-stone-100">
                {record.dateLabel} · {record.provenanceRegion}
                <div className="text-xs text-stone-500 dark:text-stone-400 mt-0.5">
                  {record.schoolTradition}
                </div>
              </dd>
            </div>

            <div className="py-3 grid grid-cols-1 sm:grid-cols-3 gap-1 sm:gap-4">
              <dt className="text-xs font-medium uppercase tracking-wider text-stone-500 dark:text-stone-400">
                Physical Witness
              </dt>
              <dd className="sm:col-span-2 text-stone-900 dark:text-stone-100">
                <div>
                  {record.witness.material} · {record.witness.script} script ·{' '}
                  <span className="tabular-nums">{record.witness.folioCount} folios</span> (
                  {record.witness.dimensionsCm})
                </div>
                <div className="text-xs text-stone-500 dark:text-stone-400 mt-0.5">
                  {record.holdingInstitution}
                </div>
              </dd>
            </div>

            {isScholarly && (
              <>
                <div className="py-3 grid grid-cols-1 sm:grid-cols-3 gap-1 sm:gap-4">
                  <dt className="text-xs font-medium uppercase tracking-wider text-stone-500 dark:text-stone-400">
                    Persistent IDs
                  </dt>
                  <dd className="sm:col-span-2 font-mono text-xs text-stone-800 dark:text-stone-200 space-y-1.5 break-all">
                    <div className="flex flex-wrap items-center gap-2">
                      <span>DOI: {record.identifiers.doi}</span>
                      <button
                        type="button"
                        onClick={() =>
                          handleCopy(`https://doi.org/${record.identifiers.doi}`, 'doi-uri', 'DOI URI')
                        }
                        className="inline-flex items-center gap-1 font-sans text-[11px] font-medium text-[#1E3A8A] dark:text-blue-400 hover:underline"
                      >
                        {copiedKey === 'doi-uri' ? (
                          <Check className="w-3 h-3" aria-hidden="true" />
                        ) : (
                          <Copy className="w-3 h-3" aria-hidden="true" />
                        )}
                        <span>{copiedKey === 'doi-uri' ? 'Copied' : 'Copy DOI'}</span>
                      </button>
                    </div>
                    <div className="flex flex-wrap items-center gap-2">
                      <span>Permalink: {origin}/?text={record.id}</span>
                      <button
                        type="button"
                        onClick={() =>
                          handleCopy(`${origin}/?text=${record.id}`, 'permalink-uri', 'permanent link')
                        }
                        className="inline-flex items-center gap-1 font-sans text-[11px] font-medium text-[#1E3A8A] dark:text-blue-400 hover:underline"
                      >
                        {copiedKey === 'permalink-uri' ? (
                          <Check className="w-3 h-3" aria-hidden="true" />
                        ) : (
                          <Copy className="w-3 h-3" aria-hidden="true" />
                        )}
                        <span>{copiedKey === 'permalink-uri' ? 'Copied' : 'Copy Link'}</span>
                      </button>
                    </div>
                    <div>ARK: {record.identifiers.ark}</div>
                    <div>OAI: {record.identifiers.oaiId}</div>
                    <div className="text-stone-500 dark:text-stone-400">
                      DDC {record.identifiers.ddc} · UDC {record.identifiers.udc}
                    </div>
                  </dd>
                </div>

                <div className="py-3 grid grid-cols-1 sm:grid-cols-3 gap-1 sm:gap-4">
                  <dt className="text-xs font-medium uppercase tracking-wider text-stone-500 dark:text-stone-400">
                    Critical Edition
                  </dt>
                  <dd className="sm:col-span-2 text-stone-900 dark:text-stone-100">
                    Ed. {record.criticalEdition.editors}. {record.criticalEdition.place}:{' '}
                    {record.criticalEdition.publisher},{' '}
                    <span className="tabular-nums">{record.criticalEdition.year}</span> (
                    {record.criticalEdition.pages}).
                  </dd>
                </div>

                <div className="py-3 grid grid-cols-1 sm:grid-cols-3 gap-1 sm:gap-4">
                  <dt className="text-xs font-medium uppercase tracking-wider text-stone-500 dark:text-stone-400">
                    LCSH Subjects
                  </dt>
                  <dd className="sm:col-span-2 text-stone-800 dark:text-stone-200">
                    {record.lcshSubjects.join(' · ')}
                  </dd>
                </div>

                <div className="py-3 grid grid-cols-1 sm:grid-cols-3 gap-1 sm:gap-4">
                  <dt className="text-xs font-medium uppercase tracking-wider text-stone-500 dark:text-stone-400">
                    Rights &amp; License
                  </dt>
                  <dd className="sm:col-span-2 text-stone-800 dark:text-stone-200">
                    <a
                      href={record.witness.licenseUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="text-[#1E3A8A] dark:text-blue-400 hover:underline"
                    >
                      {record.witness.license}
                    </a>{' '}
                    <span className="text-stone-500 dark:text-stone-400">
                      · Open-access scholarly reuse permitted with attribution
                    </span>
                  </dd>
                </div>
              </>
            )}
          </dl>
        </section>
      </div>

      {/* Complete Digitized Full-Text Book Reader (when full-text book is attached) */}
      {record.fullTextBook && (
        <FullTextBookReader
          recordId={record.id}
          recordTitle={record.titleIast}
          source={record.fullTextBook}
          initialSearchQuery={initialSearchQuery}
          onAnnounce={onAnnounce}
        />
      )}

      {/* Parallel Critical Edition Reader (Devanagari / IAST / English / Scientific Notes) */}
      <section
        className="mt-14 pt-10 border-t border-stone-200 dark:border-stone-800"
        aria-labelledby="folios-heading"
      >
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-6 border-b border-stone-200 dark:border-stone-800">
          <div>
            <p className="text-xs uppercase tracking-widest text-stone-500 dark:text-stone-400">
              Parallel Critical Apparatus
            </p>
            <h2
              id="folios-heading"
              className="mt-1 text-2xl sm:text-3xl font-serif font-semibold text-stone-900 dark:text-stone-50"
            >
              Annotated Primary Passages
            </h2>
          </div>

          {/* Interactive Layer Toggles */}
          <div className="flex flex-wrap items-center gap-2" role="group" aria-label="Text layer visibility">
            {[
              { label: 'Devanāgarī', state: showDevanagari, set: setShowDevanagari },
              { label: 'IAST', state: showIast, set: setShowIast },
              { label: 'English', state: showTranslation, set: setShowTranslation },
              { label: 'Technical Note', state: showCommentary, set: setShowCommentary },
            ].map((layer) => (
              <button
                key={layer.label}
                type="button"
                aria-pressed={layer.state}
                onClick={() => layer.set((prev) => !prev)}
                className={`px-3 py-1.5 min-h-[40px] text-xs font-medium rounded border transition-colors whitespace-nowrap shrink-0 ${
                  layer.state
                    ? 'border-[#1E3A8A] bg-[#1E3A8A] text-white'
                    : 'border-stone-300 dark:border-stone-700 bg-transparent text-stone-700 dark:text-stone-300 hover:border-stone-500'
                }`}
              >
                {layer.label}
              </button>
            ))}
          </div>
        </div>

        <div className="divide-y divide-stone-200 dark:divide-stone-800">
          {record.folios.map((folio, idx) => (
            <div key={folio.folioRef} className="py-8 grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-10">
              <div className="lg:col-span-4 space-y-1">
                <div className="text-xs font-mono text-stone-500 dark:text-stone-400">
                  {String(idx + 1).padStart(2, '0')} · {folio.folioRef}
                </div>
                <h3 className="text-lg font-serif font-semibold text-stone-900 dark:text-stone-100">
                  {folio.sectionTitle}
                </h3>
                {showCommentary && (
                  <p className="pt-3 text-sm leading-relaxed text-stone-600 dark:text-stone-400">
                    {folio.technicalNote}
                  </p>
                )}
              </div>

              <div className="lg:col-span-8 space-y-5">
                {showDevanagari && (
                  <div>
                    <div className="text-[11px] uppercase tracking-wider text-stone-500 dark:text-stone-400 mb-1.5">
                      Sanskrit (Devanāgarī · sa-Deva)
                    </div>
                    <p
                      lang="sa"
                      className="font-devanagari text-lg sm:text-xl leading-loose text-stone-900 dark:text-stone-100 whitespace-pre-line"
                    >
                      {folio.devanagari}
                    </p>
                  </div>
                )}

                {showIast && (
                  <div>
                    <div className="text-[11px] uppercase tracking-wider text-stone-500 dark:text-stone-400 mb-1.5">
                      IAST Transliteration (sa-Latn)
                    </div>
                    <p
                      lang="sa-Latn"
                      className="font-serif italic text-base sm:text-lg leading-relaxed text-stone-800 dark:text-stone-200 whitespace-pre-line"
                    >
                      {folio.iast}
                    </p>
                  </div>
                )}

                {showTranslation && (
                  <div>
                    <div className="text-[11px] uppercase tracking-wider text-stone-500 dark:text-stone-400 mb-1.5">
                      English Translation
                    </div>
                    <p className="text-[15px] leading-relaxed text-stone-700 dark:text-stone-300 max-w-prose">
                      {folio.translation}
                    </p>
                  </div>
                )}

                {!showDevanagari && !showIast && !showTranslation && (
                  <p className="text-sm text-stone-500 dark:text-stone-400">
                    Select at least one textual layer above to view the primary passage.
                  </p>
                )}
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Citation & Repository Metadata Export Workbench (Scholarly Version; compact toggle in Simple Version) */}
      {isScholarly ? (
        <section
          id="metadata-workbench"
          className="mt-14 pt-10 border-t border-stone-200 dark:border-stone-800 space-y-8"
          aria-labelledby="workbench-heading"
        >
          <div>
            <p className="text-xs uppercase tracking-widest text-stone-500 dark:text-stone-400">
              Bibliographic &amp; Repository Interoperability
            </p>
            <h2
              id="workbench-heading"
              className="mt-1 text-2xl sm:text-3xl font-serif font-semibold text-stone-900 dark:text-stone-50"
            >
              Cite, Harvest &amp; Export Metadata
            </h2>
            <p className="mt-2 text-sm text-stone-600 dark:text-stone-400 max-w-2xl">
              This record embeds OpenURL COinS, Highwire Press citation tags, Dublin Core meta elements, and Schema.org JSON-LD directly in the page for automatic capture by Zotero, Mendeley, and institutional harvesters.
            </p>
          </div>

          {/* Formatted Academic Citations */}
          <div className="p-5 sm:p-6 bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="inline-flex items-center p-1 bg-stone-100 dark:bg-stone-800 rounded-md" role="tablist">
                {(
                  [
                    { id: 'apa', label: 'APA 7th' },
                    { id: 'chicago', label: 'Chicago 17th' },
                    { id: 'mla', label: 'MLA 9th' },
                  ] as const
                ).map((st) => (
                  <button
                    key={st.id}
                    type="button"
                    role="tab"
                    aria-selected={citationStyle === st.id}
                    onClick={() => setCitationStyle(st.id)}
                    className={`px-3 py-1.5 min-h-[36px] text-xs font-medium rounded transition-colors whitespace-nowrap shrink-0 ${
                      citationStyle === st.id
                        ? 'bg-white dark:bg-stone-950 text-stone-900 dark:text-stone-100 shadow-sm'
                        : 'text-stone-600 dark:text-stone-400 hover:text-stone-900 dark:hover:text-stone-200'
                    }`}
                  >
                    {st.label}
                  </button>
                ))}
              </div>

              <button
                type="button"
                onClick={() => handleCopy(formattedCitation, 'citation', `${citationStyle.toUpperCase()} citation`)}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 min-h-[40px] text-xs font-medium border border-stone-300 dark:border-stone-700 rounded hover:border-[#1E3A8A] text-stone-800 dark:text-stone-200 transition-colors whitespace-nowrap shrink-0"
              >
                {copiedKey === 'citation' ? (
                  <Check className="w-3.5 h-3.5 text-[#1E3A8A] dark:text-blue-400" aria-hidden="true" />
                ) : (
                  <Copy className="w-3.5 h-3.5" aria-hidden="true" />
                )}
                <span>{copiedKey === 'citation' ? 'Citation Copied' : 'Copy Citation'}</span>
              </button>
            </div>

            <p className="text-sm leading-relaxed text-stone-800 dark:text-stone-200 font-serif select-all">
              {formattedCitation}
            </p>
          </div>

          {/* Machine-Readable Schema Inspector & Downloader */}
          <div className="bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 overflow-hidden">
            <div className="px-4 sm:px-6 pt-4 border-b border-stone-200 dark:border-stone-800">
              <div className="flex items-center gap-1 overflow-x-auto pb-3 -mb-px" role="tablist" aria-label="Metadata serialization format">
                {FORMAT_TABS.map((tab) => (
                  <button
                    key={tab.id}
                    type="button"
                    role="tab"
                    aria-selected={activeSchema === tab.id}
                    onClick={() => setActiveSchema(tab.id)}
                    className={`px-3 py-2 min-h-[40px] text-xs font-medium border-b-2 transition-colors whitespace-nowrap shrink-0 ${
                      activeSchema === tab.id
                        ? 'border-[#1E3A8A] text-[#1E3A8A] dark:border-blue-400 dark:text-blue-300'
                        : 'border-transparent text-stone-600 dark:text-stone-400 hover:text-stone-900 dark:hover:text-stone-200'
                    }`}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="p-4 sm:p-6 space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="text-xs text-stone-600 dark:text-stone-400">
                  <span className="font-medium text-stone-900 dark:text-stone-100">
                    {activeFormatMeta?.label}
                  </span>
                  <span aria-hidden="true"> · </span>
                  <span>Compatible with {activeFormatMeta?.toolHint}</span>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => handleCopy(schemaOutput.endpoint, 'endpoint', 'API endpoint URL')}
                    className="inline-flex items-center gap-1.5 px-3 py-2 min-h-[40px] text-xs font-medium border border-stone-300 dark:border-stone-700 rounded hover:border-stone-900 dark:hover:border-stone-400 text-stone-700 dark:text-stone-300 transition-colors whitespace-nowrap shrink-0"
                  >
                    {copiedKey === 'endpoint' ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                    <span>{copiedKey === 'endpoint' ? 'Endpoint Copied' : 'Copy Endpoint URL'}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => handleCopy(schemaOutput.content, 'payload', `${activeFormatMeta?.label} metadata`)}
                    className="inline-flex items-center gap-1.5 px-3 py-2 min-h-[40px] text-xs font-medium border border-stone-300 dark:border-stone-700 rounded hover:border-stone-900 dark:hover:border-stone-400 text-stone-700 dark:text-stone-300 transition-colors whitespace-nowrap shrink-0"
                  >
                    {copiedKey === 'payload' ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                    <span>{copiedKey === 'payload' ? 'Copied' : 'Copy Code'}</span>
                  </button>
                  <button
                    type="button"
                    onClick={handleDownload}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 min-h-[40px] text-xs font-medium bg-[#1E3A8A] text-white rounded hover:bg-[#172E6E] transition-colors whitespace-nowrap shrink-0"
                  >
                    <Download className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Download .{schemaOutput.extension}</span>
                  </button>
                </div>
              </div>

              <div className="text-xs font-mono text-stone-500 dark:text-stone-400 bg-stone-50 dark:bg-stone-950 px-3 py-2 border border-stone-200 dark:border-stone-800 overflow-x-auto whitespace-nowrap">
                GET {schemaOutput.endpoint}
              </div>

              <pre className="p-4 bg-stone-950 text-stone-100 text-xs font-mono leading-relaxed overflow-x-auto max-h-[380px] rounded-sm">
                <code>{schemaOutput.content}</code>
              </pre>
            </div>
          </div>
        </section>
      ) : (
        <section className="mt-12 pt-8 border-t border-stone-200 dark:border-stone-800 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div>
            <p className="text-sm font-serif font-medium text-stone-900 dark:text-stone-100">
              Need academic citations, DOI/ARK links, or BibTeX / TEI P5 / IIIF exports?
            </p>
            <p className="text-xs text-stone-500 dark:text-stone-400 mt-0.5">
              Switch to Scholarly Version to inspect persistent identifiers and machine-readable metadata.
            </p>
          </div>
          <button
            type="button"
            onClick={() => onChangeViewMode('scholarly')}
            className="px-4 py-2 min-h-[40px] text-xs font-medium border border-stone-300 dark:border-stone-700 rounded text-stone-800 dark:text-stone-200 hover:border-[#1E3A8A] hover:text-[#1E3A8A] dark:hover:text-blue-400 transition-colors whitespace-nowrap shrink-0"
          >
            Open Scholarly Version
          </button>
        </section>
      )}
    </article>
  );
};
