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
}

interface FullTextCacheEntry {
  recordId: string;
  lines: { lineNumber: number; text: string; norm: string }[];
}

const fullTextCache = new Map<string, FullTextCacheEntry>();
let fullTextLoadPromise: Promise<void> | null = null;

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
      'astronomy', 'cosmology', 'jyotisa', 'jyotish', 'planet', 'orbit', 'eclipse', 'sun', 'surya',
      'moon', 'star', 'nakshatra', 'calendar', 'solar', 'lunar', 'grahana', 'sine', 'jya',
      'trigonometry', 'aryabhata', 'nilakantha', 'kerala', 'brahmacatuspadi', 'brahmavijnana',
      'madhusudana', 'ojha', 'prajapati', 'sutratma', 'gatividya', 'srmara', 'sodasindra', 'upanishad',
      'ज्योतिष', 'सूर्य', 'ग्रह', 'ग्रहण', 'खगोल', 'ब्रह्मचतुष्पदी', 'ब्रह्मविज्ञान', 'मधुसूदन', 'प्रजापति', 'गतिविद्या', 'सूत्रात्मा', 'सृमर',
    ],
    relatedKeywords: [
      'astronomy', 'cosmology', 'jyotisa', 'surya', 'planetary', 'epicycle', 'sine', 'trigonometry',
      'aryabhatiya', 'tantrasangraha', 'siddhanta', 'eclipse', 'longitude', 'rotation',
      'brahmacatuspadi', 'madhusudana', 'brahmavijnana', 'prajapati', 'gatividya', 'srmara', 'sodasindra',
    ],
  },
  {
    label: 'Mathematics, Arithmetic, Algebra & Geometry (Gaṇita)',
    triggers: [
      'math', 'mathematics', 'ganita', 'ganit', 'algebra', 'arithmetic', 'geometry',
      'pythagoras', 'pythagorean', 'zero', 'shunya', 'pi', 'circle', 'square', 'triangle',
      'fraction', 'equation', 'kuttaka', 'calculus', 'series', 'lilavati', 'bhaskara',
      'sulba', 'baudhayana', 'गणित', 'लीलावती', 'शून्य', 'ज्यामिति', 'बीजगणित', 'वर्ग', 'पाटीगणित',
    ],
    relatedKeywords: [
      'ganita', 'lilavati', 'sulbasutra', 'arithmetic', 'geometry', 'kuttaka',
      'diagonal', 'sqrt', 'combinatorics', 'infinite series', 'zero', 'bhaskara', 'aryabhata',
    ],
  },
  {
    label: 'Medicine, Surgery & Clinical Diagnostics (Āyurveda & Śalya)',
    triggers: [
      'medicine', 'medical', 'ayurveda', 'ayurved', 'surgery', 'surgical', 'doctor',
      'physician', 'health', 'disease', 'anatomy', 'rhinoplasty', 'susruta', 'sushruta',
      'caraka', 'charaka', 'herb', 'pharmacology', 'dosha', 'clinical', 'treatment',
      'आयुर्वेद', 'शल्य', 'चिकित्सा', 'चरक', 'सुश्रुत', 'रोग', 'औषध',
    ],
    relatedKeywords: [
      'ayurveda', 'salya', 'susruta', 'caraka', 'surgical', 'instrument', 'rhinoplasty',
      'clinical', 'epistemology', 'dosha', 'pharmacology', 'diagnostics',
    ],
  },
  {
    label: 'Chemistry, Alchemy & Metallurgy (Rasāyana & Dhātuvāda)',
    triggers: [
      'chemistry', 'chemical', 'rasayana', 'rasayan', 'alchemy', 'mercury', 'parada',
      'rasa', 'metal', 'metallurgy', 'zinc', 'gold', 'silver', 'copper', 'iron', 'steel',
      'crucible', 'furnace', 'distillation', 'retort', 'acid', 'alkali', 'flame', 'assay',
      'ray', 'rasarnava', 'rasaratna', 'anandakanda', 'samskara', 'bhasma', 'vedha', 'druti',
      'patana', 'रसायन', 'पारद', 'धातु', 'जस्ता', 'रसार्णव', 'भस्म', 'आनन्दकन्द', 'संस्कार', 'वेध',
    ],
    relatedKeywords: [
      'rasayana', 'chemistry', 'mercury', 'zinc', 'distillation', 'crucible', 'yantra',
      'metallurgy', 'rasarnava', 'rasaratnasamuccaya', 'anandakanda', 'bhasma', 'samskara',
      'flame', 'assay', 'alloy', 'mineral', 'patana', 'druti',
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
    label: 'Agronomy, Botany, Forestry & Ecology (Kṛṣi & Vṛkṣāyurveda)',
    triggers: [
      'agriculture', 'farming', 'crop', 'soil', 'seed', 'plant', 'botany', 'tree', 'forest',
      'ecology', 'water', 'rain', 'irrigation', 'manure', 'fertilizer', 'compost',
      'kunapajala', 'vrksayurveda', 'vrikshayurveda', 'krishi', 'krsi', 'surapala', 'parashara',
      'कृषि', 'वृक्ष', 'वृक्षायुर्वेद', 'बीज', 'मृदा', 'उद्यान', 'फसल', 'खेती',
    ],
    relatedKeywords: [
      'vrksayurveda', 'krishi', 'botany', 'agronomy', 'soil', 'seed', 'kunapajala',
      'grafting', 'horticulture', 'surapala', 'tree', 'plant', 'ecology',
    ],
  },
];

export async function preloadAllFullTexts(): Promise<void> {
  if (fullTextLoadPromise) return fullTextLoadPromise;

  const sources = IKS_CATALOG.filter((r) => Boolean(r.fullTextBook));
  fullTextLoadPromise = Promise.all(
    sources.map(async (record) => {
      if (!record.fullTextBook || fullTextCache.has(record.id)) return;
      try {
        const res = await fetch(record.fullTextBook.url);
        if (!res.ok) return;
        const raw = await res.text();
        const rawLines = raw.replace(/\r\n/g, '\n').replace(/\r/g, '\n').split('\n');
        const indexed = rawLines
          .map((text, idx) => {
            const trimmed = text.trim();
            return {
              lineNumber: idx + 1,
              text: trimmed,
              norm: normalizeForSearch(trimmed),
            };
          })
          .filter((l) => l.text.length > 0);
        fullTextCache.set(record.id, { recordId: record.id, lines: indexed });
      } catch {
        // Non-fatal: catalog metadata & folios remain searchable even if fetch fails
      }
    })
  ).then(() => undefined);

  return fullTextLoadPromise;
}

function makeSnippet(text: string, needle: string, maxLen = 190): string {
  const clean = text.replace(/\s+/g, ' ').trim();
  if (clean.length <= maxLen) return clean;
  const idx = clean.toLowerCase().indexOf(needle.toLowerCase());
  if (idx < 0) return `${clean.slice(0, maxLen).trim()}…`;
  const start = Math.max(0, idx - 65);
  const end = Math.min(clean.length, idx + needle.length + 100);
  return `${start > 0 ? '…' : ''}${clean.slice(start, end).trim()}${end < clean.length ? '…' : ''}`;
}

/**
 * Searches across ALL 12 indexed books AND all digitized full-text books in any
 * supported script/language, returning:
 *   1) exactMatches  — Word-by-word / direct substring hits first
 *   2) contextMatches — Conceptual, cross-language, and thematic matches second
 */
export async function runUniversalSearch(rawQuery: string): Promise<UniversalSearchResult> {
  const trimmed = rawQuery.trim();
  if (!trimmed) {
    return {
      query: '',
      exactMatches: [],
      contextMatches: [],
      fullTextsLoaded: fullTextCache.size > 0,
    };
  }

  // Ensure full-text digitized books are loaded into memory
  await preloadAllFullTexts();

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
  for (const record of IKS_CATALOG) {
    // 1a. Check core title / author / identifiers / keywords
    const titleBundle = normalizeForSearch(
      `${record.titleIast} ${record.titleDevanagari} ${record.titleEnglish} ${record.author} ${record.accessionNumber}`
    );
    const metaBundle = normalizeForSearch(
      `${record.abstract} ${record.scientificSignificance} ${record.schoolTradition} ${record.provenanceRegion} ${record.disciplineLabel} ${record.disciplineSanskrit} ${record.iksKeywords.join(' ')} ${record.lcshSubjects.join(' ')}`
    );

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
    for (const folio of record.folios) {
      const folioHaystack = normalizeForSearch(
        `${folio.sectionTitle} ${folio.devanagari} ${folio.iast} ${folio.translation} ${folio.technicalNote}`
      );
      const hitNeedle = exactNeedles.find(
        (n) => folioHaystack.includes(n) || folio.devanagari.includes(devaVariant)
      );
      if (hitNeedle) {
        exactRecordIds.add(record.id);
        const bestText = folio.devanagari.includes(devaVariant)
          ? folio.devanagari
          : folio.translation.toLowerCase().includes(hitNeedle)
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

    // 1c. Check Complete Digitized Full-Text Books (up to 4 representative lines per book)
    const cachedBook = fullTextCache.get(record.id);
    if (cachedBook) {
      let bookHits = 0;
      for (let i = 0; i < cachedBook.lines.length; i++) {
        const line = cachedBook.lines[i];
        const hit =
          exactNeedles.some((n) => line.norm.includes(n)) ||
          (devaVariant.length >= 2 && line.text.includes(devaVariant));

        if (hit) {
          exactRecordIds.add(record.id);
          const prevText = cachedBook.lines[i - 1]?.text ?? '';
          const nextText = cachedBook.lines[i + 1]?.text ?? '';
          const combined = [prevText, line.text, nextText].filter(Boolean).join(' ');
          exactMatches.push({
            id: `exact-book-${record.id}-${line.lineNumber}`,
            record,
            matchKind: 'exact',
            locationLabel: `Full-Text Edition · Line ${line.lineNumber.toLocaleString()}`,
            snippet: makeSnippet(combined, trimmed, 210),
            matchedTerm: trimmed,
            jumpQuery: detectedScript && detectedScript !== 'Devanāgarī' ? devaVariant : trimmed,
            score: 90 - bookHits * 2,
          });
          bookHits += 1;
          if (bookHits >= 4) break;
        }
      }
    }
  }

  // Sort exact matches by relevance score
  exactMatches.sort((a, b) => b.score - a.score);

  // ── TIER 2: CONTEXT-WISE & CONCEPTUAL MATCHES ─────────────────────────────
  const contextMatches: SearchHit[] = [];

  // Identify matching concept clusters
  const matchedClusters = CONCEPT_CLUSTERS.filter((cluster) =>
    cluster.triggers.some((t) => {
      const nt = normalizeForSearch(t);
      return (
        exactNeedles.some((n) => n.includes(nt) || nt.includes(n)) ||
        queryWords.some((w) => w.length >= 3 && (nt.includes(w) || w.includes(nt)))
      );
    })
  );

  for (const record of IKS_CATALOG) {
    // Skip books already surfaced in Tier 1 exact matches so Tier 2 adds genuine contextual breadth
    if (exactRecordIds.has(record.id)) continue;

    const fullContextCorpus = normalizeForSearch(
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
    );

    let contextScore = 0;
    const reasons: string[] = [];

    // 2a. Conceptual / cross-language domain cluster alignment
    for (const cluster of matchedClusters) {
      const matchedConceptTerms = cluster.relatedKeywords.filter((kw) =>
        fullContextCorpus.includes(normalizeForSearch(kw))
      );
      if (matchedConceptTerms.length > 0) {
        contextScore += matchedConceptTerms.length * 14;
        reasons.push(cluster.label);
      }
    }

    // 2b. Partial multi-word contextual overlap
    if (queryWords.length > 1) {
      const matchedWords = queryWords.filter((w) => w.length >= 3 && fullContextCorpus.includes(w));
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
        return fullContextCorpus.includes(stem);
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

  return {
    query: trimmed,
    normalizedScriptHint:
      detectedScript && detectedScript !== 'Devanāgarī'
        ? `${detectedScript} script automatically mapped to Devanāgarī (${devaVariant}) & Latin`
        : detectedScript === 'Devanāgarī' && asciiFromDeva
          ? `Devanāgarī matched across Devanāgarī & IAST (${asciiFromDeva})`
          : undefined,
    exactMatches: exactMatches.slice(0, 24),
    contextMatches: contextMatches.slice(0, 12),
    fullTextsLoaded: fullTextCache.size > 0,
  };
}
