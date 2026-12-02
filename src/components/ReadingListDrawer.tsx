import React, { useEffect } from 'react';
import { Download, Trash2, X } from 'lucide-react';
import { IKS_CATALOG, IksTextRecord } from '../data/iksCatalog';
import { serializeCatalogBulk } from '../lib/metadataEngine';

interface ReadingListDrawerProps {
  open: boolean;
  savedIds: string[];
  onClose: () => void;
  onRemove: (id: string) => void;
  onClear: () => void;
  onAddAll: () => void;
  onSelectRecord: (id: string) => void;
  onAnnounce: (msg: string) => void;
}

const BULK_FORMATS: { id: 'bibtex' | 'ris' | 'csl' | 'dublincore' | 'jsonld' | 'csv'; label: string; desc: string }[] = [
  { id: 'bibtex', label: 'BibTeX (.bib)', desc: 'LaTeX & Overleaf' },
  { id: 'ris', label: 'RIS (.ris)', desc: 'Zotero, Mendeley, EndNote' },
  { id: 'csl', label: 'CSL-JSON (.json)', desc: 'Pandoc & Citation.js' },
  { id: 'dublincore', label: 'Dublin Core (.xml)', desc: 'DSpace & Omeka S' },
  { id: 'jsonld', label: 'Schema.org (.jsonld)', desc: 'Linked Data Graph' },
  { id: 'csv', label: 'Archival CSV (.csv)', desc: 'Tabular Research Dataset' },
];

export const ReadingListDrawer: React.FC<ReadingListDrawerProps> = ({
  open,
  savedIds,
  onClose,
  onRemove,
  onClear,
  onAddAll,
  onSelectRecord,
  onAnnounce,
}) => {
  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  const savedRecords: IksTextRecord[] = IKS_CATALOG.filter((item) => savedIds.includes(item.id));
  const exportRecords = savedRecords.length > 0 ? savedRecords : IKS_CATALOG;

  const handleBulkExport = (format: 'bibtex' | 'ris' | 'csl' | 'dublincore' | 'jsonld' | 'csv') => {
    const origin = window.location.origin;
    const { content, mimeType, extension } = serializeCatalogBulk(exportRecords, format, origin);
    const blob = new Blob([content], { type: mimeType });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download =
      savedRecords.length > 0
        ? `bharatiya-vijnana-kosa-reading-list-${savedRecords.length}.${extension}`
        : `bharatiya-vijnana-kosa-full-catalog.${extension}`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
    onAnnounce(`Exported ${exportRecords.length} records in ${format.toUpperCase()} format.`);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-stone-950/50 backdrop-blur-[1px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="basket-drawer-title"
      onClick={onClose}
    >
      <div
        className="w-full max-w-md bg-[#FBF6EC] dark:bg-[#16110E] h-full border-l border-[#E5D7BC] dark:border-[#3A2E24] flex flex-col shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="px-6 py-4 border-b border-[#E5D7BC] dark:border-[#3A2E24] flex items-center justify-between gap-4">
          <div>
            <h2 id="basket-drawer-title" className="text-xl font-serif font-semibold text-stone-900 dark:text-stone-50">
              Research Export Basket
            </h2>
            <p className="text-xs text-stone-500 dark:text-stone-400 tabular-nums">
              {savedRecords.length} of {IKS_CATALOG.length} texts selected
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close export basket"
            className="p-2 min-w-[44px] min-h-[44px] inline-flex items-center justify-center text-stone-600 dark:text-stone-400 hover:text-stone-900 dark:hover:text-stone-100 rounded"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Saved Items List */}
        <div className="flex-1 overflow-y-auto px-6 py-4">
          {savedRecords.length === 0 ? (
            <div className="py-10 text-center space-y-3">
              <p className="text-sm text-stone-600 dark:text-stone-400">
                Your research reading list is empty. Save specific treatises from the catalog, or export the entire {IKS_CATALOG.length}-text corpus below.
              </p>
              <button
                type="button"
                onClick={onAddAll}
                className="px-4 py-2 min-h-[44px] text-xs font-medium border border-[#DFCFAF] dark:border-[#3A2E24] bg-white dark:bg-[#1E1713] rounded hover:border-[#003B71] dark:hover:border-[#7EB3E6] text-[#241914] dark:text-stone-200 transition-colors"
              >
                Add Entire Catalog ({IKS_CATALOG.length} Texts)
              </button>
            </div>
          ) : (
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs uppercase tracking-wider text-stone-500 dark:text-stone-400">
                  Selected Records
                </span>
                <button
                  type="button"
                  onClick={onClear}
                  className="text-xs text-stone-500 hover:text-stone-900 dark:hover:text-stone-200 underline"
                >
                  Clear all
                </button>
              </div>
              <ul className="divide-y divide-stone-200 dark:divide-stone-800 border-t border-b border-stone-200 dark:border-stone-800">
                {savedRecords.map((item) => (
                  <li key={item.id} className="py-3 flex items-start justify-between gap-3">
                    <button
                      type="button"
                      onClick={() => {
                        onSelectRecord(item.id);
                        onClose();
                      }}
                      className="text-left group flex-1 min-w-0"
                    >
                      <div className="text-sm font-serif font-semibold text-[#241914] dark:text-stone-100 group-hover:text-[#003B71] dark:group-hover:text-[#7EB3E6] truncate">
                        {item.titleIast}
                      </div>
                      <div className="text-xs text-stone-500 dark:text-stone-400 truncate">
                        {item.author} · {item.dateLabel}
                      </div>
                    </button>
                    <button
                      type="button"
                      onClick={() => onRemove(item.id)}
                      aria-label={`Remove ${item.titleIast} from reading list`}
                      className="p-2 min-w-[40px] min-h-[40px] inline-flex items-center justify-center text-stone-400 hover:text-stone-900 dark:hover:text-stone-100"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>

        {/* Batch Export Actions */}
        <div className="p-6 border-t border-[#E5D7BC] dark:border-[#3A2E24] bg-[#F3EBD8] dark:bg-[#1E1713] space-y-3">
          <div className="text-xs uppercase tracking-wider text-stone-600 dark:text-stone-400">
            Batch Export ({exportRecords.length} {exportRecords.length === 1 ? 'record' : 'records'})
          </div>
          <div className="grid grid-cols-2 gap-2">
            {BULK_FORMATS.map((fmt) => (
              <button
                key={fmt.id}
                type="button"
                onClick={() => handleBulkExport(fmt.id)}
                className="flex flex-col items-start px-3 py-2.5 min-h-[48px] bg-white dark:bg-[#16110E] border border-[#E5D7BC] dark:border-[#3A2E24] hover:border-[#6B0F0F] dark:hover:border-[#E5A94B] rounded text-left transition-colors"
              >
                <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[#241914] dark:text-stone-100">
                  <Download className="w-3 h-3 text-[#6B0F0F] dark:text-[#E5A94B]" aria-hidden="true" />
                  {fmt.label}
                </span>
                <span className="text-[11px] text-stone-500 dark:text-stone-400 mt-0.5">
                  {fmt.desc}
                </span>
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
