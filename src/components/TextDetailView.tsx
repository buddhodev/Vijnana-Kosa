import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  Bookmark,
  BookmarkCheck,
  BookOpen,
  Check,
  ChevronLeft,
  ChevronRight,
  Copy,
  Download,
  ExternalLink,
  Eye,
  Link2,
  Loader2,
  RotateCcw,
  Search,
  X,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import { IksTextRecord } from '../data/iksCatalog';
import {
  CitationStyle,
  ExportFormat,
  formatFormattedCitation,
  normalizeForSearch,
  serializeRecord,
  toCOinS,
  toIiifManifest,
} from '../lib/metadataEngine';
import {
  CriticalPassage,
  loadParsedCriticalEdition,
  ParsedCriticalEdition,
} from '../lib/criticalEditionParser';
import { ArchivalImage } from './ArchivalImage';
import { ScientificDiagramPlate } from './ScientificDiagramPlate';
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

const PASSAGES_PER_PAGE = 25;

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

  // Full Critical Edition Structured Apparatus State
  const hasFullEdition = Boolean(record.fullTextBook);
  const [editionScope, setEditionScope] = useState<'full' | 'curated'>(
    hasFullEdition ? 'full' : 'curated'
  );
  const [parsedEdition, setParsedEdition] = useState<ParsedCriticalEdition | null>(null);
  const [editionLoading, setEditionLoading] = useState(false);
  const [editionError, setEditionError] = useState<string | null>(null);
  const [selectedChapterIdx, setSelectedChapterIdx] = useState<number>(-1); // -1 = All Chapters
  const [passageSearch, setPassageSearch] = useState<string>(initialSearchQuery);
  const [currentPage, setCurrentPage] = useState<number>(1);

  const [citationStyle, setCitationStyle] = useState<CitationStyle>('apa');
  const [activeSchema, setActiveSchema] = useState<InspectorTab>('bibtex');
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  // Reset & load full critical edition whenever record changes
  useEffect(() => {
    setEditionScope(record.fullTextBook ? 'full' : 'curated');
    setSelectedChapterIdx(-1);
    setCurrentPage(1);
    setPassageSearch(initialSearchQuery);
    setParsedEdition(null);
    setEditionError(null);

    if (!record.fullTextBook) {
      setEditionLoading(false);
      return;
    }

    let cancelled = false;
    setEditionLoading(true);
    loadParsedCriticalEdition(
      record.id,
      record.fullTextBook.url,
      record.folios,
      record.fullTextBook.publicationInfo
    )
      .then((parsed) => {
        if (!cancelled) {
          setParsedEdition(parsed);
          // Default massive treatises (> 400 passages) to Chapter 1 for instant focused reading,
          // while Kṛṣi-Parāśara (all 243 verses) opens with All Chapters browsable or by chapter.
          setSelectedChapterIdx(
            initialSearchQuery ? -1 : parsed.totalPassages > 500 ? 0 : -1
          );
          setEditionLoading(false);
        }
      })
      .catch((err) => {
        if (!cancelled) {
          setEditionError(
            err instanceof Error ? err.message : 'Unable to parse critical edition.'
          );
          setEditionScope('curated');
          setEditionLoading(false);
        }
      });

    return () => {
      cancelled = true;
    };
  }, [record, initialSearchQuery]);

  // Reset pagination whenever chapter or search changes
  useEffect(() => {
    setCurrentPage(1);
  }, [selectedChapterIdx, passageSearch, editionScope]);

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

  // Compute displayed passages (either Complete Critical Edition or Curated Highlights)
  const displayedPassages = useMemo<CriticalPassage[]>(() => {
    if (editionScope === 'full' && parsedEdition) {
      const basePassages =
        selectedChapterIdx >= 0 && parsedEdition.chapters[selectedChapterIdx]
          ? parsedEdition.chapters[selectedChapterIdx].passages
          : parsedEdition.chapters.flatMap((ch) => ch.passages);

      const trimmed = passageSearch.trim();
      if (!trimmed) return basePassages;

      const norm = normalizeForSearch(trimmed);
      const exactVerseNum = /^\d+$/.test(trimmed) ? Number(trimmed) : null;

      return basePassages.filter((p) => {
        if (exactVerseNum !== null && p.verseNumber === exactVerseNum) return true;
        if (p.devanagari.includes(trimmed)) return true;
        const hay = normalizeForSearch(
          `${p.folioRef} ${p.sectionTitle} ${p.chapterTitle} ${p.iast} ${p.translation} ${p.technicalNote}`
        );
        return hay.includes(norm);
      });
    }

    // Curated highlights fallback / standard catalog folios
    return record.folios.map((f, idx) => ({
      id: `${record.id}-curated-${idx}`,
      folioRef: f.folioRef,
      verseNumber: idx + 1,
      sectionTitle: f.sectionTitle,
      chapterIndex: 0,
      chapterTitle: f.sectionTitle,
      devanagari: f.devanagari,
      iast: f.iast,
      translation: f.translation,
      technicalNote: f.technicalNote,
    }));
  }, [editionScope, parsedEdition, selectedChapterIdx, passageSearch, record]);

  const totalPages = Math.max(1, Math.ceil(displayedPassages.length / PASSAGES_PER_PAGE));
  const safePage = Math.min(currentPage, totalPages);
  const pageStartIdx = (safePage - 1) * PASSAGES_PER_PAGE;
  const visiblePassages = useMemo(
    () => displayedPassages.slice(pageStartIdx, pageStartIdx + PASSAGES_PER_PAGE),
    [displayedPassages, pageStartIdx]
  );

  const activeChapter =
    parsedEdition && selectedChapterIdx >= 0
      ? parsedEdition.chapters[selectedChapterIdx]
      : null;

  const scrollToApparatusTop = () => {
    const el = document.getElementById('folios-heading');
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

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
      <div className="flex flex-wrap items-center justify-between gap-4 pb-6 border-b border-[#E5D7BC] dark:border-[#3A2E24]">
        <button
          type="button"
          onClick={onBack}
          className="inline-flex items-center gap-2 min-h-[44px] px-2 -ml-2 text-sm font-medium text-stone-700 dark:text-stone-300 hover:text-[#003B71] dark:hover:text-[#7EB3E6] transition-colors whitespace-nowrap shrink-0"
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
            className="text-xs font-medium text-[#003B71] dark:text-[#7EB3E6] hover:underline"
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
              className="inline-flex items-center p-1 bg-[#F3EBD8] dark:bg-[#1E1713] border border-[#E5D7BC] dark:border-[#3A2E24] rounded-md"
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
                    ? 'bg-white dark:bg-[#16110E] text-[#003B71] dark:text-[#7EB3E6] shadow-sm'
                    : 'text-stone-600 dark:text-stone-400 hover:text-[#241914] dark:hover:text-stone-200'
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
                    ? 'bg-white dark:bg-[#16110E] text-[#003B71] dark:text-[#7EB3E6] shadow-sm'
                    : 'text-stone-600 dark:text-stone-400 hover:text-[#241914] dark:hover:text-stone-200'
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
                  className="p-2 min-w-[40px] min-h-[40px] inline-flex items-center justify-center border border-[#DFCFAF] dark:border-[#3A2E24] rounded text-stone-700 dark:text-stone-300 hover:border-[#003B71] dark:hover:border-[#7EB3E6] disabled:opacity-40 transition-colors"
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
                  className="p-2 min-w-[40px] min-h-[40px] inline-flex items-center justify-center border border-[#DFCFAF] dark:border-[#3A2E24] rounded text-stone-700 dark:text-stone-300 hover:border-[#003B71] dark:hover:border-[#7EB3E6] disabled:opacity-40 transition-colors"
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
                      ? 'border-[#003B71] bg-[#003B71] text-white'
                      : 'border-[#DFCFAF] dark:border-[#3A2E24] text-stone-700 dark:text-stone-300 hover:bg-[#F3EBD8] dark:hover:bg-[#1E1713]'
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
                    className="p-2 min-w-[40px] min-h-[40px] inline-flex items-center justify-center border border-[#DFCFAF] dark:border-[#3A2E24] rounded text-stone-600 dark:text-stone-400 hover:border-[#003B71]"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
            )}
          </div>

          <figure className="border border-[#E5D7BC] dark:border-[#3A2E24] bg-[#F3EBD8] dark:bg-[#1E1713] overflow-hidden">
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
            <figcaption className="px-4 py-3 bg-[#FBF6EC] dark:bg-[#16110E] border-t border-[#E5D7BC] dark:border-[#3A2E24] flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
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
                  className="inline-flex items-center gap-1.5 text-xs font-medium text-[#003B71] dark:text-[#7EB3E6] hover:underline whitespace-nowrap shrink-0 self-start sm:self-auto"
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
          <div className="p-5 bg-[#F3EBD8] dark:bg-[#1E1713] border border-[#E5D7BC] dark:border-[#3A2E24]">
            <h2 className="text-xs font-medium tracking-wider uppercase text-[#1D4A2E] dark:text-[#E5A94B]">
              Historical &amp; Scientific Contribution
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-[#241914] dark:text-stone-200">
              {record.scientificSignificance}
            </p>
          </div>
        </section>

        {/* Right Column: Curatorial Identification & Accession Metadata Definition List */}
        <section className="lg:col-span-6 space-y-6">
          <div>
            <div className="flex flex-wrap items-center gap-2 text-xs text-stone-600 dark:text-stone-400">
              <span className="font-medium text-[#003B71] dark:text-[#7EB3E6]">
                {record.disciplineLabel}
              </span>
              <span aria-hidden="true">·</span>
              <span lang="sa" className="font-devanagari text-[#6B0F0F] dark:text-[#F4E3C1]">
                {record.disciplineSanskrit}
              </span>
              <span aria-hidden="true">·</span>
              <span>{record.era}</span>
            </div>

            <h1
              id="record-heading"
              className="mt-2 text-3xl sm:text-4xl lg:text-[2.75rem] font-serif font-semibold leading-tight text-[#6B0F0F] dark:text-[#F4E3C1] balance-text"
            >
              {record.titleIast}
            </h1>
            <p
              lang="sa"
              className="mt-1 text-xl sm:text-2xl font-devanagari text-[#241914] dark:text-stone-200"
            >
              {record.titleDevanagari}
            </p>
            <p className="mt-2 text-base text-stone-600 dark:text-stone-400 leading-relaxed">
              {record.titleEnglish}
            </p>
          </div>

          {/* Primary Record Actions — IIT Indore Blue Primary CTA */}
          <div className="flex flex-wrap items-center gap-3 pt-1">
            <a
              href="#folios-heading"
              className="inline-flex items-center gap-2 px-4 py-2.5 min-h-[44px] text-sm font-medium bg-[#003B71] text-white rounded-md hover:bg-[#002A52] transition-colors whitespace-nowrap shrink-0"
            >
              <BookOpen className="w-4 h-4" aria-hidden="true" />
              <span>
                {hasFullEdition
                  ? parsedEdition
                    ? `Read Complete Critical Edition (${parsedEdition.totalPassages.toLocaleString()})`
                    : 'Read Complete Critical Edition'
                  : 'Read Primary Passages'}
              </span>
            </a>

            <button
              type="button"
              onClick={() => onToggleSave(record.id)}
              className={`inline-flex items-center gap-2 px-4 py-2.5 min-h-[44px] text-sm font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                isSaved
                  ? 'bg-[#6B0F0F] text-[#FFFDF8] hover:bg-[#520A0A]'
                  : 'border border-[#DFCFAF] dark:border-[#3A2E24] bg-white dark:bg-[#1E1713] text-[#241914] dark:text-stone-100 hover:border-[#003B71] hover:text-[#003B71] dark:hover:border-[#7EB3E6] dark:hover:text-[#7EB3E6]'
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
                  className="inline-flex items-center gap-2 px-4 py-2.5 min-h-[44px] text-sm font-medium border border-[#DFCFAF] dark:border-[#3A2E24] bg-white dark:bg-[#1E1713] text-[#241914] dark:text-stone-200 rounded-md hover:border-[#003B71] hover:text-[#003B71] dark:hover:border-[#7EB3E6] dark:hover:text-[#7EB3E6] transition-colors whitespace-nowrap shrink-0"
                >
                  {copiedKey === 'citation-link' ? (
                    <Check className="w-4 h-4 text-[#003B71] dark:text-[#7EB3E6]" aria-hidden="true" />
                  ) : (
                    <Link2 className="w-4 h-4" aria-hidden="true" />
                  )}
                  <span>{copiedKey === 'citation-link' ? 'Citation Link Copied' : 'Copy Citation Link'}</span>
                </button>

                <a
                  href="#metadata-workbench"
                  className="inline-flex items-center gap-2 px-4 py-2.5 min-h-[44px] text-sm font-medium border border-[#DFCFAF] dark:border-[#3A2E24] text-[#241914] dark:text-stone-200 rounded-md hover:border-[#003B71] hover:text-[#003B71] dark:hover:border-[#7EB3E6] dark:hover:text-[#7EB3E6] transition-colors whitespace-nowrap shrink-0"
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
          <dl className="border-t border-[#E5D7BC] dark:border-[#3A2E24] divide-y divide-[#E5D7BC] dark:divide-[#3A2E24] text-sm">
            <div className="py-3 grid grid-cols-1 sm:grid-cols-3 gap-1 sm:gap-4">
              <dt className="text-xs font-medium uppercase tracking-wider text-stone-500 dark:text-stone-400">
                Author / Redactor
              </dt>
              <dd className="sm:col-span-2 text-[#241914] dark:text-stone-100">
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
                      className="inline-flex items-center gap-1 text-[#003B71] dark:text-[#7EB3E6] hover:underline"
                    >
                      <span>VIAF Authority</span>
                      <ExternalLink className="w-3 h-3" aria-hidden="true" />
                    </a>
                    <a
                      href={record.authorWikidata}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1 text-[#003B71] dark:text-[#7EB3E6] hover:underline"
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
              <dd className="sm:col-span-2 text-[#241914] dark:text-stone-100">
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
              <dd className="sm:col-span-2 text-[#241914] dark:text-stone-100">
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
                        className="inline-flex items-center gap-1 font-sans text-[11px] font-medium text-[#003B71] dark:text-[#7EB3E6] hover:underline"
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
                        className="inline-flex items-center gap-1 font-sans text-[11px] font-medium text-[#003B71] dark:text-[#7EB3E6] hover:underline"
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
                  <dd className="sm:col-span-2 text-[#241914] dark:text-stone-100">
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
                      className="text-[#003B71] dark:text-[#7EB3E6] hover:underline"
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

      {/* Parallel Critical Apparatus (Unified Structured Reader for Curated Folios & Complete Critical Editions) */}
      <section
        className="mt-14 pt-10 border-t border-[#1D4A2E]/30 dark:border-[#3A2E24]"
        aria-labelledby="folios-heading"
      >
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-6 border-b border-[#E5D7BC] dark:border-[#3A2E24]">
          <div>
            <p className="text-xs uppercase tracking-widest text-[#1D4A2E] dark:text-[#E5A94B]">
              Parallel Critical Apparatus
            </p>
            <h2
              id="folios-heading"
              className="mt-1 text-2xl sm:text-3xl font-serif font-semibold text-[#6B0F0F] dark:text-[#F4E3C1]"
            >
              {editionScope === 'full' && parsedEdition
                ? record.id === 'iks-krishi-parashara'
                  ? 'Complete Critical Edition (All 243 Verses)'
                  : 'Complete Critical Edition — Annotated Passages'
                : 'Annotated Primary Passages'}
            </h2>
            {hasFullEdition && parsedEdition && (
              <p className="mt-1.5 text-xs text-stone-600 dark:text-stone-400">
                {record.fullTextBook?.editionTitle} ·{' '}
                <span className="tabular-nums">
                  {parsedEdition.totalChapters} chapters · {parsedEdition.totalPassages.toLocaleString()} structured passages
                </span>
              </p>
            )}
          </div>

          {/* Interactive Layer Toggles — IIT Indore Blue Active State */}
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
                    ? 'border-[#003B71] bg-[#003B71] text-white'
                    : 'border-[#DFCFAF] dark:border-[#3A2E24] bg-white dark:bg-[#1E1713] text-stone-700 dark:text-stone-300 hover:border-[#003B71] dark:hover:border-[#7EB3E6]'
                }`}
              >
                {layer.label}
              </button>
            ))}
          </div>
        </div>

        {/* Complete Critical Edition Scope & Chapter Navigator (Only for Treatises with Uploaded Critical Editions) */}
        {hasFullEdition && (
          <div className="py-4 px-4 sm:px-5 bg-[#F3EBD8]/80 dark:bg-[#1E1713] border-b border-[#E5D7BC] dark:border-[#3A2E24] space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-3">
              {/* Edition Scope Segmented Toggle */}
              <div
                className="inline-flex items-center p-1 bg-[#FBF6EC] dark:bg-[#16110E] border border-[#DFCFAF] dark:border-[#3A2E24] rounded-md"
                role="tablist"
                aria-label="Critical edition scope"
              >
                <button
                  type="button"
                  role="tab"
                  aria-selected={editionScope === 'full'}
                  onClick={() => setEditionScope('full')}
                  className={`px-3 py-1.5 min-h-[34px] text-xs font-medium rounded transition-colors whitespace-nowrap shrink-0 ${
                    editionScope === 'full'
                      ? 'bg-[#003B71] text-white'
                      : 'text-stone-700 dark:text-stone-300 hover:text-[#003B71] dark:hover:text-[#7EB3E6]'
                  }`}
                >
                  Complete Critical Edition
                  {parsedEdition
                    ? ` (${record.id === 'iks-krishi-parashara' ? '243 vv.' : `${parsedEdition.totalChapters} ch.`})`
                    : ''}
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={editionScope === 'curated'}
                  onClick={() => setEditionScope('curated')}
                  className={`px-3 py-1.5 min-h-[34px] text-xs font-medium rounded transition-colors whitespace-nowrap shrink-0 ${
                    editionScope === 'curated'
                      ? 'bg-[#003B71] text-white'
                      : 'text-stone-700 dark:text-stone-300 hover:text-[#003B71] dark:hover:text-[#7EB3E6]'
                  }`}
                >
                  Curated Highlights ({record.folios.length})
                </button>
              </div>

              {editionScope === 'full' && parsedEdition && (
                <div className="text-xs font-mono tabular-nums text-stone-600 dark:text-stone-400">
                  Showing{' '}
                  {displayedPassages.length === 0
                    ? '0'
                    : `${pageStartIdx + 1}–${Math.min(pageStartIdx + PASSAGES_PER_PAGE, displayedPassages.length)}`}{' '}
                  of {displayedPassages.length.toLocaleString()} passages
                </div>
              )}
            </div>

            {editionScope === 'full' && parsedEdition && (
              <div className="flex flex-col md:flex-row items-stretch md:items-center gap-3">
                {/* Chapter Dropdown */}
                <div className="flex-1 min-w-0 flex items-center gap-2">
                  <label htmlFor="critical-chapter-select" className="sr-only">
                    Select chapter or section
                  </label>
                  <select
                    id="critical-chapter-select"
                    value={selectedChapterIdx}
                    onChange={(e) => setSelectedChapterIdx(Number(e.target.value))}
                    className="w-full min-h-[40px] px-3 py-1.5 text-xs sm:text-sm bg-white dark:bg-[#16110E] border border-[#DFCFAF] dark:border-[#3A2E24] rounded-md text-[#241914] dark:text-stone-100 focus:outline-none focus:border-[#003B71] dark:focus:border-[#7EB3E6]"
                  >
                    <option value={-1}>
                      All Chapters ({parsedEdition.totalChapters} chapters ·{' '}
                      {parsedEdition.totalPassages.toLocaleString()} passages)
                    </option>
                    {parsedEdition.chapters.map((ch) => (
                      <option key={ch.index} value={ch.index}>
                        {String(ch.index + 1).padStart(2, '0')}. {ch.titleIast}
                        {ch.titleEnglish && ch.titleEnglish !== ch.titleIast
                          ? ` — ${ch.titleEnglish}`
                          : ''}{' '}
                        ({ch.verseRange})
                      </option>
                    ))}
                  </select>

                  {/* Prev / Next Chapter Buttons */}
                  {parsedEdition.totalChapters > 1 && (
                    <div className="inline-flex items-center gap-1 shrink-0">
                      <button
                        type="button"
                        onClick={() =>
                          setSelectedChapterIdx((prev) =>
                            prev <= 0 ? parsedEdition.totalChapters - 1 : prev - 1
                          )
                        }
                        aria-label="Previous chapter"
                        title="Previous chapter"
                        className="p-2 min-w-[40px] min-h-[40px] inline-flex items-center justify-center bg-white dark:bg-[#16110E] border border-[#DFCFAF] dark:border-[#3A2E24] rounded-md text-stone-700 dark:text-stone-300 hover:border-[#003B71] hover:text-[#003B71] dark:hover:border-[#7EB3E6] transition-colors"
                      >
                        <ChevronLeft className="w-4 h-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          setSelectedChapterIdx((prev) =>
                            prev < 0 || prev >= parsedEdition.totalChapters - 1 ? 0 : prev + 1
                          )
                        }
                        aria-label="Next chapter"
                        title="Next chapter"
                        className="p-2 min-w-[40px] min-h-[40px] inline-flex items-center justify-center bg-white dark:bg-[#16110E] border border-[#DFCFAF] dark:border-[#3A2E24] rounded-md text-stone-700 dark:text-stone-300 hover:border-[#003B71] hover:text-[#003B71] dark:hover:border-[#7EB3E6] transition-colors"
                      >
                        <ChevronRight className="w-4 h-4" />
                      </button>
                    </div>
                  )}
                </div>

                {/* Verse Number / Term Filter */}
                <div className="relative md:w-72 shrink-0">
                  <Search
                    className="w-3.5 h-3.5 text-stone-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
                    aria-hidden="true"
                  />
                  <input
                    type="search"
                    value={passageSearch}
                    onChange={(e) => setPassageSearch(e.target.value)}
                    placeholder="Jump to śloka # or search term…"
                    aria-label="Filter passages by verse number or keyword"
                    className="w-full min-h-[40px] pl-8 pr-8 py-1.5 text-xs sm:text-sm bg-white dark:bg-[#16110E] border border-[#DFCFAF] dark:border-[#3A2E24] rounded-md text-[#241914] dark:text-stone-100 placeholder:text-stone-400 focus:outline-none focus:border-[#003B71] dark:focus:border-[#7EB3E6]"
                  />
                  {passageSearch && (
                    <button
                      type="button"
                      onClick={() => setPassageSearch('')}
                      aria-label="Clear passage search"
                      className="absolute right-2 top-1/2 -translate-y-1/2 p-1 text-stone-400 hover:text-stone-700 dark:hover:text-stone-200"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
              </div>
            )}

            {/* Active Chapter Banner */}
            {editionScope === 'full' && activeChapter && (
              <div className="pt-2 border-t border-[#E5D7BC] dark:border-[#3A2E24] flex flex-wrap items-baseline justify-between gap-2">
                <div>
                  <span className="text-xs font-mono text-[#003B71] dark:text-[#7EB3E6]">
                    Chapter {String(activeChapter.index + 1).padStart(2, '0')} · {activeChapter.verseRange}
                  </span>
                  <div className="flex flex-wrap items-baseline gap-2.5 mt-0.5">
                    {activeChapter.titleSanskrit && (
                      <span
                        lang="sa"
                        className="font-devanagari text-base font-medium text-[#6B0F0F] dark:text-[#F4E3C1]"
                      >
                        {activeChapter.titleSanskrit}
                      </span>
                    )}
                    <span className="font-serif text-sm font-semibold text-[#241914] dark:text-stone-100">
                      {activeChapter.titleEnglish}
                    </span>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setSelectedChapterIdx(-1)}
                  className="text-xs font-medium text-[#003B71] dark:text-[#7EB3E6] hover:underline"
                >
                  View all {parsedEdition?.totalChapters} chapters
                </button>
              </div>
            )}
          </div>
        )}

        {/* Loading or Error Notice */}
        {editionScope === 'full' && editionLoading && (
          <div className="py-12 flex items-center justify-center gap-3 text-sm text-stone-600 dark:text-stone-400">
            <Loader2 className="w-4 h-4 animate-spin text-[#003B71] dark:text-[#7EB3E6]" aria-hidden="true" />
            <span>Structuring complete critical edition into Parallel Critical Apparatus…</span>
          </div>
        )}

        {editionError && (
          <div className="my-4 p-4 bg-[#F3EBD8] dark:bg-[#1E1713] border border-[#E5D7BC] dark:border-[#3A2E24] text-xs text-stone-700 dark:text-stone-300">
            Note: {editionError} Showing curated primary passages below.
          </div>
        )}

        {/* Parallel Critical Apparatus Passages List (Exact Caraka / Suśruta Format) */}
        {!editionLoading && (
          <div className="divide-y divide-[#E5D7BC] dark:divide-[#3A2E24]">
            {visiblePassages.length === 0 ? (
              <div className="py-12 text-center space-y-3">
                <p className="text-sm font-serif text-stone-700 dark:text-stone-300">
                  No passages matched &ldquo;{passageSearch}&rdquo; in this chapter.
                </p>
                <div className="flex items-center justify-center gap-3">
                  {selectedChapterIdx >= 0 && (
                    <button
                      type="button"
                      onClick={() => setSelectedChapterIdx(-1)}
                      className="px-3.5 py-2 text-xs font-medium bg-[#003B71] text-white rounded hover:bg-[#002A52]"
                    >
                      Search across all chapters
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => setPassageSearch('')}
                    className="px-3.5 py-2 text-xs font-medium border border-[#DFCFAF] dark:border-[#3A2E24] rounded text-stone-700 dark:text-stone-300 hover:border-[#003B71]"
                  >
                    Clear filter
                  </button>
                </div>
              </div>
            ) : (
              visiblePassages.map((folio, idx) => (
                <div
                  key={folio.id}
                  className="py-8 grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-10"
                >
                  <div className="lg:col-span-4 space-y-1.5">
                    <div className="text-xs font-mono text-[#003B71] dark:text-[#7EB3E6]">
                      {String(pageStartIdx + idx + 1).padStart(2, '0')} · {folio.folioRef}
                    </div>
                    <h3 className="text-lg font-serif font-semibold text-[#6B0F0F] dark:text-[#F4E3C1]">
                      {folio.sectionTitle}
                    </h3>
                    {showCommentary && (
                      <div className="pt-2 space-y-3">
                        <p className="text-sm leading-relaxed text-stone-600 dark:text-stone-400 whitespace-pre-line">
                          {folio.technicalNote}
                        </p>
                        {folio.manuscriptVariants && (
                          <details className="group border border-[#E5D7BC] dark:border-[#3A2E24] bg-[#F3EBD8]/50 dark:bg-[#1E1713] rounded px-3 py-2">
                            <summary className="cursor-pointer text-[11px] font-medium uppercase tracking-wider text-[#003B71] dark:text-[#7EB3E6] select-none">
                              Manuscript Collation (MSS A–D)
                            </summary>
                            <p
                              lang="sa"
                              className="mt-2 pt-2 border-t border-[#E5D7BC] dark:border-[#3A2E24] font-devanagari text-xs leading-relaxed text-stone-700 dark:text-stone-300 whitespace-pre-line"
                            >
                              {folio.manuscriptVariants}
                            </p>
                          </details>
                        )}
                      </div>
                    )}
                  </div>

                  <div className="lg:col-span-8 space-y-5">
                    {showDevanagari && folio.devanagari && (
                      <div>
                        <div className="text-[11px] uppercase tracking-wider text-[#1D4A2E] dark:text-[#E5A94B] mb-1.5">
                          Sanskrit (Devanāgarī · sa-Deva)
                        </div>
                        <p
                          lang="sa"
                          className="font-devanagari text-lg sm:text-xl leading-loose text-[#241914] dark:text-stone-100 whitespace-pre-line"
                        >
                          {folio.devanagari}
                        </p>
                      </div>
                    )}

                    {showIast && folio.iast && (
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

                    {showTranslation && folio.translation && (
                      <div>
                        <div className="text-[11px] uppercase tracking-wider text-stone-500 dark:text-stone-400 mb-1.5">
                          {folio.devanagari ? 'English Translation' : 'Critical Text (English)'}
                        </div>
                        <p className="text-[15px] leading-relaxed text-stone-700 dark:text-stone-300 max-w-prose whitespace-pre-line">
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
              ))
            )}
          </div>
        )}

        {/* Pagination Bar for Full Critical Editions */}
        {!editionLoading && totalPages > 1 && (
          <div className="pt-6 border-t border-[#E5D7BC] dark:border-[#3A2E24] flex flex-wrap items-center justify-between gap-4">
            <div className="text-xs font-mono tabular-nums text-stone-600 dark:text-stone-400">
              Page {safePage} of {totalPages} · Passages {pageStartIdx + 1}–
              {Math.min(pageStartIdx + PASSAGES_PER_PAGE, displayedPassages.length)} of{' '}
              {displayedPassages.length.toLocaleString()}
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                disabled={safePage <= 1}
                onClick={() => {
                  setCurrentPage((p) => Math.max(1, p - 1));
                  scrollToApparatusTop();
                }}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 min-h-[40px] text-xs font-medium border border-[#DFCFAF] dark:border-[#3A2E24] bg-white dark:bg-[#1E1713] rounded text-[#241914] dark:text-stone-200 hover:border-[#003B71] hover:text-[#003B71] dark:hover:border-[#7EB3E6] disabled:opacity-40 transition-colors"
              >
                <ChevronLeft className="w-3.5 h-3.5" />
                <span>Previous</span>
              </button>
              <button
                type="button"
                disabled={safePage >= totalPages}
                onClick={() => {
                  setCurrentPage((p) => Math.min(totalPages, p + 1));
                  scrollToApparatusTop();
                }}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 min-h-[40px] text-xs font-medium bg-[#003B71] text-white rounded hover:bg-[#002A52] disabled:opacity-40 transition-colors"
              >
                <span>Next</span>
                <ChevronRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        )}
      </section>

      {/* Citation & Repository Metadata Export Workbench (Scholarly Version; compact toggle in Simple Version) */}
      {isScholarly ? (
        <section
          id="metadata-workbench"
          className="mt-14 pt-10 border-t border-[#E5D7BC] dark:border-[#3A2E24] space-y-8"
          aria-labelledby="workbench-heading"
        >
          <div>
            <p className="text-xs uppercase tracking-widest text-[#1D4A2E] dark:text-[#E5A94B]">
              Bibliographic &amp; Repository Interoperability
            </p>
            <h2
              id="workbench-heading"
              className="mt-1 text-2xl sm:text-3xl font-serif font-semibold text-[#6B0F0F] dark:text-[#F4E3C1]"
            >
              Cite, Harvest &amp; Export Metadata
            </h2>
            <p className="mt-2 text-sm text-stone-600 dark:text-stone-400 max-w-2xl">
              This record embeds OpenURL COinS, Highwire Press citation tags, Dublin Core meta elements, and Schema.org JSON-LD directly in the page for automatic capture by Zotero, Mendeley, and institutional harvesters.
            </p>
          </div>

          {/* Formatted Academic Citations */}
          <div className="p-5 sm:p-6 bg-white dark:bg-[#1E1713] border border-[#E5D7BC] dark:border-[#3A2E24] space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="inline-flex items-center p-1 bg-[#F3EBD8] dark:bg-[#16110E] rounded-md" role="tablist">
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
                        ? 'bg-white dark:bg-[#1E1713] text-[#003B71] dark:text-[#7EB3E6] shadow-sm'
                        : 'text-stone-600 dark:text-stone-400 hover:text-[#241914] dark:hover:text-stone-200'
                    }`}
                  >
                    {st.label}
                  </button>
                ))}
              </div>

              <button
                type="button"
                onClick={() => handleCopy(formattedCitation, 'citation', `${citationStyle.toUpperCase()} citation`)}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 min-h-[40px] text-xs font-medium border border-[#DFCFAF] dark:border-[#3A2E24] rounded hover:border-[#003B71] hover:text-[#003B71] dark:hover:border-[#7EB3E6] text-[#241914] dark:text-stone-200 transition-colors whitespace-nowrap shrink-0"
              >
                {copiedKey === 'citation' ? (
                  <Check className="w-3.5 h-3.5 text-[#003B71] dark:text-[#7EB3E6]" aria-hidden="true" />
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
          <div className="bg-white dark:bg-[#1E1713] border border-[#E5D7BC] dark:border-[#3A2E24] overflow-hidden">
            <div className="px-4 sm:px-6 pt-4 border-b border-[#E5D7BC] dark:border-[#3A2E24]">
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
                        ? 'border-[#003B71] text-[#003B71] dark:border-[#7EB3E6] dark:text-[#7EB3E6]'
                        : 'border-transparent text-stone-600 dark:text-stone-400 hover:text-[#241914] dark:hover:text-stone-200'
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
                  <span className="font-medium text-[#241914] dark:text-stone-100">
                    {activeFormatMeta?.label}
                  </span>
                  <span aria-hidden="true"> · </span>
                  <span>Compatible with {activeFormatMeta?.toolHint}</span>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => handleCopy(schemaOutput.endpoint, 'endpoint', 'API endpoint URL')}
                    className="inline-flex items-center gap-1.5 px-3 py-2 min-h-[40px] text-xs font-medium border border-[#DFCFAF] dark:border-[#3A2E24] rounded hover:border-[#003B71] dark:hover:border-[#7EB3E6] text-stone-700 dark:text-stone-300 transition-colors whitespace-nowrap shrink-0"
                  >
                    {copiedKey === 'endpoint' ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                    <span>{copiedKey === 'endpoint' ? 'Endpoint Copied' : 'Copy Endpoint URL'}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => handleCopy(schemaOutput.content, 'payload', `${activeFormatMeta?.label} metadata`)}
                    className="inline-flex items-center gap-1.5 px-3 py-2 min-h-[40px] text-xs font-medium border border-[#DFCFAF] dark:border-[#3A2E24] rounded hover:border-[#003B71] dark:hover:border-[#7EB3E6] text-stone-700 dark:text-stone-300 transition-colors whitespace-nowrap shrink-0"
                  >
                    {copiedKey === 'payload' ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                    <span>{copiedKey === 'payload' ? 'Copied' : 'Copy Code'}</span>
                  </button>
                  <button
                    type="button"
                    onClick={handleDownload}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 min-h-[40px] text-xs font-medium bg-[#003B71] text-white rounded hover:bg-[#002A52] transition-colors whitespace-nowrap shrink-0"
                  >
                    <Download className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Download .{schemaOutput.extension}</span>
                  </button>
                </div>
              </div>

              <div className="text-xs font-mono text-stone-500 dark:text-stone-400 bg-[#FBF6EC] dark:bg-[#16110E] px-3 py-2 border border-[#E5D7BC] dark:border-[#3A2E24] overflow-x-auto whitespace-nowrap">
                GET {schemaOutput.endpoint}
              </div>

              <pre className="p-4 bg-stone-950 text-stone-100 text-xs font-mono leading-relaxed overflow-x-auto max-h-[380px] rounded-sm">
                <code>{schemaOutput.content}</code>
              </pre>
            </div>
          </div>
        </section>
      ) : (
        <section className="mt-12 pt-8 border-t border-[#E5D7BC] dark:border-[#3A2E24] flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div>
            <p className="text-sm font-serif font-medium text-[#241914] dark:text-stone-100">
              Need academic citations, DOI/ARK links, or BibTeX / TEI P5 / IIIF exports?
            </p>
            <p className="text-xs text-stone-500 dark:text-stone-400 mt-0.5">
              Switch to Scholarly Version to inspect persistent identifiers and machine-readable metadata.
            </p>
          </div>
          <button
            type="button"
            onClick={() => onChangeViewMode('scholarly')}
            className="px-4 py-2 min-h-[40px] text-xs font-medium border border-[#DFCFAF] dark:border-[#3A2E24] rounded text-[#241914] dark:text-stone-200 hover:border-[#003B71] hover:text-[#003B71] dark:hover:border-[#7EB3E6] dark:hover:text-[#7EB3E6] transition-colors whitespace-nowrap shrink-0"
          >
            Open Scholarly Version
          </button>
        </section>
      )}
    </article>
  );
};
