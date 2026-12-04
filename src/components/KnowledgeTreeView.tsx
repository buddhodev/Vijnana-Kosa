import React, { useMemo } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Bookmark,
  BookmarkCheck,
  Check,
  GitBranch,
  Link2,
} from 'lucide-react';
import {
  DISCIPLINES,
  DisciplineId,
  IKS_CATALOG,
  IksTextRecord,
} from '../data/iksCatalog';
import { ViewMode } from '../lib/firebase';
import { ArchivalImage } from './ArchivalImage';

interface KnowledgeTreeViewProps {
  selectedDiscipline: DisciplineId | 'all';
  viewMode: ViewMode;
  defaultShowDevanagari: boolean;
  savedIds: string[];
  copiedCitationId: string | null;
  onSelectDiscipline: (discipline: DisciplineId | 'all') => void;
  onSelectBook: (recordId: string) => void;
  onToggleSave: (recordId: string) => void;
  onCopyCitationLink: (record: IksTextRecord) => void;
  onBackHome: () => void;
  onOpenFullCatalog: () => void;
}

export const KnowledgeTreeView: React.FC<KnowledgeTreeViewProps> = ({
  selectedDiscipline,
  viewMode,
  defaultShowDevanagari,
  savedIds,
  copiedCitationId,
  onSelectDiscipline,
  onSelectBook,
  onToggleSave,
  onCopyCitationLink,
  onBackHome,
  onOpenFullCatalog,
}) => {
  const activeDisciplineMeta = useMemo(
    () => DISCIPLINES.find((d) => d.id === selectedDiscipline) ?? null,
    [selectedDiscipline]
  );

  // Organize books into visual branches (by Era when a single discipline is chosen, or by Discipline when viewing all)
  const treeBranches = useMemo(() => {
    if (selectedDiscipline === 'all') {
      return DISCIPLINES.map((disc) => ({
        key: disc.id,
        branchTitle: disc.label,
        branchSanskrit: disc.sanskrit,
        branchSubtitle: disc.oaiSetName,
        books: IKS_CATALOG.filter((r) => r.discipline === disc.id).sort(
          (a, b) => a.yearNumeric - b.yearNumeric
        ),
      }));
    }

    const domainBooks = IKS_CATALOG.filter((r) => r.discipline === selectedDiscipline).sort(
      (a, b) => a.yearNumeric - b.yearNumeric
    );

    const eraOrder = [
      'Vedic & Sūtra Period',
      'Classical Period',
      'Medieval & Kerala Period',
      'Modern Historiography & Critical Corpus',
    ] as const;

    const grouped: {
      key: string;
      branchTitle: string;
      branchSanskrit: string;
      branchSubtitle: string;
      books: IksTextRecord[];
    }[] = [];

    for (const era of eraOrder) {
      const books = domainBooks.filter((b) => b.era === era);
      if (books.length > 0) {
        const range =
          books.length === 1
            ? books[0].dateLabel
            : `${books[0].dateLabel} — ${books[books.length - 1].dateLabel}`;
        grouped.push({
          key: era,
          branchTitle: era,
          branchSanskrit:
            era === 'Vedic & Sūtra Period'
              ? 'वैदिक एवं सूत्रकाल'
              : era === 'Classical Period'
                ? 'शास्त्रीय काल'
                : era === 'Medieval & Kerala Period'
                  ? 'मध्यकालीन परम्परा'
                  : 'आधुनिक इतिहास-सङ्ग्रह',
          branchSubtitle: range,
          books,
        });
      }
    }
    return grouped;
  }, [selectedDiscipline]);

  const totalShown = useMemo(
    () => treeBranches.reduce((sum, b) => sum + b.books.length, 0),
    [treeBranches]
  );

  return (
    <section
      className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 space-y-8"
      aria-labelledby="knowledge-tree-heading"
    >
      {/* Top Return & Mode Bar */}
      <div className="flex flex-wrap items-center justify-between gap-4 pb-5 border-b border-[#E2E5E9] dark:border-[#2E333C]">
        <button
          type="button"
          onClick={onBackHome}
          className="inline-flex items-center gap-2 min-h-[44px] px-2 -ml-2 text-sm font-medium text-stone-700 dark:text-stone-300 hover:text-[#003B71] dark:hover:text-[#7EB3E6] transition-colors"
        >
          <ArrowLeft className="w-4 h-4" aria-hidden="true" />
          <span>Return to Home</span>
        </button>

        <button
          type="button"
          onClick={onOpenFullCatalog}
          className="inline-flex items-center gap-1.5 text-xs font-medium text-[#003B71] dark:text-[#7EB3E6] hover:underline underline-offset-4"
        >
          <span>View Complete Tabular Catalog</span>
          <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
        </button>
      </div>

      {/* Visual Knowledge Tree Canopy: Aparā Vidyā Root → 5 Branches */}
      <div className="text-center space-y-3">
        <div className="inline-flex items-center gap-2 text-xs uppercase tracking-[0.18em] text-[#2E6B24] dark:text-[#7AC46B]">
          <GitBranch className="w-3.5 h-3.5 text-[#C88A0E] dark:text-[#F2C94C]" aria-hidden="true" />
          <span>Vidyā-Vṛkṣa · Visual Knowledge Tree</span>
        </div>

        <h1
          id="knowledge-tree-heading"
          className="text-3xl sm:text-4xl font-serif font-semibold text-[#003B71] dark:text-[#F3F4F6]"
        >
          {activeDisciplineMeta ? activeDisciplineMeta.label : 'Aparā Vidyā — Five Scientific Traditions'}
        </h1>

        {activeDisciplineMeta ? (
          <p lang="sa" className="font-devanagari text-lg text-stone-600 dark:text-stone-400">
            {activeDisciplineMeta.sanskrit}
          </p>
        ) : (
          <p lang="sa" className="font-devanagari text-lg text-stone-600 dark:text-stone-400">
            अपरा विद्या · पञ्च विज्ञान-शाखाः
          </p>
        )}

        <p className="text-sm text-stone-600 dark:text-stone-400 max-w-2xl mx-auto">
          {activeDisciplineMeta
            ? activeDisciplineMeta.description
            : 'Select a branch below or choose any volume directly from the knowledge tree to open its reader.'}
        </p>
      </div>

      {/* Interactive Root-to-Branch Visual SVG Connector & 5 Discipline Nodes */}
      <div className="space-y-0">
        {/* Root Node */}
        <div className="flex justify-center">
          <button
            type="button"
            onClick={() => onSelectDiscipline('all')}
            aria-pressed={selectedDiscipline === 'all'}
            className={`px-5 py-2.5 min-h-[44px] border text-center transition-colors ${
              selectedDiscipline === 'all'
                ? 'bg-[#003B71] border-[#003B71] text-white'
                : 'bg-white dark:bg-[#1B1E23] border-[#D1D5DB] dark:border-[#2E333C] text-[#181A1F] dark:text-stone-100 hover:border-[#003B71] dark:hover:border-[#7EB3E6]'
            }`}
          >
            <div className="text-xs font-serif font-semibold tracking-wide">
              Aparā Vidyā · All 5 Branches ({IKS_CATALOG.length})
            </div>
          </button>
        </div>

        {/* SVG Trunk branching into the 5 Discipline Nodes (Desktop) */}
        <div className="hidden md:block w-full max-w-5xl mx-auto h-12" aria-hidden="true">
          <svg viewBox="0 0 1000 60" className="w-full h-full" preserveAspectRatio="none">
            <line
              x1="500"
              y1="0"
              x2="500"
              y2="28"
              stroke="currentColor"
              strokeWidth="1.5"
              className="text-[#CBD2D9] dark:text-[#4B5563]"
            />
            <line
              x1="100"
              y1="28"
              x2="900"
              y2="28"
              stroke="currentColor"
              strokeWidth="1.5"
              className="text-[#CBD2D9] dark:text-[#4B5563]"
            />
            {[100, 300, 500, 700, 900].map((x, idx) => {
              const disc = DISCIPLINES[idx];
              const isSelected = selectedDiscipline === disc.id;
              return (
                <g key={disc.id}>
                  <line
                    x1={x}
                    y1="28"
                    x2={x}
                    y2="60"
                    stroke="currentColor"
                    strokeWidth={isSelected ? '2.5' : '1.5'}
                    className={
                      isSelected
                        ? 'text-[#003B71] dark:text-[#7EB3E6]'
                        : 'text-[#CBD2D9] dark:text-[#4B5563]'
                    }
                  />
                  <circle
                    cx={x}
                    cy="28"
                    r={isSelected ? '4.5' : '3'}
                    fill="currentColor"
                    className={
                      isSelected
                        ? 'text-[#003B71] dark:text-[#7EB3E6]'
                        : 'text-[#E0A82E] dark:text-[#F2C94C]'
                    }
                  />
                </g>
              );
            })}
          </svg>
        </div>

        {/* 5 Primary Discipline Branch Nodes */}
        <div
          className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-2.5 sm:gap-3 pt-3 md:pt-0 max-w-5xl mx-auto"
          role="tablist"
          aria-label="Knowledge tree discipline branches"
        >
          {DISCIPLINES.map((disc) => {
            const count = IKS_CATALOG.filter((r) => r.discipline === disc.id).length;
            const isSelected = selectedDiscipline === disc.id;
            return (
              <button
                key={disc.id}
                type="button"
                role="tab"
                aria-selected={isSelected}
                onClick={() => onSelectDiscipline(disc.id)}
                className={`p-3 min-h-[68px] text-left border transition-all flex flex-col justify-between ${
                  isSelected
                    ? 'bg-[#003B71] border-[#003B71] text-white shadow-sm'
                    : 'bg-white dark:bg-[#1B1E23] border-[#E2E5E9] dark:border-[#2E333C] text-[#181A1F] dark:text-stone-100 hover:border-[#003B71] dark:hover:border-[#7EB3E6]'
                }`}
              >
                <div className="flex items-start justify-between gap-2">
                  <span
                    lang="sa"
                    className={`font-devanagari text-xs leading-snug ${
                      isSelected ? 'text-[#DCEBF9]' : 'text-[#2E6B24] dark:text-[#7AC46B]'
                    }`}
                  >
                    {disc.sanskrit}
                  </span>
                  <span
                    className={`text-[11px] font-mono tabular-nums shrink-0 ${
                      isSelected ? 'text-[#F2C94C]' : 'text-[#8A5A00] dark:text-[#F2C94C]'
                    }`}
                  >
                    {count}
                  </span>
                </div>
                <span className="mt-1.5 text-xs sm:text-[13px] font-serif font-semibold leading-tight">
                  {disc.label}
                </span>
              </button>
            );
          })}
        </div>

        {/* Descending Trunk Stem from Selected Branch into Book Leaves */}
        <div className="flex justify-center" aria-hidden="true">
          <div className="w-px h-8 bg-[#CBD2D9] dark:bg-[#4B5563]" />
        </div>
      </div>

      {/* Visual Sub-Branches & Interactive Book Nodes */}
      <div className="relative max-w-5xl mx-auto">
        {/* Vertical Spine Line on Desktop */}
        <div
          className="hidden sm:block absolute left-5 top-0 bottom-6 w-px bg-[#CBD2D9] dark:bg-[#4B5563]"
          aria-hidden="true"
        />

        <div className="space-y-10">
          {treeBranches.map((branch, branchIdx) => (
            <div key={branch.key} className="relative sm:pl-14">
              {/* Branch Node Dot + Horizontal Stem */}
              <div
                className="hidden sm:flex items-center absolute left-0 top-3.5 w-14"
                aria-hidden="true"
              >
                <div className="ml-[15px] w-3 h-3 rounded-full border-2 border-[#003B71] dark:border-[#7EB3E6] bg-[#F8F9FA] dark:bg-[#121417] shrink-0" />
                <div className="flex-1 h-px bg-[#CBD2D9] dark:bg-[#4B5563]" />
              </div>

              {/* Branch Header */}
              <div className="flex flex-wrap items-baseline justify-between gap-2 pb-4 border-b border-[#E2E5E9] dark:border-[#2E333C]">
                <div>
                  <div className="text-[11px] font-mono uppercase tracking-wider text-stone-500 dark:text-stone-400 tabular-nums">
                    Branch {String(branchIdx + 1).padStart(2, '0')} · {branch.branchSubtitle}
                  </div>
                  <h2 className="mt-0.5 text-xl font-serif font-semibold text-[#003B71] dark:text-[#F3F4F6] flex flex-wrap items-baseline gap-2.5">
                    <span>{branch.branchTitle}</span>
                    {defaultShowDevanagari && (
                      <span
                        lang="sa"
                        className="font-devanagari text-sm font-normal text-stone-500 dark:text-stone-400"
                      >
                        {branch.branchSanskrit}
                      </span>
                    )}
                  </h2>
                </div>
                <span className="text-xs text-stone-500 dark:text-stone-400 tabular-nums">
                  {branch.books.length} {branch.books.length === 1 ? 'volume' : 'volumes'}
                </span>
              </div>

              {/* Leaf Book Nodes */}
              <div className="mt-5 grid grid-cols-1 md:grid-cols-2 gap-5">
                {branch.books.map((book) => {
                  const isSaved = savedIds.includes(book.id);
                  return (
                    <article
                      key={book.id}
                      className="group relative bg-white dark:bg-[#1B1E23] border border-[#E2E5E9] dark:border-[#2E333C] hover:border-[#003B71] dark:hover:border-[#7EB3E6] transition-colors flex flex-col"
                    >
                      <button
                        type="button"
                        onClick={() => onSelectBook(book.id)}
                        className="text-left flex-1 flex flex-col focus-visible:outline-none"
                      >
                        <div className="w-full aspect-[16/9] overflow-hidden border-b border-[#E2E5E9] dark:border-[#2E333C] bg-[#F1F3F5] dark:bg-[#121417]">
                          <ArchivalImage
                            src={book.imageUrl}
                            alt={book.imageCaption}
                            title={book.titleIast}
                            accessionNumber={book.accessionNumber}
                            diagramType={book.diagramType}
                            className="w-full h-full"
                            imgClassName="transition-transform duration-300 group-hover:scale-[1.03]"
                          />
                        </div>

                        <div className="p-4 sm:p-5 space-y-1.5 flex-1">
                          <div className="flex flex-wrap items-center gap-2 text-xs text-stone-500 dark:text-stone-400">
                            <span className="tabular-nums">{book.dateLabel}</span>
                            {viewMode === 'scholarly' && (
                              <>
                                <span aria-hidden="true">·</span>
                                <span className="font-mono">{book.accessionNumber}</span>
                              </>
                            )}
                          </div>

                          <h3 className="text-xl font-serif font-semibold text-[#181A1F] dark:text-stone-50 group-hover:text-[#003B71] dark:group-hover:text-[#7EB3E6] transition-colors">
                            {book.titleIast}
                          </h3>

                          {defaultShowDevanagari && (
                            <div
                              lang="sa"
                              className="font-devanagari text-sm text-stone-600 dark:text-stone-400"
                            >
                              {book.titleDevanagari}
                            </div>
                          )}

                          <p className="text-xs font-medium text-stone-700 dark:text-stone-300">
                            {book.author}
                          </p>

                          <p className="pt-1 text-xs leading-relaxed text-stone-600 dark:text-stone-400 line-clamp-2">
                            {book.titleEnglish} — {book.subtitle}
                          </p>
                        </div>
                      </button>

                      {/* Node Footer Actions */}
                      <div className="px-4 sm:px-5 py-3 border-t border-[#E9ECEF] dark:border-[#2E333C] flex items-center justify-between gap-2 bg-[#F8F9FA]/70 dark:bg-[#121417]/60">
                        {viewMode === 'scholarly' ? (
                          <div className="flex items-center gap-2">
                            <button
                              type="button"
                              onClick={() => onToggleSave(book.id)}
                              aria-pressed={isSaved}
                              aria-label={
                                isSaved
                                  ? `Remove ${book.titleIast} from Export Basket`
                                  : `Save ${book.titleIast} to Export Basket`
                              }
                              className={`p-1.5 min-w-[36px] min-h-[36px] inline-flex items-center justify-center rounded border transition-colors ${
                                isSaved
                                  ? 'border-[#003B71] bg-[#003B71] text-white'
                                  : 'border-[#D1D5DB] dark:border-[#2E333C] text-stone-600 dark:text-stone-400 hover:border-[#003B71]'
                              }`}
                            >
                              {isSaved ? (
                                <BookmarkCheck className="w-3.5 h-3.5" />
                              ) : (
                                <Bookmark className="w-3.5 h-3.5" />
                              )}
                            </button>

                            <button
                              type="button"
                              onClick={() => onCopyCitationLink(book)}
                              className="inline-flex items-center gap-1 px-2.5 py-1.5 min-h-[36px] text-xs font-medium border border-[#D1D5DB] dark:border-[#2E333C] rounded text-stone-700 dark:text-stone-300 hover:border-[#003B71] hover:text-[#003B71] dark:hover:border-[#7EB3E6] dark:hover:text-[#7EB3E6] transition-colors"
                            >
                              {copiedCitationId === book.id ? (
                                <Check className="w-3.5 h-3.5 text-[#003B71] dark:text-[#7EB3E6]" />
                              ) : (
                                <Link2 className="w-3.5 h-3.5" />
                              )}
                              <span>
                                {copiedCitationId === book.id ? 'Copied' : 'Copy Citation Link'}
                              </span>
                            </button>
                          </div>
                        ) : (
                          <span className="text-xs text-stone-500 dark:text-stone-400">
                            {book.fullTextBook
                              ? 'Complete critical edition'
                              : `${book.folios.length} annotated passages`}
                          </span>
                        )}

                        <button
                          type="button"
                          onClick={() => onSelectBook(book.id)}
                          className="inline-flex items-center gap-1 text-xs font-medium text-[#003B71] dark:text-[#7EB3E6] hover:underline min-h-[36px] whitespace-nowrap"
                        >
                          <span>Open Treatise</span>
                          <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                        </button>
                      </div>
                    </article>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Bottom Summary Note */}
      <div className="pt-4 text-center text-xs text-stone-500 dark:text-stone-400 tabular-nums">
        Displaying {totalShown} {totalShown === 1 ? 'volume' : 'volumes'} in the visual knowledge tree.
      </div>
    </section>
  );
};
