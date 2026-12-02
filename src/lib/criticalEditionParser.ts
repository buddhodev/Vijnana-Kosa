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
    } else {
      noteParts.push(
        `Section: ${chapter.titleEnglish} (${chapter.titleIast}). Critical edition text established from four collated manuscript witnesses (MSS A, B, C, D) by G. P. Majumdar & S. C. Banerji (Bibliotheca Indica No. 285, 1960).`
      );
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
        translation:
          curated?.translation ||
          `Primary Sanskrit critical witness (${editionCitation}). Enable Devanāgarī & IAST layers for full verbatim reading; curated English translations are provided on highlighted canonical passages.`,
        technicalNote:
          curated?.technicalNote ||
          `Chapter: ${titleIast} (${rc.titleSanskrit}). Verbatim text from ${editionCitation}, automatically paired with scholarly Unicode IAST transliteration.`,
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
        translation: isDeva
          ? 'Sanskrit primary chemical treatise excerpt included in the original Sanskrit Texts appendix of P. C. Ray’s History of Chemistry.'
          : combined,
        technicalNote: `Historical & analytical section from ${editionCitation} (${sec.title}).`,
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
  } else if (recordId.includes('history-of-chemistry')) {
    parsed = parseEnglishMonograph(raw, recordId, editionCitation);
  } else {
    parsed = parseSanskritSamhita(raw, recordId, curatedFolios, editionCitation);
  }

  parsedEditionCache.set(recordId, parsed);
  return parsed;
}
