export type DisciplineId =
  | 'ganita-jyotisa'
  | 'ayurveda'
  | 'rasayana'
  | 'silpa-yantra'
  | 'krishi-vrsti';

export type DiagramType =
  | 'sine-chord'
  | 'sulba-sqrt2'
  | 'kerala-orbit'
  | 'surgical-yantra'
  | 'distillation-retort'
  | 'vastu-mandala'
  | 'botanical-cycle';

export interface FolioExcerpt {
  folioRef: string;
  sectionTitle: string;
  devanagari: string;
  iast: string;
  translation: string;
  technicalNote: string;
}

export interface CriticalEdition {
  editors: string;
  publisher: string;
  place: string;
  year: number;
  pages: string;
  isbn?: string;
}

export interface FullTextSection {
  label: string;
  marker: string;
  lineHint?: number;
}

export interface FullTextBookSource {
  url: string;
  editionTitle: string;
  publicationInfo: string;
  languageLabel: string;
  sizeLabel: string;
  lineCount: number;
  isDevanagariPrimary?: boolean;
  sections: FullTextSection[];
}

export interface IksTextRecord {
  id: string;
  accessionNumber: string;
  titleIast: string;
  titleDevanagari: string;
  titleEnglish: string;
  subtitle: string;
  discipline: DisciplineId;
  disciplineLabel: string;
  disciplineSanskrit: string;
  author: string;
  authorSortName: string;
  authorDates: string;
  authorViaf: string;
  authorWikidata: string;
  dateLabel: string;
  yearNumeric: number;
  era:
    | 'Vedic & Sūtra Period'
    | 'Classical Period'
    | 'Medieval & Kerala Period'
    | 'Modern Historiography & Critical Corpus';
  provenanceRegion: string;
  schoolTradition: string;
  holdingInstitution: string;
  identifiers: {
    ark: string;
    doi: string;
    oaiId: string;
    wikidataQid: string;
    ddc: string;
    udc: string;
  };
  witness: {
    material:
      | 'Birch-bark (Bhūrjapatra)'
      | 'Palm-leaf (Tālapatra)'
      | 'Handmade Sāñcī Paper'
      | 'Archival Printed Monograph (Digitized UTF-8)';
    script:
      | 'Devanāgarī'
      | 'Malayāḷam'
      | 'Śāradā'
      | 'Grantha'
      | 'Nāgarī'
      | 'Latin & Devanāgarī';
    languageIso: string;
    folioCount: number;
    dimensionsCm: string;
    conditionNote: string;
    license: string;
    licenseUrl: string;
  };
  imageUrl: string;
  imageCaption: string;
  diagramType: DiagramType;
  abstract: string;
  scientificSignificance: string;
  lcshSubjects: string[];
  iksKeywords: string[];
  criticalEdition: CriticalEdition;
  folios: FolioExcerpt[];
  fullTextBook?: FullTextBookSource;
  datestamp: string;
}

export interface DisciplineMeta {
  id: DisciplineId;
  label: string;
  sanskrit: string;
  oaiSetName: string;
  description: string;
}

export const DISCIPLINES: DisciplineMeta[] = [
  {
    id: 'ganita-jyotisa',
    label: 'Gaṇita & Jyotiṣa',
    sanskrit: 'गणित एवं ज्योतिष',
    oaiSetName: 'Mathematics, Geometry & Computational Astronomy',
    description:
      'Algorithmic arithmetic, trigonometry, geometric altar constructions, infinite series, and planetary ephemerides.',
  },
  {
    id: 'ayurveda',
    label: 'Āyurveda, Vṛkṣāyurveda & Animal Husbandry',
    sanskrit: 'आयुर्वेद, वृक्षायुर्वेद एवं पशुपालन',
    oaiSetName: 'Human Medicine, Surgery, Plant Life (Vṛkṣāyurveda) & Animal Husbandry (Paśu-Āyurveda)',
    description:
      'Human medicine and surgery (Kāyacikitsā & Śalya), botanical health and arboriculture (Vṛkṣāyurveda), and veterinary science and animal husbandry (Paśu-Āyurveda / Paśupālana).',
  },
  {
    id: 'rasayana',
    label: 'Rasāyana & Dhātuvāda',
    sanskrit: 'रसायन एवं धातुवाद',
    oaiSetName: 'Metallurgy, Mineral Chemistry & Laboratory Apparatus',
    description:
      'Downward zinc distillation, furnace and crucible taxonomies, flame-color ore assays, and inorganic preparations.',
  },
  {
    id: 'silpa-yantra',
    label: 'Śilpa, Vāstu & Yantra',
    sanskrit: 'शिल्प, वास्तु एवं यन्त्र',
    oaiSetName: 'Architecture, Surveying & Mechanical Engineering',
    description:
      'Proportional temple geometry, gnomon solar orientation, urban drainage grids, and hydraulic automata.',
  },
  {
    id: 'krishi-vrsti',
    label: 'Kṛṣi & Vṛṣṭi-Vijñāna',
    sanskrit: 'कृषि एवं वृष्टिविज्ञान',
    oaiSetName: 'Agronomy, Monsoon Meteorology (Vṛṣṭi-Vijñāna) & Agricultural Hydrology',
    description:
      'Paddy and dryland agronomy (Kṛṣi-Śāstra), empirical monsoon and rainfall forecasting (Vṛṣṭi-Vijñāna), wind-vane and river-gauge calibration, soil management, and agricultural hydrology.',
  },
];

export const REPOSITORY_INFO = {
  name: 'Bhāratīya-Vijñāna-Kośa — Digital Repository of Texts of Indian Science and Technology in IKS',
  shortName: 'Bhāratīya-Vijñāna-Kośa',
  adminEmail: 'curators@bharatiyavijnanakosa.iks-archive.org',
  oaiNamespace: 'bharatiyavijnanakosa.iks-archive.org',
  earliestDatestamp: '2025-01-10T00:00:00Z',
  publisher: 'Bhāratīya-Vijñāna-Kośa IKS Research Repository',
  rightsStatement: 'Metadata released under CC0 1.0; critical transcriptions under CC BY-SA 4.0.',
  creatorCredit:
    'Designed and made by Buddhodev Ghosh — Former PA-I, TKDL Unit, CSIR, New Delhi · Alumnus of IIT Bombay and RKMVERI, Belur Math.',
  heroImageUrl: '/src/assets/images/hero_astronomical_manuscript_1796046308667.jpg',
};

export const IKS_CATALOG: IksTextRecord[] = [
  {
    id: 'iks-aryabhatiya-499',
    accessionNumber: 'IKS.ACC.0499.01',
    titleIast: 'Āryabhaṭīya',
    titleDevanagari: 'आर्यभटीयम्',
    titleEnglish: 'Compendium of Āryabhaṭa on Mathematics and Astronomy',
    subtitle: 'Foundational treatise on positional arithmetic, sine tables, and axial planetary motion',
    discipline: 'ganita-jyotisa',
    disciplineLabel: 'Gaṇita & Jyotiṣa',
    disciplineSanskrit: 'गणित एवं ज्योतिष',
    author: 'Āryabhaṭa I',
    authorSortName: 'Āryabhaṭa I',
    authorDates: '476–550 CE',
    authorViaf: 'https://viaf.org/viaf/262308294',
    authorWikidata: 'https://www.wikidata.org/wiki/Q11567',
    dateLabel: '499 CE',
    yearNumeric: 499,
    era: 'Classical Period',
    provenanceRegion: 'Kusumapura (Pāṭaliputra), Magadha',
    schoolTradition: 'Āryapakṣa Astronomical School',
    holdingInstitution: 'Oriental Research Institute & Manuscripts Library, Thiruvananthapuram (Collation Witness)',
    identifiers: {
      ark: 'ark:/82410/iks-aryabhatiya-499',
      doi: '10.5281/iks.bvk.0499.01',
      oaiId: 'oai:bharatiyavijnanakosa.iks-archive.org:iks-aryabhatiya-499',
      wikidataQid: 'Q718193',
      ddc: '510.954',
      udc: '51(540)"04"',
    },
    witness: {
      material: 'Palm-leaf (Tālapatra)',
      script: 'Malayāḷam',
      languageIso: 'sa',
      folioCount: 48,
      dimensionsCm: '34.2 × 4.6 cm',
      conditionNote: 'Complete four pādas (121 āryā verses) with Bhāskara I commentary marginalia.',
      license: 'CC BY-SA 4.0',
      licenseUrl: 'https://creativecommons.org/licenses/by-sa/4.0/',
    },
    imageUrl: '/src/assets/images/folio_aryabhatiya_math_1796046320870.jpg',
    imageCaption: 'Plate 01 — Conservation folio displaying half-chord (ardhajyā) trigonometric relations and Sanskrit verse lines.',
    diagramType: 'sine-chord',
    abstract:
      'Composed at age twenty-three in Kusumapura in 499 CE, the Āryabhaṭīya condenses mathematical and astronomical computation into 121 concise āryā stanzas divided into Gītikāpāda, Gaṇitapāda, Kālakriyāpāda, and Golapāda. It establishes a phonetic base-100 numeral notation, computes a 24-entry half-chord sine difference table, provides the approximation π ≈ 62832/20000 (3.1416), solves linear Diophantine equations via kuṭṭaka, and attributes the apparent westward motion of fixed stars to the diurnal eastward rotation of the Earth.',
    scientificSignificance:
      'Introduces systematic algebraic pulverization (kuṭṭaka), trigonometric finite differences, and an explicit kinematic analogy (a passenger in a moving boat) explaining planetary diurnal rotation.',
    lcshSubjects: [
      'Mathematics, Hindu — Early works to 1800',
      'Hindu astronomy — Early works to 1800',
      'Trigonometry — Tables — History',
      'Diophantine analysis — History',
    ],
    iksKeywords: ['Gaṇitapāda', 'Ardhajyā', 'Kuṭṭaka', 'Pi approximation', 'Axial rotation', 'Decimal place-value'],
    criticalEdition: {
      editors: 'Kripa Shankar Shukla & K. V. Sarma',
      publisher: 'Indian National Science Academy',
      place: 'New Delhi',
      year: 1976,
      pages: 'lxxvii + 219 pp.',
    },
    folios: [
      {
        folioRef: 'Gaṇitapāda 2.10',
        sectionTitle: 'Circumference-to-Diameter Ratio (π Approximation)',
        devanagari: 'चतुरधिकं शतमष्टगुणं द्वाषष्टिस्तथा सहस्राणाम् ।\nअयुतद्वयविष्कम्भस्यासन्नो वृत्तपरिणाहः ॥',
        iast: 'caturadhikaṁ śatam aṣṭaguṇaṁ dvāṣaṣṭis tathā sahasrāṇām |\nayutadvayaviṣkambhasyāsanno vṛttapariṇāhaḥ ||',
        translation:
          'Add four to one hundred, multiply by eight, and then add sixty-two thousand; by this rule the circumference of a circle with a diameter of twenty thousand can be approached closely.',
        technicalNote:
          'Yields C/D = (104 × 8 + 62,000) / 20,000 = 62,832 / 20,000 = 3.1416. The word āsanna ("approximate") indicates Āryabhaṭa recognized the incommensurability of the ratio.',
      },
      {
        folioRef: 'Golapāda 4.9',
        sectionTitle: 'Relative Motion and Diurnal Rotation of the Earth',
        devanagari: 'अनुलोमगतिर्नौस्थः पश्यत्यचलं विलोमगं यद्वत् ।\nअचलानि भानि तद्वत् समपश्चिमगानि लङ्कायाम् ॥',
        iast: 'anulomagatir nausthaḥ paśyaty acalaṁ vilomagaṁ yadvat |\nacalāni bhāni tadvat samapaścimagāni laṅkāyām ||',
        translation:
          'Just as a person seated in a boat moving forward sees stationary objects on the shore moving backward, so do the fixed stars appear to move uniformly westward at Laṅkā (the terrestrial equator).',
        technicalNote:
          'Presents a clear Galilean-style frame-of-reference argument supporting Earth’s axial rotation nearly a millennium prior to Copernican cosmology.',
      },
    ],
    datestamp: '2026-10-12',
  },
  {
    id: 'iks-susruta-samhita',
    accessionNumber: 'IKS.ACC.0300.02',
    titleIast: 'Suśruta Saṁhitā',
    titleDevanagari: 'सुश्रुतसंहिता',
    titleEnglish: 'Compendium of Suśruta on Surgery and Clinical Medicine',
    subtitle: 'Systematic classification of 121 surgical instruments, operative training, and reconstructive procedures',
    discipline: 'ayurveda',
    disciplineLabel: 'Āyurveda, Vṛkṣāyurveda & Animal Husbandry',
    disciplineSanskrit: 'आयुर्वेद, वृक्षायुर्वेद एवं पशुपालन',
    author: 'Suśruta (Redacted by Nāgārjuna)',
    authorSortName: 'Suśruta',
    authorDates: 'fl. c. 600 BCE – 3rd c. CE',
    authorViaf: 'https://viaf.org/viaf/14968914',
    authorWikidata: 'https://www.wikidata.org/wiki/Q334914',
    dateLabel: 'c. 600 BCE – 300 CE',
    yearNumeric: -300,
    era: 'Classical Period',
    provenanceRegion: 'Kāśī (Vārāṇasī), Gangetic Plains',
    schoolTradition: 'Dhanvantari Surgical School (Śalya-tantra)',
    holdingInstitution: 'Kaiser Library, Kathmandu (MS KL 699, Nepalese Palm-Leaf Witness, 878 CE)',
    identifiers: {
      ark: 'ark:/82410/iks-susruta-samhita',
      doi: '10.5281/iks.bvk.0300.02',
      oaiId: 'oai:bharatiyavijnanakosa.iks-archive.org:iks-susruta-samhita',
      wikidataQid: 'Q1151065',
      ddc: '617.0954',
      udc: '617(540)"-05/03"',
    },
    witness: {
      material: 'Palm-leaf (Tālapatra)',
      script: 'Nāgarī',
      languageIso: 'sa',
      folioCount: 152,
      dimensionsCm: '52.0 × 5.4 cm',
      conditionNote: 'Dated 878 CE (Saṁvat 301); oldest surviving dated witness of the Suśruta Saṁhitā.',
      license: 'CC BY-SA 4.0',
      licenseUrl: 'https://creativecommons.org/licenses/by-sa/4.0/',
    },
    imageUrl: '/src/assets/images/folio_susruta_surgical_1796046348065.jpg',
    imageCaption: 'Plate 02 — Reconstructed bronze and tempered iron śalya instruments alongside a palm-leaf surgical witness.',
    diagramType: 'surgical-yantra',
    abstract:
      'One of the foundational texts of classical Āyurveda (Bṛhattrayī), the Suśruta Saṁhitā comprises 186 chapters across six sthānas detailing surgical pathology, anatomical dissection, 101 blunt instruments (yantra) and 20 sharp instruments (śastra), wound suturing, ocular cataract couching (liṅganāśa-vedhana), lithotomy, toxicology (agada-tantra), and pedicle-flap rhinoplasty (nāsāsandhāna). This digital critical edition includes 124 complete chapters across four major sthānas (5,682 verses/units) with original Sanskrit Devanāgarī, automatic IAST, English translation (default), on-demand Bengali (বাংলা), Hindi, and multilingual Anuvāda, and chapter summaries: complete Śārīrasthāna (Ch. 1–10, 441 units: Sāṅkhya cosmogony, embryology & fetal organogenesis, 300 bones & cadaveric dissection, 107 vital marma points, 700 sirās & venesection, 24 dhamanīs, and obstetrics/pediatrics), complete Cikitsāsthāna (Ch. 1–40, 2,032 units: 60 wound procedures, orthopedics, lithotomy, Kṣārasūtra fistula therapy, obstetrics, Rasāyana/Soma rejuvenation, and Pañcakarma/Basti engineering), complete Kalpasthāna (Ch. 1–8, 555 units: royal food-poisoning safeguards, botanical/mineral & animal toxicology, snakebite envenomation stages, rabies/hydrophobia, and entomological venoms), and complete Uttaratantra (Ch. 1–66, 2,654 units: ophthalmology & cataract surgery, ENT, pediatrics, gynecology, internal medicine, 63 tastes, 32 Tantrayuktis, and 62 doṣa permutations).',
    scientificSignificance:
      'Establishes experimental surgical simulation (yogyasūtrīya), systematic cadaveric dissection (śavacchedana), 107 surgical vital-point anatomy (marma-śārīra) and 700-vessel angiology (sirā-dhamanī), sixty-step wound management (ṣaṣṭi-upakrama), perineal lithotomy (aśmarī), medicated alkaline-thread surgery (kṣārasūtra), seven-stage ophidian and rabies toxicology (Kalpasthāna), 76 ocular diseases with extracapsular cataract couching (śalākā-vedhana), and the 32 Tantrayuktis alongside combinatorial enumerations of 63 rasa and 62 doṣa permutations.',
    lcshSubjects: [
      'Medicine, Ayurvedic — Early works to 1800',
      'Surgery — India — History',
      'Human anatomy — Early works to 1800',
      'Ophthalmology — India — Early works to 1800',
      'Toxicology — India — History',
      'Surgical instruments and apparatus — History',
      'Plastic surgery — History',
    ],
    iksKeywords: [
      'Śalya-tantra',
      'Śārīrasthāna',
      'Marma-śārīra (107 Vital Points)',
      'Śavacchedana (Dissection)',
      'Sirā & Dhamanī',
      'Cikitsāsthāna',
      'Kalpasthāna',
      'Uttaratantra',
      'Kṣārasūtra',
      'Aśmarī (Lithotomy)',
      'Agada-tantra (Toxicology)',
      'Pañcakarma & Basti',
      'Rasāyana & Soma',
      'Śālākya-tantra',
      'Liṅganāśa (Cataract)',
      'Tantrayukti',
      'Yantra & Śastra',
      'Nāsāsandhāna',
    ],
    criticalEdition: {
      editors: 'Vaidya Jādavji Trikamji Ācārya & Nārāyaṇ Rām Ācārya (with Dalhaṇa’s Nibandhasaṅgraha & Kaviraj Kunja Lal Bhishagratna English Trans.)',
      publisher: 'Nirnaya Sagar Press / Chaukhambha Orientalia (124-Chapter Multilingual Digital Corpus)',
      place: 'Mumbai / Varanasi',
      year: 1938,
      pages: '24 + 824 pp. (Digital Corpus: Śārīrasthāna Ch. 1–10, Cikitsāsthāna Ch. 1–40, Kalpasthāna Ch. 1–8 & Uttaratantra Ch. 1–66 · 5,682 Units)',
    },
    fullTextBook: {
      url: '/assets/aistudio/susruta_samhita_corpus.txt',
      editionTitle: 'Suśruta Saṁhitā — Complete Śārīrasthāna, Cikitsāsthāna, Kalpasthāna & Uttaratantra (124 Chapters · Multilingual Anuvāda)',
      publicationInfo:
        'Śārīrasthāna (10 ch. · 441 units) · Cikitsāsthāna (40 ch. · 2,032 units) · Kalpasthāna (8 ch. · 555 units) · Uttaratantra (66 ch. · 2,654 units) — 124 complete Adhyāyas (5,682 verses/units) with original Sanskrit Devanāgarī, automatic IAST transliteration, English translation (default), and on-demand Bengali, Hindi, and multilingual Anuvāda.',
      languageLabel: 'Sanskrit (Devanāgarī) · IAST · English (Default) · Bengali / Hindi / Any Language Anuvāda',
      sizeLabel: '5.35 MB',
      lineCount: 33884,
      isDevanagariPrimary: true,
      sections: [
        {
          label: 'Śārīrasthāna I — Sāṅkhya Cosmogony, Embryology, Organogenesis & Prakṛti (Sa. Ch. 1–4)',
          marker: '=== SARIRASTHANA — ADHYAYA 1 ===',
          lineHint: 4,
        },
        {
          label: 'Śārīrasthāna II — 300 Bones, Cadaveric Dissection & 107 Vital Marmas (Sa. Ch. 5–6)',
          marker: '=== SARIRASTHANA — ADHYAYA 5 ===',
          lineHint: 896,
        },
        {
          label: 'Śārīrasthāna III — 700 Sirās, Venesection, 24 Dhamanīs & Antenatal/Pediatric Care (Sa. Ch. 7–10)',
          marker: '=== SARIRASTHANA — ADHYAYA 7 ===',
          lineHint: 1288,
        },
        {
          label: 'Cikitsāsthāna I — 60 Wound Procedures, Trauma, Fractures & Vāta Disorders (Ci. Ch. 1–6)',
          marker: '=== CIKITSASTHANA — ADHYAYA 1 ===',
          lineHint: 1848,
        },
        {
          label: 'Cikitsāsthāna II — Lithotomy (Aśmarī), Fistula-in-Ano, Kuṣṭha & Diabetes (Ci. Ch. 7–13)',
          marker: '=== CIKITSASTHANA — ADHYAYA 7 ===',
          lineHint: 4309,
        },
        {
          label: 'Cikitsāsthāna III — Ascites, Obstructed Labor, Abscesses, Kṣārasūtra & Oral Surgery (Ci. Ch. 14–23)',
          marker: '=== CIKITSASTHANA — ADHYAYA 14 ===',
          lineHint: 5812,
        },
        {
          label: 'Cikitsāsthāna IV — Prophylaxis, Vājīkaraṇa, Rasāyana & Soma Rejuvenation (Ci. Ch. 24–30)',
          marker: '=== CIKITSASTHANA — ADHYAYA 24 ===',
          lineHint: 8586,
        },
        {
          label: 'Cikitsāsthāna V — Oleation, Sudation, Emesis, Purgation, Basti Engineering & Nasya (Ci. Ch. 31–40)',
          marker: '=== CIKITSASTHANA — ADHYAYA 31 ===',
          lineHint: 10595,
        },
        {
          label: 'Kalpasthāna I — Royal Food Protection, Inanimate Plant/Mineral & Animate Poisons (Ka. Ch. 1–3)',
          marker: '=== KALPASTHANA — ADHYAYA 1 ===',
          lineHint: 14191,
        },
        {
          label: 'Kalpasthāna II — Snakebite Taxonomy, 7 Envenomation Stages, Antidotes, Rabies & Insects (Ka. Ch. 4–8)',
          marker: '=== KALPASTHANA — ADHYAYA 4 ===',
          lineHint: 15308,
        },
        {
          label: 'Uttaratantra I — Śālākya-tantra: Ophthalmology, Ocular Surgery & Cataract Couching (Ut. Ch. 1–19)',
          marker: '=== UTTARATANTRA — ADHYAYA 1 ===',
          lineHint: 17560,
        },
        {
          label: 'Uttaratantra II — ENT, Cranial Disorders, Pediatrics (Kaumārabhṛtya) & Gynecology (Ut. Ch. 20–38)',
          marker: '=== UTTARATANTRA — ADHYAYA 20 ===',
          lineHint: 21274,
        },
        {
          label: 'Uttaratantra III — Kāyacikitsā: Fevers, GI, Cardiac, Respiratory & Urological Medicine (Ut. Ch. 39–59)',
          marker: '=== UTTARATANTRA — ADHYAYA 39 ===',
          lineHint: 23691,
        },
        {
          label: 'Uttaratantra IV — Bhūtavidyā, 63 Tastes, Svasthavṛtta, 32 Tantrayuktis & 62 Doṣas (Ut. Ch. 60–66)',
          marker: '=== UTTARATANTRA — ADHYAYA 60 ===',
          lineHint: 32095,
        },
      ],
    },
    folios: [
      {
        folioRef: 'Sūtrasthāna 7.3–4',
        sectionTitle: 'Taxonomy of Blunt Surgical Instruments (Yantra)',
        devanagari: 'यन्त्रशतमेकोत्तरम् । अत्र हस्तमेव प्रधानतमं यन्त्राणामवगच्छ ।\nतद्यथा — स्वस्तिकयन्त्राणि, सन्दंशयन्त्राणि, तालयन्त्राणि, नाडीयन्त्राणि, शलाकायन्त्राणि, उपयन्त्राणि चेति ॥',
        iast: 'yantraśatam ekottaram | atra hastam eva pradhānatamaṁ yantrāṇām avagaccha |\ntadyathā — svastikayantrāṇi, sandaṁśayantrāṇi, tālayantrāṇi, nāḍīyantrāṇi, śalākāyantrāṇi, upayantrāṇi ceti ||',
        translation:
          'Blunt instruments number one hundred and one; among these, recognize the surgeon’s hand itself as the foremost instrument. They fall into six classes: cruciform forceps (svastika), pincers (sandaṁśa), spoon-probes (tāla), tubular endoscopes (nāḍī), rods (śalākā), and accessory tools (upayantra).',
        technicalNote:
          'Classifies instruments biomechanically by leverage and jaw geometry, often modeled on animal mandibles (e.g., siṁhamukha, kaṅkamukha) to optimize grip during foreign-body extraction.',
      },
      {
        folioRef: 'Cikitsāsthāna 17.29–31',
        sectionTitle: 'Medicated Alkaline-Thread Surgery for Sinus Tracts (Kṣārasūtra)',
        devanagari: 'कृशदुर्बलभीरूणां नाडी मर्माश्रिता च या।\nक्षारसूत्रेण तां च्छिन्द्यान्न तु शस्त्रेण बुद्धिमान्॥\nएषण्या गतिमन्विष्य क्षारसूत्रानुसारिणीम्।\nसूचीं निदध्याद्गत्यन्ते ततोन्नम्याशु निर्हरेत्॥\nसूत्रस्यान्तं समानीय गाढं बन्धं समाचरेत्।\nततः क्षारबलं वीक्ष्य सूत्रमन्यत् प्रवेशयेत्॥',
        iast: 'kṛśadurbalabhīrūṇāṁ nāḍī marmāśritā ca yā |\nkṣārasūtreṇa tāṁ cchindyān na tu śastreṇa buddhimān ||\neṣaṇyā gatim anviṣya kṣārasūtrānusāriṇīm |\nsūcīṁ nidadhyād gatyante tatonnamyāśu nirharet ||\nsūtrasyāntaṁ samānīya gāḍhaṁ bandhaṁ samācaret |\ntataḥ kṣārabalaṁ vīkṣya sūtram anyat praveśayet ||',
        translation:
          'In emaciated, weak, or timid patients, or when a sinus tract lies situated upon a vital spot (marman), the wise surgeon should divide it using a medicated alkaline thread (kṣārasūtra) rather than a knife. Having mapped the tract with a probe, he passes a needle threaded with the alkaline ligature to its terminus, elevates and extracts it, draws both ends together into a firm knot, and periodically replaces the thread according to alkaline potency.',
        technicalNote:
          'Foundational operative description of the medicated cutting seton (kṣārasūtra), combining chemical cauterization, progressive mechanical cutting, and simultaneous tissue healing; still clinically validated for complex fistula-in-ano.',
      },
      {
        folioRef: 'Kalpasthāna 7.43–45',
        sectionTitle: 'Clinical Pathophysiology of Rabies & Venomous Animal Bites (Alarka-viṣa)',
        devanagari: 'श्वशृगालतरक्ष्वृक्षव्याघ्रादीनां यदाअनिलः।\nश्लेष्मप्रदुष्टो मुष्णाति संज्ञां संज्ञावहाश्रितः॥\nतदा प्रस्रस्तलाङ्गूलहनुस्कन्धोअतिलालवान्।\nअत्यर्थबधिरोअन्धश्च सोअन्योन्यमभिधावति॥\nतेनोन्मत्तेन दष्टस्य दंष्ट्रिणा सविषेण तु।\nसुप्तता जायते दंशे कृष्णं चातिस्रवत्यसृक्॥',
        iast: 'śvaśṛgālatarakṣvṛkṣavyāghrādīnāṁ yadā anilaḥ |\nśleṣmapraduṣṭo muṣṇāti saṁjñāṁ saṁjñāvahāśritaḥ ||\ntadā prasrastalāṅgūlahanuskandho atilālavān |\natyarthabadhiro andhaś ca so anyonyam abhidhāvati ||\ntenonmattena daṣṭasya daṁṣṭriṇā saviṣeṇa tu |\nsuptatā jāyate daṁśe kṛṣṇaṁ cātisravaty asṛk ||',
        translation:
          'When vāyu vitiated by kapha lodges in the consciousness-carrying channels (saṁjñāvaha-srotas) of dogs, jackals, hyenas, bears, or tigers, depriving them of awareness, the afflicted animal exhibits drooping tail, jaw, and shoulders, profuse salivation, deafness, and blindness, running wildly at others. In a person bitten by such a rabid animal, numbness develops at the wound accompanied by profuse dark bleeding.',
        technicalNote:
          'Early systematic neuro-toxicological description of canine/wildlife rabies (alarka-viṣa) and subsequent hydrophobia (jalatrāsa) in Kalpasthāna Chapter 7 (Mūṣika-kalpa).',
      },
      {
        folioRef: 'Uttaratantra 17.57',
        sectionTitle: 'Operative Positioning for Cataract Couching (Liṅganāśa-vedhana)',
        devanagari: 'स्निग्धस्विन्नस्य तस्याथ काले नात्युष्णशीतले।\nयन्त्रितस्योपविष्टस्य स्वां नासां पश्यतः समम्॥',
        iast: 'snigdhasvinnasya tasyātha kāle nātyuṣṇaśītale |\nyantritasyopaviṣṭasya svāṁ nāsāṁ paśyataḥ samam ||',
        translation:
          'Then, when the patient has been properly oleated and fomented, in a season neither excessively hot nor cold, seated steadily and restrained while gazing evenly at the tip of his own nose, the ophthalmic surgeon introduces the yavamukhī śalākā needle.',
        technicalNote:
          'Key procedural verse from Uttaratantra Chapter 17 (Dṛṣṭigataroga-pratiṣedha), the earliest surviving clinical manual of extracapsular cataract couching with exact anatomical landmarks (daivakṛta-chidra) and post-operative bandaging.',
      },
      {
        folioRef: 'Uttaratantra 65.3',
        sectionTitle: 'The Thirty-Two Methodological Devices of Scientific Treatises (Tantrayukti)',
        devanagari: 'द्वात्रिंशत्ततन्त्रयुक्तयो भवन्ति शास्त्रे।\nतद्यथा अधिकरणं, योगः, पदार्थः, हेत्वर्थः, उद्देशः, निर्देशः, उपदेशः, अपदेशः, प्रदेशः, अतिदेशः, अपवर्जः, वाक्यशेषः, अर्थापत्तिः, विपर्ययः, प्रसङ्गः, एकान्तः, अनेकान्तः, पूर्वपक्षः, निर्णयः, अनुमतं, विधानम्, अनागतावेक्षणम्, अतिक्रान्तावेक्षणम्, संशयः, व्याख्यानं, स्वसंज्ञा, निर्वचनं, निदर्शनं, नियोगः, विकल्पः, समुच्चयः, ऊह्यम्, इति॥',
        iast: 'dvātriṁśattatantrayuktayo bhavanti śāstre |\ntadyathā adhikaraṇaṁ, yogaḥ, padārthaḥ, hetvarthaḥ, uddeśaḥ, nirdeśaḥ, upadeśaḥ, apadeśaḥ, pradeśaḥ, atideśaḥ, apavarjaḥ, vākyaśeṣaḥ, arthāpattiḥ, viparyayaḥ, prasaṅgaḥ, ekāntaḥ, anekāntaḥ, pūrvapakṣaḥ, nirṇayaḥ, anumataṁ, vidhānam, anāgatāvekṣaṇam, atikrāntāvekṣaṇam, saṁśayaḥ, vyākhyānaṁ, svasaṁjñā, nirvacanaṁ, nidarśanaṁ, niyogaḥ, vikalpaḥ, samuccayaḥ, ūhyam, iti ||',
        translation:
          'There are thirty-two technical devices (tantrayuktis) in scientific treatises: topic (adhikaraṇa), syntactical connection (yoga), textual meaning (padārtha), implication of cause (hetvartha), concise statement (uddeśa), elaboration (nirdeśa), authoritative instruction (upadeśa), citation of reason (apadeśa), partial reference (pradeśa), analogy/extension (atideśa), exception (apavarja), elliptical completion (vākyaśeṣa), presumption (arthāpatti), contrariety (viparyaya), contextual restatement (prasaṅga), categorical rule (ekānta), non-categorical statement (anekānta), prima facie objection (pūrvapakṣa), settled conclusion (nirṇaya), tacit approval (anumata), orderly arrangement (vidhānam), forward cross-reference (anāgatāvekṣaṇa), backward cross-reference (atikrāntāvekṣaṇa), doubt (saṁśaya), commentary (vyākhyāna), technical nomenclature (svasaṁjñā), etymological definition (nirvacana), illustration (nidarśana), injunction (niyoga), option (vikalpa), conjunction (samuccaya), and reasoned inference (ūhya).',
        technicalNote:
          'Canonical enumeration of the 32 formal hermeneutic and scientific-writing tools shared across Kauṭilya’s Arthaśāstra, Caraka Saṁhitā, and Suśruta Saṁhitā.',
      },
    ],
    datestamp: '2026-12-05',
  },
  {
    id: 'iks-rasarnava',
    accessionNumber: 'IKS.ACC.1100.03',
    titleIast: 'Rasārṇava',
    titleDevanagari: 'रसार्णवः',
    titleEnglish: 'Ocean of Mercury and Mineral Chemistry',
    subtitle: 'Laboratory apparatus (yantra), metallurgical crucibles, and flame-color analytical assays',
    discipline: 'rasayana',
    disciplineLabel: 'Rasāyana & Dhātuvāda',
    disciplineSanskrit: 'रसायन एवं धातुवाद',
    author: 'Anonymous Śaiva Rasāyana School',
    authorSortName: 'Anonymous (Rasārṇava)',
    authorDates: 'fl. 11th–12th century CE',
    authorViaf: 'https://viaf.org/viaf/178655712',
    authorWikidata: 'https://www.wikidata.org/wiki/Q109572496',
    dateLabel: 'c. 1100 CE',
    yearNumeric: 1100,
    era: 'Medieval & Kerala Period',
    provenanceRegion: 'Deccan & Central India',
    schoolTradition: 'Rasaśāstra / Dhātuvāda Laboratory Tradition',
    holdingInstitution: 'Asiatic Society of Bengal, Kolkata (Bibliotheca Indica MS Witness)',
    identifiers: {
      ark: 'ark:/82410/iks-rasarnava',
      doi: '10.5281/iks.bvk.1100.03',
      oaiId: 'oai:bharatiyavijnanakosa.iks-archive.org:iks-rasarnava',
      wikidataQid: 'Q109572496',
      ddc: '540.112',
      udc: '669:54(540)"11"',
    },
    witness: {
      material: 'Handmade Sāñcī Paper',
      script: 'Devanāgarī',
      languageIso: 'sa',
      folioCount: 94,
      dimensionsCm: '26.5 × 11.8 cm',
      conditionNote: 'Eighteen paṭalas preserved in black iron-gall ink with rubricated yantra headings.',
      license: 'CC BY-SA 4.0',
      licenseUrl: 'https://creativecommons.org/licenses/by-sa/4.0/',
    },
    imageUrl: '/src/assets/images/folio_rasarnava_metallurgy_1796046348615.jpg',
    imageCaption: 'Plate 03 — Clay distillation retorts, refractory crucibles (mūṣā), and mineral specimens studied in Rasaśāstra.',
    diagramType: 'distillation-retort',
    abstract:
      'Edited notably by Acharya Prafulla Chandra Ray in his landmark History of Hindu Chemistry, the Rasārṇava codifies mineral chemistry, metal extraction, furnace architecture, and laboratory glassware/earthenware apparatus (dolā-yantra, pātana-yantra, koṣṭhī-yantra). It contains the earliest explicit descriptions of diagnostic flame coloration for metals and downward thermal distillation of metallic zinc (rasaka-sattva).',
    scientificSignificance:
      'Corresponds directly to archaeological zinc-smelting retorts excavated at Zawar (Rajasthan) and documents qualitative flame spectroscopy centuries before modern analytical chemistry.',
    lcshSubjects: [
      'Alchemy — India — Early works to 1800',
      'Chemistry — India — History',
      'Metallurgy — India — History',
      'Zinc — Metallurgy — History',
    ],
    iksKeywords: ['Rasaśāstra', 'Pātana-yantra', 'Flame test', 'Zinc distillation', 'Mūṣā crucible', 'Koṣṭhī furnace'],
    criticalEdition: {
      editors: 'Prafulla Chandra Ray & Harishchandra Kaviratna',
      publisher: 'Asiatic Society of Bengal (Bibliotheca Indica)',
      place: 'Calcutta',
      year: 1910,
      pages: 'x + 436 pp.',
    },
    folios: [
      {
        folioRef: 'Paṭala 4.49–51',
        sectionTitle: 'Diagnostic Flame-Color Assay of Metals',
        devanagari: 'आवर्तमाने कनके पीता तारसमे सिता ।\nशुल्वे नीलनिभा तीक्ष्णे कृष्णवर्णा सुरेश्वरि ।\nवङ्गे ज्वाला कपोताभा नागे मलिनधूम्रका ॥',
        iast: 'āvartamāne kanake pītā tārasame sitā |\nśulve nīlanibhā tīkṣṇe kṛṣṇavarṇā sureśvari |\nvaṅge jvālā kapotābhā nāge malinadhūmrakā ||',
        translation:
          'When melted in the crucible, gold gives a yellow flame, silver a bright white flame, copper a distinct blue-green flame, iron a dark-tinged flame, tin a pigeon-grey flame, and lead a dull smoky flame.',
        technicalNote:
          'Records empirical atomic-emission flame coloration (e.g., Cu²⁺ blue-green emission) as a reproducible metallurgical purity and ore-identification assay.',
      },
      {
        folioRef: 'Paṭala 7.37–38',
        sectionTitle: 'Extraction of Metallic Essence from Calamine (Rasaka)',
        devanagari: 'रसकं चूर्णितं कृत्वा लाक्षागुडसमायुतम् ।\nवृन्ताकमूषिकायां तु निरुद्ध्य ध्मामयेत् सुधीः ।\nवङ्गाभं पतते सत्त्वं समादाय नियोजयेत् ॥',
        iast: 'rasakaṁ cūrṇitaṁ kṛtvā lākṣāguḍasamāyutam |\nvṛntākamūṣikāyāṁ tu niruddhya dhmāmayet sudhīḥ |\nvaṅgābhaṁ patate sattvaṁ samādāya niyojayet ||',
        translation:
          'Powdered calamine ore (rasaka) mixed with lac, jaggery, and organic carbonaceous reducers is sealed within an aubergine-shaped retort (vṛntākamūṣā) and heated intensely; a bright tin-like metallic essence distills downward for collection.',
        technicalNote:
          'Because zinc boils at 907 °C (below its 1000 °C smelting reduction temperature), sealing the charge in an inverted brinjal-shaped retort prevents re-oxidation and condenses zinc vapor downward.',
      },
    ],
    datestamp: '2026-10-16',
  },
  {
    id: 'iks-samarangana-sutradhara',
    accessionNumber: 'IKS.ACC.1030.04',
    titleIast: 'Samarāṅgaṇasūtradhāra',
    titleDevanagari: 'समराङ्गणसूत्रधारः',
    titleEnglish: 'Architect of the Arena of Human Habitation',
    subtitle: 'Encyclopedic treatise on urban planning, temple geometry, acoustics, and mechanical automata (Yantravidhāna)',
    discipline: 'silpa-yantra',
    disciplineLabel: 'Śilpa, Vāstu & Yantra',
    disciplineSanskrit: 'शिल्प, वास्तु एवं यन्त्र',
    author: 'Mahārājādhirāja Bhojadeva of Dhārā',
    authorSortName: 'Bhojadeva',
    authorDates: 'r. 1010–1055 CE',
    authorViaf: 'https://viaf.org/viaf/77125008',
    authorWikidata: 'https://www.wikidata.org/wiki/Q771535',
    dateLabel: 'c. 1030 CE',
    yearNumeric: 1030,
    era: 'Medieval & Kerala Period',
    provenanceRegion: 'Dhārā, Mālava (Madhya Pradesh)',
    schoolTradition: 'Nāgara Vāstuśāstra & Yantraśāstra',
    holdingInstitution: 'Oriental Institute, Maharaja Sayajirao University of Baroda (Gaekwad’s Oriental Series)',
    identifiers: {
      ark: 'ark:/82410/iks-samarangana-sutradhara',
      doi: '10.5281/iks.bvk.1030.04',
      oaiId: 'oai:bharatiyavijnanakosa.iks-archive.org:iks-samarangana-sutradhara',
      wikidataQid: 'Q7408857',
      ddc: '720.954',
      udc: '72:621(540)"10"',
    },
    witness: {
      material: 'Handmade Sāñcī Paper',
      script: 'Devanāgarī',
      languageIso: 'sa',
      folioCount: 214,
      dimensionsCm: '29.4 × 13.2 cm',
      conditionNote: '83 chapters covering site surveying, residential & temple architecture, painting, and Chapter 31 Yantravidhāna.',
      license: 'CC BY-SA 4.0',
      licenseUrl: 'https://creativecommons.org/licenses/by-sa/4.0/',
    },
    imageUrl: '/src/assets/images/folio_samarangana_architecture_1796046350507.jpg',
    imageCaption: 'Plate 04 — Vāstu Puruṣa Maṇḍala proportional planning grid, elevation geometry, and brass gnomon sundial.',
    diagramType: 'vastu-mandala',
    abstract:
      'Attributed to the Paramāra polymath King Bhoja of Dhārā, the Samarāṅgaṇasūtradhāra synthesizes classical North Indian civic planning, structural masonry, proportion theory (tālamāna), and mechanical engineering. Its celebrated thirty-first chapter (Yantravidhāna) defines machines as systems that harness natural forces (earth, water, fire, air, and elastic tension) for controlled, repeatable motion.',
    scientificSignificance:
      'Articulates twenty design criteria (yantraguṇa) for mechanical engineering—including friction minimization, steady torque, concealment of linkage, durability, and low acoustic noise.',
    lcshSubjects: [
      'Architecture, Hindu — Early works to 1800',
      'Mechanical engineering — India — History',
      'City planning — India — History',
      'Automata — Early works to 1800',
    ],
    iksKeywords: ['Vāstuśāstra', 'Yantravidhāna', 'Vāstu Puruṣa Maṇḍala', 'Hydraulic automata', 'Structural proportion'],
    criticalEdition: {
      editors: 'T. Gaṇapati Śāstrī (Revised by V. S. Agrawala)',
      publisher: 'Oriental Institute (Gaekwad’s Oriental Series Nos. 25 & 32)',
      place: 'Baroda',
      year: 1966,
      pages: 'xl + 662 pp.',
    },
    folios: [
      {
        folioRef: 'Adhyāya 31.3–4',
        sectionTitle: 'Definition of a Machine (Yantra) and Control of Physical Forces',
        devanagari: 'यदृच्छया प्रवृत्तानि भूतानि स्वेन वर्त्मना ।\nनियम्यास्मिन् नयति यत् तद्यन्त्रमिति कीर्तितम् ॥',
        iast: 'yadṛcchayā pravṛttāni bhūtāni svena vartmanā |\nniyamyāsmin nayati yat tad yantram iti kīrtitam ||',
        translation:
          'That device which regulates physical elements moving spontaneously along their natural paths and channels them into a directed, purposeful trajectory is termed a machine (yantra).',
        technicalNote:
          'Frames mechanical engineering conceptually around constrained energy transformation—channeling gravity, hydrostatic head, thermal convection, and elasticity.',
      },
      {
        folioRef: 'Adhyāya 31.45–47',
        sectionTitle: 'Engineering Quality Criteria (Yantraguṇa)',
        devanagari: 'यथावद्बीजसंयोगः सौश्लिष्ट्यं श्लक्ष्णतापि च ।\nअलक्षता निर्वहणं लघुत्वं शब्दहीनता ॥',
        iast: 'yathāvad bījasaṁyogaḥ sauśliṣṭyaṁ ślakṣṇatāpi ca |\nalakṣatā nirvahaṇaṁ laghutvaṁ śabdahīnatā ||',
        translation:
          'Proper coupling of the prime mover (bīja), tight precision of joints, smooth surface finish, concealed mechanism, operational reliability, lightness of construction, and quietness of operation.',
        technicalNote:
          'Enumerates formal mechanical evaluation metrics closely analogous to modern tribology, kinematic reliability, and tolerance specifications.',
      },
    ],
    datestamp: '2026-10-18',
  },
  {
    id: 'iks-baudhayana-sulbasutra',
    accessionNumber: 'IKS.ACC.0700B.05',
    titleIast: 'Baudhāyana Śulbasūtra',
    titleDevanagari: 'बौधायनशुल्वसूत्रम्',
    titleEnglish: 'Cord-Geometry Manual of Baudhāyana',
    subtitle: 'Earliest explicit statement of the rectangular diagonal theorem and high-precision √2 rational expansion',
    discipline: 'ganita-jyotisa',
    disciplineLabel: 'Gaṇita & Jyotiṣa',
    disciplineSanskrit: 'गणित एवं ज्योतिष',
    author: 'Baudhāyana',
    authorSortName: 'Baudhāyana',
    authorDates: 'fl. c. 800–600 BCE',
    authorViaf: 'https://viaf.org/viaf/53129795',
    authorWikidata: 'https://www.wikidata.org/wiki/Q367236',
    dateLabel: 'c. 800–600 BCE',
    yearNumeric: -700,
    era: 'Vedic & Sūtra Period',
    provenanceRegion: 'Kuru–Pañcāla Region, Northern India',
    schoolTradition: 'Taittirīya Śākhā (Kṛṣṇa Yajurveda)',
    holdingInstitution: 'Bhandarkar Oriental Research Institute (BORI), Pune',
    identifiers: {
      ark: 'ark:/82410/iks-baudhayana-sulbasutra',
      doi: '10.5281/iks.bvk.0700b.05',
      oaiId: 'oai:bharatiyavijnanakosa.iks-archive.org:iks-baudhayana-sulbasutra',
      wikidataQid: 'Q811157',
      ddc: '516.00954',
      udc: '514(540)"-07"',
    },
    witness: {
      material: 'Palm-leaf (Tālapatra)',
      script: 'Grantha',
      languageIso: 'sa',
      folioCount: 36,
      dimensionsCm: '38.0 × 4.2 cm',
      conditionNote: 'Preserved with Dvārakānātha Yajvan’s Śulbadīpikā geometric commentary.',
      license: 'CC BY-SA 4.0',
      licenseUrl: 'https://creativecommons.org/licenses/by-sa/4.0/',
    },
    imageUrl: '/src/assets/images/folio_sulbasutra_geometry_1796046334092.jpg',
    imageCaption: 'Plate 05 — Geometric altar-grid and diagonal cord-measurement folio from the Vedic Śulbasūtra corpus.',
    diagramType: 'sulba-sqrt2',
    abstract:
      'Forming the geometric appendix to the Baudhāyana Śrautasūtra, this treatise codifies compass-and-cord (śulba) constructions for area-preserving transformations between squares, rectangles, trapezia, and circles. It provides a general verbal formulation of the Pythagorean theorem and a remarkably accurate series approximation for the diagonal of a unit square (√2).',
    scientificSignificance:
      'Demonstrates deductive geometric transformations of equal area and computes √2 to five decimal places (1.41421568...) centuries before Euclidean axiomatics.',
    lcshSubjects: [
      'Geometry — Early works to 1800',
      'Mathematics, Hindu — Early works to 1800',
      'Pythagorean theorem — History',
      'Sulbasutras — Criticism, interpretation, etc.',
    ],
    iksKeywords: ['Śulbasūtra', 'Cord geometry', 'Diagonal theorem', 'Square root of two', 'Area conservation'],
    criticalEdition: {
      editors: 'S. N. Sen & A. K. Bag',
      publisher: 'Indian National Science Academy',
      place: 'New Delhi',
      year: 1983,
      pages: 'viii + 293 pp.',
    },
    folios: [
      {
        folioRef: 'Śulbasūtra 1.12',
        sectionTitle: 'The Diagonal Theorem of the Rectangle',
        devanagari: 'दीर्घचतुरस्रस्याक्ष्णया रज्जुः पार्श्वमानी तिर्यङ्मानी च यत्पृथग्भूते कुरुतस्तदुभयं करोति ॥',
        iast: 'dīrghacaturasrasyākṣṇayā rajjuḥ pārśvamānī tiryaṅmānī ca yat pṛthagbhūte kurutas tad ubhayaṁ karoti ||',
        translation:
          'The cord stretched across the diagonal of a rectangle produces an area equal to the sum of the areas produced separately by its horizontal and vertical sides.',
        technicalNote:
          'States the general relation d² = a² + b² directly in terms of geometric areas generated by lengths, accompanied by integer triples (3,4,5), (5,12,13), (8,15,17), and (12,35,37).',
      },
      {
        folioRef: 'Śulbasūtra 2.12',
        sectionTitle: 'Rational Expansion of √2 (Dvikaraṇī)',
        devanagari: 'प्रमाणं तृतीयेन वर्धयेत्तच्च चतुर्थेनात्मचतुस्त्रिंशोनेन सविशेषः ॥',
        iast: 'pramāṇaṁ tṛtīyena vardhayet tac ca caturthenātmacatustriṁśonena saviśeṣaḥ ||',
        translation:
          'Increase the unit measure by its third, and this third by its own fourth, less the thirty-fourth part of that fourth; this value is the diagonal with a slight excess (saviśeṣa).',
        technicalNote:
          'Computes 1 + 1/3 + 1/(3·4) − 1/(3·4·34) = 577/408 ≈ 1.414215686, differing from √2 (1.414213562) by only 2.12 × 10⁻⁶.',
      },
    ],
    datestamp: '2026-10-19',
  },
  {
    id: 'iks-lilavati-1150',
    accessionNumber: 'IKS.ACC.1150.06',
    titleIast: 'Līlāvatī',
    titleDevanagari: 'लीलावती',
    titleEnglish: 'Bhāskarācārya’s Treatise on Arithmetic, Mensuration, and Combinatorics',
    subtitle: 'Poetic problem-solving pedagogy covering zero operations, quadratic methods, and aṅkapāśa combinatorics',
    discipline: 'ganita-jyotisa',
    disciplineLabel: 'Gaṇita & Jyotiṣa',
    disciplineSanskrit: 'गणित एवं ज्योतिष',
    author: 'Bhāskarācārya II (Bhāskara II)',
    authorSortName: 'Bhāskara II',
    authorDates: '1114–1185 CE',
    authorViaf: 'https://viaf.org/viaf/24614672',
    authorWikidata: 'https://www.wikidata.org/wiki/Q205545',
    dateLabel: '1150 CE',
    yearNumeric: 1150,
    era: 'Medieval & Kerala Period',
    provenanceRegion: 'Vijjaḍaviḍa / Ujjayinī Observatory',
    schoolTradition: 'Siddhāntaśiromaṇi Mathematical Tradition',
    holdingInstitution: 'Sarasvati Bhavana Library, Sampurnanand Sanskrit University, Varanasi',
    identifiers: {
      ark: 'ark:/82410/iks-lilavati-1150',
      doi: '10.5281/iks.bvk.1150.06',
      oaiId: 'oai:bharatiyavijnanakosa.iks-archive.org:iks-lilavati-1150',
      wikidataQid: 'Q1656510',
      ddc: '513.0954',
      udc: '511(540)"11"',
    },
    witness: {
      material: 'Handmade Sāñcī Paper',
      script: 'Devanāgarī',
      languageIso: 'sa',
      folioCount: 78,
      dimensionsCm: '24.8 × 11.0 cm',
      conditionNote:
        'Complete classical Sanskrit text digitized from Paṇḍitakulapati Śrī Jīvānanda Vidyāsāgara Bhaṭṭācārya’s 3rd Edition (Nārāyaṇa Press, Calcutta, 1890).',
      license: 'CC BY-SA 4.0',
      licenseUrl: 'https://creativecommons.org/licenses/by-sa/4.0/',
    },
    imageUrl: '/src/assets/images/folio_aryabhatiya_math_1796046320870.jpg',
    imageCaption: 'Plate 06 — Folio from the Siddhāntaśiromaṇi mathematical lineage illustrating geometric and algorithmic calculation.',
    diagramType: 'sine-chord',
    abstract:
      'The first volume of Bhāskara II’s monumental Siddhāntaśiromaṇi (1150 CE), Līlāvatī served for seven centuries as the premier mathematics textbook across South Asia. This record includes the complete digitized Sanskrit full text of the 1890 Calcutta 3rd Edition edited by Paṇḍitakulapati Śrī Jīvānanda Vidyāsāgara Bhaṭṭācārya (Nārāyaṇa Press), covering decimal metrology up to 10¹⁷ (parārdha), eight arithmetic operations, fractions, zero and khahara, rule of three (trairāśika), progressions, plane and solid mensuration, shadow gnomon problems, kuṭṭaka indeterminate solvers, and combinatorics (aṅkapāśa).',
    scientificSignificance:
      'Demonstrates algorithmic pedagogy using real-world ecological and civic vignettes while establishing combinatorial formulas equivalent to n! and C(n, k) alongside cyclic indeterminate solvers.',
    lcshSubjects: [
      'Arithmetic — Early works to 1800',
      'Combinatorial analysis — History',
      'Mathematics, Hindu — Early works to 1800',
    ],
    iksKeywords: [
      'Siddhāntaśiromaṇi',
      'Jīvānanda Vidyāsāgara 1890',
      'Aṅkapāśa',
      'Khahara',
      'Trairāśika',
      'Kuṭṭaka',
      'Mensuration',
    ],
    criticalEdition: {
      editors: 'Paṇḍitakulapati Śrī Jīvānanda Vidyāsāgara Bhaṭṭācārya, B.A. (3rd Edition)',
      publisher: 'Nārāyaṇa Press (Printed by Śrī Rāmanārāyaṇa Pāla)',
      place: 'Calcutta (2 Ramanath Mazumdar Street)',
      year: 1890,
      pages: 'Complete Digitized Sanskrit Full Text (2,212 lines)',
    },
    folios: [
      {
        folioRef: 'Maṅgalācaraṇa 1 (1890 Ed.)',
        sectionTitle: 'Opening Invocation and Scope of Pāṭīgaṇita',
        devanagari:
          'प्रीतिं भक्तजनस्य यो जनयते विघ्नं विनिघ्नन् स्मृतस्तं वृन्दारकवृन्दवन्दितपदं नत्वा मतङ्गाननम् ।\nपाटीं सद्गणितस्य वच्मि चतुरप्रीतिप्रदां प्रस्फुटां सङ्क्षिप्ताक्षरकोमलामलपदैर्लालित्यलीलावतीम् ॥ १ ॥',
        iast: 'prītiṁ bhaktajanasya yo janayate vighnaṁ vinighnan smṛtas taṁ vṛndārakavṛndavanditapadaṁ natvā mataṅgānanam |\npāṭīṁ sadgaṇitasya vacmi caturaprītipradāṁ prasphuṭāṁ saṅkṣiptākṣarakomalāmalapadair lālityalīlāvatīm || 1 ||',
        translation:
          'Bowing to the elephant-faced Gaṇeśa whose feet are revered by the gods and who removes obstacles when remembered, I expound the clear, graceful algorithmic mathematics (pāṭīgaṇita) of Līlāvatī in concise, lucid, and melodious verses to delight the discerning.',
        technicalNote:
          'Opening stanza of the 1890 Calcutta 3rd Edition edited by Jīvānanda Vidyāsāgara Bhaṭṭācārya, introducing computational board arithmetic (pāṭī).',
      },
      {
        folioRef: 'Parikarmāṣṭaka 2–3 (1890 Ed.)',
        sectionTitle: 'Eighteen Decimal Place-Value Names up to Parārdha (10¹⁷)',
        devanagari:
          'एकदशशतसहस्रायुतलक्षप्रयुतकोटयः क्रमशः । अर्बुदमब्जं खर्वनिखर्वमहापद्मशङ्कवस्तस्मात् ॥ २ ॥\nजलधिश्चान्त्यं मध्यं परार्द्धमिति दशगुणोत्तराः संज्ञाः । सङ्ख्यायाः स्थानानां व्यवहारार्थं कृताः पूर्वैः ॥ ३ ॥',
        iast: 'ekadaśaśatasahasrāyutalakṣaprayutakoṭayaḥ kramaśaḥ | arbudam abjaṁ kharvanikharvamahāpadmaśaṅkavas tasmāt || 2 ||\njaladhiś cāntyaṁ madhyaṁ parārdham iti daśaguṇottarāḥ saṁjñāḥ | saṅkhyāyāḥ sthānānāṁ vyavahārārthaṁ kṛtāḥ pūrvaiḥ || 3 ||',
        translation:
          'Unit (10⁰), ten (10¹), hundred (10²), thousand (10³), ayuta (10⁴), lakṣa (10⁵), prayuta (10⁶), koṭi (10⁷), arbuda (10⁸), abja (10⁹), kharva (10¹⁰), nikharva (10¹¹), mahāpadma (10¹²), śaṅku (10¹³), jaladhi (10¹⁴), antya (10¹⁵), madhya (10¹⁶), and parārdha (10¹⁷)—these successive tenfold place-value names were established by earlier masters for computation.',
        technicalNote:
          'Codifies the standardized eighteen-place decimal positional nomenclature (daśaguṇottara-saṁjñā) enabling compact representation of astronomical magnitudes.',
      },
      {
        folioRef: 'Kṣetravyavahāra 153',
        sectionTitle: 'The Lotus in the Lake (Geometric Right-Triangle Problem)',
        devanagari: 'अस्ति स्तम्बेरमस्येव सरस्यमलवारिणि ।\nवितस्तिमात्रमुत्तुङ्गं कमलं सलिलादधः ।\nवातेन मन्दमाधूतं निमग्नं द्विकरे स्थले ।\nजलानां गाधतां ब्रूहि शीघ्रं गणितकोविद ॥',
        iast: 'asti stamberamasy eva sarasy amalavāriṇi |\nvitastimātram uttuṅgaṁ kamalaṁ salilād adhaḥ |\nvātena mandam ādhūtaṁ nimagnaṁ dvikare sthale |\njalānāṁ gādhatāṁ brūhi śīghraṁ gaṇitakovida ||',
        translation:
          'In a clear lake, the tip of a lotus bud rises half a cubit (one vitasti) above the water surface. Gently swayed by the breeze, it submerges at a point two cubits away from its initial upright position. O scholar of mathematics, tell swiftly the depth of the water!',
        technicalNote:
          'Models a submerged right triangle with legs d (depth) and 2, and hypotenuse d + 1/2: (d + 0.5)² = d² + 2² ⇒ d = 3.75 cubits.',
      },
    ],
    fullTextBook: {
      url: '/assets/aistudio/8345_f48cb8f0.txt',
      editionTitle: 'लीलावती (Līlāvatī) — 3rd Critical Print Edition',
      publicationInfo:
        'Edited by Paṇḍitakulapati Śrī Jīvānanda Vidyāsāgara Bhaṭṭācārya, B.A. · Nārāyaṇa Press, Calcutta (1890 CE)',
      languageLabel: 'Sanskrit (Devanāgarī)',
      sizeLabel: '215 KB · Complete Text',
      lineCount: 2212,
      isDevanagariPrimary: true,
      sections: [
        { label: 'मुखपृष्ठम् एवं मङ्गलाचरणम् (Title & Invocation)', marker: 'लीलावती।', lineHint: 1 },
        { label: 'परिभाषा — मानतौलानि (Metrology & Weights)', marker: 'वराटकानां', lineHint: 44 },
        { label: 'सङ्ख्यास्थानानि एवं सङ्कलितव्यवकलिते (Place Value & Addition)', marker: 'एकदशशतसहस्रायुत', lineHint: 77 },
        { label: 'गुणनप्रकारः (Multiplication Methods)', marker: 'गुणने करणसूत्रं', lineHint: 91 },
        { label: 'भागहारः (Division)', marker: 'भागहारे कारणसूत्रं', lineHint: 115 },
        { label: 'वर्गः एवं वर्गमूलम् (Squares & Square Roots)', marker: 'वर्गे करणसूत्रं', lineHint: 126 },
        { label: 'घनः एवं घनमूलम् (Cubes & Cube Roots)', marker: 'घने करणसूत्रं', lineHint: 158 },
        { label: 'भिन्नपरिकर्म्माष्टकम् (Operations on Fractions)', marker: 'इति भागजातिः', lineHint: 195 },
        { label: 'शून्यपरिकर्माष्टकम् (Arithmetic of Zero & Khahara)', marker: 'इति शून्यपरिकर्माष्टकम्', lineHint: 312 },
        { label: 'व्यस्तविधिः एवं प्रकीर्णकानि (Inversion & Miscellaneous)', marker: 'इति व्यस्तविधिः', lineHint: 330 },
        { label: 'त्रैराशिकम् (Rule of Three & Proportions)', marker: 'इति त्रैराशिकम्', lineHint: 590 },
        { label: 'मिश्रकव्यवहारः (Mixtures, Interest & Combinations)', marker: 'इति मिश्रकव्यवहारः', lineHint: 765 },
        { label: 'श्रेढीव्यवहारः (Arithmetic & Geometric Progressions)', marker: 'इति श्रेढीव्यवहारः', lineHint: 970 },
        { label: 'क्षेत्रव्यवहारः (Plane Geometry & Mensuration)', marker: 'क्षेत्रव्यवहारः', lineHint: 1080 },
        { label: 'खात-, चिति-, क्रकच-, राशिव्यवहाराः (Excavations, Masonry & Volume)', marker: 'इति खातव्यवहारः', lineHint: 1830 },
        { label: 'छायाधिकारः (Gnomon & Shadow Calculations)', marker: 'छायाधिकारः', lineHint: 1970 },
        { label: 'कुट्टकाध्यायः एवं अङ्कपाशः (Kuṭṭaka & Combinatorics)', marker: 'कुट्टकाध्यायः', lineHint: 2015 },
      ],
    },
    datestamp: '2026-11-30',
  },
  {
    id: 'iks-tantrasangraha-1501',
    accessionNumber: 'IKS.ACC.1501.07',
    titleIast: 'Tantrasaṅgraha',
    titleDevanagari: 'तन्त्रसङ्ग्रहः',
    titleEnglish: 'Compendium of Astronomical Systems of Nīlakaṇṭha Somayājī',
    subtitle: 'Kerala School infinite series for π and arctangent, and revised planetary heliocentric-like kinematics',
    discipline: 'ganita-jyotisa',
    disciplineLabel: 'Gaṇita & Jyotiṣa',
    disciplineSanskrit: 'गणित एवं ज्योतिष',
    author: 'Nīlakaṇṭha Somayājī',
    authorSortName: 'Nīlakaṇṭha Somayājī',
    authorDates: '1444–1544 CE',
    authorViaf: 'https://viaf.org/viaf/56674568',
    authorWikidata: 'https://www.wikidata.org/wiki/Q735664',
    dateLabel: '1501 CE',
    yearNumeric: 1501,
    era: 'Medieval & Kerala Period',
    provenanceRegion: 'Trikkantiyur, Malabar (Kerala)',
    schoolTradition: 'Kerala School of Astronomy and Mathematics (Mādhava Lineage)',
    holdingInstitution: 'Adyar Library and Research Centre, Chennai (Palm-Leaf MS Series)',
    identifiers: {
      ark: 'ark:/82410/iks-tantrasangraha-1501',
      doi: '10.5281/iks.bvk.1501.07',
      oaiId: 'oai:bharatiyavijnanakosa.iks-archive.org:iks-tantrasangraha-1501',
      wikidataQid: 'Q2587059',
      ddc: '521.0954',
      udc: '521.3(540)"15"',
    },
    witness: {
      material: 'Palm-leaf (Tālapatra)',
      script: 'Malayāḷam',
      languageIso: 'sa',
      folioCount: 64,
      dimensionsCm: '36.5 × 4.8 cm',
      conditionNote: 'Eight chapters (432 verses) collated with Śaṅkara Vāriyar’s Yuktidīpikā proof commentary.',
      license: 'CC BY-SA 4.0',
      licenseUrl: 'https://creativecommons.org/licenses/by-sa/4.0/',
    },
    imageUrl: '/src/assets/images/hero_astronomical_manuscript_1796046308667.jpg',
    imageCaption: 'Plate 07 — Astronomical orbital tables and brass armillary astrolabe illustrating planetary computation.',
    diagramType: 'kerala-orbit',
    abstract:
      'Completed in 1501 CE by Nīlakaṇṭha Somayājī, the Tantrasaṅgraha represents the analytical zenith of the Kerala School founded by Mādhava of Saṅgamagrāma. It incorporates power-series expansions for sine, cosine, and π (with end-correction terms accelerating convergence), and presents a major planetary reformulation in which Mercury, Venus, Mars, Jupiter, and Saturn orbit the Sun while the Sun carries them around the Earth—structurally isomorphic to the later Tychonic system.',
    scientificSignificance:
      'Unifies the equations of center for interior and exterior planets into a single geometric heliocentric-eccentric model decades before Tycho Brahe and Johannes Kepler.',
    lcshSubjects: [
      'Astronomy, Indic — Early works to 1800',
      'Series, Infinite — History',
      'Planetary theory — History',
    ],
    iksKeywords: ['Kerala School', 'Mādhava series', 'Tychonic model', 'Yuktidīpikā', 'Calculus precursors'],
    criticalEdition: {
      editors: 'K. Ramasubramanian & M. S. Sriram',
      publisher: 'Hindustan Book Agency / Springer',
      place: 'New Delhi / London',
      year: 2011,
      pages: 'lxviii + 642 pp.',
    },
    folios: [
      {
        folioRef: 'Adhyāya 2.1–4 (with Yuktidīpikā)',
        sectionTitle: 'Infinite Series & End-Correction for Circumference',
        devanagari: 'व्यासे वारिधिनिहते रूपहृते व्याससागराभिहते ।\nत्रिशरादिविषमसंख्याभक्तमृणं स्वं पृथक् क्रमात् कुर्यात् ॥',
        iast: 'vyāse vāridhinihate rūpahṛte vyāsasāgarābhihate |\ntriśarādiviṣamasaṅkhyābhaktam ṛṇaṁ svaṁ pṛthak kramāt kuryāt ||',
        translation:
          'Multiply the diameter by four; divide successively by the odd integers one, three, five, seven, and so forth, alternating subtraction and addition to obtain the circumference with arbitrary precision.',
        technicalNote:
          'Expresses the Mādhava–Leibniz series C/4D = π/4 = 1 − 1/3 + 1/5 − 1/7 + …, paired in the commentary with rational remainder terms (antya-saṁskāra) yielding 11-digit accuracy.',
      },
    ],
    datestamp: '2026-10-21',
  },
  {
    id: 'iks-surya-siddhanta',
    accessionNumber: 'IKS.ACC.0450.08',
    titleIast: 'Sūrya Siddhānta',
    titleDevanagari: 'सूर्यसिद्धान्तः',
    titleEnglish: 'Treatise of Solar and Planetary Astronomy',
    subtitle: 'Canonical ephemerides for mean longitudes, eclipses, spherical trigonometry, and observational instruments',
    discipline: 'ganita-jyotisa',
    disciplineLabel: 'Gaṇita & Jyotiṣa',
    disciplineSanskrit: 'गणित एवं ज्योतिष',
    author: 'Classical Siddhāntic Redactors',
    authorSortName: 'Sūrya Siddhānta (Anonymous)',
    authorDates: 'red. c. 400–500 CE',
    authorViaf: 'https://viaf.org/viaf/175797897',
    authorWikidata: 'https://www.wikidata.org/wiki/Q1343008',
    dateLabel: 'c. 450 CE',
    yearNumeric: 450,
    era: 'Classical Period',
    provenanceRegion: 'Ujjayinī Prime Meridian Tradition',
    schoolTradition: 'Saurapakṣa Astronomical School',
    holdingInstitution: 'National Mission for Manuscripts (NAMAMI) Archival Union Catalog',
    identifiers: {
      ark: 'ark:/82410/iks-surya-siddhanta',
      doi: '10.5281/iks.bvk.0450.08',
      oaiId: 'oai:bharatiyavijnanakosa.iks-archive.org:iks-surya-siddhanta',
      wikidataQid: 'Q1343008',
      ddc: '520.954',
      udc: '52(540)"04"',
    },
    witness: {
      material: 'Birch-bark (Bhūrjapatra)',
      script: 'Śāradā',
      languageIso: 'sa',
      folioCount: 82,
      dimensionsCm: '28.5 × 14.0 cm',
      conditionNote: 'Fourteen adhyāyas including Yantrādhyāya on armillary spheres and water clocks (ghaṭikā).',
      license: 'CC BY-SA 4.0',
      licenseUrl: 'https://creativecommons.org/licenses/by-sa/4.0/',
    },
    imageUrl: '/src/assets/images/folio_aryabhatiya_astronomy_1796046331386.jpg',
    imageCaption: 'Plate 08 — Solar-lunar concentric orbital diagram folio from the Siddhāntic astronomical corpus.',
    diagramType: 'kerala-orbit',
    abstract:
      'One of the most influential works in the history of global mathematical astronomy, the Sūrya Siddhānta provides computational rules for planetary longitudes, retrograde motion, solar and lunar eclipses, lunar crescents, planetary conjunctions, and the construction of observational instruments such as the armillary sphere (golayantra) and perforated copper water-clock (kapāla-yantra).',
    scientificSignificance:
      'Standardized the trigonometric sine (jyā), cosine (koṭijyā), and versine (utkramajyā) across Indian, Arabic (via al-Fazārī and al-Khwārizmī), and European astronomy.',
    lcshSubjects: [
      'Hindu astronomy — Early works to 1800',
      'Eclipses — Early works to 1800',
      'Astronomical instruments — India — History',
    ],
    iksKeywords: ['Saurapakṣa', 'Jyā', 'Eclipse calculation', 'Golayantra', 'Ujjayinī meridian'],
    criticalEdition: {
      editors: 'Ebenezer Burgess (Edited by Phanindralal Gangooly)',
      publisher: 'University of Calcutta / Motilal Banarsidass',
      place: 'Calcutta / Delhi',
      year: 1935,
      pages: 'lvi + 409 pp.',
    },
    folios: [
      {
        folioRef: 'Adhyāya 13.3–6',
        sectionTitle: 'Construction of the Armillary Sphere (Golayantra)',
        devanagari: 'समवृत्तं तु यन्त्रं तत् कारयेत् ताम्रजं दृढम् ।\nमध्यस्थं भूगोलकं कृत्वा क्रान्तिवृत्तं निवेशयेत् ॥',
        iast: 'samavṛttaṁ tu yantraṁ tat kārayet tāmrajaṁ dṛḍham |\nmadhyasthaṁ bhūgolakaṁ kṛtvā krāntivṛttaṁ niveśayet ||',
        translation:
          'Let the astronomer construct a sturdy, precisely graduated circular armillary instrument of copper, mounting a central terrestrial globe surrounded by the inclined ecliptic ring (krāntivṛtta) and meridian graduations.',
        technicalNote:
          'Specifies mechanical calibration of the ecliptic obliquity (24° in the classical canon) for teaching spherical coordinate transformations.',
      },
    ],
    datestamp: '2026-10-22',
  },
  {
    id: 'iks-caraka-samhita',
    accessionNumber: 'IKS.ACC.0100.09',
    titleIast: 'Caraka Saṁhitā',
    titleDevanagari: 'चरकसंहिता',
    titleEnglish: 'Compendium of Caraka on Internal Medicine and Clinical Logic',
    subtitle: 'Foundational text of kāyacikitsā, pharmacological taxonomy, medical ethics, and scientific epistemology (pramāṇa)',
    discipline: 'ayurveda',
    disciplineLabel: 'Āyurveda, Vṛkṣāyurveda & Animal Husbandry',
    disciplineSanskrit: 'आयुर्वेद, वृक्षायुर्वेद एवं पशुपालन',
    author: 'Agniveśa, Caraka & Dṛḍhabala',
    authorSortName: 'Caraka',
    authorDates: 'c. 100 BCE – 200 CE',
    authorViaf: 'https://viaf.org/viaf/265465913',
    authorWikidata: 'Q215763',
    dateLabel: 'c. 100 BCE – 200 CE',
    yearNumeric: 100,
    era: 'Classical Period',
    provenanceRegion: 'Takṣaśilā & Kāśmīra–Pañcanada',
    schoolTradition: 'Ātreya School of Internal Medicine (Kāyacikitsā)',
    holdingInstitution: 'Bhandarkar Oriental Research Institute (BORI), Pune (Śāradā & Devanāgarī Collation)',
    identifiers: {
      ark: 'ark:/82410/iks-caraka-samhita',
      doi: '10.5281/iks.bvk.0100.09',
      oaiId: 'oai:bharatiyavijnanakosa.iks-archive.org:iks-caraka-samhita',
      wikidataQid: 'Q1035340',
      ddc: '615.538',
      udc: '615.89(540)"01"',
    },
    witness: {
      material: 'Birch-bark (Bhūrjapatra)',
      script: 'Śāradā',
      languageIso: 'sa',
      folioCount: 196,
      dimensionsCm: '31.0 × 15.2 cm',
      conditionNote: '120 chapters across eight sthānas accompanied by Cakrapāṇidatta’s Āyurvedadīpikā commentary.',
      license: 'CC BY-SA 4.0',
      licenseUrl: 'https://creativecommons.org/licenses/by-sa/4.0/',
    },
    imageUrl: '/src/assets/images/folio_susruta_botanical_surgical_1796046332776.jpg',
    imageCaption: 'Plate 09 — Classical Ayurvedic materia medica botanical study and palm-leaf clinical witness.',
    diagramType: 'surgical-yantra',
    abstract:
      'Rooted in the teachings of Punarvasu Ātreya, compiled by Agniveśa, redacted by Caraka, and completed by Dṛḍhabala, the Caraka Saṁhitā encompasses all eight sthānas—Sūtrasthāna (general principles), Nidānasthāna (pathology), Vimānasthāna (methodology & training), Śārīrasthāna (anatomy), Indriyasthāna (prognostics), Cikitsāsthāna (therapeutics), Kalpasthāna (pharmaceutics), and Siddhisthāna (clinical completion). This complete 8-Sthāna bilingual critical edition spans all 120 chapters (5,845 structured passages): verse-by-verse Sanskrit Devanāgarī, automatic IAST, and Shree Gulabkunverba English translation (1949) across every sthāna—Sūtrasthāna (30 ch.), Nidānasthāna (8 ch.), Vimānasthāna (8 ch.), Śārīrasthāna (8 ch.), Indriyasthāna (12 ch.), Cikitsāsthāna (30 ch.), Kalpasthāna (12 ch.), and Siddhisthāna (12 ch.)—further enriched with Cakrapāṇidatta’s 11th-century Āyurvedadīpikā Sanskrit commentary on every passage of Nidāna, Vimāna, Śārīra, Indriya, Kalpa, and Siddhi Sthānas.',
    scientificSignificance:
      'Establishes foundational pharmacological taxonomy (50 Mahākaṣāya decads, 600 virecana preparations, five dosage potencies), preventive daily and seasonal medicine (dinacaryā, ṛtucaryā), Pañcanidāna clinical diagnostics (Nidānasthāna), Indian epidemiology (Janapadoddhvaṁsa), srotas channel physiology & 44 rules of scholarly debate (Vimānasthāna), month-by-month embryology, 360-bone quantitative anatomy & obstetrics (Śārīrasthāna), terminal clinical prognostics (Indriyasthāna), systematic therapeutics across all 30 chapters of Cikitsāsthāna, standardized pharmaceutical compounding and classical weights & measures (Kalpasthāna), and Pañcakarma complication protocols alongside the 36 Tantrayukti scientific canons of exposition (Siddhisthāna).',
    lcshSubjects: [
      'Medicine, Ayurvedic — Early works to 1800',
      'Materia medica — India — History',
      'Medical logic — Early works to 1800',
      'Pharmacology — India — History',
    ],
    iksKeywords: [
      'Kāyacikitsā',
      'Sūtrasthāna (30 Ch. · Bilingual)',
      'Nidānasthāna (8 Ch. · Bilingual & Āyurvedadīpikā)',
      'Vimānasthāna (8 Ch. · Bilingual & Āyurvedadīpikā)',
      'Śārīrasthāna (8 Ch. · Bilingual & Āyurvedadīpikā)',
      'Indriyasthāna (12 Ch. · Bilingual & Āyurvedadīpikā)',
      'Cikitsāsthāna (30 Ch. · Bilingual)',
      'Kalpasthāna (12 Ch. · Bilingual & Āyurvedadīpikā)',
      'Siddhisthāna (12 Ch. · Bilingual & Āyurvedadīpikā)',
      '36 Tantrayukti & Pañcakarma',
      'Cakrapāṇidatta Āyurvedadīpikā',
      'Tridoṣa & Dhātu-Sāmya',
    ],
    criticalEdition: {
      editors: 'Vaidya Jādavji Trikamji Ācārya & Cakrapāṇidatta (Sanskrit Critical Text & Āyurvedadīpikā) · Shree Gulabkunverba Ayurvedic Society (English Translation, 1949)',
      publisher: 'Nirṇaya Sāgara Press / Shree Gulabkunverba Ayurvedic Society / Motilal Banarsidass',
      place: 'Bombay / Jamnagar / New Delhi',
      year: 1949,
      pages: 'Complete 120 Chapters across all 8 Sthānas (Sūtra, Nidāna, Vimāna, Śārīra, Indriya, Cikitsā, Kalpa & Siddhi) — 5,845 structured passages',
      isbn: '9788176370813',
    },
    folios: [
      {
        folioRef: 'Sūtrasthāna 1.41',
        sectionTitle: 'What Is the Science of Life? (Definition of Āyurveda)',
        devanagari: 'हिताहितं सुखं दुःखमायुस्तस्य हिताहितम् ।\nमानं च तच्च यत्रोक्तमायुर्वेदः स उच्यते ॥',
        iast: 'hitāhitaṁ sukhaṁ duḥkham āyus tasya hitāhitam |\nmānaṁ ca tac ca yatroktam āyurvedaḥ sa ucyate ||',
        translation:
          'That is named the Science of Life, wherein are laid down the good and the bad of life, the happy and the unhappy life, and what is wholesome and what is unwholesome in relation to life, as also the measure of life.',
        technicalNote:
          'Canonical four-fold definition of Āyurveda opening the philosophical core of Dīrghañjīvitīyādhyāya (Sūtrasthāna 1.41), uniting ethical, physiological, and lifespan metrics.',
      },
      {
        folioRef: 'Sūtrasthāna 1.44',
        sectionTitle: 'The General and the Particular (Sāmānya–Viśeṣa Principle)',
        devanagari: 'सर्वदा सर्वभावानां सामान्यं वृद्धिकारणम् ।\nह्रासहेतुर्विशेषश्च प्रवृत्तिरुभयस्य तु ॥',
        iast: 'sarvadā sarvabhāvānāṁ sāmānyaṁ vṛddhikāraṇam |\nhrāsahetur viśeṣaś ca pravṛttir ubhayasya tu ||',
        translation:
          'The ‘General’ is the cause of the increase of all things at all times and the ‘Particular’ is the cause of their decrease, whereas the application of these principles in the treatment of the body leads to increase or decrease of body-elements.',
        technicalNote:
          'Operationalizes Vaiśeṣika ontology into clinical therapeutics: homologous properties replenish depleted tissues while antagonistic qualities pacify aggravated doṣas.',
      },
      {
        folioRef: 'Sūtrasthāna 1.53',
        sectionTitle: 'The Objective of the Science (Dhātu-Sāmya)',
        devanagari: 'कार्यं धातुसाम्यमिहोच्यते ।\nधातुसाम्यक्रिया चोक्ता तन्त्रस्यास्य प्रयोजनम् ॥',
        iast: 'kāryaṁ dhātusāmyam ihocyate |\ndhātusāmyakriyā coktā tantrasyāsya prayojanam ||',
        translation:
          'The action here i.e. in medicine, is establishing “the equilibrium of the body-elements,” and the procedure of maintaining the equilibrium of the body-elements is the objective of this science.',
        technicalNote:
          'Defines clinical medicine as homeostatic regulation of systemic body-elements (dhātu-sāmya) rather than mere symptom suppression.',
      },
      {
        folioRef: 'Sūtrasthāna 1.124',
        sectionTitle: 'The Evils of Ignorance & Pharmacology Safety',
        devanagari: 'यथा विषं यथा शस्त्रं यथाग्निरशनिर्यथा ।\nतथौषधमविज्ञातं विज्ञातममृतं यथा ॥',
        iast: 'yathā viṣaṁ yathā śastraṁ yathāgnir aśanir yathā |\ntathauṣadham avijñātaṁ vijñātam amṛtaṁ yathā ||',
        translation:
          'A drug that is not understood perfectly is comparable to poison, weapons, fire and the thunderbolt; while, the perfectly understood drug is comparable to ambrosia.',
        technicalNote:
          'Foundational statement of dose-response toxicology and clinical ethics in Sūtrasthāna 1.124–126.',
      },
      {
        folioRef: 'Sūtrasthāna 5.3',
        sectionTitle: 'Measure Relative to the Gastric Fire (Mātrāśitīya)',
        devanagari: 'मात्राशी स्यात् । आहारमात्रा पुनरग्निबलापेक्षिणी ॥',
        iast: 'mātrāśī syāt | āhāramātrā punar agnibalāpekṣiṇī ||',
        translation:
          'One must eat in measure (Matrashin—mātrāśin) and the measure of food is determined by the strength of one’s gastric fire.',
        technicalNote:
          'Opening metabolic maxim of Sūtrasthāna Chapter 5 (Mātrāśitīya), tying individualized dietary intake directly to digestive capacity (agnibala).',
      },
      {
        folioRef: 'Sūtrasthāna 6.3',
        sectionTitle: 'Seasonal Homologation & Regimen (Ṛtucaryā)',
        devanagari: 'तस्याशिताद्यादाहाराद्बलं वर्णश्च वर्धते ।\nतस्यर्तुसात्म्यं विदितं चेष्टाहारव्यपाश्रयम् ॥',
        iast: 'tasyāśitādyād āhārād balaṁ varṇaś ca vardhate |\ntasyartusātmyaṁ viditaṁ ceṣṭāhāravyapāśrayam ||',
        translation:
          'The seasonal dietary and regimen (Tasyashita) practised by a man who knows the seasonal homologation with regard to behaviour and diet, promote his vigor and complexion.',
        technicalNote:
          'Introduces chronobiological preventive medicine (ṛtusātmya) across the six Indian seasons divided into Ādāna-kāla (northern solstice) and Visarga-kāla (southern solstice).',
      },
      {
        folioRef: 'Sūtrasthāna 11.25',
        sectionTitle: 'Multifactorial Scientific Reasoning (Yukti)',
        devanagari: 'बुद्धिः पश्यति या भावान् बहुकारणयोगजान् ।\nयुक्तिस्त्रिकाला सा ज्ञेया त्रिवर्गः साध्यते यया ॥',
        iast: 'buddhiḥ paśyati yā bhāvān bahukāraṇayogajān |\nyuktis trikālā sā jñeyā trivargaḥ sādhyate yayā ||',
        translation:
          'That intellect which discerns phenomena arising from the convergence of multiple interdependent causes—and applies this insight across past, present, and future outcomes—is known as yukti (rational synthesis).',
        technicalNote:
          'Illustrates yukti using agricultural yield (water, soil, seed, and season) and clinical prognosis, anticipating systems-level causal inference.',
      },
      {
        folioRef: 'Sūtrasthāna 30.26',
        sectionTitle: 'The Twin Objective of Āyurveda (Preventive & Curative)',
        devanagari: 'प्रयोजनं चास्य स्वस्थस्य स्वास्थ्यरक्षणमातुरस्य विकारप्रशमनं च ॥',
        iast: 'prayojanaṁ cāsya svasthasya svāsthyarakṣaṇam āturasya vikārapraśamanaṁ ca ||',
        translation:
          'The utility of this science consists in the maintenance of health in the healthy and in the quieting of disorders in the ailing.',
        technicalNote:
          'Culminating programmatic maxim of Sūtrasthāna (Chapter 30.26), placing preventive public health alongside clinical therapeutics.',
      },
      {
        folioRef: 'Cikitsāsthāna 1.1.7',
        sectionTitle: 'Systemic Benefits of Rejuvenation Therapy (Rasāyana)',
        devanagari: 'दीर्घमायुः स्मृतिं मेधामारोग्यं तरुणं वयः।\nप्रभावर्णस्वरौदार्यं देहेन्द्रियबलं परम्॥',
        iast: 'dīrgham āyuḥ smṛtiṁ medhām ārogyaṁ taruṇaṁ vayaḥ |\nprabhāvarṇasvaraudāryaṁ dehendriyabalaṁ param ||',
        translation:
          'From rasāyana (rejuvenation therapy), one attains longevity, memory, retentive intellect, freedom from disease, youthful vitality, excellence of luster, complexion, and voice, and supreme strength of body and sense faculties.',
        technicalNote:
          'Classical clinical definition of preventive geriatrics and systemic tissue nourishment opening the Abhayāmalakīya Rasāyanapāda (Cikitsāsthāna 1.1.7–8).',
      },
      {
        folioRef: 'Cikitsāsthāna 1.4.30',
        sectionTitle: 'Ethical & Behavioral Rejuvenation (Ācāra-Rasāyana)',
        devanagari: 'सत्यवादिनमक्रोधं निवृत्तं मद्यमैथुनात्।\nअहिंसकमनायासं प्रशान्तं प्रियवादिनम्॥',
        iast: 'satyavādinam akrodhaṁ nivṛttaṁ madyamaithunāt |\nahiṁsakam anāyāsaṁ praśāntaṁ priyavādinam ||',
        translation:
          'One who speaks truth, is free from anger, abstains from intoxicants and excess, practices non-violence, avoids overexertion, remains tranquil, and speaks kindly gains the full rejuvenative benefits of rasāyana even without medicinal compounds.',
        technicalNote:
          'Establishes psychoneuroimmunological and behavioral preventive medicine (ācāra-rasāyana) in the fourth pāda of Rasāyanādhyāya (Cikitsāsthāna 1.4.30–35).',
      },
      {
        folioRef: 'Cikitsāsthāna 3.31',
        sectionTitle: 'Cardinal Psychosomatic Sign of Fever (Jvara)',
        devanagari: 'ज्वरप्रत्यात्मिकं लिङ्गं संतापो देहमानसः।\nज्वरेणाविशता भूतं न हि किञ्चिन्न तप्यते॥',
        iast: 'jvarapratyātmikaṁ liṅgaṁ saṁtāpo dehamānasaḥ |\njvareṇāviśatā bhūtaṁ na hi kiñcin na tapyate ||',
        translation:
          'The pathognomonic sign of fever (jvara) is heat and distress of both body and mind; indeed, no living being entered by fever escapes systemic affliction.',
        technicalNote:
          'Defines fever not merely as elevated skin temperature but as a whole-organism somatic and affective hypermetabolic disturbance (Cikitsāsthāna 3.31).',
      },
      {
        folioRef: 'Cikitsāsthāna 15.3',
        sectionTitle: 'Metabolic Fire (Agni) as Root of Longevity & Vitality',
        devanagari: 'आयुर्वर्णो बलं स्वास्थ्यमुत्साहोपचयौ प्रभा।\nओजस्तेजोऽग्नयः प्राणाश्चोक्ता देहाग्निहेतुकाः॥',
        iast: 'āyurvarṇo balaṁ svāsthyam utsāhopacayau prabhā |\nojastejo’gnayaḥ prāṇāś coktā dehāgnihetukāḥ ||',
        translation:
          'Lifespan, complexion, strength, health, enthusiasm, nourishment, luster, ojas, metabolic radiance, elemental fires, and vital breaths—all are sustained by the body’s digestive and metabolic fire (dehāgni).',
        technicalNote:
          'Cornerstone of Ayurvedic gastroenterology and cellular metabolism opening Grahaṇīdoṣacikitsita (Cikitsāsthāna 15.3–4).',
      },
      {
        folioRef: 'Cikitsāsthāna 28.3',
        sectionTitle: 'Vāyu as Kinetic Sustainer of Organismal Physiology',
        devanagari: 'वायुरायुर्बलं वायुर्वायुर्धाता शरीरिणाम्।\nवायुर्विश्वमिदं सर्वं प्रभुर्वायुश्च कीर्तितः॥',
        iast: 'vāyur āyur balaṁ vāyur vāyur dhātā śarīriṇām |\nvāyur viśvam idaṁ sarvaṁ prabhur vāyuś ca kīrtitaḥ ||',
        translation:
          'Vāyu is life, vāyu is strength, vāyu is the sustainer of all embodied beings; vāyu pervades this entire cosmos and is acclaimed as the sovereign kinetic regulator.',
        technicalNote:
          'Opening neurophysiological synthesis of Vātavyādhicikitsita (Cikitsāsthāna 28.3), introducing the fivefold functional specialization of vāta.',
      },
    ],
    fullTextBook: {
      url: '/assets/aistudio/caraka_samhita_corpus.txt',
      editionTitle: 'Caraka Saṁhitā — Complete 8-Sthāna Bilingual Critical Edition (All 120 Chapters): Sūtra through Siddhi',
      publicationInfo:
        'Sanskrit Critical Text & Āyurvedadīpikā Commentary: Vaidya Jādavji Trikamji Ācārya / Cakrapāṇidatta (Nirṇaya Sāgara / NIIMH e-Saṁhitā / IITK). Complete English Translation (all 8 Sthānas): Shree Gulabkunverba Ayurvedic Society, Jamnagar (1949).',
      languageLabel: 'Sanskrit (Devanāgarī) + IAST + Complete English (All 8 Sthānas) & Āyurvedadīpikā Commentary (6 Sthānas)',
      sizeLabel: '7.25 MB · 120 Chapters · 5,845 Passages · All 8 Sthānas',
      lineCount: 37880,
      isDevanagariPrimary: true,
      sections: [
        { label: 'Sūtrasthāna (Ch. 1–30 · Bilingual) — General Principles, Pharmacology, Dietetics & Clinical Foundations', marker: '=== SUTRASTHANA — ADHYAYA 1 ===', lineHint: 5 },
        { label: 'Sūtrasthāna Ch. 13–16 — Oleation, Sudation & The Physician’s Armamentarium', marker: '=== SUTRASTHANA — ADHYAYA 13 ===', lineHint: 3523 },
        { label: 'Sūtrasthāna Ch. 26–30 — Six Tastes (Rasa), Twelve Food Groups & Ten Great-Rooted Arteries', marker: '=== SUTRASTHANA — ADHYAYA 26 ===', lineHint: 7239 },
        { label: 'Nidānasthāna (Ch. 1–8 · Bilingual + Āyurvedadīpikā) — Jvara, Raktapitta, Gulma, Prameha, Kuṣṭha, Śoṣa, Unmāda & Apasmāra', marker: '=== NIDANASTHANA — ADHYAYA 1 ===', lineHint: 10324 },
        { label: 'Vimānasthāna (Ch. 1–8 · Bilingual + Āyurvedadīpikā) — Rasa, Epidemics (Janapadoddhvaṁsa), Srotas, Kṛmi & Logic of Debate', marker: '=== VIMANASTHANA — ADHYAYA 1 ===', lineHint: 11220 },
        { label: 'Śārīrasthāna (Ch. 1–8 · Bilingual + Āyurvedadīpikā) — Puruṣa, Genetics, Embryology, 360-Bone Anatomy & Obstetrics', marker: '=== SARIRASTHANA — ADHYAYA 1 ===', lineHint: 12739 },
        { label: 'Indriyasthāna (Ch. 1–12 · Bilingual + Āyurvedadīpikā) — Clinical Prognostics (Ariṣṭa), Sensory Signs & Messenger Omens', marker: '=== INDRIYASTHANA — ADHYAYA 1 ===', lineHint: 14214 },
        { label: 'Cikitsāsthāna (Ch. 1–30 · Bilingual) — Rasāyana, Vājīkaraṇa & Complete Therapeutics (Jvara through Yonivyāpad)', marker: '=== CIKITSASTHANA — ADHYAYA 1 ===', lineHint: 15052 },
        { label: 'Cikitsāsthāna Ch. 15–23 — Grahaṇī (Agni), Pāṇḍu, Kāsa, Atīsāra, Visarpa & Clinical Toxicology (Viṣa)', marker: '=== CIKITSASTHANA — ADHYAYA 15 ===', lineHint: 24326 },
        { label: 'Cikitsāsthāna Ch. 24–30 — Madātyaya, Wounds, Three Vital Organs, Vātavyādhi, Vātaśoṇita & Gynecology', marker: '=== CIKITSASTHANA — ADHYAYA 24 ===', lineHint: 29945 },
        { label: 'Kalpasthāna (Ch. 1–12 · Bilingual + Āyurvedadīpikā) — 600 Emetic & Purgative Pharmaceutics (Madana through Dantī-Dravantī) & Weights/Measures (Māna)', marker: '=== KALPASTHANA — ADHYAYA 1 ===', lineHint: 35267 },
        { label: 'Siddhisthāna (Ch. 1–12 · Bilingual + Āyurvedadīpikā) — Pañcakarma, Basti Complications, Trimarma, Uttara-Basti & 36 Tantrayukti Canons', marker: '=== SIDDHISTHANA — ADHYAYA 1 ===', lineHint: 36297 },
      ],
    },
    datestamp: '2026-12-05',
  },
  {
    id: 'iks-rasaratnasamuccaya',
    accessionNumber: 'IKS.ACC.1300.10',
    titleIast: 'Rasaratnasamuccaya',
    titleDevanagari: 'रसरत्नसमुच्चयः',
    titleEnglish: 'Compendium of Gems of Mineral and Metallurgical Science',
    subtitle: 'Systematic laboratory manual of ore taxonomy, 32 yantras, crucible clays, and furnace engineering',
    discipline: 'rasayana',
    disciplineLabel: 'Rasāyana & Dhātuvāda',
    disciplineSanskrit: 'रसायन एवं धातुवाद',
    author: 'Vāgbhaṭa (Rasavāgbhaṭa)',
    authorSortName: 'Vāgbhaṭa (Rasavāgbhaṭa)',
    authorDates: 'fl. 13th century CE',
    authorViaf: 'https://viaf.org/viaf/14809652',
    authorWikidata: 'https://www.wikidata.org/wiki/Q7294726',
    dateLabel: 'c. 13th century CE',
    yearNumeric: 1280,
    era: 'Medieval & Kerala Period',
    provenanceRegion: 'Western Deccan / Mahārāṣṭra',
    schoolTradition: 'Iatrochemical & Metallurgical Rasaśāstra',
    holdingInstitution: 'Ānandāśrama Sanskrit Series Archive, Pune',
    identifiers: {
      ark: 'ark:/82410/iks-rasaratnasamuccaya',
      doi: '10.5281/iks.bvk.1300.10',
      oaiId: 'oai:bharatiyavijnanakosa.iks-archive.org:iks-rasaratnasamuccaya',
      wikidataQid: 'Q7294726',
      ddc: '669.0954',
      udc: '669.01(540)"12"',
    },
    witness: {
      material: 'Handmade Sāñcī Paper',
      script: 'Devanāgarī',
      languageIso: 'sa',
      folioCount: 118,
      dimensionsCm: '27.0 × 12.4 cm',
      conditionNote: 'Thirty adhyāyas with complete descriptions of Rasaśālā (laboratory layout) and refractory crucible mixes.',
      license: 'CC BY-SA 4.0',
      licenseUrl: 'https://creativecommons.org/licenses/by-sa/4.0/',
    },
    imageUrl: '/src/assets/images/folio_rasarnava_metallurgy_1796046332332.jpg',
    imageCaption: 'Plate 10 — Downward-distillation apparatus (adhaḥpātana-yantra) and clay crucible diagram from Rasaśāstra.',
    diagramType: 'distillation-retort',
    abstract:
      'Compiled in the thirteenth century by Vāgbhaṭa, the Rasaratnasamuccaya organizes Indian mineral chemistry into a lucid reference manual. Chapters 7 through 10 specify the spatial layout of a chemical laboratory (rasaśālā), thirty-two heating and distillation apparatuses, refractory clay recipes using charred rice husk, iron dust, and alum for high-temperature crucibles (mūṣā), and standardized thermal firing scales (puṭa).',
    scientificSignificance:
      'Provides quantitative thermal calibration via standardized fuel-pit dimensions (mahāpuṭa, gajapuṭa, kukkuṭapuṭa) and reproducible refractory ceramics engineering.',
    lcshSubjects: [
      'Metallurgy — India — Early works to 1800',
      'Chemical apparatus — History',
      'Refractory materials — History',
    ],
    iksKeywords: ['Rasaśālā', 'Puṭa thermal scale', 'Mūṣā refractories', 'Mahārasa', 'Metallurgical assay'],
    criticalEdition: {
      editors: 'Damodar Joshi & Ashok D. Satpute',
      publisher: 'Indian National Science Academy / Chaukhambha',
      place: 'New Delhi / Varanasi',
      year: 1995,
      pages: 'xxiv + 512 pp.',
    },
    folios: [
      {
        folioRef: 'Adhyāya 10.5–7',
        sectionTitle: 'Refractory Clay Composition for High-Temperature Crucibles (Mūṣā)',
        devanagari: 'मृत्तिका पाण्डुरा स्थूला शर्करा शणशोणिता ।\nतुषदग्धं च किट्टं च लौहजं च समन्वितम् ।\nमर्दयेदतियत्नेन मूषामृत्तिकया बुधः ॥',
        iast: 'mṛttikā pāṇḍurā sthūlā śarkarā śaṇaśoṇitā |\ntuṣadagdhaṁ ca kiṭṭaṁ ca lauhajaṁ ca samanvitam |\nmardayed atiyatnena mūṣāmṛttikayā budhaḥ ||',
        translation:
          'Pale refractory clay free of pebbles, blended with hemp fiber, charred rice husk (silica-rich ash), and pulverized iron slag, shall be thoroughly kneaded to form crucible paste capable of withstanding extreme furnace heat.',
        technicalNote:
          'Charred rice husk supplies amorphous silica (SiO₂) while organic fibers create controlled micro-porosity that resists thermal shock cracking at >1100 °C.',
      },
    ],
    datestamp: '2026-10-24',
  },
  {
    id: 'iks-vrksayurveda-1000',
    accessionNumber: 'IKS.ACC.1000.11',
    titleIast: 'Vṛkṣāyurveda',
    titleDevanagari: 'वृक्षायुर्वेदः',
    titleEnglish: 'Surapāla’s Science of Plant Life, Agronomy, and Arboriculture',
    subtitle: 'Soil taxonomy, fermented liquid bio-fertilizers (kuṇapajala), grafting, and sustainable orchard pathology',
    discipline: 'ayurveda',
    disciplineLabel: 'Āyurveda, Vṛkṣāyurveda & Animal Husbandry',
    disciplineSanskrit: 'आयुर्वेद, वृक्षायुर्वेद एवं पशुपालन',
    author: 'Surapāla',
    authorSortName: 'Surapāla',
    authorDates: 'fl. c. 1000 CE',
    authorViaf: 'https://viaf.org/viaf/21226466',
    authorWikidata: 'https://www.wikidata.org/wiki/Q7943095',
    dateLabel: 'c. 1000 CE',
    yearNumeric: 1000,
    era: 'Medieval & Kerala Period',
    provenanceRegion: 'Eastern India (Pāla Court of Bhīmapāla)',
    schoolTradition: 'Kṛṣi-Vṛkṣāyurveda Ecological Agronomy',
    holdingInstitution: 'Bodleian Library, University of Oxford (MS Walker 137) & Asian Agri-History Foundation',
    identifiers: {
      ark: 'ark:/82410/iks-vrksayurveda-1000',
      doi: '10.5281/iks.bvk.1000.11',
      oaiId: 'oai:bharatiyavijnanakosa.iks-archive.org:iks-vrksayurveda-1000',
      wikidataQid: 'Q7943095',
      ddc: '634.0954',
      udc: '631/635(540)"10"',
    },
    witness: {
      material: 'Handmade Sāñcī Paper',
      script: 'Devanāgarī',
      languageIso: 'sa',
      folioCount: 42,
      dimensionsCm: '23.4 × 10.6 cm',
      conditionNote: '325 verses preserved intact in MS Walker 137 covering soil, seed treatment, nourishment, and disease therapy.',
      license: 'CC BY-SA 4.0',
      licenseUrl: 'https://creativecommons.org/licenses/by-sa/4.0/',
    },
    imageUrl: '/src/assets/images/folio_vrksayurveda_botany_1796054204153.jpg',
    imageCaption: 'Plate 11 — Classical Vṛkṣāyurveda botanical manuscript folio depicting mango tree root physiology, grafting methods (kalma-vidhāna), kuṇapajala vessel, and neem leaf specimens.',
    diagramType: 'botanical-cycle',
    abstract:
      'Authored around 1000 CE by court physician Surapāla, the Vṛkṣāyurveda is a comprehensive botanical and horticultural treatise of 325 verses. It systematically categorizes soil types (jāṅgala, anūpa, sādhāraṇa), prescribes seed-priming treatments with milk, honey, and viḍaṅga (Embelia ribes), details the anaerobic fermentation of kuṇapajala (liquid organic nutrient broth), and diagnoses plant diseases using physiological and environmental indicators.',
    scientificSignificance:
      'Modern agronomic trials validate kuṇapajala as a microbe-rich liquid bio-stimulant supplying bioavailable amino acids, phosphorus, and plant-growth-promoting rhizobacteria.',
    lcshSubjects: [
      'Arboriculture — India — Early works to 1800',
      'Agriculture — India — History',
      'Plant diseases — Early works to 1800',
      'Organic fertilizers — History',
    ],
    iksKeywords: ['Vṛkṣāyurveda', 'Kuṇapajala', 'Seed priming', 'Soil taxonomy', 'Plant pathology', 'Agro-ecology'],
    criticalEdition: {
      editors: 'Nalini Sadhale & Y. L. Nene',
      publisher: 'Asian Agri-History Foundation (Agri-History Bulletin No. 1)',
      place: 'Secunderabad',
      year: 1996,
      pages: 'x + 104 pp.',
    },
    folios: [
      {
        folioRef: 'Śloka 101–104',
        sectionTitle: 'Preparation of Kuṇapajala Fermented Bio-Nutrient',
        devanagari: 'मज्जावसामांसरसैश्च युक्तं तोयं घटे संनिहितं सुगुप्तम् ।\nतिलखलीक्षौद्रघृतैश्च मिश्रं कुणपजलं पोषणकृत् तरूणाम् ॥',
        iast: 'majjāvasāmāṁsarasaiś ca yuktaṁ toyaṁ ghaṭe saṁnihitaṁ suguptam |\ntilakhalīkṣaudraghṛtaiś ca miśraṁ kuṇapajalaṁ poṣaṇakṛt tarūṇām ||',
        translation:
          'Nutrient-rich organic substrates simmered in water, blended with sesame oil-cake, honey, and clarified butter, and fermented in a sealed earthen vessel for a fortnight yield kuṇapajala—a potent liquid nourishment for fruit trees and crops.',
        technicalNote:
          'Fermentation breaks down complex proteins and lipids into soluble peptides, humic compounds, and beneficial microbial consortia that enhance root uptake without soil salinization.',
      },
    ],
    datestamp: '2026-10-25',
  },
  {
    id: 'iks-history-of-chemistry-ray-1956',
    accessionNumber: 'IKS.ACC.1956.12',
    titleIast: 'History of Chemistry in Ancient and Medieval India',
    titleDevanagari: 'प्राचीन-मध्यकालीन-भारतस्य रसायनशास्त्रेतिहासः',
    titleEnglish:
      'Incorporating the History of Hindu Chemistry by Acharya Prafulla Chandra Rây',
    subtitle:
      'Monumental scholarly synthesis of Indian metallurgy, chemical apparatus, Rasaśāstra treatises, physicochemical theories, and original Sanskrit & Tibetan texts',
    discipline: 'rasayana',
    disciplineLabel: 'Rasāyana & Dhātuvāda',
    disciplineSanskrit: 'रसायन एवं धातुवाद',
    author: 'Acharya Prafulla Chandra Rây (Revised & Edited by Prof. Priyadaranjan Rây)',
    authorSortName: 'Rây, Prafulla Chandra',
    authorDates: '1861–1944 CE (Ed. 1956)',
    authorViaf: 'https://viaf.org/viaf/62348244',
    authorWikidata: 'https://www.wikidata.org/wiki/Q334901',
    dateLabel: '1956 CE (orig. 1902–1908)',
    yearNumeric: 1956,
    era: 'Modern Historiography & Critical Corpus',
    provenanceRegion: 'Calcutta (Kolkata), West Bengal',
    schoolTradition: 'Indian Chemical Society & Modern History of Indian Science',
    holdingInstitution: 'Indian Chemical Society, 92 Upper Circular Road, Calcutta (1956 Edition)',
    identifiers: {
      ark: 'ark:/82410/iks-history-of-chemistry-ray-1956',
      doi: '10.5281/iks.bvk.1956.12',
      oaiId: 'oai:bharatiyavijnanakosa.iks-archive.org:iks-history-of-chemistry-ray-1956',
      wikidataQid: 'Q334901',
      ddc: '540.954',
      udc: '54(540)(091)',
    },
    witness: {
      material: 'Archival Printed Monograph (Digitized UTF-8)',
      script: 'Latin & Devanāgarī',
      languageIso: 'en',
      folioCount: 494,
      dimensionsCm: '24.5 × 16.5 cm',
      conditionNote:
        'Complete revised 1956 monograph including Brajendranath Seal’s Appendix on Physicochemical Theories, original Devanāgarī Sanskrit texts, and Romanized Tibetan texts.',
      license: 'CC BY-SA 4.0',
      licenseUrl: 'https://creativecommons.org/licenses/by-sa/4.0/',
    },
    imageUrl: '/src/assets/images/hero_manuscript_archive_1796046330144.jpg',
    imageCaption:
      'Plate 12 — Archival reference desk representing the Calcutta scholarly corpus of Indian chemical history, Rasaśāstra manuscripts, and laboratory treatises.',
    diagramType: 'distillation-retort',
    abstract:
      'Published by the Indian Chemical Society in 1956 and edited by Prof. Priyadaranjan Rây, this landmark volume revises and expands Acharya Prafulla Chandra Rây’s pioneering History of Hindu Chemistry (1902–1908). Spanning Pre-Harappan and Indus Valley metallurgy, Vedic and Ayurvedic atomic theories, Kauṭilya’s Arthaśāstra, Caraka, Suśruta, the Tantric Rasārṇava corpus, Iatrochemical Rasaratnasamuccaya, and practical chemical arts, the book also includes Acharya Brajendranath Seal’s treatise on ancient Indian physicochemical theories, original Devanāgarī Sanskrit texts, and Tibetan Rasāyana sources.',
    scientificSignificance:
      'Established the modern academic historiography of Indian chemistry and metallurgy, correlating textual Sanskrit Rasaśāstra laboratory procedures with archaeological glass, glazed ceramics, bronze, zinc, and caustic alkali technologies.',
    lcshSubjects: [
      'Chemistry — India — History',
      'Metallurgy — India — History',
      'Alchemy — India — Early works to 1800',
      'Science, Ancient — India',
    ],
    iksKeywords: [
      'Acharya P. C. Rây',
      'Priyadaranjan Rây',
      'History of Hindu Chemistry',
      'Indian Chemical Society',
      'B. N. Seal',
      'Rasaśāstra',
      'Indus Valley Metallurgy',
    ],
    criticalEdition: {
      editors: 'Prof. Priyadaranjan Rây, M.A., F.N.I. (Publication Board incl. Dr. S. S. Bhatnagar, Dr. J. C. Ghosh)',
      publisher: 'Indian Chemical Society',
      place: 'Calcutta',
      year: 1956,
      pages: 'Complete Digitized Monograph (11,825 lines)',
    },
    folios: [
      {
        folioRef: 'Preface (Calcutta, Jan 1, 1956)',
        sectionTitle: 'History of Science as the True Annals of Civilization',
        devanagari:
          'प्राचीनभारतीयरसायनशास्त्रस्य वैज्ञानिकपद्धतिः धातुकर्म-यन्त्रनिर्माण-भौतिकसिद्धान्तानां च ऐतिहासिकविवेचनम्।',
        iast: 'prācīnabhāratīyarasāyanaśāstrasya vaijñānikapaddhatiḥ dhātukarma-yantranirmāṇa-bhautikasiddhāntānāṁ ca aitihāsikavivecanam |',
        translation:
          '“History of science, therefore, constitutes an integral part of the history of human civilization or of the true human annals of the earth; and as knowledge and wisdom grow only on the accumulated experiences of the past, it forms an essential element in the study of science itself.” — Prof. P. Rây, Preface (1956).',
        technicalNote:
          'Frames the 1956 revision with chronological rigor and cross-cultural impartiality, incorporating archaeological finds from Mohenjo-daro and Harappa alongside manuscript collations.',
      },
      {
        folioRef: 'Appendix & Original Sanskrit Texts',
        sectionTitle: 'B. N. Seal’s Physicochemical Theories & Sanskrit Rasaśāstra Corpus',
        devanagari:
          'रसार्णव-रसरत्नसमुच्चय-रसहृदय-रसरत्नाकर-प्रभृतिग्रन्थानां मूलसंस्कृतपाठाः तथा तिब्बतीयरसायनग्रन्थानुवादश्च।',
        iast: 'rasārṇava-rasaratnasamuccaya-rasahṛdaya-rasaratnākara-prabhṛtigranthānāṁ mūlasaṁskṛtapāṭhāḥ tathā tibbatīyarasāyanagranthānuvādaś ca |',
        translation:
          'Preserves Brajendranath Seal’s analytical exposition of Sāṁkhya–Pātañjala and Nyāya–Vaiśeṣika atomic and chemical combination theories, followed by verbatim Devanāgarī editions of Rasārṇava, Rasaratnasamuccaya, Rasahṛdaya, and the Tibetan Rasāyanaśāstroddhṛti transcribed by Suniti Kumar Pathak.',
        technicalNote:
          'Provides primary textual verification for chemical kinetics, calcination (māraṇa), sublimation, zinc extraction, and mineral acid distillation across classical and medieval India.',
      },
    ],
    fullTextBook: {
      url: '/assets/aistudio/10210_8223c94a.txt',
      editionTitle: 'History of Chemistry in Ancient and Medieval India (1956)',
      publicationInfo:
        'Acharya Prafulla Chandra Rây · Edited by Prof. P. Rây · Indian Chemical Society, Calcutta (1956)',
      languageLabel: 'English, Sanskrit (Devanāgarī) & Tibetan',
      sizeLabel: '965 KB · Complete Book',
      lineCount: 11825,
      isDevanagariPrimary: false,
      sections: [
        { label: 'Title Page & Publication Board', marker: 'HISTORY OF CHEMISTRY', lineHint: 1 },
        { label: 'Foreword (Indian Chemical Society, 1956)', marker: 'FOREWORD', lineHint: 76 },
        { label: 'Preface (Prof. P. Rây)', marker: 'PREFACE', lineHint: 112 },
        { label: 'Biography: Acharya Prafulla Chandra Rây', marker: 'ABOUT THE AUTHOR', lineHint: 126 },
        { label: 'Introduction', marker: 'INTRODUCTION', lineHint: 318 },
        { label: 'Prehistoric India & Indus Valley Civilization', marker: 'PREHISTORIC INDIA', lineHint: 398 },
        { label: 'Vedic & Ayurvedic Period (Atomic Theory, Kauṭilya, Caraka, Suśruta)', marker: 'VEDIC AND AYURVEDIC PERIOD', lineHint: 1417 },
        { label: 'Transitional Period (Vṛnda & Cakrapāṇi)', marker: 'TRANSITIONAL PERIOD', lineHint: 2783 },
        { label: 'Tantric Period (Rasaratnākara, Rasārṇava & Rasaśāstra)', marker: 'TANTRIC PERIOD', lineHint: 2882 },
        { label: 'Chemistry in Rasārṇava', marker: 'CHEMISTRY IN RASARNAVA', lineHint: 3229 },
        { label: 'Iatrochemical Period (Rasaratnasamuccaya)', marker: 'IATROCHEMICAL PERIOD', lineHint: 3598 },
        { label: 'Chemistry in Practical Arts (II): Metals, Acids, Paper & Ink', marker: 'CHEMISTRY IN PRACTICAL ARTS (II)', lineHint: 4405 },
        { label: 'Conclusion: Decline of Scientific Spirit in India', marker: 'DECLINE OF SCIENTIFIC SPIRIT IN INDIA', lineHint: 4902 },
        { label: 'Appendix: Physicochemical Theories of the Ancient Hindus (B. N. Seal)', marker: 'THE PHYSICOCHEMICAL THEORIES OF THE', lineHint: 4940 },
        { label: 'Original Sanskrit Texts (Devanāgarī)', marker: 'SANSKRIT TEXTS', lineHint: 5564 },
        { label: 'Sanskrit Text: Rasārṇava', marker: 'RASARNAVA', lineHint: 6019 },
        { label: 'Tibetan Texts & Translation (Rasāyanaśāstroddhṛti)', marker: 'TIBETAN TEXTS', lineHint: 11406 },
      ],
    },
    datestamp: '2026-11-30',
  },
  {
    id: 'iks-krishi-parashara',
    accessionNumber: 'IKS.ACC.0750.13',
    titleIast: 'Kṛṣi-Parāśara',
    titleDevanagari: 'कृषिपराशरः',
    titleEnglish: 'Parāśara’s Treatise on Agronomy, Monsoon Meteorology, Plough Engineering & Paddy Cultivation',
    subtitle: '243-verse Sanskrit critical edition (with A–D manuscript variants) and complete English translation',
    discipline: 'krishi-vrsti',
    disciplineLabel: 'Kṛṣi & Vṛṣṭi-Vijñāna',
    disciplineSanskrit: 'कृषि एवं वृष्टिविज्ञान',
    author: 'Ṛṣi Parāśara (Ed. & Trans. Girija Prasanna Majumdar & Sures Chandra Banerji)',
    authorSortName: 'Parāśara, Ṛṣi',
    authorDates: 'c. 6th–11th century CE (Crit. Ed. 1960)',
    authorViaf: 'https://viaf.org/viaf/268908527',
    authorWikidata: 'https://www.wikidata.org/wiki/Q6439805',
    dateLabel: 'c. 6th–11th century CE',
    yearNumeric: 750,
    era: 'Classical Period',
    provenanceRegion: 'Eastern India (Bengal & Lower Gangetic Basin)',
    schoolTradition: 'Kṛṣi-Śāstra & Agro-Meteorological Science',
    holdingInstitution: 'The Asiatic Society, Calcutta (Bibliotheca Indica Series, Work No. 285)',
    identifiers: {
      ark: 'ark:/82410/iks-krishi-parashara',
      doi: '10.5281/iks.bvk.0750.13',
      oaiId: 'oai:bharatiyavijnanakosa.iks-archive.org:iks-krishi-parashara',
      wikidataQid: 'Q6439805',
      ddc: '630.954',
      udc: '631/633(540)"06/10"',
    },
    witness: {
      material: 'Archival Printed Monograph (Digitized UTF-8)',
      script: 'Devanāgarī',
      languageIso: 'sa',
      folioCount: 148,
      dimensionsCm: '24.0 × 15.8 cm',
      conditionNote:
        'Complete 243-verse Sanskrit critical edition collated across four manuscripts (A, B, C, D) and Raghunandana’s Jyotistattva parallels, followed by full English translation and footnotes.',
      license: 'CC BY-SA 4.0',
      licenseUrl: 'https://creativecommons.org/licenses/by-sa/4.0/',
    },
    imageUrl: '/src/assets/images/folio_vrksayurveda_botany_1796054204153.jpg',
    imageCaption:
      'Plate 13 — Agronomic & botanical archival plate representing the Kṛṣi-Parāśara corpus of Indian monsoon forecasting, soil-manure husbandry, plough geometry, and paddy agronomy.',
    diagramType: 'botanical-cycle',
    abstract:
      'Attributed to sage Parāśara, the Kṛṣi-Parāśara is India’s foundational manual of paddy agriculture and empirical agro-meteorology in 243 Sanskrit verses. Opening with the axiom that rainfall is the root of all agriculture (vṛṣṭimūlā kṛṣiḥ sarvā), it codifies wind-vane seasonal rainfall forecasting, river-gauge flood measurement, the āḍhaka rain-volume unit, bio-indicator weather signs, humane cattle husbandry and cowshed hygiene, composting of dried cowdung pits, precise eight-part anatomical measurements of the Indian plough (hala-sāmagrī), seed preservation, weeding, water drainage and retention, harvesting, and granary storage.',
    scientificSignificance:
      'Documents quantitative regional agro-meteorology (wind-direction wind-flag tracking, river-post flood calibration, and biological rain indicators) alongside standardized agricultural tool ergonomics and sustainable wetland rice cultivation.',
    lcshSubjects: [
      'Agriculture — India — Early works to 1800',
      'Meteorology, Agricultural — India — History',
      'Rice — Cultivation — India — History',
      'Plows — Design and construction — History',
    ],
    iksKeywords: [
      'Kṛṣi-Parāśara',
      'Vṛṣṭijñāna (Rainfall Forecasting)',
      'Āḍhaka Rain Measure',
      'Hala-sāmagrī (Plough Engineering)',
      'Seed Preservation',
      'Paddy Agronomy',
      'Draught-Animal Welfare',
    ],
    criticalEdition: {
      editors: 'Girija Prasanna Majumdar & Sures Chandra Banerji',
      publisher: 'The Asiatic Society (Bibliotheca Indica, Work No. 285)',
      place: 'Calcutta',
      year: 1960,
      pages: 'Complete Sanskrit Critical Text & English Translation (3,101 lines)',
    },
    folios: [
      {
        folioRef: 'Śloka 6–7',
        sectionTitle: 'Supremacy of Food Production & Agriculture (Annam Prāṇāḥ)',
        devanagari:
          'अन्नं प्राणा बलं चान्नमन्नं सर्वार्थसाधनम् ।\nदेवासुरमनुष्याश्च सर्वे चान्नोपजीविनः ॥ ६ ॥\nअन्नं हि धान्यसंजातं धान्यं कृष्या विना न च ।\nतस्मात् सर्वं परित्यज्य कृषिं यत्नेन कारयेत् ॥ ७ ॥',
        iast: 'annaṁ prāṇā balaṁ cānnam annaṁ sarvārthasādhanam |\ndevāsuramanuṣyāś ca sarve cānnopajīvinaḥ || 6 ||\nannaṁ hi dhānyasaṁjātaṁ dhānyaṁ kṛṣyā vinā na ca |\ntasmāt sarvaṁ parityajya kṛṣiṁ yatnena kārayet || 7 ||',
        translation:
          'Food (rice) is vitality, food is strength, and food is the instrument of fulfilling all ends of life; gods, titans, and human beings alike all subsist upon food. Food arises from grain, and grain does not come into being without agriculture; therefore, setting aside all else, one should pursue agriculture with diligent care.',
        technicalNote:
          'Establishes agrarian food security as the socioeconomic foundation of civilization—preceding even gold, silver, and scholarship (vv. 2–5).',
      },
      {
        folioRef: 'Śloka 10 & 33',
        sectionTitle: 'Rainfall as the Root of Agronomy & Wind-Vane Forecasting',
        devanagari:
          'वृष्टिमूला कृषिः सर्वा वृष्टिमूलं च जीवनम् ।\nतस्मादादौ प्रयत्नेन वृष्टिज्ञानं समाचरेत् ॥ १० ॥\nदत्त्वा दण्डे पताकां तु वातस्यानुक्रमेण च ।\nविज्ञेया मासिकी वृष्टिः कृत्वा यत्नमहर्निशम् ॥ ३३ ॥',
        iast: 'vṛṣṭimūlā kṛṣiḥ sarvā vṛṣṭimūlaṁ ca jīvanam |\ntasmād ādau prayatnena vṛṣṭijñānaṁ samācaret || 10 ||\ndattvā daṇḍe patākāṁ tu vātasyānukrameṇa ca |\nvijñeyā māsikī vṛṣṭiḥ kṛtvā yatnam aharniśam || 33 ||',
        translation:
          'All agriculture has rainfall at its root, and life itself has rainfall as its source; therefore, at the outset, one must earnestly cultivate the science of rainfall (vṛṣṭijñāna). Attaching a flag (wind-vane) to a pole and observing the course of the wind day and night with diligence, one should ascertain monthly rainfall.',
        technicalNote:
          'Combines observational anemometry (wind-direction tracking from north/west vs. east/south in v. 31) with river-post water-level marking (vv. 48–52) and faunal bio-indicators (vv. 66–70).',
      },
      {
        folioRef: 'Śloka 26 & 29',
        sectionTitle: 'Quantitative Rainfall Metrology (Jalāḍhaka-Nirṇaya)',
        devanagari:
          'शतयोजनविस्तीर्णं त्रिंशद्योजनमुच्छ्रितम् ।\nआढकस्य भवेन्मानं मुनिभिः परिकीर्तितम् ॥ २६ ॥\nसमुद्रे दशभागांश्च षड्भागानपि पर्वते ।\nपृथिव्यां चतुरो भागान् सदा वर्षति वासवः ॥ २९ ॥',
        iast: 'śatayojanavistīrṇaṁ triṁśadyojanam ucchritam |\nāḍhakasya bhaven mānaṁ munibhiḥ parikīrtitam || 26 ||\nsamudre daśabhāgāṁś ca ṣaḍbhāgān api parvate |\npṛthivyāṁ caturo bhāgān sadā varṣati vāsavaḥ || 29 ||',
        translation:
          'The standard measure of one āḍhaka of rainfall is declared by the sages to span a hundred yojanas in expanse and thirty yojanas in depth. Of the total seasonal precipitation, Vāsava (Indra) always pours ten parts upon the ocean, six parts upon the mountains, and four parts upon the arable plains of the earth.',
        technicalNote:
          'Articulates an early hydrological partitioning ratio (50% oceanic, 30% orographic/mountain, 20% terrestrial plains) used to calibrate regional monsoon water budgets before sowing.',
      },
      {
        folioRef: 'Śloka 112–113',
        sectionTitle: 'Standardized Eight-Part Engineering of the Plough (Hala-Sāmagrī)',
        devanagari:
          'ईषा युगं हलस्थाणुर्निर्योलस्तस्य पाशिकाः ।\nअड्डचल्लश्च शौलश्च पच्चनी च हलाष्टकम् ॥ ११२ ॥\nपञ्चहस्ता भवेदीषा स्थाणुः पञ्चवितस्तिकः ।\nसार्द्धहस्तस्तु निर्योलो युगं कर्णसमानकम् ॥ ११३ ॥',
        iast: 'īṣā yugaṁ halasthāṇur niryolas tasya pāśikāḥ |\naḍḍacallaś ca śaulaś ca paccanī ca halāṣṭakam || 112 ||\npañcahastā bhaved īṣā sthāṇuḥ pañcavitastikaḥ |\nsārdhahastas tu niryolo yugaṁ karṇasamānakam || 113 ||',
        translation:
          'The beam (īṣā), yoke (yuga), plough-body/handle (halasthāṇu), share-socket (niryola), its securing pins (pāśikā), lock-bolt (aḍḍacalla), yoke-pin (śaula), and goad (paccanī) constitute the eight components of the plough. The beam measures five cubits, the body five spans (vitasti), the niryola one and a half cubits, and the yoke is fitted to the width of the oxen’s ears.',
        technicalNote:
          'Specifies exact anthropometric units (hasta, vitasti, aratni, aṅgula, muṣṭi) through v. 120 to minimize mechanical drag and prevent injury to draught oxen.',
      },
      {
        folioRef: 'Śloka 157–160',
        sectionTitle: 'Seed Drying, Varietal Purity & Storage Hygiene (Bījasthāpana-Vidhi)',
        devanagari:
          'माघे वा फाल्गुने मासि सर्वबीजानि संहरेत् ।\nशोषयेदातपे सम्यक् नैवाधो विनिधापयेत् ॥ १५७ ॥\nबीजस्य पुटिकां कृत्वा विधान्यं तत्र शोधयेत् ।\nबीजं विधान्यसंमिश्रं फलहानिकरं परम् ॥ १५८ ॥\nएकरूपं तु यद्वीजं फलं फलति निर्भरम् ।\nएकरूपं प्रयत्नेन तस्माद्बीजं समाचरेत् ॥ १५९ ॥',
        iast: 'māghe vā phālgune māsi sarvabījāni saṁharet |\nśoṣayed ātape samyak naivādho vinidhāpayet || 157 ||\nbījasya puṭikāṁ kṛtvā vidhānyaṁ tatra śodhayet |\nbījaṁ vidhānyasaṁmiśraṁ phalahānikaraṁ param || 158 ||\nekarūpaṁ tu yad bījaṁ phalaṁ phalati nirbharam |\nekarūpaṁ prayatnena tasmād bījaṁ samācaret || 159 ||',
        translation:
          'In the months of Māgha or Phālguna, one should collect all seeds, dry them thoroughly in sunlight, and never place them directly upon damp ground. Forming sealed seed-packets, one must separate out foreign grains—for seed mixed with alien varieties severely diminishes harvest yield. Only genetically uniform (ekarūpa) seed bears abundant fruit; therefore, uniform seed must be painstakingly maintained.',
        technicalNote:
          'Codifies moisture control, elevated storage away from termite mounds (v. 161), weed-straw removal (v. 160), and cultivar genetic purity (ekarūpa bīja) for high germination vigor.',
      },
    ],
    fullTextBook: {
      url: '/assets/aistudio/9252_32bc305d.txt',
      editionTitle: 'Kṛṣi-Parāśara (कृषिपराशरः) — Critical Sanskrit Edition & English Translation',
      publicationInfo:
        'Ṛṣi Parāśara · Critical Edition with Variants (A, B, C, D) & English Translation (243 Verses)',
      languageLabel: 'Sanskrit (Devanāgarī) & English Translation',
      sizeLabel: '247 KB · Complete Bilingual Book',
      lineCount: 3101,
      isDevanagariPrimary: true,
      sections: [
        { label: 'कृषिपराशरः — मङ्गलाचरणम् एवं कृषिमहत्त्वम् (vv. 1–11)', marker: 'कृषिपराशरः', lineHint: 1 },
        { label: 'अथ राजानयनम् — Lord & Minister of the Year (vv. 12–22)', marker: 'अथ राजानयनम्', lineHint: 86 },
        { label: 'अथ मेघानयनम् — Four Cloud Types (vv. 23–25)', marker: 'अथ मेघानयनम्', lineHint: 245 },
        { label: 'अथ जलाढकनिर्णयः — Āḍhaka Rainfall Measure (vv. 26–29)', marker: 'अथ जलाढकनिर्णयः', lineHint: 256 },
        { label: 'अथ पौष–वैशाख वृष्टिज्ञानम् — Monthly Wind & River Forecasting (vv. 30–56)', marker: 'अथ पौषवृष्टिज्ञानम्', lineHint: 333 },
        { label: 'अथ ज्यैष्ठ–श्रावण एवं सद्योवृष्टिज्ञानम् — Immediate Rain Signs (vv. 57–70)', marker: 'अथ सद्योवृष्टिज्ञानम्', lineHint: 726 },
        { label: 'अथ ग्रहसंचारे वृष्टिज्ञानम् एवं अनावृष्टिः (vv. 71–78)', marker: 'अथ ग्रहसंचारे वृष्टिज्ञानम्', lineHint: 788 },
        { label: 'अथ कृष्यवेक्षणम् एवं वाहनविधानम् — Supervision & Cattle Care (vv. 79–108)', marker: 'अथ कृष्यवेक्षणम्', lineHint: 877 },
        { label: 'अथ गोमयकूटोद्धारः — Compost & Manure Preparation (vv. 109–111)', marker: 'अथ गोमय कूटोद्धारः', lineHint: 1140 },
        { label: 'अथ हलसामग्रीकथनम् — Eight-Part Plough Engineering (vv. 112–120)', marker: 'अथ हलसामग्रीकथनम्', lineHint: 1179 },
        { label: 'अथ हलप्रसारणम् — Ploughing Calendar & Soil Value (vv. 121–156)', marker: 'अथ हलप्रसारणम्', lineHint: 1266 },
        { label: 'अथ बीजस्थापन–वपन–रोपणविधयः — Seed Storage, Sowing & Transplanting (vv. 157–185)', marker: 'अथ बीजस्थापनविधिः', lineHint: 1569 },
        { label: 'अथ धान्यकट्टन–निस्तृणीकरण–जलरक्षणम् — Weeding & Water Management (vv. 186–205)', marker: 'अथ धान्यकट्टनविधिः', lineHint: 1846 },
        { label: 'अथ मुष्टिग्रहण–मेधिरोपण–पुष्ययात्रा–धान्यस्थापनम् (vv. 206–243)', marker: 'अथ मार्गे मुष्टिग्रहणम्', lineHint: 2044 },
        { label: 'English Translation: Opening & Importance of Agriculture (vv. 1–11)', marker: 'ENGLISH TRANSLATION', lineHint: 2442 },
      ],
    },
    datestamp: '2026-11-30',
  },
  {
    id: 'iks-cikitsasarasangraha-vangasena',
    accessionNumber: 'IKS.ACC.1080.14',
    titleIast: 'Cikitsāsārasaṅgraha (Vaṅgasena-Saṁhitā)',
    titleDevanagari: 'चिकित्सासारसंग्रहः (वङ्गसेनसंहिता)',
    titleEnglish: 'Compendium of the Essence of Clinical Therapeutics by Śrī Vaṅgasena',
    subtitle: 'Encyclopedic medieval Bengal treatise unifying Nidānapañcaka diagnostics, clinical medicine, Rasāyana pharmacology, Pañcakarma, and preventive Svasthavṛtta',
    discipline: 'ayurveda',
    disciplineLabel: 'Āyurveda, Vṛkṣāyurveda & Animal Husbandry',
    disciplineSanskrit: 'आयुर्वेद, वृक्षायुर्वेद एवं पशुपालन',
    author: 'Śrī Vaṅgasena (son of Gadādhara)',
    authorSortName: 'Vaṅgasena',
    authorDates: 'fl. c. 11th–12th century CE',
    authorViaf: 'https://viaf.org/viaf/7481480',
    authorWikidata: 'https://www.wikidata.org/wiki/Q109778152',
    dateLabel: 'c. 11th–12th century CE',
    yearNumeric: 1080,
    era: 'Medieval & Kerala Period',
    provenanceRegion: 'Kāntikāvāsa, Bengal (Eastern India)',
    schoolTradition: 'Bengal Clinical Āyurveda & Rasa-Cikitsā Synthesis',
    holdingInstitution: 'Free Sanskrit College / Siddheśvara Press, Calcutta (2nd Critical Edition, 1893 CE)',
    identifiers: {
      ark: 'ark:/82410/iks-cikitsasarasangraha-vangasena',
      doi: '10.5281/iks.bvk.1080.14',
      oaiId: 'oai:bharatiyavijnanakosa.iks-archive.org:iks-cikitsasarasangraha-vangasena',
      wikidataQid: 'Q109778152',
      ddc: '615.538',
      udc: '615.89(540)"10/11"',
    },
    witness: {
      material: 'Archival Printed Monograph (Digitized UTF-8)',
      script: 'Devanāgarī',
      languageIso: 'sa',
      folioCount: 1120,
      dimensionsCm: '22.4 × 14.2 cm',
      conditionNote:
        'Second revised edition critically edited by Paṇḍit Kulapati Jīvānanda Vidyāsāgara Bhaṭṭācārya (Calcutta, 1893), spanning over 100 clinical adhikāras from Mukhabandha and Jvara through Rasāyana, Pañcakarma, Svasthavṛtta, Dravyaguṇa, and Ṛtucaryā.',
      license: 'CC BY-SA 4.0',
      licenseUrl: 'https://creativecommons.org/licenses/by-sa/4.0/',
    },
    imageUrl: '/src/assets/images/folio_susruta_botanical_surgical_1796046332776.jpg',
    imageCaption:
      'Plate 14 — Classical Ayurvedic clinical and botanical materia medica plate representing Śrī Vaṅgasena’s Cikitsāsārasaṅgraha (Vaṅgasena-Saṁhitā).',
    diagramType: 'surgical-yantra',
    abstract:
      'Compiled by the Bengal physician Śrī Vaṅgasena (son of Gadādhara of Kāntikāvāsa), the Cikitsāsārasaṅgraha—widely revered as the Vaṅgasena-Saṁhitā—is one of the most comprehensive medieval compendia of Indian clinical medicine. Synthesizing the Bṛhattrayī, Mādhavanidāna, and Siddhayoga with early mercurial and mineral preparations, it systematically pairs etiology and differential diagnosis (nidāna) with tested compound therapeutics (siddhaprayoga) across more than one hundred disease chapters—including fevers, gastrointestinal and respiratory disorders, neurology, ophthalmology, gynecology, pediatrics, toxicology, rejuvenative rasāyana, pañcakarma, preventive hygiene (svasthavṛtta), and seasonal regimens.',
    scientificSignificance:
      'Establishes a rigorous diagnosis-first clinical protocol (rogam ādau parīkṣeta tato’nantaram auṣadham), integrates tripartite bedside inspection (darśana, sparśana, praśna) with fivefold pathogenesis (nidānapañcaka), and documents early fermented acid therapeutics (śukta), śilājatu formulations, and fourteen measurable physiological indicators of homeostasis.',
    lcshSubjects: [
      'Medicine, Ayurvedic — Early works to 1800',
      'Clinical medicine — India — History',
      'Diagnosis, Differential — Early works to 1800',
      'Materia medica — India — History',
    ],
    iksKeywords: [
      'Vaṅgasena-Saṁhitā',
      'Cikitsāsārasaṅgraha',
      'Nidānapañcaka',
      'Darśana-Sparśana-Praśna',
      'Jvara-Cikitsā',
      'Rasāyana & Śilājatu',
      'Svasthavṛtta',
    ],
    criticalEdition: {
      editors: 'Paṇḍit Kulapati Jīvānanda Vidyāsāgara Bhaṭṭācārya, B.A.',
      publisher: 'Siddheśvara Press (2nd Edition)',
      place: 'Calcutta',
      year: 1893,
      pages: 'Complete 100+ Adhikāra Sanskrit Edition (40,512 lines)',
    },
    folios: [
      {
        folioRef: 'Mukhabandha 4–6',
        sectionTitle: 'Authorship Lineage & Health as the Root of Human Flourishing',
        devanagari:
          'कान्तिकावासनिर्जात श्रीगदाधरसूनुना ।\nक्रियते वङ्गसेनेन चिकित्सासारसंग्रहः ॥ ४ ॥\nहृदि तिष्ठति यस्यैष चिकित्सासारसंग्रहः ।\nस निदानचिकित्सायां न दरिद्रात्यसौ भिषक् ॥ ५ ॥\nधर्मार्थकाममोक्षाणामारोग्यं मूलमुत्तमम् ।\nरोगास्तस्यापहर्त्तारः श्रेयसो जीवितस्य च ॥ ६ ॥',
        iast: 'kāntikāvāsanirjāta śrīgadādharasūnunā |\nkriyate vaṅgasenena cikitsāsārasaṅgrahaḥ || 4 ||\nhṛdi tiṣṭhati yasyaiṣa cikitsāsārasaṅgrahaḥ |\nsa nidānacikitsāyāṁ na daridrāty asau bhiṣak || 5 ||\ndharmārthakāmamokṣāṇām ārogyaṁ mūlam uttamam |\nrogās tasyāpaharttāraḥ śreyaso jīvitasya ca || 6 ||',
        translation:
          'Born at Kāntikāvāsa, the son of Śrī Gadādhara, Vaṅgasena composes this Cikitsāsārasaṅgraha (Compendium of the Essence of Therapeutics). The physician in whose memory this compendium abides never falls short in diagnosis or clinical treatment. Health (ārogya) is the supreme root of righteousness, prosperity, fulfillment, and liberation; diseases are the destroyers of health, well-being, and life itself.',
        technicalNote:
          'Fixes the historical provenance of Vaṅgasena in medieval Bengal and frames public health as the foundational precondition for all four civilizational aims (puruṣārtha).',
      },
      {
        folioRef: 'Nidānapañcaka 8–9',
        sectionTitle: 'Fivefold Diagnostic Framework (Nidānapañcaka)',
        devanagari:
          'निदानं पूर्वरूपाणि रूपाण्युपशयस्तथा ।\nसम्प्राप्तिश्चेति विज्ञानं रोगाणां पञ्चधा स्मृतम् ॥ ८ ॥\nयेनाहारविहारेण रोगाणामुद्भवो भवेत् ।\nक्षयो वृद्धिश्च दोषाणां निदानं हि तदुच्यते ॥ ९ ॥',
        iast: 'nidānaṁ pūrvarūpāṇi rūpāṇy upaśayas tathā |\nsamprāptiś ceti vijñānaṁ rogāṇāṁ pañcadhā smṛtam || 8 ||\nyenāhāravihāreṇa rogāṇām udbhavo bhavet |\nkṣayo vṛddhiś ca doṣāṇāṁ nidānaṁ hi tad ucyate || 9 ||',
        translation:
          'The clinical science of disease is codified in five structured domains: etiology (nidāna), prodromal signs (pūrvarūpa), manifest symptomatology (rūpa), therapeutic diagnostic trial (upaśaya), and pathogenesis (samprāpti). Whatever dietary or behavioral factor provokes the emergence of disease through depletion or aggravation of the physiological doṣas is defined as nidāna.',
        technicalNote:
          'Organizes bedside clinical reasoning into a five-stage causal and differential pipeline—including diagnostic test-response (upaśaya/anupaśaya, vv. 12–13) when symptoms are ambiguous.',
      },
      {
        folioRef: 'Rogaparīkṣā 25–27 & 31',
        sectionTitle: 'Diagnosis Before Prescription & Tripartite Clinical Examination',
        devanagari:
          'रोगमादौ परीक्षेत ततोऽनन्तरमौषधम् ।\nतत्तत्कर्म भिषक्पश्चात् ज्ञानपूर्वं समाचरेत् ॥ २५ ॥\nयस्तु रोगमविज्ञाय कर्मण्यारभते भिषक् ।\nअप्यौषधविधानज्ञस्तस्य सिद्धिर्यदृच्छया ॥ २६ ॥\nदर्शनस्पर्शनप्रश्नैर्व्याधिज्ञानं त्रिधा मतम् ।\nआदौ दृशस्ततः स्पर्शाच्छीतादिप्रश्नतः परम् ॥ ३१ ॥',
        iast: 'rogam ādau parīkṣeta tato’nantaram auṣadham |\ntattatkarma bhiṣak paścāt jñānapūrvaṁ samācaret || 25 ||\nyas tu rogam avijñāya karmaṇy ārabhate bhiṣak |\napy auṣadhavidhānajñas tasya siddhir yadṛcchayā || 26 ||\ndarśanasparśanapraśnair vyādhijñānaṁ tridhā matam |\nādau dṛśas tataḥ sparśāc chītādipraśnataḥ param || 31 ||',
        translation:
          'First let the physician thoroughly examine the disease, and only thereafter select the medicine; knowing both, let him carry out each therapeutic measure with clear understanding. A physician who initiates treatment without understanding the disease—even if versed in pharmacology—achieves success merely by chance. Clinical assessment proceeds in three sequential modes: visual inspection (darśana), tactile palpation (sparśana), and structured patient questioning (praśna) regarding chills, pain, and history.',
        technicalNote:
          'Enforces evidence-based differential diagnosis prior to pharmacotherapy and mandates a standardized physical-examination sequence alongside prognostic stratification (sādhya, yāpya, asādhya in v. 32).',
      },
      {
        folioRef: 'Jvarādhikāra 1–3 & 10',
        sectionTitle: 'Pathophysiology of Systemic Fever (Jvara-Nidāna)',
        devanagari:
          'ज्वरः समस्तरोगाणां यतो राजेति विश्रुतः ।\nअतः प्रथमतस्तस्य प्रवक्ष्यामि चिकित्सितम् ॥ १ ॥\nदुष्टाहारविहाराभ्यां दोषा ह्यामाशयाश्रयाः ।\nबहिर्निरस्य कोष्ठाग्निं ज्वरदाः स्युः रसानुगाः ॥ ३ ॥\nस्वेदावरोधः सन्तापः सर्वाङ्गग्रहणं तथा ।\nविकारा युगपत् यस्मिन् ज्वरः स परिकीर्त्तितः ॥ १० ॥',
        iast: 'jvaraḥ samastarogāṇāṁ yato rājeti viśrutaḥ |\nataḥ prathamatas tasya pravakṣyāmi cikitsitam || 1 ||\nduṣṭāhāravihārābhyāṁ doṣā hy āmāśayāśrayāḥ |\nbahir nirasya koṣṭhāgniṁ jvaradāḥ syuḥ rasānugāḥ || 3 ||\nsvedāvarodhaḥ santāpaḥ sarvāṅgagrahaṇaṁ tathā |\nvikārā yugapat yasmin jvaraḥ sa parikīrttitaḥ || 10 ||',
        translation:
          'Because fever (jvara) is renowned as the foremost sovereign among all diseases, I shall expound its clinical management first. Provoked by unwholesome diet and regimen, the doṣas localized in the gastric region displace internal metabolic heat (koṣṭhāgni) outward and circulate with the primary nutrient fluid (rasa), generating pyrexia. That syndrome in which suppression of perspiration (svedāvarodha), systemic hyperthermia (santāpa), and generalized body ache occur simultaneously is defined as jvara.',
        technicalNote:
          'Describes febrile thermoregulatory failure as impaired peripheral sweating coupled with systemic metabolic heat redistribution, guiding staged dietary restriction (laṅghana) and antipyretic therapy.',
      },
      {
        folioRef: 'Rasāyanādhikāra 1–4 & 14',
        sectionTitle: 'Bio-Fermented Formulations (Śukta) & Śilājatu Rejuvenation',
        devanagari:
          'माषस्याढकमादाय जलद्रोणे विपाचयेत् ।\nअर्द्धांशशेषं तत्पूतं दत्त्वा चेक्षुरसं ततः ॥ १ ॥\nआर्द्रकस्य रसञ्चैव प्रस्थत्रयसमन्वितम् ।\nसंयोज्यमेकतः कृत्वा स्थापयेद्भाजने दृढे ॥ २ ॥\nशुक्तञ्च तत्प्रयोज्यं स्यात्तैले वस्तौ घृतेऽपि वा ।\nएतच्छुक्तं प्रशंसन्ति मन्दाग्नेर्दीपनं परम् ॥ ४ ॥\nशिलाजतु षोडशपलं त्रित्रिवारं विभावयेत् ।\nबलाया दशमूलस्य गुडूच्याः कर्कटस्य च ॥ १४ ॥',
        iast: 'māṣasyāḍhakam ādāya jaladroṇe vipācayet |\narddhāṁśaśeṣaṁ tatpūtaṁ dattvā cekṣurasaṁ tataḥ || 1 ||\nārdrakasya rasañ caiva prasthatrayasamanvitam |\nsaṁyojyam ekataḥ kṛtvā sthāpayed bhājane dṛḍhe || 2 ||\nśuktañ ca tatprayojyaṁ syāt taile vastau ghṛte’pi vā |\netac chuktaṁ praśaṁsanti mandāgner dīpanaṁ param || 4 ||\nśilājatu ṣoḍaśapalaṁ tritrivāraṁ vibhāvayet |\nbalāyā daśamūlasya guḍūcyāḥ karkaṭasya ca || 14 ||',
        translation:
          'Take one āḍhaka of black gram (māṣa), decoct it in one droṇa of water until reduced to half, strain it, combine with sugarcane juice and three prasthas of fresh ginger juice, and seal inside a sturdy vessel for controlled fermentation into śukta—praised as a potent digestive stimulant and pharmaceutical vehicle for medicated oils, enemas, and ghees. For Śivaguṭikā rasāyana, sixteen palas of purified śilājatu are repeatedly macerated (bhāvanā) three times each in decoctions of Balā, Daśamūla, Guḍūcī, and Karkaṭaśṛṅgī.',
        technicalNote:
          'Quantifies volumetric-weight stoichiometry (āḍhaka, droṇa, prastha, pala) for controlled organic-acid fermentation and sequential herbal levigation (bhāvanā) of mineral-humic śilājatu.',
      },
      {
        folioRef: 'Svasthavṛttādhikāra 1 & 11',
        sectionTitle: 'Preventive Daily Hygiene & Fourteen Signs of Clinical Homeostasis',
        devanagari:
          'उत्थायात्मवता ब्राह्मे स्वस्थेनारोग्यमिच्छता ।\nधीमता यदनुष्ठेयं तत्सर्वं सम्प्रवक्ष्यते ॥ १ ॥\nविण्मूत्राखिलदोषधातुशमनाकाङ्क्षान्नपाने रुचिः\nभुक्तं जीर्य्यति पुष्टये परिणतिः स्वप्नावबोधे सुखम् ।\nगृह्णीते विषयान् यथास्वमुचितान् वृत्तानतो वृत्तितः\nस्वस्थस्याभिहितं चतुर्दशविधं जन्तोरिदं लक्षणम् ॥ ११ ॥',
        iast: 'utthāyātmavatā brāhme svasthenārogyam icchatā |\ndhīmatā yad anuṣṭheyaṁ tat sarvaṁ sampravakṣyate || 1 ||\nviṇmūtrākhiladoṣadhātuśamanākāṅkṣānnapāne ruciḥ\nbhuktaṁ jīryati puṣṭaye pariṇatiḥ svapnāvabodhe sukham |\ngṛhṇīte viṣayān yathāsvam ucitān vṛttān ato vṛttitaḥ\nsvasthasyābhihitaṁ caturdaśavidhaṁ jantor idaṁ lakṣaṇam || 11 ||',
        translation:
          'I shall now expound the complete preventive regimen to be observed by a self-disciplined, discerning person rising at dawn in pursuit of enduring health. Balanced elimination of stool and urine, equilibrium of all doṣas and bodily tissues (dhātus), wholesome appetite and relish for food and drink, complete digestion leading to tissue nourishment, restful sleep and refreshed awakening, and clear perception of all sensory domains in their proper measure—these constitute the fourteen clinical signs of a healthy organism (svastha).',
        technicalNote:
          'Defines positive health (svāsthya) as an observable fourteen-parameter physiological, metabolic, circadian, and neuro-sensory equilibrium rather than merely the absence of acute illness.',
      },
    ],
    fullTextBook: {
      url: '/assets/aistudio/7769_4041a534.txt',
      editionTitle: 'Cikitsāsārasaṅgrahaḥ (चिकित्सासारसंग्रहः) — Vaṅgasena-Saṁhitā',
      publicationInfo:
        'Śrī Vaṅgasena · Edited by Paṇḍit Kulapati Jīvānanda Vidyāsāgara Bhaṭṭācārya, B.A. · 2nd Ed., Siddheśvara Press, Calcutta (1893)',
      languageLabel: 'Sanskrit (Devanāgarī)',
      sizeLabel: '3.1 MB · Complete 40,512-Line Edition',
      lineCount: 40512,
      isDevanagariPrimary: true,
      sections: [
        { label: 'मुखबन्धः एवं निदानपञ्चकम् — Introduction & Fivefold Diagnostics', marker: 'चिकित्सासारसंग्रहः।', lineHint: 282 },
        { label: 'ज्वराधिकारः — Fevers (Jvara)', marker: 'अथ ज्वराधिकारः।', lineHint: 735 },
        { label: 'अतिसाराधिकारः — Diarrheal Disorders (Atisāra)', marker: 'अथ अतिसारनिदानमाह।', lineHint: 3287 },
        { label: 'ग्रहणी एवं अर्शोऽधिकारः — Malabsorption & Hemorrhoids', marker: 'अथ ग्रहणीनिदानमाह।', lineHint: 4487 },
        { label: 'पाण्डु एवं रक्तपित्ताधिकारः — Anemia & Hemorrhagic Syndromes', marker: 'अथ पाण्डुरोगनिदानमाह।', lineHint: 7784 },
        { label: 'राजयक्ष्मा, कास एवं श्वासाधिकारः — Pulmonary & Respiratory Medicine', marker: 'अथ राजयक्ष्मनिदानमाह।', lineHint: 8979 },
        { label: 'वातव्याधि, वातरक्त एवं आमवाताधिकारः — Neuromuscular & Rheumatic Medicine', marker: 'अथ वातव्याधिनिदानमाह।', lineHint: 12823 },
        { label: 'शूल, गुल्म एवं हृद्रोगाधिकारः — Colic, Abdominal Masses & Cardiology', marker: 'अथ शूलनिदानमाह।', lineHint: 16260 },
        { label: 'प्रमेह, उदर एवं शोथाधिकारः — Metabolic, Ascitic & Edematous Disorders', marker: 'अथ प्रमेहनिदानमाह।', lineHint: 18960 },
        { label: 'कुष्ठ, अम्लपित्त एवं विसर्पाधिकारः — Dermatology & Acid Dyspepsia', marker: 'अथ कुष्ठनिदानमाह।', lineHint: 23647 },
        { label: 'मुख, कर्ण, नासा, नेत्र एवं शिरोरोगाधिकारः — ENT, Ophthalmology & Neurology', marker: 'अथ मुखरोगनिदानमाह।', lineHint: 26848 },
        { label: 'स्त्रीरोग एवं बालरोगाधिकारः — Gynecology, Obstetrics & Pediatrics', marker: 'अथ स्त्रीरोगाधिकारमाह।', lineHint: 30841 },
        { label: 'विषाधिकारः — Clinical Toxicology (Viṣa)', marker: 'अथ विषलक्षणमाह।', lineHint: 33412 },
        { label: 'रसायनाधिकारः — Rejuvenation & Longevity Pharmacology', marker: 'अथ रसायनाधिकारमाह।', lineHint: 34249 },
        { label: 'स्नेहपान एवं वस्तिकर्माधिकारः — Oleation & Pañcakarma Therapeutics', marker: 'अथ स्नेहपानाधिकारमाह।', lineHint: 36296 },
        { label: 'स्वस्थवृत्त, द्रव्यगुण एवं ऋतुचर्याधिकारः — Preventive Medicine & Seasonal Regimen', marker: 'अथ स्वस्थवृत्ताधिकारमाह।', lineHint: 37954 },
      ],
    },
    datestamp: '2026-12-01',
  },
  {
    id: 'iks-anandakanda',
    accessionNumber: 'IKS.ACC.1200.15',
    titleIast: 'Ānandakanda',
    titleDevanagari: 'आनन्दकन्दः',
    titleEnglish: 'The Root of Bliss: Encyclopaedic Treatise on Mercurial Chemistry, Metallurgy, and Rejuvenative Medicine',
    subtitle: 'Mahābhairavokta Rasavādagrantha covering the eighteen mercurial saṁskāras, 48 laboratory yantras, bhasma assays, metallic incineration, and rasāyana pharmacology',
    discipline: 'rasayana',
    disciplineLabel: 'Rasāyana & Dhātuvāda',
    disciplineSanskrit: 'रसायन एवं धातुवाद',
    author: 'Mahābhairava (Śiva–Pārvatī Saṁvāda Tradition)',
    authorSortName: 'Mahābhairava',
    authorDates: 'c. 10th–13th century CE',
    authorViaf: 'https://viaf.org/viaf/216329659',
    authorWikidata: 'https://www.wikidata.org/wiki/Q125483610',
    dateLabel: 'c. 10th–13th century CE',
    yearNumeric: 1200,
    era: 'Medieval & Kerala Period',
    provenanceRegion: 'South India & Śrīśaila–Tanjore Manuscript Lineage',
    schoolTradition: 'Siddha–Rasaśāstra & Rasavāda (Mercurial–Metallurgical School)',
    holdingInstitution:
      'Tanjore Maharaja Serfoji’s Sarasvati Mahal Library (Grantha Palm-Leaf Witness) & Govt. Oriental Library, Mysore (Telugu–Devanāgarī Witness)',
    identifiers: {
      ark: 'ark:/82410/iks-anandakanda',
      doi: '10.5281/iks.bvk.1200.15',
      oaiId: 'oai:bharatiyavijnanakosa.iks-archive.org:iks-anandakanda',
      wikidataQid: 'Q125483610',
      ddc: '540.1120954',
      udc: '54:615.89(540)"11/12"',
    },
    witness: {
      material: 'Archival Printed Monograph (Digitized UTF-8)',
      script: 'Devanāgarī',
      languageIso: 'sa',
      folioCount: 842,
      dimensionsCm: '24.5 × 16.0 cm',
      conditionNote:
        'Madras Government Oriental Series No. LIX (1952), critically collated from the Tanjore Sarasvati Mahal Grantha palm-leaf manuscript, the Mysore Oriental Library Telugu–Devanāgarī transcript, and the Nikhila-Bhārata-Āyurveda-Mahāmaṇḍala-Patrikā serial edition. Organized into Amṛtīkaraṇa-Viśrānti (26 Ullāsas), Kriyākaraṇa-Viśrānti (10 Ullāsas), and Pariśiṣṭam.',
      license: 'CC BY-SA 4.0',
      licenseUrl: 'https://creativecommons.org/licenses/by-sa/4.0/',
    },
    imageUrl: '/src/assets/images/folio_rasarnava_metallurgy_1796046348615.jpg',
    imageCaption:
      'Plate 15 — Classical Rasaśāstra laboratory apparatus, crucibles (mūṣā), and distillation retorts illustrating the Amṛtīkaraṇa and Kriyākaraṇa protocols of Ānandakanda.',
    diagramType: 'distillation-retort',
    abstract:
      'Attributed to the Mahābhairava (Bhairava–Bhairavī Saṁvāda) lineage and dated by internal textual evidence between the 10th and 13th centuries CE, the Ānandakanda is one of the most comprehensive encyclopaedias of Indian iatrochemistry (Rasaśāstra) and metallurgy. Structured into two grand divisions—Amṛtīkaraṇa-Viśrānti (26 Ullāsas) and Kriyākaraṇa-Viśrānti (10 Ullāsas)—it codifies the physical states and seven natural impurities (sapta-kañcuka) of mercury, Rasaśālā laboratory architecture, the complete eighteen mercurial purification and fixation operations (aṣṭādaśa saṁskāra), 48 chemical instruments (yantras), 18 specialized crucibles (mūṣās), furnace and calcination pit metrics (koṣṭhī and puṭa), analytical quality assays for metallic oxides (vāritara, rekhāpūrṇa, apunarbhava), twelve metals, nine gems, 64 divine botanicals, and 88 medicinal herbs.',
    scientificSignificance:
      'Codifies standardized physicochemical quality-control tests for nanometric metallic ash preparations (vāritara surface-tension flotation, rekhāpūrṇa fingerprint-furrow fineness, and apunarbhava non-reversibility under reducing fluxes), specifies geometric blueprints for upward, downward, and lateral distillation retorts (ūrdhva-, adhaḥ-, and tiryak-pātana-yantra), and integrates physiological longevity protocols with inorganic metallurgy.',
    lcshSubjects: [
      'Alchemy — India — Early works to 1800',
      'Mercury — Therapeutic use — Early works to 1800',
      'Chemistry, Pharmaceutical — India — History',
      'Metallurgy — India — Early works to 1800',
      'Medicine, Ayurvedic — Early works to 1800',
    ],
    iksKeywords: [
      'Ānandakanda',
      'Aṣṭādaśa-Saṁskāra',
      'Pārada',
      'Sapta-Kañcuka',
      'Vāritara & Rekhāpūrṇa',
      'Ūrdhva- & Tiryak-Pātana-Yantra',
      'Druti & Bhasma',
      'Rasaśālā',
      'Kriyākaraṇa-Viśrānti',
    ],
    criticalEdition: {
      editors:
        'Śrī S. V. Radhakrishna Sastri (Ed. & Tamil Trans.); K. Vasudeva Sastri (Eng. Intro.); T. Chandrasekharan (Gen. Ed.)',
      publisher: 'Tanjore Maharaja Serfoji’s Sarasvati Mahal Library (Madras Govt. Oriental Series No. LIX)',
      place: 'Tanjore / Srirangam',
      year: 1952,
      pages: 'Complete 36-Ullāsa Critical Edition (Amṛtīkaraṇa 26 + Kriyākaraṇa 10 + Pariśiṣṭam)',
    },
    folios: [
      {
        folioRef: 'Amṛtīkaraṇa 1.1–6',
        sectionTitle: 'Invocation & Purpose of Divine Mercurial Rasāyana',
        devanagari:
          'कैलासशिखरासीनं कालकन्दर्पनाशनम्।\nप्रसन्नं परमेशानं जगदानन्दकारणम्॥ १॥\nश्रोतुमिच्छामि सर्वेश तव दिव्यरसायनम्॥ ४॥\nजराजन्मामयघ्नं च खेचरत्वादिसिद्धिदम्।\nदारिद्र्यदुःखशमनं ब्रह्मत्वादिवरप्रदम्॥ ५॥\nसाधु साधु महाभागे सर्वलोकोपकारिणि।\nतत्सर्वं जायते सूताच्छुद्धात्मात्प्राणवल्लभे॥ ६॥',
        iast: 'kailāsaśikharāsīnaṁ kālakandarpanāśanam |\nprasannaṁ parameśānaṁ jagadānandakāraṇam || 1 ||\nśrotum icchāmi sarveśa tava divyarasāyanam || 4 ||\njarājanmāmayaghnaṁ ca khecaratvādisiddhidam |\ndāridryaduḥkhaśamanaṁ brahmatvādivarapradam || 5 ||\nsādhu sādhu mahābhāge sarvalokopakāriṇi |\ntat sarvaṁ jāyate sūtāc chuddhātmāt prāṇavallabhe || 6 ||',
        translation:
          'Seated upon the summit of Kailāsa, serene and the source of universal bliss—to Him Bhairavī asks: "O Lord of all, I desire to hear Your divine Rasāyana science, which overcomes aging, congenital infirmity, and disease, dispels poverty and suffering, and bestows supreme attainment." Bhairava replies: "Well asked, O compassionate benefactor of all worlds—all of these accomplishments arise from thoroughly purified mercury (sūta)."',
        technicalNote:
          'Frames the treatise in classical Āgamic dialogue (Bhairava–Bhairavī Saṁvāda) while immediately establishing public welfare (sarvalokopakāra) and purification of mercury as the operational foundation of both medical longevity (deha-siddhi) and metallurgical mastery (loha-siddhi).',
      },
      {
        folioRef: 'Amṛtīkaraṇa 1.27–31',
        sectionTitle: 'Etymological & Functional Definitions of Pārada, Rasendra, Sūta, and Rasa',
        devanagari:
          'जन्मरोगजरामृत्युदारिद्र्याम्भोनिधेः परम्।\nपारं ददाति तेनैव पारदः परिकीर्तितः॥ २७॥\nरसोपरसलोहादिकर्तृत्वाच्च रसेन्द्रकः॥ २८॥\nसूते यस्मात्सर्वसिद्धिं तस्मात्सूत इति स्मृतः॥ २९॥\nजरामरणदारिद्र्यरोगनाशाय शस्यते।\nतस्माद्रस इति प्रोक्तो धातुत्वाच्च वरानने।\nसर्वधातून्रसत्येषः तस्माच्च रस ईरितः॥ ३१॥',
        iast: 'janmarogajarāmṛtyudāridryāmbhonidheḥ param |\npāraṁ dadāti tenaiva pāradaḥ parikīrtitaḥ || 27 ||\nrasoparasalohādikartṛtvāc ca rasendrakaḥ || 28 ||\nsūte yasmāt sarvasiddhiṁ tasmāt sūta iti smṛtaḥ || 29 ||\njarāmaraṇadāridryaroganāśāya śasyate |\ntasmād rasa iti prokto dhātutvāc ca varānane |\nsarvadhātūn rasaty eṣaḥ tasmāc ca rasa īritaḥ || 31 ||',
        translation:
          'Because it carries beings across (pāraṁ dadāti) the ocean of disease, senescence, mortality, and poverty, it is celebrated as Pārada. Because it governs the transformation of primary minerals (rasas), secondary minerals (uparasas), and metals (lohas), it is called Rasendra. Because it generates every accomplishment (sūte), it is known as Sūta. And because it dissolves and amalgamates all metals (sarvadhātūn rasati), it is designated Rasa.',
        technicalNote:
          'Captures the defining physicochemical property of elemental mercury—its unique capacity to amalgamate (rasati, literally "absorbs/dissolves") gold, silver, tin, lead, and other metals at ambient temperature—within traditional Sanskrit semantic taxonomy.',
      },
      {
        folioRef: 'Amṛtīkaraṇa 1.38–45',
        sectionTitle: 'Five Physical States, Five Motions & Seven Natural Impurities (Sapta-Kañcuka)',
        devanagari:
          'धूमश्चिटिचिटिश्चैव मण्डूकप्लुतिरेव च।\nसकम्पश्च विकम्पश्च पञ्चावस्था रसस्य तु॥ ३८॥\nरसस्य गतयः पञ्च जले स्याज्जलवद्गतिः।\nधूमे धूमगतिस्सूतस्तरणे हंसवद्गतिः।\nकिट्टे किट्टनिभा देवि पञ्चमी जीववद्गतिः॥ ३९–४०॥\nकालिका मलिनी चैव कपोती रक्तकञ्चुका।\nसलोमी गिरिजा चैव पिङ्गली सप्त कञ्चुकाः।\nऔपाधिका इमा ज्ञेयाः पारदे कीर्तिताः प्रिये॥ ४४–४५॥\nविषं नागश्च वङ्गश्च यौगिकाश्च त्रयः स्मृताः॥',
        iast: 'dhūmaś ciṭiciṭiś caiva maṇḍūkaplutir eva ca |\nsakampaś ca vikampaś ca pañcāvasthā rasasya tu || 38 ||\nrasasya gatayaḥ pañca jale syāj jalavad gatiḥ |\ndhūme dhūmagatiḥ sūtas taraṇe haṁsavad gatiḥ |\nkiṭṭe kiṭṭanibhā devi pañcamī jīvavad gatiḥ || 39–40 ||\nkālikā malinī caiva kapotī raktakañcukā |\nsalomī girijā caiva piṅgalī sapta kañcukāḥ |\naupādhikā imā jñeyāḥ pārade kīrtitāḥ priye || 44–45 ||\nviṣaṁ nāgaś ca vaṅgaś ca yaugikāś ca trayaḥ smṛtāḥ ||',
        translation:
          'Mercury exhibits five thermal-mechanical states: fuming (dhūma), crackling/spattering (ciṭiciṭi), frog-like leaping (maṇḍūkapluti), trembling (sakampa), and complete quiescence (vikampa). It has five modes of loss or motion: aqueous dispersion, vaporous sublimation, surface-drift like a swan, slag entrapment, and volatile escape (jīvagati). Seven extrinsic surface-coat impurities (sapta-kañcuka)—kālikā, malinī, kapotī, raktakañcukā, salomī, girijā, and piṅgalī—along with three compounded adulterants—toxic arsenic/sulfides (viṣa), lead (nāga), and tin (vaṅga)—must be stripped away before laboratory use.',
        technicalNote:
          'Documents empirical laboratory observations of mercury’s high vapor pressure, bumping/spattering during heating, surface-film oxide/sulfide skins (kañcukas), and commercial adulteration with lower-melting heavy metals (Pb and Sn), motivating rigorous multi-stage purification.',
      },
      {
        folioRef: 'Amṛtīkaraṇa 4.1–6',
        sectionTitle: 'Canon of the Eighteen Mercurial Operations (Aṣṭādaśa Rasa-Saṁskārāḥ)',
        devanagari:
          'अष्टादश स्युः संस्कारा रसस्य परमेश्वरि।\nअथादौ स्वेदनं कर्म द्वितीयं मर्दनं प्रिये॥ १–२॥\nमूर्छा तृतीयमुत्थानं चतुर्थं पातनं शिवे।\nपञ्चमं रोधनं षष्ठं नियामं सप्तमं स्मृतम्॥ ३॥\nदीपनं चाष्टमं देवि नवमं चानुवासनम्।\nदशमं चारणं देवि जारणं रुद्रसंख्यकम्॥ ४॥\nगर्भद्रुतिर्द्वादशी स्यात् बाह्यद्रुतिस्त्रयोदशी।\nचतुर्दशं स्याद्रागाख्यं सारणा दशपञ्चमी॥ ५॥\nअनुसारणा षोडशी च विख्याता प्रतिसारणा।\nसप्तदशी चाष्टादशं वेधनं देहलोहयोः॥ ६॥',
        iast: 'aṣṭādaśa syuḥ saṁskārā rasasya parameśvari |\nathādau svedanaṁ karma dvitīyaṁ mardanaṁ priye || 1–2 ||\nmūrchā tṛtīyam utthānaṁ caturthaṁ pātanaṁ śive |\npañcamaṁ rodhanaṁ ṣaṣṭhaṁ niyāmaṁ saptamaṁ smṛtam || 3 ||\ndīpanaṁ cāṣṭamaṁ devi navamaṁ cānuvāsanam |\ndaśamaṁ cāraṇaṁ devi jāraṇaṁ rudrasaṁkhyakam || 4 ||\ngarbhadrutir dvādaśī syāt bāhyadrutis trayodaśī |\ncaturdaśaṁ syād rāgākhyaṁ sāraṇā daśapañcamī || 5 ||\nanusāraṇā ṣoḍaśī ca vikhyātā pratisāraṇā |\nsaptadaśī cāṣṭādaśaṁ vedhanaṁ dehalohayoḥ || 6 ||',
        translation:
          'There are eighteen sequential processing operations (saṁskāras) of mercury: (1) vapor-steaming (svedana), (2) trituration (mardana), (3) swooning/calcination-amalgamation (mūrchana), (4) revival/recovery (utthāpana), (5) threefold distillation (pātana), (6) potency-restoring containment (rodhana), (7) mobility restraint (niyamana), (8) thermal-chemical activation (dīpana), (9) herbal-oil conditioning (anuvāsana), (10) metallic assimilation (cāraṇa), (11) complete digestion of metals/mica (jāraṇa), (12) internal liquefaction (garbhadruti), (13) external liquefaction (bāhyadruti), (14) chromatic tinting (rāga/rañjana), (15) oil-bath alloy-infusion (sāraṇā), (16) secondary infusion (anusāraṇā), (17) counter-infusion (pratisāraṇā), and (18) transmutation/therapeutic penetration of body and metals (deha-loha-vedha).',
        technicalNote:
          'Presents a complete eighteen-step unit-operation workflow: steps 1–8 constitute pharmaceutical purification (rendering mercury safe for medicinal formulations), while steps 9–18 govern high-temperature metallurgical assimilation, amalgamation, and fluxed liquefaction.',
      },
      {
        folioRef: 'Amṛtīkaraṇa 5.83–86',
        sectionTitle: 'Functional Outcomes of Each of the Eighteen Unit Operations',
        devanagari:
          'तीव्रत्वं जनयेत्स्वेदादमलत्वं च मर्दनात्।\nमूर्च्छनाद्दोषराहित्यमुत्थानात्पूतिनाशनम्॥ ८३–८४॥\nरसायनं पातनेन रोधादाप्यायनं भवेत्।\nअचापल्यं नियमनाद्दीपनात्समुखो ज्वलेत्॥ ८४–८५॥\nवासनाद्योगसांगत्यं चारणाद्बलचारिता।\nजारणाद्बन्धनं सम्यगेकत्वं द्रावणद्वयात्॥ ८५–८६॥\nरक्तत्वं रञ्जनात्तस्य व्यापित्वं सारणात्रयात्।\nक्रामित्वं क्रामणाद्देहलोहेष्वपि च वेधनात्॥ ८६॥',
        iast: 'tīvratvaṁ janayet svedād amalatvaṁ ca mardanāt |\nmūrcchanād doṣarāhityam utthānāt pūtināśanam || 83–84 ||\nrasāyanaṁ pātanena rodhād āpyāyanaṁ bhavet |\nacāpalyaṁ niyamanād dīpanāt samukho jvalet || 84–85 ||\nvāsanād yogasāṅgatyaṁ cāraṇād balacāritā |\njāraṇād bandhanaṁ samyag ekatvaṁ drāvaṇadvayāt || 85–86 ||\nraktatvaṁ rañjanāt tasya vyāpitvaṁ sāraṇātrayāt |\nkrāmitvaṁ krāmaṇād dehaloheṣv api ca vedhanāt || 86 ||',
        translation:
          'Steaming generates reactive vigor; trituration removes gross particulate dross; mūrchana eliminates toxic impurities; recovery removes foul residues; distillation imparts rejuvenative purity; rodhana restores cohesion; niyamana curbs erratic fluidity; dīpana activates receptive reactivity; conditioning harmonizes compound compatibility; cāraṇa builds assimilative strength; jāraṇa achieves stable fixation; the dual liquefaction steps establish homogeneity; rañjana yields crimson chromatic stability; the threefold sāraṇā imparts pervasive diffusion; and krāmaṇa/vedhana enable rapid permeation through biological tissues and metallic matrices.',
        technicalNote:
          'Functions as an explicit process-engineering specification table, pairing every chemical unit operation with its verifiable physical or pharmacological endpoint.',
      },
      {
        folioRef: 'Amṛtīkaraṇa 20.27–34',
        sectionTitle: 'Embodied Longevity (Jīvanmukti) & Synergy of Mercury with Prāṇāyāma',
        devanagari:
          'न केवलामरत्वाच्च न शिवत्वाद्भवेत्तथा।\nतद्द्वयोर्मेलनाच्च स्याज्जीवन्मुक्तिरियं स्मृता॥ २७॥\nदेहं विना न किञ्चित्स्याद्देहोऽयं सर्वसाधनम्।\nतस्माद्देहं प्रयत्नेन रक्षयेत्सर्वतः सदा॥ ३०॥\nदेहपाते धर्मनाशो धर्मनाशे क्रियाच्युतिः।\nक्रियाच्युतौ कुतो योगो योगभ्रंशे न चिद्भवेत्।\nचिदभावे कुतो मोक्षो मोक्षे भ्रष्टे न किञ्चन॥ ३१–३२॥\nपारदः पवनश्च स्यात्सर्वसिद्धिद उत्तमः।\nसम्मूर्च्छितौ मृतौ बद्धावुभौ पवनपारदौ।\nक्रमाद्रोगहरौ नित्यं मृत्युघ्नौ खेचरप्रदौ॥ ३३–३४॥',
        iast: 'na kevalāmaratvāc ca na śivatvād bhavet tathā |\ntaddvayor melanāc ca syāj jīvanmuktir iyaṁ smṛtā || 27 ||\ndehaṁ vinā na kiñcit syād deho’yaṁ sarvasādhanam |\ntasmād dehaṁ prayatnena rakṣayet sarvataḥ sadā || 30 ||\ndehapāte dharmanāśo dharmanāśe kriyācyutiḥ |\nkriyācyutau kuto yogo yogabhraṁśe na cid bhavet |\ncidabhāve kuto mokṣo mokṣe bhraṣṭe na kiñcana || 31–32 ||\npāradaḥ pavanaś ca syāt sarvasiddhida uttamaḥ |\nsammūrcchitau mṛtau baddhāv ubhau pavanapāradau |\nkramād rogaharau nityaṁ mṛtyughnau khecarapradau || 33–34 ||',
        translation:
          'Without the living body nothing can be accomplished; this body is the instrument of every endeavor (sarvasādhanam), and therefore it must be safeguarded with diligence at all times. When the body collapses, ethical action fails; without action, disciplined practice lapses; without practice, yoga and contemplative clarity cannot arise. Both mercury (pārada) and vital breath (pavana/prāṇa)—when systematically stilled, transformed, and stabilized—progressively eradicate disease, arrest senescence, and confer embodied mastery.',
        technicalNote:
          'Articulates the philosophical rationale of Indian Rasaśāstra (Rasadarśana): material pharmacology and physiological preservation are not opposed to contemplative discipline, but serve as its somatic foundation.',
      },
      {
        folioRef: 'Amṛtīkaraṇa 25.28–30 & 99',
        sectionTitle: 'Analytical Quality Assays for Metallic Bhasma (Vāritara, Rekhāpūrṇa, Apunarbhava) & Druti',
        devanagari:
          'मृतं तरति यत्तोये लोहं वारितरं हि तत्।\nअङ्गुष्ठतर्जनीघृष्टं यत्तद्रेखान्तरे विशेत्।\nमृतं लोहं तदुद्दिष्टं रेखापूर्णाभिधानतः॥ २८–२९॥\nगुडगुञ्जासुखस्पर्शमध्वाज्यैः सह योजितम्।\nन याति प्रकृतिं ध्मानादपुनर्भवमुच्यते॥ २९–३०॥\nनिर्लेपित्वं द्रवत्वं च तेजस्त्वं लघुता तथा।\nअसंयोगश्च सूतेन पञ्चधा द्रुतिलक्षणम्॥ ९९॥',
        iast: 'mṛtaṁ tarati yat toye lohaṁ vāritaraṁ hi tat |\naṅguṣṭhatarjanīghṛṣṭaṁ yat tad rekhāntare viśet |\nmṛtaṁ lohaṁ tad uddiṣṭaṁ rekhāpūrṇābhidhānataḥ || 28–29 ||\nguḍaguñjāsukhasparśamadhvājyaiḥ saha yojitam |\nna yāti prakṛtiṁ dhmānād apunarbhavam ucyate || 29–30 ||\nnirlepitvaṁ dravatvaṁ ca tejastvaṁ laghutā tathā |\nasaṁyogaś ca sūtena pañcadhā drutilakṣaṇam || 99 ||',
        translation:
          'An incinerated metal (bhasma) that floats upon still water is certified as Vāritara. When rubbed between thumb and forefinger, that which lodges cleanly into the microscopic skin-furrows is designated Rekhāpūrṇa. When mixed with reducing fluxes—jaggery, guñjā seeds, borax (ṭaṅkaṇa), honey, and ghee—and strongly blown in a furnace yet fails to revert to its free metallic state, it is certified as Apunarbhava (irreversible). Five criteria likewise define true mineral liquefaction (druti): non-adherence to vessels, fluidity, metallic luster, lightness, and instant miscibility with mercury.',
        technicalNote:
          'Defines quantitative pre-modern pharmacopoeial pass/fail tests: Vāritara verifies ultra-low bulk density and hydrophobic surface tension; Rekhāpūrṇa confirms sub-10 μm particle fineness; Apunarbhava tests complete chemical oxidation/mineralization with zero residual free heavy metal.',
      },
      {
        folioRef: 'Amṛtīkaraṇa 26.17–26',
        sectionTitle: 'Distillation Apparatus Specifications: Ūrdhva-Pātana & Tiryak-Pātana Retorts',
        devanagari:
          'अष्टाङ्गुलमिता सम्यक् वर्तुला चिपिटा तले।\nचतुरङ्गुलतः कण्ठादधो द्रोण्या समन्विता॥ १७–१८॥\nपूर्वे घटे रसं क्षिप्त्वा न्युब्जां दद्यात्परां घटीम्।\nपाल्यां द्रोण्यां क्षिपेत्तोयं पावकं ज्वालयेदधः।\nऊर्ध्वपातनयन्त्रं हि नन्दिना परिकीर्तितम्॥ २०–२१॥\nक्षिपेद्रसं घटे दीर्घे नताधोनालसंयुते।\nतन्नालं निक्षिपेदन्यघटकुक्ष्यन्तरे खलु।\nअधस्ताद्रसकुम्भस्य ज्वालयेत्तीव्रपावकम्।\nइतरस्मिन् घटे तोयं प्रक्षिपेत्स्वादुशीतलम्।\nतिर्यक्पातनमेतद्धि वार्तिकैरभिधीयते॥ २४–२६॥',
        iast: 'aṣṭāṅgulamitā samyak vartulā cipiṭā tale |\ncaturaṅgulataḥ kaṇṭhād adho droṇyā samanvitā || 17–18 ||\npūrve ghaṭe rasaṁ kṣiptvā nyubjāṁ dadyāt parāṁ ghaṭīm |\npālyāṁ droṇyāṁ kṣipet toyaṁ pāvakaṁ jvālayed adhaḥ |\nūrdhvapātanayantraṁ hi nandinā parikīrtitam || 20–21 ||\nkṣiped rasaṁ ghaṭe dīrghe natādhonālasaṁyute |\ntannālaṁ nikṣiped anyaghaṭakukṣyantare khalu |\nadhastād rasakumbhasya jvālayet tīvrapāvakam |\nitarasmin ghaṭe toyaṁ prakṣipet svāduśītalam |\ntiryakpātanam etad dhi vārtikair abhidhīyate || 24–26 ||',
        translation:
          'Construct a round flat-bottomed lower vessel measuring eight aṅgulas in diameter, fitted four aṅgulas below its neck with a circumferential cooling-trough (droṇī). Place the mercurial charge in the lower vessel, invert an upper condensing vessel over its rim, fill the cooling trough with cold water, and kindle fire beneath: this is the Ūrdhva-Pātana-Yantra (upward sublimation still) described by Nandi. Alternatively, place mercury inside an elongated retort equipped with a downward-sloping lateral delivery tube inserted into the belly of a second receiving vessel filled with cool water, and apply intense fire beneath the first vessel: this lateral condenser is designated Tiryak-Pātana-Yantra by laboratory masters.',
        technicalNote:
          'Provides exact dimensional metrology (aṅgula ≈ 1.9 cm) and thermal-condensation geometry for both vertical water-cooled sublimation stills and lateral sloped-tube distillation retorts—part of Ullāsa 26’s catalog of 48 yantras and 18 refractory crucibles (mūṣās).',
      },
      {
        folioRef: 'Kriyākaraṇa 1.9–10 & 7.27–28',
        sectionTitle: 'Twelve-Metal Taxonomy & Specific Incineration Reagents (Loha-Māraṇa)',
        devanagari:
          'स्वर्णरूप्यार्ककान्ताभ्रसत्वं तीक्ष्णं च मुण्डकम्।\nभुजङ्गं त्रपुसं चैव रीतिः कांस्यं च वर्तकम्।\nद्वादशैतानि लोहानि मण्डूरो लोहकिट्टकम्॥ १.९–१०॥\nनागेन स्वर्णं रजतं च ताप्यैः गन्धेन ताम्रं शिलया च नागम्।\nतालेन वङ्गं त्रिविधं तु लोहं नारीपयो घ्नन्ति च हिङ्गुलेन।\nतथाऽभ्रसत्वं बहिनोपलोहं वज्रेण सूतं विनिहन्ति सद्यः॥ ७.२७–२८॥',
        iast: 'svarṇarūpyārkakāntābhrasatvaṁ tīkṣṇaṁ ca muṇḍakam |\nbhujaṅgaṁ trapusaṁ caiva rītiḥ kāṁsyaṁ ca vartakam |\ndvādaśaitāni lohāni maṇḍūro lohakiṭṭakam || 1.9–10 ||\nnāgena svarṇaṁ rajataṁ ca tāpyaiḥ gandhena tāmraṁ śilayā ca nāgam |\ntālena vaṅgaṁ trividhaṁ tu lohaṁ nārīpayo ghnanti ca hiṅgulena |\ntathā’bhrasatvaṁ bahinopalohaṁ vajreṇa sūtaṁ vinihanti sadyaḥ || 7.27–28 ||',
        translation:
          'Gold (svarṇa), silver (rūpya), copper (arka), magnetite iron (kānta), mica-essence metal (abhrasatva), steel/high-carbon iron (tīkṣṇa), cast iron (muṇḍa), lead (bhujaṅga), tin (trapu), brass (rīti), bronze (kāṁsya), and five-metal bell alloy (vartaka)—these constitute the twelve metals (lohas), alongside iron slag (maṇḍūra). In standard metallic calcination (māraṇa), gold is paired with lead, silver with iron pyrites (mākṣika/tāpya), copper with sulfur (gandha), lead with realgar (manaḥśilā), tin with orpiment (haritāla), and the three grades of iron with cinnabar (hiṅgula).',
        technicalNote:
          'Distinguishes three metallurgical grades of iron—muṇḍa (cast/soft iron), tīkṣṇa (crucible steel), and kānta (magnetic lodestone-derived iron)—and tabulates selective chalcogenide/sulfide reagents (sulfur, pyrite, realgar, orpiment, cinnabar) used to lower calcination thresholds and produce stable mineral bhasmas.',
      },
    ],
    fullTextBook: {
      url: '/assets/aistudio/3276_anandakanda.txt',
      editionTitle: 'आनन्दकन्दः (Ānandakanda) — Complete 36-Ullāsa Critical Edition & Pariśiṣṭam',
      publicationInfo:
        'Mahābhairavokta · Ed. Śrī S. V. Radhakrishna Sastri; Eng. Intro. K. Vasudeva Sastri; Gen. Ed. T. Chandrasekharan · Madras Govt. Oriental Series No. LIX, Sarasvati Mahal Library, Tanjore (1952)',
      languageLabel: 'Sanskrit (Devanāgarī) + 1952 Eng. Intro',
      sizeLabel: '2.1 MB · Complete 29,295-Line Edition (~6,630 Verses)',
      lineCount: 29295,
      isDevanagariPrimary: true,
      sections: [
        { label: 'अमृतीकरणविश्रान्तिः · उल्लासः १ — Origin, Etymology & Impurities of Mercury', marker: 'अमृतीकरणं नाम प्रथमा विश्रान्तिः।', lineHint: 1529 },
        { label: 'अमृतीकरण · उल्लासः २–३ — Rasaśālā Laboratory, Worship & Fivefold Dīkṣā', marker: '॥ द्वितीयोल्लासः॥', lineHint: 1754 },
        { label: 'अमृतीकरण · उल्लासः ४–५ — Eighteen Mercurial Saṁskāras & Special Jāraṇā', marker: '॥चतुर्थोल्लासः॥', lineHint: 3045 },
        { label: 'अमृतीकरण · उल्लासः ६–१० — Dehavedha, Diamond/Gold/Iron/Mica & 15 Guṭikās', marker: '॥षष्ठ', lineHint: 5331 },
        { label: 'अमृतीकरण · उल्लासः ११–१४ — Bhūtakālāntaka, Śrīśaila, Sulfur & Viṣa', marker: '॥ एकादश उल्लासः॥', lineHint: 7701 },
        { label: 'अमृतीकरण · उल्लासः १५–१६ — Divine Botanical Rasāyanas & Aṅkola Kalpa', marker: '॥ पञ्चदश उल्लासः॥', lineHint: 8754 },
        { label: 'अमृतीकरण · उल्लासः १७–२२ — Uṣaḥpāna, Dinacaryā, Ṛtucaryā, Yoga & Vandāka', marker: '॥सप्तदश उल्लासः॥', lineHint: 11099 },
        { label: 'अमृतीकरण · उल्लासः २३–२४ — Special Rasabandhas & Herbal/Mineral Fixation', marker: '॥त्रयोविंश उल्लासः॥', lineHint: 14827 },
        { label: 'अमृतीकरण · उल्लासः २५ — Paribhāṣā Technical Terms, Bhasma Assays & Druti', marker: '॥पञ्चविंश', lineHint: 18345 },
        { label: 'अमृतीकरण · उल्लासः २६ — 48 Yantras, 18 Crucibles (Mūṣās), Koṣṭhīs & Puṭas', marker: '॥षड्विंश उल्लासः॥', lineHint: 18888 },
        { label: 'क्रियाकरणविश्रान्तिः · उल्लासः १ — Uparasas & Secondary Minerals', marker: '॥क्रियाकरणं नाम द्वितीया विश्रान्तिः॥', lineHint: 19872 },
        { label: 'क्रियाकरण · उल्लासः २–७ — Gold, Silver, Copper, Iron, Tin, Lead & Alloys', marker: '॥ द्वितीय उल्लासः॥', lineHint: 21284 },
        { label: 'क्रियाकरण · उल्लासः ८ — Nine Gems (Navaratna) & Uparatnas', marker: '॥ अष्टम उल्लासः॥', lineHint: 22781 },
        { label: 'क्रियाकरण · उल्लासः ९–१० — 64 Divyauṣadhis & 88 Mahauṣadhis', marker: '॥नवम उल्लासः॥', lineHint: 23645 },
        { label: 'परिशिष्टम् — Technical Lexicon, Comparative Rasaśāstra Apparatus & Alloys', marker: '॥परिशिष्टम्॥', lineHint: 25123 },
      ],
    },
    datestamp: '2026-12-03',
  },
  {
    id: 'iks-bharatanuvarnanam',
    accessionNumber: 'IKS.ACC.1925.16',
    titleIast: 'Bhāratānuvarṇanam',
    titleDevanagari: 'भारतानुवर्णनम्',
    titleEnglish: 'A Description of India: Sanskrit Encyclopaedic Survey of Indian Geography, Sciences, History, Crafts, and Society',
    subtitle: 'Three-part classical Sanskrit treatise (Bhūprakaraṇam, Purāvṛttaprakaraṇam, Ādhunikasthitiḥ) by Mahāmahopādhyāya T. Gaṇapati Śāstrī with an Introduction by Sylvain Lévi',
    discipline: 'silpa-yantra',
    disciplineLabel: 'Śilpa, Vāstu & Yantra',
    disciplineSanskrit: 'शिल्प, वास्तु एवं यन्त्र',
    author: 'Mahāmahopādhyāya T. Gaṇapati Śāstrī',
    authorSortName: 'Gaṇapati Śāstrī, T.',
    authorDates: '1860–1926 CE',
    authorViaf: 'https://viaf.org/viaf/27203893',
    authorWikidata: 'https://www.wikidata.org/wiki/Q7668249',
    dateLabel: '1925 CE (Intro. 1904)',
    yearNumeric: 1925,
    era: 'Modern Historiography & Critical Corpus',
    provenanceRegion: 'Thiruvananthapuram (Trivandrum), Travancore (Kerala)',
    schoolTradition: 'Trivandrum Sanskrit Series & Modern Indian Philological Historiography',
    holdingInstitution: 'Sridhara Power Press, Trivandrum (1925 Printed Critical Edition)',
    identifiers: {
      ark: 'ark:/82410/iks-bharatanuvarnanam',
      doi: '10.5281/iks.bvk.1925.16',
      oaiId: 'oai:bharatiyavijnanakosa.iks-archive.org:iks-bharatanuvarnanam',
      wikidataQid: 'Q7668249',
      ddc: '954.003',
      udc: '913:94:6(540)"1925"',
    },
    witness: {
      material: 'Archival Printed Monograph (Digitized UTF-8)',
      script: 'Devanāgarī',
      languageIso: 'sa',
      folioCount: 184,
      dimensionsCm: '21.8 × 14.0 cm',
      conditionNote:
        'Complete three-part Trivandrum edition (1925) with Prof. Sylvain Lévi’s English Introduction (Collège de France, Paris, October 1904), authorial bilingual philological footnotes, and Corrigenda.',
      license: 'CC BY-SA 4.0',
      licenseUrl: 'https://creativecommons.org/licenses/by-sa/4.0/',
    },
    imageUrl: '/src/assets/images/folio_samarangana_architecture_1796046350507.jpg',
    imageCaption:
      'Plate 16 — Architectural, geographic, and traditional material-culture survey plate representing Mahāmahopādhyāya T. Gaṇapati Śāstrī’s Bhāratānuvarṇanam (Trivandrum, 1925).',
    diagramType: 'vastu-mandala',
    abstract:
      'Composed in lucid classical Sanskrit prose by Mahāmahopādhyāya T. Gaṇapati Śāstrī—celebrated Curator of the Trivandrum Sanskrit Series and rediscoverer of Bhāsa’s thirteen plays—and introduced by Prof. Sylvain Lévi (Collège de France, 1904), Bhāratānuvarṇanam ("A Description of India") bridges traditional Indian scholarship with modern geographical and historical inquiry. Divided into three comprehensive parts—Bhūprakaraṇam (physical geography, Himalayan glaciology, river basins, classical janapadas, minerals, and climate), Purāvṛttaprakaraṇam (chronology, Vedic corpus, mathematics, astronomy, grammar, Āyurveda, philosophy, classical dynasties, and Sanskrit poetics), and Ādhunikasthitiḥ (village planning, climate-adapted vernacular housing, irrigation agriculture, metallurgy, textile and ivory crafts, commerce, and scholarly daily life)—it offers a unified Sanskrit panorama of Indian civilization and material knowledge.',
    scientificSignificance:
      'Documents empirical quantitative geography in Sanskrit (Himalayan snowlines at 16,200 ft southern / 17,400 ft northern slopes, glacial river recharge, and basin lengths), summarizes the global transmission of Indian decimal arithmetic, algebra, trigonometry, and Āyurveda, and records early 20th-century vernacular house engineering, water-wheel irrigation (ghaṭīyantra), metallurgical craft guilds, and banana-fiber textile innovation.',
    lcshSubjects: [
      'India — Description and travel — Sanskrit works',
      'India — Civilization — History',
      'Science — India — History',
      'Material culture — India — History',
      'Architecture, Domestic — India',
    ],
    iksKeywords: [
      'Bhāratānuvarṇanam',
      'T. Gaṇapati Śāstrī',
      'Bhūprakaraṇam',
      'Indian Geography & Hydrology',
      'Śilpa & Vernacular Architecture',
      'Jyautiṣa & Gaṇita History',
      'Bhāsa Plays',
      'Paṇḍita Dinacaryā',
    ],
    criticalEdition: {
      editors: 'Mahāmahopādhyāya T. Gaṇapati Śāstrī (Introduction by Prof. Sylvain Lévi)',
      publisher: 'Sridhara Power Press',
      place: 'Trivandrum',
      year: 1925,
      pages: 'Complete 3-Part Edition (Bhū-, Purāvṛtta- & Ādhunikasthiti-Prakaraṇas · 1,757 lines)',
    },
    folios: [
      {
        folioRef: 'Bhūprakaraṇam · Bhāratam',
        sectionTitle: 'Geographical Extent, Boundaries & Cartographic Dimensions of Bhārata',
        devanagari:
          'इदं तावद् \'भारतम्\' इत्याख्यायते, \'भरतखण्डम्\' इति च, यदधुना जना \'इन्द्या\' इति नाम्ना व्यवहरन्ति। अस्य \'भारतम्\' इति संज्ञा पुरा भरतनाम्ना चक्रवर्तिना परिपालनात् सिद्धा।\nअस्य सीमा हिमालयः सिन्धुनदः समुद्रश्च। तत्रोत्तरा सीमा हिमालयो भवति; पूर्वा सीमा भर्मदेशो वङ्गमहासमुद्रश्च; दक्षिणमहार्णवो दक्षिणा सीमा; पश्चिमसमुद्रः सिन्धुनदश्च पश्चिमा सीमा।\nअस्य दैर्घ्यम् उत्तरतः कश्मीरदेशात् प्रभृति दक्षिणत आ कुमार्याः १९०० क्रोशान् व्याप्नोति। अस्य विस्तारः पश्चिमतः सिन्धुमुखात् प्रभृति आ कामरूपस्य पूर्वावधेः १८०० क्रोशान् अतिगच्छति।',
        iast: 'idaṁ tāvad \'bhāratam\' ity ākhyāyate, \'bharatakhaṇḍam\' iti ca, yad adhunā janā \'indyā\' iti nāmnā vyavaharanti | asya \'bhāratam\' iti saṁjñā purā bharatanāmnā cakravartinā paripālanāt siddhā |\nasya sīmā himālayaḥ sindhunadaḥ samudraś ca | tatrottarā sīmā himālayo bhavati; pūrvā sīmā bharmadeśo vaṅgamahāsamudraś ca; dakṣiṇamahārṇavo dakṣiṇā sīmā; paścimasamudraḥ sindhunadaś ca paścimā sīmā |\nasya dairghyam uttarataḥ kaśmīradeśāt prabhṛti dakṣiṇata ā kumāryāḥ 1900 krośān vyāpnoti | asya vistāraḥ paścimatḥ sindhumukhāt prabhṛti ā kāmarūpasya pūrvāvadheḥ 1800 krośān atigacchati |',
        translation:
          'This land is designated Bhāratam and Bharatakhaṇḍam, known today as India, deriving its name from the ancient sovereign Bharata. Its natural boundaries are the Himalaya to the north, Burma (Suvarṇabhūmi) and the Bay of Bengal to the east, the Southern Ocean to the south, and the Arabian Sea and Indus River to the west. From Kashmir in the north to Kanyākumārī in the south its length spans 1,900 miles (krośa), and from the mouth of the Indus to eastern Kāmarūpa its breadth exceeds 1,800 miles.',
        technicalNote:
          'Adapts classical Sanskrit geographical vocabulary (krośa for English statute mile, akṣāṁśavṛtta for latitude parallels 23°–25° N along the Vindhyas) to express modern survey cartography in idiomatic Sanskrit prose.',
      },
      {
        folioRef: 'Bhūprakaraṇam · Parvatāḥ',
        sectionTitle: 'Himalayan Glaciology, Snowline Asymmetry & Non-Monsoon River Recharge',
        devanagari:
          'हिमालयः—\'हिमालयः\' पूर्वापरायतस्तिष्ठति। अयं १६०० क्रोशान् दीर्घस्त्रिंशतोत्तमांस्तदर्धावरांश्च क्रोशान् विस्तीर्णः। अस्य २३००० पदोन्नतानि शिखराणि पञ्चचत्वारिंशत् सन्ति; अस्य तुङ्गतमं शिखरं २९००० पदान्युच्छ्रयते।\nहिमालयस्य दक्षिणे पार्श्वे १६२०० पदेभ्य ऊर्ध्वे देशे हिमसंहतयः कठोराः सन्ति; उत्तरे पार्श्वे तु १७४०० पदेभ्य ऊर्ध्वे देशे ताः कठिनाः सन्ति। तासु काश्चिद् एकादशक्रोशदीर्घाः सार्धक्रोशविस्तीर्णाश्च दृश्यन्ते। एता उष्णकाले विलीनाः सत्यो नदीषु वृष्टिं विना जलमभिवर्धयन्ति।',
        iast: 'himālayaḥ—\'himālayaḥ\' pūrvāparāyatas tiṣṭhati | ayaṁ 1600 krośān dīrghas triṁśatottarāṁs tadardhāvarāṁś ca krośān vistīrṇaḥ | asya 23000 padonnatāni śikharāṇi pañcacatvāriṁśat santi; asya tuṅgatamaṁ śikharaṁ 29000 padāny ucchrayate |\nhimālayasya dakṣiṇe pārśve 16200 padebhya ūrdhve deśe himasaṁhatayaḥ kaṭhorāḥ santi; uttare pārśve tu 17400 padebhya ūrdhve deśe tāḥ kaṭhināḥ santi | tāsu kāścid ekādaśakrośadīrghāḥ sārdhakrośavistīrṇāś ca dṛśyante | etā uṣṇakāle vilīnāḥ satyo nadīṣu vṛṣṭiṁ vinā jalam abhivardhayanti |',
        translation:
          'The Himalaya stretches east-to-west for 1,600 miles, boasting forty-five peaks exceeding 23,000 feet and its highest summit rising 29,000 feet. On its southern flank permanent glaciers solidify above 16,200 feet, whereas on its northern flank the snowline lies higher at 17,400 feet; some glaciers extend eleven miles in length and one-and-a-half miles in width. Melting during summer heat, they sustain the rivers even in the absence of rainfall.',
        technicalNote:
          'Documents the climatic snowline elevation asymmetry between the moisture-receiving southern Himalayan slope and the drier Tibetan northern slope, alongside summer glacial meltwater hydrology.',
      },
      {
        folioRef: 'Purāvṛttaprakaraṇam · Jyautiṣaṁ Gaṇitaṁ ca',
        sectionTitle: 'Śulbasūtra Geometry, Decimal Positional System & Global Transmission of Algebra',
        devanagari:
          'यज्ञकर्मणाम् अनुष्ठाने कालनियम आर्याणाम् आवश्यकः। अतस्तैर्ज्यौतिषस्य तत्त्वं स्वयम् उपज्ञातुम् आरब्धम्; कालेन च सम्यग् अवधारितम्।\nयज्ञवेद्या निर्माण उपयोगाय क्षेत्रगणितम् आर्या ददृशुः। एतद् एव प्रमेयम् अधिकृत्य शुल्बसूत्रं प्रवृत्तम्। तच्च कल्पसूत्रेऽन्तर्भवति।\nबीजगणितेऽङ्कगणिते चार्याणाम् असाधारणं नैपुण्यम्। त एव जगति दशगुणितविद्याया उपज्ञातार आसन्। इयं बीजगणितं त्रिकोणगणितम् इत्येते विषयाः संस्कृताद् आरभभाषाम् उपसङ्क्रान्ताः। ततस्तत्सकाशाद् यौरोपैः प्रथमं विदिताः।',
        iast: 'yajñakarmaṇām anuṣṭhāne kālaniyama āryāṇām āvaśyakaḥ | atas tair jyautiṣasya tattvaṁ svayam upajñātum ārabdham; kālena ca samyag avadhāritam |\nyajñavedyā nirmāṇa upayogāya kṣetragaṇitam āryā dadṛśuḥ | etad eva prameyam adhikṛtya śulbasūtraṁ pravṛttam | tac ca kalpasūtre’ntarbhavati |\nbījagaṇite’ṅkagaṇite cāryāṇām asādhāraṇaṁ naipuṇyam | ta eva jagati daśaguṇitavidyāyā upajñātāra āsan | iyaṁ bījagaṇitaṁ trikoṇagaṇitam ity ete viṣayāḥ saṁskṛtād ārabhabhāṣām upasaṅkrāntāḥ | tatas tatsakāśād yauropaiḥ prathamaṁ viditāḥ |',
        translation:
          'Precise timekeeping was indispensable for Vedic rites, prompting the independent discovery and systematization of astronomy (jyautiṣa). For constructing ritual altars they developed geometry (kṣetragaṇita), codified in the Śulbasūtras within the Kalpasūtra corpus. Achieving extraordinary mastery in algebra (bījagaṇita) and arithmetic (aṅkagaṇita), they originated the world’s decimal positional system (daśaguṇitavidyā); decimal arithmetic, algebra, and trigonometry passed from Sanskrit into Arabic, and thence became known to Europe.',
        technicalNote:
          'Traces the historical transmission corridor (Sanskrit → Arabic → Europe) for decimal notation, algebra, and trigonometry, citing Āryabhaṭa, Varāhamihira, and Bhāskara II’s Siddhāntaśiromaṇi.',
      },
      {
        folioRef: 'Purāvṛttaprakaraṇam · Vyākaraṇam & Vaidyakam',
        sectionTitle: 'Pāṇinian Generative Grammar & Global Influence of Classical Āyurveda',
        devanagari:
          'इदं नाम व्याकरणस्य तत्त्वं, यत् कतिपयान् धातूनवलम्ब्य सहस्रशः पदानि साध्यन्ते। एतद् अनेकवर्षसहस्रेभ्यः प्रागेवार्यैर्विदितम् आसीत्। अनेन व्याकरणेन दर्शितमार्गा यौरोपपण्डिताः शब्दव्युत्पत्तिशास्त्रं दृष्टवन्तः।\nआर्याणां वैद्यकम् अतिबहोः कालात् प्रभृति संसिद्धं प्रथते। तेषु मुख्यौ प्राञ्चौ ग्रन्थौ चरकसंहिता सुश्रुतसंहिता च। अत्र रोगा, निदानानि वीर्यवन्ति विचित्राण्यौषधानि, शस्त्रक्रिया च सूक्ष्मम् उपदिश्यन्ते। यवनवैद्यकस्योपज्ञाता \'हिप्पोक्रिटीशो\'ऽपि बहूनाम् औषधानां विज्ञानं हिन्दुसकाशाल्लब्धवान्।',
        iast: 'idaṁ nāma vyākaraṇasya tattvaṁ, yat katipayān dhātūn avalambya sahasraśaḥ padāni sādhyante | etad anekavarṣasahasrebhyaḥ prāg evāryair viditam āsīt | anena vyākaraṇena darśitamārgā yauropapaṇḍitāḥ śabdavyutpattiśāstraṁ dṛṣṭavantaḥ |\nāryāṇāṁ vaidyakam atibahoḥ kālāt prabhṛti saṁsiddhaṁ prathate | teṣu mukhyau prāñcau granthau carakasaṁhitā suśrutasaṁhitā ca | atra rogā, nidānāni vīryavanti vicitrāṇy auṣadhāni, śastrakriyā ca sūkṣmam upadiśyante | yavanavaidyakasyopajñātā \'hippokriṭīśo\'’pi bahūnām auṣadhānāṁ vijñānaṁ hindusakāśāl labdhavān |',
        translation:
          'The core principle of Vyākaraṇa is deriving thousands of inflected words algorithmically from a compact set of verbal roots (dhātu)—a discovery that guided European scholars in founding comparative philology (śabdavyutpattiśāstra). Likewise, classical Indian medicine—anchored in the Caraka and Suśruta Saṁhitās—taught pathology, diagnostics, potent pharmacopoeia, and refined surgery, influencing Arabic medical learning and even Greek materia medica.',
        technicalNote:
          'Highlights both Pāṇini’s root-based generative morphology (and Bhartṛhari’s Vākyapadīya) and the early international diffusion of Indian pharmacology and snake-venom toxicology.',
      },
      {
        folioRef: 'Purāvṛttaprakaraṇam · Kavayaḥ Kāvyāni ca (Bhāsa)',
        sectionTitle: 'Rediscovery & Trivandrum Publication of Bhāsa’s Thirteen Sanskrit Plays',
        devanagari:
          'भासः—भासः कालिदासेन भट्टबाणेन अन्यैश्च महाकविभिरुपश्लोकितमहिमा तदुपजीव्यो वाल्मीकिव्यासपङ्क्तिनिवेश्यो बहुनाटककर्ता पुराणः कविः। \'स्वप्नवासवदत्तम्\' \'प्रतिज्ञायौगन्धरायणम्\' \'पञ्चरात्रं\' \'मध्यमव्यायोगो\' \'दूतवाक्यं\' \'दूतघटोत्कचं\' \'कर्णभारः\' \'ऊरुभङ्गम्\' \'अभिषेकनाटकम्\' \'बालचरितं\' \'चारुदत्तम्\' \'अविमारकं\' \'प्रतिमानाटकम्\' इति त्रयोदश नाटकानि न्यायैरुपपन्नैर्भासकृतित्वेनावधारितानि अस्माभिरनन्तशयनराजकीयसंस्कृतग्रन्थावलौ प्रकाशितानि।',
        iast: 'bhāsaḥ—bhāsaḥ kālidāsena bhaṭṭabāṇena anyaiś ca mahākavibhir upaślokitamahimā tadupajīvyo vālmīkivyāsapaṅktiniveśyo bahunāṭakakartā purāṇaḥ kaviḥ | \'svapnavāsavadattam\' \'pratijñāyaugandharāyaṇam\' \'pañcarātraṁ\' \'madhyamavyāyogo\' \'dūtavākyaṁ\' \'dūtaghaṭotkacaṁ\' \'karṇabhāraḥ\' \'ūrubhaṅgam\' \'abhiṣekanāṭakam\' \'bālacaritaṁ\' \'cārudattam\' \'avimārakaṁ\' \'pratimānāṭakam\' iti trayodaśa nāṭakāni nyāyair upapannair bhāsakṛtitvenāvadhāritāni asmābhir anantaśayanarājakīyasaṁskṛtagranthāvalau prakāśitāni |',
        translation:
          'Bhāsa, the ancient dramatist praised by Kālidāsa and Bāṇabhaṭṭa, stands beside Vālmīki and Vyāsa. Thirteen dramas—Svapnavāsavadattam, Pratijñāyaugandharāyaṇam, Pañcarātram, Madhyamavyāyoga, Dūtavākyam, Dūtaghaṭotkacam, Karṇabhāra, Ūrubhaṅgam, Abhiṣekanāṭakam, Bālacaritam, Cārudattam, Avimārakam, and Pratimānāṭakam—having been established as Bhāsa’s works through critical textual reasoning, have been published by us in the Trivandrum Sanskrit Series (Anantaśayana-Rājakīya-Saṁskṛta-Granthāvalī).',
        technicalNote:
          'First-person archival statement by T. Gaṇapati Śāstrī documenting his epochal 1912–1915 manuscript discovery in Travancore—one of the greatest textual breakthroughs in modern Sanskrit philology.',
      },
      {
        folioRef: 'Ādhunikasthitiḥ · Grāmaḥ & Gṛhāṇi',
        sectionTitle: 'Village Spatial Planning & Climate-Adapted Vernacular Roof Engineering',
        devanagari:
          'केषुचिद् ग्रामेषु नदी पोषिका भवति केषुचित् कुल्या; केषुचित् तटाकाः। केषुचिद् ग्रामेषु नद्यास्तटाकस्य वाभावेऽपि प्रभूतजलान् कूपान् स्नानपानयोः कृषौ च जना नदीनिर्विशेषम् उपयुञ्जते।\nगृहस्य पटलं प्रवणाकारं तालपत्रैः केरपत्रैर्धान्यस्तम्बैस्तृणविशेषैर्लोष्टविशेषैर्वा विरच्यते। अल्पवृष्टिषु देशेषु गृहस्योर्ध्वावरणम् इष्टकाचूर्णनिबद्धं समतलाकारं क्रियते। बहुवृष्टिपातेषु केरलादिषु देशेषु पुनस्तथाविधम् ऊर्ध्वावरणं प्रायेण वर्ज्यते।',
        iast: 'keṣucid grāmeṣu nadī poṣikā bhavati keṣucit kulyā; keṣucit taṭākāḥ | keṣucid grāmeṣu nadyās taṭākasya vābhāve’pi prabhūtajalan kūpān snānapānayoḥ kṛṣau ca janā nadīnirviśeṣam upayuñjate |\ngṛhasya paṭalaṁ pravaṇākāraṁ tālapatraiḥ kerapatrair dhānyastambais tṛṇaviśeṣair loṣṭaviśeṣair vā viracyate | alpavṛṣṭiṣu deśeṣu gṛhasyordhvāvaraṇam iṣṭakācūrṇanibaddhaṁ samatalākāraṁ kriyate | bahuvṛṣṭipāteṣu keralādiṣu deśeṣu punas tathāvidham ūrdhvāvaraṇaṁ prāyeṇa varjyate |',
        translation:
          'Villages are sustained by rivers, irrigation channels (kulyā), tanks (taṭāka), or deep perennial wells serving both domestic and agricultural water needs. Vernacular house roofs are pitched with palmyra or coconut thatch, straw, or clay tiles (loṣṭaviśeṣa); in low-rainfall regions flat roofs bonded with lime-brick mortar (iṣṭakācūrṇa) are preferred, whereas in high-rainfall zones such as Kerala flat roofs are deliberately avoided in favor of steep monsoon-shedding slopes.',
        technicalNote:
          'Captures empirical climate-responsive vernacular architecture (sloped tile/thatch roofing for heavy monsoon precipitation vs. lime-surkhi flat terraces in arid zones) and multi-source village hydrology.',
      },
      {
        folioRef: 'Ādhunikasthitiḥ · Kṛṣiḥ & Śilpam',
        sectionTitle: 'Tripartite Irrigation Taxonomy, Metalwork, Ivory Carving & Banana-Fiber Weaving',
        devanagari:
          'कृष्याश्च भूमयस्त्रिविधा भवन्ति—काश्चिन्नदीमातृकाः, यासु नदीजलैर्व्रीहयः सम्पद्यन्ते। काश्चित् कूपमातृकाः, यासु महोत्सानां कूपानां जलैर्घटीयन्त्रोपनीतैः सस्यानि फलन्ति। काश्चिद् देवमातृकाः, यासु यथाकालम् अभिवृष्टे पर्जन्ये धान्यानि समृध्यन्ते।\nअयसा पित्तलेन सीसेन ताम्रेण रजतेन स्वर्णेन च नानारूपाणि शिल्पानि शिल्पिनस्तन्वन्ति। गजदन्तैः फलकानां पुत्रिकाणां देवप्रतिमानां च शिल्पं विस्मयावहं केरलीयाः साधयन्ति। उच्छुष्काणां कदलीत्वचां सूक्ष्मतन्तुभिर्वस्त्रम् आच्छादनं च दर्शनीयम् आधुनिका वयन्ति।',
        iast: 'kṛṣyāś ca bhūmayas trividhā bhavanti—kāścin nadīmātṛkāḥ, yāsu nadījalair vrīhayaḥ sampadyante | kāścit kūpamātṛkāḥ, yāsu mahotsānāṁ kūpānāṁ jalair ghaṭīyantropanītaiḥ sasyāni phalanti | kāścid devamātṛkāḥ, yāsu yathākālam abhivṛṣṭe parjanye dhānyāni samṛdhyante |\nayasā pittalena sīsena tāmreṇa rajatena svarṇena ca nānārūpāṇi śilpāni śilpinas tanvanti | gajadantaiḥ phalakānāṁ putrikāṇāṁ devapratimānāṁ ca śilpaṁ vismayāvahaṁ keralīyāḥ sādhayanti | ucchuṣkānāṁ kadalītvacāṁ sūkṣmatantubhir vastram ācchādanaṁ ca darśanīyam ādhunikā vayanti |',
        translation:
          'Agricultural lands fall into three hydrological classes: river-fed (nadīmātṛkā), well-fed using bucket water-wheels (kūpamātṛkā with ghaṭīyantra), and rain-fed (devamātṛkā). Craft guilds fashion locks, fasteners, tools, vessels, and fine wares from iron, brass, lead, copper, silver, and gold; Kerala artisans excel in intricate ivory sculpture, Kashmiri weavers in fine woolens, and contemporary craftspeople weave attractive fabrics from fine fibers extracted from dried banana stems (kadalītvak).',
        technicalNote:
          'Combines classical Kauṭilyan/Kṛṣi-śāstra agro-hydrological land classification with first-hand 1904–1925 ethnography of Indian metallurgy, lapidary grinding (śāṇa), brocade weaving, and natural-fiber textile engineering.',
      },
      {
        folioRef: 'Ādhunikasthitiḥ · Paṇḍitasya Dinacaryā',
        sectionTitle: 'The Daily Intellectual & Civic Routine of a Traditional Sanskrit Scholar',
        devanagari:
          'ते हि ब्राह्मे तदुत्तरे वा मुहूर्त्ते शयनाद् उत्तिष्ठन्ति; अर्वाग् अष्टमहोराया गृहम् आगत्य वेदस्योपनिषदो वा पारायणं तन्वन्ति; उपनिषदं ब्रह्मसूत्रभाष्यं वा शिष्यान् अध्यापयन्ति। द्वित्रहोरास्वतीतासु व्याकरणं तर्कं मीमांसां काव्यानि चासायं शिष्यान् अध्यापयन्ति। सर्वम् इदम् अध्यापनं प्रायशो भृतिरहितं भवति। ते हि शिष्याणां शुश्रूषया भक्तिपूर्वया परितुष्यन्ति।',
        iast: 'te hi brāhme taduttare vā muhūrtte śayanād uttiṣṭhanti; arvāg aṣṭamahorāyā gṛham āgatya vedasyopaniṣado vā pārāyaṇaṁ tanvanti; upaniṣadaṁ brahmasūtrabhāṣyaṁ vā śiṣyān adhyāpayanti | dvitrahorāsv atītāsu vyākaraṇaṁ tarkaṁ mīmāṁsāṁ kāvyāni cāsāyaṁ śiṣyān adhyāpayanti | sarvam idam adhyayanaṁ prāyaśo bhṛtirahitaṁ bhavati | te hi śiṣyāṇāṁ śuśrūṣayā bhaktipūrvayā parituṣyanti |',
        translation:
          'Rising before dawn (brāhmamuhūrta), traditional Sanskrit scholars complete morning contemplation and ablutions, then before eight o’clock teach the Upaniṣads, Brahmasūtrabhāṣya, and Bhagavadgītā at home. After midday study and household accounting, they spend the afternoon until dusk instructing students in grammar (vyākaraṇa), logic (tarka), Mīmāṁsā, and classical poetry (kāvya)—nearly all of it tuition-free (bhṛtirahita), sustained by the devotion of their pupils.',
        technicalNote:
          'Preserves a rare insider ethnographic portrait of traditional open-access Sanskrit gurukula pedagogy (free daily instruction across Vedānta, Vyākaraṇa, Nyāya, Mīmāṁsā, and Kāvya) in early 20th-century Kerala and India.',
      },
    ],
    fullTextBook: {
      url: '/assets/aistudio/10204_5638c778.txt',
      editionTitle: 'भारतानुवर्णनम् (Bhāratānuvarṇanam) — Complete 3-Part Trivandrum Critical Edition (1925)',
      publicationInfo:
        'Mahāmahopādhyāya T. Gaṇapati Śāstrī · Introduction by Prof. Sylvain Lévi (Collège de France, 1904) · Sridhara Power Press, Trivandrum (1925)',
      languageLabel: 'Sanskrit (Devanāgarī) + 1904 Eng. Intro',
      sizeLabel: '293 KB · Complete 1,757-Line Edition (3 Parts)',
      lineCount: 1757,
      isDevanagariPrimary: true,
      sections: [
        { label: 'भूप्रकरणम् — Part I: Boundaries, Mountains, Rivers & Lakes', marker: 'भूप्रकरणं नाम प्रथमो भागः।', lineHint: 236 },
        { label: 'भूप्रकरणम् — Janapadas, Cities, Crops, Minerals & Climate', marker: 'जनपदा नगराणि च.', lineHint: 400 },
        { label: 'पुरावृत्तप्रकरणम् — Part II: Chronology, Vedas, Education & Polity', marker: 'पुरावृत्तप्रकरणं नाम द्वितीयो भागः।', lineHint: 559 },
        { label: 'पुरावृत्तप्रकरणम् — Astronomy, Mathematics, Grammar, Āyurveda & Darśanas', marker: 'ज्यौतिषं गणितं च.', lineHint: 856 },
        { label: 'पुरावृत्तप्रकरणम् — Buddhism, Jainism, Mauryas, Guptas & Dynasties', marker: 'बुद्धमतम्.', lineHint: 939 },
        { label: 'पुरावृत्तप्रकरणम् — Sanskrit Poetics, Bhāsa’s 13 Plays & Classical Poets', marker: 'साहित्यम् .', lineHint: 1199 },
        { label: 'आधुनिकस्थितिः — Part III: Temples, Villages, Houses, Crafts & Paṇḍita Routine', marker: 'आधुनिकस्थितिर्नाम तृतीयो भागः.', lineHint: 1397 },
      ],
    },
    datestamp: '2026-12-03',
  },
  {
    id: 'iks-brahmacatuspadi',
    accessionNumber: 'IKS.ACC.1952.17',
    titleIast: 'Brahmacatuṣpadī',
    titleDevanagari: 'ब्रह्मचतुष्पदी',
    titleEnglish: 'The Fourfold Architecture of Brahman: Vedic Cosmology, Physics, Cellular Biology, and Dynamics of Flux',
    subtitle: 'Part (1) Brahmavijñāna-vibhāge · (6) Vijñānamadhusūdane by Paṇḍita Madhusūdana Śarmā Ojhā (Maithila), ed. Paṇḍita Pradyumna Śarmā, with Bhūmikā by MM. Giridhara Śarmā Caturvedī',
    discipline: 'ganita-jyotisa',
    disciplineLabel: 'Gaṇita & Jyotiṣa',
    disciplineSanskrit: 'गणित एवं ज्योतिष',
    author: 'Paṇḍita Madhusūdana Śarmā Ojhā (Maithila)',
    authorSortName: 'Ojhā, Madhusūdana Śarmā',
    authorDates: '1866–1939 CE',
    authorViaf: 'https://viaf.org/viaf/27302685',
    authorWikidata: 'https://www.wikidata.org/wiki/Q6727456',
    dateLabel: '1952 CE (V.S. 2009, 2nd Ed.)',
    yearNumeric: 1952,
    era: 'Modern Historiography & Critical Corpus',
    provenanceRegion: 'Jaipur, Rajasthan (Maithila Scholarly Lineage)',
    schoolTradition: 'Jaipur Vedic Science School (Vijñānamadhusūdana / Brahmavijñāna)',
    holdingInstitution: 'Pradyumna Śarmā Archival Edition, Jaipur (Vikrama Saṁvat 2009 / 1952 CE)',
    identifiers: {
      ark: 'ark:/82410/iks-brahmacatuspadi',
      doi: '10.5281/iks.bvk.1952.17',
      oaiId: 'oai:bharatiyavijnanakosa.iks-archive.org:iks-brahmacatuspadi',
      wikidataQid: 'Q6727456',
      ddc: '181.48',
      udc: '524.8:113(540)"1952"',
    },
    witness: {
      material: 'Archival Printed Monograph (Digitized UTF-8)',
      script: 'Devanāgarī',
      languageIso: 'sa',
      folioCount: 212,
      dimensionsCm: '24.2 × 16.0 cm',
      conditionNote:
        'Complete 2nd Jaipur edition (Vikrama Saṁvat 2009 / 1952 CE, print run 500) containing MM. Giridhara Śarmā Caturvedī’s Hindi Bhūmikā (23 Feb 1952), 170-topic Viṣayatālikā, Brahmaparibhāṣā, Paricchedas 1, 4, 5, and 6 (Paricchedas 2–3 unrecovered in author’s notebooks), analytical schematic tables, authorial footnotes, and Śuddhipatram.',
      license: 'CC BY-SA 4.0',
      licenseUrl: 'https://creativecommons.org/licenses/by-sa/4.0/',
    },
    imageUrl: '/src/assets/images/folio_aryabhatiya_astronomy_1796046185889.jpg',
    imageCaption:
      'Plate 17 — Vedic cosmological and astronomical sphere plate representing Paṇḍita Madhusūdana Ojhā’s Brahmacatuṣpadī (Jaipur, V.S. 2009 / 1952 CE).',
    diagramType: 'kerala-orbit',
    abstract:
      'Composed by the pioneering Vedic polymath Samīkṣācakravartī Vidyāvācaspati Mahāmahopadeśaka Paṇḍita Madhusūdana Śarmā Ojhā (Maithila) as the sixth monograph in his Vijñānamadhusūdana (Brahmavijñāna) corpus, Brahmacatuṣpadī expounds a rigorous scientific cosmology of the fourfold, sixteen-kalā Brahman: Gūḍhātmā (unmanifest force-substrate), Śipiviṣṭa (subtle spatial-radiative matrix), Adhiyajña (dynamic exchange of forces and elements), and Virāṭ (observable universe). Across its Brahmaparibhāṣā prose sūtras and four surviving metrical Paricchedas (Prajāpati, Virāṭ [Parameśvara-, Īśvara-, and Jīva-Darśanas], Ātma, and Gatividyā), Ojhā systematically links Vedic concepts of Veda, Prajāpati, Yajña, Sūtrātmā, and Ṣoḍaśīndra to spherical optics, center-of-mass mechanics, nested astronomical hierarchies, gravitational binding, optical perception, sixteen physiological chemical elements, asexual cellular fission (sṛmara), and steady-state metabolic flux (nityagati).',
    scientificSignificance:
      'Constructs an original Sanskrit scientific vocabulary bridging Vedic cosmology with 20th-century physics, chemistry, and biology—defining center of mass (nābhibindu), perspective geometry and 360-ray projection (vitāna/chandoveda), five-tier nested stellar-planetary-lunar systems bound by gravitational sūtrātmā, correlation of Pippalāda’s sixteen kalās with the sixteen biochemical elements of the human body (O, H, N, C, S, P, Na, K, Ca, Mg, Li, Cl, F, I, Si, Fe), unicellular binary fission (sṛmara), and a steady-state flux theory of biological metabolism (nityagati).',
    lcshSubjects: [
      'Vedic cosmology — Sanskrit texts',
      'Hindu philosophy and science',
      'Cosmology — India — 20th century',
      'Astronomy, Hindu — Philosophy',
      'Biology — Philosophy — India',
    ],
    iksKeywords: [
      'Brahmacatuṣpadī',
      'Madhusūdana Ojhā',
      'Brahmavijñāna',
      'Prajāpati & Yajña',
      'Vitāna & Chandoveda Optics',
      'Brahmāśvattha Pañcaskandha',
      'Ṣoḍaśīndra 16 Elements',
      'Sṛmara Cellular Fission',
      'Gatividyā',
    ],
    criticalEdition: {
      editors: 'Paṇḍita Pradyumna Śarmā (Preface by MM. Giridhara Śarmā Caturvedī)',
      publisher: 'Pradyumna Śarmā (Jaipur Sanskrit Press)',
      place: 'Jaipur',
      year: 1952,
      pages: 'Complete 2nd Edition (V.S. 2009 · Bhūmikā, Brahmaparibhāṣā & Paricchedas 1, 4, 5, 6 · 8,885 lines)',
    },
    folios: [
      {
        folioRef: 'Brahmaparibhāṣā · Sūtra 1–2',
        sectionTitle: 'Axiomatic Definition of Fourfold Brahman (Āyatana, Dharma, Antaryāmī & Sūtra)',
        devanagari:
          '(१) ब्रह्म तदुच्यते यत इदं सर्वमभूद् भवति भविष्यति च यत्र प्रत्यतिष्ठत् प्रतितिष्ठति प्रतिष्ठास्यति च यत्राऽप्यगादप्येत्यपेष्यति च तद् ब्रह्म॥\n(२) ब्रह्मेदं चतुष्पात् प्रतिपद्यते—आयतनं धर्मश्चान्तर्यामी, सूत्रं च। आयतनापेक्षं ब्रह्मणि सर्वम् धर्मापेक्षं सर्वं ब्रह्म। अन्तर्याम्यपेक्षमन्यदलिप्तं ब्रह्म। सूत्रापेक्षं सर्वस्मिन् ब्रह्म॥',
        iast: '(1) brahma tad ucyate yata idaṁ sarvam abhūd bhavati bhaviṣyati ca yatra pratyatiṣṭhat pratitiṣṭhati pratiṣṭhāsyati ca yatrā’pyagād apyety apeṣyati ca tad brahma ||\n(2) brahmedaṁ catuṣpāt pratipadyate—āyatanaṁ dharmaś cāntaryāmī, sūtraṁ ca | āyatanāpekṣaṁ brahmaṇi sarvam dharmāpekṣaṁ sarvaṁ brahma | antaryāmyapekṣam anyad aliptaṁ brahma | sūtrāpekṣaṁ sarvasmin brahma ||',
        translation:
          '(1) That is called Brahman from which all this originated, originates, and shall originate; in which it rested, rests, and shall rest; and into which it dissolved, dissolves, and shall dissolve. (2) This Brahman is understood as fourfold (catuṣpāt): Field/Container (āyatana), Property/Law (dharma), Inner Regulator (antaryāmī), and Binding Thread (sūtra). With reference to āyatana, everything is in Brahman; with reference to dharma, everything is Brahman; with reference to antaryāmī, Brahman stands distinct and untainted; with reference to sūtra, Brahman pervades every entity.',
        technicalNote:
          'Establishes a formal four-axis logical framework reconciling seemingly contradictory Upaniṣadic statements (immanence, identity, transcendence, and structural connectivity) by indexing each to a distinct analytical referent: spatial-temporal frame (āyatana), intrinsic law (dharma), regulatory invariance (antaryāmī), and continuous field-coupling (sūtra).',
      },
      {
        folioRef: 'Pariccheda 1 · Śāstrasaṅgraha',
        sectionTitle: 'The Fourfold Sixteen-Kalā Architecture (Gūḍhātmā, Śipiviṣṭa, Adhiyajña & Virāṭ)',
        devanagari:
          'प्रजापतिर्जीव उतेश्वरोऽसौ परमेश्वरश्चेति चतुर्भिरेतैः।\nरूपैः परं ब्रह्म विभाति तस्माद् व्याख्यायते ब्रह्मचतुष्पदीयम्॥',
        iast: 'prajāpatir jīva uteśvaro’sau parameśvaraś ceti caturbhir etaiḥ |\nrūpaiḥ paraṁ brahma vibhāti tasmād vyākhyāyate brahmacatuṣpadīyam ||',
        translation:
          'The Supreme Brahman shines forth through four fundamental modes—Prajāpati (creative archetype), Jīva (embodied sentient system), Īśvara (cosmic planetary/stellar order), and Parameśvara (unbounded totality)—therefore this treatise, Brahmacatuṣpadī ("The Fourfold Discourse on Brahman"), is expounded.',
        technicalNote:
          'Serves as the programmatic maṅgalācaraṇa and structural key of the monograph: the ensuing Śāstrasaṅgraha expands this fourfold scheme into four cosmic strata—Gūḍhātmā, Śipiviṣṭa, Adhiyajña, and Virāṭ—each containing four subdivisions to form the Vedic sixteen-kalā (Ṣoḍaśakala) Puruṣa.',
      },
      {
        folioRef: 'Pariccheda 1 · Vitānaveda',
        sectionTitle: 'Center of Mass (Nābhibindu), Surface Boundary & 360-Ray Spherical Projection',
        devanagari:
          'नायामविस्तारमयः प्रदेशो यस्यास्ति बिन्दुध्रियते स नाभौ।\nसा वस्तुभारस्य तुलास्ति तस्मिन् स्थिते स्थितं वस्तु गते गतं स्यात्॥\nहस्तस्य वस्तु स्पृशतो यतः स्याद् व्याहन्यमाना गविरुल्बणं यत्।\nतन्मूर्तिपृष्ठं बहिरस्य पृष्ठं दृष्टिर्यतो वाक् क्रमतेऽथ नोर्ध्वम्॥\nतन्नाभिविन्दोरिह बाह्यपृष्ठे सूत्राणि षष्टित्रिशतीमितानि।\nततोंशऽसाम्यं विषमेऽपि पृष्ठे बाह्येऽन्तरे मूर्त इति प्रतीमः॥',
        iast: 'nāyāmavistāramayaḥ pradeśo yasyāsti bindur dhriyate sa nābhau |\nsā vastubhārasya tulāsti tasmin sthite sthitaṁ vastu gate gataṁ syāt ||\nhastasya vastu spṛśato yataḥ syād vyāhanyamānā gatir ulbaṇaṁ yat |\ntanmūrtipṛṣṭhaṁ bahir asya pṛṣṭhaṁ dṛṣṭir yato vāk kramate’tha nordhvam ||\ntannābhibindor iha bāhyapṛṣṭhe sūtrāṇi ṣaṣṭitriśatīmitāni |\ntato’ṁśasāmyaṁ viṣame’pi pṛṣṭhe bāhye’ntare mūrta iti pratīmaḥ ||',
        translation:
          'A dimensionless point possessing neither length nor breadth is held at the center (nābhibindu): it is the balance-point of a body’s weight (vastubhārasya tulā)—when it remains stationary the object stays at rest, and when it moves the object moves. Where a touching hand meets tangible resistance lies the solid surface (mūrtipṛṣṭha); beyond it extends the outer perceptual horizon (bāhyapṛṣṭha) where visual rays terminate. From that central point 360 radial lines extend to the outer surface, establishing angular equivalence across irregular internal and external surfaces.',
        technicalNote:
          'Presents an extraordinary geometric-mechanical interpretation of Vedic Vitānaveda and Chandoveda: defining a Euclidean point, center of gravity, tactile boundary versus optical field boundary, and 360-degree radial angular projection (ṣaṣṭitriśatīmitāni sūtrāṇi).',
      },
      {
        folioRef: 'Pariccheda 1 · Yajñabhaktayaḥ',
        sectionTitle: 'Solar-Terrestrial Day–Night Rotation & the 720-Unit Saṁvatsara Cycle',
        devanagari:
          'अह्ना च रात्र्या च कृतैर्विभागैः संवत्सरो यो ध्रियते स भिन्नः।\nशतानि विंशानि तु सप्त तस्मिन् कृष्णैश्च शुक्लैश्च भवन्ति भागाः॥\nस्यादेकतः सूर्यविभाः पृथिव्या स्यादन्यतो घोरतमः सदैव।\nनैकान्तरत्वक्रमवत्वमत्राहोरात्रयोः स्यादिति नात्र शङ्क्यम्॥\nसूर्याभिदिक्स्थे यजमान उर्वी यावत्पुरो यात्यहरे तदस्ति।\nसूर्यान्यदिक्स्थे त्वियमेति यावत् सा रात्रिरित्थं दिवि च क्रमः स्यात् ॥',
        iast: 'ahnā ca rātryā ca kṛtair vibhāgaiḥ saṁvatsaro yo dhriyate sa bhinnaḥ |\nśatāni viṁśāni tu sapta tasmin kṛṣṇaiś ca śuklaiś ca bhavanti bhāgāḥ ||\nsyād ekataḥ sūryavibhāḥ pṛthivyā syād anyato ghoratamaḥ sadaiva |\nnaikāntaratvakramavattvam atrāhorātrayoḥ syād iti nātra śaṅkyam ||\nsūryābhidiksthe yajamāna urvī yāvat puro yāty ahar etad asti |\nsūryānyadiksthe tv iyam eti yāvat sā rātrir itthaṁ divi ca kramaḥ syāt ||',
        translation:
          'Divided into days and nights, the annual cycle (saṁvatsara) comprises 720 bright and dark divisions (360 days + 360 nights). On one hemisphere of the Earth there is perpetually solar illumination, while on the opposite hemisphere there is perpetually deep darkness; thus day and night do not arise by alternating creation and extinction. Rather, as the Earth moves forward while the observer faces the Sun it is day, and as it carries the observer onto the side away from the Sun it is night—this is the celestial order.',
        technicalNote:
          'Demystifies the Śatapatha Brāhmaṇa’s 720 Agnihotra bricks through spherical planetary astronomy: day and night are continuous opposite hemispheres of a rotating Earth (urvī) illuminated by a steady Sun.',
      },
      {
        folioRef: 'Pariccheda 4 · Īśvara-Darśanam (Brahmāśvattha)',
        sectionTitle: 'Five-Tier Nested Cosmic Hierarchy (Svayambhū, Parameṣṭhī, Sūrya, Pṛthivī & Candra)',
        devanagari:
          'स्कन्धोऽस्ति तेषां प्रथतः स्वयम्भूः स्कन्धो द्वितीयः परमेष्ठिसंज्ञः।\nसूर्य्यस्तृतीयः पृथिवी चतुर्थी चन्द्रोऽन्ततः पञ्चम इत्यवेयात्॥\nयोऽयं स्वयम्भूः प्रतिपत्प्रतिष्ठा भ्रमन्ति तस्यानुचराः समन्तात्।\nतेष्वेक इष्टः परमेष्ठिसंज्ञः सूर्योऽयमस्यानुचरेषु चैकः॥\nस्कन्धस्तृतीयः प्रतिभाति सूर्यो य एष वाक्प्राणमनोमयात्मा।\nतं सूर्य्यमाश्रित्य पुनः समन्ताद् भ्रमन्ति नानाऽनुचरा ग्रहाख्याः॥',
        iast: 'skandho’sti teṣāṁ prathamaḥ svayambhūḥ skandho dvitīyaḥ parameṣṭhisaṁjñaḥ |\nsūryas tṛtīyaḥ pṛthivī caturthī candro’ntataḥ pañcama ity aveyāt ||\nyo’yaṁ svayambhūḥ pratipatpratiṣṭhā bhramanti tasyānucarāḥ samantāt |\nteṣv eka iṣṭaḥ parameṣṭhisaṁjñaḥ sūryo’yam asyānucareṣu caikaḥ ||\nskandhas tṛtīyaḥ pratibhāti sūryo ya eṣa vākprāṇamanomayātmā |\ntaṁ sūryam āśritya punaḥ samantād bhramanti nānā’nucarā grahākhyāḥ ||',
        translation:
          'Know that the five cosmic branches (pañcaskandha) are: first Svayambhū (universal center), second Parameṣṭhī (galactic/stellar-cluster system), third Sūrya (the Sun), fourth Pṛthivī (Earth), and fifth Candra (the Moon). Around Svayambhū revolve countless subordinate systems, one of which is Parameṣṭhī; among Parameṣṭhī’s orbiting attendants is our Sun; and around the Sun revolve its many attendant planets (grahas), among which Earth is accompanied by the Moon.',
        technicalNote:
          'Interprets the five Vedic cosmological levels (Svayambhū, Parameṣṭhī, Sūrya, Pṛthivī, Candra) as a nested heliocentric-galactic gravitational hierarchy, followed immediately by verses describing orbital debris/meteors (ulkas) and the gravitational sūtrātmā (ākarṣaṇam asti sūtram) holding celestial bodies in orbit.',
      },
      {
        folioRef: 'Pariccheda 4 · Jīva-Darśanam (Jñānotpattikrama)',
        sectionTitle: 'Optical Reflection & Four-Stage Cognitive Perception (Avagraha to Dhāraṇā)',
        devanagari:
          'नाक्षीण्ययन्ते विषयप्रदेशान्नाप्यक्षदेशान् विषया अयन्ते।\nसूर्यांशबोऽर्थात् परिवर्त्य चक्षुर्देशं गतास्तत्प्रतिमा भवन्ति॥\nघटादयोऽर्थाः परमेश्वरस्थाः सूर्यांशवः सन्ति तदेश्वरस्थाः।\nअक्षं तु जीवत्थमिदं तदेषां संयोगतो ज्ञानविशेषसिद्धिः॥',
        iast: 'nākṣīṇy ayante viṣayapradeśān nāpy akṣadeśān viṣayā ayante |\nsūryāṁśavo’rthāt parivartya cakṣurdeśaṁ gatās tatpratimā bhavanti ||\nghaṭādayo’rthāḥ parameśvarasthāḥ sūryāṁśavaḥ santi tadīśvarasthāḥ |\nakṣaṁ tu jīvastham idaṁ tad eṣāṁ saṁyogato jñānaviśeṣasiddhiḥ ||',
        translation:
          'Neither do the eyes travel out to the location of external objects, nor do the objects physically travel to the eye; rather, rays of sunlight reflected back from the object reach the eye and form its optical image (tatpratimā). Material objects such as a pot subsist in Parameśvara, solar rays belong to the Īśvara domain, and the visual organ belongs to the Jīva—specific perceptual knowledge arises from the convergence of all three.',
        technicalNote:
          'Explicitly supersedes extramission theories of vision with intromission optics (reflected solar rays forming retinal images), then maps subsequent neural-mental processing onto the classical fourfold epistemic sequence: sensory impression (avagraha), doubt/memory-retrieval (saṁśaya), analytical judgment (avāya), and stable retention (dhāraṇā).',
      },
      {
        folioRef: 'Pariccheda 5 · Mahānātmā (Sṛmara)',
        sectionTitle: 'Unicellular Biology & Asexual Binary Fission (Sṛmara)',
        devanagari:
          'अव्यूढसत्त्वोऽनपरः क्वचित्स्यादेको हि तस्मिन् सृमरः शरीरे।\nदेहं द्रवप्रायतनुर्विचित्रं प्रसारणाकुञ्चनतः करोति॥\nतारुण्यमाप्तस्य शरीरपुष्टौ मस्तिष्कविन्दुर्भवति द्विधास्य।\nशिरः प्रभेदाच्च शरीरभेदः संपद्यते तेन परस्तथावत्॥\nद्वावेकतोस्माद् भवतस्तदित्थं सन्तानसृष्टिर्मिथुनं विनास्य।\nशरीरभङ्ग्याऽन्नमुपेत्य देहं चाकुञ्च्य गर्भे स विलाययेत् तत्॥',
        iast: 'avyūḍhasattvo’naparaḥ kvacit syād eko hi tasmin sṛmaraḥ śarīre |\ndehaṁ dravaprāyatanur vicitraṁ prasāraṇākuñcanataḥ karoti ||\ntāruṇyam āptasya śarīrapuṣṭau mastiṣkabindur bhavati dvidhāsya |\nśiraḥprabhedāc ca śarīrabhedaḥ sampadyate tena paras tathāvat ||\ndvāv ekato’smād bhavatas tad itthaṁ santānasṛṣṭir mithunaṁ vināsya |\nśarīrabhaṅgyā’nnam upetya dehaṁ cākuñcya garbhe sa vilāyayet tat ||',
        translation:
          'In the simplest non-composite organism (avyūḍhasattva), a single living cell (sṛmara) constitutes the entire body; with a fluid-like protoplasmic body it reshapes itself diversely by extension and contraction. Upon reaching maturity and full nourishment, its central nuclear point (mastiṣkabindu) divides into two; from division of that center follows division of the entire body, producing a second identical organism. Thus two arise from one—progeny generated without sexual union—and by curving its body around food and contracting, it engulfs and digests nourishment internally.',
        technicalNote:
          'Renders microscopic protozoan/amoebic biology (amoeboid pseudopod locomotion, phagocytosis, nuclear mitosis, and asexual binary fission) and cellular histology (sṛmaras forming marrow, bone, muscle, brain, and blood) in classical Sanskrit Upajāti verse; immediately preceded in Chapter 9 by the 16-element biochemical table mapping Pippalāda’s 16 kalās to Oxygen through Iron.',
      },
      {
        folioRef: 'Pariccheda 6 · Gatividyā (Nityagati)',
        sectionTitle: 'Steady-State Flux (Nityagati) vs. Dissolution (Kālagati): Flame & River Analogies',
        devanagari:
          'सा याज्ञिकी नित्यगतिर्हि या तया बद्धाश्च्यवन्ते न तु बन्धविच्युतिः।\nऔत्क्रान्तिकी कालगतिस्तयायं बन्धोऽपि साकं च्यवते तथाऽगमः॥\nदीपार्चिषि त्वङ्गिरसां च धाराः सहस्रशः संततसंहितास्ताः।\nनष्टाः सहोत्पत्तिवशादनष्टास्तदेकमर्चिश्चिरमीक्षयन्ते॥',
        iast: 'sā yājñikī nityagatir hi yā tayā baddhāś cyavante na tu bandhavicyutiḥ |\nautkrāntikī kālagatis tayāyaṁ bandho’pi sākaṁ cyavate tathā’gamaḥ ||\ndīpārciṣi tv aṅgirasāṁ ca dhārāḥ sahasraśaḥ santatasaṁhitās tāḥ |\nnaṣṭāḥ sahotpattivaśād anaṣṭās tad ekam arciś ciram īkṣyante ||',
        translation:
          'In the continuous sacrificial flux (yājñikī nityagati), constituent particles continually depart while the structural bond itself does not dissolve; whereas in terminal departure (autkrāntikī kālagati), the structural bond itself collapses and replenishment ceases. Just as in a lamp flame thousands of luminous streams continuously rise and vanish, yet through simultaneous renewal appear unperished as one enduring flame, so too is a living organism sustained in continuous dynamic flow.',
        technicalNote:
          'Articulates a thermodynamic steady-state (open-system) view of biological identity: an organism persists not through static material sameness, but through continuous turnover of matter and energy (nityagati / pravāhikā), akin to a candle flame or a flowing river.',
      },
    ],
    fullTextBook: {
      url: '/assets/aistudio/11326_c662f611.txt',
      editionTitle: 'ब्रह्मचतुष्पदी (Brahmacatuṣpadī) — Complete Critical Edition (V.S. 2009 / 1952 CE)',
      publicationInfo:
        'Paṇḍita Madhusūdana Śarmā Ojhā (Maithila) · Ed. Paṇḍita Pradyumna Śarmā · Bhūmikā by MM. Giridhara Śarmā Caturvedī · 2nd Ed., Jaipur (Vikrama Saṁvat 2009 / 1952 CE)',
      languageLabel: 'Sanskrit (Devanāgarī) + 1952 Hindi Bhūmikā',
      sizeLabel: '697 KB · Complete 8,885-Line Edition (170 Topics + Tables & Footnotes)',
      lineCount: 8885,
      isDevanagariPrimary: true,
      sections: [
        { label: 'ब्रह्मपरिभाषा प्रकरणम् — Foundational 13 Sūtras on Fourfold Brahman', marker: '*अथ ब्रह्मपरिभाषा *', lineHint: 877 },
        { label: 'प्रथमः परिच्छेदः · गूढात्मा — 16-Kalā Schema, Parātpara, Avyaya, Akṣara & Kṣara', marker: 'अथ ब्रह्मचतुष्पदी', lineHint: 912 },
        { label: 'प्रथमः परिच्छेदः · पुरस्कन्धः एवं वेदाः — Rasaveda, Vitānaveda & Chandoveda Optics', marker: 'वैकारिकरूढश्चित्यः पुरस्कन्धः।', lineHint: 1580 },
        { label: 'प्रथमः परिच्छेदः · प्रजापतिः एवं यज्ञः — 720-Cycle Yajña, Cosmogenesis & Caturvyūha', marker: 'प्रजापतिस्वरूपम्।', lineHint: 2137 },
        { label: 'विराट्परिच्छेदः (४) · परमेश्वरदर्शनम् — Jīva/Īśvara/Parameśvara, Anāhatanāda & Bhūmā', marker: 'विराट्परिच्छेदश्चतुर्थः। *', lineHint: 2994 },
        { label: 'विराट्परिच्छेदः (४) · ईश्वरदर्शनम् — Brahmāśvattha Pañcaskandha, Sūtrātmā & Gāyatrī', marker: 'अथेश्वरदर्शनम्।', lineHint: 3566 },
        { label: 'विराट्परिच्छेदः (४) · जीवदर्शनम् — Microbial/Vyūḍha Life & Cognitive Perception', marker: '३-अथ जीवदर्शनं प्रारभ्यते।', lineHint: 4163 },
        { label: 'आत्मपरिच्छेदः (५) · जीवचतुरात्मसंस्था — Kośas, Fivefold Citayaḥ & Sūtrātmā', marker: 'आत्मपरिच्छेदः।', lineHint: 4371 },
        { label: 'आत्मपरिच्छेदः (५) · क्षेत्रज्ञः एवं षोडशीन्द्रः — Hitā Nāḍīs & 16 Biochemical Elements', marker: 'आत्मपरिच्छेदे पञ्चात्मसंस्था २', lineHint: 4809 },
        { label: 'आत्मपरिच्छेदः (५) · महानात्मा एवं सृमराः — Hereditary Piṇḍas, Bhrūṇa & Cellular Fission', marker: 'महानात्मा अक्षरात्मा।', lineHint: 5593 },
        { label: 'आत्मपरिच्छेदः (५) · भूतात्मा एवं समन्वयः — Vaiśvānara, Prājña & Synthesis of Darśanas', marker: 'भूतात्मा।', lineHint: 5975 },
        { label: 'षष्ठः परिच्छेदः · गतिविद्या — Nityagati Flux, Kālagati, 112 Gatis & Mukti', marker: 'गत्याश्रयाणामात्मनां प्रतिपत्तिः।', lineHint: 6782 },
      ],
    },
    datestamp: '2026-12-03',
  },
  {
    id: 'iks-ganakatarangini-1892',
    accessionNumber: 'IKS.ACC.1892.18',
    titleIast: 'Gaṇakatarangiṇī',
    titleDevanagari: 'गणकतरङ्गिणी',
    titleEnglish: 'Lives of Hindu Astronomers (Biographical History of Indian Mathematics & Astronomy)',
    subtitle: 'Chronological Sanskrit biographies of 73 Indian astronomers & mathematicians from Āryabhaṭa (476 CE) to 1892 CE with English explanations and Benares footnote apparatus',
    discipline: 'ganita-jyotisa',
    disciplineLabel: 'Gaṇita & Jyotiṣa',
    disciplineSanskrit: 'गणित एवं ज्योतिष',
    author: 'Mahāmahopādhyāya Sudhākara Dvivedī',
    authorSortName: 'Dvivedī, Sudhākara',
    authorDates: '1855–1910 CE',
    authorViaf: 'https://viaf.org/viaf/28640712',
    authorWikidata: 'https://www.wikidata.org/wiki/Q7633728',
    dateLabel: '1892 CE (ed. 1933 CE)',
    yearNumeric: 1892,
    era: 'Modern Historiography & Critical Corpus',
    provenanceRegion: 'Vārāṇasī (Benares), Uttar Pradesh',
    schoolTradition: 'Benares Sanskrit College · Classical Siddhānta Historiography',
    holdingInstitution: 'Government Sanskrit College (Sampurnanand Sanskrit University), Vārāṇasī — 1933 Benares Critical Edition',
    identifiers: {
      ark: 'ark:/82410/iks-ganakatarangini-1892',
      doi: '10.5281/iks.bvk.1892.18',
      oaiId: 'oai:bharatiyavijnanakosa.iks-archive.org:iks-ganakatarangini-1892',
      wikidataQid: 'Q131280918',
      ddc: '520.954',
      udc: '52(540)(092)"04/18"',
    },
    witness: {
      material: 'Archival Printed Monograph (Digitized UTF-8)',
      script: 'Devanāgarī',
      languageIso: 'sa',
      folioCount: 158,
      dimensionsCm: '21.6 × 14.0 cm',
      conditionNote:
        'Complete 1933 Benares edition edited with critical footnotes by Padmākara Dvivedī; all 78 sections (Prefaces, 42-entry Śuddhipatram, 130+ author Anukramaṇikā, 18 Siddhānta Sages, 73 dated chronological biographies, and 1892 Colophon) compiled with IAST transliteration, Śaka → CE chronology, and English biographical & mathematical explanations.',
      license: 'Public Domain (1892 / 1933); Structured Annotations CC BY-SA 4.0',
      licenseUrl: 'https://creativecommons.org/licenses/by-sa/4.0/',
    },
    imageUrl: '/src/assets/images/folio_aryabhatiya_astronomy_1796046331386.jpg',
    imageCaption:
      'Plate 18 — Astronomical diagram and Sanskrit chronometric folio illustrating Indian Siddhānta planetary lineages documented in Gaṇakatarangiṇī.',
    diagramType: 'sine-chord',
    abstract:
      'Composed in lucid Sanskrit prose in 1892 CE (Saṁvat 1949 / Śaka 1814) by Mahāmahopādhyāya Sudhākara Dvivedī—Professor of Mathematics and Astronomy at Government Sanskrit College, Benares—and re-edited with scholarly footnotes by his son Padmākara Dvivedī in 1933, the Gaṇakatarangiṇī (“Stream of Astronomers” / Lives of Hindu Astronomers) is the foundational modern Sanskrit biographical history of Indian mathematics and astronomy. Drawing directly from primary colophons, epoch verses, inscriptions, and manuscripts preserved in the Sarasvatī Bhavana Library, it traces over 1,400 years of scientific lineage across 73 chronological biographies from Āryabhaṭa I (b. 476 CE), Varāhamihira, Brahmagupta, Muñjāla, Śrīdhara, Śrīpati, and Bhāskara II through the Golagrāma and Pārthapura schools (Gaṇeśa, Munīśvara, Kamalākara), Jagannātha Samrāṭ’s Jaipur observatory translations, and the Benares Sanskrit College masters up to Bāpūdeva Śāstrī (1821–1890).',
    scientificSignificance:
      'Establishes a primary-source chronological framework for Indian mathematics and astronomy by cross-verifying Śaka epoch verses, bhūtasaṁkhyā chronograms, genealogical lineages, and copper-plate inscriptions (including the 1206 CE Patan inscription of Bhāskara II’s grandson). Preserves critical mathematical analyses of Āryabhaṭa’s base-100 phonetic numerals vs. Greek numerals, Muñjāla’s lunar evection and precession of the equinoxes, Śrīdhara’s quadratic rule, Bhāskara’s instantaneous velocity (tātkālikagati), Kamalākara’s spherical trigonometry, and Jagannātha Samrāṭ’s Arabic-to-Sanskrit transmissions of Ulugh Beg’s sin 1° cubic derivation and Euclid’s Rekhāgaṇita.',
    lcshSubjects: [
      'Hindu astronomers — Biography',
      'Mathematicians — India — Biography',
      'Hindu astronomy — History — Sources',
      'Mathematics, Hindu — History — Sources',
      'Sanskrit literature — History and criticism',
    ],
    iksKeywords: [
      'Gaṇakatarangiṇī',
      'Sudhākara Dvivedī',
      'Padmākara Dvivedī',
      'Lives of Hindu Astronomers',
      'Āryabhaṭa',
      'Varāhamihira',
      'Brahmagupta',
      'Muñjāla',
      'Bhāskara II',
      'Gaṇeśa Daivajña',
      'Kamalākara',
      'Jagannātha Samrāṭ',
      'Bāpūdeva Śāstrī',
      'Benares Sanskrit College',
      'History of Indian Astronomy',
    ],
    criticalEdition: {
      editors: 'Jyautiṣācārya Padmākara Dvivedī (with critical notes & Śuddhipatram)',
      publisher: 'Jyotish Prakash Press, Bisesarganj',
      place: 'Benares (Vārāṇasī)',
      year: 1933,
      pages: 'xiv + 134 pp.',
    },
    folios: [
      {
        folioRef: 'Gaṇakatarangiṇī · Ch. 1 · §2',
        sectionTitle: 'Historiographical Manifesto & Plain-Prose Method (Bhūmikā, 1892 CE)',
        devanagari:
          'भारतवर्षे प्राचीनेतिहासानां यादृशी दुर्दशा सा च सर्वत्रैव विदिता तत्रातिश्रमेण कतिपयानां गणकानां समयादिकं निर्णीयात्र मया निवेशितम्।\nगणकानां वर्णने च यावच्छक्यं सर्वेषां द्रागवबोधाय कविवागाडम्बरं विहाय सरलवाक्यसंयोजना च कृता मया।',
        iast: 'bhāratavarṣe prācīnetihāsānāṁ yādṛśī durdaśā sā ca sarvatraiva viditā tatrātiśrameṇa katipayānāṁ gaṇakānāṁ samayādikaṁ nirṇīyātra mayā niveśitam |\ngaṇakānāṁ varṇane ca yāvacchakyaṁ sarveṣāṁ drāgavabodhāya kavivāgāḍambaraṁ vihāya saralavākyasaṁyojanā ca kṛtā mayā |',
        translation:
          'The lamentable neglect of ancient historical chronology in India is known everywhere; with great exertion I have determined the dates and particulars of numerous astronomers and recorded them here. In describing these astronomers, so that all readers might understand readily, I have deliberately set aside ornate poetic ostentation and composed in clear, simple Sanskrit prose.',
        technicalNote:
          'Dated Āśvina Śukla 6, Saṁvat 1949 (September/October 1892 CE). Sudhākara Dvivedī explicitly defines modern critical historiography in Sanskrit: relying on primary epoch verses, marking verified dates with an asterisk (*) in the index, and inviting future scholars to refine his chronology.',
      },
      {
        folioRef: 'Gaṇakatarangiṇī · Ch. 5 · §1',
        sectionTitle: 'Āryabhaṭa I (b. Śaka 398 / 476 CE) — Epoch Verse & Phonetic Numeral System',
        devanagari:
          'अस्य भारतवर्षे ज्यौतिषसिद्धान्तमूलरूपस्य जन्मशको वसुनवाग्निमितः ३९८। अयं रूपद्विवेदमिते ४२१ शके त्रयोविंशतिवर्षसमवयःकाले ज्यौतिषसिद्धान्तं संप्रति आर्यभटीयतन्त्रनाम्ना प्रसिद्धमकार्षीत्।\n"षष्ट्यब्दानां षष्टिर्यदा व्यतीतास्त्रयश्च युगपादाः।\nत्र्यधिका विंशतिरब्दास्तदेह मम जन्मनोऽतीताः"॥',
        iast: 'asya bhāratavarṣe jyautiṣasiddhāntamūlarūpasya janmaśako vasunavāgnimitaḥ 398 | ayaṁ rūpadvivedamite 421 śake trayoviṁśativarṣasamavayaḥkāle jyautiṣasiddhāntaṁ saṁprati āryabhaṭīyatantranāmnā prasiddham akārṣīt |\n"ṣaṣṭyabdānāṁ ṣaṣṭir yadā vyatītās trayaś ca yugapādāḥ |\ntryadhikā viṁśatir abdās tadeha mama janmano’tītāḥ" ||',
        translation:
          'The birth year of this foundational originator of mathematical Siddhānta astronomy in India was Śaka 398 (476 CE). In Śaka 421 (499 CE), at the age of twenty-three, he composed the astronomical treatise now celebrated as the Āryabhaṭīyatantra — attested by Kālakriyāpāda 10: “When sixty times sixty years [3600] and three quarter-yugas had elapsed, twenty-three years had passed since my birth.”',
        technicalNote:
          'Sudhākara follows this epoch proof with a full mathematical exposition of Āryabhaṭa’s varga/avarga alphabetical numeral system (khyughṛ = 4,320,000), a side-by-side comparison table with Greek alphabetic numerals (α′–,ι), and a critical distinction between the authentic Āryabhaṭīya and the later Kerala Bṛhadāryabhaṭatantra.',
      },
      {
        folioRef: 'Gaṇakatarangiṇī · Ch. 10 · §4',
        sectionTitle: 'Muñjāla’s Laghumānasa (Śaka 854 / 932 CE) — Quadrant Cosine Signs, Lunar Evection & Precession',
        devanagari:
          'स्पष्टाधिकारे प्रथमपदे कोटिर्धनं द्वितीये ऋणं तृतीये ऋणं चतुर्थे धनमिति विलक्षणं वर्णनं सम्प्रति प्रचलितयूरपदेशीयत्रिकोणमितिस्थधनर्णवदस्ति। तथा चन्द्रोच्चरव्यन्तरेण रविचन्द्रान्तरेण च स्पष्टचन्द्रे तदीयगतौ चान्यः संस्कारश्च पूर्वाचार्यप्रणीतसंस्कारतो विलक्षणः प्रतिपादितः।',
        iast: 'spaṣṭādhikāre prathamapade koṭir dhanaṁ dvitīye ṛṇaṁ tṛtīye ṛṇaṁ caturthe dhanam iti vilakṣaṇaṁ varṇanaṁ saṁprati pracalitayūrapadeśīyatrikoṇamitisthadhanarṇavad asti | tathā candroccaravyantarena ravicandrāntarena ca spaṣṭacandre tadīyagatau cānyaḥ saṁskāraś ca pūrvācāryapraṇītasaṁskārato vilakṣaṇaḥ pratipāditaḥ |',
        translation:
          'In the chapter on True Planetary Positions, Muñjāla states that the cosine (koṭi) is positive in the first quadrant, negative in the second, negative in the third, and positive in the fourth — a remarkable rule matching the sign convention of modern European trigonometry. Furthermore, using the elongation between lunar apogee and Sun as well as Sun and Moon, he formulates an additional correction for the true Moon and its velocity distinct from earlier masters.',
        technicalNote:
          'Epoch verse v. 12 (“kṛteṣvibhamite śāke 854”) establishes Muñjāla’s true date as Śaka 854 / 932 CE (the printed heading “584” is a digit transposition). Sudhākara’s footnote identifies this lunar correction with modern evection and variation, alongside Muñjāla’s 59.9″/year precession rate later cited by Bhāskara II.',
      },
      {
        folioRef: 'Gaṇakatarangiṇī · Ch. 18 · §2',
        sectionTitle: 'Bhāskara II (b. Śaka 1036 / 1114 CE) — Vijjaḍaviḍa Lineage & Mathematical Mastery',
        devanagari:
          'सह्यकुलाचलाश्रितविज्जडविडनगरनिवासी … याज्ञिकानामग्रणीर्यजुःशाखिनामुपाध्यायः सांवत्सराणामाचार्यः … धीवृद्धिदोपायकर्त्ता ब्रह्मतुल्यवसिष्ठतुल्यसर्वतोभद्रादियन्त्रनिर्माता महाराष्ट्राणामाश्रयो महेश्वराचार्यनन्दनः परमकारुणिकः श्रीभास्कराचार्यः … सिद्धान्तशिरोमणिं प्रणिनाय।',
        iast: 'sahyakulācalāśritavijjaḍaviḍanagaranivāsī … yājñikānām agraṇīr yajuḥśākhinām upādhyāyaḥ sāṁvatsarāṇām ācāryaḥ … dhīvṛddhidopāyakarttā brahmatulyavasiṣṭhatulyasarvatobhadrādiyantranirmātā mahārāṣṭrāṇām āśrayo maheśvarācāryanandanaḥ paramakāruṇikaḥ śrībhāskarācāryaḥ … siddhāntaśiromaṇiṁ praṇināya |',
        translation:
          'Resident of Vijjaḍaviḍa nestled in the Sahyādri mountains, foremost among Vedic ritualists, teacher of the Yajurveda and master of astronomers, author of rational demonstrations and maker of the Brahmatulya, Vasiṣṭhatulya, and Sarvatobhadra instruments, ornament of Mahārāṣṭra and son of Maheśvarācārya — the deeply compassionate Śrī Bhāskarācārya composed the Siddhāntaśiromaṇi.',
        technicalNote:
          'Chapter 18 is one of Sudhākara’s most celebrated essays: it examines Bhāskara’s indeterminate analysis (bhāvanā / cakravāla), combinatorics (aṅkapāśa), instantaneous velocity (tātkālikagati), compares Bhāskara’s lunar elongation with Aristarchus, lists Persian and English translations (Faiẓī 1587 to Colebrooke 1817), and prints the complete 24-verse Patan inscription of Śaka 1128 (1206 CE).',
      },
      {
        folioRef: 'Gaṇakatarangiṇī · Ch. 57 · §1',
        sectionTitle: 'Jagannātha Samrāṭ (b. 1652 CE) — Siddhāntasamrāṭ, Ulugh Beg’s sin 1° & Euclid’s Rekhāgaṇita',
        devanagari:
          'तैलङ्गब्राह्मणो जयपुरनरपतीन्द्रजयसिंहप्रधानपण्डितो जयसिंहमहाराजतो लब्धपण्डितराजोपाधिर्गोलगणितागमानन्योपमधीर्महाराजजयसिंहाज्ञया अरबीभाषीयमिजास्तीनामकज्यौतिषसिद्धान्तग्रन्थस्यानुवादं संस्कृतभाषायां सिद्धान्तसम्राजं कृतवान्। अस्मिन् सिद्धान्तसम्राजि बहूनामरबदेशीयगणितविदां मिर्जा–उलूकवेगादीनां यवनानां ज्योत्पत्तौ वेधादिविषये च प्रकारान्तराणि लिखितानि।',
        iast: 'tailaṅgabrāhmaṇo jayapuranarapatīndrajayasiṁhapradhānapaṇḍito jayasiṁhamahārājato labdhapaṇḍitarājopādhir golagaṇitāgamānanyopamadhīr mahārājajayasiṁhājñayā arabībhāṣīyamijāstīnāmakajyautiṣasiddhāntagranthasyānuvādaṁ saṁskṛtabhāṣāyāṁ siddhāntasamrājaṁ kṛtavān | asmin siddhāntasamrāji bahūnām arabadeśīyagaṇitavidāṁ mirjā–ulūkavegādīnāṁ yavanānāṁ jyotpattau vedhādiviṣaye ca prakārāntarāṇi likhitāni |',
        translation:
          'A Telugu Brāhmaṇa and Chief Scholar to Mahārāja Sawai Jai Singh II of Jaipur—honored with the title Paṇḍitarāja and unmatched in spherical astronomy—Jagannātha translated the Arabic astronomical treatise Al-Majisṭī (Ptolemy’s Almagest) into Sanskrit as the Siddhāntasamrāṭ at Jai Singh’s command. In it he incorporated alternative sine derivations and observational methods of Arabic/Persian mathematicians such as Mīrzā Ulugh Beg, along with original proofs by Mahārāja Jai Singh.',
        technicalNote:
          'Chapter 57 reproduces Jagannātha’s complete Sanskrit geometric cubic derivation of Ulugh Beg’s sin 1° (chord of 2°), documents his 1718 CE Sanskrit translation of Euclid’s Elements (Rekhāgaṇita) with 16 proofs of the Pythagorean theorem, and includes Sudhākara’s Sanskrit survey of Greek geometry from Thales and Pythagoras to Archimedes and Euclid.',
      },
    ],
    fullTextBook: {
      url: '/assets/aistudio/ganakatarangini_corpus.txt',
      editionTitle: 'गणकतरङ्गिणी (Gaṇakatarangiṇī · Lives of Hindu Astronomers) — Complete Annotated Bilingual Edition',
      publicationInfo:
        'MM. Sudhākara Dvivedī (1892 CE) · Ed. with Notes by Padmākara Dvivedī (Jyotish Prakash Press, Benares, 1933 CE) · Annotated with IAST, Śaka → CE Chronology & English Explanations',
      languageLabel: 'Sanskrit (Devanāgarī) · IAST · English Explanations & Footnote Apparatus',
      sizeLabel: '806 KB · 78 Chapters · 359 Annotated Passages · 43 Footnote Blocks',
      lineCount: 4246,
      isDevanagariPrimary: true,
      sections: [
        { label: 'Ch. 1–2 · मुखपृष्ठम्, भूमिका एवं शुद्धिपत्रम् — Prefaces (1892 & 1933 CE) & 42-Entry Errata', marker: '=== CHAPTER 1 ===', lineHint: 4 },
        { label: 'Ch. 3–4 · अनुक्रमणिका एवं १८ सिद्धान्तप्रवर्तकाः — 130+ Astronomer Index & 18 Founding Sages', marker: '=== CHAPTER 3 ===', lineHint: 126 },
        { label: 'Ch. 5–6 · आर्यभटः (४७६ ई.) एवं लल्लः — Āryabhaṭa I (Phonetic Numerals, π, Rotation) & Lalla', marker: '=== CHAPTER 5 ===', lineHint: 451 },
        { label: 'Ch. 7–9 · वराहमिहिरः, कल्याणवर्मा एवं ब्रह्मगुप्तः — Varāhamihira (505 CE) & Brahmagupta (598 CE)', marker: '=== CHAPTER 7 ===', lineHint: 667 },
        { label: 'Ch. 10–12 · मुञ्जालः, भट्टोत्पलः एवं श्रीधराचार्यः — Muñjāla (932 CE), Bhaṭṭotpala & Śrīdhara', marker: '=== CHAPTER 10 ===', lineHint: 837 },
        { label: 'Ch. 13–17 · पद्मनाभः, श्रीपतिः, भोजराजः, ब्रह्मदेवः एवं शतानन्दः — 11th-Century Astronomers (999–1099 CE)', marker: '=== CHAPTER 13 ===', lineHint: 1025 },
        { label: 'Ch. 18 · भास्कराचार्यः (१११४ ई.) — Bhāskara II, Līlāvatī, Siddhāntaśiromaṇi & Patan Inscription', marker: '=== CHAPTER 18 ===', lineHint: 1337 },
        { label: 'Ch. 19–25 · बल्लालसेनः, महेन्द्रसूरिः (यन्त्रराजः) एवं गङ्गाधरः — 12th–15th c. Astrolabe & Sāraṇī Tables', marker: '=== CHAPTER 19 ===', lineHint: 1539 },
        { label: 'Ch. 26–30 · मकरन्दः, केशवः, ज्ञानराजः एवं गणेशदैवज्ञः — Makaranda, Nandigrāma & Grahalāghava (1478–1520 CE)', marker: '=== CHAPTER 26 ===', lineHint: 1881 },
        { label: 'Ch. 31–40 · सूर्यदासः, नीलकण्ठः, कृष्णदैवज्ञः, रामः एवं गोविन्दः — Mughal-Era Pārthapura & Golagrāma Masters', marker: '=== CHAPTER 31 ===', lineHint: 2227 },
        { label: 'Ch. 41–51 · मल्लारिः, रङ्गनाथः, नृसिंहः, नारायणपण्डितः एवं बलभद्रः — Great 16th–17th c. Commentators', marker: '=== CHAPTER 41 ===', lineHint: 2658 },
        { label: 'Ch. 52–56 · मुनीश्वरः, दिवाकरः, कमलाकरः एवं नित्यानन्दः — Siddhāntasārvabhauma & Siddhāntatattvaviveka (1603–1658 CE)', marker: '=== CHAPTER 52 ===', lineHint: 3149 },
        { label: 'Ch. 57 · जगन्नाथसम्राट् (१६५२–१७३२ ई.) — Jaipur Observatory, Almagest, Ulugh Beg sin 1° & Euclid', marker: '=== CHAPTER 57 ===', lineHint: 3566 },
        { label: 'Ch. 58–68 · लक्ष्मीपतिः, मथुरानाथः एवं दुर्गाशङ्करः — Founding of Benares Sanskrit College (1791 CE) & Sehore Debate', marker: '=== CHAPTER 58 ===', lineHint: 3736 },
        { label: 'Ch. 69–77 · सेवारामः, लज्जाशङ्करः, देवकृष्णः एवं बापूदेवशास्त्री — 19th-Century Benares Masters & Bāpūdeva Śāstrī', marker: '=== CHAPTER 69 ===', lineHint: 3983 },
        { label: 'Ch. 78 · आधुनिकज्योतिर्विदः एवं उपसंहारः — Critique of Modern Astrologers & Closing Colophon (1892 CE)', marker: '=== CHAPTER 78 ===', lineHint: 4200 },
      ],
    },
    datestamp: '2026-12-05',
  },
  {
    id: 'iks-ganitakaumudi-1356',
    accessionNumber: 'IKS.ACC.1356.19',
    titleIast: 'Gaṇitakaumudī (Part I)',
    titleDevanagari: 'गणितकौमुदी (प्रथमो भागः)',
    titleEnglish: 'Moonlight of Mathematics — Arithmetic, Diophantine Number Theory, Finance & Combinatorial Series',
    subtitle: 'Landmark 1356 CE treatise by Nārāyaṇa Paṇḍita covering Parikarma, Kṛtikautūhala, Installment Debt, Gold Assay, Vārasaṅkalita & Nārāyaṇa’s Cows (with Padmākara Dvivedī’s Upapatti proofs)',
    discipline: 'ganita-jyotisa',
    disciplineLabel: 'Gaṇita & Jyotiṣa',
    disciplineSanskrit: 'गणित एवं ज्योतिष',
    author: 'Nārāyaṇa Paṇḍita (son of Narasiṁha)',
    authorSortName: 'Nārāyaṇa Paṇḍita',
    authorDates: 'fl. 1356 CE (Śaka 1278)',
    authorViaf: 'https://viaf.org/viaf/77634092',
    authorWikidata: 'https://www.wikidata.org/wiki/Q3336100',
    dateLabel: '1356 CE (ed. 1936 CE)',
    yearNumeric: 1356,
    era: 'Medieval & Kerala Period',
    provenanceRegion: 'Northern India · Edited at Vārāṇasī (Benares) & Collated with Nepal Darbar Library',
    schoolTradition: 'Post-Bhāskara Classical Pāṭīgaṇita & Combinatorial Number Theory',
    holdingInstitution: 'Princess of Wales Saraswati Bhavana Library, Vārāṇasī (Texts No. 57, Part I · 1936)',
    identifiers: {
      ark: 'ark:/82410/iks-ganitakaumudi-1356',
      doi: '10.5281/iks.bvk.1356.19',
      oaiId: 'oai:bharatiyavijnanakosa.iks-archive.org:iks-ganitakaumudi-1356',
      wikidataQid: 'Q5521378',
      ddc: '513.0954',
      udc: '511(540)"13"',
    },
    witness: {
      material: 'Archival Printed Monograph (Digitized UTF-8)',
      script: 'Devanāgarī',
      languageIso: 'sa',
      folioCount: 142,
      dimensionsCm: '21.8 × 14.2 cm',
      conditionNote:
        'First printed critical edition (Princess of Wales Saraswati Bhavana Texts No. 57, Part I, 1936), edited from MM. Sudhākara Dvivedī’s manuscript and a Nepal Darbar Library witness by Padmākara Dvivedī under MM. Gopīnātha Kavirāja; includes all 18 thematic sections through Śreḍhīvyavahāra, restored verses 28–30, 91 Sanskrit algebraic proofs (upapatti), automatic IAST, and English mathematical explanations.',
      license: 'Public Domain (1356 / 1936); Structured Annotations CC BY-SA 4.0',
      licenseUrl: 'https://creativecommons.org/licenses/by-sa/4.0/',
    },
    imageUrl: '/src/assets/images/folio_aryabhatiya_math_1796046320870.jpg',
    imageCaption:
      'Plate 19 — Classical Sanskrit mathematical folio illustrating positional calculation, binomial sums, and algorithmic verse layouts in Gaṇitakaumudī.',
    diagramType: 'sulba-sqrt2',
    abstract:
      'Completed on Thursday, Kārttika Kṛṣṇa 4, Śaka 1278 (November 10, 1356 CE) by Nārāyaṇa Paṇḍita (son of Narasiṁha), the Gaṇitakaumudī (“Moonlight of Mathematics”) is the most original and comprehensive Sanskrit mathematical treatise between Bhāskara II (1150 CE) and the Kerala school. Part I (edited with full algebraic upapatti proofs by Padmākara Dvivedī, Benares, 1936) spans the first three vyavahāras: Prakīrṇakavyavahāra (metrology, integer/fraction/zero operations, concurrence, quadratic word-problem classes, Kṛtikautūhala Diophantine square systems, rules of three through eleven, and barter), Miśravyavahāra (partnerships, profit/loss, installment debt-extinction schedules, gold fineness assay, multi-person linear purse systems, 14 integer kuṭṭaka solutions to the 100-birds puzzle, and leaking-vessel freight), and Śreḍhīvyavahāra (arithmetic progressions, sums of powers, Nārāyaṇa’s iterated figurate/binomial sums vārasaṅkalita, the celebrated “Nārāyaṇa’s Cows” generalized Fibonacci sequence, and geometric progressions).',
    scientificSignificance:
      'Advances medieval number theory, financial mathematics, and combinatorics far beyond earlier Pāṭīgaṇita manuals: introduces eleven parametric generators for simultaneous Diophantine square/cube systems (Kṛtikautūhala), four distinct installment loan-amortization models (Skandhaka), general closed-form sums of repeated figurate/simplicial numbers C(n+r, r+1) (Vārasaṅkalita), and the famous “Nārāyaṇa’s Cows” recurrence G_n = G_{n−1} + G_{n−3} solved explicitly via binomial series two centuries before European generalizations of Fibonacci numbers.',
    lcshSubjects: [
      'Mathematics, Hindu — Early works to 1800',
      'Number theory — Early works to 1800',
      'Combinatorial analysis — History',
      'Commercial arithmetic — India — History',
      'Diophantine analysis — Early works to 1800',
    ],
    iksKeywords: [
      'Gaṇitakaumudī',
      'Nārāyaṇa Paṇḍita',
      'Padmākara Dvivedī',
      'Nārāyaṇa’s Cows',
      'Vārasaṅkalita',
      'Kṛtikautūhala',
      'Saṅkramaṇa',
      'Skandhaka Installments',
      'Suvarṇagaṇita',
      '100 Birds Kuṭṭaka',
      'Simplicial Numbers',
      'Diophantine Equations',
      'Upapatti Proofs',
      'Saraswati Bhavana Texts',
    ],
    criticalEdition: {
      editors: 'Padmākara Dvivedī Jyautiṣācārya (Gen. Ed. MM. Gopīnātha Kavirāja)',
      publisher: 'Princess of Wales Saraswati Bhavana Texts No. 57 (Part I), Govt. Printing Allahabad / Tara Printing Works',
      place: 'Benares (Vārāṇasī)',
      year: 1936,
      pages: 'vi + 136 pp.',
    },
    folios: [
      {
        folioRef: 'Gaṇitakaumudī · Ch. 1 · §2',
        sectionTitle: 'Author’s Completion Chronogram (Śaka 1278 / November 10, 1356 CE)',
        devanagari:
          'गजनगरविमितशाके दुर्मुखवर्षे च वाहुले मासि।\nधातृतिथौ कृष्णदले गुरौ समाप्तिं गतं गणितम्॥',
        iast: 'gajanagaravimitaśāke durmukhavarṣe ca vāhule māsi |\ndhātṛtithau kṛṣṇadale gurau samāptiṁ gataṁ gaṇitam ||',
        translation:
          'In the Śaka year measured by elephants (8), mountains (7), and suns (12) [= Śaka 1278], in the cyclic year Durmukha, during the month of Kārttika (Vāhula), on the fourth lunar day (Dhātṛ-tithi) of the dark fortnight, on a Thursday, this mathematical treatise reached completion.',
        technicalNote:
          'Quoted by Padmākara Dvivedī in his 1935 Bhūmikā to fix Nārāyaṇa Paṇḍita’s exact historical date (November 10, 1356 CE) via bhūtasaṁkhyā numerals read right-to-left: gaja (8) · naga (7) · ravi (12) → 1278 Śaka.',
      },
      {
        folioRef: 'Gaṇitakaumudī · Ch. 4 · §6',
        sectionTitle: 'Arithmetic of Zero (Śūnyaparikarma · v. 30) & Division by Zero Remark',
        devanagari:
          'राशिः खेन युतोनोऽविकृतस्तस्मिँश्च खेन गुणिते खम्।\nखस्य वधादौ खं स्यात् क्षेपसमं खं समायोगे॥३०॥\nअत्र पाटीगणिते खहरे कृते लोकस्य व्यवहृतौ प्रतीतिर्नास्तीत्यतोऽत्र खहरो नोक्तः। अस्मदीये बीजगणिते बीजोपयोगित्वात् तत्र खहरः कथितः।',
        iast: 'rāśiḥ khena yutono’vikṛtas tasmiṁś ca khena guṇite kham |\nkhasya vadhādau khaṁ syāt kṣepasamaṁ khaṁ samāyoge || 30 ||\natra pāṭīgaṇite khahare kṛte lokasya vyavahṛtau pratītir nāstīty ato’tra khaharo noktaḥ | asmadīye bījagaṇite bījopayogitvāt tatra khaharaḥ kathitaḥ |',
        translation:
          'A quantity augmented or diminished by zero remains unchanged; multiplied by zero it becomes zero; zero’s products, powers, and roots are zero; and zero added to an addend equals that addend. [Prose note:] Because division by zero (khahara) finds no place in everyday commercial calculation, it is omitted here in Pāṭīgaṇita; as it is essential to algebra, I have expounded khahara in my own Bījagaṇita.',
        technicalNote:
          'Explicitly distinguishes practical arithmetic from symbolic algebra and cross-references Nārāyaṇa’s algebraic treatise Bījagaṇitāvataṁsa (whose surviving manuscript was also discovered in Benares).',
      },
      {
        folioRef: 'Gaṇitakaumudī · Ch. 7 · §6',
        sectionTitle: 'Kṛtikautūhala VI (v. 50) — Sum of Squares is a Cube & Sum of Cubes is a Square',
        devanagari:
          'इष्टघनवर्ग एको द्विघ्नोऽन्यः पञ्चकृतिहृतौ राशी।\nवर्गयुतौ च घनः स्यात् तयोर्भवेद् घनयुतौ वर्गः॥५०॥',
        iast: 'iṣṭaghanavarga eko dvighno’nyaḥ pañcakṛtihṛtau rāśī |\nvargayutau ca ghanaḥ syāt tayor bhaved ghanayutau vargaḥ || 50 ||',
        translation:
          'Take the sixth power (square of the cube) of any chosen number t, and twice that value, and divide each by the square of five (25): these two numbers have the property that the sum of their squares is a perfect cube, while the sum of their cubes is a perfect square.',
        technicalNote:
          'Yields (x, y) = (t⁶/25, 2t⁶/25): then x² + y² = 5t¹²/625 = (t⁴/5)³ (a cube!) and x³ + y³ = 9t¹⁸/15625 = (3t⁹/125)² (a square!). For t = 5 this gives the integer solution (625, 1250).',
      },
      {
        folioRef: 'Gaṇitakaumudī · Ch. 17 · §9',
        sectionTitle: 'Vārasaṅkalita (v. 19) — Iterated Triangular / Simplicial Binomial Numbers',
        devanagari:
          'एकाधिकवारमिताः पदादिरूपोत्तराः पृथक् तेऽंशाः॥१९॥\nएकाद्येकचयहरास्तद्घातो वारसङ्कलितम्।',
        iast: 'ekādhikavāramitāḥ padādirūpottarāḥ pṛthak te’ṁśāḥ || 19 ||\nekādyekacayaharās tadghāto vārasaṅkalitam |',
        translation:
          'Take (r + 1) numerators beginning with n and increasing by 1 [n, n+1, …, n+r], and divide them respectively by denominators beginning with 1 and increasing by 1 [1, 2, …, r+1]; the product of these fractions is the r-fold iterated sum (vārasaṅkalita).',
        technicalNote:
          'Gives the exact closed-form simplicial / figurate binomial formula C_r(n) = [n(n+1)…(n+r)] / [1·2…(r+1)] = C(n+r, r+1). For n = 6 and r = 3: (6/1)(7/2)(8/3)(9/4) = 126. Immediately generalized in vv. 20–21 to r-fold repeated sums of any arithmetic progression.',
      },
      {
        folioRef: 'Gaṇitakaumudī · Ch. 17 · §11',
        sectionTitle: 'Nārāyaṇa’s Cows Problem (1356 CE) — Generalized Fibonacci Sequence & Binomial Solution',
        devanagari:
          'अब्दास्तर्ण्यब्दोनाः पृथक्पृथक् यावदल्पतां यान्ति।\nतानि क्रमशश्चैकादिकवाराणां पदानि स्युः॥\nप्रतिवर्षं गौः सूते वर्षत्रितयेन तर्णकी तस्याः।\nविद्वन् विंशतिवर्षैर्गोरेकस्याश्च सन्ततिं कथय॥',
        iast: 'abdās tarṇyabdonāḥ pṛthakpṛthak yāvad alpatāṁ yānti |\ntāni kramaśaś caikādikavārāṇāṁ padāni syuḥ ||\nprativarṣaṁ gauḥ sūte varṣatritayena tarṇakī tasyāḥ |\nvidvan viṁśativarṣair gor ekasyāś ca santatiṁ kathaya ||',
        translation:
          'Repeatedly subtract the maturation period of a calf from the total years until a remainder smaller than the maturation period is reached; these successive remainders serve as the terms for the 1st, 2nd, 3rd, … vārasaṅkalita sums [whose total plus years plus 1 gives the herd]. Example: A cow bears one calf every year, and each female calf begins bearing a calf every year upon reaching age three; O scholar, tell me the total progeny of one cow after twenty years!',
        technicalNote:
          'Defines the celebrated “Nārāyaṇa’s Cows” sequence G_n = G_{n−1} + G_{n−3} (a delayed-maturation generalization of Fibonacci’s rabbit sequence). For n = 20, k = 3, Nārāyaṇa evaluates C₁(17)+C₂(14)+C₃(11)+C₄(8)+C₅(5)+C₆(2) + 20 + 1 = 153 + 560 + 1001 + 792 + 210 + 8 + 21 = 2,745 cattle, and explicitly notes that the result also follows from his Aṅkapāśa Meru combinatorial triangle.',
      },
    ],
    fullTextBook: {
      url: '/assets/aistudio/ganitakaumudi_corpus.txt',
      editionTitle: 'गणितकौमुदी (Gaṇitakaumudī · Part I) — Critical Edition with Upapatti Proofs & English Explanations',
      publicationInfo:
        'Nārāyaṇa Paṇḍita (Śaka 1278 / 1356 CE) · Ed. with Algebraic Proofs (Upapatti) by Padmākara Dvivedī, Saraswati Bhavana Texts No. 57 (Part I), Benares (1936)',
      languageLabel: 'Sanskrit (Devanāgarī) · IAST · English Mathematical Explanations & Upapatti Proofs',
      sizeLabel: '355 KB · 18 Chapters · 110 Annotated Passages · 72 Proof Blocks',
      lineCount: 2758,
      isDevanagariPrimary: true,
      sections: [
        { label: 'Ch. 1 · मुखपृष्ठम् एवं भूमिका — 1936 Title Pages, Padmākara’s Preface, Restored vv. 28–30 & 1356 CE Chronogram', marker: '=== CHAPTER 1 ===', lineHint: 4 },
        { label: 'Ch. 2 · मङ्गलाचरणम् एवं परिभाषा — Invocation, 18 Decimal Places & Classical Metrology (vv. 1–11½)', marker: '=== CHAPTER 2 ===', lineHint: 84 },
        { label: 'Ch. 3 · अभिन्नपरिकर्माष्टकम् — Eight Integer Operations: Kapāṭasandhi, Squares, Cubes & Roots (vv. 12–25)', marker: '=== CHAPTER 3 ===', lineHint: 146 },
        { label: 'Ch. 4 · भिन्नपरिकर्माष्टकम् एवं शून्यपरिकर्म — Six Fraction Reductions, Fraction Arithmetic & Zero (vv. 26–30)', marker: '=== CHAPTER 4 ===', lineHint: 286 },
        { label: 'Ch. 5 · सङ्क्रमणप्रकरणम् — Seven Simultaneous Sum, Difference, Product & Square Identities (vv. 31–36+)', marker: '=== CHAPTER 5 ===', lineHint: 395 },
        { label: 'Ch. 6 · जातिसमुदायः — Rule of False Position & Quadratic Word-Problem Classes (vv. 37–44)', marker: '=== CHAPTER 6 ===', lineHint: 492 },
        { label: 'Ch. 7 · कृतिकौतूहलम् — Curiosities of Squares & 11 Diophantine Indeterminate Systems (vv. 45–55)', marker: '=== CHAPTER 7 ===', lineHint: 821 },
        { label: 'Ch. 8 · घातसमासादिसाम्यम् — Parametric Equalities of Sums, Products, Squares & Cubes (vv. 56–58)', marker: '=== CHAPTER 8 ===', lineHint: 1059 },
        { label: 'Ch. 9 · व्यस्तविधिः, त्रैराशिकम् एवं बहुराशिकम् — Inversion, Rules of 3–11, Barter & Prakīrṇaka Colophon (vv. 59–63)', marker: '=== CHAPTER 9 ===', lineHint: 1148 },
        { label: 'Ch. 10 · मिश्रव्यवहारः (१) · प्रक्षेपकाः — Partnerships, Vessel Mixtures & Weighted Rent', marker: '=== CHAPTER 10 ===', lineHint: 1333 },
        { label: 'Ch. 11 · मिश्रव्यवहारः (२) · क्रयविक्रयविधानम् — Buying, Selling, Equal Profit & Commodity Rates (vv. 1–3)', marker: '=== CHAPTER 11 ===', lineHint: 1368 },
        { label: 'Ch. 12 · मिश्रव्यवहारः (३) · वृद्धिधनम् एवं स्कन्धकः — Interest, Loan Equalization & 4 Installment Schedules (vv. 4–17)', marker: '=== CHAPTER 12 ===', lineHint: 1455 },
        { label: 'Ch. 13 · मिश्रव्यवहारः (४) · सुवर्णगणितम् — Gold Assay, Touchstone Needles & Alloy Exchange (vv. 18–26)', marker: '=== CHAPTER 13 ===', lineHint: 1715 },
        { label: 'Ch. 14 · मिश्रव्यवहारः (५) · निधिः, विषमपोटलः एवं जीवकुट्टकः — Linear Purse Systems & 100-Birds Kuṭṭaka (vv. 27–35)', marker: '=== CHAPTER 14 ===', lineHint: 1872 },
        { label: 'Ch. 15 · मिश्रव्यवहारः (६) · वापी, पथिकसमागमः एवं क्षरणभाटकम् — Cisterns, Equal Proceeds, Motion & Leakage Freight (vv. 36–38+)', marker: '=== CHAPTER 15 ===', lineHint: 2068 },
        { label: 'Ch. 16 · श्रेढीव्यवहारः (१) · समान्तरश्रेढी — Arithmetic Progressions, Inverse Recovery & Double Meetings (vv. 1–4+)', marker: '=== CHAPTER 16 ===', lineHint: 2283 },
        { label: 'Ch. 17 · श्रेढीव्यवहारः (२) · वारसङ्कलितम् एवं गोसन्ततिप्रश्नः — Power Sums, Vārasaṅkalita & Nārāyaṇa’s Cows (2,745)', marker: '=== CHAPTER 17 ===', lineHint: 2452 },
        { label: 'Ch. 18 · श्रेढीव्यवहारः (३) · गुणोत्तरश्रेढी — Geometric Progressions, Binary Exponentiation & Ratio Recovery', marker: '=== CHAPTER 18 ===', lineHint: 2707 },
      ],
    },
    datestamp: '2026-12-05',
  },
  {
    id: 'iks-rasajalanidhi-vol1',
    accessionNumber: 'IKS.ACC.1926.20',
    titleIast: 'Rasa Jala Nidhi (Vol. 1 Complete · Intro & Ch. I–VIII)',
    titleDevanagari: 'रसजलनिधिः (प्रथमः खण्डः सम्पूर्णः · अ. १–८)',
    titleEnglish: 'Ocean of Indian Chemistry & Alchemy — Vol. 1 Complete: Laboratory Setup, Mercury, 18 Operations, Apparatus, Crucibles, Puṭas & Metrology',
    subtitle: 'Complete Volume 1 of Kavirāja Bhudeb Mookerjee’s encyclopedic Rasaśāstra laboratory compendium covering Rasaśālā architecture, initiation, Pārada, all 18 Saṁskāras, 35+ Yantras, 15 refractory Mūṣā crucibles, graded Puṭa furnaces, Paribhāṣā nomenclature, weight metrology & concluding metallurgical protocols',
    discipline: 'rasayana',
    disciplineLabel: 'Rasāyana & Dhātuvāda',
    disciplineSanskrit: 'रसायन एवं धातुवाद',
    author: 'Kavirāja Bhudeb Mookerjee, M.A. (Rasācārya)',
    authorSortName: 'Mookerjee, Bhudeb',
    authorDates: '1885–1938 CE',
    authorViaf: 'https://viaf.org/viaf/114415098',
    authorWikidata: 'https://www.wikidata.org/wiki/Q6379274',
    dateLabel: '1926 CE (repr. 1938 CE)',
    yearNumeric: 1926,
    era: 'Modern Historiography & Critical Corpus',
    provenanceRegion: 'Calcutta (Kolkata), Bengal',
    schoolTradition: 'Classical & Neo-Classical Rasaśāstra (Iatrochemistry & Mercurial Alchemy)',
    holdingInstitution: 'Sree Gokul Mudranalaya / Chaukhambha Orientalia (Vol. 1 Complete Print Edition, 1926 / 1938)',
    identifiers: {
      ark: 'ark:/82410/iks-rasajalanidhi-vol1',
      doi: '10.5281/iks.bvk.1926.20',
      oaiId: 'oai:bharatiyavijnanakosa.iks-archive.org:iks-rasajalanidhi-vol1',
      wikidataQid: 'Q118596684',
      ddc: '540.112',
      udc: '54:615(540)"19"',
    },
    witness: {
      material: 'Archival Printed Monograph (Digitized UTF-8)',
      script: 'Latin & Devanāgarī',
      languageIso: 'en',
      folioCount: 360,
      dimensionsCm: '22.0 × 14.2 cm',
      conditionNote:
        'Complete Volume 1 English translation & laboratory commentary spanning Introduction and Chapters I–VIII (47 source sections across 29 structured chapters and 221 passages): Introduction, Requisites & Rasaśālā (Ch. I), Initiation (Ch. II), Pārada (Ch. III), all 18 Mercurial Operations (Ch. IV–V), Yantras, Crucibles & Burning Pits (Ch. VI), Technical Definitions & Measures of Weight (Ch. VII), and Concluding Metallurgical Processes (Ch. VIII), with all 36 laboratory footnote blocks preserved.',
      license: 'Public Domain (1926 / 1938); Structured Annotations CC BY-SA 4.0',
      licenseUrl: 'https://creativecommons.org/licenses/by-sa/4.0/',
    },
    imageUrl: '/src/assets/images/folio_rasarnava_metallurgy_1796046332332.jpg',
    imageCaption:
      'Plate 20 — Rasaśāstra laboratory architecture (Rasaśālā), sublimation apparatus (Vidyādhara & Dolā Yantras), refractory crucibles (Mūṣā), and graded Puṭa furnaces.',
    diagramType: 'distillation-retort',
    abstract:
      'Compiled in five volumes by Kavirāja Bhudeb Mookerjee (1926–1938) from dozens of classical Sanskrit Rasaśāstra treatises, Rasa Jala Nidhi (“Ocean of Indian Chemistry & Alchemy”) is one of the most comprehensive modern syntheses of Indian iatrochemistry. This complete Volume 1 corpus spans the Author’s Introduction through Chapter VIII across 29 structured chapters and 221 laboratory passages: invocation, lineage, and threefold classification of medicine (Introduction); Rasaśālā eight-zone laboratory construction, Rasaliṅgam, furnaces, mortars, and sieves (Ch. I); disciple initiation and hexagonal lotus geometry (Ch. II); synonyms, properties, and five varieties of Pārada (Ch. III); complete protocols for all 18 mercurial saṁskāras from Śodhana to Vedhana (Ch. IV–V); 35+ alchemical apparatuses (Yantra), 15 refractory crucibles (Mūṣā), and 9 graded calcination burning pits (Puṭa) (Ch. VI); chemical nomenclature (Paribhāṣā) and complete Rasaśāstra weight metrology from Aṇu to Khārī (Ch. VII); and 22 concluding metallurgical alloying and copper-bleaching protocols (Ch. VIII).',
    scientificSignificance:
      'Documents the entire experimental, metallurgical, and instrumentation foundation of classical Indian chemistry in explicit operational detail: spatial zoning of a Rasaśālā laboratory, 35+ distillation, sublimation, sand-bath, and shaft-furnace apparatuses (Dolā, Vidyādhara, Adhaḥ/Tiryak-Pātana, Vālukā, Koṣṭhikā, Nāḍikā, Bāruṇī), high-temperature fire-clay refractory crucibles (Vajra, Vajradrāvaṇikā, Gostanī, Vṛntāka Mūṣā), quantified thermal-energy calcination regimes (Mahāpuṭa through Lāvaka-Puṭa), chemical reagent taxonomies (salts, alkalis, organic acids, fluxes, Kajjalī, Rasa-piṣṭi), standardized weight metrology (Aṇu, Raktikā, Māṣa, Karṣa/Tolā, Pala, Prastha, Khārī), and all 18 mercurial saṁskāras.',
    lcshSubjects: [
      'Alchemy — India — Early works to 1800',
      'Chemistry — India — History',
      'Mercury — Therapeutic use — India',
      'Medicine, Ayurvedic — Formulae, receipts, prescriptions',
    ],
    iksKeywords: [
      'Rasa Jala Nidhi (Vol. 1 Complete)',
      'Bhudeb Mookerjee',
      'Rasaśālā (Laboratory Architecture)',
      'Pārada & Aṣṭādaśa Saṁskāra (18 Operations)',
      'Alchemical Apparatus (35+ Yantras)',
      'Refractory Crucibles (15 Mūṣās)',
      'Calcination Furnaces (Mahāpuṭa–Lāvaka-Puṭa)',
      'Paribhāṣā (Chemical Nomenclature)',
      'Rasaśāstra Weight Metrology (Aṇu–Khārī)',
      'Kajjalī, Rasa-Piṣṭi & Rasasindūra',
      'Vidyādhara, Dolā & Koṣṭhikā Yantra',
      'Māraṇa, Bhasmīkaraṇa & Vedhana',
    ],
    criticalEdition: {
      editors: 'Kavirāja Bhudeb Mookerjee, M.A. (Complete Vol. 1: Introduction & Chapters I–VIII)',
      publisher: 'Sree Gokul Mudranalaya / Avani Press (repr. Chaukhambha / Parimal)',
      place: 'Calcutta / Varanasi',
      year: 1938,
      pages: 'Vol. 1 Complete · Intro & Ch. I–VIII · 29 Chapters · 221 Laboratory Passages',
      isbn: '9788170305828',
    },
    folios: [
      {
        folioRef: 'Rasa Jala Nidhi Vol. 1 · Ch. 2 · §6–7',
        sectionTitle: 'Rasaśālā — Eight-Direction Laboratory Zoning & Equipment Inventory (Ch. I, Part 5)',
        devanagari: '',
        iast: 'rasaśālā · rasamaṇḍapa · rasaliṅgam · khalva · mūṣā',
        translation:
          'On the eastern side of the laboratory should be placed the Rasaliṅgam; metallurgical operations requiring fire on the south-eastern side; grinding, rubbing, and powdering on the southern part; washing on the western part; drying on the north-western part; transformation of base metals on the northern part; storing of finished products on the north-eastern part; and raw materials in the center — outfitted with movable and embedded furnaces, bellows, iron and stone mortars, crucibles, and three graded sieves.',
        technicalNote:
          'One of the clearest surviving architectural and instrumentation specifications for a pre-modern chemical laboratory in India, coupling workflow ergonomics (wet/dry/thermal separation) with explicit tool taxonomies.',
      },
      {
        folioRef: 'Rasa Jala Nidhi Vol. 1 · Ch. 4 · §2',
        sectionTitle: 'Synonyms, Therapeutic Potency & Four States of Pārada (Ch. III, Part 1)',
        devanagari: '',
        iast: 'rasarāja · rasendra · mahārasa · jīva · śivavīrya · rasa · sūta',
        translation:
          'Pārada when itself killed (reduced to bhasma or ash) becomes a killer of diseases and death; it kills diseases when itself in a state of swoon (mūrcchana — transformed by combination with purified sulfur). Mercury is compared to Brahmā when in a state of purification, to Viṣṇu when in a state of swoon, to Rudra when dead, and to Maheśvara when solidified.',
        technicalNote:
          'Summarizes the four core physicochemical states of mercury in Indian iatrochemistry: purified (śuddha), compounded sulfide/swoon (mūrcchita), calcined/killed (mṛta / bhasma), and fixed/solidified (baddha).',
      },
      {
        folioRef: 'Rasa Jala Nidhi Vol. 1 · Ch. 21 · §1',
        sectionTitle: 'Operation 16 · Bhasmīkaraṇa (Incineration to Rasabhasma Ash)',
        devanagari: '',
        iast: 'bhasmīkaraṇa · rasabhasma · puṭapāka',
        translation:
          'Incineration (bhasmīkaraṇa) converts fixed mercury into non-volatile white, yellow, red, or black ash (rasabhasma) through controlled herbal trituration, sealed crucible heating (puṭa), and sequential mineral compounding, accompanied by strict therapeutic dosage and dietary regimens.',
        technicalNote:
          'Largest experimental section of Vol. 1 (29 sub-protocols in Chapter 21), preserving dozens of classical Rasabhasma recipes compiled from Rasārṇava, Rasahṛdaya, and Rasendracintāmaṇi.',
      },
      {
        folioRef: 'Rasa Jala Nidhi Vol. 1 · Ch. 24 · §1–42',
        sectionTitle: 'Alchemical Apparatus (Yantra) — Sublimation Retorts, Sand Baths & Shaft Furnaces (Ch. VI, Part 1)',
        devanagari: '',
        iast: 'dolā-yantra · vidyādhara-yantra · adhaḥpātana · tiryakpātana · vālukā-yantra · koṣṭhikā',
        translation:
          'A Yantra is so named because it is employed by chemists in controlling mercury by boiling, sublimation, distillation, and extraction — encompassing suspension boilers (Dolā, Svedanī), upward, downward, and inclined retorts (Vidyādhara, Adhaḥ-pātana, Tiryak-pātana), sand and salt baths (Vālukā, Lavaṇa), bellows-driven shaft furnaces (Aṅgāra-koṣṭhikā, Pātāla-koṣṭhikā), and coiled-tube condensers (Nāḍikā, Bāruṇī).',
        technicalNote:
          'Provides exact anguli/cubit geometries, luting pastes (“water mud” and “fire mud”), and operating durations for over thirty-five classical Indian laboratory instruments.',
      },
      {
        folioRef: 'Rasa Jala Nidhi Vol. 1 · Ch. 25–26 · §1',
        sectionTitle: 'Refractory Crucibles (Mūṣā) & Graded Calcination Pits (Puṭa) (Ch. VI, Parts 2–3)',
        devanagari: '',
        iast: 'vajra-mūṣā · vajradrāvaṇikā · vṛntāka-mūṣā · mahāpuṭa · gajapuṭa · kapotapuṭa',
        translation:
          'Refractory crucibles compounded from fire-clay, termite-mound earth, charred rice husks, hemp fibers, quartz powder, and iron oxide withstand intense furnace heat for 3 to 12 hours, while graded Puṭa burning pits standardize thermal dosage from Mahāpuṭa (1,500 cow-dung cakes) and Gajapuṭa down to Kapotapuṭa (8 cakes) to achieve floatable, irreversible metallic bhasma.',
        technicalNote:
          'Documents the ceramic composite engineering and standardized thermal-energy metrology underpinning Indian metallurgical calcination.',
      },
      {
        folioRef: 'Rasa Jala Nidhi Vol. 1 · Ch. 28 · §1–2',
        sectionTitle: 'Rasaśāstra Metrology — Scales of Weight from Aṇu to Khārī (Ch. VII, Part 2)',
        devanagari: '',
        iast: 'aṇu · truṭi · guñjā · raktikā · māṣa · karṣa · tolā · pala · prastha · khārī',
        translation:
          'Six aṇus (molecules) make one truṭi; six truṭis one likṣā; six yavas one guñjā or raktikā; two ballas one māṣa; two kolas one tolā or karṣa; four tolās one pala; sixty-four tolās one prastha; one hundred palas one tulā; and four droṇīs one khārī.',
        technicalNote:
          'Canonical weight conversion table governing pharmaceutical compounding and metallurgical charge ratios across all five volumes of Rasa Jala Nidhi.',
      },
    ],
    fullTextBook: {
      url: '/assets/aistudio/rasajalanidhi_vol1_corpus.txt',
      editionTitle: 'Rasa Jala Nidhi, Vol. 1 Complete (Introduction & Chapters I–VIII) — Laboratory Setup, Mercury, 18 Operations, Apparatus, Crucibles, Puṭas, Nomenclature & Metrology',
      publicationInfo:
        'Kavirāja Bhudeb Mookerjee, M.A. (Calcutta, 1926 / repr. 1938, ISBN 9788170305828) · Complete Structured Edition of Vol. 1 (Intro & Ch. I–VIII) with All 36 Preserved Laboratory Footnote Blocks',
      languageLabel: 'English Translation & Laboratory Commentary + Footnotes (29 Chapters · Complete Vol. 1)',
      sizeLabel: '266 KB · 29 Chapters · 221 Passages · 36 Footnote Blocks',
      lineCount: 1467,
      isDevanagariPrimary: false,
      sections: [
        { label: 'Ch. 1 · Introduction — Invocation, Bharadvāja Lineage & Threefold Medicine', marker: '=== CHAPTER 1 ===', lineHint: 4 },
        { label: 'Ch. 2 · Chapter I — Requisites: Preceptor, Disciple, Rasaśālā Layout, Rasaliṅgam & Equipments', marker: '=== CHAPTER 2 ===', lineHint: 23 },
        { label: 'Ch. 3 · Chapter II — Initiation of Disciple, Preliminary Ceremonies, Kālinī, Mantras & Hexagonal Lotus', marker: '=== CHAPTER 3 ===', lineHint: 68 },
        { label: 'Ch. 4 · Chapter III — Pārada (Mercury): Synonyms, Properties, Five Varieties & Etymology', marker: '=== CHAPTER 4 ===', lineHint: 100 },
        { label: 'Ch. 5 · Chapter IV–V — Appearance of Blemished/Purified Mercury & Overview of 18 Operations', marker: '=== CHAPTER 5 ===', lineHint: 134 },
        { label: 'Ch. 6–13 · Operations 1–8 (Aṣṭasaṁskāra) — Śodhana, Svedana, Mardana, Utthāpana, Pātana, Rodhana, Niyamana & Dīpana', marker: '=== CHAPTER 6 ===', lineHint: 161 },
        { label: 'Ch. 14–16 · Operations 9–11 — Anuvāsana (Rehabilitation), Grāsana (Swallowing Metals) & Mūrcchana (Swooning)', marker: '=== CHAPTER 14 ===', lineHint: 370 },
        { label: 'Ch. 17–20 · Operations 12–15 — Sañcāraṇa, Garbhadruti (Internal Liquefaction), Jāraṇa (Exhaustion) & Māraṇa (Killing)', marker: '=== CHAPTER 17 ===', lineHint: 598 },
        { label: 'Ch. 21 · Operation 16 — Bhasmīkaraṇa (Incineration of Mercury to Rasabhasma · 29 Protocols)', marker: '=== CHAPTER 21 ===', lineHint: 739 },
        { label: 'Ch. 22–23 · Operations 17–18 — Rañjana (Dyeing) & Vedhana (Transmutation of Base Metals into Gold)', marker: '=== CHAPTER 22 ===', lineHint: 931 },
        { label: 'Ch. 24 · Chapter VI, Part 1 — Alchemical Apparatus (35+ Yantras: Dolā, Vidyādhara, Vālukā, Koṣṭhikā, Khalva & Bāruṇī)', marker: '=== CHAPTER 24 ===', lineHint: 1032 },
        { label: 'Ch. 25 · Chapter VI, Part 2 — Refractory Crucibles (15 Mūṣās: Vajra, Vajradrāvaṇikā, Vṛntāka, Gostanī & Gola Mūṣā)', marker: '=== CHAPTER 25 ===', lineHint: 1192 },
        { label: 'Ch. 26 · Chapter VI, Part 3 — Burning Pits & Calcination Regimes (Mahāpuṭa, Gajapuṭa, Kapotapuṭa through Lāvaka-Puṭa)', marker: '=== CHAPTER 26 ===', lineHint: 1252 },
        { label: 'Ch. 27 · Chapter VII, Part 1 — Technical Nomenclature (Paribhāṣā: Salts, Kṣāras, Amla-Varga, Viṣa, Kajjalī & Piṣṭi)', marker: '=== CHAPTER 27 ===', lineHint: 1288 },
        { label: 'Ch. 28 · Chapter VII, Part 2 — Measures of Weight (Māna: Aṇu, Raktikā, Māṣa, Karṣa/Tolā, Pala, Prastha & Khārī)', marker: '=== CHAPTER 28 ===', lineHint: 1347 },
        { label: 'Ch. 29 · Chapter VIII — Conclusion of Vol. 1: 22 Additional Gold/Silver Alloying & Copper-Bleaching Protocols', marker: '=== CHAPTER 29 ===', lineHint: 1387 },
      ],
    },
    datestamp: '2026-12-05',
  },
];
