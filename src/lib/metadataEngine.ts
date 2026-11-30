import { DISCIPLINES, IKS_CATALOG, IksTextRecord, REPOSITORY_INFO } from '../data/iksCatalog.ts';

export type ExportFormat =
  | 'bibtex'
  | 'ris'
  | 'csl'
  | 'dublincore'
  | 'tei'
  | 'marc21'
  | 'jsonld';

export type CitationStyle = 'apa' | 'chicago' | 'mla';

/**
 * Strip diacritics for forgiving scholarly search (e.g. "aryabhatiya" matches "Āryabhaṭīya").
 */
export function normalizeForSearch(value: string): string {
  return value
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim();
}

export function escapeXml(unsafe: string): string {
  return unsafe
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

function bibtexKey(record: IksTextRecord): string {
  const authorSlug = normalizeForSearch(record.authorSortName)
    .replace(/[^a-z0-9]+/g, '')
    .slice(0, 12);
  const titleSlug = normalizeForSearch(record.titleIast)
    .replace(/[^a-z0-9]+/g, '')
    .slice(0, 12);
  const yr = Math.abs(record.yearNumeric);
  return `${authorSlug || 'iks'}_${titleSlug}_${yr}`;
}

export function formatFormattedCitation(
  record: IksTextRecord,
  style: CitationStyle,
  baseUrl: string
): string {
  const url = `${baseUrl}/?text=${record.id}`;
  const ed = record.criticalEdition;
  if (style === 'apa') {
    return `${record.author}. (${record.dateLabel}). ${record.titleIast} [${record.titleEnglish}] (${ed.editors}, Ed.; ${ed.year} critical ed.). ${REPOSITORY_INFO.name}. https://doi.org/${record.identifiers.doi}`;
  }
  if (style === 'chicago') {
    return `${record.author}. ${record.titleIast}: ${record.titleEnglish}. Edited by ${ed.editors}. ${ed.place}: ${ed.publisher}, ${ed.year}. Digitized in ${REPOSITORY_INFO.shortName} (${record.accessionNumber}). ${url}.`;
  }
  return `${record.author}. ${record.titleIast} (${record.titleEnglish}). Edited by ${ed.editors}, ${ed.publisher}, ${ed.year}. ${REPOSITORY_INFO.shortName}, doi:${record.identifiers.doi}.`;
}

export function toBibTeX(record: IksTextRecord, baseUrl: string): string {
  const key = bibtexKey(record);
  const url = `${baseUrl}/?text=${record.id}`;
  return [
    `@book{${key},`,
    `  author       = {${record.author}},`,
    `  title        = {{${record.titleIast}}: ${record.titleEnglish}},`,
    `  editor       = {${record.criticalEdition.editors}},`,
    `  publisher    = {${record.criticalEdition.publisher}},`,
    `  address      = {${record.criticalEdition.place}},`,
    `  year         = {${record.criticalEdition.year}},`,
    `  origdate     = {${record.dateLabel}},`,
    `  language     = {Sanskrit and English},`,
    `  doi          = {${record.identifiers.doi}},`,
    `  url          = {${url}},`,
    `  keywords     = {${record.iksKeywords.join(', ')}},`,
    `  note         = {ARK: ${record.identifiers.ark}; Accession: ${record.accessionNumber}; Witness: ${record.witness.material} (${record.witness.script} script)},`,
    `  abstract     = {${record.abstract}}`,
    `}`,
  ].join('\n');
}

export function toRIS(record: IksTextRecord, baseUrl: string): string {
  const url = `${baseUrl}/?text=${record.id}`;
  const lines = [
    'TY  - ANCIENT',
    `ID  - ${record.accessionNumber}`,
    `TI  - ${record.titleIast}: ${record.titleEnglish}`,
    `T2  - ${REPOSITORY_INFO.name}`,
    `AU  - ${record.author}`,
    `A2  - ${record.criticalEdition.editors}`,
    `PY  - ${record.criticalEdition.year}`,
    `DA  - ${record.dateLabel}`,
    `PB  - ${record.criticalEdition.publisher}`,
    `CY  - ${record.criticalEdition.place}`,
    `LA  - sa`,
    `DO  - ${record.identifiers.doi}`,
    `UR  - ${url}`,
    `AN  - ${record.identifiers.ark}`,
    `AB  - ${record.abstract}`,
    ...record.lcshSubjects.map((s) => `KW  - ${s}`),
    ...record.iksKeywords.map((k) => `KW  - ${k}`),
    `N1  - Script: ${record.witness.script}; Material: ${record.witness.material}; Holding: ${record.holdingInstitution}`,
    'ER  - ',
  ];
  return lines.join('\n');
}

export function toCSLJson(record: IksTextRecord, baseUrl: string): Record<string, unknown> {
  return {
    id: record.id,
    type: 'book',
    title: `${record.titleIast}: ${record.titleEnglish}`,
    'title-short': record.titleIast,
    author: [{ literal: record.author }],
    editor: [{ literal: record.criticalEdition.editors }],
    issued: { 'date-parts': [[record.criticalEdition.year]] },
    'original-date': { raw: record.dateLabel },
    publisher: record.criticalEdition.publisher,
    'publisher-place': record.criticalEdition.place,
    language: 'sa',
    DOI: record.identifiers.doi,
    URL: `${baseUrl}/?text=${record.id}`,
    'call-number': record.accessionNumber,
    archive: REPOSITORY_INFO.shortName,
    archive_location: record.holdingInstitution,
    abstract: record.abstract,
    keyword: record.iksKeywords.join(', '),
    note: `ARK: ${record.identifiers.ark} | Wikidata: ${record.identifiers.wikidataQid}`,
  };
}

export function toDublinCoreXml(record: IksTextRecord, baseUrl: string): string {
  const url = `${baseUrl}/?text=${record.id}`;
  return [
    `<?xml version="1.0" encoding="UTF-8"?>`,
    `<oai_dc:dc xmlns:oai_dc="http://www.openarchives.org/OAI/2.0/oai_dc/"`,
    `           xmlns:dc="http://purl.org/dc/elements/1.1/"`,
    `           xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance"`,
    `           xsi:schemaLocation="http://www.openarchives.org/OAI/2.0/oai_dc/ http://www.openarchives.org/OAI/2.0/oai_dc.xsd">`,
    `  <dc:title>${escapeXml(record.titleIast)} (${escapeXml(record.titleDevanagari)}) — ${escapeXml(record.titleEnglish)}</dc:title>`,
    `  <dc:creator>${escapeXml(record.author)}</dc:creator>`,
    `  <dc:contributor>${escapeXml(record.criticalEdition.editors)} (Critical Editor)</dc:contributor>`,
    ...record.lcshSubjects.map((s) => `  <dc:subject>${escapeXml(s)}</dc:subject>`),
    `  <dc:subject>Indian Knowledge Systems (IKS) — ${escapeXml(record.disciplineLabel)}</dc:subject>`,
    `  <dc:description>${escapeXml(record.abstract)}</dc:description>`,
    `  <dc:publisher>${escapeXml(REPOSITORY_INFO.publisher)}</dc:publisher>`,
    `  <dc:date>${escapeXml(record.dateLabel)}</dc:date>`,
    `  <dc:type>Text</dc:type>`,
    `  <dc:type>Manuscript Critical Edition</dc:type>`,
    `  <dc:format>${escapeXml(record.witness.material)}; ${record.witness.folioCount} folios (${escapeXml(record.witness.dimensionsCm)})</dc:format>`,
    `  <dc:identifier>${escapeXml(record.identifiers.ark)}</dc:identifier>`,
    `  <dc:identifier>https://doi.org/${escapeXml(record.identifiers.doi)}</dc:identifier>`,
    `  <dc:identifier>${escapeXml(url)}</dc:identifier>`,
    `  <dc:source>${escapeXml(record.holdingInstitution)}</dc:source>`,
    `  <dc:language>${escapeXml(record.witness.languageIso)}</dc:language>`,
    `  <dc:language>en</dc:language>`,
    `  <dc:coverage>${escapeXml(record.provenanceRegion)}</dc:coverage>`,
    `  <dc:rights>${escapeXml(record.witness.license)} (${escapeXml(record.witness.licenseUrl)})</dc:rights>`,
    `</oai_dc:dc>`,
  ].join('\n');
}

export function toTeiP5Xml(record: IksTextRecord, baseUrl: string): string {
  const url = `${baseUrl}/?text=${record.id}`;
  const foliosXml = record.folios
    .map(
      (f, idx) => `      <div type="excerpt" n="${idx + 1}">
        <head>${escapeXml(f.folioRef)} — ${escapeXml(f.sectionTitle)}</head>
        <lg xml:lang="sa-Deva" type="shloka">
          ${f.devanagari
            .split('\n')
            .map((line) => `<l>${escapeXml(line)}</l>`)
            .join('\n          ')}
        </lg>
        <lg xml:lang="sa-Latn" type="transliteration" rend="IAST">
          ${f.iast
            .split('\n')
            .map((line) => `<l>${escapeXml(line)}</l>`)
            .join('\n          ')}
        </lg>
        <ab xml:lang="en" type="translation">${escapeXml(f.translation)}</ab>
        <note type="scientific-commentary" xml:lang="en">${escapeXml(f.technicalNote)}</note>
      </div>`
    )
    .join('\n');

  return `<?xml version="1.0" encoding="UTF-8"?>
<TEI xmlns="http://www.tei-c.org/ns/1.0">
  <teiHeader>
    <fileDesc>
      <titleStmt>
        <title xml:lang="sa-Latn">${escapeXml(record.titleIast)}</title>
        <title xml:lang="sa-Deva">${escapeXml(record.titleDevanagari)}</title>
        <title type="sub" xml:lang="en">${escapeXml(record.titleEnglish)}</title>
        <author ref="${escapeXml(record.authorViaf)}">${escapeXml(record.author)}</author>
        <editor>${escapeXml(record.criticalEdition.editors)}</editor>
      </titleStmt>
      <publicationStmt>
        <publisher>${escapeXml(REPOSITORY_INFO.publisher)}</publisher>
        <idno type="ARK">${escapeXml(record.identifiers.ark)}</idno>
        <idno type="DOI">${escapeXml(record.identifiers.doi)}</idno>
        <idno type="accession">${escapeXml(record.accessionNumber)}</idno>
        <idno type="URI">${escapeXml(url)}</idno>
        <availability status="free">
          <licence target="${escapeXml(record.witness.licenseUrl)}">${escapeXml(record.witness.license)}</licence>
        </availability>
      </publicationStmt>
      <sourceDesc>
        <msDesc>
          <msIdentifier>
            <repository>${escapeXml(record.holdingInstitution)}</repository>
            <idno>${escapeXml(record.accessionNumber)}</idno>
          </msIdentifier>
          <physDesc>
            <objectDesc form="manuscript">
              <supportDesc material="organic">
                <support>${escapeXml(record.witness.material)}</support>
                <extent>${record.witness.folioCount} folios (${escapeXml(record.witness.dimensionsCm)})</extent>
              </supportDesc>
            </objectDesc>
            <scriptDesc>
              <scriptNote>${escapeXml(record.witness.script)} script</scriptNote>
            </scriptDesc>
          </physDesc>
          <history>
            <origin>
              <origDate when="${record.yearNumeric}">${escapeXml(record.dateLabel)}</origDate>
              <origPlace>${escapeXml(record.provenanceRegion)}</origPlace>
            </origin>
          </history>
        </msDesc>
      </sourceDesc>
    </fileDesc>
    <profileDesc>
      <langUsage>
        <language ident="sa-Deva">Sanskrit (Devanagari)</language>
        <language ident="sa-Latn">Sanskrit (IAST Transliteration)</language>
        <language ident="en">English (Translation and Scientific Apparatus)</language>
      </langUsage>
      <textClass>
        <keywords scheme="LCSH">
          ${record.lcshSubjects.map((s) => `<term>${escapeXml(s)}</term>`).join('\n          ')}
        </keywords>
      </textClass>
    </profileDesc>
  </teiHeader>
  <text>
    <body>
${foliosXml}
    </body>
  </text>
</TEI>`;
}

export function toMarc21Json(record: IksTextRecord, baseUrl: string): Record<string, unknown> {
  return {
    leader: '01240nam a2200301 i 4500',
    fields: [
      { '001': record.accessionNumber },
      { '005': `${record.datestamp.replace(/-/g, '')}000000.0` },
      { '008': `261015s${String(record.criticalEdition.year).padStart(4, '0')}    ii            000 0 san d` },
      {
        '024': {
          ind1: '7',
          ind2: ' ',
          subfields: [{ a: record.identifiers.doi }, { '2': 'doi' }],
        },
      },
      {
        '041': {
          ind1: '1',
          ind2: ' ',
          subfields: [{ a: 'san' }, { a: 'eng' }, { h: 'san' }],
        },
      },
      {
        '082': {
          ind1: '0',
          ind2: '4',
          subfields: [{ a: record.identifiers.ddc }, { '2': '23' }],
        },
      },
      {
        '100': {
          ind1: '0',
          ind2: ' ',
          subfields: [
            { a: record.author },
            { d: record.authorDates },
            { '0': record.authorViaf },
          ],
        },
      },
      {
        '245': {
          ind1: '1',
          ind2: '0',
          subfields: [
            { a: `${record.titleIast} :` },
            { b: record.titleEnglish },
            { c: `${record.author} ; edited by ${record.criticalEdition.editors}.` },
          ],
        },
      },
      {
        '246': {
          ind1: '3',
          ind2: '1',
          subfields: [{ a: record.titleDevanagari }],
        },
      },
      {
        '264': {
          ind1: ' ',
          ind2: '1',
          subfields: [
            { a: `${record.criticalEdition.place} :` },
            { b: `${record.criticalEdition.publisher},` },
            { c: `${record.criticalEdition.year}.` },
          ],
        },
      },
      {
        '300': {
          ind1: ' ',
          ind2: ' ',
          subfields: [
            { a: `${record.witness.folioCount} folios (${record.witness.material})` },
            { c: record.witness.dimensionsCm },
          ],
        },
      },
      {
        '520': {
          ind1: ' ',
          ind2: ' ',
          subfields: [{ a: record.abstract }],
        },
      },
      ...record.lcshSubjects.map((subject) => ({
        '650': {
          ind1: ' ',
          ind2: '0',
          subfields: [{ a: subject }],
        },
      })),
      {
        '856': {
          ind1: '4',
          ind2: '0',
          subfields: [
            { u: `${baseUrl}/?text=${record.id}` },
            { y: `Access digital critical edition in ${REPOSITORY_INFO.shortName}` },
          ],
        },
      },
    ],
  };
}

export function toSchemaOrgJsonLd(record: IksTextRecord, baseUrl: string): Record<string, unknown> {
  return {
    '@context': 'https://schema.org',
    '@type': ['Book', 'Manuscript'],
    '@id': `${baseUrl}/?text=${record.id}`,
    identifier: [
      { '@type': 'PropertyValue', propertyID: 'ARK', value: record.identifiers.ark },
      { '@type': 'PropertyValue', propertyID: 'DOI', value: record.identifiers.doi },
      { '@type': 'PropertyValue', propertyID: 'Accession', value: record.accessionNumber },
    ],
    name: record.titleIast,
    alternateName: [record.titleDevanagari, record.titleEnglish],
    description: record.abstract,
    inLanguage: ['sa', 'en'],
    author: {
      '@type': 'Person',
      name: record.author,
      sameAs: [record.authorViaf, record.authorWikidata],
    },
    editor: {
      '@type': 'Person',
      name: record.criticalEdition.editors,
    },
    dateCreated: record.dateLabel,
    datePublished: String(record.criticalEdition.year),
    publisher: {
      '@type': 'Organization',
      name: record.criticalEdition.publisher,
    },
    material: record.witness.material,
    license: record.witness.licenseUrl,
    keywords: [...record.iksKeywords, ...record.lcshSubjects],
    sameAs: `https://www.wikidata.org/wiki/${record.identifiers.wikidataQid}`,
    image: `${baseUrl}${record.imageUrl}`,
    ...(record.fullTextBook
      ? {
          encoding: {
            '@type': 'MediaObject',
            contentUrl: `${baseUrl}${record.fullTextBook.url}`,
            encodingFormat: 'text/plain',
            name: record.fullTextBook.editionTitle,
          },
        }
      : {}),
    isPartOf: {
      '@type': 'DataCatalog',
      name: REPOSITORY_INFO.name,
      url: baseUrl,
    },
  };
}

/**
 * Generates an OpenURL COinS (ContextObjects in Spans, Z39.88-2004) string
 * automatically detected by Zotero Connector, Mendeley Web Importer, and EndNote Click.
 */
export function toCOinS(record: IksTextRecord, baseUrl: string): string {
  const params = new URLSearchParams({
    ctx_ver: 'Z39.88-2004',
    rft_val_fmt: 'info:ofi/fmt:kev:mtx:book',
    'rft.genre': 'book',
    'rft.btitle': `${record.titleIast}: ${record.titleEnglish}`,
    'rft.au': record.author,
    'rft.date': String(record.criticalEdition.year),
    'rft.pub': record.criticalEdition.publisher,
    'rft.place': record.criticalEdition.place,
    'rft.language': 'sa',
    rft_id: `info:doi/${record.identifiers.doi}`,
    rfr_id: `info:sid/${REPOSITORY_INFO.oaiNamespace}:${record.id}`,
  });
  params.append('rft_id', `${baseUrl}/?text=${record.id}`);
  return params.toString();
}

/**
 * IIIF Presentation API 3.0 Manifest for Mirador, Universal Viewer, Tify, and Glycerine.
 */
export function toIiifManifest(record: IksTextRecord, baseUrl: string): Record<string, unknown> {
  const manifestId = `${baseUrl}/api/iiif/${record.id}/manifest.json`;
  const imageFullUrl = `${baseUrl}${record.imageUrl}`;

  return {
    '@context': 'http://iiif.io/api/presentation/3/context.json',
    id: manifestId,
    type: 'Manifest',
    label: {
      en: [`${record.titleIast} — ${record.titleEnglish}`],
      sa: [record.titleDevanagari],
    },
    summary: {
      en: [record.abstract],
    },
    rights: record.witness.licenseUrl,
    requiredStatement: {
      label: { en: ['Attribution & Provenance'] },
      value: {
        en: [
          `${REPOSITORY_INFO.name}. Witness source: ${record.holdingInstitution}. Persistent ARK: ${record.identifiers.ark}`,
        ],
      },
    },
    metadata: [
      { label: { en: ['Accession Number'] }, value: { none: [record.accessionNumber] } },
      { label: { en: ['Author'] }, value: { en: [`${record.author} (${record.authorDates})`] } },
      { label: { en: ['Date of Composition'] }, value: { en: [record.dateLabel] } },
      { label: { en: ['IKS Discipline'] }, value: { en: [record.disciplineLabel], sa: [record.disciplineSanskrit] } },
      { label: { en: ['Material & Script'] }, value: { en: [`${record.witness.material}, ${record.witness.script} script`] } },
      { label: { en: ['Extent & Dimensions'] }, value: { en: [`${record.witness.folioCount} folios, ${record.witness.dimensionsCm}`] } },
      { label: { en: ['DOI'] }, value: { none: [`https://doi.org/${record.identifiers.doi}`] } },
    ],
    rendering: [
      ...(record.fullTextBook
        ? [
            {
              id: `${baseUrl}${record.fullTextBook.url}`,
              type: 'Text',
              label: { en: [`Complete Digitized Text — ${record.fullTextBook.editionTitle}`] },
              format: 'text/plain',
            },
          ]
        : []),
      {
        id: `${baseUrl}/api/texts/${record.id}/export/tei`,
        type: 'Text',
        label: { en: ['TEI P5 XML Critical Transcription'] },
        format: 'application/tei+xml',
      },
      {
        id: `${baseUrl}/api/texts/${record.id}/export/bibtex`,
        type: 'Text',
        label: { en: ['BibTeX Citation Record'] },
        format: 'application/x-bibtex',
      },
    ],
    homepage: [
      {
        id: `${baseUrl}/?text=${record.id}`,
        type: 'Text',
        label: { en: [`View ${record.titleIast} in ${REPOSITORY_INFO.shortName}`] },
        format: 'text/html',
      },
    ],
    items: [
      {
        id: `${baseUrl}/api/iiif/${record.id}/canvas/p1`,
        type: 'Canvas',
        label: { en: [`Representative Archival Plate — ${record.titleIast}`] },
        width: 1400,
        height: 1050,
        items: [
          {
            id: `${baseUrl}/api/iiif/${record.id}/page/p1`,
            type: 'AnnotationPage',
            items: [
              {
                id: `${baseUrl}/api/iiif/${record.id}/annotation/p1-image`,
                type: 'Annotation',
                motivation: 'painting',
                target: `${baseUrl}/api/iiif/${record.id}/canvas/p1`,
                body: {
                  id: imageFullUrl,
                  type: 'Image',
                  format: 'image/jpeg',
                  width: 1400,
                  height: 1050,
                },
              },
            ],
          },
        ],
        annotations: [
          {
            id: `${baseUrl}/api/iiif/${record.id}/annotations/transcription`,
            type: 'AnnotationPage',
            items: record.folios.map((folio, i) => ({
              id: `${baseUrl}/api/iiif/${record.id}/annotation/folio-${i + 1}`,
              type: 'Annotation',
              motivation: 'supplementing',
              target: `${baseUrl}/api/iiif/${record.id}/canvas/p1`,
              body: {
                type: 'TextualBody',
                language: 'sa',
                format: 'text/plain',
                value: `${folio.folioRef}: ${folio.devanagari} / ${folio.iast} — ${folio.translation}`,
              },
            })),
          },
        ],
      },
    ],
  };
}

export function toIiifCollection(baseUrl: string): Record<string, unknown> {
  return {
    '@context': 'http://iiif.io/api/presentation/3/context.json',
    id: `${baseUrl}/api/iiif/collection.json`,
    type: 'Collection',
    label: {
      en: [REPOSITORY_INFO.name],
      sa: ['भारतीयविज्ञानकोशः — भारतीयविज्ञानप्रौद्योगिकीग्रन्थसङ्ग्रहः'],
    },
    summary: {
      en: [
        'Curated IIIF 3.0 Collection of classical Indian Science and Technology manuscripts and critical editions across mathematics, astronomy, medicine, metallurgy, architecture, and agronomy.',
      ],
    },
    items: IKS_CATALOG.map((record) => ({
      id: `${baseUrl}/api/iiif/${record.id}/manifest.json`,
      type: 'Manifest',
      label: {
        en: [`${record.titleIast} (${record.dateLabel})`],
        sa: [record.titleDevanagari],
      },
    })),
  };
}

export function serializeRecord(
  record: IksTextRecord,
  format: ExportFormat,
  baseUrl: string
): { content: string; mimeType: string; extension: string } {
  switch (format) {
    case 'bibtex':
      return { content: toBibTeX(record, baseUrl), mimeType: 'application/x-bibtex; charset=utf-8', extension: 'bib' };
    case 'ris':
      return {
        content: toRIS(record, baseUrl),
        mimeType: 'application/x-research-info-systems; charset=utf-8',
        extension: 'ris',
      };
    case 'csl':
      return {
        content: JSON.stringify([toCSLJson(record, baseUrl)], null, 2),
        mimeType: 'application/vnd.citationstyles.csl+json; charset=utf-8',
        extension: 'csl.json',
      };
    case 'dublincore':
      return {
        content: toDublinCoreXml(record, baseUrl),
        mimeType: 'application/xml; charset=utf-8',
        extension: 'dc.xml',
      };
    case 'tei':
      return {
        content: toTeiP5Xml(record, baseUrl),
        mimeType: 'application/tei+xml; charset=utf-8',
        extension: 'tei.xml',
      };
    case 'marc21':
      return {
        content: JSON.stringify(toMarc21Json(record, baseUrl), null, 2),
        mimeType: 'application/marc+json; charset=utf-8',
        extension: 'marc21.json',
      };
    case 'jsonld':
      return {
        content: JSON.stringify(toSchemaOrgJsonLd(record, baseUrl), null, 2),
        mimeType: 'application/ld+json; charset=utf-8',
        extension: 'jsonld',
      };
  }
}

export function serializeCatalogBulk(
  records: IksTextRecord[],
  format: 'bibtex' | 'ris' | 'csl' | 'dublincore' | 'jsonld' | 'csv',
  baseUrl: string
): { content: string; mimeType: string; extension: string } {
  if (format === 'bibtex') {
    return {
      content: records.map((r) => toBibTeX(r, baseUrl)).join('\n\n'),
      mimeType: 'application/x-bibtex; charset=utf-8',
      extension: 'bib',
    };
  }
  if (format === 'ris') {
    return {
      content: records.map((r) => toRIS(r, baseUrl)).join('\n\n'),
      mimeType: 'application/x-research-info-systems; charset=utf-8',
      extension: 'ris',
    };
  }
  if (format === 'csl') {
    return {
      content: JSON.stringify(
        records.map((r) => toCSLJson(r, baseUrl)),
        null,
        2
      ),
      mimeType: 'application/vnd.citationstyles.csl+json; charset=utf-8',
      extension: 'csl.json',
    };
  }
  if (format === 'jsonld') {
    return {
      content: JSON.stringify(
        {
          '@context': 'https://schema.org',
          '@type': 'DataCatalog',
          name: REPOSITORY_INFO.name,
          url: baseUrl,
          creator: {
            '@type': 'Person',
            name: 'Buddhodev Ghosh',
            description: REPOSITORY_INFO.creatorCredit,
          },
          dataset: records.map((r) => toSchemaOrgJsonLd(r, baseUrl)),
        },
        null,
        2
      ),
      mimeType: 'application/ld+json; charset=utf-8',
      extension: 'jsonld',
    };
  }
  if (format === 'dublincore') {
    const items = records
      .map((r) =>
        toDublinCoreXml(r, baseUrl)
          .replace('<?xml version="1.0" encoding="UTF-8"?>\n', '')
          .split('\n')
          .map((l) => `  ${l}`)
          .join('\n')
      )
      .join('\n');
    return {
      content: `<?xml version="1.0" encoding="UTF-8"?>\n<collection xmlns:oai_dc="http://www.openarchives.org/OAI/2.0/oai_dc/" xmlns:dc="http://purl.org/dc/elements/1.1/">\n${items}\n</collection>`,
      mimeType: 'application/xml; charset=utf-8',
      extension: 'dc.xml',
    };
  }
  const csvEscape = (s: string) => `"${s.replace(/"/g, '""')}"`;
  const header = [
    'AccessionNumber',
    'TitleIAST',
    'TitleDevanagari',
    'TitleEnglish',
    'Author',
    'Date',
    'Discipline',
    'Material',
    'Script',
    'ARK',
    'DOI',
    'OAI_ID',
    'WikidataQID',
    'License',
  ].join(',');
  const rows = records.map((r) =>
    [
      r.accessionNumber,
      r.titleIast,
      r.titleDevanagari,
      r.titleEnglish,
      r.author,
      r.dateLabel,
      r.disciplineLabel,
      r.witness.material,
      r.witness.script,
      r.identifiers.ark,
      r.identifiers.doi,
      r.identifiers.oaiId,
      r.identifiers.wikidataQid,
      r.witness.license,
    ]
      .map(csvEscape)
      .join(',')
  );
  return {
    content: [header, ...rows].join('\n'),
    mimeType: 'text/csv; charset=utf-8',
    extension: 'csv',
  };
}

/**
 * Generates authentic OAI-PMH 2.0 XML responses for repository harvesters
 * (DSpace, Omeka S, OpenAIRE, BASE, WorldCat Digital Collection Gateway).
 */
export function buildOaiPmhResponse(
  params: {
    verb?: string;
    identifier?: string;
    metadataPrefix?: string;
    set?: string;
  },
  baseUrl: string
): string {
  const responseDate = new Date().toISOString().replace(/\.\d+Z$/, 'Z');
  const oaiEndpoint = `${baseUrl}/api/oai`;
  const verb = params.verb || '';

  const wrap = (inner: string, reqAttrs = '') => `<?xml version="1.0" encoding="UTF-8"?>
<OAI-PMH xmlns="http://www.openarchives.org/OAI/2.0/"
         xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance"
         xsi:schemaLocation="http://www.openarchives.org/OAI/2.0/ http://www.openarchives.org/OAI/2.0/OAI-PMH.xsd">
  <responseDate>${responseDate}</responseDate>
  <request${reqAttrs}>${escapeXml(oaiEndpoint)}</request>
${inner}
</OAI-PMH>`;

  if (!verb) {
    return wrap(`  <error code="badVerb">Missing OAI-PMH verb parameter. Supported: Identify, ListMetadataFormats, ListSets, ListIdentifiers, ListRecords, GetRecord.</error>`);
  }

  if (verb === 'Identify') {
    return wrap(
      `  <Identify>
    <repositoryName>${escapeXml(REPOSITORY_INFO.name)}</repositoryName>
    <baseURL>${escapeXml(oaiEndpoint)}</baseURL>
    <protocolVersion>2.0</protocolVersion>
    <adminEmail>${escapeXml(REPOSITORY_INFO.adminEmail)}</adminEmail>
    <earliestDatestamp>${REPOSITORY_INFO.earliestDatestamp}</earliestDatestamp>
    <deletedRecord>no</deletedRecord>
    <granularity>YYYY-MM-DD</granularity>
    <description>
      <oai-identifier xmlns="http://www.openarchives.org/OAI/2.0/oai-identifier">
        <scheme>oai</scheme>
        <repositoryIdentifier>${REPOSITORY_INFO.oaiNamespace}</repositoryIdentifier>
        <delimiter>:</delimiter>
        <sampleIdentifier>${IKS_CATALOG[0].identifiers.oaiId}</sampleIdentifier>
      </oai-identifier>
    </description>
  </Identify>`,
      ` verb="Identify"`
    );
  }

  if (verb === 'ListMetadataFormats') {
    return wrap(
      `  <ListMetadataFormats>
    <metadataFormat>
      <metadataPrefix>oai_dc</metadataPrefix>
      <schema>http://www.openarchives.org/OAI/2.0/oai_dc.xsd</schema>
      <metadataNamespace>http://www.openarchives.org/OAI/2.0/oai_dc/</metadataNamespace>
    </metadataFormat>
    <metadataFormat>
      <metadataPrefix>tei</metadataPrefix>
      <schema>https://www.tei-c.org/release/xml/tei/custom/schema/xsd/tei_all.xsd</schema>
      <metadataNamespace>http://www.tei-c.org/ns/1.0</metadataNamespace>
    </metadataFormat>
  </ListMetadataFormats>`,
      ` verb="ListMetadataFormats"`
    );
  }

  if (verb === 'ListSets') {
    const setsXml = DISCIPLINES.map(
      (d) => `    <set>
      <setSpec>${escapeXml(d.id)}</setSpec>
      <setName>${escapeXml(d.label)} — ${escapeXml(d.oaiSetName)}</setName>
    </set>`
    ).join('\n');
    return wrap(`  <ListSets>\n${setsXml}\n  </ListSets>`, ` verb="ListSets"`);
  }

  const prefix = params.metadataPrefix || '';
  const validPrefixes = ['oai_dc', 'tei'];

  if (verb === 'ListIdentifiers') {
    if (!validPrefixes.includes(prefix)) {
      return wrap(
        `  <error code="cannotDisseminateFormat">Unsupported or missing metadataPrefix. Use oai_dc or tei.</error>`,
        ` verb="ListIdentifiers"`
      );
    }
    const filtered = params.set
      ? IKS_CATALOG.filter((r) => r.discipline === params.set)
      : IKS_CATALOG;
    const headersXml = filtered
      .map(
        (r) => `    <header>
      <identifier>${escapeXml(r.identifiers.oaiId)}</identifier>
      <datestamp>${r.datestamp}</datestamp>
      <setSpec>${escapeXml(r.discipline)}</setSpec>
    </header>`
      )
      .join('\n');
    return wrap(
      `  <ListIdentifiers>\n${headersXml}\n  </ListIdentifiers>`,
      ` verb="ListIdentifiers" metadataPrefix="${escapeXml(prefix)}"${params.set ? ` set="${escapeXml(params.set)}"` : ''}`
    );
  }

  const renderMetadataBlock = (record: IksTextRecord, fmt: string): string => {
    const raw =
      fmt === 'tei' ? toTeiP5Xml(record, baseUrl) : toDublinCoreXml(record, baseUrl);
    return raw
      .replace('<?xml version="1.0" encoding="UTF-8"?>\n', '')
      .split('\n')
      .map((line) => `        ${line}`)
      .join('\n');
  };

  if (verb === 'ListRecords') {
    if (!validPrefixes.includes(prefix)) {
      return wrap(
        `  <error code="cannotDisseminateFormat">Unsupported or missing metadataPrefix. Use oai_dc or tei.</error>`,
        ` verb="ListRecords"`
      );
    }
    const filtered = params.set
      ? IKS_CATALOG.filter((r) => r.discipline === params.set)
      : IKS_CATALOG;
    const recordsXml = filtered
      .map(
        (r) => `    <record>
      <header>
        <identifier>${escapeXml(r.identifiers.oaiId)}</identifier>
        <datestamp>${r.datestamp}</datestamp>
        <setSpec>${escapeXml(r.discipline)}</setSpec>
      </header>
      <metadata>
${renderMetadataBlock(r, prefix)}
      </metadata>
    </record>`
      )
      .join('\n');
    return wrap(
      `  <ListRecords>\n${recordsXml}\n  </ListRecords>`,
      ` verb="ListRecords" metadataPrefix="${escapeXml(prefix)}"${params.set ? ` set="${escapeXml(params.set)}"` : ''}`
    );
  }

  if (verb === 'GetRecord') {
    if (!validPrefixes.includes(prefix)) {
      return wrap(
        `  <error code="cannotDisseminateFormat">Unsupported or missing metadataPrefix. Use oai_dc or tei.</error>`,
        ` verb="GetRecord"`
      );
    }
    const found = IKS_CATALOG.find(
      (r) => r.identifiers.oaiId === params.identifier || r.id === params.identifier
    );
    if (!found) {
      return wrap(
        `  <error code="idDoesNotExist">No record matches identifier "${escapeXml(params.identifier || '')}".</error>`,
        ` verb="GetRecord" metadataPrefix="${escapeXml(prefix)}"`
      );
    }
    return wrap(
      `  <GetRecord>
    <record>
      <header>
        <identifier>${escapeXml(found.identifiers.oaiId)}</identifier>
        <datestamp>${found.datestamp}</datestamp>
        <setSpec>${escapeXml(found.discipline)}</setSpec>
      </header>
      <metadata>
${renderMetadataBlock(found, prefix)}
      </metadata>
    </record>
  </GetRecord>`,
      ` verb="GetRecord" identifier="${escapeXml(found.identifiers.oaiId)}" metadataPrefix="${escapeXml(prefix)}"`
    );
  }

  return wrap(
    `  <error code="badVerb">Illegal OAI-PMH verb "${escapeXml(verb)}".</error>`
  );
}
