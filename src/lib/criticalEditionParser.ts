/**
 * Structured Critical Edition Parser & Scholarly Devanāgarī → IAST Transliterator
 *
 * Parses digitized full-text critical editions (.txt) into Parallel Critical
 * Apparatus chapters and verses matching the exact editorial structure of
 * Caraka Saṁhitā and Suśruta Saṁhitā (Devanāgarī · IAST · English · Technical
 * Note / Manuscript Apparatus), eliminating raw copy-pasted text dumps.
 */

import { FolioExcerpt } from '../data/iksCatalog';

export interface CriticalPassage {
  id: string;
  folioRef: string;
  verseNumber?: number;
  sectionTitle: string;
  chapterIndex: number;
  chapterTitle: string;
  devanagari: string;
  iast: string;
  translation: string;
  technicalNote: string;
  manuscriptVariants?: string;
  hindiTranslation?: string;
  hindiSummary?: string;
}

export interface CriticalChapter {
  index: number;
  titleSanskrit: string;
  titleIast: string;
  titleEnglish: string;
  verseRange: string;
  passages: CriticalPassage[];
}

export interface ParsedCriticalEdition {
  recordId: string;
  editionKind: 'krishi-parashara' | 'sanskrit-samhita' | 'english-monograph';
  totalPassages: number;
  totalChapters: number;
  hasFullEnglishTranslation: boolean;
  chapters: CriticalChapter[];
}

const DEVA_DIGITS: Record<string, string> = {
  '०': '0',
  '१': '1',
  '२': '2',
  '३': '3',
  '४': '4',
  '५': '5',
  '६': '6',
  '७': '7',
  '८': '8',
  '९': '9',
};

export function devaDigitsToArabic(input: string): string {
  return input.replace(/[०-९]/g, (ch) => DEVA_DIGITS[ch] ?? ch);
}

/**
 * Lossless Unicode Devanāgarī → IAST (ISO 15919 / scholarly Sanskrit) transliterator.
 * Handles independent vowels, consonants with inherent 'a', virama (्) suppression,
 * vowel matras, anusvāra (ṁ), visarga (ḥ), candrabindu (m̐), avagraha (’),
 * daṇḍas (| / ||), and Devanāgarī digits.
 */
const IAST_VOWELS: Record<string, string> = {
  'अ': 'a',
  'आ': 'ā',
  'इ': 'i',
  'ई': 'ī',
  'उ': 'u',
  'ऊ': 'ū',
  'ऋ': 'ṛ',
  'ॠ': 'ṝ',
  'ऌ': 'ḷ',
  'ॡ': 'ḹ',
  'ए': 'e',
  'ऐ': 'ai',
  'ओ': 'o',
  'औ': 'au',
  'ॐ': 'oṁ',
};

const IAST_MATRAS: Record<string, string> = {
  'ा': 'ā',
  'ि': 'i',
  'ी': 'ī',
  'ु': 'u',
  'ू': 'ū',
  'ृ': 'ṛ',
  'ॄ': 'ṝ',
  'ॢ': 'ḷ',
  'ॣ': 'ḹ',
  'े': 'e',
  'ै': 'ai',
  'ो': 'o',
  'ौ': 'au',
};

const IAST_CONSONANTS: Record<string, string> = {
  'क': 'k',
  'ख': 'kh',
  'ग': 'g',
  'घ': 'gh',
  'ङ': 'ṅ',
  'च': 'c',
  'छ': 'ch',
  'ज': 'j',
  'झ': 'jh',
  'ञ': 'ñ',
  'ट': 'ṭ',
  'ठ': 'ṭh',
  'ड': 'ḍ',
  'ढ': 'ḍh',
  'ण': 'ṇ',
  'त': 't',
  'थ': 'th',
  'द': 'd',
  'ध': 'dh',
  'न': 'n',
  'प': 'p',
  'फ': 'ph',
  'ब': 'b',
  'भ': 'bh',
  'म': 'm',
  'य': 'y',
  'र': 'r',
  'ल': 'l',
  'ळ': 'ḷ',
  'व': 'v',
  'श': 'ś',
  'ष': 'ṣ',
  'स': 's',
  'ह': 'h',
  'क़': 'q',
  'ख़': 'k͟h',
  'ग़': 'ġ',
  'ज़': 'z',
  'ड़': 'ṛ',
  'ढ़': 'ṛh',
  'फ़': 'f',
};

const IAST_SIGNS: Record<string, string> = {
  'ं': 'ṁ',
  'ः': 'ḥ',
  'ँ': 'm̐',
  'ऽ': '’',
  '।': ' |',
  '॥': ' ||',
};

export function devanagariToIast(input: string): string {
  if (!input) return '';
  let out = '';
  const cleaned = input.replace(/\u200B|\u200C|\u200D|\uFEFF/g, '');
  for (let i = 0; i < cleaned.length; i++) {
    const ch = cleaned[i];
    const next = cleaned[i + 1];

    if (IAST_CONSONANTS[ch]) {
      out += IAST_CONSONANTS[ch];
      if (next === '्') {
        i += 1; // Virama suppresses inherent 'a'
      } else if (next && IAST_MATRAS[next]) {
        out += IAST_MATRAS[next];
        i += 1;
      } else {
        out += 'a';
      }
    } else if (IAST_VOWELS[ch]) {
      out += IAST_VOWELS[ch];
    } else if (IAST_MATRAS[ch]) {
      out += IAST_MATRAS[ch];
    } else if (IAST_SIGNS[ch]) {
      out += IAST_SIGNS[ch];
    } else if (DEVA_DIGITS[ch]) {
      out += DEVA_DIGITS[ch];
    } else if (ch === '्') {
      // Stray virama
    } else {
      out += ch;
    }
  }
  return out
    .replace(/[ \t]+(\|{1,2})/g, ' $1')
    .replace(/(\|{1,2})([0-9]+)(\|{1,2})/g, '$1 $2 $3')
    .replace(/[ \t]{2,}/g, ' ')
    .trim();
}

function cleanLine(raw: string): string {
  return raw
    .replace(/\u00A0/g, ' ')
    .replace(/\u200B|\u200C|\u200D|\uFEFF/g, '')
    .replace(/\t+/g, ' ')
    .replace(/[ ]{2,}/g, ' ')
    .trim();
}

function hasDevanagari(text: string): boolean {
  return /[\u0900-\u097F]/.test(text);
}

/**
 * Cleanly title-case an IAST heading (capitalizing first letter of Sanskrit words).
 */
function titleCaseIast(str: string): string {
  return str
    .replace(/^(atha|iti)\s+/i, '')
    .replace(/[—–\-।|॥:*]+$/g, '')
    .trim()
    .replace(/(^|\s|[-–—])([^\s\-–—])/g, (_, sep, ch) => `${sep}${ch.toUpperCase()}`);
}

// ─── KṚṢI-PARĀŚARA DEDICATED CRITICAL EDITION PARSER (ALL 243 VERSES) ────────

const KP_HEADING_GLOSS: Record<string, string> = {
  'प्रारम्भः': 'Invocation & Eulogy of Agriculture',
  'अथ राजानयनम्': 'Determination of the Planetary Lord (Rājā) of the Year',
  'अथ मेघानयनम्': 'Determination of the Four Cloud Classes (Megha)',
  'अथ जलाढकनिर्णयः': 'Metrology of Annual Rainfall (Jalāḍhaka)',
  'अथ पौषवृष्टिज्ञानम्': 'Forecasting Annual Rainfall in Pauṣa',
  'अथ सर्पानयनम्': 'Prognostication by Nāga/Sarpa Cycle',
  'अथ वातानयम्': 'Directional Wind Anemometry (Vātānayana)',
  'अथ समुद्रानयनम्': 'Oceanic & Topographic Rainfall Grid',
  'अथ माघवृष्टिज्ञानम्': 'Rainfall Prognostication in Māgha',
  'अथ फाल्गुनवृष्टिज्ञानम्': 'Rainfall Prognostication in Phālguna',
  'अथ चैत्रवृष्टिज्ञानम्': 'Rainfall Prognostication in Caitra',
  'अथ वैशाखवृष्टिज्ञानम्': 'River-Gauge Rainfall Measurement in Vaiśākha',
  'अथ ज्यैष्ठवृष्टिज्ञानम्': 'Rainfall Indications in Jyaiṣṭha',
  'अथ ज्यैष्ठवृष्टिलक्षणम्': 'Rainfall Indications in Jyaiṣṭha',
  'अथ आषाढवृष्टिलक्षणम्': 'Monsoon Wind & Cloud Indications in Āṣāḍha',
  'अथ श्रावणवृष्टिज्ञानम्': 'Rainfall Indications in Śrāvaṇa',
  'अथ श्रावणवृष्टिलक्षणम्': 'Rainfall Indications in Śrāvaṇa',
  'अथ सद्योवृष्टिज्ञानम्': 'Bio-Indicators of Immediate Rainfall',
  'अथ ग्रहसंचारे वृष्टिज्ञानम्': 'Planetary Transits & Monsoon Behaviour',
  'अथ कृष्यवेक्षणम्': 'Personal Supervision of Agricultural Operations',
  'अथ वाहनविधानम्': 'Draft Cattle Husbandry, Stalls & Ethical Care',
  'अथ गोपर्वकथनम्': 'Goparva — Autumn Festival & Care of Cattle',
  'अथ गोयात्राप्रवेशौ': 'Auspicious Cattle Procession & Barn Entry',
  'अथ गोमय कूटोद्धारः': 'Composting & Application of Cow-Dung Manure',
  'अथ हलसामग्रीकथनम्': 'Plough Engineering & Component Specifications',
  'अथ हलप्रसारणम्': 'Ploughing Calendar, Nakṣatras & Ritual Inauguration',
  'अथ बीजस्थापनविधिः': 'Seed Collection, Sun-Drying & Varietal Purity',
  'अथ बीजवपनविधिः': 'Sowing Calendar, Soil Moisture & Spacing Rules',
  'अथ मयिकादानम्': 'Field Levelling with the Mayikā Harrow',
  'अथ रोपणविधिः': 'Paddy Transplantation Spacing & Timing',
  'अथ धान्यकट्टनविधिः': 'Mid-Season Crop Thinning (Kaṭṭana)',
  'अथ धान्यनिस्तृणीकरणम्': 'Weeding Protocol for Yield Maximization',
  'अथ भाद्रजलमोक्षणम्': 'Late-Monsoon Drainage in Bhādra',
  'अथ धान्यव्याधिखण्डनमन्त्रः': 'Crop Pest & Disease Protection Ritual',
  'अथ जलरक्षणम्': 'Bunding & Water Retention in Āśvina',
  'अथ मार्गे मुष्टिग्रहणम्': 'First-Sheaf Harvest Rite (Muṣṭigrahaṇa)',
  'अथ मार्गे मेधिरोपणम्': 'Threshing-Floor Post Installation (Medhiropaṇa)',
  'अथ पौषे पुष्ययात्राकथनम्': 'Puṣyayātrā — Post-Harvest Thanksgiving Festival',
  'अथ धान्यस्थापनम्': 'Grain Measurement, Granary Storage & Colophon',
};

function isKpApparatusLine(line: string): boolean {
  return (
    /^Lines?\s+\d/i.test(line) ||
    /^\d+(?:\s*[-–—,.\s]+\d+)*\s*(?:[ABCD]\b|Omitted|In\s+this|Before|For\s|Instead|Read|is\s+omitted|are\s+omitted|[\[\(]|L\s*\d)/i.test(
      line
    ) ||
    /^[ABCD](?:\s*,\s*[ABCD])*\s+/.test(line) ||
    /^\[/.test(line) ||
    /^Footnotes?/i.test(line) ||
    /^\d+\s+for\s+/i.test(line) ||
    /^Breads\s*:/i.test(line)
  );
}

function isKpSectionHeading(line: string): boolean {
  if (!line.startsWith('अथ ')) return false;
  // Distinguish true prose headings from metric verses that happen to start with अथ
  if (/[॥|]\s*[०-९0-9]+/.test(line)) return false;
  if (line.length > 52 && /[।॥]/.test(line)) return false;
  // Known verse lines starting with अथ (e.g. "अथ कार्तिकसंक्रान्त्यां क्षेत्रे च रोपयेन्नलम्।")
  if (/कार्तिकसंक्रान्त्यां|पाकविहीनं/.test(line)) return false;
  return true;
}

function parseKrishiParashara(
  raw: string,
  recordId: string,
  curatedFolios: FolioExcerpt[]
): ParsedCriticalEdition {
  const normalized = raw.replace(/\r\n/g, '\n').replace(/\r/g, '\n');
  const splitIdx = normalized.indexOf('ENGLISH TRANSLATION');
  const sktPart = splitIdx > 0 ? normalized.slice(0, splitIdx) : normalized;
  const engPart = splitIdx > 0 ? normalized.slice(splitIdx) : '';

  // ── STEP 1: Parse English translations & footnotes (verses 1..243) ──
  const engMap = new Map<number, { text: string; sectionEng: string; groupLabel: string; footnote?: string }>();
  const engPages = engPart.split(/\n\s*_{5,}\s*\n/);
  let currentEngSection = 'Invocation & Eulogy of Agriculture';
  let lastEngVerse = 0;

  for (const page of engPages) {
    const lines = page
      .split('\n')
      .map(cleanLine)
      .filter((l) => l.length > 0 && !/^[⇔≈¤♦\s]+$/.test(l));
    if (!lines.length) continue;

    // Detect standalone footnote block (numbered 1, 2, ... after we are past verse 5)
    const firstFn = lines[0].match(/^(\d+)[.,]?\s+/);
    if (lastEngVerse > 5 && firstFn && Number(firstFn[1]) <= 10 && Number(firstFn[1]) < lastEngVerse - 5) {
      const noteText = lines.join(' ');
      const target = engMap.get(lastEngVerse);
      if (target) {
        target.footnote = target.footnote ? `${target.footnote} ${noteText}` : noteText;
      }
      continue;
    }

    let curNums: number[] | null = null;
    let curGroupLabel = '';
    let curLines: string[] = [];

    const flushEng = () => {
      if (curNums && curLines.length) {
        const text = curLines.join(' ').replace(/\s+/g, ' ').trim();
        for (const n of curNums) {
          engMap.set(n, {
            text,
            sectionEng: currentEngSection,
            groupLabel: curGroupLabel,
          });
        }
        lastEngVerse = Math.max(lastEngVerse, ...curNums);
      }
      curNums = null;
      curGroupLabel = '';
      curLines = [];
    };

    for (const line of lines) {
      if (/^(ENGLISH TRANSLATION|KṚṢI-PARĀŚARA|KRSI-PARASARA|Here ends)/i.test(line)) {
        continue;
      }
      if (/^Now\s+/i.test(line) && !/^\d/.test(line)) {
        flushEng();
        currentEngSection = line.replace(/^Now\s+(the\s+)?/i, '').replace(/\.$/, '').trim();
        currentEngSection =
          currentEngSection.charAt(0).toUpperCase() + currentEngSection.slice(1);
        continue;
      }
      // Handle continuation of section heading like "(from one Zodiac to another)"
      if (!curNums && /^\([^)]+\)$/.test(line)) {
        currentEngSection = `${currentEngSection} ${line}`;
        continue;
      }
      // Match verse numbers: "56.In...", "77—78. Venus...", "65 (There being)...", "51, If..."
      const vm = line.match(/^(\d+)(?:\s*[-–—]\s*(\d+))?(?:[.,]\s*|\s+)(.*)$/);
      if (vm) {
        const start = Number(vm[1]);
        const end = vm[2] ? Number(vm[2]) : start;
        const body = vm[3].trim();

        // Inline footnote guard
        if (lastEngVerse > 10 && start <= 10 && start < lastEngVerse - 5) {
          flushEng();
          const target = engMap.get(lastEngVerse);
          if (target) {
            target.footnote = target.footnote ? `${target.footnote} ${line}` : line;
          }
          continue;
        }

        // Only accept plausible sequential verse number
        if (start >= 1 && start <= 243 && end >= start && end - start <= 5 && body.length > 0) {
          flushEng();
          curNums = [];
          for (let k = start; k <= end; k++) curNums.push(k);
          curGroupLabel = end > start ? `Śloka ${start}–${end}` : `Śloka ${start}`;
          curLines.push(body);
          continue;
        }
      }
      if (curNums) {
        // Check if a "Now the..." heading got appended onto the end of a verse line
        const inlineNow = line.match(/^(.*?)\s+(Now\s+the\s+[A-Zāīūṛśṣṇa-z\s-]+)\.?$/);
        if (inlineNow) {
          curLines.push(inlineNow[1]);
          flushEng();
          currentEngSection = inlineNow[2].replace(/^Now\s+the\s+/i, '').trim();
          currentEngSection =
            currentEngSection.charAt(0).toUpperCase() + currentEngSection.slice(1);
        } else {
          curLines.push(line);
        }
      }
    }
    flushEng();
  }

  // ── STEP 2: Parse Sanskrit critical text + manuscript variants (pages 1..60) ──
  interface RawVerse {
    seqNum: number;
    chapterKey: string;
    chapterSanskrit: string;
    devanagari: string;
    apparatus: string;
  }

  const rawVerses: RawVerse[] = [];
  const sktPages = sktPart.split(/\n\s*_{5,}\s*\n/);
  let currentChapterSkt = 'प्रारम्भः';
  let seqCounter = 0;

  for (const page of sktPages) {
    const lines = page.split('\n').map(cleanLine);
    const mainLines: string[] = [];
    const appLines: string[] = [];
    let inApp = false;

    for (const line of lines) {
      if (!line || /^[⇔≈¤♦\s]+$/.test(line)) {
        if (!inApp) mainLines.push('');
        continue;
      }
      if (line === 'कृषिपराशरः') continue;
      if (!inApp && isKpApparatusLine(line)) {
        inApp = true;
      }
      if (inApp) {
        appLines.push(line);
      } else {
        mainLines.push(line);
      }
    }

    const pageApparatus = appLines.join('\n').trim();
    let verseBuf: string[] = [];
    let pageVerseStartIdx = rawVerses.length;

    for (const line of mainLines) {
      if (!line) continue;
      if (/^इति\s+पराशरमुनिविरचितं/.test(line)) {
        if (verseBuf.length && rawVerses.length > 0) {
          rawVerses[rawVerses.length - 1].devanagari += `\n${line}`;
          verseBuf = [];
        } else if (rawVerses.length > 0) {
          rawVerses[rawVerses.length - 1].devanagari += `\n${line}`;
        }
        continue;
      }
      if (isKpSectionHeading(line)) {
        // Flush any unnumbered prose passage (e.g., Dhānyavyādhikhaṇḍana-mantra) before switching chapters
        if (verseBuf.length > 0) {
          rawVerses.push({
            seqNum: -1,
            chapterKey: currentChapterSkt,
            chapterSanskrit: currentChapterSkt,
            devanagari: verseBuf.join('\n'),
            apparatus: '',
          });
          verseBuf = [];
        }
        const cleanHead = line.replace(/[—–\-*।॥]+$/g, '').trim();
        currentChapterSkt = cleanHead;
        continue;
      }
      if (/^तथा\s+च\s+पराशरः/.test(line)) {
        verseBuf.push(line);
        continue;
      }

      verseBuf.push(line);
      // Detect verse terminator: ॥ १ ॥ or ॥२॥ or ॥२१६।। or ॥२३४॥। or ॥१७६॥.
      const endMatch = line.match(/[॥।|]+\s*([०-९0-9]+)\s*[॥।|*.,\s]*$/);
      if (endMatch) {
        const printedNum = Number(devaDigitsToArabic(endMatch[1]));
        if (printedNum >= seqCounter + 1 && printedNum <= seqCounter + 2 && printedNum <= 243) {
          seqCounter = printedNum;
        } else {
          seqCounter = Math.min(243, seqCounter + 1);
        }
        const verseText = verseBuf
          .join('\n')
          // Normalize OCR numeral typos in the double-danda marker to match true sequential verse number
          .replace(
            /[॥।|]+\s*[०-९0-9]+\s*[॥।|*.,\s]*$/,
            ` ॥${String(seqCounter).replace(/[0-9]/g, (d) =>
              String.fromCharCode(0x0966 + Number(d))
            )}॥`
          );

        rawVerses.push({
          seqNum: seqCounter,
          chapterKey: currentChapterSkt,
          chapterSanskrit: currentChapterSkt,
          devanagari: verseText,
          apparatus: '',
        });
        verseBuf = [];
      }
    }

    // Attach this printed folio's manuscript collation apparatus to the verses on this page
    if (pageApparatus && rawVerses.length > pageVerseStartIdx) {
      // Attach neatly to the first verse of the page or summarize across the page group
      const firstV = rawVerses[pageVerseStartIdx].seqNum;
      const lastV = rawVerses[rawVerses.length - 1].seqNum;
      const label =
        firstV === lastV
          ? `Critical Apparatus (MS Variants for Śloka ${firstV})`
          : `Critical Apparatus (MS Variants for Ślokas ${firstV}–${lastV})`;
      for (let idx = pageVerseStartIdx; idx < rawVerses.length; idx++) {
        rawVerses[idx].apparatus = `${label}:\n${pageApparatus}`;
      }
    }
  }

  // ── STEP 3: Index any curated technical notes from iksCatalog.ts ──
  const curatedNotesByVerse = new Map<number, { title: string; note: string }>();
  for (const folio of curatedFolios) {
    const nums = [...folio.folioRef.matchAll(/\d+/g)].map((m) => Number(m[0]));
    if (nums.length >= 1) {
      curatedNotesByVerse.set(nums[0], {
        title: folio.sectionTitle,
        note: folio.technicalNote,
      });
    }
  }

  // ── STEP 4: Assemble Chapters & Parallel Critical Passages ──
  const chapters: CriticalChapter[] = [];
  const chapterMap = new Map<string, CriticalChapter>();

  // Group paired verses where the English translation combines e.g. 39-40 or 77-78
  let i = 0;
  while (i < rawVerses.length) {
    const v = rawVerses[i];
    const eng = engMap.get(v.seqNum);

    // Check if next verse(s) share the exact same combined English groupLabel (e.g. "Śloka 39–40")
    const groupedVerses: RawVerse[] = [v];
    if (eng && eng.groupLabel.includes('–')) {
      while (
        i + 1 < rawVerses.length &&
        engMap.get(rawVerses[i + 1].seqNum)?.groupLabel === eng.groupLabel &&
        rawVerses[i + 1].chapterKey === v.chapterKey
      ) {
        i += 1;
        groupedVerses.push(rawVerses[i]);
      }
    }

    let chapter = chapterMap.get(v.chapterKey);
    if (!chapter) {
      const chIdx = chapters.length;
      const sktHead = v.chapterSanskrit;
      const iastHead = titleCaseIast(devanagariToIast(sktHead));
      const engHead =
        KP_HEADING_GLOSS[sktHead] ||
        eng?.sectionEng ||
        iastHead;
      chapter = {
        index: chIdx,
        titleSanskrit: sktHead,
        titleIast: iastHead,
        titleEnglish: engHead,
        verseRange: '',
        passages: [],
      };
      chapters.push(chapter);
      chapterMap.set(v.chapterKey, chapter);
    }

    const firstNum = groupedVerses[0].seqNum;
    const lastNum = groupedVerses[groupedVerses.length - 1].seqNum;
    const isProseMantra = firstNum < 0;
    const folioRef = isProseMantra
      ? 'Mantra Prose'
      : firstNum === lastNum
        ? `Śloka ${firstNum}`
        : `Śloka ${firstNum}–${lastNum}`;
    const combinedDeva = groupedVerses.map((gv) => gv.devanagari).join('\n\n');
    const combinedIast = devanagariToIast(combinedDeva);

    // Clean English translation (strip leftover "Now the ..." tail if any)
    let translationText = isProseMantra
      ? 'Protective incantation invoking Śrī Rāma and Hanumān to ward off agricultural pests, insects, birds, and wild animals from the standing paddy field (Majumdar & Banerji, 1960).'
      : eng?.text ??
        'English translation aligned with adjacent verse in Majumdar & Banerji (Asiatic Society, 1960).';
    translationText = translationText
      .replace(/\s+Now\s+the\s+[^.]+\.?$/, '')
      .trim();

    // Build scholarly Technical Note (curated note + translator footnote + chapter context)
    const curated = firstNum > 0 ? curatedNotesByVerse.get(firstNum) : undefined;
    const noteParts: string[] = [];
    if (curated?.note) {
      noteParts.push(curated.note);
    }
    if (eng?.footnote) {
      noteParts.push(`Translator Note: ${eng.footnote}`);
    }

    const passage: CriticalPassage = {
      id: isProseMantra ? `kp-mantra-${chapter.index}` : `kp-v-${firstNum}`,
      folioRef,
      verseNumber: firstNum > 0 ? firstNum : undefined,
      sectionTitle: curated?.title || chapter.titleEnglish,
      chapterIndex: chapter.index,
      chapterTitle: `${chapter.titleIast} — ${chapter.titleEnglish}`,
      devanagari: combinedDeva,
      iast: combinedIast,
      translation: translationText,
      technicalNote: noteParts.join('\n\n'),
      manuscriptVariants: v.apparatus || undefined,
    };

    chapter.passages.push(passage);
    i += 1;
  }

  // Finalize verse ranges per chapter
  for (const ch of chapters) {
    const nums = ch.passages.map((p) => p.verseNumber).filter((n): n is number => typeof n === 'number' && n > 0);
    if (nums.length > 0) {
      const first = nums[0];
      const last = nums[nums.length - 1];
      ch.verseRange = first === last ? `v. ${first}` : `vv. ${first}–${last}`;
    } else {
      ch.verseRange = `${ch.passages.length} passage`;
    }
  }

  return {
    recordId,
    editionKind: 'krishi-parashara',
    totalPassages: chapters.reduce((acc, ch) => acc + ch.passages.length, 0),
    totalChapters: chapters.length,
    hasFullEnglishTranslation: true,
    chapters,
  };
}

// ─── SANSKRIT SAṀHITĀ / ŚĀSTRA PARSER (CIKITSĀSĀRASAṄGRAHA & LĪLĀVATĪ) ─────────

function parseSanskritSamhita(
  raw: string,
  recordId: string,
  curatedFolios: FolioExcerpt[],
  editionCitation: string
): ParsedCriticalEdition {
  const lines = raw.replace(/\r\n/g, '\n').replace(/\r/g, '\n').split('\n');

  interface RawChapter {
    titleSanskrit: string;
    blocks: { ref: string; devanagari: string }[];
  }

  const rawChapters: RawChapter[] = [];
  let current: RawChapter = {
    titleSanskrit: 'मुखबन्धः (Opening & Preliminaries)',
    blocks: [],
  };

  let buf: string[] = [];
  let verseCounterInChapter = 0;

  const flushBuf = (explicitNum?: string) => {
    const joined = buf.join('\n').trim();
    buf = [];
    if (!joined || !hasDevanagari(joined)) return;
    // Skip short printer title-page lines
    if (joined.length < 18 && !/[।॥]/.test(joined)) return;
    verseCounterInChapter += 1;
    const ref = explicitNum
      ? `Śloka ${devaDigitsToArabic(explicitNum)}`
      : `Passage ${verseCounterInChapter}`;
    current.blocks.push({ ref, devanagari: joined });
  };

  // Locate true opening Sanskrit invocation so printer/TOC front-matter never pollutes Passage 1
  let startLineIdx = 0;
  if (recordId.includes('cikitsasarasangraha')) {
    const idx = lines.findIndex((l) => l.includes('नत्वा शिवं'));
    if (idx > 0) startLineIdx = idx;
  } else if (recordId.includes('lilavati')) {
    const idx = lines.findIndex((l) => l.includes('प्रीतिं भक्तजनस्य'));
    if (idx > 0) startLineIdx = idx;
  }

  for (let idx = startLineIdx; idx < lines.length; idx++) {
    const line = cleanLine(lines[idx]);
    if (!line) {
      // Flush accumulated multi-line paragraph/verse when blank line follows a verse ending
      if (buf.length >= 2 && /[॥।]\s*$/.test(buf[buf.length - 1])) {
        flushBuf();
      }
      continue;
    }
    if (/^[—–\-_=*•·\s]+$/.test(line)) continue;

    // Chapter heading detection:
    // For massive clinical compendia (Cikitsāsārasaṅgraha), group cleanly on major disease Adhikāras / Nidānas / Prakaraṇas
    const isVangasena = recordId.includes('cikitsasarasangraha');
    const isMajorHeading = isVangasena
      ? /^अथ\s+/.test(line) &&
        line.length <= 68 &&
        !/[॥|]\s*[०-९0-9]+/.test(line) &&
        /(अधिकार|निदानम्|निदानपञ्चक|प्रकरण|रोगगणना|मानम्|प्रकृति|औषधकाल|पञ्चकर्म|स्वस्थवृत्त|ऋतुचर्या|द्रव्यगुण)/.test(
          line
        )
      : /^अथ\s+/.test(line) &&
        line.length <= 75 &&
        !/[॥|]\s*[०-९0-9]+\s*[॥|]/.test(line) &&
        (line.endsWith('।') ||
          line.endsWith('॥') ||
          line.endsWith('—') ||
          /अधिकार|प्रकरण|निदान|चिकित्सा|लक्षण|विधि|गणना|मानम्|सवर्णन|परिकर्म्म|सूत्र|व्यवहार/.test(
            line
          ));

    if (isMajorHeading) {
      flushBuf();
      if (current.blocks.length > 0) {
        rawChapters.push(current);
      }
      current = {
        titleSanskrit: line.replace(/[।॥—–\-]+$/g, '').trim(),
        blocks: [],
      };
      verseCounterInChapter = 0;
      continue;
    }

    // Colophon detection ("इति ... अधिकारः।" or "इति परिभाषा।")
    if (/^इति\s+/.test(line) && line.length <= 85 && !/[॥|]\s*[०-९0-9]+/.test(line)) {
      flushBuf();
      if (current.blocks.length > 0) {
        current.blocks[current.blocks.length - 1].devanagari += `\n${line}`;
      }
      continue;
    }

    buf.push(line);

    // Detect verse number termination: ॥१२॥ or ॥ १२ ॥
    const numMatch = line.match(/[॥|]\s*([०-९0-9]+)\s*[॥|]\s*$/);
    if (numMatch) {
      flushBuf(numMatch[1]);
    } else if (buf.length >= 6) {
      flushBuf();
    }
  }
  flushBuf();
  if (current.blocks.length > 0) {
    rawChapters.push(current);
  }

  // Build lookup of curated English translations by Devanāgarī snippet match
  const findCuratedMatch = (deva: string): FolioExcerpt | undefined => {
    const cleanTarget = deva.replace(/[\s।॥०-९0-9]/g, '');
    if (cleanTarget.length < 16) return undefined;
    for (const f of curatedFolios) {
      const fClean = f.devanagari.replace(/[\s।॥०-९0-9]/g, '');
      const probe = fClean.slice(0, 24);
      if (probe.length >= 14 && cleanTarget.includes(probe)) {
        return f;
      }
    }
    return undefined;
  };

  // Convert into CriticalChapters (group very small adjacent verses into readable 1–2 verse entries for massive treatises like Cikitsāsārasaṅgraha)
  const groupSize = rawChapters.reduce((s, c) => s + c.blocks.length, 0) > 1500 ? 2 : 1;
  const chapters: CriticalChapter[] = [];

  rawChapters.forEach((rc, chIdx) => {
    const titleIast = titleCaseIast(devanagariToIast(rc.titleSanskrit));
    const passages: CriticalPassage[] = [];

    for (let i = 0; i < rc.blocks.length; i += groupSize) {
      const slice = rc.blocks.slice(i, i + groupSize);
      const firstRef = slice[0].ref;
      const lastRef = slice[slice.length - 1].ref;
      const folioRef =
        slice.length === 1
          ? firstRef
          : `${firstRef} – ${lastRef.replace(/^Śloka\s+/, '')}`;
      const devanagari = slice.map((s) => s.devanagari).join('\n\n');
      const iast = devanagariToIast(devanagari);
      const curated = findCuratedMatch(devanagari);

      passages.push({
        id: `${recordId}-ch${chIdx}-p${i}`,
        folioRef,
        verseNumber: i + 1,
        sectionTitle: curated?.sectionTitle || titleIast,
        chapterIndex: chIdx,
        chapterTitle: `${titleIast} (${rc.titleSanskrit})`,
        devanagari,
        iast,
        translation: curated?.translation || '',
        technicalNote: curated?.technicalNote || '',
      });
    }

    if (passages.length > 0) {
      chapters.push({
        index: chapters.length,
        titleSanskrit: rc.titleSanskrit,
        titleIast,
        titleEnglish: titleIast,
        verseRange: `${passages.length} ${passages.length === 1 ? 'passage' : 'passages'}`,
        passages,
      });
    }
  });

  return {
    recordId,
    editionKind: 'sanskrit-samhita',
    totalPassages: chapters.reduce((acc, ch) => acc + ch.passages.length, 0),
    totalChapters: chapters.length,
    hasFullEnglishTranslation: false,
    chapters,
  };
}

// ─── ENGLISH SCHOLARLY MONOGRAPH PARSER (P. C. RAY HISTORY OF CHEMISTRY) ──────

function parseEnglishMonograph(
  raw: string,
  recordId: string,
  editionCitation: string
): ParsedCriticalEdition {
  const lines = raw.replace(/\r\n/g, '\n').replace(/\r/g, '\n').split('\n');

  interface RawSection {
    title: string;
    paragraphs: string[];
  }

  const sections: RawSection[] = [];
  let current: RawSection = {
    title: 'Front Matter & Editorial Introduction',
    paragraphs: [],
  };
  let paraBuf: string[] = [];

  const flushPara = () => {
    const text = paraBuf.join(' ').replace(/\s+/g, ' ').trim();
    paraBuf = [];
    if (text.length >= 25) {
      current.paragraphs.push(text);
    }
  };

  for (let i = 0; i < lines.length; i++) {
    const line = cleanLine(lines[i]);
    if (!line) {
      flushPara();
      continue;
    }
    if (/^(CHAPTER|PART)\s+[IVXLCDM0-9]+/i.test(line) && line.length <= 80) {
      flushPara();
      if (current.paragraphs.length > 0) {
        sections.push(current);
      }
      // Grab subtitle on next non-empty line if short uppercase/title
      let subtitle = '';
      if (i + 1 < lines.length) {
        const nextLine = cleanLine(lines[i + 1]);
        if (nextLine && nextLine.length > 3 && nextLine.length <= 75 && !/\.\s/.test(nextLine)) {
          subtitle = `: ${nextLine}`;
          i += 1;
        }
      }
      current = { title: `${line}${subtitle}`, paragraphs: [] };
      continue;
    }
    paraBuf.push(line);
  }
  flushPara();
  if (current.paragraphs.length > 0) {
    sections.push(current);
  }

  const chapters: CriticalChapter[] = sections.map((sec, chIdx) => {
    const passages: CriticalPassage[] = [];
    // Group 3 paragraphs per readable editorial passage
    for (let p = 0; p < sec.paragraphs.length; p += 3) {
      const chunk = sec.paragraphs.slice(p, p + 3);
      const combined = chunk.join('\n\n');
      const isDeva = hasDevanagari(combined);
      const secNum = Math.floor(p / 3) + 1;

      passages.push({
        id: `${recordId}-ch${chIdx}-s${secNum}`,
        folioRef: `Section ${secNum}`,
        verseNumber: secNum,
        sectionTitle: sec.title,
        chapterIndex: chIdx,
        chapterTitle: sec.title,
        devanagari: isDeva ? combined : '',
        iast: isDeva ? devanagariToIast(combined) : '',
        translation: isDeva ? '' : combined,
        technicalNote: '',
      });
    }

    return {
      index: chIdx,
      titleSanskrit: '',
      titleIast: sec.title,
      titleEnglish: sec.title,
      verseRange: `${passages.length} ${passages.length === 1 ? 'section' : 'sections'}`,
      passages,
    };
  });

  return {
    recordId,
    editionKind: 'english-monograph',
    totalPassages: chapters.reduce((acc, ch) => acc + ch.passages.length, 0),
    totalChapters: chapters.length,
    hasFullEnglishTranslation: true,
    chapters,
  };
}

// ─── ĀNANDAKANDA DEDICATED CRITICAL EDITION PARSER (ALL 36 ULLĀSAS + PARIŚIṢṬAM) ─

const AK_AMRITIKARANA_TITLES: { skt: string; eng: string }[] = [
  { skt: 'अमृतीकरणविश्रान्तिः · प्रथमोल्लासः', eng: 'Origin, Etymology, Impurities & Motions of Mercury' },
  { skt: 'अमृतीकरणविश्रान्तिः · द्वितीयोल्लासः', eng: 'Rasaśālā Laboratory, Master & Disciple, and Ritual Worship' },
  { skt: 'अमृतीकरणविश्रान्तिः · तृतीयोल्लासः', eng: 'Fivefold Rasa-Dīkṣā Initiation Protocols' },
  { skt: 'अमृतीकरणविश्रान्तिः · चतुर्थोल्लासः', eng: 'The Eighteen Mercurial Saṁskāras (Svedana to Vedha)' },
  { skt: 'अमृतीकरणविश्रान्तिः · पञ्चमोल्लासः', eng: 'Special Jāraṇā (Bhūcarī, Khecarī) & Outcomes of Saṁskāras' },
  { skt: 'अमृतीकरणविश्रान्तिः · षष्ठोल्लासः', eng: 'Dehavedha, Kṣetrīkaraṇa, Regimen & Seven-Tissue Penetration' },
  { skt: 'अमृतीकरणविश्रान्तिः · सप्तमोल्लासः', eng: 'Diamond, Gold, Magnetite (Kānta) & Mica (Abhraka) Processing' },
  { skt: 'अमृतीकरणविश्रान्तिः · अष्टमोल्लासः', eng: 'Clinical Administration Protocols for Rasāyana' },
  { skt: 'अमृतीकरणविश्रान्तिः · नवमोल्लासः', eng: 'Mercurial Preparations & Preparatory Rejuvenation' },
  { skt: 'अमृतीकरणविश्रान्तिः · दशमोल्लासः', eng: 'Fifteen Mercurial Guṭikā Formulations' },
  { skt: 'अमृतीकरणविश्रान्तिः · एकादशोल्लासः', eng: 'Bhūtakālāntaka-Rasa & Longevity Formulation' },
  { skt: 'अमृतीकरणविश्रान्तिः · द्वादशोल्लासः', eng: 'Śrīśaila Rasāyana & Siddhi Protocols' },
  { skt: 'अमृतीकरणविश्रान्तिः · त्रयोदशोल्लासः', eng: 'Sulfur (Gandhaka) Purification, Processing & Therapeutics' },
  { skt: 'अमृतीकरणविश्रान्तिः · चतुर्दशोल्लासः', eng: 'Potent Alkaloids & Poisons (Viṣa) Detoxification' },
  { skt: 'अमृतीकरणविश्रान्तिः · पञ्चदशोल्लासः', eng: 'Divine Botanical Rasāyanas (Brāhmī, Muṇḍī, Somalatā, Triphalā)' },
  { skt: 'अमृतीकरणविश्रान्तिः · षोडशोल्लासः', eng: 'Aṅkola, Herbal Kalpas, Medicated Oils & Plant Harvesting' },
  { skt: 'अमृतीकरणविश्रान्तिः · सप्तदशोल्लासः', eng: 'Uṣaḥpāna Hydrotherapy & Nasal Water Therapy' },
  { skt: 'अमृतीकरणविश्रान्तिः · अष्टादशोल्लासः', eng: 'Sadācāra & Daily Preventive Hygiene (Dinacaryā)' },
  { skt: 'अमृतीकरणविश्रान्तिः · एकोनविंशोल्लासः', eng: 'Seasonal Regimen (Ṛtucaryā), Digestion & Tissue Metabolism' },
  { skt: 'अमृतीकरणविश्रान्तिः · विंशोल्लासः', eng: 'Yogarasāyana, Jīvanmukti & Prāṇāyāma–Pārada Synergy' },
  { skt: 'अमृतीकरणविश्रान्तिः · एकविंशोल्लासः', eng: 'Kuṭī Retreat Architecture & Amarīkalpa' },
  { skt: 'अमृतीकरणविश्रान्तिः · द्वाविंशोल्लासः', eng: 'Vandākakalpa (Parasitic Epiphytes & Nakṣatra Collection)' },
  { skt: 'अमृतीकरणविश्रान्तिः · त्रयोविंशोल्लासः', eng: 'Special Rasabandhas, Sulfur Piṣṭī & Herbal Binding' },
  { skt: 'अमृतीकरणविश्रान्तिः · चतुर्विंशोल्लासः', eng: 'Vaikrānta, Magnetite, Sulfur & Orpiment Mercurial Bandhas' },
  { skt: 'अमृतीकरणविश्रान्तिः · पञ्चविंशोल्लासः', eng: 'Paribhāṣā Technical Definitions, Bhasma Assays & Druti' },
  { skt: 'अमृतीकरणविश्रान्तिः · षड्विंशोल्लासः', eng: '48 Laboratory Yantras, 18 Crucibles (Mūṣās), Furnaces & Puṭas' },
];

const AK_KRIYAKARANA_TITLES: { skt: string; eng: string }[] = [
  { skt: 'क्रियाकरणविश्रान्तिः · प्रथमोल्लासः', eng: 'Uparasas & Minerals (Sulfur, Orpiment, Realgar, Pyrite, Mica, Cinnabar)' },
  { skt: 'क्रियाकरणविश्रान्तिः · द्वितीयोल्लासः', eng: 'Purification & Incineration of Gold (Svarṇa)' },
  { skt: 'क्रियाकरणविश्रान्तिः · तृतीयोल्लासः', eng: 'Purification & Incineration of Silver (Rajata)' },
  { skt: 'क्रियाकरणविश्रान्तिः · चतुर्थोल्लासः', eng: 'Purification & Incineration of Copper (Tāmra)' },
  { skt: 'क्रियाकरणविश्रान्तिः · पञ्चमोल्लासः', eng: 'Magnetite (Kānta), Steel (Tīkṣṇa) & Cast Iron (Muṇḍa)' },
  { skt: 'क्रियाकरणविश्रान्तिः · षष्ठोल्लासः', eng: 'Purification & Incineration of Tin (Vaṅga) & Lead (Nāga)' },
  { skt: 'क्रियाकरणविश्रान्तिः · सप्तमोल्लासः', eng: 'Brass, Bronze, Bell Metal, Mica-Essence & Iron Slag (Maṇḍūra)' },
  { skt: 'क्रियाकरणविश्रान्तिः · अष्टमोल्लासः', eng: 'Nine Precious Gems (Navaratna) & Secondary Minerals (Uparatna)' },
  { skt: 'क्रियाकरणविश्रान्तिः · नवमोल्लासः', eng: 'Sixty-Four Divine Botanicals (Divyauṣadhis)' },
  { skt: 'क्रियाकरणविश्रान्तिः · दशमोल्लासः', eng: 'Eighty-Eight Medicinal Plants (Mahauṣadhis)' },
];

const AK_ORDINAL_MAP: Record<string, number> = {
  'प्रथम': 1,
  'द्वितीय': 2,
  'तृतीय': 3,
  'चतुर्थ': 4,
  'पञ्चम': 5,
  'षष्ठ': 6,
  'षड्': 6,
  'सप्तम': 7,
  'अष्टम': 8,
  'नवम': 9,
  'दशम': 10,
  'एकादश': 11,
  'द्वादश': 12,
  'त्रयोदश': 13,
  'चतुर्दश': 14,
  'पञ्चदश': 15,
  'षोडश': 16,
  'सप्तदश': 17,
  'अष्टादश': 18,
  'एकोनविंश': 19,
  'विंश': 20,
  'एकविंश': 21,
  'द्वाविंश': 22,
  'त्रयोविंश': 23,
  'चतुर्विंश': 24,
  'चतुविंश': 24,
  'पञ्चविंश': 25,
  'षड्विंश': 26,
};

function parseAnandakanda(
  raw: string,
  recordId: string,
  curatedFolios: FolioExcerpt[],
  editionCitation: string
): ParsedCriticalEdition {
  const lines = raw.replace(/\r\n/g, '\n').replace(/\r/g, '\n').split('\n');

  interface AkBlock {
    ref: string;
    verseNum?: number;
    subtopic?: string;
    devanagari: string;
    apparatus?: string;
  }

  interface AkRawChapter {
    visranti: 'amritikarana' | 'kriyakarana' | 'parisista' | 'intro';
    ullasaNum: number;
    titleSanskrit: string;
    titleIast: string;
    titleEnglish: string;
    blocks: AkBlock[];
  }

  const rawChapters: AkRawChapter[] = [];

  const makeChapter = (
    visranti: 'amritikarana' | 'kriyakarana' | 'parisista',
    ullasaNum: number
  ): AkRawChapter => {
    if (visranti === 'parisista') {
      return {
        visranti,
        ullasaNum: 0,
        titleSanskrit: 'परिशिष्टम् (पारिभाषिककोशः एवं यन्त्र-बन्धविवरणम्)',
        titleIast: 'Pariśiṣṭam',
        titleEnglish: 'Technical Lexicon, Comparative Rasaśāstra Apparatus, Bandhas & Alloys',
        blocks: [],
      };
    }
    const meta =
      visranti === 'amritikarana'
        ? AK_AMRITIKARANA_TITLES[ullasaNum - 1]
        : AK_KRIYAKARANA_TITLES[ullasaNum - 1];
    const visLabel = visranti === 'amritikarana' ? 'Amṛtīkaraṇa' : 'Kriyākaraṇa';
    const skt = meta?.skt ?? `${visranti === 'amritikarana' ? 'अमृतीकरण' : 'क्रियाकरण'} · उल्लासः ${ullasaNum}`;
    const eng = meta?.eng ?? `${visLabel} Ullāsa ${ullasaNum}`;
    return {
      visranti,
      ullasaNum,
      titleSanskrit: skt,
      titleIast: `${visLabel} · Ullāsa ${ullasaNum}`,
      titleEnglish: eng,
      blocks: [],
    };
  };

  // Locate main Sanskrit body start ("अमृतीकरणं नाम प्रथमा विश्रान्तिः") and alphabetical index end ("वर्णानुक्रमणिका")
  const bodyStartIdx = Math.max(
    0,
    lines.findIndex((l) => l.includes('अमृतीकरणं नाम प्रथमा विश्रान्तिः')) + 1
  );
  const indexStartIdx = lines.findIndex(
    (l, idx) => idx > bodyStartIdx && l.includes('आनन्दकन्दस्य सपरिशिष्टस्य वर्णानुक्रमणिका')
  );
  const bodyEndIdx = indexStartIdx > bodyStartIdx ? indexStartIdx : lines.length;

  let currentVisranti: 'amritikarana' | 'kriyakarana' | 'parisista' = 'amritikarana';
  let current = makeChapter('amritikarana', 1);
  let buf: string[] = [];
  let pendingSubtopic = '';
  let inFootnoteRule = false;
  let footnoteBuf: string[] = [];
  let passageCounter = 0;

  const isOrnamentLine = (s: string) =>
    /^[—–\-_=*:≈¤♦►$.,\s]+$/.test(s) || /^——.*——$/.test(s);

  const isLongRuleLine = (s: string) => /^—{10,}$/.test(s);

  const flushBuf = (explicitNum?: string) => {
    const joined = buf.join('\n').trim();
    buf = [];
    if (!joined || !hasDevanagari(joined)) return;
    if (joined.length < 14 && !/[।॥]/.test(joined)) return;
    passageCounter += 1;
    const parsedNum = explicitNum ? Number(devaDigitsToArabic(explicitNum)) : undefined;
    const ref =
      parsedNum && !Number.isNaN(parsedNum)
        ? `${current.visranti === 'amritikarana' ? 'Amṛ.' : current.visranti === 'kriyakarana' ? 'Kri.' : 'Par.'} ${current.ullasaNum > 0 ? `${current.ullasaNum}.` : ''}${parsedNum}`
        : `Passage ${passageCounter}`;
    current.blocks.push({
      ref,
      verseNum: parsedNum && !Number.isNaN(parsedNum) ? parsedNum : undefined,
      subtopic: pendingSubtopic || undefined,
      devanagari: joined,
    });
    pendingSubtopic = '';
  };

  const attachFootnote = () => {
    const note = footnoteBuf.join('\n').trim();
    footnoteBuf = [];
    if (!note) return;
    if (current.blocks.length > 0) {
      const target = current.blocks[current.blocks.length - 1];
      target.apparatus = target.apparatus ? `${target.apparatus}\n${note}` : note;
    }
  };

  const switchChapter = (
    visranti: 'amritikarana' | 'kriyakarana' | 'parisista',
    ullasaNum: number
  ) => {
    flushBuf();
    if (footnoteBuf.length > 0) attachFootnote();
    inFootnoteRule = false;
    if (current.blocks.length > 0) {
      rawChapters.push(current);
    }
    currentVisranti = visranti;
    current = makeChapter(visranti, ullasaNum);
    passageCounter = 0;
    pendingSubtopic = '';
  };

  const detectUllasaHeader = (line: string): number | null => {
    if (line.length > 55) return null;
    if (/इति\s+/.test(line)) return null;
    const m = line.match(
      /^॥?\s*(प्रथम|द्वितीय|तृतीय|चतुर्थ|पञ्चम|षष्ठ|षड्|सप्तम|अष्टम|नवम|दशम|एकादश|द्वादश|त्रयोदश|चतुर्दश|पञ्चदश|षोडश|सप्तदश|अष्टादश|एकोनविंश|विंश|एकविंश|द्वाविंश|त्रयोविंश|चतुर्विंश|चतुविंश|पञ्चविंश|षड्विंश)(?:ोल्लासः?|ः?\s+उल्लासः?)\s*॥?$/
    );
    if (!m) return null;
    return AK_ORDINAL_MAP[m[1]] ?? null;
  };

  for (let idx = bodyStartIdx; idx < bodyEndIdx; idx++) {
    const line = cleanLine(lines[idx]);
    if (!line) {
      if (!inFootnoteRule && buf.length >= 2 && /[॥]\s*$/.test(buf[buf.length - 1])) {
        flushBuf();
      }
      continue;
    }

    // Long horizontal rules delimit critical edition footnote blocks (Rasārṇava parallels & MS variants)
    if (isLongRuleLine(line)) {
      if (!inFootnoteRule) {
        flushBuf();
        inFootnoteRule = true;
      } else {
        inFootnoteRule = false;
        attachFootnote();
      }
      continue;
    }

    if (inFootnoteRule) {
      footnoteBuf.push(line);
      continue;
    }

    if (isOrnamentLine(line)) continue;

    // Major division transitions
    if (/क्रियाकरणं\s+नाम\s+द्वितीया\s+विश्रान्तिः/.test(line)) {
      switchChapter('kriyakarana', 1);
      continue;
    }
    if (/^॥\s*परिशिष्टम्\s*॥$/.test(line)) {
      switchChapter('parisista', 0);
      continue;
    }
    if (/इति\s+अमृतीकरणविश्रान्तिः\s+समाप्ता/.test(line)) {
      flushBuf();
      continue;
    }

    // Ullāsa heading line
    const ullasaNum = detectUllasaHeader(line);
    if (ullasaNum !== null) {
      if (!(current.ullasaNum === ullasaNum && current.blocks.length === 0)) {
        switchChapter(currentVisranti, ullasaNum);
      }
      continue;
    }

    // Colophon line: "॥इति श्रीभैरवोक्ते आनन्दकन्दे ... उल्लासः॥"
    if (/^॥?\s*इति\s+श्रीभैरवोक्?ते/.test(line)) {
      flushBuf();
      if (current.blocks.length > 0) {
        current.blocks[current.blocks.length - 1].devanagari += `\n${line}`;
      }
      // Special case in the 1952 edition: Ullāsa 22 (Vandākakalpa) is lacunose for vv. 1–21 and has no printed header after Ullāsa 21's colophon
      if (currentVisranti === 'amritikarana' && current.ullasaNum === 21 && /एकविंशोल्लास/.test(line)) {
        switchChapter('amritikarana', 22);
      }
      continue;
    }

    // Inline editorial sub-topic headings in brackets or standalone short prose labels (e.g. "[निशाचरमूलिकाकल्पः।]", "रसोत्पत्तिः॥")
    if (
      buf.length === 0 &&
      ((line.startsWith('[') && line.endsWith(']')) ||
        (line.length <= 44 &&
          !/[॥।|]\s*[०-९0-9]+/.test(line) &&
          /(लक्षणम्|विधिः|कल्पः|प्रकाराः|उत्पत्तिः|शोधनम्|मारणम्|यन्त्रम्|बन्धः|न्यासः|प्रशंसा|सेवा|वर्णनम्)[।॥]?$/.test(
            line
          )))
    ) {
      pendingSubtopic = line.replace(/^\[|\]$/g, '').replace(/[।॥]+$/g, '').trim();
      continue;
    }

    // Pariśiṣṭam numbered scholarly notes (e.g. "1. अस्मिन्परिशिष्टे...")
    if (current.visranti === 'parisista' && /^[0-9१-९]+\.\s+/.test(line)) {
      flushBuf();
      if (current.blocks.length > 0) {
        const target = current.blocks[current.blocks.length - 1];
        target.apparatus = target.apparatus ? `${target.apparatus}\n${line}` : line;
        continue;
      }
    }

    buf.push(line);

    // Detect verse terminator: ॥१॥, ॥ १२३ ॥, ॥२४४॥
    const numMatch = line.match(/[॥।|]+\s*([०-९0-9]+)\s*[॥।|]+\s*$/);
    if (numMatch) {
      flushBuf(numMatch[1]);
    } else if (buf.length >= 6) {
      flushBuf();
    }
  }

  flushBuf();
  if (footnoteBuf.length > 0) attachFootnote();
  if (current.blocks.length > 0) {
    rawChapters.push(current);
  }

  // Helper to match curated English translations & technical notes from iksCatalog.ts
  const findCuratedMatch = (deva: string): FolioExcerpt | undefined => {
    const cleanTarget = deva.replace(/[\s।॥०-९0-9!?,()\[\]—–-]/g, '');
    if (cleanTarget.length < 18) return undefined;
    for (const f of curatedFolios) {
      const fClean = f.devanagari.replace(/[\s।॥०-९0-9!?,()\[\]—–-]/g, '');
      const probe = fClean.slice(0, 22);
      if (probe.length >= 14 && cleanTarget.includes(probe)) {
        return f;
      }
    }
    return undefined;
  };

  const chapters: CriticalChapter[] = [];

  rawChapters.forEach((rc, chIdx) => {
    const groupSize = rc.blocks.length > 80 ? 2 : 1;
    const passages: CriticalPassage[] = [];

    for (let i = 0; i < rc.blocks.length; i += groupSize) {
      const slice = rc.blocks.slice(i, i + groupSize);
      const firstBlock = slice[0];
      const lastBlock = slice[slice.length - 1];
      const folioRef =
        slice.length === 1
          ? firstBlock.ref
          : firstBlock.verseNum && lastBlock.verseNum
            ? `${firstBlock.ref}–${lastBlock.verseNum}`
            : `${firstBlock.ref} – ${lastBlock.ref}`;

      const devanagari = slice.map((s) => s.devanagari).join('\n\n');
      const iast = devanagariToIast(devanagari);
      const curated = findCuratedMatch(devanagari);
      const subtopicDeva = slice.find((s) => s.subtopic)?.subtopic;
      const subtopicIast = subtopicDeva ? titleCaseIast(devanagariToIast(subtopicDeva)) : '';
      const apparatus = slice
        .map((s) => s.apparatus)
        .filter((a): a is string => Boolean(a))
        .join('\n\n');

      passages.push({
        id: `${recordId}-ch${chIdx}-p${i}`,
        folioRef,
        verseNumber: firstBlock.verseNum ?? i + 1,
        sectionTitle:
          curated?.sectionTitle ||
          (subtopicIast ? `${subtopicIast} (${subtopicDeva})` : rc.titleEnglish),
        chapterIndex: chIdx,
        chapterTitle: `${rc.titleIast} — ${rc.titleEnglish}`,
        devanagari,
        iast,
        translation: curated?.translation || '',
        technicalNote: curated?.technicalNote || '',
        manuscriptVariants: apparatus || undefined,
      });
    }

    if (passages.length > 0) {
      const lastSliceBlock = rc.blocks[rc.blocks.length - 1];
      const firstBlockNum = rc.blocks.find((b) => typeof b.verseNum === 'number' && b.verseNum > 0)?.verseNum ?? 1;
      const plausibleLast =
        lastSliceBlock?.verseNum && lastSliceBlock.verseNum <= firstBlockNum + rc.blocks.length + 30
          ? lastSliceBlock.verseNum
          : firstBlockNum + rc.blocks.length - 1;
      const verseRange =
        rc.visranti === 'parisista'
          ? `${passages.length} sections`
          : `vv. ${firstBlockNum}–${Math.max(firstBlockNum, plausibleLast)}`;

      chapters.push({
        index: chapters.length,
        titleSanskrit: rc.titleSanskrit,
        titleIast: rc.titleIast,
        titleEnglish: rc.titleEnglish,
        verseRange,
        passages,
      });
    }
  });

  // Also append the 1952 Critical Edition Preface & English Introduction (K. Vasudeva Sastri, lines 153–508)
  const prefIdx = lines.findIndex((l) => cleanLine(l) === 'PREFACE.');
  const bhumikaIdx = lines.findIndex((l, idx) => idx > 400 && cleanLine(l) === 'भूमिका॥');
  if (prefIdx > 0 && bhumikaIdx > prefIdx) {
    const introParas: string[] = [];
    let pBuf: string[] = [];
    const flushIntro = () => {
      const t = pBuf.join(' ').replace(/\s+/g, ' ').trim();
      pBuf = [];
      if (t.length >= 25 && !/^—+$/.test(t)) introParas.push(t);
    };
    for (let i = prefIdx; i < bhumikaIdx; i++) {
      const l = cleanLine(lines[i]);
      if (!l || isOrnamentLine(l)) {
        flushIntro();
      } else {
        pBuf.push(l);
      }
    }
    flushIntro();

    if (introParas.length > 0) {
      const introPassages: CriticalPassage[] = [];
      for (let p = 0; p < introParas.length; p += 3) {
        const chunk = introParas.slice(p, p + 3).join('\n\n');
        const secNum = Math.floor(p / 3) + 1;
        introPassages.push({
          id: `${recordId}-intro-${secNum}`,
          folioRef: `1952 Intro §${secNum}`,
          verseNumber: secNum,
          sectionTitle: '1952 Critical Edition Preface & English Introduction',
          chapterIndex: chapters.length,
          chapterTitle: 'Editorial Front Matter — Preface & English Introduction (1952)',
          devanagari: '',
          iast: '',
          translation: chunk,
          technicalNote:
            'Historical, bibliographic, and manuscript-collation preface by T. Chandrasekharan, S. Gopalan, and K. Vasudeva Sastri (Madras Government Oriental Series No. LIX, Tanjore Sarasvati Mahal Library, 1952).',
        });
      }
      chapters.push({
        index: chapters.length,
        titleSanskrit: 'भूमिका (१९५२)',
        titleIast: 'Editorial Preface & English Introduction (1952)',
        titleEnglish: 'Historical & Manuscript Collation Introduction (Sarasvati Mahal, 1952)',
        verseRange: `${introPassages.length} sections`,
        passages: introPassages,
      });
    }
  }

  return {
    recordId,
    editionKind: 'sanskrit-samhita',
    totalPassages: chapters.reduce((acc, ch) => acc + ch.passages.length, 0),
    totalChapters: chapters.length,
    hasFullEnglishTranslation: false,
    chapters,
  };
}

// ─── BHĀRATĀNUVARṆANAM DEDICATED CRITICAL EDITION PARSER (ALL 3 PRAKARAṆAS) ────

interface BnChapterSpec {
  id: string;
  titleSanskrit: string;
  titleIast: string;
  titleEnglish: string;
  triggerPattern: RegExp;
}

const BN_CHAPTER_SPECS: BnChapterSpec[] = [
  {
    id: 'p1-geo',
    titleSanskrit: 'भूप्रकरणम् · भारतम्, सहजलक्षणानि एवं पर्वताः',
    titleIast: 'Part I · Bhūprakaraṇam — Boundaries, Physiography & Mountains',
    titleEnglish: 'Geography of Bhārata, Āryāvarta, Dakṣiṇāpatha & Mountain Ranges',
    triggerPattern: /^भारतम्\.?$/,
  },
  {
    id: 'p1-rivers',
    titleSanskrit: 'भूप्रकरणम् · नद्यः एवं सरांसि',
    titleIast: 'Part I · Bhūprakaraṇam — River Systems & Lakes',
    titleEnglish: 'Major Rivers (Gaṅgā, Sindhu, Sarasvatī, Narmadā, Godāvarī, Kāverī) & Lakes',
    triggerPattern: /^नद्यः\.?$/,
  },
  {
    id: 'p1-janapadas',
    titleSanskrit: 'भूप्रकरणम् · जनपदाः नगराणि च',
    titleIast: 'Part I · Bhūprakaraṇam — Classical Regions & Cities',
    titleEnglish: 'Historical Janapadas, Capitals & Pilgrimage Centers from Kaśmīra to Kerala',
    triggerPattern: /^जनपदा नगराणि च\.?$/,
  },
  {
    id: 'p1-resources',
    titleSanskrit: 'भूप्रकरणम् · कृषयो लोहा रत्नानि, शीतोष्णस्थितिः एवं जनसङ्ख्या',
    titleIast: 'Part I · Bhūprakaraṇam — Crops, Minerals, Climate & Demographics',
    titleEnglish: 'Agriculture, Metals, Gems, Climate, Divisions, Languages & Traditions',
    triggerPattern: /^कृ[पष]यो लोहा रत्नानि च\.?$/,
  },
  {
    id: 'p2-vedic',
    titleSanskrit: 'पुरावृत्तप्रकरणम् · कालविभागः, वेदः, विद्याभ्यासः एवं राज्यतन्त्रम्',
    titleIast: 'Part II · Purāvṛttaprakaraṇam — Chronology, Vedic Corpus & Polity',
    titleEnglish: 'Historical Epochs, Vedas, Education, Early Crafts, Commerce & Governance',
    triggerPattern: /^पुरावृत्तप्रकरणं नाम द्वितीयो भागः/,
  },
  {
    id: 'p2-epics',
    titleSanskrit: 'पुरावृत्तप्रकरणम् · जातिः, रामायणम् एवं महाभारतम्',
    titleIast: 'Part II · Purāvṛttaprakaraṇam — Social Order & The Great Epics',
    titleEnglish: 'Varṇa System, Vālmīki Rāmāyaṇa & Vyāsa Mahābhārata',
    triggerPattern: /^जातिः\.?$/,
  },
  {
    id: 'p2-sciences',
    titleSanskrit: 'पुरावृत्तप्रकरणम् · ज्यौतिषं गणितं, दर्शनानि, व्याकरणम् एवं वैद्यकम्',
    titleIast: 'Part II · Purāvṛttaprakaraṇam — Indian Sciences, Philosophy & Medicine',
    titleEnglish: 'Astronomy, Mathematics, Śulbasūtra, Darśanas, Grammar, Āyurveda & Dramaturgy',
    triggerPattern: /^ज्यौतिषं गणितं च\.?$/,
  },
  {
    id: 'p2-buddha-maurya',
    titleSanskrit: 'पुरावृत्तप्रकरणम् · बुद्धमतम्, जैनमतम्, अशोकः एवं मगधराजाः',
    titleIast: 'Part II · Purāvṛttaprakaraṇam — Buddhism, Jainism & Early Dynasties',
    titleEnglish: 'Buddha, Mahāvīra, Greek Contacts, Mauryas, Aśoka, Guptas & Foreign Accounts',
    triggerPattern: /^बुद्धमतम्\.?$/,
  },
  {
    id: 'p2-dynasties',
    titleSanskrit: 'पुरावृत्तप्रकरणम् · विक्रमादित्यः, भोजः, शङ्कराचार्यः एवं दक्षिणराजवंशाः',
    titleIast: 'Part II · Purāvṛttaprakaraṇam — Classical & Medieval Dynasties',
    titleEnglish: 'Vikramāditya, Śātavāhana, Bhoja, Harṣa, Śaṅkarācārya, Chālukyas, Kākatīyas & Vijayanagara',
    triggerPattern: /^विक्रमादित्यः\.?$/,
  },
  {
    id: 'p2-sahitya',
    titleSanskrit: 'पुरावृत्तप्रकरणम् · साहित्यम्, काव्यगुणाः, कवयः काव्यानि च',
    titleIast: 'Part II · Purāvṛttaprakaraṇam — Poetics, Classical Poets & Conclusion',
    titleEnglish: 'Sanskrit Poetics, Bhāsa’s 13 Plays, Kālidāsa to Jayadeva & Historical Synthesis',
    triggerPattern: /^साहित्यम्\s*\.?$/,
  },
  {
    id: 'p3-religion',
    titleSanskrit: 'आधुनिकस्थितिः · पौराणिकम् आर्यमतम्, देवकैङ्कर्यम् एवं उत्सवाः',
    titleIast: 'Part III · Ādhunikasthitiḥ — Paurāṇika Tradition, Temples & Festivals',
    titleEnglish: 'Contemporary Introduction, Temple Architecture, Daily Worship & Festivals',
    triggerPattern: /^आधुनिकस्थितिर्नाम तृतीयो भागः/,
  },
  {
    id: 'p3-settlement',
    titleSanskrit: 'आधुनिकस्थितिः · ग्रामः, गृहाणि एवं अभ्यवहारः',
    titleIast: 'Part III · Ādhunikasthitiḥ — Village Layout, Vernacular Houses & Diet',
    titleEnglish: 'Village Planning, Water Sources, Climate-Adapted Houses & Regional Cuisine',
    triggerPattern: /^ग्रामः\.?$/,
  },
  {
    id: 'p3-economy',
    titleSanskrit: 'आधुनिकस्थितिः · कृषिः कर्षकाश्च, शिल्पम् एवं वाणिज्यम्',
    titleIast: 'Part III · Ādhunikasthitiḥ — Agriculture, Traditional Crafts & Commerce',
    titleEnglish: 'Irrigation & Farming, Pottery, Stone/Wood Carving, Metallurgy, Textiles & Trade',
    triggerPattern: /^कृषिः कर्षकाश्च\.?$/,
  },
  {
    id: 'p3-daily-life',
    titleSanskrit: 'आधुनिकस्थितिः · दानम्, जीविकाः, हिन्दुबालाः एवं पण्डितस्य दिनचर्या',
    titleIast: 'Part III · Ādhunikasthitiḥ — Hospitality, Vocations, Students & Paṇḍita Routine',
    titleEnglish: 'Charity, Traditional Professions, Student Discipline & Scholarly Daily Life',
    triggerPattern: /^याचकाः\.?$/,
  },
];

const BN_SUBHEADING_SET = new Set([
  'भारतम्', 'सहजलक्षणानि', 'पर्वताः', 'नद्यः', 'सरांसि', 'जनपदा नगराणि च',
  'कृपयो लोहा रत्नानि च', 'कृषयो लोहा रत्नानि च', 'शीतोष्णस्थितिः', 'साम्प्रतिको भारतविभागः',
  'जनसंङ्ख्या भाषाश्च', 'जनसङ्ख्या भाषाश्च', 'मतानि', 'कालविभागः', 'आर्याणां भारते प्रवेशः',
  'अर्याणां पञ्चनदवासः', 'आर्याणां पञ्चनदवासः', 'आर्याणां भारताक्रमणम्', 'प्राञ्चो भारताभिजनाः',
  'आर्याणां भाषा', 'वेदः', 'ऋषयः', 'वैदिकमतम्', 'विद्याभ्यासः', 'अभ्यवहारः',
  'कृषिः शौर्यं शिल्पं वाणिज्यं च', 'राज्यतन्त्रम्', 'जातिः', 'रामायणम्', 'श्रीरामचरितम्',
  'महाभारतम्', 'पाण्डवचरितम्', 'ज्यौतिषं गणितं च', 'कल्पसूत्रं स्मृतिर्निरुक्तं शिक्षा पुराणम् आगमश्च',
  'दर्शनानि', 'पूर्वमीमांसा', 'व्याकरणम्', 'वैद्यकम्', 'नाट्यम्', 'बुद्धमतम्', 'बुद्धमुनिः',
  'जैनमतम्', 'वैदेशिकानाम् अभियोगाः', 'अशोकः', 'मगधराजः', 'वैदेशिकसंवादः', 'विक्रमादित्यः',
  'शातवाहनः', 'भोजः', 'श्रीहर्षः', 'वलभीराजा राजपुत्राश्च', 'शङ्कराचार्यः कुमारिलभट्टश्च',
  'वङ्गराजा उत्कलराजाश्च', 'कश्मीरराजाः', 'कान्यकुब्जपतयः', 'चालूक्याः', 'द्रामिलाः',
  'बल्लालाः', 'काकतीयाः', 'बुक्कवंश्याः', 'साहित्यम्', 'काव्यस्वभावाः', 'साहित्यशास्त्रकाराः',
  'काव्यगुणाः', 'कवयः काव्यानि च', 'उपसंहारः', 'पौराणिकम् आर्यमतम्', 'देवकैङ्कर्यम्',
  'उत्सवाः', 'ग्रामः', 'गृहाणि', 'कृषिः कर्षकाश्च', 'शिल्पम्', 'वाणिज्यम्', 'याचकाः',
  'दानम्', 'जीविकाः', 'हिन्दुबालाः', 'पण्डितस्य दिनचर्या',
]);

function parseBharatanuvarnanam(
  raw: string,
  recordId: string,
  curatedFolios: FolioExcerpt[],
  editionCitation: string
): ParsedCriticalEdition {
  const lines = raw.replace(/\r\n/g, '\n').replace(/\r/g, '\n').split('\n');

  interface BnBlock {
    subtopicSkt: string;
    devanagari: string;
    apparatus?: string;
  }

  interface BnRawChapter {
    spec: BnChapterSpec;
    blocks: BnBlock[];
  }

  const bodyStartIdx = Math.max(
    0,
    lines.findIndex((l) => l.includes('भूप्रकरणं नाम प्रथमो भागः')) + 1
  );
  const endMarkerIdx = lines.findIndex(
    (l, idx) => idx > bodyStartIdx && (l.includes('समाप्तोऽयं ग्रन्थः') || cleanLine(l) === 'CORRIGENDA')
  );
  const bodyEndIdx = endMarkerIdx > bodyStartIdx ? endMarkerIdx : lines.length;

  const isOrnament = (s: string) => /^[—–\-_=*:o०0\s]+$/.test(s);
  const isLongRule = (s: string) => /^—{10,}$/.test(s);

  const rawChapters: BnRawChapter[] = [];
  let current: BnRawChapter = { spec: BN_CHAPTER_SPECS[0], blocks: [] };
  let currentSubtopic = 'भारतम्';
  let paraBuf: string[] = [];
  let inFootnote = false;
  let footnoteBuf: string[] = [];

  const flushPara = () => {
    const joined = paraBuf
      .join(' ')
      .replace(/\s+/g, ' ')
      .replace(/-\s+/g, '')
      .trim();
    paraBuf = [];
    if (!joined || !hasDevanagari(joined)) return;
    if (/^(॥\s*श्रीः\s*॥|भारतानुवर्णनम्।?|इति भारतानुवर्णने|भूप्रकरणम्॥?|आधुनिकस्थितिप्रकरणम्।?|शुभं भूयात्)$/.test(joined)) {
      return;
    }
    current.blocks.push({
      subtopicSkt: currentSubtopic,
      devanagari: joined,
    });
  };

  const attachFootnote = () => {
    const note = footnoteBuf.join('\n').trim();
    footnoteBuf = [];
    if (!note) return;
    if (current.blocks.length > 0) {
      const last = current.blocks[current.blocks.length - 1];
      last.apparatus = last.apparatus ? `${last.apparatus}\n${note}` : note;
    }
  };

  const switchToSpec = (spec: BnChapterSpec) => {
    flushPara();
    if (footnoteBuf.length > 0) attachFootnote();
    inFootnote = false;
    if (current.blocks.length > 0) {
      rawChapters.push(current);
    }
    current = { spec, blocks: [] };
  };

  for (let i = bodyStartIdx; i < bodyEndIdx; i++) {
    const line = cleanLine(lines[i]);
    if (!line) {
      if (!inFootnote) flushPara();
      continue;
    }

    if (isLongRule(line)) {
      if (!inFootnote) {
        flushPara();
        inFootnote = true;
      } else {
        inFootnote = false;
        attachFootnote();
      }
      continue;
    }

    if (inFootnote) {
      footnoteBuf.push(line);
      continue;
    }

    if (isOrnament(line)) continue;
    if (/^(॥\s*श्रीः\s*॥|भारतानुवर्णनम्।?)$/.test(line)) {
      flushPara();
      continue;
    }

    const cleanHead = line.replace(/[.।॥\s]+$/g, '').trim();

    // Check if this line triggers a new thematic chapter
    const matchedSpec = BN_CHAPTER_SPECS.find((sp) => sp.triggerPattern.test(line) || sp.triggerPattern.test(cleanHead));
    if (matchedSpec && matchedSpec.id !== current.spec.id) {
      switchToSpec(matchedSpec);
      if (BN_SUBHEADING_SET.has(cleanHead)) {
        currentSubtopic = cleanHead;
      } else {
        currentSubtopic = 'उपोद्घातः';
      }
      continue;
    }

    // Check standalone subsection heading
    if (BN_SUBHEADING_SET.has(cleanHead)) {
      flushPara();
      currentSubtopic = cleanHead === 'कृपयो लोहा रत्नानि च' ? 'कृषयो लोहा रत्नानि च' : cleanHead;
      continue;
    }

    // Skip Part closing colophons into previous passage
    if (/^(इति भारतानुवर्णने|भूप्रकरणम्॥|आधुनिकस्थितिप्रकरणम्।)$/.test(line)) {
      flushPara();
      continue;
    }

    // If paragraph starts with a titled lead-in ("हिमालयः—...", "गङ्गा—...", "भासः—..."), flush previous paragraph cleanly
    if (paraBuf.length > 0 && /^[\u0900-\u097F\s]{2,28}—/.test(line)) {
      flushPara();
    }

    paraBuf.push(line);
  }

  flushPara();
  if (footnoteBuf.length > 0) attachFootnote();
  if (current.blocks.length > 0) {
    rawChapters.push(current);
  }

  const findCuratedMatch = (deva: string): FolioExcerpt | undefined => {
    const cleanTarget = deva.replace(/[\s।॥०-९0-9'’"“”,.!?;()—–-]/g, '');
    if (cleanTarget.length < 18) return undefined;
    for (const f of curatedFolios) {
      const fClean = f.devanagari.replace(/[\s।॥०-९0-9'’"“”,.!?;()—–-]/g, '');
      const probe = fClean.slice(0, 24);
      if (probe.length >= 14 && cleanTarget.includes(probe)) {
        return f;
      }
    }
    return undefined;
  };

  const chapters: CriticalChapter[] = [];

  rawChapters.forEach((rc, chIdx) => {
    const passages: CriticalPassage[] = [];
    // Group 1–2 consecutive paragraphs sharing the same subtopic so cards are balanced & easy to read
    let i = 0;
    let secNum = 0;
    while (i < rc.blocks.length) {
      const first = rc.blocks[i];
      const group: BnBlock[] = [first];
      if (
        i + 1 < rc.blocks.length &&
        rc.blocks[i + 1].subtopicSkt === first.subtopicSkt &&
        first.devanagari.length < 240 &&
        !findCuratedMatch(first.devanagari) &&
        !findCuratedMatch(rc.blocks[i + 1].devanagari)
      ) {
        group.push(rc.blocks[i + 1]);
        i += 2;
      } else {
        i += 1;
      }

      secNum += 1;
      const devanagari = group.map((g) => g.devanagari).join('\n\n');
      const iast = devanagariToIast(devanagari);
      const curated = findCuratedMatch(devanagari);
      const subIast = titleCaseIast(devanagariToIast(first.subtopicSkt));
      const apparatus = group
        .map((g) => g.apparatus)
        .filter((a): a is string => Boolean(a))
        .join('\n\n');

      passages.push({
        id: `${recordId}-ch${chIdx}-p${secNum}`,
        folioRef: `${subIast} · §${secNum}`,
        verseNumber: secNum,
        sectionTitle: curated?.sectionTitle || `${subIast} (${first.subtopicSkt})`,
        chapterIndex: chIdx,
        chapterTitle: `${rc.spec.titleIast} — ${rc.spec.titleEnglish}`,
        devanagari,
        iast,
        translation: curated?.translation || '',
        technicalNote: curated?.technicalNote || '',
        manuscriptVariants: apparatus || undefined,
      });
    }

    if (passages.length > 0) {
      chapters.push({
        index: chapters.length,
        titleSanskrit: rc.spec.titleSanskrit,
        titleIast: rc.spec.titleIast,
        titleEnglish: rc.spec.titleEnglish,
        verseRange: `${passages.length} ${passages.length === 1 ? 'section' : 'sections'}`,
        passages,
      });
    }
  });

  // Append Sylvain Lévi's 1904 Paris English Introduction as final front-matter reference chapter
  const introStart = lines.findIndex((l) => cleanLine(l) === 'INTRODUCTION.');
  const tocStart = lines.findIndex((l) => l.includes('भारतानुवर्णनस्य विषयानुक्रमणी'));
  if (introStart >= 0 && tocStart > introStart) {
    const introText = lines
      .slice(introStart + 1, tocStart)
      .map(cleanLine)
      .filter((l) => l.length > 0 && !isOrnament(l))
      .join('\n\n');
    if (introText.length > 40) {
      chapters.push({
        index: chapters.length,
        titleSanskrit: 'आङ्ग्लभूमिका (सिल्वाँ लेवी, १९०४)',
        titleIast: 'Introduction by Prof. Sylvain Lévi (Collège de France, 1904)',
        titleEnglish: 'Original Scholarly Preface by Sylvain Lévi, Paris (October 1904)',
        verseRange: '1 essay',
        passages: [
          {
            id: `${recordId}-levi-intro`,
            folioRef: 'Introduction (1904)',
            verseNumber: 1,
            sectionTitle: 'Introduction by Prof. Sylvain Lévi (Collège de France, Paris)',
            chapterIndex: chapters.length,
            chapterTitle: 'Introduction — Prof. Sylvain Lévi (Paris, October 1904)',
            devanagari: '',
            iast: '',
            translation: introText,
            technicalNote:
              'Original English introduction contributed by French Indologist Sylvain Lévi (Professeur au Collège de France, Paris, October 1904) commending T. Gaṇapati Śāstrī’s lucid Sanskrit synthesis of traditional Indian knowledge and modern historical scholarship.',
          },
        ],
      });
    }
  }

  return {
    recordId,
    editionKind: 'sanskrit-samhita',
    totalPassages: chapters.reduce((acc, ch) => acc + ch.passages.length, 0),
    totalChapters: chapters.length,
    hasFullEnglishTranslation: false,
    chapters,
  };
}

// ─── BRAHMACATUṢPADĪ PARSER (Madhusūdana Ojhā, V.S. 2009 / 1952 CE) ───────────

interface BcChapterSpec {
  id: string;
  titleSanskrit: string;
  titleIast: string;
  titleEnglish: string;
  defaultSubtopic: string;
  startPattern: RegExp;
}

const BC_CHAPTER_SPECS: BcChapterSpec[] = [
  {
    id: 'brahmaparibhasa',
    titleSanskrit: 'ब्रह्मपरिभाषा प्रकरणम् (सूत्र १–१३)',
    titleIast: 'Brahmaparibhāṣā Prakaraṇam — Foundational Definitions',
    titleEnglish: 'Thirteen Aphorisms on Brahman, Āyatana, Dharma, Puruṣa & Sūtrātmā',
    defaultSubtopic: 'ब्रह्मपरिभाषा',
    startPattern: /^\*?अथ\s+ब्रह्मपरिभाषा/,
  },
  {
    id: 'p1-gudhatma',
    titleSanskrit: 'प्रथमः परिच्छेदः · शास्त्रसंग्रहः एवं गूढात्मा',
    titleIast: 'Pariccheda 1 · Śāstrasaṅgrahaḥ & Gūḍhātmā',
    titleEnglish: 'Fourfold Brahman (16 Kalās), Parātpara, Avyaya, Akṣara & Kṣara Puruṣa',
    defaultSubtopic: 'शास्त्रसंग्रहः',
    startPattern: /^अथ\s+ब्रह्मचतुष्पदी$/,
  },
  {
    id: 'p1-sipivista-veda',
    titleSanskrit: 'प्रथमः परिच्छेदः · पुरस्कन्धः, महिमस्कन्धः एवं वेदस्वरूपम्',
    titleIast: 'Pariccheda 1 · Śipiviṣṭa, Pura-Mahimā & Vedavijñānam',
    titleEnglish: 'Pura & Mahimā, Vaṣaṭkāra, Rasaveda, Vitānaveda & Chandoveda Optics',
    defaultSubtopic: 'वैकारिकरूढश्चित्यः पुरस्कन्धः',
    startPattern: /^वैकारिकरूढश्चित्यः\s+पुरस्कन्धः/,
  },
  {
    id: 'p1-prajapati-yajna',
    titleSanskrit: 'प्रथमः परिच्छेदः · प्रजापतिः, यज्ञः, प्रजा एवं चतुर्व्यूहः',
    titleIast: 'Pariccheda 1 · Prajāpati, Yajña, Cosmogenesis & Caturvyūha',
    titleEnglish: 'Prajāpati, 720-Cycle Yajña, Elemental Cosmogenesis, Mixtures & Caturvyūha',
    defaultSubtopic: 'प्रजापतिस्वरूपम्',
    startPattern: /^प्रजापतिस्वरूपम्।?$/,
  },
  {
    id: 'p4-paramesvara',
    titleSanskrit: 'विराट्परिच्छेदः (चतुर्थः) · परमेश्वरदर्शनम्',
    titleIast: 'Pariccheda 4 (Virāṭ) · Parameśvara-Darśanam',
    titleEnglish: 'Jīva–Īśvara–Parameśvara, Anāhatanāda, Āyurdāya & Bhūmārasa',
    defaultSubtopic: 'परमेश्वरदर्शनम्',
    startPattern: /^विराट्परिच्छेदश्चतुर्थः/,
  },
  {
    id: 'p4-isvara',
    titleSanskrit: 'विराट्परिच्छेदः (चतुर्थः) · ईश्वरदर्शनम्',
    titleIast: 'Pariccheda 4 (Virāṭ) · Īśvara-Darśanam',
    titleEnglish: 'Cosmological Pañcaskandha, Vasudhānakośa, Oṁkāra & Three Gāyatrīs',
    defaultSubtopic: 'ईश्वरदर्शनम्',
    startPattern: /^अथेश्वरदर्शनम्।?$/,
  },
  {
    id: 'p4-jiva',
    titleSanskrit: 'विराट्परिच्छेदः (चतुर्थः) · जीवदर्शनम्',
    titleIast: 'Pariccheda 4 (Virāṭ) · Jīva-Darśanam',
    titleEnglish: 'Microbial & Multicellular Life (Vyūḍha/Avyūḍha) & Stages of Perception',
    defaultSubtopic: 'जीवपरिचयः',
    startPattern: /^३-अथ\s+जीवदर्शनं\s+प्रारभ्यते/,
  },
  {
    id: 'p5-caturatma',
    titleSanskrit: 'आत्मपरिच्छेदः (पञ्चमः) · जीवचतुरात्मसंस्था एवं सूत्रात्मा',
    titleIast: 'Pariccheda 5 (Ātma) · Jīva-Caturātmasaṁsthā & Sūtrātmā',
    titleEnglish: 'Pratyaya, Kośa & Cidātmavāda, Fivefold Citayaḥ, Sūtrātmā & Indra Ātmā',
    defaultSubtopic: 'जीव चतुरात्मसंस्थायाम्',
    startPattern: /^आत्मपरिच्छेदः।?$/,
  },
  {
    id: 'p5-ksetrajna-sodasindra',
    titleSanskrit: 'आत्मपरिच्छेदः · परात्मा, क्षेत्रज्ञात्मा एवं षोडशीन्द्रः',
    titleIast: 'Pariccheda 5 · Parātmā, Kṣetrajñātmā & Ṣoḍaśīndra (16 Elements)',
    titleEnglish: 'Pañcātma-Saṁsthā, Hitā Nāḍīs, States of Kṣetrajña & 16 Elemental Kalās',
    defaultSubtopic: 'आत्मपञ्चके शारीरकशब्दः',
    startPattern: /^आत्मपरिच्छेदे\s+पञ्चात्मसंस्था/,
  },
  {
    id: 'p5-mahan-srmara',
    titleSanskrit: 'आत्मपरिच्छेदः · महानात्मा, भ्रूणाः एवं सृमराः',
    titleIast: 'Pariccheda 5 · Mahānātmā, Embryology (Bhrūṇa) & Cells (Sṛmara)',
    titleEnglish: 'Hereditary Sevenfold Piṇḍa, Guṇa-Prakṛti, Bhrūṇa & Cellular Fission',
    defaultSubtopic: 'महानात्मा अक्षरात्मा',
    startPattern: /^महानात्मा\s+अक्षरात्मा/,
  },
  {
    id: 'p5-bhutatma-samanvaya',
    titleSanskrit: 'आत्मपरिच्छेदः · भूतात्मा, प्राज्ञः एवं आत्मशास्त्रसमन्वयः',
    titleIast: 'Pariccheda 5 · Bhūtātmā, Prājña & Synthesis of Darśanas',
    titleEnglish: 'Vaiśvānara, Taijasa, Prājña (7 States) & Harmonization of Indian Schools',
    defaultSubtopic: 'भूतात्मा',
    startPattern: /^भूतात्मा।?$/,
  },
  {
    id: 'p6-gatividya',
    titleSanskrit: 'षष्ठः परिच्छेदः · गतिविद्या',
    titleIast: 'Pariccheda 6 · Gatividyā (Dynamics of Flux & Liberation)',
    titleEnglish: 'Nityagati (Metabolic Flux), Kālagati, Pañcatva, 112 Gatis & Mukti',
    defaultSubtopic: 'गत्याश्रयाणामात्मनां प्रतिपत्तिः',
    startPattern: /^गत्याश्रयाणामात्मनां\s+प्रतिपत्तिः/,
  },
];

const BC_SUBHEADING_PATTERNS: RegExp[] = [
  /^प्रथम\s+परिच्छेदः\s+प्रारभ्यते/,
  /^द्विविधश्चतुष्कलः\s+प्रजापतिः/,
  /^विश्वस्यानिरुक्तैकमूलकत्वम्/,
  /^विश्वमूलैकत्वोपपत्तिः/,
  /^विश्वमूले\s+ब्रह्मशब्दः/,
  /^अविज्ञातरूढे\s+परात्परशब्दः/,
  /^अवैकारिकरू[ढढ़ं]+\s+पुरुषत्रयम्/,
  /^अव्ययः\s+पुरुषः/,
  /^सृष्टि[–\-]त्रिसत्यमव्ययम्/,
  /^अक्षर\s+पुरुषः/,
  /^क्षर[–\-]पुरुषः/,
  /^वैकारिकरूढश्चित्यः\s+पुरस्कन्धः/,
  /^योगरू[ढढ़]+श्चित्यो\s+महिमस्कन्धः/,
  /^यौगिकरू[ढढ़]+श्चित्यो\s+(?:महिम|यज्ञ)स्कन्धः/,
  /^वषट्कारः/,
  /^वेदसहस्रम्/,
  /^वेदस्वरूपम्/,
  /^रसवेदाः/,
  /^वितानवेदाः/,
  /^छन्दोवेदाः/,
  /^सामभक्तयः/,
  /^वेदसाधारणम्/,
  /^प्रजापतिस्वरूपम्/,
  /^आदिप्रजापतिः/,
  /^विशेषणव्यपदेशानुरोधिनो\s+विशिष्टव्यपदेशाः/,
  /^यज्ञस्वरूपम्/,
  /^यज्ञभक्तयः/,
  /^प्रजास्वरूपम्/,
  /^प्रजाभक्तयः/,
  /^अन्नादनु?कल्पः/,
  /^यौगिकदर्शनम्/,
  /^\(मिश्रणम्\)$/,
  /^व्यूहश्चतुर्व[गर्]+ः/,
  /^प्रजापतिपञ्चकन्याः/,
  /^स्कन्धव्यूहः/,
  /^त्रैगुण्यसंचारः/,
  /^आत्मानात्मविवेकः/,
  /^\(१\)\s*परमेश्वरदर्शनम्/,
  /^जीवेश्वर\s*परमेश्वराणां\s+विवेकः/,
  /^साधर्म्यवैधर्म्ये\s+श्वेताश्वतरोपनिषद्/,
  /^श्वेताश्वतरतात्पर्यम्/,
  /^पञ्चक्लेशविमर्शः/,
  /^जीवस्वरूपादेशः/,
  /^ईश्वरस्वरूपादेशः/,
  /^परमेश्वरस्वरूपादेशः/,
  /^जीवेश्वर\s*परमेश्वराणां\s+शरीराणि/,
  /^जीवेश्वरयोः\s+शरीरे\s+त्रैलोक्यव्यवस्था/,
  /^जीवेश्वर\s*परमेश्वराणामात्मत्रयसाम्य\s*कल्पः/,
  /^अनाहतनादव्यवस्था/,
  /^जीवशरीरे\s+तन्त्रत्रयसमावेशः/,
  /^बहिर्धा\s+तन्त्रत्रयसमावेशः/,
  /^जीवेश्वरपरमेश्वराणामायुर्दायः/,
  /^जीवेश्वरपरमेश्वराणां\s+स्वातन्त्र्ये\s+जीवतन्त्रम्/,
  /^ईश्वरतन्त्रम्/,
  /^परमेश्वरतन्त्रम्/,
  /^अपरेषां\s+परस्मिन्\s+पारतन्त्र्यम्/,
  /^जीवेश्वरपरमेश्वराणां\s+कामनाविवेकः/,
  /^जीवेश्वरपरमेश्वराणां\s+नभ्यात्मविवेकः/,
  /^जीवेश्वरपरमेश्वराणां\s+शर[ीा]रे\s+दैशिकसंस्थाविवेकः/,
  /^जीवेश्वरपरमेश्वराणां\s+कालिं?कसंस्थाविवेकः/,
  /^जीवेश्वरपरमेश्वराणां\s+जगत्कर्तृत्वविवेकः/,
  /^परमेश्वरस्य\s+सार्वात्म्यम्/,
  /^भूमारस\s+आनन्दः\s+स\s+परमेश्वरः/,
  /^परमेश्वरस्योपासना/,
  /^ईश्वरसंप्रतिष्ठा/,
  /^\(आत्मरूपशरीरवित्तैश्चतुःसंस्थः\s+ईश्वरः\)$/,
  /^सत्यज्ञानरूपम्/,
  /^सत्यान्तर्यामिरूपम्/,
  /^प्राणानामृषिपितृदेवासुरगन्धर्वाणां\s+सृष्टिक्रमः/,
  /^ब्रह्माश्वत्थबल्शापञ्चस्कन्धाः/,
  /^ईश्वरशरीरं\s+वसुधानकोशः/,
  /^[१२३४५][–\-]?(?:चिदात्मा|सर्वदेवात्मा|महान्|भूतात्मा|सूत्रात्मा)/,
  /^ईश्वरस्योपासना/,
  /^उपासनास्वरूपनिर्वचनम्/,
  /^ओंकारस्येश्वरवचनस्य\s+निरुक्तिः/,
  /^उपास्यमीश्वररूपं\s+ब्रह्मगायत्री/,
  /^सूर्यगायत्री/,
  /^चन्द्रगायत्री/,
  /^जीवपरिचयः/,
  /^ज्ञानोत्पत्तिक्रमः/,
  /^जीव\s+चतुरात्मसंस्थायाम्/,
  /^[१२३४]—(?:प्रत्ययात्मवादः|कोशात्मवादः|कोशवदात्मवादः|चिदात्मवादे)/,
  /^प्रत्य[य]ा?तातिरिक्तात्मवादः/,
  /^चिदात्मवादे\s+(?:पुरुषचितिः|लोकचितिः|धातुचितिः|भूतात्मचितिः)/,
  /^प्रकारान्तरेण\s+पञ्चा[लत्म]+\s*संस्था/,
  /^सूत्रात्मा।?$/,
  /^इन्द्र\s+आत्मा/,
  /^आत्मपञ्चके\s+शारीरकशब्दः/,
  /^परात्मा-क्षेत्रज्ञात्मा/,
  /^पञ्चात्मसंस्था/,
  /^आत्मत्रये\s+जीवशब्दः/,
  /^अव्ययाक्षरक्षरैस्त्रिधातुरात्मा/,
  /^परात्मा-?अव्ययात्मा/,
  /^सृष्ट[–\-]प्रविष्टाभ्यां\s+द्विविधं\s+समृद्धम्/,
  /^२[–\-]भूमान्तर्यामी/,
  /^चतुष्पर्वा\s+चेतना/,
  /^संकलिताख्यानम्/,
  /^सन्?त्यान्तर्यामी/,
  /^मौलिकप्राणानामृषित्वम्/,
  /^सत्यात्मा।?$/,
  /^क्षेत्रज्ञात्मा।?$/,
  /^अक्षरात्मा।?$/,
  /^भूतात्मनीश्वरः\s+क्षेत्रज्ञः/,
  /^महति\s+चिदाभासः\s+क्षेत्रज्ञः/,
  /^इन्द्रश्चाक्षुषपुरुषः\s+क्षेत्रज्ञः/,
  /^सर्वदेवमयः\s+क्षेत्रज्ञः/,
  /^प्रकारान्तरेण\s+सर्वदेवमयः\s+क्षेत्रज्ञः/,
  /^क्षेत्रस्य\s+विज्ञानात्मनो\s+विधर्तृत्वम्/,
  /^क्षेत्रज्ञस्य\s+(?:सेतुत्वम्|भूतात्मकर्म्मप्रयोजकत्वम्|निर्लिप्तादिगुणकत्वम्|अवस्थात्रयी)/,
  /^(?:जाग्रदवस्थायां|स्वप्नावस्थायां|सुप्तावस्थायां)\s+क्षेत्रज्ञः/,
  /^षोडषीन्द्र\s+अक्षरात्मा/,
  /^महानात्मा\s+अक्षरात्मा/,
  /^आकृतिमहान्/,
  /^प्रकृतिमहान्/,
  /^प्रकृतिविकृतयो\s+वृत्तयः/,
  /^अहंकृतिमहान्/,
  /^भ्रूणाः।?$/,
  /^सृमराः।?$/,
  /^भूतात्मा।?$/,
  /^वैश्वानरः[–\-]तैजसः[–\-]प्राज्ञः/,
  /^वैश्वानरात्मा/,
  /^तैजस\s+आत्मा/,
  /^प्रज्ञात्मा/,
  /^प्राज्ञयोन्याशयौ/,
  /^प्राज्ञप्रतिष्ठा/,
  /^प्राज्ञस्यायतनम्/,
  /^इन्द्रियाणानां\s+देवात्मकता/,
  /^पदनीयम्/,
  /^इन्द्रियप्राणानामेकभूयस्त्वम्/,
  /^इन्द्रियप्राणेषु\s+प्राणमुख्यता/,
  /^प्राज्ञस्य\s+विज्ञानमयत्वम्/,
  /^प्राज्ञस्यान्यान्यत्वम्/,
  /^प्रत्ययवृद्धिक्रमः/,
  /^प्रज्ञस्य\s+नित्या\s+गतिः/,
  /^प्राज्ञस्य\s+सुप्तावस्थाः/,
  /^जाग्रदवस्था।?$/,
  /^स्वप्नावस्थायां\s+(?:प्रथमं\s+मतम्|द्वितीयमतम्)/,
  /^मतान्तरम्/,
  /^सुषुप्त्यवस्था/,
  /^मोहमूर्छावस्था/,
  /^आत्मशास्त्रसमन्वयः/,
  /^गत्याश्रयाणामात्मनां\s+प्रतिपत्तिः/,
  /^गतिरूपे/,
  /^गतिभेदाः/,
  /^\(नित्यगतिः\)$/,
  /^\(कालगतिः\)$/,
  /^\(द्वे\s+पञ्चत्वगती\)$/,
  /^मुक्तिः\s+संसृतिरिति/,
  /^मुक्तिभेदाः/,
  /^भूमोदर्कः/,
  /^कैवल्यमुक्तिः/,
  /^संसारगतिः/,
  /^गतिनिमित्तानि/,
  /^गतिहेतुकामः/,
  /^विप्रतिपत्तिशोधनम्/,
];

function parseBrahmacatuspadi(
  raw: string,
  recordId: string,
  curatedFolios: FolioExcerpt[],
  editionCitation: string
): ParsedCriticalEdition {
  const lines = raw.replace(/\r\n/g, '\n').replace(/\r/g, '\n').split('\n');
  const stripZeroWidth = (s: string) =>
    s.replace(/[\u00a0\u200b\u200c\u200d\ufeff]/g, ' ').replace(/\s+/g, ' ').trim();
  const isRule = (s: string) => {
    const compact = s.replace(/[\s\u00a0\u200b\u200c\u200d\ufeff]/g, '');
    return compact.length >= 6 && /^[—–\-_]+$/.test(compact);
  };
  const isOrnament = (s: string) => {
    const compact = s.replace(/[\s\u00a0\u200b\u200c\u200d\ufeff]/g, '');
    return !compact || /^[—–\-_=*:♦\.]+$/.test(compact);
  };

  interface BcUnit {
    subtopicSkt: string;
    devanagari: string;
    apparatus?: string;
    isProse?: boolean;
  }

  interface BcRawChapter {
    spec: BcChapterSpec;
    units: BcUnit[];
    seenNorms: Set<string>;
  }

  const bodyStartIdx = Math.max(
    0,
    lines.findIndex((l) => stripZeroWidth(l).includes('अथ ब्रह्मपरिभाषा')) + 1
  );
  const endMarkerIdx = lines.findIndex(
    (l, idx) => idx > bodyStartIdx && stripZeroWidth(l).includes('समाप्ताचेयं ब्रह्मचतुष्पदी')
  );
  const bodyEndIdx = endMarkerIdx > bodyStartIdx ? endMarkerIdx : lines.length;

  const rawChapters: BcRawChapter[] = [];
  let current: BcRawChapter = {
    spec: BC_CHAPTER_SPECS[0],
    units: [],
    seenNorms: new Set<string>(),
  };
  let currentSubtopic = BC_CHAPTER_SPECS[0].defaultSubtopic;
  let blockBuf: string[] = [];
  let inFootnote = false;
  let footnoteBuf: string[] = [];
  let inTable = false;
  let tableBuf: string[] = [];

  const attachApparatus = (text: string, prefix?: string) => {
    const cleaned = text.trim();
    if (!cleaned) return;
    const formatted = prefix ? `${prefix}\n${cleaned}` : cleaned;
    if (current.units.length > 0) {
      const last = current.units[current.units.length - 1];
      last.apparatus = last.apparatus ? `${last.apparatus}\n\n${formatted}` : formatted;
    }
  };

  const flushTable = () => {
    if (tableBuf.length === 0) return;
    // Collapse contiguous tab-indented cells into neat schematic lines
    const rows: string[] = [];
    let rowCells: string[] = [];
    for (const rawLine of tableBuf) {
      const s = stripZeroWidth(rawLine);
      if (!s || s === '*' || s === 'î') {
        if (rowCells.length > 0) {
          rows.push(rowCells.join('  |  '));
          rowCells = [];
        }
      } else {
        rowCells.push(s);
      }
    }
    if (rowCells.length > 0) rows.push(rowCells.join('  |  '));
    tableBuf = [];
    inTable = false;
    const joined = rows.filter(Boolean).join('\n');
    if (joined.length > 8) {
      attachApparatus(joined, 'Original Schematic Table (मूलकोष्ठकम् / चक्रम्):');
    }
  };

  const flushBlock = () => {
    if (blockBuf.length === 0) return;
    const linesClean = blockBuf.filter(Boolean);
    blockBuf = [];
    if (linesClean.length === 0) return;

    const isParibhasa = current.spec.id === 'brahmaparibhasa';
    const text = isParibhasa
      ? linesClean.join(' ').replace(/\s+/g, ' ').trim()
      : linesClean.join('\n').trim();

    if (!hasDevanagari(text)) return;
    if (/^(?:॥?\s*इति\s+|विराट्परिच्छेदे$|नोटः—)/.test(text) && text.length < 95) {
      if (text.startsWith('नोटः—')) attachApparatus(text);
      return;
    }

    // Deduplicate exact repeated verse block (e.g., OCR double-paste at lines 4536–4626 vs 4628–4715)
    const normKey = text.replace(/[\s।॥०-९0-9\*'’"“”\(\)\-\—–,\.]+/g, '').slice(0, 64);
    if (normKey.length >= 22 && current.seenNorms.has(normKey)) {
      return;
    }
    if (normKey.length >= 22) current.seenNorms.add(normKey);

    current.units.push({
      subtopicSkt: currentSubtopic,
      devanagari: text,
      isProse: isParibhasa,
    });
  };

  const flushFootnote = () => {
    const note = footnoteBuf.join('\n').trim();
    footnoteBuf = [];
    inFootnote = false;
    if (!note) return;
    attachApparatus(note, 'Authorial Footnote & Śruti Citations (मूलपादटिप्पणी):');
  };

  const switchChapter = (spec: BcChapterSpec) => {
    flushBlock();
    flushTable();
    if (footnoteBuf.length > 0) flushFootnote();
    if (current.units.length > 0) {
      rawChapters.push(current);
    }
    current = { spec, units: [], seenNorms: new Set<string>() };
    currentSubtopic = spec.defaultSubtopic;
  };

  const isSubheading = (s: string): boolean => {
    if (s.length > 78 || s.includes('॥')) return false;
    return BC_SUBHEADING_PATTERNS.some((rx) => rx.test(s));
  };

  for (let i = bodyStartIdx; i < bodyEndIdx; i++) {
    const rawLine = lines[i];
    const line = stripZeroWidth(rawLine);

    // Handle tab-indented schematic tables
    if (/^\t/.test(rawLine)) {
      if (inFootnote) {
        if (line) footnoteBuf.push(line);
      } else {
        if (!inTable) {
          flushBlock();
          inTable = true;
        }
        tableBuf.push(rawLine);
      }
      continue;
    } else if (inTable) {
      // Check if blank line inside table
      if (!line && lines.slice(i + 1, i + 4).some((l) => /^\t/.test(l))) {
        tableBuf.push('');
        continue;
      }
      flushTable();
    }

    if (!line) {
      if (!inFootnote) flushBlock();
      continue;
    }

    // Long horizontal rules delimit authorial footnotes (only toggle inside prose/verse body, not short ornament rules under chapter titles)
    if (isRule(line)) {
      const compactLen = line.replace(/\s+/g, '').length;
      if (compactLen >= 18) {
        if (!inFootnote) {
          flushBlock();
          inFootnote = true;
        } else {
          flushFootnote();
        }
      } else {
        flushBlock();
      }
      continue;
    }

    if (inFootnote) {
      footnoteBuf.push(line);
      continue;
    }

    if (isOrnament(line)) continue;
    // Skip isolated numeric gloss lines like "१   २   ३   ४" or pure marker lines "*", "+", "÷", "x", "(१४४)"
    if (/^[\s०-९0-9\+\*÷x\(\)\.\-—]+$/.test(line)) continue;
    // Skip short closing colophons and ellipsis lacuna lines (".... .....")
    if (/^(?:॥?\s*इति\s+.*(?:परिच्छेदः|प्रकरणम्|दर्शनम्|तन्त्रम्|संग्रहः|कोशः|परोरजाः|क्षेत्रज्ञः|षोडशी|कर्मात्मा|सूत्रात्मा|महानात्मा|लोकसहस्रम्|गूढोत्मा|समन्वयः))/.test(line)) {
      flushBlock();
      continue;
    }
    if (/^विराट्परिच्छेदे$/.test(line)) continue;

    // Check chapter trigger (skip first spec since we start at it)
    const matchedSpec = BC_CHAPTER_SPECS.find(
      (sp) => sp.id !== current.spec.id && sp.startPattern.test(line)
    );
    if (matchedSpec) {
      // Guard: 'भूतात्मा।' only triggers Chapter 11 after we are already in Pariccheda 5
      if (matchedSpec.id !== 'p5-bhutatma-samanvaya' || current.spec.id.startsWith('p5-')) {
        switchChapter(matchedSpec);
        continue;
      }
    }

    // Check subsection heading
    if (isSubheading(line)) {
      flushBlock();
      let cleanSub = line
        .replace(/^\([१-९0-9]+\)\s*/, '')
        .replace(/^[१-९0-9]+[—–\-]\s*/, '')
        .replace(/^\(|\)$/g, '')
        .replace(/[।॥,\s]+$/g, '')
        .trim();
      if (cleanSub === 'प्रकारान्तरेण पञ्चाल संस्था') cleanSub = 'प्रकारान्तरेण पञ्चात्मसंस्था';
      if (cleanSub === 'प्राज्ञस्य सुप्तावस्थाः') cleanSub = 'प्राज्ञस्य सप्तावस्थाः';
      if (cleanSub === 'प्रजापतिपञ्चकन्याः') cleanSub = 'प्रजापतिपञ्चस्कन्धाः';
      if (cleanSub) currentSubtopic = cleanSub;
      continue;
    }

    // In Brahmaparibhāṣā, each numbered sūtra "(१)", "(२)"... starts a new unit
    if (current.spec.id === 'brahmaparibhasa' && /^\([१-९०]+\)/.test(line)) {
      flushBlock();
    }

    // Citation-only parentheticals like "(छा. २/२१)" or "(उपनिषद्)" attach to the preceding verse line
    if (/^\([\u0900-\u097F०-९0-9\s\.\/।]+\)$/.test(line)) {
      if (blockBuf.length > 0) {
        blockBuf[blockBuf.length - 1] += ` ${line}`;
      } else if (current.units.length > 0) {
        current.units[current.units.length - 1].devanagari += `\n${line}`;
      }
      continue;
    }

    blockBuf.push(line);

    // Flush right after a completed stanza ending with ॥
    if (current.spec.id !== 'brahmaparibhasa' && /॥\s*(?:\([\u0900-\u097F०-९0-9\s\.\/।]+\))?$/.test(line)) {
      flushBlock();
    }
  }

  flushBlock();
  flushTable();
  if (footnoteBuf.length > 0) flushFootnote();
  if (current.units.length > 0) {
    rawChapters.push(current);
  }

  const findCuratedMatch = (deva: string): FolioExcerpt | undefined => {
    const cleanTarget = deva.replace(/[\s।॥०-९0-9'’"“”,.!?;()—–\-\*]+/g, '');
    if (cleanTarget.length < 18) return undefined;
    for (const f of curatedFolios) {
      const fClean = f.devanagari.replace(/[\s।॥०-९0-9'’"“”,.!?;()—–\-\*]+/g, '');
      const probe = fClean.slice(0, 22);
      if (probe.length >= 14 && cleanTarget.includes(probe)) {
        return f;
      }
    }
    return undefined;
  };

  const chapters: CriticalChapter[] = [];

  rawChapters.forEach((rc, chIdx) => {
    const passages: CriticalPassage[] = [];
    let i = 0;
    let secNum = 0;

    while (i < rc.units.length) {
      const first = rc.units[i];
      const group: BcUnit[] = [first];
      const firstIsCurated = Boolean(findCuratedMatch(first.devanagari));

      if (first.isProse) {
        // Keep each Brahmaparibhāṣā sūtra as its own crisp card
        i += 1;
      } else if (firstIsCurated) {
        // Keep curated stanzas cleanly grouped (include immediate next stanza only if part of the same curated folio excerpt)
        const curatedFolio = findCuratedMatch(first.devanagari)!;
        const fClean = curatedFolio.devanagari.replace(/[\s।॥०-९0-9'’"“”,.!?;()—–\-\*]+/g, '');
        i += 1;
        while (i < rc.units.length && group.length < 4 && rc.units[i].subtopicSkt === first.subtopicSkt) {
          const nextProbe = rc.units[i].devanagari
            .replace(/[\s।॥०-९0-9'’"“”,.!?;()—–\-\*]+/g, '')
            .slice(0, 20);
          if (nextProbe.length >= 12 && fClean.includes(nextProbe)) {
            group.push(rc.units[i]);
            i += 1;
          } else {
            break;
          }
        }
      } else {
        // Group 2–3 consecutive stanzas sharing the same subtopic for smooth reading cadence
        i += 1;
        while (
          i < rc.units.length &&
          group.length < 3 &&
          rc.units[i].subtopicSkt === first.subtopicSkt &&
          !findCuratedMatch(rc.units[i].devanagari) &&
          group.reduce((acc, g) => acc + g.devanagari.length, 0) < 360
        ) {
          group.push(rc.units[i]);
          i += 1;
        }
      }

      secNum += 1;
      const devanagari = group.map((g) => g.devanagari).join('\n\n');
      const iast = devanagariToIast(devanagari);
      const curated = findCuratedMatch(devanagari);
      const subIast = titleCaseIast(devanagariToIast(first.subtopicSkt));
      const apparatus = group
        .map((g) => g.apparatus)
        .filter((a): a is string => Boolean(a))
        .join('\n\n');

      passages.push({
        id: `${recordId}-ch${chIdx}-p${secNum}`,
        folioRef: curated?.folioRef || `${subIast} · §${secNum}`,
        verseNumber: secNum,
        sectionTitle: curated?.sectionTitle || `${subIast} (${first.subtopicSkt})`,
        chapterIndex: chIdx,
        chapterTitle: `${rc.spec.titleIast} — ${rc.spec.titleEnglish}`,
        devanagari,
        iast,
        translation: curated?.translation || '',
        technicalNote: curated?.technicalNote || '',
        manuscriptVariants: apparatus || undefined,
      });
    }

    if (passages.length > 0) {
      chapters.push({
        index: chapters.length,
        titleSanskrit: rc.spec.titleSanskrit,
        titleIast: rc.spec.titleIast,
        titleEnglish: rc.spec.titleEnglish,
        verseRange: `${passages.length} ${passages.length === 1 ? 'section' : 'sections'}`,
        passages,
      });
    }
  });

  // Append MM. Giridhara Śarmā Caturvedī's 1952 Jaipur Bhūmikā (Preface) as reference chapter
  const bhumikaStart = lines.findIndex((l) => stripZeroWidth(l).includes('॥भूमिका॥'));
  const tocStart = lines.findIndex((l) => stripZeroWidth(l).includes('ब्रह्मचतुष्पदीग्रन्थस्य विषयतालिका'));
  if (bhumikaStart >= 0 && tocStart > bhumikaStart) {
    const bhumikaDeva = lines
      .slice(bhumikaStart + 1, tocStart)
      .map(stripZeroWidth)
      .filter((l) => l.length > 0 && l !== '*श्रीः*')
      .join('\n\n');
    if (bhumikaDeva.length > 80) {
      chapters.push({
        index: chapters.length,
        titleSanskrit: 'भूमिका (म.म. गिरिधर शर्मा चतुर्वेदी, जयपुर, १९५२)',
        titleIast: 'Bhūmikā — Editorial Preface by MM. Giridhara Śarmā Caturvedī (1952)',
        titleEnglish: 'Historical & Philosophical Preface on Vedic Brahmavijñāna (Jaipur, 23 Feb 1952)',
        verseRange: '1 preface',
        passages: [
          {
            id: `${recordId}-bhumika-1952`,
            folioRef: 'Bhūmikā (Jaipur, 23 Feb 1952)',
            verseNumber: 1,
            sectionTitle: 'Editorial Preface by Mahāmahopādhyāya Giridhara Śarmā Caturvedī',
            chapterIndex: chapters.length,
            chapterTitle: 'Bhūmikā — Editorial Preface (Jaipur, 1952)',
            devanagari: bhumikaDeva,
            iast: devanagariToIast(bhumikaDeva),
            translation:
              'In this 1952 Jaipur preface to the second edition of Paṇḍita Madhusūdana Ojhā’s Brahmacatuṣpadī (edited by his son Paṇḍita Pradyumna Śarmā, Vikrama Saṁvat 2009), Mahāmahopādhyāya Giridhara Śarmā Caturvedī situates the treatise within Ojhā’s grand Brahmavijñāna / Vijñānamadhusūdana corpus derived from the Nāsadīya Sūkta. He explains the fourfold progression of Brahman from unmanifest, attribute-free Rasa-tattva to the manifest cosmos—(1) Gūḍhātmā (emergence of latent forces), (2) Śipiviṣṭa (subtle unmanifest cosmic matrix), (3) Adhiyajña (dynamic interaction of forces and elements), and (4) Virāṭ (gross observable universe)—each subdivided into four to constitute the sixteenfold (Ṣoḍaśakala) Puruṣa. He also notes the manuscript history: Ojhā’s surviving notebooks jump directly from Pariccheda 1 to Pariccheda 4 (Paricchedas 2 and 3 likely intended for deeper expositions of Śipiviṣṭa and Adhiyajña), yet without any break in conceptual continuity, and commends the treatise’s original scientific analysis of Veda, Prajāpati, Yajña, Jīva, Īśvara, Parameśvara, and Gatividyā.',
            technicalNote:
              'Primary 20th-century Hindi scholarly foreword by MM. Giridhara Śarmā Caturvedī (Jaipur, 23 February 1952), documenting the transmission, editorial history, and scientific methodology of the Jaipur Vedic-Science school founded by Paṇḍita Madhusūdana Ojhā.',
          },
        ],
      });
    }
  }

  return {
    recordId,
    editionKind: 'sanskrit-samhita',
    totalPassages: chapters.reduce((acc, ch) => acc + ch.passages.length, 0),
    totalChapters: chapters.length,
    hasFullEnglishTranslation: false,
    chapters,
  };
}

// ─── CARAKA SAṀHITĀ PARSER (COMPLETE 8-STHĀNA, 120-CHAPTER BILINGUAL CRITICAL EDITION) ──

type CarakaSthanaKey =
  | 'sutrasthana'
  | 'nidanasthana'
  | 'vimanasthana'
  | 'sarirasthana'
  | 'indriyasthana'
  | 'cikitsasthana'
  | 'kalpasthana'
  | 'siddhisthana';

interface CarakaChapterMeta {
  num: number;
  sthana: CarakaSthanaKey;
  titleSanskrit: string;
  titleIast: string;
  titleEnglish: string;
}

const CARAKA_STHANA_LABELS: Record<CarakaSthanaKey, { iast: string; prefix: string }> = {
  sutrasthana: { iast: 'Sūtrasthāna', prefix: 'su' },
  nidanasthana: { iast: 'Nidānasthāna', prefix: 'ni' },
  vimanasthana: { iast: 'Vimānasthāna', prefix: 'vi' },
  sarirasthana: { iast: 'Śārīrasthāna', prefix: 'sa' },
  indriyasthana: { iast: 'Indriyasthāna', prefix: 'in' },
  cikitsasthana: { iast: 'Cikitsāsthāna', prefix: 'ci' },
  kalpasthana: { iast: 'Kalpasthāna', prefix: 'ka' },
  siddhisthana: { iast: 'Siddhisthāna', prefix: 'si' },
};

const CARAKA_SUTRASTHANA_CHAPTERS: Record<number, CarakaChapterMeta> = {
  1: {
    num: 1,
    sthana: 'sutrasthana',
    titleSanskrit: 'दीर्घञ्जीवितीयाध्यायः',
    titleIast: 'Sūtrasthāna · Adhyāya 1: Dīrghañjīvitīyādhyāya',
    titleEnglish: 'The Quest for Longevity (dīrgha-jīvita)',
  },
  2: {
    num: 2,
    sthana: 'sutrasthana',
    titleSanskrit: 'अपामार्गतण्डुलीयाध्यायः',
    titleIast: 'Sūtrasthāna · Adhyāya 2: Apāmārgataṇḍulīyādhyāya',
    titleEnglish: 'The Seeds of Rough Chaff (apāmārga-taṇḍulīya)',
  },
  3: {
    num: 3,
    sthana: 'sutrasthana',
    titleSanskrit: 'आरग्वधीयाध्यायः',
    titleIast: 'Sūtrasthāna · Adhyāya 3: Āragvadhīyādhyāya',
    titleEnglish: 'The Purging Cassia (āragvadha)',
  },
  4: {
    num: 4,
    sthana: 'sutrasthana',
    titleSanskrit: 'षड्विरेचनशताश्रितीयाध्यायः',
    titleIast: 'Sūtrasthāna · Adhyāya 4: Ṣaḍvirecanaśatāśritīyādhyāya',
    titleEnglish: 'Six Hundred Purgative Preparations (virecana-āśraya)',
  },
  5: {
    num: 5,
    sthana: 'sutrasthana',
    titleSanskrit: 'मात्राशितीयाध्यायः',
    titleIast: 'Sūtrasthāna · Adhyāya 5: Mātrāśitīyādhyāya',
    titleEnglish: 'Measure in Eating (mātrāśita)',
  },
  6: {
    num: 6,
    sthana: 'sutrasthana',
    titleSanskrit: 'तस्याशितीयाध्यायः',
    titleIast: 'Sūtrasthāna · Adhyāya 6: Tasyāśitīyādhyāya',
    titleEnglish: 'The Seasonal Dietary and Regimen of Man (tasyāśita)',
  },
  7: {
    num: 7,
    sthana: 'sutrasthana',
    titleSanskrit: 'न वेगान्धारणीयाध्यायः',
    titleIast: 'Sūtrasthāna · Adhyāya 7: Na Vegāndhāraṇīyādhyāya',
    titleEnglish: 'Natural Urges Should Not Be Suppressed (na-vegāndhāraṇīya)',
  },
  8: {
    num: 8,
    sthana: 'sutrasthana',
    titleSanskrit: 'इन्द्रियोपक्रमणीयाध्यायः',
    titleIast: 'Sūtrasthāna · Adhyāya 8: Indriyopakramaṇīyādhyāya',
    titleEnglish: 'The Discipline of the Senses (indriya-upakrama)',
  },
  9: {
    num: 9,
    sthana: 'sutrasthana',
    titleSanskrit: 'खुड्डाकचतुष्पादाध्यायः',
    titleIast: 'Sūtrasthāna · Adhyāya 9: Khuḍḍākacatuṣpādādhyāya',
    titleEnglish: 'The Minor Four Basic Factors of Therapeusis (khuḍḍāka-catuṣpāda)',
  },
  10: {
    num: 10,
    sthana: 'sutrasthana',
    titleSanskrit: 'महाचतुष्पादाध्यायः',
    titleIast: 'Sūtrasthāna · Adhyāya 10: Mahācatuṣpādādhyāya',
    titleEnglish: 'The Major Fourfold Basic Factors in Therapeusis (mahā-catuṣpāda)',
  },
  11: {
    num: 11,
    sthana: 'sutrasthana',
    titleSanskrit: 'तिस्रैषणीयाध्यायः',
    titleIast: 'Sūtrasthāna · Adhyāya 11: Tisraiṣaṇīyādhyāya',
    titleEnglish: 'The Three Pursuits of Man (tisraiṣaṇīya)',
  },
  12: {
    num: 12,
    sthana: 'sutrasthana',
    titleSanskrit: 'वातकलाकलीयाध्यायः',
    titleIast: 'Sūtrasthāna · Adhyāya 12: Vātakalākalīyādhyāya',
    titleEnglish: 'The Salutary and Unsalutary Influences of Vāta (vāta-kalākalīya)',
  },
  13: {
    num: 13,
    sthana: 'sutrasthana',
    titleSanskrit: 'स्नेहाध्यायः',
    titleIast: 'Sūtrasthāna · Adhyāya 13: Snehādhyāya',
    titleEnglish: 'Oleation Therapy (sneha)',
  },
  14: {
    num: 14,
    sthana: 'sutrasthana',
    titleSanskrit: 'स्वेदाध्यायः',
    titleIast: 'Sūtrasthāna · Adhyāya 14: Svedādhyāya',
    titleEnglish: 'Sudation Therapy (sveda)',
  },
  15: {
    num: 15,
    sthana: 'sutrasthana',
    titleSanskrit: 'उपकल्पनीयाध्यायः',
    titleIast: 'Sūtrasthāna · Adhyāya 15: Upakalpanīyādhyāya',
    titleEnglish: 'The Armamentarium of the Physician (upakalpa)',
  },
  16: {
    num: 16,
    sthana: 'sutrasthana',
    titleSanskrit: 'चिकित्साप्राभृतीयाध्यायः',
    titleIast: 'Sūtrasthāna · Adhyāya 16: Cikitsāprābhṛtīyādhyāya',
    titleEnglish: 'The Fully Equipped Physician (cikitsā-prābhṛta)',
  },
  17: {
    num: 17,
    sthana: 'sutrasthana',
    titleSanskrit: 'कियन्तःशिरसीयाध्यायः',
    titleIast: 'Sūtrasthāna · Adhyāya 17: Kiyantaḥśirasīyādhyāya',
    titleEnglish: 'Diseases of the Head and of the Heart (kiyantaḥśirasīya)',
  },
  18: {
    num: 18,
    sthana: 'sutrasthana',
    titleSanskrit: 'त्रिशोथीयाध्यायः',
    titleIast: 'Sūtrasthāna · Adhyāya 18: Triśothīyādhyāya',
    titleEnglish: 'The Three Kinds of Edema (triśothīya)',
  },
  19: {
    num: 19,
    sthana: 'sutrasthana',
    titleSanskrit: 'अष्टोदरीयाध्यायः',
    titleIast: 'Sūtrasthāna · Adhyāya 19: Aṣṭodarīyādhyāya',
    titleEnglish: 'The Eight Abdominal Affections (aṣṭodarīya)',
  },
  20: {
    num: 20,
    sthana: 'sutrasthana',
    titleSanskrit: 'महारोगाध्यायः',
    titleIast: 'Sūtrasthāna · Adhyāya 20: Mahārogādhyāya',
    titleEnglish: 'The Major List of Diseases (mahāroga)',
  },
  21: {
    num: 21,
    sthana: 'sutrasthana',
    titleSanskrit: 'अष्टौनिन्दितीयाध्यायः',
    titleIast: 'Sūtrasthāna · Adhyāya 21: Aṣṭauninditīyādhyāya',
    titleEnglish: 'The Eight Censured Persons (aṣṭau-nindita)',
  },
  22: {
    num: 22,
    sthana: 'sutrasthana',
    titleSanskrit: 'लङ्घनबृंहणीयाध्यायः',
    titleIast: 'Sūtrasthāna · Adhyāya 22: Laṅghanabṛṁhaṇīyādhyāya',
    titleEnglish: 'Lightening and Roborant Therapies (laṅghana-bṛṁhaṇa)',
  },
  23: {
    num: 23,
    sthana: 'sutrasthana',
    titleSanskrit: 'संतर्पणीयाध्यायः',
    titleIast: 'Sūtrasthāna · Adhyāya 23: Saṁtarpaṇīyādhyāya',
    titleEnglish: 'Impletion Therapy (saṁtarpaṇa)',
  },
  24: {
    num: 24,
    sthana: 'sutrasthana',
    titleSanskrit: 'विधिशोणितीयाध्यायः',
    titleIast: 'Sūtrasthāna · Adhyāya 24: Vidhiśoṇitīyādhyāya',
    titleEnglish: 'The Blood Derived Through Systematic Regimen (vidhi-śoṇita)',
  },
  25: {
    num: 25,
    sthana: 'sutrasthana',
    titleSanskrit: 'यज्जःपुरुषीयाध्यायः',
    titleIast: 'Sūtrasthāna · Adhyāya 25: Yajjaḥpuruṣīyādhyāya',
    titleEnglish: 'The Origin of Man and Disease (yajjaḥ-puruṣīya)',
  },
  26: {
    num: 26,
    sthana: 'sutrasthana',
    titleSanskrit: 'आत्रेयभद्रकाप्यीयाध्यायः',
    titleIast: 'Sūtrasthāna · Adhyāya 26: Ātreyabhadrakāpyīyādhyāya',
    titleEnglish: 'Discussion Among Sages Regarding Tastes (rasa)',
  },
  27: {
    num: 27,
    sthana: 'sutrasthana',
    titleSanskrit: 'अन्नपानविध्यध्यायः',
    titleIast: 'Sūtrasthāna · Adhyāya 27: Annapānavidhyadhyāya',
    titleEnglish: 'Diet and Dietetics Across Twelve Food Groups (annapāna-vidhi)',
  },
  28: {
    num: 28,
    sthana: 'sutrasthana',
    titleSanskrit: 'विविधाशितपीतीयाध्यायः',
    titleIast: 'Sūtrasthāna · Adhyāya 28: Vividhāśitapītīyādhyāya',
    titleEnglish: 'The Various Kinds of Food and Drink (vividhāśita-pīta)',
  },
  29: {
    num: 29,
    sthana: 'sutrasthana',
    titleSanskrit: 'दशप्राणायतनीयाध्यायः',
    titleIast: 'Sūtrasthāna · Adhyāya 29: Daśaprāṇāyatanīyādhyāya',
    titleEnglish: 'The Ten Resorts of Life (daśa-prāṇāyatana)',
  },
  30: {
    num: 30,
    sthana: 'sutrasthana',
    titleSanskrit: 'अर्थेदशमहामूलीयाध्यायः',
    titleIast: 'Sūtrasthāna · Adhyāya 30: Arthedaśamahāmūlīyādhyāya',
    titleEnglish: 'The Ten Great-Rooted Arteries & Definition of Āyurveda',
  },
};

const CARAKA_CIKITSASTHANA_CHAPTERS: Record<number, CarakaChapterMeta> = {
  1: {
    num: 1,
    sthana: 'cikitsasthana',
    titleSanskrit: 'रसायनाध्यायः',
    titleIast: 'Cikitsāsthāna · Adhyāya 1: Rasāyanādhyāya',
    titleEnglish: 'Rejuvenation Therapy (Pādas 1–4)',
  },
  2: {
    num: 2,
    sthana: 'cikitsasthana',
    titleSanskrit: 'वाजीकरणाध्यायः',
    titleIast: 'Cikitsāsthāna · Adhyāya 2: Vājīkaraṇādhyāya',
    titleEnglish: 'Virilification Therapy (Pādas 1–4)',
  },
  3: {
    num: 3,
    sthana: 'cikitsasthana',
    titleSanskrit: 'ज्वरचिकित्सितम्',
    titleIast: 'Cikitsāsthāna · Adhyāya 3: Jvaracikitsita',
    titleEnglish: 'Therapeutics of Fever',
  },
  4: {
    num: 4,
    sthana: 'cikitsasthana',
    titleSanskrit: 'रक्तपित्तचिकित्सितम्',
    titleIast: 'Cikitsāsthāna · Adhyāya 4: Raktapittacikitsita',
    titleEnglish: 'Therapeutics of Hemorrhagic Disorders',
  },
  5: {
    num: 5,
    sthana: 'cikitsasthana',
    titleSanskrit: 'गुल्मचिकित्सितम्',
    titleIast: 'Cikitsāsthāna · Adhyāya 5: Gulmacikitsita',
    titleEnglish: 'Therapeutics of Abdominal Masses',
  },
  6: {
    num: 6,
    sthana: 'cikitsasthana',
    titleSanskrit: 'प्रमेहचिकित्सितम्',
    titleIast: 'Cikitsāsthāna · Adhyāya 6: Pramehacikitsita',
    titleEnglish: 'Therapeutics of Urinary & Metabolic Disorders',
  },
  7: {
    num: 7,
    sthana: 'cikitsasthana',
    titleSanskrit: 'कुष्ठचिकित्सितम्',
    titleIast: 'Cikitsāsthāna · Adhyāya 7: Kuṣṭhacikitsita',
    titleEnglish: 'Therapeutics of Dermatological Disorders',
  },
  8: {
    num: 8,
    sthana: 'cikitsasthana',
    titleSanskrit: 'राजयक्ष्मचिकित्सितम्',
    titleIast: 'Cikitsāsthāna · Adhyāya 8: Rājayakṣmacikitsita',
    titleEnglish: 'Therapeutics of Consumption & Wasting',
  },
  9: {
    num: 9,
    sthana: 'cikitsasthana',
    titleSanskrit: 'उन्मादचिकित्सितम्',
    titleIast: 'Cikitsāsthāna · Adhyāya 9: Unmādacikitsita',
    titleEnglish: 'Therapeutics of Insanity & Psychiatric Disorders',
  },
  10: {
    num: 10,
    sthana: 'cikitsasthana',
    titleSanskrit: 'अपस्मारचिकित्सितम्',
    titleIast: 'Cikitsāsthāna · Adhyāya 10: Apasmāracikitsita',
    titleEnglish: 'Therapeutics of Epilepsy',
  },
  11: {
    num: 11,
    sthana: 'cikitsasthana',
    titleSanskrit: 'क्षतक्षीणचिकित्सितम्',
    titleIast: 'Cikitsāsthāna · Adhyāya 11: Kṣatakṣīṇacikitsita',
    titleEnglish: 'Therapeutics of Chest Injury & Emaciation',
  },
  12: {
    num: 12,
    sthana: 'cikitsasthana',
    titleSanskrit: 'श्वयथुचिकित्सितम्',
    titleIast: 'Cikitsāsthāna · Adhyāya 12: Śvayathucikitsita',
    titleEnglish: 'Therapeutics of Edema & Systemic Swelling',
  },
  13: {
    num: 13,
    sthana: 'cikitsasthana',
    titleSanskrit: 'उदरचिकित्सितम्',
    titleIast: 'Cikitsāsthāna · Adhyāya 13: Udaracikitsita',
    titleEnglish: 'Therapeutics of Abdominal Enlargement & Ascites',
  },
  14: {
    num: 14,
    sthana: 'cikitsasthana',
    titleSanskrit: 'अर्शश्चिकित्सितम्',
    titleIast: 'Cikitsāsthāna · Adhyāya 14: Arśaścikitsita',
    titleEnglish: 'Therapeutics of Hemorrhoids',
  },
  15: {
    num: 15,
    sthana: 'cikitsasthana',
    titleSanskrit: 'ग्रहणीदोषचिकित्सितम्',
    titleIast: 'Cikitsāsthāna · Adhyāya 15: Grahaṇīdoṣacikitsita',
    titleEnglish: 'Therapeutics of Assimilation & Digestive Disorders',
  },
  16: {
    num: 16,
    sthana: 'cikitsasthana',
    titleSanskrit: 'पाण्डुरोगचिकित्सितम्',
    titleIast: 'Cikitsāsthāna · Adhyāya 16: Pāṇḍurogacikitsita',
    titleEnglish: 'Therapeutics of Anemia & Jaundice',
  },
  17: {
    num: 17,
    sthana: 'cikitsasthana',
    titleSanskrit: 'हिक्काश्वासचिकित्सितम्',
    titleIast: 'Cikitsāsthāna · Adhyāya 17: Hikkāśvāsacikitsita',
    titleEnglish: 'Therapeutics of Hiccup & Dyspnea',
  },
  18: {
    num: 18,
    sthana: 'cikitsasthana',
    titleSanskrit: 'कासचिकित्सितम्',
    titleIast: 'Cikitsāsthāna · Adhyāya 18: Kāsacikitsita',
    titleEnglish: 'Therapeutics of Cough',
  },
  19: {
    num: 19,
    sthana: 'cikitsasthana',
    titleSanskrit: 'अतीसारचिकित्सितम्',
    titleIast: 'Cikitsāsthāna · Adhyāya 19: Atīsāracikitsita',
    titleEnglish: 'Therapeutics of Diarrhea',
  },
  20: {
    num: 20,
    sthana: 'cikitsasthana',
    titleSanskrit: 'छर्दिचिकित्सितम्',
    titleIast: 'Cikitsāsthāna · Adhyāya 20: Chardicikitsita',
    titleEnglish: 'Therapeutics of Vomiting',
  },
  21: {
    num: 21,
    sthana: 'cikitsasthana',
    titleSanskrit: 'विसर्पचिकित्सितम्',
    titleIast: 'Cikitsāsthāna · Adhyāya 21: Visarpacikitsita',
    titleEnglish: 'Therapeutics of Erysipelas & Spreading Inflammations',
  },
  22: {
    num: 22,
    sthana: 'cikitsasthana',
    titleSanskrit: 'तृष्णाचिकित्सितम्',
    titleIast: 'Cikitsāsthāna · Adhyāya 22: Tṛṣṇācikitsita',
    titleEnglish: 'Therapeutics of Morbid Thirst',
  },
  23: {
    num: 23,
    sthana: 'cikitsasthana',
    titleSanskrit: 'विषचिकित्सितम्',
    titleIast: 'Cikitsāsthāna · Adhyāya 23: Viṣacikitsita',
    titleEnglish: 'Therapeutics of Poisons & Clinical Toxicology',
  },
  24: {
    num: 24,
    sthana: 'cikitsasthana',
    titleSanskrit: 'मदात्ययचिकित्सितम्',
    titleIast: 'Cikitsāsthāna · Adhyāya 24: Madātyayacikitsita',
    titleEnglish: 'Therapeutics of Alcoholism & Intoxication',
  },
  25: {
    num: 25,
    sthana: 'cikitsasthana',
    titleSanskrit: 'द्विव्रणीयचिकित्सितम्',
    titleIast: 'Cikitsāsthāna · Adhyāya 25: Dvivraṇīyacikitsita',
    titleEnglish: 'Therapeutics of Endogenous & Traumatic Wounds',
  },
  26: {
    num: 26,
    sthana: 'cikitsasthana',
    titleSanskrit: 'त्रिमर्मीयचिकित्सितम्',
    titleIast: 'Cikitsāsthāna · Adhyāya 26: Trimarmīyacikitsita',
    titleEnglish: 'Therapeutics of the Three Vital Organs',
  },
  27: {
    num: 27,
    sthana: 'cikitsasthana',
    titleSanskrit: 'ऊरुस्तम्भचिकित्सितम्',
    titleIast: 'Cikitsāsthāna · Adhyāya 27: Ūrustambhacikitsita',
    titleEnglish: 'Therapeutics of Stiffness of the Thighs',
  },
  28: {
    num: 28,
    sthana: 'cikitsasthana',
    titleSanskrit: 'वातव्याधिचिकित्सितम्',
    titleIast: 'Cikitsāsthāna · Adhyāya 28: Vātavyādhicikitsita',
    titleEnglish: 'Therapeutics of Neurological & Vāta Disorders',
  },
  29: {
    num: 29,
    sthana: 'cikitsasthana',
    titleSanskrit: 'वातशोणितचिकित्सितम्',
    titleIast: 'Cikitsāsthāna · Adhyāya 29: Vātaśoṇitacikitsita',
    titleEnglish: 'Therapeutics of Gout & Rheumatic Disorders',
  },
  30: {
    num: 30,
    sthana: 'cikitsasthana',
    titleSanskrit: 'योनिव्यापच्चिकित्सितम्',
    titleIast: 'Cikitsāsthāna · Adhyāya 30: Yonivyāpaccikitsita',
    titleEnglish: 'Therapeutics of Gynecological, Seminal & Lactation Disorders',
  },
};

const CARAKA_NIDANASTHANA_CHAPTERS: Record<number, CarakaChapterMeta> = {
  1: { num: 1, sthana: 'nidanasthana', titleSanskrit: 'ज्वरनिदानम्', titleIast: 'Nidānasthāna · Adhyāya 1: Jvaranidāna', titleEnglish: 'Pathology & Diagnosis of Fever' },
  2: { num: 2, sthana: 'nidanasthana', titleSanskrit: 'रक्तपित्तनिदानम्', titleIast: 'Nidānasthāna · Adhyāya 2: Raktapittanidāna', titleEnglish: 'Pathology of Hemorrhagic Disorders' },
  3: { num: 3, sthana: 'nidanasthana', titleSanskrit: 'गुल्मनिदानम्', titleIast: 'Nidānasthāna · Adhyāya 3: Gulmanidāna', titleEnglish: 'Pathology of Abdominal Masses (Gulma)' },
  4: { num: 4, sthana: 'nidanasthana', titleSanskrit: 'प्रमेहनिदानम्', titleIast: 'Nidānasthāna · Adhyāya 4: Pramehanidāna', titleEnglish: 'Pathology of Urinary & Diabetic Disorders' },
  5: { num: 5, sthana: 'nidanasthana', titleSanskrit: 'कुष्ठनिदानम्', titleIast: 'Nidānasthāna · Adhyāya 5: Kuṣṭhanidāna', titleEnglish: 'Pathology of Seven Major Dermatoses' },
  6: { num: 6, sthana: 'nidanasthana', titleSanskrit: 'शोषनिदानम्', titleIast: 'Nidānasthāna · Adhyāya 6: Śoṣanidāna', titleEnglish: 'Pathology of Consumption & Wasting' },
  7: { num: 7, sthana: 'nidanasthana', titleSanskrit: 'उन्मादनिदानम्', titleIast: 'Nidānasthāna · Adhyāya 7: Unmādanidāna', titleEnglish: 'Pathology of Psychiatric Disorders' },
  8: { num: 8, sthana: 'nidanasthana', titleSanskrit: 'अपस्मारनिदानम्', titleIast: 'Nidānasthāna · Adhyāya 8: Apasmāranidāna', titleEnglish: 'Pathology of Epilepsy & Disease Interconversion' },
};

const CARAKA_VIMANASTHANA_CHAPTERS: Record<number, CarakaChapterMeta> = {
  1: { num: 1, sthana: 'vimanasthana', titleSanskrit: 'रसविमानम्', titleIast: 'Vimānasthāna · Adhyāya 1: Rasavimāna', titleEnglish: 'Quantitative Pharmacology of Tastes & Diet' },
  2: { num: 2, sthana: 'vimanasthana', titleSanskrit: 'त्रिविधकुक्षीयविमानम्', titleIast: 'Vimānasthāna · Adhyāya 2: Trividhakukṣīyavimāna', titleEnglish: 'Threefold Stomach Capacity & Āma Disorders' },
  3: { num: 3, sthana: 'vimanasthana', titleSanskrit: 'जनपदोद्ध्वंसनीयविमानम्', titleIast: 'Vimānasthāna · Adhyāya 3: Janapadoddhvaṁsanīyavimāna', titleEnglish: 'Epidemiology & Mass Epidemics' },
  4: { num: 4, sthana: 'vimanasthana', titleSanskrit: 'त्रिविधरोगविशेषविज्ञानीयविमानम्', titleIast: 'Vimānasthāna · Adhyāya 4: Trividharogaviśeṣavijñānīyavimāna', titleEnglish: 'Threefold Clinical Epistemology & Diagnostics' },
  5: { num: 5, sthana: 'vimanasthana', titleSanskrit: 'स्रोतोविमानम्', titleIast: 'Vimānasthāna · Adhyāya 5: Srotovimāna', titleEnglish: 'Thirteen Bodily Channels (Srotas)' },
  6: { num: 6, sthana: 'vimanasthana', titleSanskrit: 'रोगानीकविमानम्', titleIast: 'Vimānasthāna · Adhyāya 6: Rogānīkavimāna', titleEnglish: 'Taxonomy of Disease Cohorts & Metabolic Fire' },
  7: { num: 7, sthana: 'vimanasthana', titleSanskrit: 'व्याधितरूपीयविमानम्', titleIast: 'Vimānasthāna · Adhyāya 7: Vyādhitarūpīyavimāna', titleEnglish: 'Grave vs. Mild Illness & Twenty Parasites (Kṛmi)' },
  8: { num: 8, sthana: 'vimanasthana', titleSanskrit: 'रोगभिषग्जितीयविमानम्', titleIast: 'Vimānasthāna · Adhyāya 8: Rogabhiṣagjitīyavimāna', titleEnglish: 'Medical Education, Logic of Debate & Tenfold Examination' },
};

const CARAKA_SARIRASTHANA_CHAPTERS: Record<number, CarakaChapterMeta> = {
  1: { num: 1, sthana: 'sarirasthana', titleSanskrit: 'कतिधापुरुषीयशारीरम्', titleIast: 'Śārīrasthāna · Adhyāya 1: Katidhāpuruṣīyaśārīra', titleEnglish: 'Embodied Person, Consciousness & Twenty-Four Principles' },
  2: { num: 2, sthana: 'sarirasthana', titleSanskrit: 'अतुल्यगोत्रीयशारीरम्', titleIast: 'Śārīrasthāna · Adhyāya 2: Atulyagotrīyaśārīra', titleEnglish: 'Conception, Genetics & Embryogenesis' },
  3: { num: 3, sthana: 'sarirasthana', titleSanskrit: 'खुड्डिकागर्भावक्रान्तिशारीरम्', titleIast: 'Śārīrasthāna · Adhyāya 3: Khuḍḍikāgarbhāvakrāntiśārīra', titleEnglish: 'Minor Discourse on Six Procreative Factors' },
  4: { num: 4, sthana: 'sarirasthana', titleSanskrit: 'महतीगर्भावक्रान्तिशारीरम्', titleIast: 'Śārīrasthāna · Adhyāya 4: Mahatīgarbhāvakrāntiśārīra', titleEnglish: 'Major Discourse on Month-by-Month Embryology' },
  5: { num: 5, sthana: 'sarirasthana', titleSanskrit: 'पुरुषविचयशारीरम्', titleIast: 'Śārīrasthāna · Adhyāya 5: Puruṣavicayaśārīra', titleEnglish: 'Microcosm–Macrocosm Correspondence' },
  6: { num: 6, sthana: 'sarirasthana', titleSanskrit: 'शरीरविचयशारीरम्', titleIast: 'Śārīrasthāna · Adhyāya 6: Śarīravicayaśārīra', titleEnglish: 'Physiological Tissue Homeostasis & Organogenesis' },
  7: { num: 7, sthana: 'sarirasthana', titleSanskrit: 'शरीरसङ्ख्याशारीरम्', titleIast: 'Śārīrasthāna · Adhyāya 7: Śarīrasaṅkhyāśārīra', titleEnglish: 'Quantitative Gross Anatomy (360 Bones & Organs)' },
  8: { num: 8, sthana: 'sarirasthana', titleSanskrit: 'जातिसूत्रीयशारीरम्', titleIast: 'Śārīrasthāna · Adhyāya 8: Jātisūtrīyaśārīra', titleEnglish: 'Obstetrics, Antenatal Care & Pediatrics' },
};

const CARAKA_INDRIYASTHANA_CHAPTERS: Record<number, CarakaChapterMeta> = {
  1: { num: 1, sthana: 'indriyasthana', titleSanskrit: 'वर्णस्वरीयमिन्द्रियम्', titleIast: 'Indriyasthāna · Adhyāya 1: Varṇasvarīyendriya', titleEnglish: 'Prognostics from Complexion & Voice' },
  2: { num: 2, sthana: 'indriyasthana', titleSanskrit: 'पुष्पितकमिन्द्रियम्', titleIast: 'Indriyasthāna · Adhyāya 2: Puṣpitakendriya', titleEnglish: 'Prognostics from Bodily Odors' },
  3: { num: 3, sthana: 'indriyasthana', titleSanskrit: 'परिमर्शनीयमिन्द्रियम्', titleIast: 'Indriyasthāna · Adhyāya 3: Parimarśanīyendriya', titleEnglish: 'Prognostics via Tactile Examination' },
  4: { num: 4, sthana: 'indriyasthana', titleSanskrit: 'इन्द्रियानीकमिन्द्रियम्', titleIast: 'Indriyasthāna · Adhyāya 4: Indriyānīkendriya', titleEnglish: 'Prognostics from Sensory Distortions' },
  5: { num: 5, sthana: 'indriyasthana', titleSanskrit: 'पूर्वरूपीयमिन्द्रियम्', titleIast: 'Indriyasthāna · Adhyāya 5: Pūrvarūpīyendriya', titleEnglish: 'Fatal Prodromal Signs & Dream Semiotics' },
  6: { num: 6, sthana: 'indriyasthana', titleSanskrit: 'कतमानिशरीरीयमिन्द्रियम्', titleIast: 'Indriyasthāna · Adhyāya 6: Katamāniśarīrīyendriya', titleEnglish: 'Terminal Bodily Habitus & Wasting' },
  7: { num: 7, sthana: 'indriyasthana', titleSanskrit: 'पन्नरूपीयमिन्द्रियम्', titleIast: 'Indriyasthāna · Adhyāya 7: Pannarūpīyendriya', titleEnglish: 'Prognostics from Shadows & Luster' },
  8: { num: 8, sthana: 'indriyasthana', titleSanskrit: 'अवाक्शिरसीयमिन्द्रियम्', titleIast: 'Indriyasthāna · Adhyāya 8: Avākśirasīyendriya', titleEnglish: 'Inverted Reflections & Ocular Signs' },
  9: { num: 9, sthana: 'indriyasthana', titleSanskrit: 'यस्यश्यावनिमित्तीयमिन्द्रियम्', titleIast: 'Indriyasthāna · Adhyāya 9: Yasyaśyāvanimittīyendriya', titleEnglish: 'Livid Discoloration & Circulatory Collapse' },
  10: { num: 10, sthana: 'indriyasthana', titleSanskrit: 'सद्योमरणीयमिन्द्रियम्', titleIast: 'Indriyasthāna · Adhyāya 10: Sadyomaraṇīyendriya', titleEnglish: 'Signs of Imminent Death' },
  11: { num: 11, sthana: 'indriyasthana', titleSanskrit: 'अणुज्योतीयमिन्द्रियम्', titleIast: 'Indriyasthāna · Adhyāya 11: Aṇujyotīyendriya', titleEnglish: 'Waning of Vital Heat & Luster' },
  12: { num: 12, sthana: 'indriyasthana', titleSanskrit: 'गोमयचूर्णीयमिन्द्रियम्', titleIast: 'Indriyasthāna · Adhyāya 12: Gomayacūrṇīyendriya', titleEnglish: 'Terminal Signs, Messenger Omens & Recovery' },
};

const CARAKA_KALPASTHANA_CHAPTERS: Record<number, CarakaChapterMeta> = {
  1: { num: 1, sthana: 'kalpasthana', titleSanskrit: 'मदनकल्पः', titleIast: 'Kalpasthāna · Adhyāya 1: Madanakalpa', titleEnglish: 'Pharmaceutics of the Emetic Nut & Ecological Drug Collection' },
  2: { num: 2, sthana: 'kalpasthana', titleSanskrit: 'जीमूतककल्पः', titleIast: 'Kalpasthāna · Adhyāya 2: Jīmūtakakalpa', titleEnglish: 'Pharmaceutics of Bristly Luffa (Jīmūtaka)' },
  3: { num: 3, sthana: 'kalpasthana', titleSanskrit: 'इक्ष्वाकुकल्पः', titleIast: 'Kalpasthāna · Adhyāya 3: Ikṣvākukalpa', titleEnglish: 'Pharmaceutics of the Bitter Bottle Gourd (Ikṣvāku)' },
  4: { num: 4, sthana: 'kalpasthana', titleSanskrit: 'धामार्गवकल्पः', titleIast: 'Kalpasthāna · Adhyāya 4: Dhāmārgavakalpa', titleEnglish: 'Pharmaceutics of the Sponge Gourd (Dhāmārgava)' },
  5: { num: 5, sthana: 'kalpasthana', titleSanskrit: 'वत्सककल्पः', titleIast: 'Kalpasthāna · Adhyāya 5: Vatsakakalpa', titleEnglish: 'Pharmaceutics of Kurchi (Vatsaka / Kuṭaja)' },
  6: { num: 6, sthana: 'kalpasthana', titleSanskrit: 'कृतवेधनकल्पः', titleIast: 'Kalpasthāna · Adhyāya 6: Kṛtavedhanakalpa', titleEnglish: 'Pharmaceutics of Bitter Luffa (Kṛtavedhana)' },
  7: { num: 7, sthana: 'kalpasthana', titleSanskrit: 'श्यामात्रिवृत्कल्पः', titleIast: 'Kalpasthāna · Adhyāya 7: Śyāmātrivṛtkalpa', titleEnglish: 'Pharmaceutics of Black & White Turpeth (Śyāmā-Trivṛt)' },
  8: { num: 8, sthana: 'kalpasthana', titleSanskrit: 'चतुरङ्गुलकल्पः', titleIast: 'Kalpasthāna · Adhyāya 8: Caturaṅgulakalpa', titleEnglish: 'Pharmaceutics of Purging Cassia (Caturaṅgula)' },
  9: { num: 9, sthana: 'kalpasthana', titleSanskrit: 'तिल्वककल्पः', titleIast: 'Kalpasthāna · Adhyāya 9: Tilvakakalpa', titleEnglish: 'Pharmaceutics of Lodhra / Tilvaka' },
  10: { num: 10, sthana: 'kalpasthana', titleSanskrit: 'सुधाकल्पः', titleIast: 'Kalpasthāna · Adhyāya 10: Sudhākalpa', titleEnglish: 'Pharmaceutics of Thorny Milk-Hedge (Sudhā / Snuhī)' },
  11: { num: 11, sthana: 'kalpasthana', titleSanskrit: 'सप्तलाशङ्खिनीकल्पः', titleIast: 'Kalpasthāna · Adhyāya 11: Saptalāśaṅkhinīkalpa', titleEnglish: 'Pharmaceutics of Soap-Pod & Śaṅkhinī' },
  12: { num: 12, sthana: 'kalpasthana', titleSanskrit: 'दन्तीद्रवन्तीकल्पः', titleIast: 'Kalpasthāna · Adhyāya 12: Dantīdravantīkalpa', titleEnglish: 'Pharmaceutics of Physic Nut, Paribhāṣā & Weights and Measures (Māna)' },
};

const CARAKA_SIDDHISTHANA_CHAPTERS: Record<number, CarakaChapterMeta> = {
  1: { num: 1, sthana: 'siddhisthana', titleSanskrit: 'कल्पनासिद्धिः', titleIast: 'Siddhisthāna · Adhyāya 1: Kalpanāsiddhi', titleEnglish: 'Successful Planning of Pañcakarma & Twelve Core Questions' },
  2: { num: 2, sthana: 'siddhisthana', titleSanskrit: 'पञ्चकर्मीया सिद्धिः', titleIast: 'Siddhisthāna · Adhyāya 2: Pañcakarmīyāsiddhi', titleEnglish: 'Indications & Contraindications of Fivefold Purificatory Therapy' },
  3: { num: 3, sthana: 'siddhisthana', titleSanskrit: 'बस्तिसूत्रीया सिद्धिः', titleIast: 'Siddhisthāna · Adhyāya 3: Bastisūtrīyāsiddhi', titleEnglish: 'Principles, Instrumentation & Formulations of Enema (Basti)' },
  4: { num: 4, sthana: 'siddhisthana', titleSanskrit: 'स्नेहव्यापत्सिद्धिः', titleIast: 'Siddhisthāna · Adhyāya 4: Snehavyāpatsiddhi', titleEnglish: 'Management of Complications of Unctuous Enema (Snehabasti)' },
  5: { num: 5, sthana: 'siddhisthana', titleSanskrit: 'नेत्रबस्तिव्यापत्सिद्धिः', titleIast: 'Siddhisthāna · Adhyāya 5: Netrabastivyāpatsiddhi', titleEnglish: 'Defects & Complications of Enema Nozzle and Pouch' },
  6: { num: 6, sthana: 'siddhisthana', titleSanskrit: 'वमनविरेचनव्यापत्सिद्धिः', titleIast: 'Siddhisthāna · Adhyāya 6: Vamanavirecanavyāpatsiddhi', titleEnglish: 'Management of Complications of Emesis & Purgation' },
  7: { num: 7, sthana: 'siddhisthana', titleSanskrit: 'बस्तिव्यापत्सिद्धिः', titleIast: 'Siddhisthāna · Adhyāya 7: Bastivyāpatsiddhi', titleEnglish: 'Management of Twelve Complications of Decoction Enema (Nirūha)' },
  8: { num: 8, sthana: 'siddhisthana', titleSanskrit: 'प्रासृतयोगीया सिद्धिः', titleIast: 'Siddhisthāna · Adhyāya 8: Prāsṛtayogīyāsiddhi', titleEnglish: 'Prasṛta-Measure Enema Formulations & Diarrhea Management' },
  9: { num: 9, sthana: 'siddhisthana', titleSanskrit: 'त्रिमर्मीया सिद्धिः', titleIast: 'Siddhisthāna · Adhyāya 9: Trimarmīyāsiddhi', titleEnglish: 'Clinical Management of the Three Vital Regions (Heart, Brain & Bladder)' },
  10: { num: 10, sthana: 'siddhisthana', titleSanskrit: 'बस्तिसिद्धिः', titleIast: 'Siddhisthāna · Adhyāya 10: Bastisiddhi', titleEnglish: 'Therapeutic Excellence & Targeted Formulations of Enema' },
  11: { num: 11, sthana: 'siddhisthana', titleSanskrit: 'फलमात्रासिद्धिः', titleIast: 'Siddhisthāna · Adhyāya 11: Phalamātrāsiddhi', titleEnglish: 'Comparative Drug Potency, Veterinary Enemas & Dosage Standards' },
  12: { num: 12, sthana: 'siddhisthana', titleSanskrit: 'उत्तरबस्तिसिद्धिः', titleIast: 'Siddhisthāna · Adhyāya 12: Uttarabastisiddhi', titleEnglish: 'Yāpana Enemas, Uttara-Basti & Thirty-Six Tantrayukti Canons' },
};

const CARAKA_STHANA_TABLES: Record<CarakaSthanaKey, Record<number, CarakaChapterMeta>> = {
  sutrasthana: CARAKA_SUTRASTHANA_CHAPTERS,
  nidanasthana: CARAKA_NIDANASTHANA_CHAPTERS,
  vimanasthana: CARAKA_VIMANASTHANA_CHAPTERS,
  sarirasthana: CARAKA_SARIRASTHANA_CHAPTERS,
  indriyasthana: CARAKA_INDRIYASTHANA_CHAPTERS,
  cikitsasthana: CARAKA_CIKITSASTHANA_CHAPTERS,
  kalpasthana: CARAKA_KALPASTHANA_CHAPTERS,
  siddhisthana: CARAKA_SIDDHISTHANA_CHAPTERS,
};

function parseCarakaSamhita(
  raw: string,
  recordId: string,
  curatedFolios: FolioExcerpt[]
): ParsedCriticalEdition {
  const lines = raw.replace(/\r\n/g, '\n').replace(/\r/g, '\n').split('\n');

  const curatedByRef = new Map<string, FolioExcerpt>();
  for (const folio of curatedFolios) {
    curatedByRef.set(folio.folioRef.replace(/[–—-]/g, '-').toLowerCase(), folio);
  }

  interface RawCarakaChapter {
    meta: CarakaChapterMeta;
    passages: CriticalPassage[];
  }

  const rawChapters: RawCarakaChapter[] = [];
  let currentChapter: RawCarakaChapter | null = null;
  let currentTopic = '';
  let currentPassage: CriticalPassage | null = null;
  let activeField: 'sa' | 'en' | null = null;

  const headerRegex = /^===\s*(SUTRASTHANA|NIDANASTHANA|VIMANASTHANA|SARIRASTHANA|INDRIYASTHANA|CIKITSASTHANA|KALPASTHANA|SIDDHISTHANA)\s*[—–-]\s*ADHYAYA\s+(\d+)\s*===$/i;

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i].trim();
    if (!line) continue;

    const headerMatch = line.match(headerRegex);
    if (headerMatch) {
      const sthana = headerMatch[1].toLowerCase() as CarakaSthanaKey;
      const adhyayaNum = Number(headerMatch[2]);
      const meta: CarakaChapterMeta = CARAKA_STHANA_TABLES[sthana]?.[adhyayaNum] ?? {
        num: adhyayaNum,
        sthana,
        titleSanskrit: '',
        titleIast: `${CARAKA_STHANA_LABELS[sthana].iast} · Adhyāya ${adhyayaNum}`,
        titleEnglish: `Chapter ${adhyayaNum}`,
      };
      currentChapter = { meta, passages: [] };
      rawChapters.push(currentChapter);
      currentTopic = meta.titleEnglish;
      currentPassage = null;
      activeField = null;
      continue;
    }

    if (!currentChapter) continue;

    if (line.startsWith('@@TOPIC:')) {
      const topic = line.slice('@@TOPIC:'.length).trim();
      if (topic) currentTopic = topic;
      activeField = null;
      continue;
    }

    if (line.startsWith('@@VERSE:')) {
      const rawRef = line.slice('@@VERSE:'.length).trim();
      const sthanaInfo = CARAKA_STHANA_LABELS[currentChapter.meta.sthana];
      const sthanaLabel = sthanaInfo.iast;
      const isColophon = /colophon/i.test(rawRef);
      const displayRef = rawRef.replace(/-/g, '–');
      const folioRef = isColophon
        ? `${sthanaLabel} ${currentChapter.meta.num} · Colophon`
        : `${sthanaLabel} ${currentChapter.meta.num}.${displayRef}`;

      // Match curated technical notes / highlights by exact or base verse ref
      const baseNumMatch = rawRef.match(/^(\d+(?:\.\d+)?)/);
      const exactKey = `${sthanaLabel} ${currentChapter.meta.num}.${rawRef}`.toLowerCase();
      const baseKey = baseNumMatch
        ? `${sthanaLabel} ${currentChapter.meta.num}.${baseNumMatch[1]}`.toLowerCase()
        : '';
      const matched = curatedByRef.get(exactKey) ?? (baseKey ? curatedByRef.get(baseKey) : undefined);

      const chIdx = rawChapters.length - 1;
      const numParts = rawRef.match(/\d+/g);
      const verseNumber = !isColophon && numParts ? Number(numParts[numParts.length - 1]) : undefined;
      const prefixCode = sthanaInfo.prefix;

      const passage: CriticalPassage = {
        id: `${recordId}-${prefixCode}${currentChapter.meta.num}-v${rawRef.replace(/[^0-9a-zA-Z]+/g, '_')}-${currentChapter.passages.length + 1}`,
        folioRef,
        verseNumber: verseNumber !== undefined && !Number.isNaN(verseNumber) ? verseNumber : undefined,
        sectionTitle: isColophon ? 'Chapter Colophon' : (matched?.sectionTitle || currentTopic),
        chapterIndex: chIdx,
        chapterTitle: `${currentChapter.meta.titleIast} — ${currentChapter.meta.titleEnglish}`,
        devanagari: '',
        iast: '',
        translation: '',
        technicalNote: matched?.technicalNote || '',
      };
      currentChapter.passages.push(passage);
      currentPassage = passage;
      activeField = null;
      continue;
    }

    if (!currentPassage) continue;

    if (line.startsWith('@@SA:')) {
      const text = line.slice('@@SA:'.length).trim();
      currentPassage.devanagari = currentPassage.devanagari ? `${currentPassage.devanagari}\n${text}` : text;
      activeField = 'sa';
      continue;
    }

    if (line.startsWith('@@EN:')) {
      const text = line.slice('@@EN:'.length).trim();
      currentPassage.translation = currentPassage.translation ? `${currentPassage.translation}\n\n${text}` : text;
      activeField = 'en';
      continue;
    }

    if (line.startsWith('@@APP:')) {
      const note = line.slice('@@APP:'.length).trim();
      if (note) {
        currentPassage.manuscriptVariants = currentPassage.manuscriptVariants
          ? `${currentPassage.manuscriptVariants}\n${note}`
          : note;
      }
      activeField = null;
      continue;
    }

    if (activeField === 'sa') {
      currentPassage.devanagari = `${currentPassage.devanagari}\n${line}`;
    } else if (activeField === 'en') {
      currentPassage.translation = `${currentPassage.translation}\n\n${line}`;
    }
  }

  // Generate automatic scholarly IAST transliteration for every Sanskrit verse across all 120 chapters
  for (const rc of rawChapters) {
    for (const p of rc.passages) {
      if (!p.iast && p.devanagari) {
        p.iast = devanagariToIast(p.devanagari);
      }
    }
  }

  const chapters: CriticalChapter[] = rawChapters.map((rc, idx) => {
    const hasCommentary =
      rc.meta.sthana === 'nidanasthana' ||
      rc.meta.sthana === 'vimanasthana' ||
      rc.meta.sthana === 'sarirasthana' ||
      rc.meta.sthana === 'indriyasthana' ||
      rc.meta.sthana === 'kalpasthana' ||
      rc.meta.sthana === 'siddhisthana';
    return {
      index: idx,
      titleSanskrit: rc.meta.titleSanskrit,
      titleIast: rc.meta.titleIast,
      titleEnglish: rc.meta.titleEnglish,
      verseRange: `${rc.passages.length} ${rc.passages.length === 1 ? 'passage' : 'passages'} · ${
        hasCommentary ? 'Sanskrit, IAST, English & Āyurvedadīpikā' : 'Sanskrit, IAST & English'
      }`,
      passages: rc.passages,
    };
  });

  return {
    recordId,
    editionKind: 'sanskrit-samhita',
    totalPassages: chapters.reduce((acc, ch) => acc + ch.passages.length, 0),
    totalChapters: chapters.length,
    hasFullEnglishTranslation: true,
    chapters,
  };
}

// ─── SUŚRUTA SAṀHITĀ PARSER (UTTARATANTRA & FUTURE STHĀNAS) ───────────────────

type SusrutaSthanaKey =
  | 'sutrasthana'
  | 'nidanasthana'
  | 'sarirasthana'
  | 'cikitsasthana'
  | 'kalpasthana'
  | 'uttaratantra';

const SUSRUTA_STHANA_LABELS: Record<SusrutaSthanaKey, { iast: string; deva: string; prefix: string }> = {
  sutrasthana: { iast: 'Sūtrasthāna', deva: 'सूत्रस्थानम्', prefix: 'su' },
  nidanasthana: { iast: 'Nidānasthāna', deva: 'निदानस्थानम्', prefix: 'ni' },
  sarirasthana: { iast: 'Śārīrasthāna', deva: 'शारीरस्थानम्', prefix: 'sa' },
  cikitsasthana: { iast: 'Cikitsāsthāna', deva: 'चिकित्सास्थानम्', prefix: 'ci' },
  kalpasthana: { iast: 'Kalpasthāna', deva: 'कल्पस्थानम्', prefix: 'ka' },
  uttaratantra: { iast: 'Uttaratantra', deva: 'उत्तरतन्त्रम्', prefix: 'ut' },
};

function parseSusrutaSamhita(
  raw: string,
  recordId: string,
  curatedFolios: FolioExcerpt[]
): ParsedCriticalEdition {
  const lines = raw.replace(/\r\n/g, '\n').replace(/\r/g, '\n').split('\n');

  const curatedByRef = new Map<string, FolioExcerpt>();
  for (const folio of curatedFolios) {
    curatedByRef.set(folio.folioRef.replace(/[–—-]/g, '-').toLowerCase(), folio);
  }

  interface RawSusrutaChapter {
    sthana: SusrutaSthanaKey;
    num: number;
    titleSanskrit: string;
    titleIast: string;
    titleEnglish: string;
    passages: CriticalPassage[];
  }

  const rawChapters: RawSusrutaChapter[] = [];
  let currentChapter: RawSusrutaChapter | null = null;
  let currentTopic = '';
  let currentPassage: CriticalPassage | null = null;
  let activeField: 'sa' | 'en' | null = null;

  const headerRegex =
    /^===\s*(SUTRASTHANA|NIDANASTHANA|SARIRASTHANA|CIKITSASTHANA|KALPASTHANA|UTTARATANTRA)\s*[—–-]\s*ADHYAYA\s+(\d+)\s*===$/i;

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i].trim();
    if (!line || line.startsWith('###')) continue;

    const headerMatch = line.match(headerRegex);
    if (headerMatch) {
      const sthana = headerMatch[1].toLowerCase() as SusrutaSthanaKey;
      const adhyayaNum = Number(headerMatch[2]);
      const sthanaInfo = SUSRUTA_STHANA_LABELS[sthana];
      currentChapter = {
        sthana,
        num: adhyayaNum,
        titleSanskrit: `${sthanaInfo.deva} · अध्यायः ${adhyayaNum}`,
        titleIast: `${sthanaInfo.iast} · Adhyāya ${adhyayaNum}`,
        titleEnglish: `Chapter ${adhyayaNum}`,
        passages: [],
      };
      rawChapters.push(currentChapter);
      currentTopic = currentChapter.titleEnglish;
      currentPassage = null;
      activeField = null;
      continue;
    }

    if (!currentChapter) continue;

    if (line.startsWith('@@META_SA:')) {
      const v = line.slice('@@META_SA:'.length).trim();
      if (v) currentChapter.titleSanskrit = v;
      continue;
    }
    if (line.startsWith('@@META_IAST:')) {
      const v = line.slice('@@META_IAST:'.length).trim();
      if (v) currentChapter.titleIast = v;
      continue;
    }
    if (line.startsWith('@@META_EN:')) {
      const v = line.slice('@@META_EN:'.length).trim();
      if (v) {
        currentChapter.titleEnglish = v;
        currentTopic = v;
      }
      continue;
    }
    if (line.startsWith('@@TOPIC:')) {
      const topic = line.slice('@@TOPIC:'.length).trim();
      if (topic) currentTopic = topic;
      activeField = null;
      continue;
    }
    if (line.startsWith('@@VERSE:')) {
      const rawRef = line.slice('@@VERSE:'.length).trim();
      const sthanaInfo = SUSRUTA_STHANA_LABELS[currentChapter.sthana];
      const sthanaLabel = sthanaInfo.iast;
      const isColophon = /colophon/i.test(rawRef);
      const displayRef = rawRef.replace(/-/g, '–');
      const folioRef = isColophon
        ? `${sthanaLabel} ${currentChapter.num} · Colophon`
        : `${sthanaLabel} ${currentChapter.num}.${displayRef}`;

      const baseNumMatch = rawRef.match(/^(\d+(?:\.\d+)?)/);
      const exactKey = `${sthanaLabel} ${currentChapter.num}.${rawRef}`.toLowerCase();
      const baseKey = baseNumMatch
        ? `${sthanaLabel} ${currentChapter.num}.${baseNumMatch[1]}`.toLowerCase()
        : '';
      const matched = curatedByRef.get(exactKey) ?? (baseKey ? curatedByRef.get(baseKey) : undefined);

      const chIdx = rawChapters.length - 1;
      const majorMatch = rawRef.match(/^(\d+)/);
      const verseNumber = !isColophon && majorMatch ? Number(majorMatch[1]) : undefined;

      const passage: CriticalPassage = {
        id: `${recordId}-${sthanaInfo.prefix}${currentChapter.num}-v${rawRef.replace(/[^0-9a-zA-Z]+/g, '_')}-${currentChapter.passages.length + 1}`,
        folioRef,
        verseNumber: verseNumber !== undefined && !Number.isNaN(verseNumber) ? verseNumber : undefined,
        sectionTitle: isColophon ? 'Chapter Colophon' : (matched?.sectionTitle || currentTopic),
        chapterIndex: chIdx,
        chapterTitle: `${currentChapter.titleIast} — ${currentChapter.titleEnglish}`,
        devanagari: '',
        iast: '',
        translation: '',
        technicalNote: matched?.technicalNote || '',
      };
      currentChapter.passages.push(passage);
      currentPassage = passage;
      activeField = null;
      continue;
    }

    if (!currentPassage) continue;

    if (line.startsWith('@@SA:')) {
      const text = line.slice('@@SA:'.length).trim();
      currentPassage.devanagari = currentPassage.devanagari ? `${currentPassage.devanagari}\n${text}` : text;
      activeField = 'sa';
      continue;
    }
    if (line.startsWith('@@EN:')) {
      const text = line.slice('@@EN:'.length).trim();
      currentPassage.translation = currentPassage.translation ? `${currentPassage.translation}\n\n${text}` : text;
      activeField = 'en';
      continue;
    }
    if (line.startsWith('@@NOTE:')) {
      const note = line.slice('@@NOTE:'.length).trim();
      if (note) {
        const hindiPrefixMatch = note.match(/^\[हिन्दी\s+अनुवाद[^\]]*\]\s*(.+)$/s);
        if (hindiPrefixMatch) {
          const cleanHindi = hindiPrefixMatch[1].trim();
          currentPassage.hindiTranslation = currentPassage.hindiTranslation
            ? `${currentPassage.hindiTranslation}\n\n${cleanHindi}`
            : cleanHindi;
        } else {
          currentPassage.technicalNote = currentPassage.technicalNote
            ? `${currentPassage.technicalNote}\n${note}`
            : note;
        }
      }
      activeField = null;
      continue;
    }
    if (line.startsWith('@@APP:')) {
      const app = line.slice('@@APP:'.length).trim();
      if (app) {
        const hindiSummaryMatch = app.match(/^\[हिन्दी\s+अध्याय\s+सारांश\]\s*(.+)$/s);
        if (hindiSummaryMatch) {
          const cleanHindiSummary = hindiSummaryMatch[1].trim();
          currentPassage.hindiSummary = currentPassage.hindiSummary
            ? `${currentPassage.hindiSummary}\n${cleanHindiSummary}`
            : cleanHindiSummary;
        } else {
          currentPassage.manuscriptVariants = currentPassage.manuscriptVariants
            ? `${currentPassage.manuscriptVariants}\n${app}`
            : app;
        }
      }
      activeField = null;
      continue;
    }

    if (activeField === 'sa') {
      currentPassage.devanagari = `${currentPassage.devanagari}\n${line}`;
    } else if (activeField === 'en') {
      currentPassage.translation = `${currentPassage.translation}\n\n${line}`;
    }
  }

  for (const rc of rawChapters) {
    for (const p of rc.passages) {
      if (!p.iast && p.devanagari && hasDevanagari(p.devanagari)) {
        p.iast = devanagariToIast(p.devanagari);
      }
    }
  }

  const chapters: CriticalChapter[] = rawChapters.map((rc, idx) => ({
    index: idx,
    titleSanskrit: rc.titleSanskrit,
    titleIast: rc.titleIast,
    titleEnglish: rc.titleEnglish,
    verseRange: `${rc.passages.length} ${rc.passages.length === 1 ? 'verse' : 'verses'} · Sanskrit, IAST & Multilingual Anuvāda`,
    passages: rc.passages,
  }));

  return {
    recordId,
    editionKind: 'sanskrit-samhita',
    totalPassages: chapters.reduce((acc, ch) => acc + ch.passages.length, 0),
    totalChapters: chapters.length,
    hasFullEnglishTranslation: true,
    chapters,
  };
}

// ─── STRUCTURED ANNOTATED CORPUS PARSER (GAṆAKATARANGIṆĪ & GAṆITAKAUMUDĪ) ───

function parseStructuredAnnotatedCorpus(
  raw: string,
  recordId: string,
  curatedFolios: FolioExcerpt[],
  shortTitle: string
): ParsedCriticalEdition {
  const lines = raw.replace(/\r\n/g, '\n').replace(/\r/g, '\n').split('\n');

  interface RawGtChapter {
    num: number;
    titleSanskrit: string;
    titleIast: string;
    titleEnglish: string;
    dateLabel: string;
    passages: {
      passage: CriticalPassage;
      saLines: string[];
    }[];
  }

  const curatedByRef = new Map<string, FolioExcerpt>();
  for (const f of curatedFolios) {
    curatedByRef.set(f.folioRef.toLowerCase(), f);
  }

  const rawChapters: RawGtChapter[] = [];
  let currentChapter: RawGtChapter | null = null;
  let currentEntry: { passage: CriticalPassage; saLines: string[] } | null = null;
  let currentTopic = '';

  for (const rawLine of lines) {
    const trimmed = rawLine.trim();
    if (!trimmed || trimmed.startsWith('###')) continue;

    const chMatch = trimmed.match(/^===\s*CHAPTER\s+(\d+)\s*===$/i);
    if (chMatch) {
      const chNum = Number(chMatch[1]);
      currentChapter = {
        num: chNum,
        titleSanskrit: `अध्यायः ${chNum}`,
        titleIast: `Chapter ${chNum}`,
        titleEnglish: `Chapter ${chNum}`,
        dateLabel: '',
        passages: [],
      };
      rawChapters.push(currentChapter);
      currentEntry = null;
      currentTopic = '';
      continue;
    }

    if (!currentChapter) continue;

    if (trimmed.startsWith('@@META_SA:')) {
      const v = trimmed.slice('@@META_SA:'.length).trim();
      if (v) currentChapter.titleSanskrit = v;
      continue;
    }
    if (trimmed.startsWith('@@META_IAST:')) {
      const v = trimmed.slice('@@META_IAST:'.length).trim();
      if (v) currentChapter.titleIast = v;
      continue;
    }
    if (trimmed.startsWith('@@META_EN:')) {
      const v = trimmed.slice('@@META_EN:'.length).trim();
      if (v) currentChapter.titleEnglish = v;
      continue;
    }
    if (trimmed.startsWith('@@META_DATE:')) {
      const v = trimmed.slice('@@META_DATE:'.length).trim();
      if (v) currentChapter.dateLabel = v;
      continue;
    }
    if (trimmed.startsWith('@@TOPIC:')) {
      const v = trimmed.slice('@@TOPIC:'.length).trim();
      if (v) currentTopic = v;
      continue;
    }
    if (trimmed.startsWith('@@PARA:')) {
      const paraStr = trimmed.slice('@@PARA:'.length).trim();
      const paraNum = Number(paraStr);
      const chIdx = rawChapters.length - 1;
      const folioRef = `${shortTitle} · Ch. ${currentChapter.num} · §${paraStr}`;
      const matched = curatedByRef.get(folioRef.toLowerCase());

      const passage: CriticalPassage = {
        id: `${recordId}-ch${currentChapter.num}-p${paraStr.replace(/[^0-9a-zA-Z]+/g, '_')}-${currentChapter.passages.length + 1}`,
        folioRef,
        verseNumber: !Number.isNaN(paraNum) ? paraNum : undefined,
        sectionTitle: matched?.sectionTitle || currentTopic || currentChapter.titleEnglish,
        chapterIndex: chIdx,
        chapterTitle: `${currentChapter.titleIast} — ${currentChapter.titleEnglish}`,
        devanagari: '',
        iast: '',
        translation: '',
        technicalNote: matched?.technicalNote || '',
      };

      currentEntry = { passage, saLines: [] };
      currentChapter.passages.push(currentEntry);
      continue;
    }

    if (!currentEntry) continue;

    if (trimmed.startsWith('@@SA:')) {
      // Preserve intentional blank lines inside multi-paragraph Sanskrit passages
      const text = rawLine.slice(rawLine.indexOf('@@SA:') + '@@SA:'.length).replace(/^\s/, '').trimEnd();
      currentEntry.saLines.push(text);
      continue;
    }
    if (trimmed.startsWith('@@EN:')) {
      const text = trimmed.slice('@@EN:'.length).trim();
      if (text) {
        currentEntry.passage.translation = currentEntry.passage.translation
          ? `${currentEntry.passage.translation}\n\n${text}`
          : text;
      }
      continue;
    }
    if (trimmed.startsWith('@@NOTE:')) {
      const note = trimmed.slice('@@NOTE:'.length).trim();
      if (note) {
        currentEntry.passage.technicalNote = currentEntry.passage.technicalNote
          ? `${currentEntry.passage.technicalNote}\n${note}`
          : note;
      }
      continue;
    }
    if (trimmed.startsWith('@@APP:')) {
      const app = trimmed.slice('@@APP:'.length).trim();
      if (app) {
        currentEntry.passage.manuscriptVariants = currentEntry.passage.manuscriptVariants
          ? `${currentEntry.passage.manuscriptVariants}\n${app}`
          : app;
      }
      continue;
    }
  }

  const chapters: CriticalChapter[] = rawChapters.map((rc, idx) => {
    const passages = rc.passages.map(({ passage, saLines }) => {
      const deva = saLines
        .join('\n')
        .replace(/\n{3,}/g, '\n\n')
        .trim();
      passage.devanagari = deva;
      if (deva && hasDevanagari(deva)) {
        passage.iast = devanagariToIast(deva);
      }
      return passage;
    });

    const countLabel = `${passages.length} ${passages.length === 1 ? 'section' : 'sections'}`;
    const verseRange = rc.dateLabel
      ? `${countLabel} · ${rc.dateLabel}`
      : `${countLabel} · Sanskrit, IAST & English Explanation`;

    return {
      index: idx,
      titleSanskrit: rc.titleSanskrit,
      titleIast: rc.titleIast,
      titleEnglish: rc.titleEnglish,
      verseRange,
      passages,
    };
  });

  const hasAnySanskrit = chapters.some((ch) => ch.passages.some((p) => Boolean(p.devanagari)));

  return {
    recordId,
    editionKind: hasAnySanskrit ? 'sanskrit-samhita' : 'english-monograph',
    totalPassages: chapters.reduce((acc, ch) => acc + ch.passages.length, 0),
    totalChapters: chapters.length,
    hasFullEnglishTranslation: true,
    chapters,
  };
}

// ─── UNIFIED LOADER WITH IN-MEMORY CACHE ──────────────────────────────────────

const parsedEditionCache = new Map<string, ParsedCriticalEdition>();

export async function loadParsedCriticalEdition(
  recordId: string,
  url: string,
  curatedFolios: FolioExcerpt[],
  editionCitation: string
): Promise<ParsedCriticalEdition> {
  const cached = parsedEditionCache.get(recordId);
  if (cached) return cached;

  const res = await fetch(url);
  if (!res.ok) {
    throw new Error(`Unable to load critical edition (${res.status})`);
  }
  const raw = await res.text();

  let parsed: ParsedCriticalEdition;
  if (recordId === 'iks-krishi-parashara') {
    parsed = parseKrishiParashara(raw, recordId, curatedFolios);
  } else if (recordId === 'iks-anandakanda') {
    parsed = parseAnandakanda(raw, recordId, curatedFolios, editionCitation);
  } else if (recordId === 'iks-bharatanuvarnanam') {
    parsed = parseBharatanuvarnanam(raw, recordId, curatedFolios, editionCitation);
  } else if (recordId === 'iks-brahmacatuspadi') {
    parsed = parseBrahmacatuspadi(raw, recordId, curatedFolios, editionCitation);
  } else if (recordId === 'iks-caraka-samhita') {
    parsed = parseCarakaSamhita(raw, recordId, curatedFolios);
  } else if (recordId === 'iks-susruta-samhita') {
    parsed = parseSusrutaSamhita(raw, recordId, curatedFolios);
  } else if (recordId === 'iks-ganakatarangini-1892') {
    parsed = parseStructuredAnnotatedCorpus(raw, recordId, curatedFolios, 'Gaṇakatarangiṇī');
  } else if (recordId === 'iks-ganitakaumudi-1356') {
    parsed = parseStructuredAnnotatedCorpus(raw, recordId, curatedFolios, 'Gaṇitakaumudī');
  } else if (recordId === 'iks-rasajalanidhi-vol1') {
    parsed = parseStructuredAnnotatedCorpus(raw, recordId, curatedFolios, 'Rasa Jala Nidhi Vol. 1');
  } else if (recordId.includes('history-of-chemistry')) {
    parsed = parseEnglishMonograph(raw, recordId, editionCitation);
  } else {
    parsed = parseSanskritSamhita(raw, recordId, curatedFolios, editionCitation);
  }

  parsedEditionCache.set(recordId, parsed);
  return parsed;
}
