/**
 * Universal Multilingual Anuvāda (Translation) Service
 *
 * - Defaults strictly to English ('en') across all treatises and editions.
 * - Supports Bengali (বাংলা) prominently alongside all major Indian languages,
 *   world languages, and any custom user-specified language everywhere in the archive.
 * - Uses embedded Hindi anuvāda zero-latency when Hindi is requested on texts
 *   carrying it (e.g. Suśruta Saṁhitā), and passes Sanskrit + Hindi + English
 *   context to the server-side /api/translate endpoint so Bengali and other Indic
 *   translations faithfully preserve classical Indian terminology and register.
 * - Maintains a two-tier (memory + bounded localStorage) LRU cache per language,
 *   record, and passage so revisiting pages is instant.
 */

export interface AnuvadaLanguage {
  code: string;
  name: string;
  nativeName: string;
  group: 'default' | 'indic' | 'world' | 'custom';
  dir?: 'ltr' | 'rtl';
  usesIndicFont?: boolean;
}

export const DEFAULT_ANUVADA_LANGUAGE: AnuvadaLanguage = {
  code: 'en',
  name: 'English',
  nativeName: 'English',
  group: 'default',
  dir: 'ltr',
};

export const BENGALI_ANUVADA_LANGUAGE: AnuvadaLanguage = {
  code: 'bn',
  name: 'Bengali',
  nativeName: 'বাংলা',
  group: 'indic',
  dir: 'ltr',
  usesIndicFont: true,
};

export const HINDI_ANUVADA_LANGUAGE: AnuvadaLanguage = {
  code: 'hi',
  name: 'Hindi',
  nativeName: 'हिन्दी',
  group: 'indic',
  dir: 'ltr',
  usesIndicFont: true,
};

export const QUICK_ANUVADA_LANGUAGES: AnuvadaLanguage[] = [
  DEFAULT_ANUVADA_LANGUAGE,
  BENGALI_ANUVADA_LANGUAGE,
  HINDI_ANUVADA_LANGUAGE,
];

export const INDIC_ANUVADA_LANGUAGES: AnuvadaLanguage[] = [
  BENGALI_ANUVADA_LANGUAGE,
  HINDI_ANUVADA_LANGUAGE,
  { code: 'as', name: 'Assamese', nativeName: 'অসমীয়া', group: 'indic', usesIndicFont: true },
  { code: 'gu', name: 'Gujarati', nativeName: 'ગુજરાતી', group: 'indic', usesIndicFont: true },
  { code: 'kn', name: 'Kannada', nativeName: 'ಕನ್ನಡ', group: 'indic', usesIndicFont: true },
  { code: 'ks', name: 'Kashmiri', nativeName: 'कॉशुर', group: 'indic', usesIndicFont: true },
  { code: 'kok', name: 'Konkani', nativeName: 'कोंकणी', group: 'indic', usesIndicFont: true },
  { code: 'mai', name: 'Maithili', nativeName: 'मैथिली', group: 'indic', usesIndicFont: true },
  { code: 'ml', name: 'Malayalam', nativeName: 'മലയാളം', group: 'indic', usesIndicFont: true },
  { code: 'mni', name: 'Manipuri', nativeName: 'মৈতৈলোন্', group: 'indic', usesIndicFont: true },
  { code: 'mr', name: 'Marathi', nativeName: 'मराठी', group: 'indic', usesIndicFont: true },
  { code: 'ne', name: 'Nepali', nativeName: 'नेपाली', group: 'indic', usesIndicFont: true },
  { code: 'or', name: 'Odia', nativeName: 'ଓଡ଼ିଆ', group: 'indic', usesIndicFont: true },
  { code: 'pa', name: 'Punjabi', nativeName: 'ਪੰਜਾਬੀ', group: 'indic', usesIndicFont: true },
  {
    code: 'sa-prose',
    name: 'Simple Sanskrit Anvaya',
    nativeName: 'संस्कृतम् · सरल अन्वय',
    group: 'indic',
    usesIndicFont: true,
  },
  { code: 'sat', name: 'Santali', nativeName: 'ᱥᱟᱱᱛᱟᱲᱤ', group: 'indic', usesIndicFont: true },
  { code: 'sd', name: 'Sindhi', nativeName: 'सिन्धी', group: 'indic', usesIndicFont: true },
  { code: 'ta', name: 'Tamil', nativeName: 'தமிழ்', group: 'indic', usesIndicFont: true },
  { code: 'te', name: 'Telugu', nativeName: 'తెలుగు', group: 'indic', usesIndicFont: true },
  { code: 'ur', name: 'Urdu', nativeName: 'اردو', group: 'indic', dir: 'rtl' },
];

export const WORLD_ANUVADA_LANGUAGES: AnuvadaLanguage[] = [
  { code: 'ar', name: 'Arabic', nativeName: 'العربية', group: 'world', dir: 'rtl' },
  { code: 'zh', name: 'Chinese (Simplified)', nativeName: '中文', group: 'world' },
  { code: 'fr', name: 'French', nativeName: 'Français', group: 'world' },
  { code: 'de', name: 'German', nativeName: 'Deutsch', group: 'world' },
  { code: 'ja', name: 'Japanese', nativeName: '日本語', group: 'world' },
  { code: 'ko', name: 'Korean', nativeName: '한국어', group: 'world' },
  { code: 'pt', name: 'Portuguese', nativeName: 'Português', group: 'world' },
  { code: 'ru', name: 'Russian', nativeName: 'Русский', group: 'world' },
  { code: 'es', name: 'Spanish', nativeName: 'Español', group: 'world' },
];

export const ALL_PRESET_LANGUAGES: AnuvadaLanguage[] = [
  DEFAULT_ANUVADA_LANGUAGE,
  ...INDIC_ANUVADA_LANGUAGES,
  ...WORLD_ANUVADA_LANGUAGES,
];

export function findPresetLanguage(code: string): AnuvadaLanguage | undefined {
  return ALL_PRESET_LANGUAGES.find((l) => l.code === code);
}

export function createCustomAnuvadaLanguage(rawInput: string): AnuvadaLanguage | null {
  const cleaned = rawInput
    .replace(/[\u0000-\u001F\u007F]/g, '')
    .trim()
    .slice(0, 60);
  if (cleaned.length < 2) return null;

  const lower = cleaned.toLowerCase();
  const presetMatch = ALL_PRESET_LANGUAGES.find(
    (l) =>
      l.code.toLowerCase() === lower ||
      l.name.toLowerCase() === lower ||
      l.nativeName.toLowerCase() === lower
  );
  if (presetMatch) return presetMatch;

  const isRtl = /\b(arabic|urdu|persian|farsi|hebrew|pashto|sindhi)\b/i.test(cleaned);
  return {
    code: `custom:${lower.replace(/[^a-z0-9\u0080-\uffff]+/gi, '-')}`,
    name: cleaned,
    nativeName: cleaned,
    group: 'custom',
    dir: isRtl ? 'rtl' : 'ltr',
  };
}

export function formatLanguageDescriptor(lang: AnuvadaLanguage): string {
  if (lang.code === 'en') return 'English';
  if (lang.nativeName === lang.name) return lang.name;
  return `${lang.nativeName} (${lang.name})`;
}

export interface TranslatedPassagePayload {
  translation: string;
  summary?: string;
  technicalNote?: string;
  sourceKind?: 'embedded-hindi' | 'ai-from-hindi' | 'ai';
}

export interface TranslateItemInput {
  id: string;
  sanskrit?: string;
  english?: string;
  hindi?: string;
  summary?: string;
  technicalNote?: string;
}

const STORAGE_CACHE_KEY = 'bvk_anuvada_cache_v1';
const MAX_LOCAL_CACHE_ENTRIES = 420;
const memoryCache = new Map<string, TranslatedPassagePayload>();
let localCacheLoaded = false;

function makeCacheKey(lang: AnuvadaLanguage, recordId: string, itemId: string): string {
  return `${lang.code.toLowerCase()}::${recordId}::${itemId}`;
}

function hydrateMemoryCacheFromStorage(): void {
  if (localCacheLoaded || typeof window === 'undefined') return;
  localCacheLoaded = true;
  try {
    const raw = window.localStorage.getItem(STORAGE_CACHE_KEY);
    if (!raw) return;
    const parsed = JSON.parse(raw) as Record<string, TranslatedPassagePayload>;
    if (!parsed || typeof parsed !== 'object') return;
    for (const [k, v] of Object.entries(parsed)) {
      if (v && typeof v.translation === 'string') {
        memoryCache.set(k, v);
      }
    }
  } catch {
    // Ignore storage read errors
  }
}

function persistMemoryCacheToStorage(): void {
  if (typeof window === 'undefined') return;
  try {
    const entries = Array.from(memoryCache.entries());
    const sliced =
      entries.length > MAX_LOCAL_CACHE_ENTRIES
        ? entries.slice(entries.length - MAX_LOCAL_CACHE_ENTRIES)
        : entries;
    const obj: Record<string, TranslatedPassagePayload> = {};
    for (const [k, v] of sliced) {
      obj[k] = v;
    }
    window.localStorage.setItem(STORAGE_CACHE_KEY, JSON.stringify(obj));
  } catch {
    // Ignore quota/storage write errors
  }
}

export function getCachedTranslation(
  lang: AnuvadaLanguage,
  recordId: string,
  itemId: string
): TranslatedPassagePayload | undefined {
  hydrateMemoryCacheFromStorage();
  const key = makeCacheKey(lang, recordId, itemId);
  const hit = memoryCache.get(key);
  if (hit !== undefined) {
    memoryCache.delete(key);
    memoryCache.set(key, hit);
  }
  return hit;
}

export function setCachedTranslation(
  lang: AnuvadaLanguage,
  recordId: string,
  itemId: string,
  payload: TranslatedPassagePayload
): void {
  hydrateMemoryCacheFromStorage();
  const key = makeCacheKey(lang, recordId, itemId);
  memoryCache.delete(key);
  memoryCache.set(key, payload);
  persistMemoryCacheToStorage();
}

export async function translateItemsBatch(params: {
  targetLanguage: AnuvadaLanguage;
  recordId: string;
  sourceTitle: string;
  items: TranslateItemInput[];
  signal?: AbortSignal;
}): Promise<Record<string, TranslatedPassagePayload>> {
  const { targetLanguage, recordId, sourceTitle, items, signal } = params;
  const output: Record<string, TranslatedPassagePayload> = {};

  if (targetLanguage.code === 'en' || items.length === 0) {
    return output;
  }

  const uncached: TranslateItemInput[] = [];
  for (const item of items) {
    // Fast zero-latency path: when Hindi is requested and embedded Hindi already exists
    if (targetLanguage.code === 'hi' && item.hindi) {
      const payload: TranslatedPassagePayload = {
        translation: item.hindi,
        summary: item.summary,
        technicalNote: item.technicalNote,
        sourceKind: 'embedded-hindi',
      };
      output[item.id] = payload;
      continue;
    }

    const cached = getCachedTranslation(targetLanguage, recordId, item.id);
    if (cached) {
      output[item.id] = cached;
      continue;
    }

    uncached.push(item);
  }

  if (uncached.length === 0) {
    return output;
  }

  const targetDescriptor =
    targetLanguage.code === 'sa-prose'
      ? 'Simple Classical Sanskrit Prose (सरल संस्कृत अन्वय / व्याख्या in Devanāgarī)'
      : targetLanguage.nativeName !== targetLanguage.name
        ? `${targetLanguage.name} (${targetLanguage.nativeName})`
        : targetLanguage.name;

  const response = await fetch('/api/translate', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    signal,
    body: JSON.stringify({
      targetLanguage: targetDescriptor,
      sourceTitle,
      items: uncached,
    }),
  });

  if (!response.ok) {
    let errorMsg = `Translation request failed (${response.status}).`;
    try {
      const errBody = (await response.json()) as { error?: string };
      if (errBody?.error) errorMsg = errBody.error;
    } catch {
      // Keep default status message
    }
    throw new Error(errorMsg);
  }

  const data = (await response.json()) as {
    translations?: Array<{
      id: string;
      translation?: string;
      summary?: string;
      technicalNote?: string;
    }>;
  };

  const byId = new Map(uncached.map((i) => [i.id, i]));
  for (const row of data.translations ?? []) {
    if (!row || typeof row.id !== 'string' || typeof row.translation !== 'string') continue;
    const orig = byId.get(row.id);
    const payload: TranslatedPassagePayload = {
      translation: row.translation.trim(),
      summary: row.summary?.trim() || undefined,
      technicalNote: row.technicalNote?.trim() || undefined,
      sourceKind: orig?.hindi ? 'ai-from-hindi' : 'ai',
    };
    if (payload.translation) {
      setCachedTranslation(targetLanguage, recordId, row.id, payload);
      output[row.id] = payload;
    }
  }

  return output;
}
