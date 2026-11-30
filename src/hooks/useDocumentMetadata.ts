import { useEffect } from 'react';
import { IksTextRecord, REPOSITORY_INFO } from '../data/iksCatalog';
import { toSchemaOrgJsonLd } from '../lib/metadataEngine';

const MANAGED_ATTR = 'data-bvk-meta';

function setMeta(name: string, content: string, isProperty = false) {
  const selector = isProperty ? `meta[property="${name}"]` : `meta[name="${name}"]`;
  let el = document.head.querySelector<HTMLMetaElement>(selector);
  if (!el) {
    el = document.createElement('meta');
    if (isProperty) {
      el.setAttribute('property', name);
    } else {
      el.setAttribute('name', name);
    }
    document.head.appendChild(el);
  }
  el.setAttribute('content', content);
}

function appendManagedMeta(name: string, content: string) {
  const el = document.createElement('meta');
  el.setAttribute('name', name);
  el.setAttribute('content', content);
  el.setAttribute(MANAGED_ATTR, 'true');
  document.head.appendChild(el);
}

function appendManagedLink(rel: string, type: string, title: string, href: string) {
  const el = document.createElement('link');
  el.setAttribute('rel', rel);
  el.setAttribute('type', type);
  el.setAttribute('title', title);
  el.setAttribute('href', href);
  el.setAttribute(MANAGED_ATTR, 'true');
  document.head.appendChild(el);
}

/**
 * Keeps HTML <head> scholarly metadata (Google Scholar / Highwire Press citation_*,
 * Dublin Core DC.*, OpenGraph, Canonical URL, TEI/IIIF/Full-Text discovery links, and Schema.org JSON-LD)
 * synchronized with the active archival record so Zotero, Mendeley, and search crawlers
 * automatically harvest full bibliographic metadata.
 */
export function useDocumentMetadata(activeRecord: IksTextRecord | null) {
  useEffect(() => {
    const origin = window.location.origin;

    // Remove previously injected record-specific meta/link tags
    document.head.querySelectorAll(`[${MANAGED_ATTR}="true"]`).forEach((node) => node.remove());

    let canonicalEl = document.head.querySelector<HTMLLinkElement>('link[rel="canonical"]');
    if (!canonicalEl) {
      canonicalEl = document.createElement('link');
      canonicalEl.setAttribute('rel', 'canonical');
      document.head.appendChild(canonicalEl);
    }

    const jsonLdEl = document.getElementById('bvk-jsonld');

    if (activeRecord) {
      const pageTitle = `${activeRecord.titleIast} (${activeRecord.dateLabel}) — ${REPOSITORY_INFO.shortName}`;
      const pageUrl = `${origin}/?text=${activeRecord.id}`;

      document.title = pageTitle;
      canonicalEl.setAttribute('href', pageUrl);

      setMeta('description', activeRecord.abstract.slice(0, 158));
      setMeta('og:title', pageTitle, true);
      setMeta('og:description', activeRecord.subtitle, true);
      setMeta('og:url', pageUrl, true);
      setMeta('twitter:title', pageTitle);
      setMeta('twitter:description', activeRecord.subtitle);

      // Highwire Press / Google Scholar Citation Metadata
      appendManagedMeta('citation_title', `${activeRecord.titleIast}: ${activeRecord.titleEnglish}`);
      appendManagedMeta('citation_author', activeRecord.author);
      appendManagedMeta('citation_publication_date', String(activeRecord.criticalEdition.year));
      appendManagedMeta('citation_publisher', activeRecord.criticalEdition.publisher);
      appendManagedMeta('citation_language', activeRecord.witness.languageIso);
      appendManagedMeta('citation_doi', activeRecord.identifiers.doi);
      appendManagedMeta('citation_abstract_html_url', pageUrl);
      appendManagedMeta('citation_keywords', activeRecord.iksKeywords.join('; '));
      if (activeRecord.fullTextBook) {
        appendManagedMeta('citation_fulltext_html_url', `${pageUrl}#full-text-reader`);
      }

      // Dublin Core Element Set for Institutional Harvesters
      appendManagedMeta('DC.title', `${activeRecord.titleIast} (${activeRecord.titleDevanagari})`);
      appendManagedMeta('DC.creator', activeRecord.author);
      appendManagedMeta('DC.date', activeRecord.dateLabel);
      appendManagedMeta('DC.identifier', activeRecord.identifiers.ark);
      appendManagedMeta('DC.identifier', `https://doi.org/${activeRecord.identifiers.doi}`);
      appendManagedMeta('DC.language', activeRecord.witness.languageIso);
      appendManagedMeta('DC.rights', activeRecord.witness.licenseUrl);
      activeRecord.lcshSubjects.forEach((subj) => appendManagedMeta('DC.subject', subj));

      // Record-Level Protocol Discovery Links
      appendManagedLink(
        'alternate',
        'application/tei+xml',
        `TEI P5 XML — ${activeRecord.titleIast}`,
        `${origin}/api/texts/${activeRecord.id}/export/tei`
      );
      appendManagedLink(
        'alternate',
        'application/x-bibtex',
        `BibTeX — ${activeRecord.titleIast}`,
        `${origin}/api/texts/${activeRecord.id}/export/bibtex`
      );
      appendManagedLink(
        'alternate',
        'application/ld+json',
        `IIIF 3.0 Manifest — ${activeRecord.titleIast}`,
        `${origin}/api/iiif/${activeRecord.id}/manifest.json`
      );
      if (activeRecord.fullTextBook) {
        appendManagedLink(
          'alternate',
          'text/plain',
          `Digitized Full Text — ${activeRecord.titleIast}`,
          `${origin}${activeRecord.fullTextBook.url}`
        );
      }

      if (jsonLdEl) {
        jsonLdEl.textContent = JSON.stringify(toSchemaOrgJsonLd(activeRecord, origin), null, 2);
      }
    } else {
      const defaultTitle = `${REPOSITORY_INFO.shortName} — IKS Science & Technology Digital Repository`;
      const defaultDesc =
        'Explore primary texts and digitized editions of Indian Science and Technology in IKS with native OAI-PMH 2.0, IIIF 3.0, TEI P5, Dublin Core, BibTeX, RIS, and Zotero COinS metadata.';

      document.title = defaultTitle;
      canonicalEl.setAttribute('href', origin);

      setMeta('description', defaultDesc);
      setMeta('og:title', defaultTitle, true);
      setMeta('og:description', defaultDesc, true);
      setMeta('og:url', origin, true);
      setMeta('twitter:title', defaultTitle);
      setMeta('twitter:description', defaultDesc);

      if (jsonLdEl) {
        jsonLdEl.textContent = JSON.stringify(
          {
            '@context': 'https://schema.org',
            '@type': 'DataCatalog',
            name: REPOSITORY_INFO.name,
            url: origin,
            description: defaultDesc,
            creator: {
              '@type': 'Person',
              name: 'Buddhodev Ghosh',
              description: REPOSITORY_INFO.creatorCredit,
            },
            inLanguage: ['sa', 'en'],
            license: 'https://creativecommons.org/licenses/by-sa/4.0/',
          },
          null,
          2
        );
      }
    }
  }, [activeRecord]);
}
