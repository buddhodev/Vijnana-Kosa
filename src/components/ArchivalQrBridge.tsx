import React, { useEffect, useState } from 'react';
import QRCode from 'qrcode';
import {
  Check,
  Copy,
  Download,
  Maximize2,
  Printer,
  QrCode,
  X,
} from 'lucide-react';
import { IksTextRecord } from '../data/iksCatalog';

interface ArchivalQrBridgeProps {
  record: IksTextRecord;
  permalink: string;
  onAnnounce: (message: string) => void;
}

/**
 * Generates a print-ready high-resolution PNG museum bookplate / shelf placard
 * combining the treatise's QR code, title, author, accession ID, and permanent URL.
 */
async function buildArchivalBookplatePng(
  record: IksTextRecord,
  permalink: string
): Promise<string> {
  const width = 900;
  const height = 1140;
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Canvas 2D context unavailable');

  // Warm palm-leaf ivory archival background
  ctx.fillStyle = '#F8F9FA';
  ctx.fillRect(0, 0, width, height);

  // Outer museum frame border
  ctx.strokeStyle = '#D1D5DB';
  ctx.lineWidth = 4;
  ctx.strokeRect(24, 24, width - 48, height - 48);

  // Top 3-color Logo Gold · IIT Blue · Logo Green bar
  const barGrad = ctx.createLinearGradient(24, 0, width - 24, 0);
  barGrad.addColorStop(0, '#E0A82E');
  barGrad.addColorStop(0.5, '#003B71');
  barGrad.addColorStop(1, '#2E6B24');
  ctx.fillStyle = barGrad;
  ctx.fillRect(24, 24, width - 48, 14);

  // Header brand
  ctx.fillStyle = '#003B71';
  ctx.font = 'bold 34px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('Bhāratīya-Vijñāna-Kośa', width / 2, 100);

  ctx.fillStyle = '#8A5A00';
  ctx.font = '600 18px system-ui, -apple-system, sans-serif';
  ctx.fillText('INDIAN KNOWLEDGE SYSTEMS · PERMANENT ARCHIVAL BRIDGE', width / 2, 134);

  // Subtle divider line
  ctx.strokeStyle = '#E2E5E9';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(90, 162);
  ctx.lineTo(width - 90, 162);
  ctx.stroke();

  // Crisp white QR frame
  const qrBoxSize = 460;
  const qrBoxX = (width - qrBoxSize) / 2;
  const qrBoxY = 198;
  ctx.fillStyle = '#FFFFFF';
  ctx.fillRect(qrBoxX, qrBoxY, qrBoxSize, qrBoxSize);
  ctx.strokeStyle = '#E2E5E9';
  ctx.lineWidth = 2;
  ctx.strokeRect(qrBoxX, qrBoxY, qrBoxSize, qrBoxSize);

  const qrDataUrl = await QRCode.toDataURL(permalink, {
    errorCorrectionLevel: 'H',
    margin: 2,
    width: 420,
    color: {
      dark: '#003B71',
      light: '#FFFFFF',
    },
  });

  await new Promise<void>((resolve, reject) => {
    const img = new Image();
    img.onload = () => {
      ctx.drawImage(img, qrBoxX + 20, qrBoxY + 20, 420, 420);
      resolve();
    };
    img.onerror = () => reject(new Error('Failed to render QR code onto bookplate'));
    img.src = qrDataUrl;
  });

  // Treatise title & identification below QR
  ctx.fillStyle = '#003B71';
  ctx.font = '600 20px ui-monospace, SFMono-Regular, monospace';
  ctx.fillText(`${record.accessionNumber}  ·  ${record.dateLabel}`, width / 2, 710);

  ctx.fillStyle = '#003B71';
  ctx.font = 'bold 40px Georgia, serif';
  const titleLines = wrapCanvasText(ctx, record.titleIast, width - 140);
  let y = 766;
  for (const line of titleLines.slice(0, 2)) {
    ctx.fillText(line, width / 2, y);
    y += 48;
  }

  ctx.fillStyle = '#181A1F';
  ctx.font = '500 26px Georgia, serif';
  const engLines = wrapCanvasText(ctx, record.titleEnglish, width - 160);
  for (const line of engLines.slice(0, 2)) {
    ctx.fillText(line, width / 2, y);
    y += 34;
  }

  ctx.fillStyle = '#57534E';
  ctx.font = 'italic 22px Georgia, serif';
  ctx.fillText(`${record.author} · ${record.disciplineLabel}`, width / 2, y + 12);

  // Permanent URL pill box
  const urlBoxY = 955;
  ctx.fillStyle = '#F1F3F5';
  ctx.fillRect(72, urlBoxY, width - 144, 62);
  ctx.strokeStyle = '#D1D5DB';
  ctx.lineWidth = 1.5;
  ctx.strokeRect(72, urlBoxY, width - 144, 62);

  ctx.fillStyle = '#003B71';
  ctx.font = '500 18px ui-monospace, SFMono-Regular, monospace';
  const trimmedUrl = permalink.length > 64 ? `${permalink.slice(0, 61)}…` : permalink;
  ctx.fillText(trimmedUrl, width / 2, urlBoxY + 38);

  // Footer caption
  ctx.fillStyle = '#2E6B24';
  ctx.font = '500 17px system-ui, -apple-system, sans-serif';
  ctx.fillText(
    'Scan to inspect parallel Devanāgarī, IAST transliteration, translation & citations',
    width / 2,
    1066
  );

  return canvas.toDataURL('image/png');
}

function wrapCanvasText(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number
): string[] {
  const words = text.split(/\s+/);
  const lines: string[] = [];
  let current = '';
  for (const word of words) {
    const test = current ? `${current} ${word}` : word;
    if (ctx.measureText(test).width > maxWidth && current) {
      lines.push(current);
      current = word;
    } else {
      current = test;
    }
  }
  if (current) lines.push(current);
  return lines;
}

export const ArchivalQrBridge: React.FC<ArchivalQrBridgeProps> = ({
  record,
  permalink,
  onAnnounce,
}) => {
  const [qrDataUrl, setQrDataUrl] = useState<string | null>(null);
  const [qrSvg, setQrSvg] = useState<string | null>(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [copiedUrl, setCopiedUrl] = useState(false);
  const [downloadingPng, setDownloadingPng] = useState(false);

  useEffect(() => {
    let cancelled = false;

    Promise.all([
      QRCode.toDataURL(permalink, {
        errorCorrectionLevel: 'H',
        margin: 2,
        width: 320,
        color: {
          dark: '#003B71',
          light: '#FFFFFF',
        },
      }),
      QRCode.toString(permalink, {
        type: 'svg',
        errorCorrectionLevel: 'H',
        margin: 2,
        color: {
          dark: '#003B71',
          light: '#FFFFFF',
        },
      }),
    ])
      .then(([dataUrl, svgStr]) => {
        if (!cancelled) {
          setQrDataUrl(dataUrl);
          setQrSvg(svgStr);
        }
      })
      .catch(() => {
        if (!cancelled) {
          setQrDataUrl(null);
          setQrSvg(null);
        }
      });

    return () => {
      cancelled = true;
    };
  }, [permalink]);

  // Close enlarged placard modal on Escape
  useEffect(() => {
    if (!modalOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setModalOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [modalOpen]);

  const handleCopyPermalink = async () => {
    try {
      await navigator.clipboard.writeText(permalink);
      setCopiedUrl(true);
      onAnnounce(`Copied permanent URL for ${record.titleIast}.`);
      window.setTimeout(() => setCopiedUrl(false), 2000);
    } catch {
      onAnnounce(`Permanent URL: ${permalink}`);
    }
  };

  const handleDownloadBookplatePng = async () => {
    setDownloadingPng(true);
    try {
      const pngUrl = await buildArchivalBookplatePng(record, permalink);
      const a = document.createElement('a');
      a.href = pngUrl;
      a.download = `${record.id}-archival-qr-bookplate.png`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      onAnnounce(`Downloaded printable QR bookplate PNG for ${record.titleIast}.`);
    } catch {
      onAnnounce('Unable to generate printable QR bookplate.');
    } finally {
      setDownloadingPng(false);
    }
  };

  const handleDownloadSvg = () => {
    if (!qrSvg) return;
    const blob = new Blob([qrSvg], { type: 'image/svg+xml;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${record.id}-permanent-url-qr.svg`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
    onAnnounce(`Downloaded vector QR SVG for ${record.titleIast}.`);
  };

  return (
    <>
      {/* Inline Museum Physical-to-Digital Archival QR Card */}
      <div
        id="archival-qr-bridge"
        className="p-5 bg-white dark:bg-[#1B1E23] border border-[#E2E5E9] dark:border-[#2E333C] space-y-4"
        aria-labelledby="qr-bridge-heading"
      >
        <div className="flex items-start justify-between gap-3">
          <div>
            <div className="inline-flex items-center gap-1.5 text-[11px] font-medium uppercase tracking-wider text-[#2E6B24] dark:text-[#7AC46B]">
              <QrCode className="w-3.5 h-3.5 text-[#003B71] dark:text-[#7EB3E6]" aria-hidden="true" />
              <span>Physical-to-Digital Bridge</span>
            </div>
            <h2
              id="qr-bridge-heading"
              className="mt-1 text-base font-serif font-semibold text-[#003B71] dark:text-[#F3F4F6]"
            >
              Permanent Record QR Code
            </h2>
          </div>

          <button
            type="button"
            onClick={() => setModalOpen(true)}
            className="inline-flex items-center gap-1.5 px-2.5 py-1.5 min-h-[36px] text-xs font-medium border border-[#D1D5DB] dark:border-[#2E333C] rounded text-[#003B71] dark:text-[#7EB3E6] hover:border-[#003B71] dark:hover:border-[#7EB3E6] transition-colors whitespace-nowrap shrink-0"
          >
            <Maximize2 className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Enlarge</span>
          </button>
        </div>

        <div className="flex flex-col sm:flex-row items-center sm:items-start gap-4">
          {/* High-Contrast Scannable QR Frame (always white quiet-zone for universal camera scanning) */}
          <button
            type="button"
            onClick={() => setModalOpen(true)}
            aria-label={`Enlarge QR code linking to ${record.titleIast}`}
            className="p-2.5 bg-white border border-[#E2E5E9] rounded-sm shrink-0 hover:border-[#003B71] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#003B71]"
          >
            {qrDataUrl ? (
              <img
                src={qrDataUrl}
                alt={`QR code linking directly to ${record.titleIast} at ${permalink}`}
                width={128}
                height={128}
                className="w-32 h-32 block"
              />
            ) : (
              <div className="w-32 h-32 bg-[#F1F3F5] animate-pulse rounded-xs" />
            )}
          </button>

          {/* URL & Print Export Actions */}
          <div className="flex-1 min-w-0 space-y-3 text-center sm:text-left">
            <p className="text-xs leading-relaxed text-stone-600 dark:text-stone-400">
              Scan with any mobile camera or attach to physical manuscripts, library shelves, and seminar handouts to jump straight to this treatise.
            </p>

            <div className="px-2.5 py-1.5 bg-[#F8F9FA] dark:bg-[#121417] border border-[#E2E5E9] dark:border-[#2E333C] rounded-xs text-[11px] font-mono text-[#003B71] dark:text-[#7EB3E6] break-all select-all">
              {permalink}
            </div>

            <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2">
              <button
                type="button"
                onClick={handleCopyPermalink}
                className="inline-flex items-center gap-1.5 px-2.5 py-1.5 min-h-[36px] text-xs font-medium border border-[#D1D5DB] dark:border-[#2E333C] rounded text-[#181A1F] dark:text-stone-200 hover:border-[#003B71] hover:text-[#003B71] dark:hover:border-[#7EB3E6] dark:hover:text-[#7EB3E6] transition-colors whitespace-nowrap"
              >
                {copiedUrl ? (
                  <Check className="w-3.5 h-3.5 text-[#003B71] dark:text-[#7EB3E6]" aria-hidden="true" />
                ) : (
                  <Copy className="w-3.5 h-3.5" aria-hidden="true" />
                )}
                <span>{copiedUrl ? 'URL Copied' : 'Copy URL'}</span>
              </button>

              <button
                type="button"
                onClick={handleDownloadBookplatePng}
                disabled={!qrDataUrl || downloadingPng}
                className="inline-flex items-center gap-1.5 px-2.5 py-1.5 min-h-[36px] text-xs font-medium bg-[#003B71] text-white rounded hover:bg-[#002A52] disabled:opacity-50 transition-colors whitespace-nowrap"
              >
                <Download className="w-3.5 h-3.5" aria-hidden="true" />
                <span>{downloadingPng ? 'Building…' : 'Print Label (PNG)'}</span>
              </button>

              <button
                type="button"
                onClick={handleDownloadSvg}
                disabled={!qrSvg}
                className="inline-flex items-center gap-1.5 px-2.5 py-1.5 min-h-[36px] text-xs font-medium border border-[#D1D5DB] dark:border-[#2E333C] rounded text-[#181A1F] dark:text-stone-200 hover:border-[#003B71] hover:text-[#003B71] dark:hover:border-[#7EB3E6] dark:hover:text-[#7EB3E6] disabled:opacity-50 transition-colors whitespace-nowrap"
              >
                <Download className="w-3.5 h-3.5" aria-hidden="true" />
                <span>SVG</span>
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Enlarged Presentation & Print Placard Modal */}
      {modalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-stone-950/60 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
          aria-labelledby="qr-modal-title"
          onClick={(e) => {
            if (e.target === e.currentTarget) setModalOpen(false);
          }}
        >
          <div className="w-full max-w-md bg-[#F8F9FA] dark:bg-[#1B1E23] border border-[#E2E5E9] dark:border-[#2E333C] shadow-2xl overflow-hidden">
            {/* Top 3-color Logo Gold · IIT Blue · Logo Green accent rule */}
            <div className="h-1.5 bg-gradient-to-r from-[#E0A82E] via-[#003B71] to-[#2E6B24]" aria-hidden="true" />

            <div className="px-5 py-4 border-b border-[#E2E5E9] dark:border-[#2E333C] flex items-center justify-between gap-3">
              <div className="inline-flex items-center gap-2">
                <QrCode className="w-4 h-4 text-[#003B71] dark:text-[#7EB3E6]" aria-hidden="true" />
                <h3
                  id="qr-modal-title"
                  className="text-base font-serif font-semibold text-[#003B71] dark:text-[#F3F4F6]"
                >
                  Archival QR Placard
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                aria-label="Close QR placard"
                className="p-2 min-w-[40px] min-h-[40px] inline-flex items-center justify-center text-stone-500 hover:text-[#003B71] dark:hover:text-[#7EB3E6] rounded"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-6 text-center space-y-4">
              <div className="space-y-1">
                <div className="text-[11px] font-mono text-[#003B71] dark:text-[#7EB3E6]">
                  {record.accessionNumber} · {record.dateLabel}
                </div>
                <div className="text-xl font-serif font-semibold text-[#003B71] dark:text-[#F3F4F6]">
                  {record.titleIast}
                </div>
                <div
                  lang="sa"
                  className="font-devanagari text-base text-[#181A1F] dark:text-stone-300"
                >
                  {record.titleDevanagari}
                </div>
                <div className="text-xs text-stone-600 dark:text-stone-400">
                  {record.author}
                </div>
              </div>

              {/* Large high-contrast QR container */}
              <div className="inline-block p-4 bg-white border border-[#E2E5E9] rounded-sm shadow-xs">
                {qrDataUrl && (
                  <img
                    src={qrDataUrl}
                    alt={`Large QR code for ${record.titleIast} linking to ${permalink}`}
                    width={240}
                    height={240}
                    className="w-60 h-60 block"
                  />
                )}
              </div>

              <div className="px-3 py-2 bg-[#F1F3F5] dark:bg-[#121417] border border-[#E2E5E9] dark:border-[#2E333C] rounded-xs text-xs font-mono text-[#003B71] dark:text-[#7EB3E6] break-all select-all">
                {permalink}
              </div>

              <div className="pt-1 flex flex-wrap items-center justify-center gap-2">
                <button
                  type="button"
                  onClick={handleDownloadBookplatePng}
                  disabled={!qrDataUrl || downloadingPng}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 min-h-[40px] text-xs font-medium bg-[#003B71] text-white rounded hover:bg-[#002A52] disabled:opacity-50 transition-colors"
                >
                  <Download className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>{downloadingPng ? 'Generating…' : 'Download Bookplate PNG'}</span>
                </button>

                <button
                  type="button"
                  onClick={handleDownloadSvg}
                  disabled={!qrSvg}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 min-h-[40px] text-xs font-medium border border-[#D1D5DB] dark:border-[#2E333C] bg-white dark:bg-[#121417] rounded text-[#181A1F] dark:text-stone-200 hover:border-[#003B71] hover:text-[#003B71] dark:hover:border-[#7EB3E6] transition-colors"
                >
                  <Download className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Vector SVG</span>
                </button>

                <button
                  type="button"
                  onClick={() => window.print()}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 min-h-[40px] text-xs font-medium border border-[#D1D5DB] dark:border-[#2E333C] bg-white dark:bg-[#121417] rounded text-[#181A1F] dark:text-stone-200 hover:border-[#003B71] hover:text-[#003B71] dark:hover:border-[#7EB3E6] transition-colors"
                >
                  <Printer className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Print</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
};
