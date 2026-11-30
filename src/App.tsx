import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  ArrowRight,
  Bookmark,
  BookmarkCheck,
  BookOpen,
  LayoutGrid,
  List,
  Menu,
  Search,
  SlidersHorizontal,
  X,
} from 'lucide-react';
import {
  DISCIPLINES,
  DisciplineId,
  IKS_CATALOG,
  IksTextRecord,
  REPOSITORY_INFO,
} from './data/iksCatalog';
import { normalizeForSearch, toCOinS } from './lib/metadataEngine';
import { useDocumentMetadata } from './hooks/useDocumentMetadata';
import { ArchivalImage } from './components/ArchivalImage';
import { TextDetailView } from './components/TextDetailView';
import { StandardsWorkbench } from './components/StandardsWorkbench';
import { ReadingListDrawer } from './components/ReadingListDrawer';
import {
  AccessibilityDrawer,
  FontScalePreference,
  ThemePreference,
} from './components/AccessibilityDrawer';

type AppView = 'catalog' | 'detail' | 'standards';
type CatalogDisplayMode = 'grid' | 'table';

const STORAGE_BASKET_KEY = 'bvk_reading_basket_v1';
const STORAGE_PREFS_KEY = 'bvk_reader_prefs_v1';

interface ReaderPrefs {
  theme: ThemePreference;
  fontScale: FontScalePreference;
  defaultShowDevanagari: boolean;
}

function readInitialPrefs(): ReaderPrefs {
  try {
    const raw = localStorage.getItem(STORAGE_PREFS_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<ReaderPrefs>;
      return {
        theme: parsed.theme === 'dark' || parsed.theme === 'high-contrast' ? parsed.theme : 'paper',
        fontScale:
          parsed.fontScale === 'comfortable' || parsed.fontScale === 'large'
            ? parsed.fontScale
            : 'standard',
        defaultShowDevanagari: parsed.defaultShowDevanagari ?? true,
      };
    }
  } catch {
    // Fallback to archival paper defaults
  }
  return { theme: 'paper', fontScale: 'standard', defaultShowDevanagari: true };
}

function readInitialBasket(): string[] {
  try {
    const raw = localStorage.getItem(STORAGE_BASKET_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) return parsed.filter((x) => typeof x === 'string');
    }
  } catch {
    // Ignore storage errors
  }
  return [];
}

function readRouteFromUrl(): { view: AppView; textId: string | null } {
  const params = new URLSearchParams(window.location.search);
  const textId = params.get('text');
  if (textId && IKS_CATALOG.some((r) => r.id === textId)) {
    return { view: 'detail', textId };
  }
  if (params.get('view') === 'standards') {
    return { view: 'standards', textId: null };
  }
  return { view: 'catalog', textId: null };
}

export default function App() {
  const initialRoute = useMemo(() => readRouteFromUrl(), []);
  const [view, setView] = useState<AppView>(initialRoute.view);
  const [selectedId, setSelectedId] = useState<string | null>(initialRoute.textId);

  // Catalog Filters
  const [query, setQuery] = useState('');
  const [activeDiscipline, setActiveDiscipline] = useState<DisciplineId | 'all'>('all');
  const [activeEra, setActiveEra] = useState<string>('all');
  const [activeScript, setActiveScript] = useState<string>('all');
  const [fullTextOnly, setFullTextOnly] = useState<boolean>(false);
  const [sortBy, setSortBy] = useState<'chronological' | 'title' | 'accession'>('chronological');
  const [displayMode, setDisplayMode] = useState<CatalogDisplayMode>('grid');

  // Persistent Reading Basket & Reader Accessibility Preferences
  const [savedIds, setSavedIds] = useState<string[]>(readInitialBasket);
  const [prefs, setPrefs] = useState<ReaderPrefs>(readInitialPrefs);

  // Overlays & UI Feedback
  const [basketOpen, setBasketOpen] = useState(false);
  const [a11yOpen, setA11yOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [liveStatus, setLiveStatus] = useState('');
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const activeRecord: IksTextRecord | null = useMemo(
    () => (view === 'detail' && selectedId ? IKS_CATALOG.find((r) => r.id === selectedId) ?? null : null),
    [view, selectedId]
  );

  // Dynamically synchronize <head> scholarly metadata (Highwire Press, DC, OpenGraph, JSON-LD)
  useDocumentMetadata(activeRecord);

  // Sync theme & font scale attributes on <html>
  useEffect(() => {
    const html = document.documentElement;
    html.classList.toggle('dark', prefs.theme === 'dark');
    html.classList.toggle('high-contrast', prefs.theme === 'high-contrast');
    html.setAttribute('data-font-scale', prefs.fontScale);
    try {
      localStorage.setItem(STORAGE_PREFS_KEY, JSON.stringify(prefs));
    } catch {
      // Ignore storage write errors
    }
  }, [prefs]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_BASKET_KEY, JSON.stringify(savedIds));
    } catch {
      // Ignore storage write errors
    }
  }, [savedIds]);

  // Browser back/forward navigation support
  useEffect(() => {
    const onPopState = () => {
      const next = readRouteFromUrl();
      setView(next.view);
      setSelectedId(next.textId);
      window.scrollTo({ top: 0 });
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  const announce = useCallback((msg: string) => {
    setLiveStatus(msg);
    setToastMessage(msg);
  }, []);

  useEffect(() => {
    if (!toastMessage) return;
    const timer = window.setTimeout(() => setToastMessage(null), 2800);
    return () => window.clearTimeout(timer);
  }, [toastMessage]);

  const navigateToCatalog = (scrollTargetId?: string) => {
    setView('catalog');
    setSelectedId(null);
    setMobileMenuOpen(false);
    const nextUrl = window.location.pathname;
    window.history.pushState({}, '', nextUrl);
    if (scrollTargetId) {
      window.setTimeout(() => {
        document.getElementById(scrollTargetId)?.scrollIntoView({ behavior: 'smooth' });
      }, 40);
    } else {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const navigateToRecord = (id: string) => {
    setSelectedId(id);
    setView('detail');
    setMobileMenuOpen(false);
    window.history.pushState({}, '', `${window.location.pathname}?text=${encodeURIComponent(id)}`);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const navigateToStandards = () => {
    setView('standards');
    setSelectedId(null);
    setMobileMenuOpen(false);
    window.history.pushState({}, '', `${window.location.pathname}?view=standards`);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const toggleSaved = (id: string) => {
    setSavedIds((prev) => {
      const exists = prev.includes(id);
      const record = IKS_CATALOG.find((r) => r.id === id);
      if (exists) {
        announce(`Removed ${record?.titleIast ?? 'text'} from Export Basket.`);
        return prev.filter((item) => item !== id);
      }
      announce(`Saved ${record?.titleIast ?? 'text'} to Export Basket.`);
      return [...prev, id];
    });
  };

  const availableScripts = useMemo(
    () => Array.from(new Set(IKS_CATALOG.map((r) => r.witness.script))).sort(),
    []
  );

  const availableEras = useMemo(
    () => Array.from(new Set(IKS_CATALOG.map((r) => r.era))),
    []
  );

  const fullTextCount = useMemo(
    () => IKS_CATALOG.filter((r) => Boolean(r.fullTextBook)).length,
    []
  );

  const filteredRecords = useMemo(() => {
    const q = normalizeForSearch(query);
    const list = IKS_CATALOG.filter((item) => {
      if (activeDiscipline !== 'all' && item.discipline !== activeDiscipline) return false;
      if (activeEra !== 'all' && item.era !== activeEra) return false;
      if (activeScript !== 'all' && item.witness.script !== activeScript) return false;
      if (fullTextOnly && !item.fullTextBook) return false;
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
            item.provenanceRegion,
            item.identifiers.ark,
            item.identifiers.doi,
            ...item.iksKeywords,
            ...item.lcshSubjects,
          ].join(' ')
        );
        return haystack.includes(q);
      }
      return true;
    });

    return [...list].sort((a, b) => {
      if (sortBy === 'chronological') return a.yearNumeric - b.yearNumeric;
      if (sortBy === 'title') return a.titleIast.localeCompare(b.titleIast);
      return a.accessionNumber.localeCompare(b.accessionNumber);
    });
  }, [query, activeDiscipline, activeEra, activeScript, fullTextOnly, sortBy]);

  const hasActiveFilters =
    query.trim().length > 0 ||
    activeDiscipline !== 'all' ||
    activeEra !== 'all' ||
    activeScript !== 'all' ||
    fullTextOnly;

  const origin = typeof window !== 'undefined' ? window.location.origin : '';

  return (
    <div className="min-h-screen flex flex-col bg-[#FBF9F5] dark:bg-stone-950 text-[#1C1917] dark:text-stone-100 transition-colors">
      {/* WCAG Skip to Main Content */}
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-[60] focus:px-4 focus:py-2 focus:bg-[#1E3A8A] focus:text-white focus:text-sm focus:font-medium focus:rounded"
      >
        Skip to main content
      </a>

      {/* Accessible Live Region for Screen Readers */}
      <div className="sr-only" role="status" aria-live="polite" aria-atomic="true">
        {liveStatus}
      </div>

      {/* Top Navigation Bar — Strict 3-Zone Contract, Single Row, <= 64px height */}
      <header className="sticky top-0 z-40 h-16 bg-[#FBF9F5]/95 dark:bg-stone-950/95 backdrop-blur-sm border-b border-stone-200 dark:border-stone-800">
        <div className="max-w-6xl mx-auto h-full px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-8">
          {/* Zone 1: Transparent Emblem + Brand Wordmark */}
          <a
            href="/"
            onClick={(e) => {
              e.preventDefault();
              navigateToCatalog();
            }}
            className="inline-flex items-center gap-2.5 font-serif text-lg sm:text-xl lg:text-[1.35rem] font-bold tracking-tight text-stone-900 dark:text-stone-50 whitespace-nowrap shrink-0"
          >
            <img
              src="/logo-emblem.png"
              alt=""
              aria-hidden="true"
              className="h-9 sm:h-10 w-auto object-contain shrink-0"
            />
            <span>Bhāratīya-Vijñāna-Kośa</span>
          </a>

          {/* Zone 2: 4 Clean Single-Line Nav Links */}
          <nav
            className="hidden md:flex items-center gap-7 text-sm font-medium text-stone-600 dark:text-stone-300"
            aria-label="Primary repository navigation"
          >
            <button
              type="button"
              onClick={() => navigateToCatalog('catalog-section')}
              className={`py-1 border-b-2 transition-colors whitespace-nowrap shrink-0 ${
                view === 'catalog'
                  ? 'border-[#1E3A8A] text-stone-950 dark:border-blue-400 dark:text-white'
                  : 'border-transparent hover:text-stone-950 dark:hover:text-white'
              }`}
            >
              Catalog
            </button>
            <button
              type="button"
              onClick={() => navigateToCatalog('disciplines-section')}
              className="py-1 border-b-2 border-transparent hover:text-stone-950 dark:hover:text-white transition-colors whitespace-nowrap shrink-0"
            >
              Disciplines
            </button>
            <button
              type="button"
              onClick={navigateToStandards}
              className={`py-1 border-b-2 transition-colors whitespace-nowrap shrink-0 ${
                view === 'standards'
                  ? 'border-[#1E3A8A] text-stone-950 dark:border-blue-400 dark:text-white'
                  : 'border-transparent hover:text-stone-950 dark:hover:text-white'
              }`}
            >
              Standards
            </button>
            <button
              type="button"
              onClick={() => setA11yOpen(true)}
              className="py-1 border-b-2 border-transparent hover:text-stone-950 dark:hover:text-white transition-colors whitespace-nowrap shrink-0"
            >
              Accessibility
            </button>
          </nav>

          {/* Zone 3: 1 Primary Action + Mobile Menu Trigger */}
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setBasketOpen(true)}
              className="px-4 py-2 min-h-[40px] text-xs font-medium bg-[#1E3A8A] text-white rounded hover:bg-[#172E6E] transition-colors whitespace-nowrap shrink-0 tabular-nums"
            >
              Export Basket{savedIds.length > 0 ? ` (${savedIds.length})` : ''}
            </button>

            <button
              type="button"
              onClick={() => setMobileMenuOpen((v) => !v)}
              aria-expanded={mobileMenuOpen}
              aria-label="Toggle navigation menu"
              className="md:hidden p-2 min-w-[44px] min-h-[44px] inline-flex items-center justify-center text-stone-700 dark:text-stone-300"
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {/* Mobile Navigation Drawer */}
        {mobileMenuOpen && (
          <nav
            aria-label="Mobile navigation"
            className="md:hidden bg-[#FBF9F5] dark:bg-stone-950 border-b border-stone-200 dark:border-stone-800 px-4 py-3 space-y-1 shadow-lg"
          >
            <button
              type="button"
              onClick={() => navigateToCatalog('catalog-section')}
              className="w-full text-left px-3 py-2.5 min-h-[44px] text-sm font-medium text-stone-900 dark:text-stone-100 hover:bg-stone-100 dark:hover:bg-stone-900 rounded"
            >
              Repository Catalog
            </button>
            <button
              type="button"
              onClick={() => navigateToCatalog('disciplines-section')}
              className="w-full text-left px-3 py-2.5 min-h-[44px] text-sm font-medium text-stone-900 dark:text-stone-100 hover:bg-stone-100 dark:hover:bg-stone-900 rounded"
            >
              IKS Disciplines
            </button>
            <button
              type="button"
              onClick={navigateToStandards}
              className="w-full text-left px-3 py-2.5 min-h-[44px] text-sm font-medium text-stone-900 dark:text-stone-100 hover:bg-stone-100 dark:hover:bg-stone-900 rounded"
            >
              OAI-PMH &amp; IIIF Standards
            </button>
            <button
              type="button"
              onClick={() => {
                setMobileMenuOpen(false);
                setA11yOpen(true);
              }}
              className="w-full text-left px-3 py-2.5 min-h-[44px] text-sm font-medium text-stone-900 dark:text-stone-100 hover:bg-stone-100 dark:hover:bg-stone-900 rounded"
            >
              Reading &amp; Accessibility Settings
            </button>
          </nav>
        )}
      </header>

      {/* Main Content */}
      <main id="main-content" className="flex-1">
        {view === 'detail' && activeRecord ? (
          <TextDetailView
            record={activeRecord}
            isSaved={savedIds.includes(activeRecord.id)}
            defaultShowDevanagari={prefs.defaultShowDevanagari}
            onToggleSave={toggleSaved}
            onBack={() => navigateToCatalog('catalog-section')}
            onAnnounce={announce}
          />
        ) : view === 'standards' ? (
          <StandardsWorkbench onAnnounce={announce} />
        ) : (
          <>
            {/* Editorial Institutional Hero Split (2-Column Balanced Stretch) */}
            <section className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 pt-10 sm:pt-14 pb-10">
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-stretch">
                <div className="lg:col-span-6 flex flex-col justify-between py-1 space-y-6">
                  <div className="space-y-4">
                    <p className="text-xs uppercase tracking-widest text-stone-500 dark:text-stone-400">
                      Indian Knowledge Systems · Open Archival Collection
                    </p>
                    <h1 className="text-4xl sm:text-5xl lg:text-[3.35rem] font-serif font-semibold leading-[1.08] text-stone-950 dark:text-stone-50 balance-text">
                      Texts of Indian Science &amp; Technology
                    </h1>
                    <p className="text-base sm:text-[17px] leading-relaxed text-stone-600 dark:text-stone-400 max-w-xl">
                      A mobile-friendly scholarly digital repository preserving primary Sanskrit scientific treatises across mathematics, astronomy, surgery, metallurgy, architecture, and agronomy—engineered for seamless harvesting by Zotero, DSpace, IIIF viewers, TEI Publisher, and library catalogs.
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-4 pt-2">
                    <a
                      href="#catalog-section"
                      className="inline-flex items-center gap-2 px-5 py-3 min-h-[44px] text-sm font-medium bg-[#1E3A8A] text-white rounded hover:bg-[#172E6E] transition-colors whitespace-nowrap shrink-0"
                    >
                      <span>Browse Archival Catalog</span>
                      <ArrowRight className="w-4 h-4" aria-hidden="true" />
                    </a>

                    <button
                      type="button"
                      onClick={navigateToStandards}
                      className="inline-flex items-center gap-1.5 px-2 py-2.5 min-h-[44px] text-sm font-medium text-stone-700 dark:text-stone-300 hover:text-[#1E3A8A] dark:hover:text-blue-400 underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
                    >
                      Test OAI-PMH &amp; IIIF Endpoints
                    </button>
                  </div>
                </div>

                <figure className="lg:col-span-6 flex flex-col">
                  <div className="flex-1 min-h-[260px] lg:min-h-[360px] border border-stone-200 dark:border-stone-800 overflow-hidden bg-stone-100 dark:bg-stone-900">
                    <ArchivalImage
                      src={REPOSITORY_INFO.heroImageUrl}
                      alt="Classical Indian astronomical manuscript folio beside a matte brass astrolabe on a travertine conservation desk"
                      title="Classical Indian Astronomical Corpus"
                      accessionNumber="IKS.ARCHIVE.001"
                      diagramType="kerala-orbit"
                      className="w-full h-full"
                    />
                  </div>
                  <figcaption className="mt-2.5 text-xs font-serif italic text-stone-500 dark:text-stone-400">
                    Fig. 1 — Conservation study desk: Indian astronomical manuscript witness with graduated brass astrolabe.
                  </figcaption>
                </figure>
              </div>

              {/* Full-Width 4-Column Operational & Repository Standards Strip */}
              <div className="mt-10 pt-6 pb-6 border-y border-stone-200 dark:border-stone-800 grid grid-cols-2 lg:grid-cols-4 gap-6">
                <div>
                  <div className="text-xs uppercase tracking-wider text-stone-500 dark:text-stone-400">
                    Indexed Corpus
                  </div>
                  <div className="mt-1 text-lg font-serif font-semibold text-stone-900 dark:text-stone-100 tabular-nums">
                    {IKS_CATALOG.length} Archival Volumes
                  </div>
                  <div className="text-xs text-stone-500 dark:text-stone-400 tabular-nums">
                    800 BCE – 1956 CE · {fullTextCount} Full-Text Books
                  </div>
                </div>

                <div>
                  <div className="text-xs uppercase tracking-wider text-stone-500 dark:text-stone-400">
                    Metadata Schemas
                  </div>
                  <div className="mt-1 text-lg font-serif font-semibold text-stone-900 dark:text-stone-100 tabular-nums">
                    7 Open Formats
                  </div>
                  <div className="text-xs text-stone-500 dark:text-stone-400">
                    BibTeX · RIS · CSL · TEI P5 · DC · MARC21
                  </div>
                </div>

                <div>
                  <div className="text-xs uppercase tracking-wider text-stone-500 dark:text-stone-400">
                    Harvest Protocols
                  </div>
                  <div className="mt-1 text-lg font-serif font-semibold text-stone-900 dark:text-stone-100">
                    OAI-PMH 2.0 &amp; IIIF 3.0
                  </div>
                  <div className="text-xs text-stone-500 dark:text-stone-400">
                    Zotero COinS &amp; Schema.org Embedded
                  </div>
                </div>

                <div>
                  <div className="text-xs uppercase tracking-wider text-stone-500 dark:text-stone-400">
                    Reading Accessibility
                  </div>
                  <button
                    type="button"
                    onClick={() => setA11yOpen(true)}
                    className="mt-1 inline-flex items-center gap-1.5 text-lg font-serif font-semibold text-[#1E3A8A] dark:text-blue-400 hover:underline text-left"
                  >
                    <span>Display &amp; Script Controls</span>
                    <SlidersHorizontal className="w-4 h-4 shrink-0" aria-hidden="true" />
                  </button>
                  <div className="text-xs text-stone-500 dark:text-stone-400">
                    WCAG AAA Contrast · Devanāgarī · IAST
                  </div>
                </div>
              </div>
            </section>

            {/* Searchable & Faceted Digital Repository Catalog */}
            <section
              id="catalog-section"
              className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8"
              aria-labelledby="catalog-heading"
            >
              <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
                <div>
                  <p className="text-xs uppercase tracking-widest text-stone-500 dark:text-stone-400">
                    Primary Archival Holdings
                  </p>
                  <h2
                    id="catalog-heading"
                    className="mt-1 text-3xl font-serif font-semibold text-stone-950 dark:text-stone-50"
                  >
                    Scholarly Text Catalog
                  </h2>
                </div>

                {/* View Mode Toggle */}
                <div className="flex items-center gap-3">
                  <span className="text-xs text-stone-500 dark:text-stone-400 tabular-nums">
                    Showing {filteredRecords.length} of {IKS_CATALOG.length} records
                  </span>
                  <div
                    className="inline-flex items-center p-1 bg-stone-200/70 dark:bg-stone-800 rounded"
                    role="group"
                    aria-label="Catalog display layout"
                  >
                    <button
                      type="button"
                      onClick={() => setDisplayMode('grid')}
                      aria-pressed={displayMode === 'grid'}
                      aria-label="Gallery grid view"
                      className={`px-2.5 py-1.5 min-h-[36px] inline-flex items-center gap-1.5 text-xs font-medium rounded transition-colors ${
                        displayMode === 'grid'
                          ? 'bg-white dark:bg-stone-950 text-stone-900 dark:text-stone-100 shadow-sm'
                          : 'text-stone-600 dark:text-stone-400'
                      }`}
                    >
                      <LayoutGrid className="w-3.5 h-3.5" />
                      <span>Plates</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setDisplayMode('table')}
                      aria-pressed={displayMode === 'table'}
                      aria-label="Archival index table view"
                      className={`px-2.5 py-1.5 min-h-[36px] inline-flex items-center gap-1.5 text-xs font-medium rounded transition-colors ${
                        displayMode === 'table'
                          ? 'bg-white dark:bg-stone-950 text-stone-900 dark:text-stone-100 shadow-sm'
                          : 'text-stone-600 dark:text-stone-400'
                      }`}
                    >
                      <List className="w-3.5 h-3.5" />
                      <span>Index</span>
                    </button>
                  </div>
                </div>
              </div>

              {/* Faceted Search & Filter Bar */}
              <div className="p-4 sm:p-5 bg-[#F4F0E8] dark:bg-stone-900 border border-stone-200 dark:border-stone-800 space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-12 gap-3">
                  <div className="md:col-span-5 relative">
                    <label htmlFor="catalog-search" className="sr-only">
                      Search treatises by title, Sanskrit, author, accession number, or subject
                    </label>
                    <Search
                      className="w-4 h-4 text-stone-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                      aria-hidden="true"
                    />
                    <input
                      id="catalog-search"
                      type="search"
                      value={query}
                      onChange={(e) => setQuery(e.target.value)}
                      placeholder="Search title, Devanāgarī, IAST, author, DOI…"
                      className="w-full min-h-[44px] pl-10 pr-4 py-2 text-sm bg-white dark:bg-stone-950 border border-stone-300 dark:border-stone-700 rounded text-stone-900 dark:text-stone-100 placeholder:text-stone-400"
                    />
                  </div>

                  <div className="md:col-span-3">
                    <label htmlFor="filter-era" className="sr-only">
                      Filter by historical period
                    </label>
                    <select
                      id="filter-era"
                      value={activeEra}
                      onChange={(e) => setActiveEra(e.target.value)}
                      className="w-full min-h-[44px] px-3 py-2 text-sm bg-white dark:bg-stone-950 border border-stone-300 dark:border-stone-700 rounded text-stone-900 dark:text-stone-100"
                    >
                      <option value="all">All Historical Periods</option>
                      {availableEras.map((era) => (
                        <option key={era} value={era}>
                          {era}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="md:col-span-2">
                    <label htmlFor="filter-script" className="sr-only">
                      Filter by manuscript script
                    </label>
                    <select
                      id="filter-script"
                      value={activeScript}
                      onChange={(e) => setActiveScript(e.target.value)}
                      className="w-full min-h-[44px] px-3 py-2 text-sm bg-white dark:bg-stone-950 border border-stone-300 dark:border-stone-700 rounded text-stone-900 dark:text-stone-100"
                    >
                      <option value="all">All Scripts</option>
                      {availableScripts.map((script) => (
                        <option key={script} value={script}>
                          {script}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="md:col-span-2">
                    <label htmlFor="sort-order" className="sr-only">
                      Sort records
                    </label>
                    <select
                      id="sort-order"
                      value={sortBy}
                      onChange={(e) =>
                        setSortBy(e.target.value as 'chronological' | 'title' | 'accession')
                      }
                      className="w-full min-h-[44px] px-3 py-2 text-sm bg-white dark:bg-stone-950 border border-stone-300 dark:border-stone-700 rounded text-stone-900 dark:text-stone-100"
                    >
                      <option value="chronological">Chronological</option>
                      <option value="title">Title (A–Z)</option>
                      <option value="accession">Accession No.</option>
                    </select>
                  </div>
                </div>

                {/* Interactive Discipline Filter Tabs */}
                <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                  <div
                    className="flex items-center gap-1.5 overflow-x-auto pb-1"
                    role="tablist"
                    aria-label="Filter by IKS discipline"
                  >
                    <button
                      type="button"
                      role="tab"
                      aria-selected={activeDiscipline === 'all'}
                      onClick={() => setActiveDiscipline('all')}
                      className={`px-3 py-1.5 min-h-[38px] text-xs font-medium rounded transition-colors whitespace-nowrap shrink-0 ${
                        activeDiscipline === 'all'
                          ? 'bg-[#1E3A8A] text-white'
                          : 'bg-white dark:bg-stone-950 text-stone-700 dark:text-stone-300 border border-stone-200 dark:border-stone-800 hover:border-stone-400'
                      }`}
                    >
                      All Disciplines ({IKS_CATALOG.length})
                    </button>
                    {DISCIPLINES.map((disc) => {
                      const count = IKS_CATALOG.filter((r) => r.discipline === disc.id).length;
                      return (
                        <button
                          key={disc.id}
                          type="button"
                          role="tab"
                          aria-selected={activeDiscipline === disc.id}
                          onClick={() => setActiveDiscipline(disc.id)}
                          className={`px-3 py-1.5 min-h-[38px] text-xs font-medium rounded transition-colors whitespace-nowrap shrink-0 tabular-nums ${
                            activeDiscipline === disc.id
                              ? 'bg-[#1E3A8A] text-white'
                              : 'bg-white dark:bg-stone-950 text-stone-700 dark:text-stone-300 border border-stone-200 dark:border-stone-800 hover:border-stone-400'
                          }`}
                        >
                          {disc.label} ({count})
                        </button>
                      );
                    })}
                  </div>

                  <div className="flex items-center gap-3 shrink-0">
                    <button
                      type="button"
                      aria-pressed={fullTextOnly}
                      onClick={() => setFullTextOnly((prev) => !prev)}
                      className={`inline-flex items-center gap-1.5 px-3 py-1.5 min-h-[38px] text-xs font-medium rounded border transition-colors whitespace-nowrap shrink-0 tabular-nums ${
                        fullTextOnly
                          ? 'bg-[#1E3A8A] border-[#1E3A8A] text-white'
                          : 'bg-white dark:bg-stone-950 text-stone-700 dark:text-stone-300 border-stone-300 dark:border-stone-700 hover:border-[#1E3A8A]'
                      }`}
                    >
                      <BookOpen className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>Full-Text Books ({fullTextCount})</span>
                    </button>

                    {hasActiveFilters && (
                      <button
                        type="button"
                        onClick={() => {
                          setQuery('');
                          setActiveDiscipline('all');
                          setActiveEra('all');
                          setActiveScript('all');
                          setFullTextOnly(false);
                          announce('Cleared all catalog filters.');
                        }}
                        className="text-xs font-medium text-[#1E3A8A] dark:text-blue-400 hover:underline whitespace-nowrap shrink-0"
                      >
                        Reset Filters
                      </button>
                    )}
                  </div>
                </div>
              </div>

              {/* Empty Search State */}
              {filteredRecords.length === 0 ? (
                <div className="py-16 px-6 text-center border border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-900 space-y-3">
                  <p className="text-lg font-serif font-semibold text-stone-900 dark:text-stone-100">
                    No archival records match your current criteria.
                  </p>
                  <p className="text-sm text-stone-500 dark:text-stone-400">
                    Try searching without diacritics (for example, “Aryabhatiya”, “Lilavati”, “Chemistry”, “Susruta”, or “Sulbasutra”) or clearing active discipline filters.
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      setQuery('');
                      setActiveDiscipline('all');
                      setActiveEra('all');
                      setActiveScript('all');
                      setFullTextOnly(false);
                    }}
                    className="mt-2 px-4 py-2 min-h-[44px] text-xs font-medium bg-[#1E3A8A] text-white rounded hover:bg-[#172E6E]"
                  >
                    Show All {IKS_CATALOG.length} Archival Volumes
                  </button>
                </div>
              ) : displayMode === 'grid' ? (
                /* Curated Archival Plates Grid — Clean Unboxed Metadata, Zero Pills */
                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                  {filteredRecords.map((record) => {
                    const isSaved = savedIds.includes(record.id);
                    return (
                      <article
                        key={record.id}
                        className="group flex flex-col bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 transition-colors hover:border-stone-400 dark:hover:border-stone-600"
                      >
                        {/* Embedded OpenURL COinS per catalog entry for Zotero multi-item folder capture */}
                        <span
                          className="Z3988 sr-only"
                          title={toCOinS(record, origin)}
                          aria-hidden="true"
                        >
                          {record.titleIast}
                        </span>

                        <button
                          type="button"
                          onClick={() => navigateToRecord(record.id)}
                          className="block w-full aspect-[16/10] overflow-hidden border-b border-stone-200 dark:border-stone-800 text-left focus-visible:outline-none"
                        >
                          <ArchivalImage
                            src={record.imageUrl}
                            alt={record.imageCaption}
                            title={record.titleIast}
                            accessionNumber={record.accessionNumber}
                            diagramType={record.diagramType}
                            className="w-full h-full"
                            imgClassName="transition-transform duration-300 group-hover:scale-[1.02]"
                          />
                        </button>

                        <div className="p-5 sm:p-6 flex-1 flex flex-col justify-between gap-4">
                          <div className="space-y-2">
                            <div className="flex flex-wrap items-center gap-2 text-xs text-stone-500 dark:text-stone-400">
                              <span className="font-mono">{record.accessionNumber}</span>
                              <span aria-hidden="true">·</span>
                              <span>{record.disciplineLabel}</span>
                              <span aria-hidden="true">·</span>
                              <span className="tabular-nums">{record.dateLabel}</span>
                              {record.fullTextBook && (
                                <>
                                  <span aria-hidden="true">·</span>
                                  <span className="font-medium text-[#1E3A8A] dark:text-blue-400">
                                    Full-Text Book
                                  </span>
                                </>
                              )}
                            </div>

                            <h3 className="text-2xl font-serif font-semibold text-stone-950 dark:text-stone-50 leading-snug">
                              <button
                                type="button"
                                onClick={() => navigateToRecord(record.id)}
                                className="text-left hover:text-[#1E3A8A] dark:hover:text-blue-400 transition-colors"
                              >
                                {record.titleIast}
                              </button>
                            </h3>

                            {prefs.defaultShowDevanagari && (
                              <div
                                lang="sa"
                                className="font-devanagari text-base text-stone-600 dark:text-stone-400"
                              >
                                {record.titleDevanagari}
                              </div>
                            )}

                            <p className="text-sm text-stone-700 dark:text-stone-300 font-medium">
                              {record.author}
                            </p>

                            <p className="text-sm leading-relaxed text-stone-600 dark:text-stone-400 line-clamp-3">
                              {record.abstract}
                            </p>
                          </div>

                          <div className="pt-4 border-t border-stone-200 dark:border-stone-800 flex flex-wrap items-center justify-between gap-3">
                            <div className="text-xs text-stone-500 dark:text-stone-400 truncate max-w-[230px]">
                              {record.witness.material} · {record.witness.script}
                            </div>

                            <div className="flex items-center gap-2">
                              <button
                                type="button"
                                onClick={() => toggleSaved(record.id)}
                                aria-pressed={isSaved}
                                aria-label={
                                  isSaved
                                    ? `Remove ${record.titleIast} from Export Basket`
                                    : `Save ${record.titleIast} to Export Basket`
                                }
                                className={`p-2 min-w-[40px] min-h-[40px] inline-flex items-center justify-center rounded border transition-colors ${
                                  isSaved
                                    ? 'border-[#1E3A8A] bg-[#1E3A8A] text-white'
                                    : 'border-stone-200 dark:border-stone-700 text-stone-600 dark:text-stone-400 hover:border-stone-500'
                                }`}
                              >
                                {isSaved ? (
                                  <BookmarkCheck className="w-4 h-4" />
                                ) : (
                                  <Bookmark className="w-4 h-4" />
                                )}
                              </button>

                              <button
                                type="button"
                                onClick={() => navigateToRecord(record.id)}
                                className="inline-flex items-center gap-1.5 px-3.5 py-2 min-h-[40px] text-xs font-medium text-[#1E3A8A] dark:text-blue-300 border border-[#1E3A8A]/30 dark:border-blue-400/30 rounded hover:bg-[#1E3A8A] hover:text-white transition-colors whitespace-nowrap shrink-0"
                              >
                                <span>{record.fullTextBook ? 'Read Full Book' : 'Inspect Edition'}</span>
                                <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                              </button>
                            </div>
                          </div>
                        </div>
                      </article>
                    );
                  })}
                </div>
              ) : (
                /* Compact Archival Index Table with Tabular Numerals */
                <div className="border border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-900 overflow-x-auto">
                  <table className="w-full text-left border-collapse min-w-[780px]">
                    <thead>
                      <tr className="border-b border-stone-200 dark:border-stone-800 bg-[#F4F0E8] dark:bg-stone-950 text-xs uppercase tracking-wider text-stone-600 dark:text-stone-400">
                        <th className="py-3.5 px-4 font-medium">Accession</th>
                        <th className="py-3.5 px-4 font-medium">Treatise</th>
                        <th className="py-3.5 px-4 font-medium">Author</th>
                        <th className="py-3.5 px-4 font-medium">Date</th>
                        <th className="py-3.5 px-4 font-medium">Discipline</th>
                        <th className="py-3.5 px-4 font-medium">Witness</th>
                        <th className="py-3.5 px-4 font-medium text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-stone-200 dark:divide-stone-800 text-sm">
                      {filteredRecords.map((record) => {
                        const isSaved = savedIds.includes(record.id);
                        return (
                          <tr
                            key={record.id}
                            className="hover:bg-stone-50/70 dark:hover:bg-stone-800/40 transition-colors"
                          >
                            <td className="py-3.5 px-4 font-mono text-xs text-stone-500 dark:text-stone-400 whitespace-nowrap tabular-nums">
                              {record.accessionNumber}
                              <span
                                className="Z3988 sr-only"
                                title={toCOinS(record, origin)}
                                aria-hidden="true"
                              >
                                {record.titleIast}
                              </span>
                            </td>
                            <td className="py-3.5 px-4">
                              <button
                                type="button"
                                onClick={() => navigateToRecord(record.id)}
                                className="text-left font-serif font-semibold text-base text-stone-950 dark:text-stone-100 hover:text-[#1E3A8A] dark:hover:text-blue-400"
                              >
                                {record.titleIast}
                              </button>
                              {prefs.defaultShowDevanagari && (
                                <div
                                  lang="sa"
                                  className="font-devanagari text-xs text-stone-500 dark:text-stone-400"
                                >
                                  {record.titleDevanagari}
                                </div>
                              )}
                            </td>
                            <td className="py-3.5 px-4 text-stone-700 dark:text-stone-300">
                              {record.author}
                            </td>
                            <td className="py-3.5 px-4 text-stone-600 dark:text-stone-400 whitespace-nowrap tabular-nums">
                              {record.dateLabel}
                            </td>
                            <td className="py-3.5 px-4 text-stone-600 dark:text-stone-400 whitespace-nowrap">
                              {record.disciplineLabel}
                            </td>
                            <td className="py-3.5 px-4 text-xs text-stone-500 dark:text-stone-400 whitespace-nowrap tabular-nums">
                              {record.witness.script} · {record.witness.folioCount} ff.
                            </td>
                            <td className="py-3.5 px-4 text-right whitespace-nowrap">
                              <div className="inline-flex items-center gap-3">
                                <button
                                  type="button"
                                  onClick={() => toggleSaved(record.id)}
                                  className="text-xs text-stone-600 dark:text-stone-400 hover:text-[#1E3A8A] dark:hover:text-blue-400"
                                >
                                  {isSaved ? 'Saved' : 'Save'}
                                </button>
                                <button
                                  type="button"
                                  onClick={() => navigateToRecord(record.id)}
                                  className="text-xs font-medium text-[#1E3A8A] dark:text-blue-400 hover:underline"
                                >
                                  {record.fullTextBook ? 'Read Book' : 'Inspect'}
                                </button>
                              </div>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              )}
            </section>

            {/* Editorial Curatorial Index of IKS Scientific Disciplines */}
            <section
              id="disciplines-section"
              className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-14 border-t border-stone-200 dark:border-stone-800 space-y-8"
              aria-labelledby="disciplines-heading"
            >
              <div className="max-w-2xl">
                <p className="text-xs uppercase tracking-widest text-stone-500 dark:text-stone-400">
                  OAI-PMH Subject Taxonomy (setSpec)
                </p>
                <h2
                  id="disciplines-heading"
                  className="mt-1 text-3xl font-serif font-semibold text-stone-950 dark:text-stone-50"
                >
                  Scientific Domains in Indian Knowledge Systems
                </h2>
              </div>

              <div className="divide-y divide-stone-200 dark:divide-stone-800 border-y border-stone-200 dark:border-stone-800">
                {DISCIPLINES.map((disc, index) => {
                  const count = IKS_CATALOG.filter((r) => r.discipline === disc.id).length;
                  return (
                    <div
                      key={disc.id}
                      className="py-6 grid grid-cols-1 md:grid-cols-12 gap-4 md:gap-8 items-baseline"
                    >
                      <div className="md:col-span-4">
                        <div className="text-xs font-mono text-stone-500 dark:text-stone-400 tabular-nums">
                          {String(index + 1).padStart(2, '0')} · setSpec: {disc.id}
                        </div>
                        <h3 className="mt-1 text-xl font-serif font-semibold text-stone-900 dark:text-stone-100">
                          {disc.label}
                        </h3>
                        <div
                          lang="sa"
                          className="font-devanagari text-sm text-stone-500 dark:text-stone-400"
                        >
                          {disc.sanskrit}
                        </div>
                      </div>

                      <p className="md:col-span-6 text-sm leading-relaxed text-stone-600 dark:text-stone-400">
                        {disc.description}
                      </p>

                      <div className="md:col-span-2 md:text-right">
                        <button
                          type="button"
                          onClick={() => {
                            setActiveDiscipline(disc.id);
                            document
                              .getElementById('catalog-section')
                              ?.scrollIntoView({ behavior: 'smooth' });
                            announce(`Filtered catalog to ${disc.label} (${count} records).`);
                          }}
                          className="inline-flex items-center gap-1.5 text-xs font-medium text-[#1E3A8A] dark:text-blue-400 hover:underline min-h-[36px] whitespace-nowrap tabular-nums"
                        >
                          <span>
                            View {count} {count === 1 ? 'Text' : 'Texts'}
                          </span>
                          <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </section>
          </>
        )}
      </main>

      {/* Quiet Institutional Footer */}
      <footer className="border-t border-stone-200 dark:border-stone-800 bg-[#F4F0E8] dark:bg-stone-950">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8 text-sm">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-8">
            <div className="md:col-span-5 space-y-3">
              <div className="inline-flex items-center gap-3">
                <img
                  src="/logo-emblem.png"
                  alt="Bhāratīya-Vijñāna-Kośa emblem"
                  className="h-11 w-auto object-contain shrink-0"
                />
                <div>
                  <div className="font-serif text-xl font-bold text-stone-900 dark:text-stone-100 leading-tight">
                    Bhāratīya-Vijñāna-Kośa
                  </div>
                  <div className="text-[11px] uppercase tracking-wider text-stone-500 dark:text-stone-400">
                    Indian Knowledge Systems · Open Archival Collection
                  </div>
                </div>
              </div>
              <p className="text-xs leading-relaxed text-stone-600 dark:text-stone-400 max-w-sm">
                Open digital repository for the Texts of Indian Science and Technology in Indian Knowledge Systems (IKS). {REPOSITORY_INFO.rightsStatement}
              </p>
            </div>

            <div className="md:col-span-4 space-y-2">
              <div className="text-xs font-medium uppercase tracking-wider text-stone-500 dark:text-stone-400">
                Machine-Readable Endpoints
              </div>
              <ul className="space-y-1.5 text-xs font-mono">
                <li>
                  <a
                    href="/api/oai?verb=Identify"
                    target="_blank"
                    rel="noreferrer"
                    className="text-stone-700 dark:text-stone-300 hover:text-[#1E3A8A] dark:hover:text-blue-400 hover:underline"
                  >
                    /api/oai?verb=Identify (OAI-PMH 2.0)
                  </a>
                </li>
                <li>
                  <a
                    href="/api/iiif/collection.json"
                    target="_blank"
                    rel="noreferrer"
                    className="text-stone-700 dark:text-stone-300 hover:text-[#1E3A8A] dark:hover:text-blue-400 hover:underline"
                  >
                    /api/iiif/collection.json (IIIF 3.0)
                  </a>
                </li>
                <li>
                  <a
                    href="/api/catalog/export/bibtex?download=1"
                    className="text-stone-700 dark:text-stone-300 hover:text-[#1E3A8A] dark:hover:text-blue-400 hover:underline"
                  >
                    /api/catalog/export/bibtex (Full Corpus .bib)
                  </a>
                </li>
              </ul>
            </div>

            <div className="md:col-span-3 space-y-2">
              <div className="text-xs font-medium uppercase tracking-wider text-stone-500 dark:text-stone-400">
                Repository Actions
              </div>
              <div className="flex flex-col items-start gap-1.5 text-xs">
                <button
                  type="button"
                  onClick={navigateToStandards}
                  className="text-stone-700 dark:text-stone-300 hover:text-[#1E3A8A] dark:hover:text-blue-400 hover:underline"
                >
                  Open Interoperability Workbench
                </button>
                <button
                  type="button"
                  onClick={() => setA11yOpen(true)}
                  className="text-stone-700 dark:text-stone-300 hover:text-[#1E3A8A] dark:hover:text-blue-400 hover:underline"
                >
                  Accessibility &amp; Script Settings
                </button>
                <button
                  type="button"
                  onClick={() => setBasketOpen(true)}
                  className="text-stone-700 dark:text-stone-300 hover:text-[#1E3A8A] dark:hover:text-blue-400 hover:underline"
                >
                  Batch Export Reading List
                </button>
              </div>
            </div>
          </div>

          {/* Curatorial & Engineering Attribution */}
          <div className="pt-6 border-t border-stone-200 dark:border-stone-800 space-y-1">
            <p className="text-xs font-medium text-stone-800 dark:text-stone-200">
              Designed and made by Buddhodev Ghosh
            </p>
            <p className="text-xs leading-relaxed text-stone-600 dark:text-stone-400">
              Doctoral Candidate, Sustainable Technologies Lab, Centre for Rural Development and Technology (CRDT), IIT Indore · Former Project Associate, TKDL Unit, Council of Scientific and Industrial Research (CSIR), New Delhi · Alumnus of IIT Bombay and Ramakrishna Mission Vivekananda University (RKMVERI), Belur Math.
            </p>
          </div>
        </div>
      </footer>

      {/* Reading List & Batch Export Drawer */}
      <ReadingListDrawer
        open={basketOpen}
        savedIds={savedIds}
        onClose={() => setBasketOpen(false)}
        onRemove={toggleSaved}
        onClear={() => {
          setSavedIds([]);
          announce('Cleared all records from Export Basket.');
        }}
        onAddAll={() => {
          setSavedIds(IKS_CATALOG.map((r) => r.id));
          announce(`Added all ${IKS_CATALOG.length} catalog records to Export Basket.`);
        }}
        onSelectRecord={navigateToRecord}
        onAnnounce={announce}
      />

      {/* Reading & Accessibility Preferences Modal */}
      <AccessibilityDrawer
        open={a11yOpen}
        theme={prefs.theme}
        fontScale={prefs.fontScale}
        defaultShowDevanagari={prefs.defaultShowDevanagari}
        onThemeChange={(theme) => setPrefs((p) => ({ ...p, theme }))}
        onFontScaleChange={(fontScale) => setPrefs((p) => ({ ...p, fontScale }))}
        onDevanagariChange={(defaultShowDevanagari) =>
          setPrefs((p) => ({ ...p, defaultShowDevanagari }))
        }
        onClose={() => setA11yOpen(false)}
      />

      {/* Subtle Transient Feedback Toast */}
      {toastMessage && (
        <div
          role="status"
          className="fixed bottom-5 right-5 z-50 px-4 py-2.5 bg-stone-900 dark:bg-stone-100 text-stone-50 dark:text-stone-900 text-xs font-medium rounded shadow-lg max-w-xs"
        >
          {toastMessage}
        </div>
      )}
    </div>
  );
}
