import React, { useEffect, useRef, useState } from 'react';
import { ArrowRight, BookOpen, Globe, Search, Sparkles, X } from 'lucide-react';
import { IKS_CATALOG } from '../data/iksCatalog';
import {
  isFullTextIndexReady,
  preloadAllFullTexts,
  runUniversalSearchSync,
  SearchHit,
  subscribeFullTextIndexUpdates,
  UniversalSearchResult,
} from '../lib/universalSearch';

function escapeRegExp(str: string): string {
  return str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function HighlightedSnippet({ text, term }: { text: string; term: string }) {
  const clean = term.trim();
  if (!clean || clean.length < 2) return <>{text}</>;
  try {
    const regex = new RegExp(`(${escapeRegExp(clean)})`, 'gi');
    const parts = text.split(regex);
    if (parts.length <= 1) return <>{text}</>;
    return (
      <>
        {parts.map((part, i) =>
          i % 2 === 1 ? (
            <mark
              key={i}
              className="bg-amber-200/80 dark:bg-amber-700/60 text-stone-950 dark:text-stone-50 px-0.5 rounded-xs"
            >
              {part}
            </mark>
          ) : (
            <React.Fragment key={i}>{part}</React.Fragment>
          )
        )}
      </>
    );
  } catch {
    return <>{text}</>;
  }
}

interface UniversalSearchResultsProps {
  result: UniversalSearchResult | null;
  searching: boolean;
  onOpenHit: (hit: SearchHit) => void;
  onClear?: () => void;
}

export const UniversalSearchResults: React.FC<UniversalSearchResultsProps> = ({
  result,
  searching,
  onOpenHit,
  onClear,
}) => {
  if (searching && !result) {
    return (
      <div className="p-6 text-center text-sm text-stone-500 dark:text-stone-400 border border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-900">
        Searching across all {IKS_CATALOG.length} treatises and digitized full-text books…
      </div>
    );
  }

  if (!result || !result.query) return null;

  const totalCount = result.exactMatches.length + result.contextMatches.length;

  return (
    <div className="border border-[#E2E5E9] dark:border-[#2E333C] bg-white dark:bg-[#1B1E23] divide-y divide-[#E2E5E9] dark:divide-[#2E333C] text-left">
      {/* Summary Header */}
      <div className="px-5 py-3.5 bg-[#F1F3F5]/75 dark:bg-[#121417] flex flex-wrap items-center justify-between gap-3">
        <div className="space-y-0.5">
          <div className="text-xs font-medium text-[#181A1F] dark:text-stone-200 tabular-nums">
            {totalCount === 0
              ? result.fullTextsLoaded
                ? `No passages matched “${result.query}”`
                : `Searching full-text editions for “${result.query}”…`
              : `${result.exactMatches.length} word-by-word · ${result.contextMatches.length} context-wise matches for “${result.query}”`}
            {!result.fullTextsLoaded && totalCount > 0 && (
              <span className="ml-2 font-normal text-stone-500 dark:text-stone-400">
                · scanning full texts…
              </span>
            )}
          </div>
          {result.normalizedScriptHint && (
            <div className="text-[11px] text-stone-500 dark:text-stone-400">
              {result.normalizedScriptHint}
            </div>
          )}
        </div>
        {onClear && (
          <button
            type="button"
            onClick={onClear}
            className="text-xs font-medium text-stone-600 dark:text-stone-400 hover:text-[#003B71] dark:hover:text-[#7EB3E6]"
          >
            Clear search
          </button>
        )}
      </div>

      {totalCount === 0 ? (
        <div className="p-8 text-center space-y-2">
          <p className="text-sm font-medium text-stone-800 dark:text-stone-200">
            No direct or contextual matches found across the corpus.
          </p>
          <p className="text-xs text-stone-500 dark:text-stone-400 max-w-md mx-auto">
            Try searching in English, Sanskrit (Devanāgarī or IAST), Hindi, Bengali, Tamil, or Telugu — for example: “Līlāvatī”, “ज्योतिष”, “zinc”, “रसायन”, “surgery”, or “कृषि”.
          </p>
        </div>
      ) : (
        <>
          {/* TIER 1: WORD-BY-WORD EXACT MATCHES (ALWAYS FIRST) */}
          <div className="p-5 space-y-3">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <BookOpen
                  className="w-4 h-4 text-[#003B71] dark:text-[#7EB3E6] shrink-0"
                  aria-hidden="true"
                />
                <h3 className="text-xs font-semibold uppercase tracking-wider text-[#181A1F] dark:text-stone-100">
                  1. Word-by-Word Matches ({result.exactMatches.length})
                </h3>
              </div>
              <span className="text-[11px] text-stone-500 dark:text-stone-400">
                Direct hits across titles, passages &amp; indexed editions
              </span>
            </div>

            {result.exactMatches.length === 0 ? (
              <p className="text-xs text-stone-500 dark:text-stone-400 py-2">
                No verbatim word-by-word occurrences found; see context-wise matches below.
              </p>
            ) : (
              <ul className="divide-y divide-stone-100 dark:divide-stone-800/80">
                {result.exactMatches.map((hit) => (
                  <li key={hit.id} className="py-3 first:pt-1 last:pb-0">
                    <button
                      type="button"
                      onClick={() => onOpenHit(hit)}
                      className="w-full text-left group space-y-1 focus-visible:outline-none"
                    >
                      <div className="flex flex-wrap items-baseline justify-between gap-2">
                        <div className="flex flex-wrap items-baseline gap-2">
                          <span className="font-serif font-semibold text-base text-[#181A1F] dark:text-stone-50 group-hover:text-[#003B71] dark:group-hover:text-[#7EB3E6] transition-colors">
                            {hit.record.titleIast}
                          </span>
                          <span
                            lang="sa"
                            className="font-devanagari text-xs text-stone-500 dark:text-stone-400"
                          >
                            {hit.record.titleDevanagari}
                          </span>
                        </div>
                        <span className="text-[11px] font-mono text-stone-500 dark:text-stone-400">
                          {hit.locationLabel}
                        </span>
                      </div>
                      <p className="text-xs sm:text-[13px] leading-relaxed text-stone-600 dark:text-stone-300">
                        <HighlightedSnippet text={hit.snippet} term={hit.matchedTerm} />
                      </p>
                      <div className="inline-flex items-center gap-1 text-[11px] font-medium text-[#003B71] dark:text-[#7EB3E6]">
                        <span>Open treatise</span>
                        <ArrowRight className="w-3 h-3" aria-hidden="true" />
                      </div>
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>

          {/* TIER 2: CONTEXT-WISE & CONCEPTUAL MATCHES (ALWAYS SECOND) */}
          <div className="p-5 space-y-3 bg-[#F8F9FA]/75 dark:bg-[#121417]/60">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <Sparkles
                  className="w-4 h-4 text-[#C88A0E] dark:text-[#F2C94C] shrink-0"
                  aria-hidden="true"
                />
                <h3 className="text-xs font-semibold uppercase tracking-wider text-[#181A1F] dark:text-stone-100">
                  2. Context-Wise &amp; Conceptual Matches ({result.contextMatches.length})
                </h3>
              </div>
              <span className="text-[11px] text-stone-500 dark:text-stone-400">
                Related traditions, concepts &amp; cross-language themes
              </span>
            </div>

            {result.contextMatches.length === 0 ? (
              <p className="text-xs text-stone-500 dark:text-stone-400 py-1">
                All related works in this subject are already shown in the word-by-word matches above.
              </p>
            ) : (
              <ul className="divide-y divide-[#E2E5E9]/70 dark:divide-[#2E333C]">
                {result.contextMatches.map((hit) => (
                  <li key={hit.id} className="py-3 first:pt-1 last:pb-0">
                    <button
                      type="button"
                      onClick={() => onOpenHit(hit)}
                      className="w-full text-left group space-y-1 focus-visible:outline-none"
                    >
                      <div className="flex flex-wrap items-baseline justify-between gap-2">
                        <div className="flex flex-wrap items-baseline gap-2">
                          <span className="font-serif font-semibold text-base text-[#181A1F] dark:text-stone-50 group-hover:text-[#003B71] dark:group-hover:text-[#7EB3E6] transition-colors">
                            {hit.record.titleIast}
                          </span>
                          <span className="text-xs text-stone-500 dark:text-stone-400">
                            · {hit.record.author} ({hit.record.dateLabel})
                          </span>
                        </div>
                        {hit.reason && (
                          <span className="text-[11px] font-medium text-[#2E6B24] dark:text-[#7AC46B]">
                            {hit.reason}
                          </span>
                        )}
                      </div>
                      <p className="text-xs sm:text-[13px] leading-relaxed text-stone-600 dark:text-stone-400 line-clamp-2">
                        {hit.snippet}
                      </p>
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </>
      )}
    </div>
  );
};

interface UniversalSearchModalProps {
  open: boolean;
  onClose: () => void;
  onOpenHit: (hit: SearchHit) => void;
}

const SAMPLE_QUERIES = [
  { label: 'Līlāvatī', query: 'Līlāvatī' },
  { label: 'ज्योतिष', query: 'ज्योतिष' },
  { label: 'zinc distillation', query: 'zinc' },
  { label: 'रसायन', query: 'रसायन' },
  { label: 'surgery', query: 'surgery' },
  { label: 'কৃষি', query: 'কৃষি' },
];

export const UniversalSearchModal: React.FC<UniversalSearchModalProps> = ({
  open,
  onClose,
  onOpenHit,
}) => {
  const [query, setQuery] = useState('');
  const [searching, setSearching] = useState(false);
  const [result, setResult] = useState<UniversalSearchResult | null>(null);
  const inputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (!open) return;
    // Start warming full-text index immediately when modal opens
    void preloadAllFullTexts();
    window.setTimeout(() => inputRef.current?.focus(), 40);
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  useEffect(() => {
    if (!open) return;
    const trimmed = query.trim();
    if (!trimmed) {
      setResult(null);
      setSearching(false);
      return;
    }

    let cancelled = false;
    const timer = window.setTimeout(() => {
      if (cancelled) return;
      const instant = runUniversalSearchSync(trimmed);
      setResult(instant);
      setSearching(
        !instant.fullTextsLoaded &&
          instant.exactMatches.length === 0 &&
          instant.contextMatches.length === 0
      );
      if (!isFullTextIndexReady()) {
        void preloadAllFullTexts();
      }
    }, 45);

    const unsubscribe = subscribeFullTextIndexUpdates(() => {
      if (cancelled) return;
      const updated = runUniversalSearchSync(trimmed);
      setResult(updated);
      setSearching(false);
    });

    return () => {
      cancelled = true;
      window.clearTimeout(timer);
      unsubscribe();
    };
  }, [query, open]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center bg-stone-950/60 backdrop-blur-[2px] p-4 sm:pt-16 overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-labelledby="universal-search-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="w-full max-w-3xl bg-[#F8F9FA] dark:bg-[#121417] border border-[#D1D5DB] dark:border-[#2E333C] shadow-2xl overflow-hidden">
        {/* Modal Header */}
        <div className="px-5 py-4 border-b border-[#E2E5E9] dark:border-[#2E333C] flex items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <Globe className="w-4 h-4 text-[#C88A0E] dark:text-[#F2C94C]" aria-hidden="true" />
            <h2
              id="universal-search-title"
              className="text-base font-serif font-semibold text-[#003B71] dark:text-[#F3F4F6]"
            >
              Universal All-Book Search
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close universal search"
            className="p-2 min-w-[40px] min-h-[40px] inline-flex items-center justify-center text-stone-500 hover:text-[#003B71] dark:hover:text-[#7EB3E6] rounded"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Search Input */}
        <div className="p-5 space-y-3">
          <div className="relative">
            <Search
              className="w-4 h-4 text-[#C88A0E] dark:text-[#F2C94C] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
              aria-hidden="true"
            />
            <input
              ref={inputRef}
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search all books in any language (English, संस्कृतम्, हिन्दी, বাংলা, தமிழ், IAST)…"
              className="w-full min-h-[48px] pl-10 pr-10 py-2.5 text-sm sm:text-base bg-white dark:bg-[#1B1E23] border border-[#D1D5DB] dark:border-[#2E333C] rounded text-[#181A1F] dark:text-stone-50 placeholder:text-stone-400 focus:border-[#003B71] dark:focus:border-[#7EB3E6] focus:outline-none"
            />
            {query && (
              <button
                type="button"
                onClick={() => setQuery('')}
                aria-label="Clear query"
                className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1.5 text-stone-400 hover:text-stone-800 dark:hover:text-stone-200"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-2 text-xs text-stone-500 dark:text-stone-400">
            <span>Try:</span>
            {SAMPLE_QUERIES.map((sample) => (
              <button
                key={sample.label}
                type="button"
                onClick={() => setQuery(sample.query)}
                className="px-2 py-1 border border-[#E2E5E9] dark:border-[#2E333C] bg-white dark:bg-[#1B1E23] hover:border-[#E0A82E] hover:text-[#003B71] dark:hover:border-[#F2C94C] dark:hover:text-[#F2C94C] text-[#181A1F] dark:text-stone-300 rounded-xs transition-colors"
              >
                {sample.label}
              </button>
            ))}
          </div>
        </div>

        {/* Results */}
        <div className="px-5 pb-5 max-h-[65vh] overflow-y-auto">
          <UniversalSearchResults
            result={result}
            searching={searching}
            onClear={() => setQuery('')}
            onOpenHit={(hit) => {
              onClose();
              onOpenHit(hit);
            }}
          />
        </div>
      </div>
    </div>
  );
};
