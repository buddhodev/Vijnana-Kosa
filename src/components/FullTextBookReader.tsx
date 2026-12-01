import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  BookOpen,
  Check,
  ChevronLeft,
  ChevronRight,
  Copy,
  Download,
  ListTree,
  Search,
  X,
} from 'lucide-react';
import { FullTextBookSource } from '../data/iksCatalog';
import { normalizeForSearch } from '../lib/metadataEngine';

interface FullTextBookReaderProps {
  recordId: string;
  recordTitle: string;
  source: FullTextBookSource;
  initialSearchQuery?: string;
  onAnnounce: (msg: string) => void;
}

const LINES_PER_PAGE = 90;

interface IndexedLine {
  lineNumber: number;
  text: string;
  normalized: string;
}

function escapeRegExp(str: string): string {
  return str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function renderHighlightedLine(text: string, query: string): React.ReactNode {
  const trimmed = query.trim();
  if (!trimmed) return text;

  try {
    const regex = new RegExp(`(${escapeRegExp(trimmed)})`, 'gi');
    const parts = text.split(regex);
    if (parts.length <= 1) return text;
    return parts.map((part, idx) =>
      idx % 2 === 1 ? (
        <mark
          key={idx}
          className="bg-amber-200/80 dark:bg-amber-700/60 text-stone-950 dark:text-stone-50 px-0.5 rounded-xs"
        >
          {part}
        </mark>
      ) : (
        <React.Fragment key={idx}>{part}</React.Fragment>
      )
    );
  } catch {
    return text;
  }
}

export const FullTextBookReader: React.FC<FullTextBookReaderProps> = ({
  recordId,
  recordTitle,
  source,
  initialSearchQuery = '',
  onAnnounce,
}) => {
  const [lines, setLines] = useState<IndexedLine[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [currentPage, setCurrentPage] = useState(1);
  const [searchQuery, setSearchQuery] = useState(initialSearchQuery);
  const [activeMatchIdx, setActiveMatchIdx] = useState(0);
  const [readerScale, setReaderScale] = useState<'normal' | 'large' | 'xlarge'>('normal');
  const [mobileTocOpen, setMobileTocOpen] = useState(false);
  const [copiedPage, setCopiedPage] = useState(false);

  const readerTopRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (initialSearchQuery) {
      setSearchQuery(initialSearchQuery);
    }
  }, [initialSearchQuery]);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setError(null);
    setCurrentPage(1);
    setSearchQuery(initialSearchQuery);
    setActiveMatchIdx(0);

    fetch(source.url)
      .then((res) => {
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        return res.text();
      })
      .then((raw) => {
        if (cancelled) return;
        const normalizedNewlines = raw.replace(/\r\n/g, '\n').replace(/\r/g, '\n');
        const rawLines = normalizedNewlines.split('\n');

        // Preserve meaningful paragraph breaks while collapsing long runs of empty lines
        const compacted: IndexedLine[] = [];
        let blankRun = 0;
        for (let i = 0; i < rawLines.length; i++) {
          const cleaned = rawLines[i].replace(/\u00a0/g, ' ').replace(/\t/g, '  ').trimEnd();
          const isBlank = cleaned.trim().length === 0;
          if (isBlank) {
            blankRun += 1;
            if (blankRun > 1) continue;
          } else {
            blankRun = 0;
          }
          compacted.push({
            lineNumber: i + 1,
            text: cleaned,
            normalized: normalizeForSearch(cleaned),
          });
        }
        setLines(compacted);
        setLoading(false);
      })
      .catch(() => {
        if (!cancelled) {
          setError('Unable to load the digitized full-text edition at this moment.');
          setLoading(false);
        }
      });

    return () => {
      cancelled = true;
    };
  }, [source.url]);

  const totalPages = Math.max(1, Math.ceil(lines.length / LINES_PER_PAGE));

  // Map each section marker to its exact page index inside compacted lines
  const resolvedSections = useMemo(() => {
    if (lines.length === 0) {
      return source.sections.map((s) => ({ ...s, page: 1 }));
    }
    return source.sections.map((section) => {
      const targetNorm = normalizeForSearch(section.marker);
      let foundIdx = -1;

      if (section.lineHint) {
        // Search near the lineHint first to avoid hitting Table-of-Contents entries
        const startSearch = Math.max(
          0,
          lines.findIndex((l) => l.lineNumber >= Math.max(1, section.lineHint! - 25))
        );
        for (let i = startSearch; i < lines.length; i++) {
          if (
            lines[i].text.includes(section.marker) ||
            (targetNorm.length > 0 && lines[i].normalized.includes(targetNorm))
          ) {
            foundIdx = i;
            break;
          }
        }
        if (foundIdx === -1) {
          foundIdx = lines.findIndex((l) => l.lineNumber >= section.lineHint!);
        }
      } else {
        foundIdx = lines.findIndex(
          (l) =>
            l.text.includes(section.marker) ||
            (targetNorm.length > 0 && l.normalized.includes(targetNorm))
        );
      }

      const page = foundIdx >= 0 ? Math.floor(foundIdx / LINES_PER_PAGE) + 1 : 1;
      return { ...section, page };
    });
  }, [lines, source.sections]);

  // Search matching line indices across the entire book
  const searchMatches = useMemo(() => {
    const qNorm = normalizeForSearch(searchQuery);
    const qRaw = searchQuery.trim();
    if (!qNorm && !qRaw) return [] as { compactedIndex: number; page: number; lineNumber: number }[];
    const hits: { compactedIndex: number; page: number; lineNumber: number }[] = [];
    for (let i = 0; i < lines.length; i++) {
      const match =
        (qNorm.length > 0 && lines[i].normalized.includes(qNorm)) ||
        (qRaw.length > 0 && lines[i].text.includes(qRaw));
      if (match) {
        hits.push({
          compactedIndex: i,
          page: Math.floor(i / LINES_PER_PAGE) + 1,
          lineNumber: lines[i].lineNumber,
        });
      }
    }
    return hits;
  }, [lines, searchQuery]);

  // Jump automatically to first match when search query changes
  useEffect(() => {
    setActiveMatchIdx(0);
    if (searchMatches.length > 0) {
      setCurrentPage(searchMatches[0].page);
    }
  }, [searchMatches]);

  const pageLines = useMemo(() => {
    const start = (currentPage - 1) * LINES_PER_PAGE;
    return lines.slice(start, start + LINES_PER_PAGE);
  }, [lines, currentPage]);

  const firstOriginalLine = pageLines[0]?.lineNumber ?? 1;
  const lastOriginalLine = pageLines[pageLines.length - 1]?.lineNumber ?? 1;

  const goToPage = (page: number, shouldScroll = false) => {
    const bounded = Math.min(totalPages, Math.max(1, page));
    setCurrentPage(bounded);
    if (shouldScroll && readerTopRef.current) {
      readerTopRef.current.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const jumpMatch = (direction: 1 | -1) => {
    if (searchMatches.length === 0) return;
    const nextIdx = (activeMatchIdx + direction + searchMatches.length) % searchMatches.length;
    setActiveMatchIdx(nextIdx);
    goToPage(searchMatches[nextIdx].page, false);
  };

  const handleCopyCurrentPage = async () => {
    const text = pageLines.map((l) => l.text).join('\n');
    try {
      await navigator.clipboard.writeText(text);
      setCopiedPage(true);
      onAnnounce(`Copied page ${currentPage} of ${recordTitle}.`);
      window.setTimeout(() => setCopiedPage(false), 2000);
    } catch {
      onAnnounce('Unable to copy page text.');
    }
  };

  const textSizeClass =
    readerScale === 'xlarge'
      ? 'text-lg sm:text-xl leading-[2.0]'
      : readerScale === 'large'
        ? 'text-base sm:text-lg leading-[1.95]'
        : 'text-[15px] sm:text-base leading-[1.9]';

  return (
    <section
      id="full-text-reader"
      ref={readerTopRef}
      className="mt-14 pt-10 border-t border-stone-200 dark:border-stone-800 space-y-6"
      aria-labelledby="fulltext-reader-heading"
    >
      {/* Section Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-5 border-b border-stone-200 dark:border-stone-800">
        <div className="space-y-1.5">
          <p className="text-xs uppercase tracking-widest text-stone-500 dark:text-stone-400">
            Digitized Full-Text Edition · {source.languageLabel} · {source.sizeLabel}
          </p>
          <h2
            id="fulltext-reader-heading"
            className="text-2xl sm:text-3xl font-serif font-semibold text-stone-900 dark:text-stone-50"
          >
            Complete Digital Book Reader
          </h2>
          <p className="text-sm text-stone-600 dark:text-stone-400">
            {source.editionTitle} — {source.publicationInfo}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={handleCopyCurrentPage}
            disabled={loading || pageLines.length === 0}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 min-h-[40px] text-xs font-medium border border-stone-300 dark:border-stone-700 rounded text-stone-800 dark:text-stone-200 hover:border-[#1E3A8A] disabled:opacity-40 transition-colors whitespace-nowrap"
          >
            {copiedPage ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
            <span>{copiedPage ? 'Page Copied' : 'Copy Current Page'}</span>
          </button>

          <a
            href={source.url}
            download={`${recordId}-full-text.txt`}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 min-h-[40px] text-xs font-medium bg-[#1E3A8A] text-white rounded hover:bg-[#172E6E] transition-colors whitespace-nowrap"
          >
            <Download className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Download Complete Text (.txt)</span>
          </a>
        </div>
      </div>

      {/* Reader Search & Typography Toolbar */}
      <div className="p-4 bg-[#F4F0E8] dark:bg-stone-900 border border-stone-200 dark:border-stone-800 flex flex-col lg:flex-row lg:items-center justify-between gap-3">
        <div className="flex flex-1 flex-wrap sm:flex-nowrap items-center gap-2">
          <div className="relative flex-1 min-w-[220px]">
            <label htmlFor="book-fulltext-search" className="sr-only">
              Search inside full book text
            </label>
            <Search
              className="w-4 h-4 text-stone-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
              aria-hidden="true"
            />
            <input
              id="book-fulltext-search"
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={
                source.isDevanagariPrimary
                  ? 'Search Devanāgarī verses, terms, or chapter headings…'
                  : 'Search full text (e.g., zinc, Rasarnava, Kautilya, Charaka, Seal)…'
              }
              className="w-full min-h-[40px] pl-9 pr-8 py-1.5 text-sm bg-white dark:bg-stone-950 border border-stone-300 dark:border-stone-700 rounded text-stone-900 dark:text-stone-100 placeholder:text-stone-400"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                aria-label="Clear book search"
                className="absolute right-2 top-1/2 -translate-y-1/2 p-1 text-stone-400 hover:text-stone-800 dark:hover:text-stone-200"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          {searchQuery.trim().length > 0 && (
            <div className="flex items-center gap-1.5 text-xs text-stone-700 dark:text-stone-300 tabular-nums whitespace-nowrap">
              <span>
                {searchMatches.length === 0
                  ? '0 matches'
                  : `${activeMatchIdx + 1} / ${searchMatches.length} lines`}
              </span>
              {searchMatches.length > 1 && (
                <>
                  <button
                    type="button"
                    onClick={() => jumpMatch(-1)}
                    aria-label="Previous search match"
                    className="p-1.5 min-w-[34px] min-h-[34px] inline-flex items-center justify-center border border-stone-300 dark:border-stone-700 bg-white dark:bg-stone-950 rounded hover:border-[#1E3A8A]"
                  >
                    <ChevronLeft className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => jumpMatch(1)}
                    aria-label="Next search match"
                    className="p-1.5 min-w-[34px] min-h-[34px] inline-flex items-center justify-center border border-stone-300 dark:border-stone-700 bg-white dark:bg-stone-950 rounded hover:border-[#1E3A8A]"
                  >
                    <ChevronRight className="w-3.5 h-3.5" />
                  </button>
                </>
              )}
            </div>
          )}
        </div>

        <div className="flex flex-wrap items-center justify-between lg:justify-end gap-3">
          {/* Mobile Contents Drawer Button */}
          <button
            type="button"
            onClick={() => setMobileTocOpen((v) => !v)}
            aria-expanded={mobileTocOpen}
            className="lg:hidden inline-flex items-center gap-1.5 px-3 py-1.5 min-h-[38px] text-xs font-medium bg-white dark:bg-stone-950 border border-stone-300 dark:border-stone-700 rounded text-stone-800 dark:text-stone-200"
          >
            <ListTree className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Contents ({resolvedSections.length})</span>
          </button>

          {/* Reader Font Size Control */}
          <div
            className="inline-flex items-center p-0.5 bg-white dark:bg-stone-950 border border-stone-300 dark:border-stone-700 rounded"
            role="group"
            aria-label="Book text size"
          >
            {(
              [
                { id: 'normal', label: 'A' },
                { id: 'large', label: 'A+' },
                { id: 'xlarge', label: 'A++' },
              ] as const
            ).map((opt) => (
              <button
                key={opt.id}
                type="button"
                aria-pressed={readerScale === opt.id}
                onClick={() => setReaderScale(opt.id)}
                className={`px-2.5 py-1 min-h-[34px] text-xs font-medium rounded-xs transition-colors ${
                  readerScale === opt.id
                    ? 'bg-[#1E3A8A] text-white'
                    : 'text-stone-600 dark:text-stone-400 hover:text-stone-950 dark:hover:text-stone-100'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Main Split Reader Layout: Table of Contents + Paginated Manuscript Viewport */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Table of Contents Rail */}
        <aside
          aria-label="Book table of contents"
          className={`lg:col-span-4 border border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-900 ${
            mobileTocOpen ? 'block' : 'hidden lg:block'
          }`}
        >
          <div className="px-4 py-3 border-b border-stone-200 dark:border-stone-800 bg-[#F4F0E8]/70 dark:bg-stone-950 flex items-center justify-between">
            <span className="inline-flex items-center gap-1.5 text-xs font-medium uppercase tracking-wider text-stone-600 dark:text-stone-400">
              <BookOpen className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Chapters &amp; Sections</span>
            </span>
            <span className="text-[11px] font-mono text-stone-500 dark:text-stone-400 tabular-nums">
              {source.lineCount.toLocaleString()} lines
            </span>
          </div>
          <nav className="max-h-[540px] overflow-y-auto divide-y divide-stone-100 dark:divide-stone-800/80">
            {resolvedSections.map((section, idx) => {
              const isCurrent =
                currentPage >= section.page &&
                (idx === resolvedSections.length - 1 || currentPage < resolvedSections[idx + 1].page);
              return (
                <button
                  key={`${section.label}-${idx}`}
                  type="button"
                  onClick={() => {
                    goToPage(section.page, false);
                    setMobileTocOpen(false);
                    onAnnounce(`Jumped to ${section.label}, page ${section.page}.`);
                  }}
                  className={`w-full text-left px-4 py-2.5 min-h-[40px] flex items-baseline justify-between gap-3 text-xs transition-colors ${
                    isCurrent
                      ? 'bg-[#1E3A8A]/8 dark:bg-blue-950/50 text-[#1E3A8A] dark:text-blue-300 font-semibold'
                      : 'text-stone-700 dark:text-stone-300 hover:bg-stone-50 dark:hover:bg-stone-800/60'
                  }`}
                >
                  <span
                    lang={source.isDevanagariPrimary ? 'sa' : undefined}
                    className={source.isDevanagariPrimary ? 'font-devanagari text-sm' : 'leading-snug'}
                  >
                    {section.label}
                  </span>
                  <span className="font-mono text-[11px] text-stone-400 shrink-0 tabular-nums">
                    p. {section.page}
                  </span>
                </button>
              );
            })}
          </nav>
        </aside>

        {/* Paginated Book Text Surface */}
        <div className="lg:col-span-8 border border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-900 flex flex-col">
          {/* Top Pagination Strip */}
          <div className="px-4 sm:px-6 py-3 border-b border-stone-200 dark:border-stone-800 bg-[#FBF9F5] dark:bg-stone-950 flex flex-wrap items-center justify-between gap-3">
            <div className="text-xs font-mono text-stone-500 dark:text-stone-400 tabular-nums">
              {loading
                ? 'Loading archival text…'
                : `Page ${currentPage} of ${totalPages} · Source lines ${firstOriginalLine.toLocaleString()}–${lastOriginalLine.toLocaleString()}`}
            </div>

            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => goToPage(currentPage - 1)}
                disabled={loading || currentPage <= 1}
                aria-label="Previous page"
                className="px-2.5 py-1.5 min-h-[36px] inline-flex items-center gap-1 text-xs font-medium border border-stone-300 dark:border-stone-700 rounded text-stone-700 dark:text-stone-300 hover:border-[#1E3A8A] disabled:opacity-40"
              >
                <ChevronLeft className="w-3.5 h-3.5" />
                <span>Prev</span>
              </button>

              <label className="sr-only" htmlFor="reader-page-select">
                Jump to page
              </label>
              <select
                id="reader-page-select"
                value={currentPage}
                disabled={loading}
                onChange={(e) => goToPage(Number(e.target.value))}
                className="min-h-[36px] px-2 py-1 text-xs font-mono bg-white dark:bg-stone-900 border border-stone-300 dark:border-stone-700 rounded text-stone-800 dark:text-stone-200 tabular-nums"
              >
                {Array.from({ length: totalPages }, (_, idx) => idx + 1).map((p) => (
                  <option key={p} value={p}>
                    Page {p} / {totalPages}
                  </option>
                ))}
              </select>

              <button
                type="button"
                onClick={() => goToPage(currentPage + 1)}
                disabled={loading || currentPage >= totalPages}
                aria-label="Next page"
                className="px-2.5 py-1.5 min-h-[36px] inline-flex items-center gap-1 text-xs font-medium border border-stone-300 dark:border-stone-700 rounded text-stone-700 dark:text-stone-300 hover:border-[#1E3A8A] disabled:opacity-40"
              >
                <span>Next</span>
                <ChevronRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          {/* Reading Surface */}
          <div className="px-5 sm:px-8 py-6 sm:py-8 min-h-[420px] max-h-[680px] overflow-y-auto">
            {loading ? (
              <div className="py-16 text-center text-sm text-stone-500 dark:text-stone-400">
                Loading complete digitized text ({source.sizeLabel})…
              </div>
            ) : error ? (
              <div className="py-16 text-center text-sm text-stone-600 dark:text-stone-400 space-y-2">
                <p>{error}</p>
                <a
                  href={source.url}
                  download={`${recordId}-full-text.txt`}
                  className="inline-flex items-center gap-1.5 text-xs font-medium text-[#1E3A8A] dark:text-blue-400 underline"
                >
                  Download source file directly
                </a>
              </div>
            ) : (
              <div
                lang={source.isDevanagariPrimary ? 'sa' : 'en'}
                className={`${
                  source.isDevanagariPrimary ? 'font-devanagari' : 'font-serif'
                } ${textSizeClass} text-stone-800 dark:text-stone-200 max-w-[72ch] mx-auto space-y-2`}
              >
                {pageLines.map((line) => {
                  const trimmed = line.text.trim();
                  if (!trimmed) {
                    return <div key={line.lineNumber} className="h-2.5" aria-hidden="true" />;
                  }
                  const isSectionDivider =
                    /^[-—♦_=*]{3,}$/.test(trimmed) ||
                    trimmed.startsWith('———') ||
                    trimmed.startsWith('_____');
                  if (isSectionDivider) {
                    return (
                      <hr
                        key={line.lineNumber}
                        className="my-4 border-stone-200 dark:border-stone-800"
                      />
                    );
                  }
                  const isHeadingLike =
                    (!source.isDevanagariPrimary &&
                      trimmed.length > 3 &&
                      trimmed.length < 78 &&
                      trimmed === trimmed.toUpperCase() &&
                      /[A-Z]/.test(trimmed)) ||
                    (source.isDevanagariPrimary && trimmed.startsWith('इति '));

                  return (
                    <p
                      key={line.lineNumber}
                      className={
                        isHeadingLike
                          ? 'pt-3 pb-1 font-semibold tracking-wide text-stone-950 dark:text-stone-50'
                          : 'whitespace-pre-wrap break-words'
                      }
                    >
                      {renderHighlightedLine(trimmed, searchQuery)}
                    </p>
                  );
                })}
              </div>
            )}
          </div>

          {/* Bottom Pagination Controls */}
          <div className="px-4 sm:px-6 py-3 border-t border-stone-200 dark:border-stone-800 bg-[#FBF9F5] dark:bg-stone-950 flex items-center justify-between gap-3">
            <button
              type="button"
              onClick={() => goToPage(currentPage - 1, true)}
              disabled={loading || currentPage <= 1}
              className="px-3.5 py-2 min-h-[40px] inline-flex items-center gap-1.5 text-xs font-medium border border-stone-300 dark:border-stone-700 rounded text-stone-700 dark:text-stone-300 hover:border-[#1E3A8A] disabled:opacity-40"
            >
              <ChevronLeft className="w-3.5 h-3.5" />
              <span>Previous Page</span>
            </button>

            <span className="text-xs font-mono text-stone-500 dark:text-stone-400 tabular-nums">
              {currentPage} / {totalPages}
            </span>

            <button
              type="button"
              onClick={() => goToPage(currentPage + 1, true)}
              disabled={loading || currentPage >= totalPages}
              className="px-3.5 py-2 min-h-[40px] inline-flex items-center gap-1.5 text-xs font-medium border border-stone-300 dark:border-stone-700 rounded text-stone-700 dark:text-stone-300 hover:border-[#1E3A8A] disabled:opacity-40"
            >
              <span>Next Page</span>
              <ChevronRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </div>
    </section>
  );
};
