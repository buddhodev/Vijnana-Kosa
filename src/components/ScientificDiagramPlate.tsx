import React from 'react';
import { DiagramType } from '../data/iksCatalog';

interface ScientificDiagramPlateProps {
  type: DiagramType;
  title: string;
  accessionNumber: string;
  className?: string;
}

/**
 * Museum-grade analytical SVG reconstructions derived directly from the classical IKS treatises.
 * Serves both as an interactive "Analytical Diagram" toggle in the Manuscript Viewer and as
 * a dignified archival fallback plate.
 */
export const ScientificDiagramPlate: React.FC<ScientificDiagramPlateProps> = ({
  type,
  title,
  accessionNumber,
  className = '',
}) => {
  return (
    <div
      className={`relative w-full h-full flex flex-col justify-between bg-[#F1F3F5] dark:bg-[#1B1E23] text-[#181A1F] dark:text-stone-100 p-5 sm:p-6 select-none ${className}`}
      role="img"
      aria-label={`Analytical scientific diagram for ${title}`}
    >
      <div className="flex items-center justify-between text-[11px] font-mono tracking-wider uppercase text-stone-500 dark:text-stone-400">
        <span>{accessionNumber}</span>
        <span>Analytical Reconstruction</span>
      </div>

      <div className="flex-1 flex items-center justify-center my-3">
        {type === 'sine-chord' && (
          <svg viewBox="0 0 320 220" className="w-full max-w-[300px] h-auto stroke-current" fill="none">
            <circle cx="150" cy="115" r="82" strokeWidth="1.2" className="text-stone-800 dark:text-stone-200" />
            <line x1="60" y1="115" x2="250" y2="115" strokeWidth="0.9" strokeDasharray="3 3" className="text-stone-400" />
            <line x1="150" y1="25" x2="150" y2="205" strokeWidth="0.9" strokeDasharray="3 3" className="text-stone-400" />
            <line x1="150" y1="115" x2="212" y2="61" strokeWidth="1.6" className="text-[#003B71] dark:text-[#7EB3E6]" />
            <line x1="212" y1="61" x2="212" y2="115" strokeWidth="2" className="text-[#003B71] dark:text-[#7EB3E6]" />
            <line x1="150" y1="115" x2="212" y2="115" strokeWidth="1.4" className="text-stone-700 dark:text-stone-300" />
            <path d="M 176 115 A 26 26 0 0 0 169.5 97.5" strokeWidth="1.2" className="text-[#C88A0E] dark:text-[#F2C94C]" />
            <text x="218" y="92" fontSize="10" fill="currentColor" className="font-serif italic">ardhajyā (R sin θ)</text>
            <text x="163" y="131" fontSize="10" fill="currentColor" className="font-serif italic">koṭijyā</text>
            <text x="171" y="83" fontSize="10" fill="currentColor" className="font-mono">R = 3438′</text>
            <text x="180" y="109" fontSize="10" fill="currentColor" className="font-serif">θ</text>
            <circle cx="212" cy="61" r="2.8" fill="currentColor" className="text-[#C88A0E] dark:text-[#F2C94C]" />
          </svg>
        )}

        {type === 'sulba-sqrt2' && (
          <svg viewBox="0 0 320 220" className="w-full max-w-[300px] h-auto stroke-current" fill="none">
            <rect x="65" y="45" width="110" height="110" strokeWidth="1.4" className="text-stone-800 dark:text-stone-200" />
            <line x1="65" y1="155" x2="175" y2="45" strokeWidth="2" className="text-[#003B71] dark:text-[#7EB3E6]" />
            <rect x="175" y="45" width="70" height="110" strokeWidth="1" strokeDasharray="4 3" className="text-stone-400" />
            <path d="M 175 155 A 155.5 155.5 0 0 0 220 155" strokeWidth="1.2" strokeDasharray="2 2" />
            <text x="108" y="172" fontSize="10" fill="currentColor" className="font-mono">a = 1 (pārśvamānī)</text>
            <text x="18" y="103" fontSize="10" fill="currentColor" className="font-mono">b = 1</text>
            <text x="115" y="96" fontSize="10" fill="currentColor" className="font-mono text-[#003B71] dark:text-[#7EB3E6]">d = √2 ≈ 577/408</text>
            <text x="65" y="196" fontSize="9.5" fill="currentColor" className="font-mono text-stone-500 dark:text-stone-400">
              1 + 1/3 + 1/(3·4) − 1/(3·4·34) = 1.4142156…
            </text>
          </svg>
        )}

        {type === 'kerala-orbit' && (
          <svg viewBox="0 0 320 220" className="w-full max-w-[300px] h-auto stroke-current" fill="none">
            <circle cx="155" cy="110" r="85" strokeWidth="1" strokeDasharray="3 3" className="text-stone-400" />
            <circle cx="205" cy="88" r="36" strokeWidth="1.4" className="text-[#003B71] dark:text-[#7EB3E6]" />
            <circle cx="205" cy="88" r="56" strokeWidth="1" strokeDasharray="4 2" className="text-stone-600 dark:text-stone-400" />
            <circle cx="155" cy="110" r="5" fill="currentColor" className="text-[#2E6B24] dark:text-[#7AC46B]" />
            <circle cx="205" cy="88" r="6" fill="currentColor" className="text-[#C88A0E] dark:text-[#F2C94C]" />
            <circle cx="235" cy="68" r="3.2" fill="currentColor" className="text-stone-700 dark:text-stone-300" />
            <line x1="155" y1="110" x2="205" y2="88" strokeWidth="1.2" className="text-stone-600 dark:text-stone-400" />
            <text x="122" y="128" fontSize="9.5" fill="currentColor" className="font-serif">Bhū (Earth)</text>
            <text x="214" y="92" fontSize="9.5" fill="currentColor" className="font-serif font-semibold">Sūrya (Sun)</text>
            <text x="242" y="68" fontSize="9" fill="currentColor" className="font-serif italic">Budha / Śukra</text>
            <text x="45" y="206" fontSize="9" fill="currentColor" className="font-mono text-stone-500">
              Nīlakaṇṭha Revised Geo-Heliocentric Model (1501 CE)
            </text>
          </svg>
        )}

        {type === 'surgical-yantra' && (
          <svg viewBox="0 0 320 220" className="w-full max-w-[300px] h-auto stroke-current" fill="none">
            <path d="M 55 80 C 110 80, 145 105, 195 105 L 255 95" strokeWidth="1.8" className="text-stone-800 dark:text-stone-200" />
            <path d="M 55 130 C 110 130, 145 105, 195 105 L 255 115" strokeWidth="1.8" className="text-stone-800 dark:text-stone-200" />
            <circle cx="176" cy="105" r="4" strokeWidth="1.6" className="text-[#003B71] dark:text-[#7EB3E6]" />
            <line x1="55" y1="160" x2="255" y2="160" strokeWidth="0.9" strokeDasharray="3 3" className="text-stone-400" />
            <line x1="55" y1="154" x2="55" y2="166" strokeWidth="1" />
            <line x1="255" y1="154" x2="255" y2="166" strokeWidth="1" />
            <text x="122" y="176" fontSize="9.5" fill="currentColor" className="font-mono">18 Aṅgula (~34 cm)</text>
            <text x="164" y="84" fontSize="9.5" fill="currentColor" className="font-serif italic text-[#003B71] dark:text-[#7EB3E6]">kīla (fulcrum pin)</text>
            <text x="64" y="56" fontSize="10" fill="currentColor" className="font-serif">Svastika-yantra (Cruciform Forceps Taxonomy)</text>
          </svg>
        )}

        {type === 'distillation-retort' && (
          <svg viewBox="0 0 320 220" className="w-full max-w-[300px] h-auto stroke-current" fill="none">
            <rect x="75" y="115" width="170" height="72" strokeWidth="1.2" className="text-stone-700 dark:text-stone-300" />
            <path d="M 135 52 C 135 32, 185 32, 185 52 L 176 115 L 144 115 Z" strokeWidth="1.8" className="text-stone-800 dark:text-stone-200" />
            <line x1="160" y1="115" x2="160" y2="156" strokeWidth="2" className="text-[#003B71] dark:text-[#7EB3E6]" />
            <path d="M 140 156 L 180 156 L 174 178 L 146 178 Z" strokeWidth="1.4" className="text-[#C88A0E] dark:text-[#F2C94C]" />
            <line x1="85" y1="115" x2="235" y2="115" strokeWidth="1.6" />
            <text x="195" y="64" fontSize="9.5" fill="currentColor" className="font-serif">Vṛntāka-mūṣā (Retort)</text>
            <text x="195" y="80" fontSize="9" fill="currentColor" className="font-mono text-stone-500">T ≈ 1050 °C (ZnO + C)</text>
            <text x="188" y="168" fontSize="9.5" fill="currentColor" className="font-serif italic text-[#003B71] dark:text-[#7EB3E6]">Adhaḥpātana condenser</text>
            <text x="85" y="145" fontSize="9" fill="currentColor" className="font-mono text-stone-500">Cool chamber</text>
          </svg>
        )}

        {type === 'vastu-mandala' && (
          <svg viewBox="0 0 320 220" className="w-full max-w-[300px] h-auto stroke-current" fill="none">
            <rect x="85" y="30" width="150" height="150" strokeWidth="1.6" className="text-stone-800 dark:text-stone-200" />
            {[1, 2, 3, 4, 5].map((n) => (
              <React.Fragment key={n}>
                <line x1={85 + n * 25} y1="30" x2={85 + n * 25} y2="180" strokeWidth="0.7" className="text-stone-400" />
                <line x1="85" y1={30 + n * 25} x2="235" y2={30 + n * 25} strokeWidth="0.7" className="text-stone-400" />
              </React.Fragment>
            ))}
            <rect x="135" y="80" width="50" height="50" strokeWidth="1.8" className="text-[#C88A0E] dark:text-[#F2C94C]" />
            <line x1="85" y1="30" x2="235" y2="180" strokeWidth="0.8" strokeDasharray="3 3" className="text-stone-500" />
            <line x1="235" y1="30" x2="85" y2="180" strokeWidth="0.8" strokeDasharray="3 3" className="text-stone-500" />
            <text x="139" y="109" fontSize="8.5" fill="currentColor" className="font-serif font-semibold">Brahmasthāna</text>
            <text x="155" y="21" fontSize="9" fill="currentColor" className="font-mono">N</text>
            <text x="242" y="109" fontSize="9" fill="currentColor" className="font-mono">E</text>
            <text x="103" y="198" fontSize="9" fill="currentColor" className="font-mono text-stone-500">Vāstu-Puruṣa-Maṇḍala (6×6 Grid)</text>
          </svg>
        )}

        {type === 'botanical-cycle' && (
          <svg viewBox="0 0 320 220" className="w-full max-w-[300px] h-auto stroke-current" fill="none">
            <circle cx="160" cy="105" r="64" strokeWidth="1.2" strokeDasharray="4 3" className="text-stone-400" />
            <circle cx="160" cy="41" r="22" strokeWidth="1.4" className="text-[#2E6B24] dark:text-[#7AC46B] bg-white" />
            <circle cx="222" cy="118" r="22" strokeWidth="1.4" className="text-stone-800 dark:text-stone-200" />
            <circle cx="98" cy="118" r="22" strokeWidth="1.4" className="text-stone-800 dark:text-stone-200" />
            <text x="143" y="44" fontSize="8.5" fill="currentColor" className="font-serif">Bīja-karma</text>
            <text x="205" y="121" fontSize="8.5" fill="currentColor" className="font-serif">Kuṇapajala</text>
            <text x="81" y="121" fontSize="8.5" fill="currentColor" className="font-serif">Bhūmi-varga</text>
            <text x="115" y="196" fontSize="9" fill="currentColor" className="font-mono text-stone-500">Surapāla Agro-Ecological Cycle</text>
          </svg>
        )}
      </div>

      <div className="text-xs font-serif italic text-stone-600 dark:text-stone-400 truncate">
        {title}
      </div>
    </div>
  );
};
