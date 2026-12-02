export type DisciplineId =
  | 'ganita-jyotisa'
  | 'ayurveda'
  | 'rasayana'
  | 'silpa-yantra'
  | 'krishi-vrksayurveda';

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
    label: 'Āyurveda & Śalya',
    sanskrit: 'आयुर्वेद एवं शल्यतन्त्र',
    oaiSetName: 'Medicine, Surgery & Clinical Epistemology',
    description:
      'Surgical instrumentation, reconstructive procedures, anatomical nomenclature, pharmacology, and clinical inference.',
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
    id: 'krishi-vrksayurveda',
    label: 'Kṛṣi & Vṛkṣāyurveda',
    sanskrit: 'कृषि एवं वृक्षायुर्वेद',
    oaiSetName: 'Agronomy, Arboriculture & Ecological Hydrology',
    description:
      'Soil taxonomy, fermented liquid bio-nutrients, plant pathology, grafting protocols, and groundwater indicators.',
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
    disciplineLabel: 'Āyurveda & Śalya',
    disciplineSanskrit: 'आयुर्वेद एवं शल्यतन्त्र',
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
      'One of the foundational texts of classical Āyurveda (Bṛhattrayī), the Suśruta Saṁhitā comprises 186 chapters across six sthānas detailing surgical pathology, anatomical dissection, 101 blunt instruments (yantra) and 20 sharp instruments (śastra), wound suturing, ocular cataract couching, lithotomy, and pedicle-flap rhinoplasty (nāsāsandhāna).',
    scientificSignificance:
      'Establishes experimental surgical simulation (yogyasūtrīya) on gourds, leather bags, and lotus stems prior to clinical practice, along with steel tempering and antiseptic fumigation protocols.',
    lcshSubjects: [
      'Medicine, Ayurvedic — Early works to 1800',
      'Surgery — India — History',
      'Surgical instruments and apparatus — History',
      'Plastic surgery — History',
    ],
    iksKeywords: ['Śalya-tantra', 'Yantra', 'Śastra', 'Nāsāsandhāna', 'Yogyasūtrīya', 'Anatomy'],
    criticalEdition: {
      editors: 'Vaidya Jādavji Trikamji Ācārya & Nārāyaṇ Rām Ācārya',
      publisher: 'Nirnaya Sagar Press (Chaukhambha Reprint)',
      place: 'Mumbai / Varanasi',
      year: 1938,
      pages: '24 + 824 pp.',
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
        folioRef: 'Sūtrasthāna 16.27–29',
        sectionTitle: 'Pedicle-Flap Nasal Reconstruction (Nāsāsandhāna)',
        devanagari: 'विश्लेषितायास्त्वथ नासिकाया वक्ष्यामि सन्धानविधिं यथावत् ।\nनासाप्रमाणं पृथिवीरुहाणां पत्रं गृहीत्वा त्ववलम्बि तस्य ॥',
        iast: 'viśleṣitāyās tv atha nāsikāyā vakṣyāmi sandhānavidhiṁ yathāvat |\nnāsāpramāṇaṁ pṛthivīruhāṇāṁ patraṁ gṛhītvā tv avalambi tasya ||',
        translation:
          'I shall now describe accurately the method of reconstructing a severed nose: taking a leaf of a tree cut precisely to the dimensions of the nasal defect, apply it as a template upon the cheek, excise a living flap retaining its vascular pedicle, suture it securely, and insert two reed tubes to preserve the airways.',
        technicalNote:
          'Documents the earliest systematic vascularized flap transfer in medical history, maintaining blood perfusion while shaping the reconstructed nasal bridge.',
      },
    ],
    datestamp: '2026-10-14',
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
    disciplineLabel: 'Āyurveda & Śalya',
    disciplineSanskrit: 'आयुर्वेद एवं शल्यतन्त्र',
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
      'Rooted in the teachings of Punarvasu Ātreya, compiled by Agniveśa, redacted by Caraka, and completed by Dṛḍhabala, the Caraka Saṁhitā establishes a rigorous clinical methodology grounded in four epistemic proofs (pramāṇa): authoritative testimony, direct observation (pratyakṣa), inference (anumāna), and multifactorial clinical reasoning (yukti). It catalogs over 600 botanical, mineral, and dietary formulations alongside hospital design standards.',
    scientificSignificance:
      'Formulates one of antiquity’s earliest systematic accounts of multifactorial causation (yukti), epidemiological outbreaks (janapadoddhvaṁsa), and clinical peer-debate protocols (sambhāṣā).',
    lcshSubjects: [
      'Medicine, Ayurvedic — Early works to 1800',
      'Materia medica — India — History',
      'Medical logic — Early works to 1800',
    ],
    iksKeywords: ['Kāyacikitsā', 'Yukti pramāṇa', 'Janapadoddhvaṁsa', 'Materia medica', 'Clinical epistemology'],
    criticalEdition: {
      editors: 'Vaidya Jādavji Trikamji Ācārya',
      publisher: 'Nirnaya Sagar Press',
      place: 'Mumbai',
      year: 1941,
      pages: '28 + 738 pp.',
    },
    folios: [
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
    ],
    datestamp: '2026-10-23',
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
    discipline: 'krishi-vrksayurveda',
    disciplineLabel: 'Kṛṣi & Vṛkṣāyurveda',
    disciplineSanskrit: 'कृषि एवं वृक्षायुर्वेद',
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
    discipline: 'krishi-vrksayurveda',
    disciplineLabel: 'Kṛṣi & Vṛkṣāyurveda',
    disciplineSanskrit: 'कृषि एवं वृक्षायुर्वेद',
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
    disciplineLabel: 'Āyurveda & Śalya',
    disciplineSanskrit: 'आयुर्वेद एवं शल्यतन्त्र',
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
];
