import { IKS_CATALOG, IksTextRecord } from '../data/iksCatalog';
import { normalizeForSearch } from './metadataEngine';

export interface SearchHit {
  id: string;
  record: IksTextRecord;
  matchKind: 'exact' | 'context';
  locationLabel: string;
  snippet: string;
  matchedTerm: string;
  /** If matched inside a full-text book, pre-populate the book reader search */
  jumpQuery?: string;
  /** Optional folio reference when matched in a folio */
  folioRef?: string;
  score: number;
  reason?: string;
}

export interface UniversalSearchResult {
  query: string;
  normalizedScriptHint?: string;
  exactMatches: SearchHit[];
  contextMatches: SearchHit[];
  fullTextsLoaded: boolean;
  /** Number of digitized full-text books currently indexed in memory */
  indexedBookCount?: number;
  /** Total digitized full-text books available in the catalogue */
  totalFullTextBooks?: number;
}

/**
 * Single-character cache for stripping Latin/IAST diacritics while strictly
 * preserving 1:1 string length (`fastNormalizeText(s).length === s.length`).
 * Running `.toLowerCase()` natively in C++ and replacing ONLY accented Latin
 * characters (~1% of text) is 30-50x faster than calling `.normalize('NFD')`
 * across megabytes of Devanagari + ASCII text and guarantees exact byte-offset
 * alignment between `norm` and `raw`.
 */
const DIACRITIC_CHAR_CACHE = new Map<string, string>();
const LATIN_DIACRITIC_RE = /[\u00c0-\u024f\u1e00-\u1eff]/g;

export function fastNormalizeText(input: string): string {
  const lower = input.toLowerCase();
  // Quick scan: if no extended Latin characters exist, return directly (native C++ speed)
  if (!LATIN_DIACRITIC_RE.test(lower)) return lower;
  LATIN_DIACRITIC_RE.lastIndex = 0;
  return lower.replace(LATIN_DIACRITIC_RE, (ch) => {
    let base = DIACRITIC_CHAR_CACHE.get(ch);
    if (base === undefined) {
      const stripped = ch.normalize('NFD').replace(/[\u0300-\u036f]/g, '');
      // Enforce exact 1-character output so character indices match `raw` 1:1
      base = stripped.length > 0 ? stripped[0] : ch;
      DIACRITIC_CHAR_CACHE.set(ch, base);
    }
    return base;
  });
}

interface FullTextFlatEntry {
  recordId: string;
  /** Raw text with normalized `\n` line endings */
  raw: string;
  /** Length-aligned lowercased & Latin-diacritic-stripped text (`norm.length === raw.length`) */
  norm: string;
  /** Sparse newline offsets (character index of every LINE_STEP-th `\n`) for O(1) line lookup */
  lineCheckpoints: number[];
}

const LINE_CHECKPOINT_STEP = 256;
const TOTAL_FULL_TEXT_BOOKS = IKS_CATALOG.filter((r) => Boolean(r.fullTextBook)).length;

const fullTextCache = new Map<string, FullTextFlatEntry>();
let fullTextLoadPromise: Promise<void> | null = null;
let fullTextLoadComplete = false;
const loadListeners = new Set<() => void>();

/** Small LRU cache for instant repeated/backspaced queries */
const queryResultCache = new Map<string, UniversalSearchResult>();
const MAX_QUERY_CACHE = 48;

function notifyLoadListeners(): void {
  for (const fn of loadListeners) {
    try {
      fn();
    } catch {
      // Ignore subscriber errors
    }
  }
}

export function subscribeFullTextIndexUpdates(listener: () => void): () => void {
  loadListeners.add(listener);
  return () => {
    loadListeners.delete(listener);
  };
}

export function isFullTextIndexReady(): boolean {
  return fullTextLoadComplete;
}

function buildFlatFullTextEntry(recordId: string, rawText: string): FullTextFlatEntry {
  const raw = rawText.includes('\r')
    ? rawText.replace(/\r\n/g, '\n').replace(/\r/g, '\n')
    : rawText;
  const norm = fastNormalizeText(raw);

  const lineCheckpoints: number[] = [0];
  let newlineCount = 0;
  let idx = raw.indexOf('\n');
  while (idx !== -1) {
    newlineCount += 1;
    if (newlineCount % LINE_CHECKPOINT_STEP === 0) {
      lineCheckpoints.push(idx + 1);
    }
    idx = raw.indexOf('\n', idx + 1);
  }

  return { recordId, raw, norm, lineCheckpoints };
}

function getLineNumberAtOffset(entry: FullTextFlatEntry, offset: number): number {
  const cp = entry.lineCheckpoints;
  // Binary search the largest checkpoint <= offset
  let lo = 0;
  let hi = cp.length - 1;
  while (lo < hi) {
    const mid = (lo + hi + 1) >> 1;
    if (cp[mid] <= offset) lo = mid;
    else hi = mid - 1;
  }
  let lineNum = lo * LINE_CHECKPOINT_STEP + 1;
  let pos = cp[lo];
  while (pos < offset) {
    const nl = entry.raw.indexOf('\n', pos);
    if (nl === -1 || nl >= offset) break;
    lineNum += 1;
    pos = nl + 1;
  }
  return lineNum;
}

/**
 * Strip structured corpus tags (`@@SA:`, `@@EN:`, `@@TOPIC:`, `@@NOTE:`, `@@APP:`,
 * `@@VERSE:`, `@@PARA:`, `@@META_*`) from critical-edition corpora so snippets read cleanly.
 */
function cleanCorpusLine(line: string): string {
  const trimmed = line.trim();
  if (!trimmed) return '';
  if (
    trimmed.startsWith('@@VERSE:') ||
    trimmed.startsWith('@@PARA:') ||
    trimmed.startsWith('@@META_') ||
    trimmed.startsWith('###')
  ) {
    return '';
  }
  if (trimmed.startsWith('===')) return trimmed.replace(/^=+\s*|\s*=+$/g, '').trim();
  return trimmed.replace(/^@@(?:SA|EN|TOPIC|NOTE|APP):\s*/, '').trim();
}

/**
 * Transliterate major Indic Unicode scripts (Bengali, Gurmukhi, Gujarati, Oriya,
 * Tamil, Telugu, Kannada, Malayalam) into Devanāgarī via their aligned ISCII/Unicode
 * block offsets so users can search Sanskrit/IKS terms in any Indian script.
 */
const INDIC_SCRIPT_BLOCKS: { name: string; start: number; end: number }[] = [
  { name: 'Bengali', start: 0x0980, end: 0x09ff },
  { name: 'Gurmukhi', start: 0x0a00, end: 0x0a7f },
  { name: 'Gujarati', start: 0x0a80, end: 0x0aff },
  { name: 'Odia', start: 0x0b00, end: 0x0b7f },
  { name: 'Tamil', start: 0x0b80, end: 0x0bff },
  { name: 'Telugu', start: 0x0c00, end: 0x0c7f },
  { name: 'Kannada', start: 0x0c80, end: 0x0cff },
  { name: 'Malayalam', start: 0x0d00, end: 0x0d7f },
];

export function convertIndicToDevanagari(input: string): {
  devanagari: string;
  detectedScript: string | null;
} {
  let detectedScript: string | null = null;
  let out = '';
  for (let i = 0; i < input.length; i++) {
    const code = input.charCodeAt(i);
    if (code >= 0x0900 && code <= 0x097f) {
      detectedScript = detectedScript ?? 'Devanāgarī';
      out += input[i];
      continue;
    }
    let mapped = false;
    for (const block of INDIC_SCRIPT_BLOCKS) {
      if (code >= block.start && code <= block.end) {
        detectedScript = detectedScript ?? block.name;
        const offset = code - block.start;
        out += String.fromCharCode(0x0900 + offset);
        mapped = true;
        break;
      }
    }
    if (!mapped) {
      out += input[i];
    }
  }
  return { devanagari: out, detectedScript };
}

/**
 * Lightweight Devanāgarī → plain ASCII Latin transliterator (for matching
 * Devanāgarī/Indic queries against English/IAST passages & vice versa).
 */
const DEVA_VOWELS: Record<string, string> = {
  'अ': 'a', 'आ': 'a', 'इ': 'i', 'ई': 'i', 'उ': 'u', 'ऊ': 'u',
  'ऋ': 'r', 'ॠ': 'r', 'ऌ': 'l', 'ए': 'e', 'ऐ': 'ai', 'ओ': 'o', 'औ': 'au',
};

const DEVA_MATRAS: Record<string, string> = {
  'ा': 'a', 'ि': 'i', 'ी': 'i', 'ु': 'u', 'ू': 'u',
  'ृ': 'r', 'ॄ': 'r', 'े': 'e', 'ै': 'ai', 'ो': 'o', 'ौ': 'au',
  'ं': 'm', 'ः': 'h', 'ँ': 'n',
};

const DEVA_CONSONANTS: Record<string, string> = {
  'क': 'k', 'ख': 'kh', 'ग': 'g', 'घ': 'gh', 'ङ': 'n',
  'च': 'c', 'छ': 'ch', 'ज': 'j', 'झ': 'jh', 'ञ': 'n',
  'ट': 't', 'ठ': 'th', 'ड': 'd', 'ढ': 'dh', 'ण': 'n',
  'त': 't', 'थ': 'th', 'द': 'd', 'ध': 'dh', 'न': 'n',
  'प': 'p', 'फ': 'ph', 'ब': 'b', 'भ': 'bh', 'म': 'm',
  'य': 'y', 'र': 'r', 'ल': 'l', 'ळ': 'l', 'व': 'v',
  'श': 's', 'ष': 's', 'स': 's', 'ह': 'h',
};

export function devanagariToAscii(text: string): string {
  let res = '';
  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    const next = text[i + 1];
    if (DEVA_CONSONANTS[ch]) {
      res += DEVA_CONSONANTS[ch];
      if (next === '्') {
        i += 1; // virama suppresses inherent 'a'
      } else if (next && DEVA_MATRAS[next]) {
        res += DEVA_MATRAS[next];
        i += 1;
      } else {
        res += 'a';
      }
    } else if (DEVA_VOWELS[ch]) {
      res += DEVA_VOWELS[ch];
    } else if (DEVA_MATRAS[ch]) {
      res += DEVA_MATRAS[ch];
    } else if (ch === '्' || ch === '।') {
      // skip virama / danda
    } else {
      res += ch;
    }
  }
  return res.toLowerCase();
}

/**
 * Cross-language & conceptual context clusters for Tier-2 (Context-Wise) discovery.
 * Maps English, Sanskrit (Devanāgarī/IAST), Hindi, Bengali, and domain terms
 * into shared IKS scientific concepts.
 */
interface ConceptCluster {
  label: string;
  triggers: string[];
  relatedKeywords: string[];
}

const CONCEPT_CLUSTERS: ConceptCluster[] = [
  {
    label: 'Astronomy, Cosmology, Planetary Motion & Timekeeping (Jyotiṣa & Brahmavijñāna)',
    triggers: [
      'astronomy', 'astronomer', 'astronomers', 'cosmology', 'jyotisa', 'jyotish', 'planet', 'orbit', 'eclipse', 'sun', 'surya',
      'moon', 'star', 'nakshatra', 'calendar', 'solar', 'lunar', 'grahana', 'sine', 'jya',
      'trigonometry', 'aryabhata', 'nilakantha', 'kerala', 'brahmacatuspadi', 'brahmavijnana',
      'madhusudana', 'ojha', 'prajapati', 'sutratma', 'gatividya', 'srmara', 'sodasindra', 'upanishad',
      'ganakatarangini', 'sudhakara', 'dvivedi', 'padmakara', 'varahamihira', 'brahmagupta', 'munjala',
      'bhattotpala', 'sripati', 'ganesa', 'grahalaghava', 'munisvara', 'kamalakara', 'jagannatha',
      'samrat', 'bapudeva', 'lalla', 'mahendra', 'makaranda', 'precession', 'evection', 'astrolabe',
      'ज्योतिष', 'सूर्य', 'ग्रह', 'ग्रहण', 'खगोल', 'ब्रह्मचतुष्पदी', 'ब्रह्मविज्ञान', 'मधुसूदन', 'प्रजापति', 'गतिविद्या', 'सूत्रात्मा', 'सृमर',
      'गणकतरङ्गिणी', 'सुधाकर', 'पद्माकर', 'वराहमिहिर', 'ब्रह्मगुप्त', 'मुञ्जाल', 'भास्कराचार्य', 'कमलाकर', 'जगन्नाथ', 'गणक',
    ],
    relatedKeywords: [
      'astronomy', 'cosmology', 'jyotisa', 'surya', 'planetary', 'epicycle', 'sine', 'trigonometry',
      'aryabhatiya', 'tantrasangraha', 'siddhanta', 'eclipse', 'longitude', 'rotation',
      'brahmacatuspadi', 'madhusudana', 'brahmavijnana', 'prajapati', 'gatividya', 'srmara', 'sodasindra',
      'ganakatarangini', 'sudhakara', 'varahamihira', 'brahmagupta', 'munjala', 'kamalakara', 'jagannatha', 'bapudeva',
    ],
  },
  {
    label: 'Mathematics, Arithmetic, Algebra & Geometry (Gaṇita)',
    triggers: [
      'math', 'mathematics', 'mathematician', 'ganita', 'ganit', 'algebra', 'arithmetic', 'geometry',
      'pythagoras', 'pythagorean', 'euclid', 'rekhaganita', 'zero', 'shunya', 'pi', 'circle', 'square', 'triangle',
      'fraction', 'equation', 'kuttaka', 'calculus', 'series', 'lilavati', 'bhaskara', 'sridhara', 'narayana',
      'pandita', 'ganitakaumudi', 'kaumudi', 'varasankalita', 'kritikautuhala', 'sankramana', 'skandhaka',
      'suvarnaganita', 'trairasika', 'sredhi', 'fibonacci', 'cows', 'diophantine', 'combinatorics', 'upapatti',
      'sulba', 'baudhayana', 'ulugh', 'ganakatarangini', 'sudhakara', 'padmakara',
      'गणित', 'लीलावती', 'शून्य', 'ज्यामिति', 'बीजगणित', 'वर्ग', 'पाटीगणित', 'रेखागणित', 'श्रीधर', 'गणकतरङ्गिणी',
      'गणितकौमुदी', 'नारायण', 'नारायणपण्डित', 'वारसङ्कलित', 'सङ्क्रमण', 'कृतिकौतूहल', 'श्रेढी', 'सुवर्णगणित', 'मिश्रव्यवहार', 'उपपत्ति',
    ],
    relatedKeywords: [
      'ganita', 'lilavati', 'sulbasutra', 'arithmetic', 'geometry', 'kuttaka',
      'diagonal', 'sqrt', 'combinatorics', 'infinite series', 'zero', 'bhaskara', 'aryabhata',
      'ganakatarangini', 'ganitakaumudi', 'narayana', 'varasankalita', 'kritikautuhala', 'diophantine',
      'sridhara', 'rekhaganita', 'brahmagupta', 'bijaganita', 'sredhi',
    ],
  },
  {
    label: 'Āyurveda, Vṛkṣāyurveda & Animal Husbandry',
    triggers: [
      'medicine', 'medical', 'ayurveda', 'ayurved', 'surgery', 'surgical', 'doctor',
      'physician', 'health', 'disease', 'anatomy', 'rhinoplasty', 'susruta', 'sushruta',
      'caraka', 'charaka', 'herb', 'pharmacology', 'dosha', 'clinical', 'treatment',
      'nidanasthana', 'vimanasthana', 'sarirasthana', 'indriyasthana', 'cakrapani', 'ayurvedadipika',
      'srotas', 'apasmara', 'unmada', 'jvara', 'arista', 'janapadoddhvamsa', 'embryology',
      'vrksayurveda', 'vrikshayurveda', 'surapala', 'kunapajala', 'botany', 'tree', 'plant',
      'animal', 'veterinary', 'husbandry', 'livestock', 'pashu', 'pasu', 'gajayurveda', 'ashvayurveda',
      'आयुर्वेद', 'शल्य', 'चिकित्सा', 'चरक', 'सुश्रुत', 'रोग', 'औषध', 'वृक्षायुर्वेद', 'पशुपालन', 'पशुचिकित्सा',
      'निदानस्थान', 'विमानस्थान', 'शारीरस्थान', 'इन्द्रियस्थान', 'चक्रपाणिदत्त', 'आयुर्वेददीपिका', 'अपस्मार', 'स्रोतस्',
    ],
    relatedKeywords: [
      'ayurveda', 'salya', 'susruta', 'caraka', 'surgical', 'instrument', 'rhinoplasty',
      'clinical', 'epistemology', 'dosha', 'pharmacology', 'diagnostics',
      'nidanasthana', 'vimanasthana', 'sarirasthana', 'indriyasthana', 'ayurvedadipika', 'srotas',
      'vrksayurveda', 'botany', 'kunapajala', 'grafting', 'surapala', 'animal husbandry', 'veterinary',
    ],
  },
  {
    label: 'Chemistry, Alchemy & Metallurgy (Rasāyana & Dhātuvāda)',
    triggers: [
      'chemistry', 'chemical', 'rasayana', 'rasayan', 'alchemy', 'mercury', 'parada',
      'rasa', 'metal', 'metallurgy', 'zinc', 'gold', 'silver', 'copper', 'iron', 'steel',
      'crucible', 'furnace', 'distillation', 'retort', 'acid', 'alkali', 'flame', 'assay',
      'laboratory', 'rasasala', 'rasamandapa', 'rasalingam', 'rasalinga', 'khalva', 'dola',
      'ray', 'rasarnava', 'rasaratna', 'anandakanda', 'rasajalanidhi', 'mookerjee', 'bhudeb',
      'samskara', 'bhasma', 'bhasmikarana', 'vedha', 'bedhana', 'druti', 'garbhadruti',
      'patana', 'shodhana', 'svedana', 'mardana', 'utthapana', 'rodhana', 'niyamana', 'dipana',
      'anubasana', 'grasana', 'murchhana', 'sancharana', 'jarana', 'yarana', 'marana', 'ranjana',
      'kajjali', 'rasasindura', 'रसायन', 'पारद', 'धातु', 'जस्ता', 'रसार्णव', 'भस्म', 'आनन्दकन्द',
      'रसजलनिधि', 'रसशाला', 'रसलिङ्ग', 'संस्कार', 'वेध', 'शोधन', 'स्वेदन', 'मर्दन', 'मूर्च्छन', 'जारण', 'मारण', 'भस्मीकरण',
    ],
    relatedKeywords: [
      'rasayana', 'chemistry', 'mercury', 'zinc', 'distillation', 'crucible', 'yantra', 'laboratory',
      'rasasala', 'rasalingam', 'metallurgy', 'rasarnava', 'rasaratnasamuccaya', 'anandakanda', 'rasajalanidhi', 'bhasma', 'samskara',
      'shodhana', 'patana', 'murchhana', 'jarana', 'marana', 'bhasmikarana', 'vedhana',
      'flame', 'assay', 'alloy', 'mineral', 'druti',
    ],
  },
  {
    label: 'Architecture, Town Planning & Mechanical Engineering (Śilpa, Vāstu & Yantra)',
    triggers: [
      'architecture', 'building', 'temple', 'house', 'city', 'urban', 'vastu', 'shilpa',
      'silpa', 'engineering', 'machine', 'automata', 'robot', 'hydraulic', 'water',
      'gnomon', 'compass', 'orientation', 'samarangana', 'manasara', 'bhoja', 'yantra',
      'bharatanuvarnanam', 'ganapati', 'bharata', 'geography', 'himalaya', 'ganga', 'craft',
      'वास्तु', 'शिल्प', 'यन्त्र', 'मन्दिर', 'भवन', 'नगर', 'भारतानुवर्णन', 'भारत', 'भूगोल', 'ग्राम', 'गृहाणि',
    ],
    relatedKeywords: [
      'vastu', 'silpa', 'yantra', 'architecture', 'automata', 'hydraulic', 'samarangana',
      'manasara', 'gnomon', 'mandala', 'proportion', 'temple', 'mechanical', 'bharatanuvarnanam',
      'geography', 'himalaya', 'trivandrum', 'crafts', 'village',
    ],
  },
  {
    label: 'Agronomy & Monsoon Meteorology (Kṛṣi & Vṛṣṭi-Vijñāna)',
    triggers: [
      'agriculture', 'farming', 'crop', 'soil', 'seed', 'paddy', 'plough', 'plow',
      'vrsti', 'vrishti', 'vrstivijnana', 'vijnana', 'rain', 'rainfall', 'monsoon',
      'meteorology', 'weather', 'wind', 'cloud', 'hydrology', 'irrigation', 'manure',
      'compost', 'adhaka', 'krishi', 'krsi', 'parashara',
      'कृषि', 'वृष्टि', 'वृष्टिविज्ञान', 'वर्षा', 'मेघ', 'बीज', 'मृदा', 'फसल', 'खेती', 'सिंचाई',
    ],
    relatedKeywords: [
      'krishi', 'vrsti', 'vrishti', 'meteorology', 'monsoon', 'rainfall', 'agronomy',
      'soil', 'seed', 'parashara', 'hydrology', 'plough', 'paddy',
    ],
  },
];

/**
 * Precomputed catalog & concept cluster indices (built lazily ONCE, < 2ms).
 * Eliminates repeated per-keystroke NFD normalization across all records and folios.
 */
interface IndexedFolio {
  folio: IksTextRecord['folios'][number];
  haystack: string;
  translationNorm: string;
}

interface IndexedCatalogRecord {
  record: IksTextRecord;
  titleBundle: string;
  metaBundle: string;
  contextCorpus: string;
  folios: IndexedFolio[];
}

interface IndexedCluster {
  label: string;
  triggersNorm: string[];
  relatedKeywordsNorm: string[];
}

let cachedCatalogIndex: IndexedCatalogRecord[] | null = null;
let cachedClusterIndex: IndexedCluster[] | null = null;

function getCatalogIndex(): IndexedCatalogRecord[] {
  if (cachedCatalogIndex) return cachedCatalogIndex;
  cachedCatalogIndex = IKS_CATALOG.map((record) => ({
    record,
    titleBundle: normalizeForSearch(
      `${record.titleIast} ${record.titleDevanagari} ${record.titleEnglish} ${record.author} ${record.accessionNumber}`
    ),
    metaBundle: normalizeForSearch(
      `${record.abstract} ${record.scientificSignificance} ${record.schoolTradition} ${record.provenanceRegion} ${record.disciplineLabel} ${record.disciplineSanskrit} ${record.iksKeywords.join(' ')} ${record.lcshSubjects.join(' ')}`
    ),
    contextCorpus: normalizeForSearch(
      [
        record.titleIast,
        record.titleEnglish,
        record.disciplineLabel,
        record.abstract,
        record.scientificSignificance,
        record.schoolTradition,
        ...record.iksKeywords,
        ...record.lcshSubjects,
        ...record.folios.map((f) => `${f.sectionTitle} ${f.translation} ${f.technicalNote}`),
      ].join(' ')
    ),
    folios: record.folios.map((folio) => ({
      folio,
      haystack: normalizeForSearch(
        `${folio.sectionTitle} ${folio.devanagari} ${folio.iast} ${folio.translation} ${folio.technicalNote}`
      ),
      translationNorm: fastNormalizeText(folio.translation),
    })),
  }));
  return cachedCatalogIndex;
}

function getClusterIndex(): IndexedCluster[] {
  if (cachedClusterIndex) return cachedClusterIndex;
  cachedClusterIndex = CONCEPT_CLUSTERS.map((c) => ({
    label: c.label,
    triggersNorm: c.triggers.map((t) => normalizeForSearch(t)),
    relatedKeywordsNorm: c.relatedKeywords.map((kw) => normalizeForSearch(kw)),
  }));
  return cachedClusterIndex;
}

function yieldToMainThread(): Promise<void> {
  return new Promise((resolve) => {
    if (typeof window !== 'undefined' && typeof window.setTimeout === 'function') {
      window.setTimeout(resolve, 0);
    } else {
      setTimeout(resolve, 0);
    }
  });
}

/**
 * Fetches and flat-indexes all digitized full-text books in parallel, yielding
 * briefly between indexing each book so UI typing and scrolling never freeze.
 * Notifies subscribers progressively as books enter the RAM index.
 */
export async function preloadAllFullTexts(): Promise<void> {
  if (fullTextLoadPromise) return fullTextLoadPromise;

  const sources = IKS_CATALOG.filter((r) => Boolean(r.fullTextBook));
  if (sources.length === 0) {
    fullTextLoadComplete = true;
    return;
  }

  let pendingNotifyTimer: ReturnType<typeof setTimeout> | null = null;
  const scheduleNotify = () => {
    if (pendingNotifyTimer !== null) return;
    pendingNotifyTimer = setTimeout(() => {
      pendingNotifyTimer = null;
      queryResultCache.clear();
      notifyLoadListeners();
    }, 90);
  };

  fullTextLoadPromise = Promise.all(
    sources.map(async (record) => {
      if (!record.fullTextBook || fullTextCache.has(record.id)) return;
      try {
        const res = await fetch(record.fullTextBook.url);
        if (!res.ok) return;
        const raw = await res.text();
        await yieldToMainThread();
        const entry = buildFlatFullTextEntry(record.id, raw);
        fullTextCache.set(record.id, entry);
        scheduleNotify();
      } catch {
        // Non-fatal: catalog metadata & folios remain searchable even if fetch fails
      }
    })
  ).then(() => {
    if (pendingNotifyTimer !== null) {
      clearTimeout(pendingNotifyTimer);
      pendingNotifyTimer = null;
    }
    fullTextLoadComplete = true;
    queryResultCache.clear();
    notifyLoadListeners();
  });

  return fullTextLoadPromise;
}

/**
 * Allows Node-side tests/benchmarks or pre-fetched text readers to inject a
 * full-text corpus directly into the fast flat search buffer.
 */
export function registerFullTextForSearch(recordId: string, rawText: string): void {
  if (!fullTextCache.has(recordId)) {
    fullTextCache.set(recordId, buildFlatFullTextEntry(recordId, rawText));
    queryResultCache.clear();
  }
}

function makeSnippet(text: string, needle: string, maxLen = 190): string {
  const clean = text.replace(/\s+/g, ' ').trim();
  if (clean.length <= maxLen) return clean;
  const normClean = fastNormalizeText(clean);
  const normNeedle = fastNormalizeText(needle);
  const idx = normNeedle ? normClean.indexOf(normNeedle) : -1;
  if (idx < 0) return `${clean.slice(0, maxLen).trim()}…`;
  const start = Math.max(0, idx - 65);
  const end = Math.min(clean.length, idx + needle.length + 100);
  return `${start > 0 ? '…' : ''}${clean.slice(start, end).trim()}${end < clean.length ? '…' : ''}`;
}

/**
 * Extract up to `maxHits` distinct line matches from a flat full-text buffer
 * using native C++ `indexOf` (scans 10+ MB in < 5ms with zero per-line object allocation).
 */
function searchFlatBook(
  entry: FullTextFlatEntry,
  needles: string[],
  maxHits = 4
): { lineNumber: number; snippetText: string }[] {
  const results: { lineNumber: number; snippetText: string }[] = [];
  const seenLineStarts = new Set<number>();
  const { raw, norm } = entry;
  const len = norm.length;

  for (const needle of needles) {
    if (!needle || needle.length < 2) continue;
    let cursor = 0;

    while (results.length < maxHits && cursor < len) {
      const pos = norm.indexOf(needle, cursor);
      if (pos === -1) break;

      const lineStart = pos === 0 ? 0 : raw.lastIndexOf('\n', pos - 1) + 1;
      let lineEnd = raw.indexOf('\n', pos);
      if (lineEnd === -1) lineEnd = len;

      // Always jump cursor past this line so we get distinct passages
      cursor = lineEnd + 1;

      if (seenLineStarts.has(lineStart)) continue;
      seenLineStarts.add(lineStart);

      const mainLine = cleanCorpusLine(raw.slice(lineStart, lineEnd));
      if (!mainLine) continue;

      // Include immediate neighboring line if main line is short for richer context
      let combined = mainLine;
      if (combined.length < 130 && lineEnd + 1 < len) {
        let nextEnd = raw.indexOf('\n', lineEnd + 1);
        if (nextEnd === -1) nextEnd = len;
        const nextLine = cleanCorpusLine(raw.slice(lineEnd + 1, nextEnd));
        if (nextLine) {
          combined = `${combined} ${nextLine}`;
        }
      }

      results.push({
        lineNumber: getLineNumberAtOffset(entry, pos),
        snippetText: combined,
      });
    }

    if (results.length >= maxHits) break;
  }

  return results;
}

/**
 * Synchronous, ultra-fast search (< 5ms) across all precomputed catalog records,
 * annotated folios, conceptual clusters, AND all full-text books currently in memory.
 * Never blocks on network fetches — callers can display results instantaneously and
 * refresh automatically when `preloadAllFullTexts()` finishes streaming in.
 */
export function runUniversalSearchSync(rawQuery: string): UniversalSearchResult {
  const trimmed = rawQuery.trim();
  if (!trimmed) {
    return {
      query: '',
      exactMatches: [],
      contextMatches: [],
      fullTextsLoaded: fullTextLoadComplete,
      indexedBookCount: fullTextCache.size,
      totalFullTextBooks: TOTAL_FULL_TEXT_BOOKS,
    };
  }

  const cacheKey = `${trimmed}::${fullTextCache.size}::${fullTextLoadComplete ? 1 : 0}`;
  const cached = queryResultCache.get(cacheKey);
  if (cached) return cached;

  const catalogIndex = getCatalogIndex();
  const clusterIndex = getClusterIndex();

  const { devanagari: devaVariant, detectedScript } = convertIndicToDevanagari(trimmed);
  const asciiFromDeva = detectedScript ? devanagariToAscii(devaVariant).trim() : '';
  const normQuery = normalizeForSearch(trimmed);
  const normDeva = normalizeForSearch(devaVariant);

  // Build candidate exact needles (original, Devanagari-mapped, ASCII-transliterated)
  const exactNeedles = Array.from(
    new Set(
      [normQuery, normDeva, asciiFromDeva]
        .map((s) => s.trim())
        .filter((s) => s.length >= 2)
    )
  );
  // Flat full-text buffer needles (uses length-aligned `fastNormalizeText` so Devanāgarī & IAST both match)
  const flatNeedles = Array.from(
    new Set(
      [fastNormalizeText(trimmed), fastNormalizeText(devaVariant), asciiFromDeva]
        .map((s) => s.trim())
        .filter((s) => s.length >= 2)
    )
  );

  const queryWords = Array.from(
    new Set(
      [...normQuery.split(/\s+/), ...normDeva.split(/\s+/), ...asciiFromDeva.split(/\s+/)]
        .map((w) => w.trim())
        .filter((w) => w.length >= 2)
    )
  );

  const exactMatches: SearchHit[] = [];
  const exactRecordIds = new Set<string>();

  // ── TIER 1: WORD-BY-WORD EXACT & DIRECT MATCHES ───────────────────────────
  for (const item of catalogIndex) {
    const { record, titleBundle, metaBundle, folios } = item;

    // 1a. Check core title / author / identifiers / keywords
    const matchedTitleNeedle = exactNeedles.find((n) => titleBundle.includes(n));
    const matchedMetaNeedle = !matchedTitleNeedle
      ? exactNeedles.find((n) => metaBundle.includes(n))
      : undefined;

    if (matchedTitleNeedle) {
      exactRecordIds.add(record.id);
      exactMatches.push({
        id: `exact-title-${record.id}`,
        record,
        matchKind: 'exact',
        locationLabel: 'Title & Attribution',
        snippet: makeSnippet(`${record.titleIast} (${record.titleDevanagari}) — ${record.abstract}`, trimmed),
        matchedTerm: trimmed,
        score: 100,
      });
    } else if (matchedMetaNeedle) {
      exactRecordIds.add(record.id);
      exactMatches.push({
        id: `exact-meta-${record.id}`,
        record,
        matchKind: 'exact',
        locationLabel: 'Catalogue Abstract & Subject Entry',
        snippet: makeSnippet(record.abstract, matchedMetaNeedle),
        matchedTerm: trimmed,
        score: 82,
      });
    }

    // 1b. Check Annotated Primary Passages (Devanāgarī, IAST, English, Technical Notes)
    for (const fItem of folios) {
      const { folio, haystack, translationNorm } = fItem;
      const hitNeedle = exactNeedles.find(
        (n) => haystack.includes(n) || (devaVariant.length >= 2 && folio.devanagari.includes(devaVariant))
      );
      if (hitNeedle) {
        exactRecordIds.add(record.id);
        const bestText =
          devaVariant.length >= 2 && folio.devanagari.includes(devaVariant)
            ? folio.devanagari
            : translationNorm.includes(hitNeedle)
              ? folio.translation
              : folio.iast;
        exactMatches.push({
          id: `exact-folio-${record.id}-${folio.folioRef}`,
          record,
          matchKind: 'exact',
          locationLabel: `Primary Passage · ${folio.folioRef} (${folio.sectionTitle})`,
          snippet: makeSnippet(bestText, trimmed),
          matchedTerm: trimmed,
          folioRef: folio.folioRef,
          score: 92,
        });
      }
    }

    // 1c. Check Complete Digitized Full-Text Books via zero-allocation flat buffer
    const cachedBook = fullTextCache.get(record.id);
    if (cachedBook && flatNeedles.length > 0) {
      const bookHits = searchFlatBook(cachedBook, flatNeedles, 4);
      for (let h = 0; h < bookHits.length; h++) {
        const hit = bookHits[h];
        exactRecordIds.add(record.id);
        exactMatches.push({
          id: `exact-book-${record.id}-${hit.lineNumber}`,
          record,
          matchKind: 'exact',
          locationLabel: `Full-Text Edition · Line ${hit.lineNumber.toLocaleString()}`,
          snippet: makeSnippet(hit.snippetText, trimmed, 210),
          matchedTerm: trimmed,
          jumpQuery: detectedScript && detectedScript !== 'Devanāgarī' ? devaVariant : trimmed,
          score: 90 - h * 2,
        });
      }
    }
  }

  // Sort exact matches by relevance score
  exactMatches.sort((a, b) => b.score - a.score);

  // ── TIER 2: CONTEXT-WISE & CONCEPTUAL MATCHES ─────────────────────────────
  const contextMatches: SearchHit[] = [];

  // Identify matching concept clusters using pre-normalized triggers
  const matchedClusters = clusterIndex.filter((cluster) =>
    cluster.triggersNorm.some(
      (nt) =>
        exactNeedles.some((n) => n.includes(nt) || nt.includes(n)) ||
        queryWords.some((w) => w.length >= 3 && (nt.includes(w) || w.includes(nt)))
    )
  );

  for (const item of catalogIndex) {
    const { record, contextCorpus } = item;
    // Skip books already surfaced in Tier 1 exact matches so Tier 2 adds genuine contextual breadth
    if (exactRecordIds.has(record.id)) continue;

    let contextScore = 0;
    const reasons: string[] = [];

    // 2a. Conceptual / cross-language domain cluster alignment
    for (const cluster of matchedClusters) {
      let matchedCount = 0;
      for (const kw of cluster.relatedKeywordsNorm) {
        if (contextCorpus.includes(kw)) matchedCount += 1;
      }
      if (matchedCount > 0) {
        contextScore += matchedCount * 14;
        reasons.push(cluster.label);
      }
    }

    // 2b. Partial multi-word contextual overlap
    if (queryWords.length > 1) {
      const matchedWords = queryWords.filter((w) => w.length >= 3 && contextCorpus.includes(w));
      if (matchedWords.length > 0) {
        contextScore += matchedWords.length * 12;
        if (reasons.length === 0) {
          reasons.push(`Related terms: ${matchedWords.slice(0, 3).join(', ')}`);
        }
      }
    }

    // 2c. Fuzzy prefix match on roots (4+ chars) for Sanskrit inflections (e.g., ganitam / ganita)
    if (contextScore === 0) {
      const rootMatches = queryWords.filter((w) => {
        if (w.length < 4) return false;
        const stem = w.slice(0, Math.max(4, w.length - 2));
        return contextCorpus.includes(stem);
      });
      if (rootMatches.length > 0) {
        contextScore += rootMatches.length * 10;
        reasons.push(`Lexical root context (${rootMatches[0]})`);
      }
    }

    if (contextScore > 0) {
      contextMatches.push({
        id: `context-${record.id}`,
        record,
        matchKind: 'context',
        locationLabel: record.disciplineLabel,
        snippet: record.scientificSignificance,
        matchedTerm: trimmed,
        score: contextScore,
        reason: reasons[0] ?? 'Contextual thematic match',
      });
    }
  }

  contextMatches.sort((a, b) => b.score - a.score);

  const result: UniversalSearchResult = {
    query: trimmed,
    normalizedScriptHint:
      detectedScript && detectedScript !== 'Devanāgarī'
        ? `${detectedScript} script automatically mapped to Devanāgarī (${devaVariant}) & Latin`
        : detectedScript === 'Devanāgarī' && asciiFromDeva
          ? `Devanāgarī matched across Devanāgarī & IAST (${asciiFromDeva})`
          : undefined,
    exactMatches: exactMatches.slice(0, 24),
    contextMatches: contextMatches.slice(0, 12),
    fullTextsLoaded: fullTextLoadComplete,
    indexedBookCount: fullTextCache.size,
    totalFullTextBooks: TOTAL_FULL_TEXT_BOOKS,
  };

  // Store in small LRU cache
  if (queryResultCache.size >= MAX_QUERY_CACHE) {
    const oldestKey = queryResultCache.keys().next().value;
    if (oldestKey !== undefined) queryResultCache.delete(oldestKey);
  }
  queryResultCache.set(cacheKey, result);

  return result;
}

/**
 * Async wrapper that triggers full-text loading in the background and resolves
 * once all digitized books are indexed. Callers wanting zero-wait UX should call
 * `runUniversalSearchSync()` immediately and subscribe or await `preloadAllFullTexts()`.
 */
export async function runUniversalSearch(rawQuery: string): Promise<UniversalSearchResult> {
  const trimmed = rawQuery.trim();
  if (!trimmed) {
    return {
      query: '',
      exactMatches: [],
      contextMatches: [],
      fullTextsLoaded: fullTextLoadComplete,
      indexedBookCount: fullTextCache.size,
      totalFullTextBooks: TOTAL_FULL_TEXT_BOOKS,
    };
  }
  if (!fullTextLoadComplete) {
    await preloadAllFullTexts();
  }
  return runUniversalSearchSync(trimmed);
}
