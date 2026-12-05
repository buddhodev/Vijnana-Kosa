import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import type { User } from 'firebase/auth';
import {
  ArrowRight,
  Bookmark,
  BookmarkCheck,
  BookOpen,
  Check,
  ChevronDown,
  ChevronUp,
  Compass,
  FlaskConical,
  GitBranch,
  Globe,
  HeartPulse,
  Landmark,
  LayoutGrid,
  Link2,
  List,
  LogIn,
  LogOut,
  Menu,
  Search,
  SlidersHorizontal,
  Sprout,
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
import {
  saveUserPreferences,
  signInWithGoogle,
  signOutUser,
  subscribeAuthState,
  subscribeUserPreferences,
  ViewMode,
} from './lib/firebase';
import {
  isFullTextIndexReady,
  preloadAllFullTexts,
  runUniversalSearchSync,
  SearchHit,
  subscribeFullTextIndexUpdates,
  UniversalSearchResult,
} from './lib/universalSearch';
import { useDocumentMetadata } from './hooks/useDocumentMetadata';
import { ArchivalImage } from './components/ArchivalImage';
import { TextDetailView } from './components/TextDetailView';
import { StandardsWorkbench } from './components/StandardsWorkbench';
import { ReadingListDrawer } from './components/ReadingListDrawer';
import { KnowledgeTreeView } from './components/KnowledgeTreeView';
import { UniversalSearchModal, UniversalSearchResults } from './components/UniversalSearchPanel';
import {
  AccessibilityDrawer,
  FontScalePreference,
  ThemePreference,
} from './components/AccessibilityDrawer';
import { AnuvadaLanguage, DEFAULT_ANUVADA_LANGUAGE } from './lib/translationService';
import logoEmblem from './assets/images/logo-emblem.png';

type AppView = 'home' | 'tree' | 'catalog' | 'detail' | 'standards';
type CatalogDisplayMode = 'grid' | 'table';

const STORAGE_BASKET_KEY = 'bvk_reading_basket_v1';
const STORAGE_PREFS_KEY = 'bvk_reader_prefs_v1';
const STORAGE_VIEWMODE_KEY = 'bvk_view_mode_v1';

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

function readInitialViewMode(): ViewMode {
  try {
    const raw = localStorage.getItem(STORAGE_VIEWMODE_KEY);
    if (raw === 'scholarly' || raw === 'simple') return raw;
  } catch {
    // Ignore storage errors
  }
  return 'simple';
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

function readRouteFromUrl(): {
  view: AppView;
  textId: string | null;
  discipline: DisciplineId | 'all';
} {
  const params = new URLSearchParams(window.location.search);
  const textId = params.get('text');
  if (textId && IKS_CATALOG.some((r) => r.id === textId)) {
    return { view: 'detail', textId, discipline: 'all' };
  }
  const v = params.get('view');
  if (v === 'standards') {
    return { view: 'standards', textId: null, discipline: 'all' };
  }
  if (v === 'catalog') {
    return { view: 'catalog', textId: null, discipline: 'all' };
  }
  if (v === 'tree') {
    const rawD = params.get('discipline');
    const normalizedD = rawD === 'krishi-vrksayurveda' ? 'krishi-vrsti' : rawD;
    const validDisc = DISCIPLINES.find((item) => item.id === normalizedD)?.id ?? 'all';
    return { view: 'tree', textId: null, discipline: validDisc };
  }
  return { view: 'home', textId: null, discipline: 'all' };
}

function DisciplineIcon({ id }: { id: DisciplineId }) {
  switch (id) {
    case 'ganita-jyotisa':
      return <Compass className="w-5 h-5" aria-hidden="true" />;
    case 'ayurveda':
      return <HeartPulse className="w-5 h-5" aria-hidden="true" />;
    case 'rasayana':
      return <FlaskConical className="w-5 h-5" aria-hidden="true" />;
    case 'silpa-yantra':
      return <Landmark className="w-5 h-5" aria-hidden="true" />;
    case 'krishi-vrsti':
      return <Sprout className="w-5 h-5" aria-hidden="true" />;
  }
}

export default function App() {
  const initialRoute = useMemo(() => readRouteFromUrl(), []);
  const [view, setView] = useState<AppView>(initialRoute.view);
  const [previousView, setPreviousView] = useState<'home' | 'tree' | 'catalog'>('tree');
  const [selectedId, setSelectedId] = useState<string | null>(initialRoute.textId);
  const [detailSearchQuery, setDetailSearchQuery] = useState<string>('');
  const [treeDiscipline, setTreeDiscipline] = useState<DisciplineId | 'all'>(
    initialRoute.discipline
  );

  // Reading Version (Simple vs Scholarly) + Firebase Auth
  const [viewMode, setViewMode] = useState<ViewMode>(readInitialViewMode);
  const [user, setUser] = useState<User | null>(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [authBusy, setAuthBusy] = useState(false);

  // Homepage Inline Universal All-Book Search
  const [homeQuery, setHomeQuery] = useState('');
  const [homeSearching, setHomeSearching] = useState(false);
  const [homeSearchResult, setHomeSearchResult] = useState<UniversalSearchResult | null>(null);

  // Catalog Filters (Full Catalog View)
  const [query, setQuery] = useState('');
  const [activeDiscipline, setActiveDiscipline] = useState<DisciplineId | 'all'>('all');
  const [activeEra, setActiveEra] = useState<string>('all');
  const [activeScript, setActiveScript] = useState<string>('all');
  const [sortBy, setSortBy] = useState<'chronological' | 'title' | 'accession'>('chronological');
  const [displayMode, setDisplayMode] = useState<CatalogDisplayMode>('grid');

  // Persistent Reading Basket, Reader Accessibility Preferences & Universal Anuvāda Language (English default)
  const [savedIds, setSavedIds] = useState<string[]>(readInitialBasket);
  const [prefs, setPrefs] = useState<ReaderPrefs>(readInitialPrefs);
  const [anuvadaLang, setAnuvadaLang] = useState<AnuvadaLanguage>(DEFAULT_ANUVADA_LANGUAGE);

  // Overlays & Optional Drawers
  const [universalSearchOpen, setUniversalSearchOpen] = useState(false);
  const [basketOpen, setBasketOpen] = useState(false);
  const [a11yOpen, setA11yOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [endpointsPanelOpen, setEndpointsPanelOpen] = useState(false);
  const [liveStatus, setLiveStatus] = useState('');
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [copiedCitationId, setCopiedCitationId] = useState<string | null>(null);

  const isHydratingFromCloudRef = useRef(false);
  const cloudReadyRef = useRef(false);

  const activeRecord: IksTextRecord | null = useMemo(
    () => (view === 'detail' && selectedId ? IKS_CATALOG.find((r) => r.id === selectedId) ?? null : null),
    [view, selectedId]
  );

  // Dynamically synchronize <head> scholarly metadata (Highwire Press, DC, OpenGraph, JSON-LD)
  useDocumentMetadata(activeRecord);

  const announce = useCallback((msg: string) => {
    setLiveStatus(msg);
    setToastMessage(msg);
  }, []);

  useEffect(() => {
    if (!toastMessage) return;
    const timer = window.setTimeout(() => setToastMessage(null), 2800);
    return () => window.clearTimeout(timer);
  }, [toastMessage]);

  // Sync theme, font scale & viewMode locally
  useEffect(() => {
    const html = document.documentElement;
    html.classList.toggle('dark', prefs.theme === 'dark');
    html.classList.toggle('high-contrast', prefs.theme === 'high-contrast');
    html.setAttribute('data-font-scale', prefs.fontScale);
    try {
      localStorage.setItem(STORAGE_PREFS_KEY, JSON.stringify(prefs));
    } catch {
      // Ignore storage errors
    }
  }, [prefs]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_VIEWMODE_KEY, viewMode);
    } catch {
      // Ignore storage errors
    }
  }, [viewMode]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_BASKET_KEY, JSON.stringify(savedIds));
    } catch {
      // Ignore storage errors
    }
  }, [savedIds]);

  // Firebase Auth listener
  useEffect(() => {
    const unsub = subscribeAuthState((nextUser) => {
      setUser(nextUser);
      setAuthLoading(false);
      if (!nextUser) {
        cloudReadyRef.current = false;
      }
    });
    return () => unsub();
  }, []);

  // Firestore real-time preference sync for signed-in users
  useEffect(() => {
    if (!user) return;
    cloudReadyRef.current = false;
    const unsub = subscribeUserPreferences(
      user.uid,
      (cloudPrefs) => {
        if (cloudPrefs) {
          isHydratingFromCloudRef.current = true;
          setViewMode(cloudPrefs.viewMode);
          setSavedIds(cloudPrefs.savedTextIds);
          setPrefs({
            theme: cloudPrefs.theme,
            fontScale: cloudPrefs.fontScale,
            defaultShowDevanagari: cloudPrefs.defaultShowDevanagari,
          });
          cloudReadyRef.current = true;
          window.setTimeout(() => {
            isHydratingFromCloudRef.current = false;
          }, 80);
        } else {
          cloudReadyRef.current = true;
          void saveUserPreferences(user.uid, {
            viewMode,
            savedTextIds: savedIds,
            theme: prefs.theme,
            fontScale: prefs.fontScale,
            defaultShowDevanagari: prefs.defaultShowDevanagari,
          }).catch(() => {
            // Handled inside saveUserPreferences
          });
        }
      },
      () => {
        announce('Signed in locally; cloud preference sync unavailable.');
      }
    );
    return () => unsub();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user]);

  // Persist user preference updates to Firestore when signed in
  useEffect(() => {
    if (!user || !cloudReadyRef.current || isHydratingFromCloudRef.current) return;
    const timer = window.setTimeout(() => {
      void saveUserPreferences(user.uid, {
        viewMode,
        savedTextIds: savedIds,
        theme: prefs.theme,
        fontScale: prefs.fontScale,
        defaultShowDevanagari: prefs.defaultShowDevanagari,
      }).catch(() => {
        // Logged by handleFirestoreError
      });
    }, 350);
    return () => window.clearTimeout(timer);
  }, [user, viewMode, savedIds, prefs]);

  // Gently pre-warm full-text search index during browser idle time so first search is instant
  useEffect(() => {
    const timer = window.setTimeout(() => {
      void preloadAllFullTexts();
    }, 1800);
    return () => window.clearTimeout(timer);
  }, []);

  // Instant Two-Phase Homepage All-Book Multi-Language Search (zero-wait catalog + live full-text upgrade)
  useEffect(() => {
    const trimmed = homeQuery.trim();
    if (!trimmed) {
      setHomeSearchResult(null);
      setHomeSearching(false);
      return;
    }

    let cancelled = false;
    const timer = window.setTimeout(() => {
      if (cancelled) return;
      const instant = runUniversalSearchSync(trimmed);
      setHomeSearchResult(instant);
      setHomeSearching(!instant.fullTextsLoaded && instant.exactMatches.length === 0 && instant.contextMatches.length === 0);
      if (!isFullTextIndexReady()) {
        void preloadAllFullTexts();
      }
    }, 45);

    const unsubscribe = subscribeFullTextIndexUpdates(() => {
      if (cancelled) return;
      const updated = runUniversalSearchSync(trimmed);
      setHomeSearchResult(updated);
      setHomeSearching(false);
    });

    return () => {
      cancelled = true;
      window.clearTimeout(timer);
      unsubscribe();
    };
  }, [homeQuery]);

  // Browser back/forward navigation support
  useEffect(() => {
    const onPopState = () => {
      const next = readRouteFromUrl();
      setView(next.view);
      setSelectedId(next.textId);
      setTreeDiscipline(next.discipline);
      window.scrollTo({ top: 0 });
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  // Keyboard shortcut: '/' or Cmd/Ctrl+K opens Universal Search
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setUniversalSearchOpen(true);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  const handleSignIn = async () => {
    if (authBusy) return;
    setAuthBusy(true);
    try {
      const signedIn = await signInWithGoogle();
      announce(`Signed in as ${signedIn.displayName ?? signedIn.email ?? 'Reader'}.`);
    } catch (err) {
      const msg = err instanceof Error ? err.message : '';
      if (!msg.includes('popup-closed-by-user')) {
        announce('Sign-in was not completed. Please try again.');
      }
    } finally {
      setAuthBusy(false);
    }
  };

  const handleSignOut = async () => {
    if (authBusy) return;
    setAuthBusy(true);
    try {
      await signOutUser();
      announce('Signed out.');
    } finally {
      setAuthBusy(false);
    }
  };

  const handleChangeViewMode = (mode: ViewMode) => {
    setViewMode(mode);
    announce(
      mode === 'scholarly'
        ? 'Switched to Scholarly Version (citations, persistent IDs & metadata).'
        : 'Switched to Simple Version (clean, distraction-free reading).'
    );
  };

  const navigateToHome = () => {
    setView('home');
    setSelectedId(null);
    setDetailSearchQuery('');
    setMobileMenuOpen(false);
    window.history.pushState({}, '', window.location.pathname);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const navigateToTree = (discipline: DisciplineId | 'all' = 'all') => {
    setTreeDiscipline(discipline);
    setView('tree');
    setSelectedId(null);
    setDetailSearchQuery('');
    setMobileMenuOpen(false);
    const params =
      discipline === 'all'
        ? '?view=tree'
        : `?view=tree&discipline=${encodeURIComponent(discipline)}`;
    window.history.pushState({}, '', `${window.location.pathname}${params}`);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const navigateToCatalog = (discipline?: DisciplineId | 'all') => {
    if (discipline) setActiveDiscipline(discipline);
    setView('catalog');
    setSelectedId(null);
    setDetailSearchQuery('');
    setMobileMenuOpen(false);
    window.history.pushState({}, '', `${window.location.pathname}?view=catalog`);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const navigateToRecord = (id: string, jumpQuery = '') => {
    if (view === 'home' || view === 'tree' || view === 'catalog') {
      setPreviousView(view);
    }
    setSelectedId(id);
    setDetailSearchQuery(jumpQuery);
    setView('detail');
    setMobileMenuOpen(false);
    window.history.pushState({}, '', `${window.location.pathname}?text=${encodeURIComponent(id)}`);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const navigateToStandards = () => {
    setView('standards');
    setSelectedId(null);
    setEndpointsPanelOpen(false);
    setMobileMenuOpen(false);
    window.history.pushState({}, '', `${window.location.pathname}?view=standards`);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleOpenSearchHit = (hit: SearchHit) => {
    navigateToRecord(hit.record.id, hit.jumpQuery ?? '');
    if (hit.jumpQuery) {
      window.setTimeout(() => {
        document.getElementById('full-text-reader')?.scrollIntoView({ behavior: 'smooth' });
      }, 120);
    }
  };

  const toggleSaved = (id: string) => {
    setSavedIds((prev) => {
      const exists = prev.includes(id);
      const record = IKS_CATALOG.find((r) => r.id === id);
      if (exists) {
        announce(`Removed ${record?.titleIast ?? 'text'} from saved list.`);
        return prev.filter((item) => item !== id);
      }
      announce(`Saved ${record?.titleIast ?? 'text'}.`);
      return [...prev, id];
    });
  };

  const copyCitationLink = async (record: IksTextRecord) => {
    const base =
      typeof window !== 'undefined'
        ? window.location.origin
        : 'https://bharatiyavijnanakosa.iks-archive.org';
    const permalink = `${base}/?text=${record.id}`;
    const citationTarget = record.identifiers.doi
      ? `${permalink} (https://doi.org/${record.identifiers.doi})`
      : permalink;

    let copied = false;
    try {
      await navigator.clipboard.writeText(permalink);
      copied = true;
    } catch {
      try {
        const ta = document.createElement('textarea');
        ta.value = permalink;
        ta.setAttribute('readonly', '');
        ta.style.position = 'fixed';
        ta.style.opacity = '0';
        document.body.appendChild(ta);
        ta.select();
        copied = document.execCommand('copy');
        ta.remove();
      } catch {
        copied = false;
      }
    }

    if (copied) {
      setCopiedCitationId(record.id);
      announce(`Copied citation link for ${record.titleIast}: ${citationTarget}`);
      window.setTimeout(() => {
        setCopiedCitationId((current) => (current === record.id ? null : current));
      }, 2200);
    } else {
      announce(`Permanent link: ${permalink}`);
    }
  };

  const availableScripts = useMemo(
    () => Array.from(new Set(IKS_CATALOG.map((r) => r.witness.script))).sort(),
    []
  );

  const availableEras = useMemo(
    () => Array.from(new Set(IKS_CATALOG.map((r) => r.era))),
    []
  );

  const filteredRecords = useMemo(() => {
    const q = normalizeForSearch(query);
    const list = IKS_CATALOG.filter((item) => {
      if (activeDiscipline !== 'all' && item.discipline !== activeDiscipline) return false;
      if (activeEra !== 'all' && item.era !== activeEra) return false;
      if (activeScript !== 'all' && item.witness.script !== activeScript) return false;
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
  }, [query, activeDiscipline, activeEra, activeScript, sortBy]);

  const hasActiveFilters =
    query.trim().length > 0 ||
    activeDiscipline !== 'all' ||
    activeEra !== 'all' ||
    activeScript !== 'all';

  const origin = typeof window !== 'undefined' ? window.location.origin : '';

  const detailBackHandler = () => {
    if (previousView === 'catalog') {
      navigateToCatalog();
    } else if (previousView === 'tree') {
      navigateToTree(treeDiscipline);
    } else {
      navigateToHome();
    }
  };

  const detailBackLabel =
    previousView === 'catalog'
      ? 'Return to Full Catalog'
      : previousView === 'tree'
        ? 'Return to Knowledge Tree'
        : 'Return to Home';

  return (
    <div className="min-h-screen flex flex-col bg-[#F8F9FA] dark:bg-[#121417] text-[#181A1F] dark:text-stone-100 transition-colors">
      {/* WCAG Skip to Main Content */}
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-[60] focus:px-4 focus:py-2 focus:bg-[#003B71] focus:text-white focus:text-sm focus:font-medium focus:rounded"
      >
        Skip to main content
      </a>

      {/* Accessible Live Region */}
      <div className="sr-only" role="status" aria-live="polite" aria-atomic="true">
        {liveStatus}
      </div>

      {/* Clean Single-Row Top Bar with 3-Color Logo & IIT Indore Signature Hairline */}
      <header className="sticky top-0 z-40 bg-[#F8F9FA]/95 dark:bg-[#121417]/95 backdrop-blur-sm border-b border-[#E2E5E9] dark:border-[#2E333C]">
        <div
          className="h-[3px] w-full bg-gradient-to-r from-[#E0A82E] via-[#003B71] to-[#2E6B24]"
          aria-hidden="true"
        />
        <div className="max-w-6xl mx-auto h-16 px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-4">
          {/* Zone 1: Bundled High-Visibility Emblem + Brand Wordmark */}
          <a
            href="/"
            onClick={(e) => {
              e.preventDefault();
              navigateToHome();
            }}
            className="inline-flex items-center gap-3 font-serif text-base sm:text-lg lg:text-xl font-bold tracking-tight text-[#003B71] dark:text-[#F3F4F6] whitespace-nowrap shrink-0"
          >
            <img
              src={logoEmblem}
              alt="Bhāratīya-Vijñāna-Kośa emblem"
              className="h-10 sm:h-11 w-auto object-contain shrink-0 drop-shadow-[0_1px_1px_rgba(0,0,0,0.08)]"
            />
            <span className="flex flex-col leading-none">
              <span>Bhāratīya-Vijñāna-Kośa</span>
              <span className="hidden sm:block text-[10px] font-sans font-medium uppercase tracking-[0.16em] text-[#8A5A00] dark:text-[#F2C94C] mt-0.5">
                Indian Science &amp; Technology
              </span>
            </span>
          </a>

          {/* Zone 2: Minimal Primary Nav + Universal Search Button */}
          <nav
            className="hidden lg:flex items-center gap-6 text-sm font-medium text-stone-700 dark:text-stone-300"
            aria-label="Primary repository navigation"
          >
            <button
              type="button"
              onClick={navigateToHome}
              className={`py-1 border-b-2 transition-colors whitespace-nowrap shrink-0 ${
                view === 'home'
                  ? 'border-[#003B71] text-[#003B71] dark:border-[#7EB3E6] dark:text-[#7EB3E6]'
                  : 'border-transparent hover:text-[#003B71] dark:hover:text-[#7EB3E6]'
              }`}
            >
              Home
            </button>
            <button
              type="button"
              onClick={() => navigateToTree('all')}
              className={`py-1 border-b-2 transition-colors whitespace-nowrap shrink-0 ${
                view === 'tree'
                  ? 'border-[#003B71] text-[#003B71] dark:border-[#7EB3E6] dark:text-[#7EB3E6]'
                  : 'border-transparent hover:text-[#003B71] dark:hover:text-[#7EB3E6]'
              }`}
            >
              Knowledge Tree
            </button>
            <button
              type="button"
              onClick={() => navigateToCatalog()}
              className={`py-1 border-b-2 transition-colors whitespace-nowrap shrink-0 ${
                view === 'catalog'
                  ? 'border-[#003B71] text-[#003B71] dark:border-[#7EB3E6] dark:text-[#7EB3E6]'
                  : 'border-transparent hover:text-[#003B71] dark:hover:text-[#7EB3E6]'
              }`}
            >
              Catalog
            </button>
            <button
              type="button"
              onClick={() => setUniversalSearchOpen(true)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 min-h-[36px] text-xs font-medium border border-[#D1D5DB] dark:border-[#2E333C] bg-white dark:bg-[#1B1E23] text-[#181A1F] dark:text-stone-200 rounded hover:border-[#003B71] hover:text-[#003B71] dark:hover:border-[#7EB3E6] dark:hover:text-[#7EB3E6] transition-colors whitespace-nowrap shrink-0"
            >
              <Search className="w-3.5 h-3.5 text-[#003B71] dark:text-[#7EB3E6]" aria-hidden="true" />
              <span>Universal Search</span>
            </button>
          </nav>

          {/* Zone 3: Simple/Scholarly Version Toggle + Sign In + Mobile Trigger */}
          <div className="flex items-center gap-2 shrink-0">
            {/* Simple / Scholarly Segmented Control */}
            <div
              className="hidden sm:inline-flex items-center p-0.5 bg-[#E9ECEF] dark:bg-[#242830] border border-[#E2E5E9] dark:border-[#2E333C] rounded"
              role="group"
              aria-label="Reading edition mode"
            >
              <button
                type="button"
                aria-pressed={viewMode === 'simple'}
                onClick={() => handleChangeViewMode('simple')}
                className={`px-2.5 py-1.5 min-h-[34px] text-xs font-medium rounded-xs transition-colors whitespace-nowrap ${
                  viewMode === 'simple'
                    ? 'bg-white dark:bg-[#121417] text-[#003B71] dark:text-[#7EB3E6] shadow-xs'
                    : 'text-stone-700 dark:text-stone-400 hover:text-[#003B71] dark:hover:text-stone-200'
                }`}
              >
                Simple
              </button>
              <button
                type="button"
                aria-pressed={viewMode === 'scholarly'}
                onClick={() => handleChangeViewMode('scholarly')}
                className={`px-2.5 py-1.5 min-h-[34px] text-xs font-medium rounded-xs transition-colors whitespace-nowrap ${
                  viewMode === 'scholarly'
                    ? 'bg-[#003B71] text-white shadow-xs'
                    : 'text-stone-700 dark:text-stone-400 hover:text-[#003B71] dark:hover:text-stone-200'
                }`}
              >
                Scholarly
              </button>
            </div>

            {/* Compact Universal Search Icon on Tablet/Mobile */}
            <button
              type="button"
              onClick={() => setUniversalSearchOpen(true)}
              aria-label="Open Universal Search"
              className="lg:hidden p-2 min-w-[40px] min-h-[40px] inline-flex items-center justify-center border border-[#D1D5DB] dark:border-[#2E333C] rounded text-stone-700 dark:text-stone-300 hover:border-[#003B71] dark:hover:border-[#7EB3E6]"
            >
              <Search className="w-4 h-4" />
            </button>

            {/* Sign In / Signed-in Account Control */}
            {authLoading ? (
              <div className="w-20 h-9 rounded bg-[#E9ECEF] dark:bg-[#242830] animate-pulse hidden sm:block" />
            ) : user ? (
              <div className="flex items-center gap-1.5">
                {user.photoURL ? (
                  <img
                    src={user.photoURL}
                    alt={user.displayName ?? 'Reader profile'}
                    referrerPolicy="no-referrer"
                    className="w-8 h-8 rounded-full border border-[#D1D5DB] dark:border-[#2E333C] object-cover shrink-0"
                  />
                ) : (
                  <span className="w-8 h-8 rounded-full bg-[#003B71] text-white text-xs font-semibold inline-flex items-center justify-center shrink-0">
                    {(user.displayName ?? user.email ?? 'R').charAt(0).toUpperCase()}
                  </span>
                )}
                <button
                  type="button"
                  onClick={handleSignOut}
                  disabled={authBusy}
                  title={`Signed in as ${user.displayName ?? user.email ?? 'Reader'}`}
                  className="hidden sm:inline-flex items-center gap-1.5 px-2.5 py-1.5 min-h-[38px] text-xs font-medium border border-[#D1D5DB] dark:border-[#2E333C] rounded text-stone-700 dark:text-stone-300 hover:border-[#003B71] dark:hover:border-[#7EB3E6] whitespace-nowrap"
                >
                  <LogOut className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Sign Out</span>
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={handleSignIn}
                disabled={authBusy}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 min-h-[38px] text-xs font-medium bg-[#003B71] text-white rounded hover:bg-[#002A52] disabled:opacity-60 transition-colors whitespace-nowrap shrink-0"
              >
                <LogIn className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Sign In</span>
              </button>
            )}

            {/* Mobile Menu Trigger */}
            <button
              type="button"
              onClick={() => setMobileMenuOpen((v) => !v)}
              aria-expanded={mobileMenuOpen}
              aria-label="Toggle navigation menu"
              className="lg:hidden p-2 min-w-[40px] min-h-[40px] inline-flex items-center justify-center text-stone-700 dark:text-stone-300"
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {/* Mobile Navigation Drawer */}
        {mobileMenuOpen && (
          <nav
            aria-label="Mobile navigation"
            className="lg:hidden bg-[#F8F9FA] dark:bg-[#121417] border-b border-[#E2E5E9] dark:border-[#2E333C] px-4 py-4 space-y-2 shadow-lg"
          >
            {/* Mobile Simple / Scholarly Toggle */}
            <div className="sm:hidden pb-2 border-b border-[#E2E5E9] dark:border-[#2E333C] flex items-center justify-between gap-3">
              <span className="text-xs font-medium text-stone-600 dark:text-stone-400">
                Reading Version
              </span>
              <div className="inline-flex items-center p-0.5 bg-[#E9ECEF] dark:bg-[#242830] rounded">
                <button
                  type="button"
                  onClick={() => handleChangeViewMode('simple')}
                  className={`px-3 py-1.5 text-xs font-medium rounded-xs ${
                    viewMode === 'simple'
                      ? 'bg-white dark:bg-[#121417] text-[#003B71] dark:text-[#7EB3E6]'
                      : 'text-stone-700 dark:text-stone-400'
                  }`}
                >
                  Simple
                </button>
                <button
                  type="button"
                  onClick={() => handleChangeViewMode('scholarly')}
                  className={`px-3 py-1.5 text-xs font-medium rounded-xs ${
                    viewMode === 'scholarly'
                      ? 'bg-[#003B71] text-[#FFFFFF]'
                      : 'text-stone-700 dark:text-stone-400'
                  }`}
                >
                  Scholarly
                </button>
              </div>
            </div>

            <button
              type="button"
              onClick={navigateToHome}
              className="w-full text-left px-3 py-2.5 min-h-[44px] text-sm font-medium text-stone-900 dark:text-stone-100 hover:bg-stone-100 dark:hover:bg-stone-900 rounded"
            >
              Home
            </button>
            <button
              type="button"
              onClick={() => navigateToTree('all')}
              className="w-full text-left px-3 py-2.5 min-h-[44px] text-sm font-medium text-stone-900 dark:text-stone-100 hover:bg-stone-100 dark:hover:bg-stone-900 rounded"
            >
              Visual Knowledge Tree
            </button>
            <button
              type="button"
              onClick={() => navigateToCatalog()}
              className="w-full text-left px-3 py-2.5 min-h-[44px] text-sm font-medium text-stone-900 dark:text-stone-100 hover:bg-stone-100 dark:hover:bg-stone-900 rounded"
            >
              Full Catalog ({IKS_CATALOG.length} Volumes)
            </button>
            <button
              type="button"
              onClick={() => {
                setMobileMenuOpen(false);
                setUniversalSearchOpen(true);
              }}
              className="w-full text-left px-3 py-2.5 min-h-[44px] text-sm font-medium text-stone-900 dark:text-stone-100 hover:bg-stone-100 dark:hover:bg-stone-900 rounded"
            >
              Universal All-Book Search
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
            <button
              type="button"
              onClick={navigateToStandards}
              className="w-full text-left px-3 py-2.5 min-h-[44px] text-sm font-medium text-stone-900 dark:text-stone-100 hover:bg-stone-100 dark:hover:bg-stone-900 rounded"
            >
              Repository Standards &amp; Endpoints
            </button>
            {user && (
              <button
                type="button"
                onClick={() => {
                  setMobileMenuOpen(false);
                  void handleSignOut();
                }}
                className="w-full text-left px-3 py-2.5 min-h-[44px] text-sm font-medium text-stone-700 dark:text-stone-300 hover:bg-stone-100 dark:hover:bg-stone-900 rounded border-t border-stone-200 dark:border-stone-800"
              >
                Sign Out ({user.displayName ?? user.email})
              </button>
            )}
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
            viewMode={viewMode}
            anuvadaLang={anuvadaLang}
            onChangeAnuvadaLang={setAnuvadaLang}
            initialSearchQuery={detailSearchQuery}
            backLabel={detailBackLabel}
            onChangeViewMode={handleChangeViewMode}
            onToggleSave={toggleSaved}
            onBack={detailBackHandler}
            onAnnounce={announce}
          />
        ) : view === 'tree' ? (
          <KnowledgeTreeView
            selectedDiscipline={treeDiscipline}
            viewMode={viewMode}
            defaultShowDevanagari={prefs.defaultShowDevanagari}
            savedIds={savedIds}
            copiedCitationId={copiedCitationId}
            onSelectDiscipline={(disc) => navigateToTree(disc)}
            onSelectBook={(id) => navigateToRecord(id)}
            onToggleSave={toggleSaved}
            onCopyCitationLink={copyCitationLink}
            onBackHome={navigateToHome}
            onOpenFullCatalog={() => navigateToCatalog(treeDiscipline)}
          />
        ) : view === 'standards' ? (
          <StandardsWorkbench onAnnounce={announce} />
        ) : view === 'catalog' ? (
          /* Complete Scholarly & Tabular Catalog View */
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
                <h1
                  id="catalog-heading"
                  className="mt-1 text-3xl font-serif font-semibold text-stone-950 dark:text-stone-50"
                >
                  Complete Volume Catalog
                </h1>
              </div>

              <div className="flex items-center gap-3">
                <span className="text-xs text-stone-500 dark:text-stone-400 tabular-nums">
                  Showing {filteredRecords.length} of {IKS_CATALOG.length}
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
                    className={`px-2.5 py-1.5 min-h-[36px] inline-flex items-center gap-1.5 text-xs font-medium rounded transition-colors ${
                      displayMode === 'grid'
                        ? 'bg-white dark:bg-stone-950 text-stone-900 dark:text-stone-100 shadow-xs'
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
                    className={`px-2.5 py-1.5 min-h-[36px] inline-flex items-center gap-1.5 text-xs font-medium rounded transition-colors ${
                      displayMode === 'table'
                        ? 'bg-white dark:bg-stone-950 text-stone-900 dark:text-stone-100 shadow-xs'
                        : 'text-stone-600 dark:text-stone-400'
                    }`}
                  >
                    <List className="w-3.5 h-3.5" />
                    <span>Index</span>
                  </button>
                </div>
              </div>
            </div>

            {/* Faceted Filter Bar */}
            <div className="p-4 sm:p-5 bg-[#F1F3F5] dark:bg-[#1B1E23] border border-[#E2E5E9] dark:border-[#2E333C] space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-12 gap-3">
                <div className="md:col-span-5 relative">
                  <label htmlFor="catalog-search" className="sr-only">
                    Filter catalog volumes
                  </label>
                  <Search
                    className="w-4 h-4 text-[#C88A0E] dark:text-[#F2C94C] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                    aria-hidden="true"
                  />
                  <input
                    id="catalog-search"
                    type="search"
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    placeholder="Filter by title, Devanāgarī, IAST, author…"
                    className="w-full min-h-[44px] pl-10 pr-4 py-2 text-sm bg-white dark:bg-[#121417] border border-[#D1D5DB] dark:border-[#2E333C] rounded text-[#181A1F] dark:text-stone-100 placeholder:text-stone-400"
                  />
                </div>

                <div className="md:col-span-3">
                  <select
                    aria-label="Filter by historical period"
                    value={activeEra}
                    onChange={(e) => setActiveEra(e.target.value)}
                    className="w-full min-h-[44px] px-3 py-2 text-sm bg-white dark:bg-[#121417] border border-[#D1D5DB] dark:border-[#2E333C] rounded text-[#181A1F] dark:text-stone-100"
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
                  <select
                    aria-label="Filter by manuscript script"
                    value={activeScript}
                    onChange={(e) => setActiveScript(e.target.value)}
                    className="w-full min-h-[44px] px-3 py-2 text-sm bg-white dark:bg-[#121417] border border-[#D1D5DB] dark:border-[#2E333C] rounded text-[#181A1F] dark:text-stone-100"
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
                  <select
                    aria-label="Sort records"
                    value={sortBy}
                    onChange={(e) =>
                      setSortBy(e.target.value as 'chronological' | 'title' | 'accession')
                    }
                    className="w-full min-h-[44px] px-3 py-2 text-sm bg-white dark:bg-[#121417] border border-[#D1D5DB] dark:border-[#2E333C] rounded text-[#181A1F] dark:text-stone-100"
                  >
                    <option value="chronological">Chronological</option>
                    <option value="title">Title (A–Z)</option>
                    <option value="accession">Accession No.</option>
                  </select>
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                <div
                  className="flex items-center gap-1.5 overflow-x-auto pb-1"
                  role="tablist"
                  aria-label="Filter by discipline"
                >
                  <button
                    type="button"
                    role="tab"
                    aria-selected={activeDiscipline === 'all'}
                    onClick={() => setActiveDiscipline('all')}
                    className={`px-3 py-1.5 min-h-[38px] text-xs font-medium rounded transition-colors whitespace-nowrap shrink-0 ${
                      activeDiscipline === 'all'
                        ? 'bg-[#003B71] text-white'
                        : 'bg-white dark:bg-[#121417] text-stone-700 dark:text-stone-300 border border-[#E2E5E9] dark:border-[#2E333C] hover:border-[#003B71]'
                    }`}
                  >
                    All ({IKS_CATALOG.length})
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
                            ? 'bg-[#003B71] text-white'
                            : 'bg-white dark:bg-[#121417] text-stone-700 dark:text-stone-300 border border-[#E2E5E9] dark:border-[#2E333C] hover:border-[#003B71]'
                        }`}
                      >
                        {disc.label} ({count})
                      </button>
                    );
                  })}
                </div>

                <div className="flex items-center gap-3 shrink-0">
                  {hasActiveFilters && (
                    <button
                      type="button"
                      onClick={() => {
                        setQuery('');
                        setActiveDiscipline('all');
                        setActiveEra('all');
                        setActiveScript('all');
                      }}
                      className="text-xs font-medium text-[#003B71] dark:text-[#7EB3E6] hover:underline whitespace-nowrap shrink-0"
                    >
                      Reset
                    </button>
                  )}
                </div>
              </div>
            </div>

            {filteredRecords.length === 0 ? (
              <div className="py-16 px-6 text-center border border-[#E2E5E9] dark:border-[#2E333C] bg-white dark:bg-[#1B1E23] space-y-3">
                <p className="text-lg font-serif font-semibold text-[#181A1F] dark:text-stone-100">
                  No volumes match your current filters.
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setQuery('');
                    setActiveDiscipline('all');
                    setActiveEra('all');
                    setActiveScript('all');
                  }}
                  className="px-4 py-2 min-h-[44px] text-xs font-medium bg-[#003B71] text-white rounded hover:bg-[#002A52]"
                >
                  Show All {IKS_CATALOG.length} Volumes
                </button>
              </div>
            ) : displayMode === 'grid' ? (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                {filteredRecords.map((record) => {
                  const isSaved = savedIds.includes(record.id);
                  return (
                    <article
                      key={record.id}
                      className="group flex flex-col bg-white dark:bg-[#1B1E23] border border-[#E2E5E9] dark:border-[#2E333C] transition-colors hover:border-[#003B71] dark:hover:border-[#7EB3E6]"
                    >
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
                        className="block w-full aspect-[16/10] overflow-hidden border-b border-[#E2E5E9] dark:border-[#2E333C] text-left focus-visible:outline-none"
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
                            {viewMode === 'scholarly' && (
                              <>
                                <span className="font-mono">{record.accessionNumber}</span>
                                <span aria-hidden="true">·</span>
                              </>
                            )}
                            <span>{record.disciplineLabel}</span>
                            <span aria-hidden="true">·</span>
                            <span className="tabular-nums">{record.dateLabel}</span>
                          </div>

                          <h2 className="text-2xl font-serif font-semibold text-[#181A1F] dark:text-stone-50 leading-snug">
                            <button
                              type="button"
                              onClick={() => navigateToRecord(record.id)}
                              className="text-left hover:text-[#003B71] dark:hover:text-[#7EB3E6] transition-colors"
                            >
                              {record.titleIast}
                            </button>
                          </h2>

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

                          {viewMode === 'scholarly' && (
                            <div className="pt-1 text-xs text-stone-500 dark:text-stone-400 flex flex-wrap items-center gap-x-2 gap-y-1">
                              <span>
                                {record.witness.material} · {record.witness.script}
                              </span>
                              <span aria-hidden="true">·</span>
                              <span className="font-mono text-[11px]">
                                DOI: {record.identifiers.doi}
                              </span>
                            </div>
                          )}
                        </div>

                        <div className="pt-4 border-t border-[#E9ECEF] dark:border-[#2E333C] flex flex-wrap items-center justify-between gap-2">
                          <div className="flex items-center gap-2">
                            <button
                              type="button"
                              onClick={() => toggleSaved(record.id)}
                              aria-pressed={isSaved}
                              aria-label={
                                isSaved
                                  ? `Remove ${record.titleIast} from saved list`
                                  : `Save ${record.titleIast}`
                              }
                              className={`p-2 min-w-[40px] min-h-[40px] inline-flex items-center justify-center rounded border transition-colors ${
                                isSaved
                                  ? 'border-[#003B71] bg-[#003B71] text-white'
                                  : 'border-[#D1D5DB] dark:border-[#2E333C] text-stone-600 dark:text-stone-400 hover:border-[#003B71]'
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
                              onClick={() => copyCitationLink(record)}
                              aria-label={`Copy citation link for ${record.titleIast}`}
                              className={`inline-flex items-center gap-1.5 px-3 py-2 min-h-[40px] text-xs font-medium rounded border transition-colors whitespace-nowrap shrink-0 ${
                                copiedCitationId === record.id
                                  ? 'border-[#003B71] bg-[#003B71]/10 text-[#003B71] dark:border-[#7EB3E6] dark:bg-[#7EB3E6]/15 dark:text-[#7EB3E6]'
                                  : 'border-[#D1D5DB] dark:border-[#2E333C] text-stone-700 dark:text-stone-300 hover:border-[#003B71] hover:text-[#003B71] dark:hover:border-[#7EB3E6] dark:hover:text-[#7EB3E6]'
                              }`}
                            >
                              {copiedCitationId === record.id ? (
                                <Check className="w-3.5 h-3.5" aria-hidden="true" />
                              ) : (
                                <Link2 className="w-3.5 h-3.5" aria-hidden="true" />
                              )}
                              <span>
                                {copiedCitationId === record.id
                                  ? 'Link Copied'
                                  : 'Copy Citation Link'}
                              </span>
                            </button>
                          </div>

                          <button
                            type="button"
                            onClick={() => navigateToRecord(record.id)}
                            className="inline-flex items-center gap-1.5 px-3 py-2 min-h-[40px] text-xs font-medium text-[#003B71] dark:text-[#7EB3E6] hover:underline whitespace-nowrap shrink-0"
                          >
                            <span>Open Treatise</span>
                            <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                          </button>
                        </div>
                      </div>
                    </article>
                  );
                })}
              </div>
            ) : (
              <div className="bg-white dark:bg-[#1B1E23] border border-[#E2E5E9] dark:border-[#2E333C] overflow-x-auto">
                <table className="w-full text-left border-collapse text-sm">
                  <thead>
                    <tr className="border-b border-[#E2E5E9] dark:border-[#2E333C] bg-[#F1F3F5] dark:bg-[#121417] text-xs uppercase tracking-wider text-stone-600 dark:text-stone-400">
                      {viewMode === 'scholarly' && (
                        <th className="py-3 px-4 font-medium whitespace-nowrap">Accession</th>
                      )}
                      <th className="py-3 px-4 font-medium">Treatise Title</th>
                      <th className="py-3 px-4 font-medium">Author</th>
                      <th className="py-3 px-4 font-medium whitespace-nowrap">Date</th>
                      <th className="py-3 px-4 font-medium">Discipline</th>
                      <th className="py-3 px-4 font-medium text-right whitespace-nowrap">
                        Actions
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#E9ECEF] dark:divide-[#2E333C]">
                    {filteredRecords.map((record) => {
                      const isSaved = savedIds.includes(record.id);
                      return (
                        <tr
                          key={record.id}
                          className="hover:bg-[#F8F9FA]/70 dark:hover:bg-[#242830]/50 transition-colors"
                        >
                          {viewMode === 'scholarly' && (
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
                          )}
                          <td className="py-3.5 px-4">
                            <button
                              type="button"
                              onClick={() => navigateToRecord(record.id)}
                              className="text-left font-serif font-semibold text-base text-[#181A1F] dark:text-stone-100 hover:text-[#003B71] dark:hover:text-[#7EB3E6]"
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
                          <td className="py-3.5 px-4 text-right whitespace-nowrap">
                            <div className="inline-flex items-center gap-3">
                              <button
                                type="button"
                                onClick={() => copyCitationLink(record)}
                                className="inline-flex items-center gap-1 text-xs text-stone-600 dark:text-stone-400 hover:text-[#003B71] dark:hover:text-[#7EB3E6]"
                              >
                                {copiedCitationId === record.id ? (
                                  <Check className="w-3.5 h-3.5 text-[#003B71] dark:text-[#7EB3E6]" />
                                ) : (
                                  <Link2 className="w-3.5 h-3.5" />
                                )}
                                <span>
                                  {copiedCitationId === record.id
                                    ? 'Copied'
                                    : 'Copy Citation Link'}
                                </span>
                              </button>
                              <button
                                type="button"
                                onClick={() => toggleSaved(record.id)}
                                className="text-xs text-stone-600 dark:text-stone-400 hover:text-[#003B71] dark:hover:text-[#7EB3E6]"
                              >
                                {isSaved ? 'Saved' : 'Save'}
                              </button>
                              <button
                                type="button"
                                onClick={() => navigateToRecord(record.id)}
                                className="text-xs font-medium text-[#003B71] dark:text-[#7EB3E6] hover:underline"
                              >
                                Open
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
        ) : (
          /* ═══════════════════════════════════════════════════════════════════
             CLEAN, SERENE HOMEPAGE (INSPIRED BY IIT KANPUR'S GITA SUPERSITE)
             - Upaniṣadic Invocation prominently centered
             - All-Book Multi-Language Search Bar (Word-by-Word → Context-Wise)
             - Five Visual Discipline Buttons → Open Interactive Knowledge Tree
             - Zero always-visible technical strips or verbose copy
             ═══════════════════════════════════════════════════════════════════ */
          <section className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 pt-8 sm:pt-12 pb-16 sm:pb-24 space-y-10 sm:space-y-12">
            {/* 1. Prominent Institutional Logo Crest & Sacred Upaniṣadic Invocation */}
            <div className="text-center max-w-3xl mx-auto space-y-3.5">
              <div className="flex justify-center pb-1">
                <img
                  src={logoEmblem}
                  alt="Bhāratīya-Vijñāna-Kośa — Emblem of Indian Sciences"
                  className="h-24 sm:h-28 md:h-32 w-auto object-contain drop-shadow-[0_2px_6px_rgba(0,59,113,0.10)]"
                />
              </div>

              <p className="text-[11px] uppercase tracking-[0.22em] font-semibold text-[#003B71] dark:text-[#7EB3E6]">
                Muṇḍaka Upaniṣad 1.1.4
              </p>

              <h1
                lang="sa"
                className="font-devanagari text-2xl sm:text-3xl lg:text-[2.15rem] font-medium leading-relaxed text-[#003B71] dark:text-[#7EB3E6]"
              >
                द्वे विद्ये वेदितव्ये इति ह स्म यद्ब्रह्मविदो वदन्ति परा चैवापरा च ॥
              </h1>

              <div
                className="w-32 h-[2px] mx-auto bg-gradient-to-r from-[#E0A82E] via-[#003B71] to-[#2E6B24] rounded-full"
                aria-hidden="true"
              />

              <p
                lang="sa-Latn"
                className="font-serif italic text-base sm:text-lg text-[#003B71]/85 dark:text-[#A3C9EE]"
              >
                dve vidye veditavye iti ha sma yad brahmavido vadanti — parā caivāparā ca
              </p>

              <p className="text-xs sm:text-sm text-stone-600 dark:text-stone-400 max-w-xl mx-auto">
                Two branches of knowledge are to be known: the transcendent (<em>Parā</em>) and the empirical sciences (<em>Aparā</em>).
              </p>
            </div>

            {/* 2. Prominent All-Book Multi-Language Search Bar */}
            <div className="max-w-3xl mx-auto space-y-4">
              <div className="relative">
                <label htmlFor="homepage-universal-search" className="sr-only">
                  Search across all books in any language
                </label>
                <Search
                  className="w-5 h-5 text-[#003B71] dark:text-[#7EB3E6] absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none"
                  aria-hidden="true"
                />
                <input
                  id="homepage-universal-search"
                  type="search"
                  value={homeQuery}
                  onFocus={() => void preloadAllFullTexts()}
                  onChange={(e) => setHomeQuery(e.target.value)}
                  placeholder="Search all books in any language — English, संस्कृतम्, हिन्दी, বাংলা, தமிழ், IAST…"
                  className="w-full min-h-[54px] pl-12 pr-24 py-3 text-sm sm:text-base bg-white dark:bg-[#1B1E23] border border-[#D1D5DB] dark:border-[#2E333C] rounded shadow-xs text-[#181A1F] dark:text-stone-50 placeholder:text-stone-400 focus:border-[#003B71] dark:focus:border-[#7EB3E6] focus:outline-none transition-colors"
                />
                {homeQuery ? (
                  <button
                    type="button"
                    onClick={() => setHomeQuery('')}
                    aria-label="Clear search"
                    className="absolute right-3 top-1/2 -translate-y-1/2 p-2 text-stone-400 hover:text-[#003B71] dark:hover:text-[#7EB3E6]"
                  >
                    <X className="w-4 h-4" />
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => setUniversalSearchOpen(true)}
                    className="hidden sm:inline-flex items-center gap-1.5 absolute right-2.5 top-1/2 -translate-y-1/2 px-2.5 py-1.5 text-[11px] font-medium text-[#003B71] dark:text-[#7EB3E6] hover:bg-[#003B71]/8 dark:hover:bg-[#7EB3E6]/10 border border-[#003B71]/25 dark:border-[#2E333C] rounded transition-colors"
                  >
                    <Globe className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>All Books</span>
                  </button>
                )}
              </div>

              {/* Subtle search order note + quick multilingual triggers */}
              {!homeQuery && (
                <div className="flex flex-wrap items-center justify-center gap-x-3 gap-y-1.5 text-xs text-stone-600 dark:text-stone-400">
                  <span>Word-by-word first, then context-wise · Try:</span>
                  {['ज्योतिष', 'Līlāvatī', 'zinc', 'रसायन', 'surgery', 'कृषि'].map((sample) => (
                    <button
                      key={sample}
                      type="button"
                      onClick={() => setHomeQuery(sample)}
                      className="text-[#003B71] dark:text-[#7EB3E6] hover:text-[#002A52] dark:hover:text-white underline decoration-[#003B71]/35 dark:decoration-[#7EB3E6]/40 underline-offset-4 transition-colors"
                    >
                      {sample}
                    </button>
                  ))}
                </div>
              )}

              {/* Live Ordered Search Results (1. Word-by-Word → 2. Context-Wise) */}
              {(homeSearching || homeSearchResult) && (
                <UniversalSearchResults
                  result={homeSearchResult}
                  searching={homeSearching}
                  onOpenHit={handleOpenSearchHit}
                  onClear={() => setHomeQuery('')}
                />
              )}
            </div>

            {/* 3. Five Scientific Discipline Category Buttons → Visual Knowledge Tree */}
            <div className="space-y-5 pt-2">
              <div className="text-center">
                <p className="text-xs font-medium uppercase tracking-[0.18em] text-[#2E6B24] dark:text-[#7AC46B]">
                  Select a Branch to Open the Visual Knowledge Tree
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3.5">
                {DISCIPLINES.map((disc, idx) => {
                  const count = IKS_CATALOG.filter((r) => r.discipline === disc.id).length;
                  const topAccentClass =
                    idx % 3 === 0
                      ? 'border-t-[#E0A82E]'
                      : idx % 3 === 1
                        ? 'border-t-[#003B71] dark:border-t-[#7EB3E6]'
                        : 'border-t-[#2E6B24] dark:border-t-[#7AC46B]';
                  return (
                    <button
                      key={disc.id}
                      type="button"
                      onClick={() => navigateToTree(disc.id)}
                      className={`group p-5 min-h-[144px] bg-white dark:bg-[#1B1E23] border border-[#E2E5E9] dark:border-[#2E333C] border-t-[3px] ${topAccentClass} hover:border-[#003B71] dark:hover:border-[#7EB3E6] text-left flex flex-col justify-between transition-all hover:shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#003B71]`}
                    >
                      <div className="flex items-start justify-between gap-2">
                        <span className="text-[#003B71] group-hover:text-[#C88A0E] dark:text-[#7EB3E6] dark:group-hover:text-[#F2C94C] transition-colors">
                          <DisciplineIcon id={disc.id} />
                        </span>
                        <span className="text-[11px] font-mono text-[#8A5A00] dark:text-[#F2C94C] tabular-nums">
                          {count} {count === 1 ? 'vol' : 'vols'}
                        </span>
                      </div>

                      <div className="space-y-1 pt-4">
                        <div
                          lang="sa"
                          className="font-devanagari text-sm text-[#2E6B24] dark:text-[#7AC46B]"
                        >
                          {disc.sanskrit}
                        </div>
                        <div className="font-serif text-base font-semibold text-[#181A1F] dark:text-stone-50 group-hover:text-[#003B71] dark:group-hover:text-[#7EB3E6] leading-snug transition-colors">
                          {disc.label}
                        </div>
                      </div>
                    </button>
                  );
                })}
              </div>

              {/* Clean Quiet Secondary Links */}
              <div className="pt-3 flex flex-wrap items-center justify-center gap-6 text-xs sm:text-sm text-stone-600 dark:text-stone-400">
                <button
                  type="button"
                  onClick={() => navigateToTree('all')}
                  className="inline-flex items-center gap-1.5 hover:text-[#003B71] dark:hover:text-[#7EB3E6] transition-colors"
                >
                  <GitBranch className="w-3.5 h-3.5 text-[#003B71] dark:text-[#7EB3E6]" aria-hidden="true" />
                  <span>View Complete Knowledge Tree</span>
                </button>
                <span aria-hidden="true" className="text-[#CBD2D9] dark:text-[#4B5563]">
                  ·
                </span>
                <button
                  type="button"
                  onClick={() => navigateToCatalog()}
                  className="inline-flex items-center gap-1.5 hover:text-[#003B71] dark:hover:text-[#7EB3E6] transition-colors tabular-nums"
                >
                  <BookOpen className="w-3.5 h-3.5 text-[#003B71] dark:text-[#7EB3E6]" aria-hidden="true" />
                  <span>Browse All {IKS_CATALOG.length} Volumes</span>
                </button>
              </div>
            </div>
          </section>
        )}
      </main>

      {/* Quiet Institutional Footer (Logo Gold, IIT Indore Blue & Logo Green Harmony) */}
      <footer className="border-t-2 border-t-[#E0A82E] bg-[#F1F3F5] dark:bg-[#1B1E23]">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6 text-sm">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
            {/* Bundled Emblem & Name */}
            <div className="inline-flex items-center gap-3.5">
              <img
                src={logoEmblem}
                alt="Bhāratīya-Vijñāna-Kośa emblem"
                className="h-12 w-auto object-contain shrink-0"
              />
              <div>
                <div className="font-serif text-lg font-bold text-[#003B71] dark:text-[#F3F4F6] leading-tight">
                  Bhāratīya-Vijñāna-Kośa
                </div>
                <div className="text-[11px] font-medium uppercase tracking-wider text-[#2E6B24] dark:text-[#7AC46B]">
                  Indian Knowledge Systems · Open Archival Collection
                </div>
              </div>
            </div>

            {/* Quiet On-Demand Utility Controls */}
            <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-xs">
              <button
                type="button"
                onClick={() => setA11yOpen(true)}
                className="inline-flex items-center gap-1.5 text-stone-700 dark:text-stone-300 hover:text-[#003B71] dark:hover:text-[#7EB3E6] hover:underline min-h-[36px]"
              >
                <SlidersHorizontal className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Accessibility &amp; Script</span>
              </button>

              {(viewMode === 'scholarly' || savedIds.length > 0) && (
                <button
                  type="button"
                  onClick={() => setBasketOpen(true)}
                  className="text-stone-700 dark:text-stone-300 hover:text-[#003B71] dark:hover:text-[#7EB3E6] hover:underline min-h-[36px] tabular-nums"
                >
                  Export Basket{savedIds.length > 0 ? ` (${savedIds.length})` : ''}
                </button>
              )}

              <button
                type="button"
                onClick={() => setEndpointsPanelOpen((v) => !v)}
                aria-expanded={endpointsPanelOpen}
                className="inline-flex items-center gap-1 text-stone-700 dark:text-stone-300 hover:text-[#003B71] dark:hover:text-[#7EB3E6] hover:underline min-h-[36px]"
              >
                <span>Repository Standards &amp; Endpoints</span>
                {endpointsPanelOpen ? (
                  <ChevronUp className="w-3.5 h-3.5" aria-hidden="true" />
                ) : (
                  <ChevronDown className="w-3.5 h-3.5" aria-hidden="true" />
                )}
              </button>
            </div>
          </div>

          {/* Optional Expandable Standards & Machine-Readable Endpoints Drawer (Hidden by Default) */}
          {endpointsPanelOpen && (
            <div className="p-5 bg-white dark:bg-[#121417] border border-[#E2E5E9] dark:border-[#2E333C] space-y-5">
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-5 text-xs">
                <div>
                  <div className="uppercase tracking-wider text-stone-500 dark:text-stone-400">
                    Indexed Corpus
                  </div>
                  <div className="mt-1 font-serif text-base font-semibold text-[#181A1F] dark:text-stone-100 tabular-nums">
                    {IKS_CATALOG.length} Archival Volumes
                  </div>
                  <div className="text-stone-500 dark:text-stone-400 tabular-nums">
                    800 BCE – 1956 CE · Parallel Critical Apparatus
                  </div>
                </div>

                <div>
                  <div className="uppercase tracking-wider text-stone-500 dark:text-stone-400">
                    Metadata Schemas
                  </div>
                  <div className="mt-1 font-serif text-base font-semibold text-[#181A1F] dark:text-stone-100">
                    7 Open Formats
                  </div>
                  <div className="text-stone-500 dark:text-stone-400">
                    BibTeX · RIS · CSL · TEI P5 · DC · MARC21
                  </div>
                </div>

                <div>
                  <div className="uppercase tracking-wider text-stone-500 dark:text-stone-400">
                    Harvest Protocols
                  </div>
                  <div className="mt-1 font-serif text-base font-semibold text-[#181A1F] dark:text-stone-100">
                    OAI-PMH 2.0 &amp; IIIF 3.0
                  </div>
                  <div className="text-stone-500 dark:text-stone-400">
                    Zotero COinS &amp; Schema.org Embedded
                  </div>
                </div>

                <div>
                  <div className="uppercase tracking-wider text-stone-500 dark:text-stone-400">
                    Interactive Workbench
                  </div>
                  <button
                    type="button"
                    onClick={navigateToStandards}
                    className="mt-1 inline-flex items-center gap-1 font-serif text-base font-semibold text-[#003B71] dark:text-[#7EB3E6] hover:underline text-left"
                  >
                    <span>Open Standards Inspector</span>
                    <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                  </button>
                  <div className="text-stone-500 dark:text-stone-400">
                    Test OAI-PMH, IIIF &amp; bulk exports
                  </div>
                </div>
              </div>

              <div className="pt-4 border-t border-[#E9ECEF] dark:border-[#2E333C] flex flex-wrap items-center gap-x-6 gap-y-2 text-xs font-mono">
                <span className="font-sans uppercase tracking-wider text-[11px] text-stone-500 dark:text-stone-400">
                  Machine-Readable Endpoints:
                </span>
                <a
                  href="/api/oai?verb=Identify"
                  target="_blank"
                  rel="noreferrer"
                  className="text-stone-700 dark:text-stone-300 hover:text-[#003B71] dark:hover:text-[#7EB3E6] hover:underline"
                >
                  /api/oai?verb=Identify
                </a>
                <a
                  href="/api/iiif/collection.json"
                  target="_blank"
                  rel="noreferrer"
                  className="text-stone-700 dark:text-stone-300 hover:text-[#003B71] dark:hover:text-[#7EB3E6] hover:underline"
                >
                  /api/iiif/collection.json
                </a>
                <a
                  href="/api/catalog/export/bibtex?download=1"
                  className="text-stone-700 dark:text-stone-300 hover:text-[#003B71] dark:hover:text-[#7EB3E6] hover:underline"
                >
                  /api/catalog/export/bibtex
                </a>
              </div>
            </div>
          )}

          {/* Institutional Acknowledgements */}
          <div className="p-4 sm:p-5 bg-white dark:bg-[#121417] border border-[#E2E5E9] dark:border-[#2E333C] border-l-4 border-l-[#003B71] dark:border-l-[#7EB3E6] space-y-1.5">
            <h2 className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#003B71] dark:text-[#7EB3E6]">
              Acknowledgements
            </h2>
            <p className="text-xs sm:text-[13px] leading-relaxed text-stone-700 dark:text-stone-300">
              We express our sincere gratitude to{' '}
              <strong className="font-semibold text-[#181A1F] dark:text-stone-100">
                Prof. Ganti Suryanarayana Murthy
              </strong>
              , National Coordinator of the Indian Knowledge Systems (IKS) Division, Ministry of
              Education, Government of India, for his generous guidance and invaluable advice on this
              initiative.
            </p>
          </div>

          {/* Curatorial & Engineering Attribution */}
          <div className="pt-5 border-t border-[#E0A82E]/50 dark:border-[#2E333C] flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div className="space-y-1 max-w-3xl">
              <p className="text-xs font-semibold text-[#8A5A00] dark:text-[#F2C94C]">
                Designed and made by Buddhodev Ghosh
              </p>
              <p className="text-xs leading-relaxed text-[#2E6B24] dark:text-[#7AC46B]">
                Former PA-I, TKDL Unit, CSIR, New Delhi · Alumnus of IIT Bombay and RKMVERI, Belur Math.
              </p>
            </div>
            <p className="text-[11px] text-stone-600 dark:text-stone-400 shrink-0">
              {REPOSITORY_INFO.rightsStatement}
            </p>
          </div>
        </div>
      </footer>

      {/* Universal All-Book Search Modal */}
      <UniversalSearchModal
        open={universalSearchOpen}
        onClose={() => setUniversalSearchOpen(false)}
        onOpenHit={handleOpenSearchHit}
      />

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
        onSelectRecord={(id) => navigateToRecord(id)}
        onAnnounce={announce}
      />

      {/* Reading & Accessibility Preferences Modal */}
      <AccessibilityDrawer
        open={a11yOpen}
        theme={prefs.theme}
        fontScale={prefs.fontScale}
        defaultShowDevanagari={prefs.defaultShowDevanagari}
        anuvadaLang={anuvadaLang}
        onThemeChange={(theme) => setPrefs((p) => ({ ...p, theme }))}
        onFontScaleChange={(fontScale) => setPrefs((p) => ({ ...p, fontScale }))}
        onDevanagariChange={(defaultShowDevanagari) =>
          setPrefs((p) => ({ ...p, defaultShowDevanagari }))
        }
        onAnuvadaLangChange={(lang) => {
          setAnuvadaLang(lang);
          announce(`Anuvāda language set to ${lang.name}.`);
        }}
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
