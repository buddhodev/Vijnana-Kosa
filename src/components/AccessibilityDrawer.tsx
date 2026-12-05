import React, { useEffect } from 'react';
import { X } from 'lucide-react';
import {
  AnuvadaLanguage,
  findPresetLanguage,
  INDIC_ANUVADA_LANGUAGES,
  QUICK_ANUVADA_LANGUAGES,
  WORLD_ANUVADA_LANGUAGES,
} from '../lib/translationService';

export type ThemePreference = 'paper' | 'high-contrast' | 'dark';
export type FontScalePreference = 'standard' | 'comfortable' | 'large';

interface AccessibilityDrawerProps {
  open: boolean;
  theme: ThemePreference;
  fontScale: FontScalePreference;
  defaultShowDevanagari: boolean;
  anuvadaLang: AnuvadaLanguage;
  onThemeChange: (t: ThemePreference) => void;
  onFontScaleChange: (s: FontScalePreference) => void;
  onDevanagariChange: (v: boolean) => void;
  onAnuvadaLangChange: (lang: AnuvadaLanguage) => void;
  onClose: () => void;
}

export const AccessibilityDrawer: React.FC<AccessibilityDrawerProps> = ({
  open,
  theme,
  fontScale,
  defaultShowDevanagari,
  anuvadaLang,
  onThemeChange,
  onFontScaleChange,
  onDevanagariChange,
  onAnuvadaLangChange,
  onClose,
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

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-stone-950/50 backdrop-blur-[1px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="a11y-modal-title"
      onClick={onClose}
    >
      <div
        className="w-full max-w-md bg-[#F8F9FA] dark:bg-[#121417] border border-[#E2E5E9] dark:border-[#2E333C] shadow-2xl p-6 space-y-6 max-h-[90vh] overflow-y-auto"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4 pb-4 border-b border-[#E2E5E9] dark:border-[#2E333C]">
          <div>
            <h2 id="a11y-modal-title" className="text-xl font-serif font-semibold text-stone-900 dark:text-stone-50">
              Reading &amp; Accessibility Preferences
            </h2>
            <p className="text-xs text-stone-500 dark:text-stone-400 mt-1">
              WCAG 2.2 AA/AAA display, contrast, Indic script, and Anuvāda language settings.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close accessibility preferences"
            className="p-2 min-w-[44px] min-h-[44px] -mt-1 -mr-2 inline-flex items-center justify-center text-stone-500 hover:text-stone-900 dark:hover:text-stone-100"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Visual Contrast Theme */}
        <fieldset className="space-y-2.5">
          <legend className="text-xs font-medium uppercase tracking-wider text-stone-500 dark:text-stone-400">
            Surface Contrast Theme
          </legend>
          <div className="grid grid-cols-3 gap-2">
            {(
              [
                { id: 'paper', label: 'Archival Paper' },
                { id: 'high-contrast', label: 'High Contrast' },
                { id: 'dark', label: 'Night Study' },
              ] as const
            ).map((opt) => (
              <button
                key={opt.id}
                type="button"
                aria-pressed={theme === opt.id}
                onClick={() => onThemeChange(opt.id)}
                className={`px-3 py-2.5 min-h-[44px] text-xs font-medium rounded border transition-colors ${
                  theme === opt.id
                    ? 'border-[#003B71] bg-[#003B71] text-white'
                    : 'border-[#D1D5DB] dark:border-[#2E333C] bg-white dark:bg-[#1B1E23] text-[#181A1F] dark:text-stone-200 hover:border-[#E0A82E]'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </fieldset>

        {/* Reading Font Scale */}
        <fieldset className="space-y-2.5">
          <legend className="text-xs font-medium uppercase tracking-wider text-stone-500 dark:text-stone-400">
            Typography Scale
          </legend>
          <div className="grid grid-cols-3 gap-2">
            {(
              [
                { id: 'standard', label: 'Standard (100%)' },
                { id: 'comfortable', label: 'Comfort (110%)' },
                { id: 'large', label: 'Large (122%)' },
              ] as const
            ).map((opt) => (
              <button
                key={opt.id}
                type="button"
                aria-pressed={fontScale === opt.id}
                onClick={() => onFontScaleChange(opt.id)}
                className={`px-3 py-2.5 min-h-[44px] text-xs font-medium rounded border transition-colors ${
                  fontScale === opt.id
                    ? 'border-[#003B71] bg-[#003B71] text-white'
                    : 'border-[#D1D5DB] dark:border-[#2E333C] bg-white dark:bg-[#1B1E23] text-[#181A1F] dark:text-stone-200 hover:border-[#E0A82E]'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </fieldset>

        {/* Anuvāda (Translation) Language Preference */}
        <fieldset className="space-y-2.5 pt-2 border-t border-stone-200 dark:border-stone-800">
          <legend className="text-xs font-medium uppercase tracking-wider text-stone-500 dark:text-stone-400">
            Anuvāda (Translation Language)
          </legend>
          <p className="text-xs text-stone-500 dark:text-stone-400">
            English is shown by default. Switch to Bengali, Hindi, or any language across all treatises.
          </p>
          <div className="grid grid-cols-3 gap-2">
            {QUICK_ANUVADA_LANGUAGES.map((lang) => (
              <button
                key={lang.code}
                type="button"
                aria-pressed={anuvadaLang.code === lang.code}
                onClick={() => onAnuvadaLangChange(lang)}
                className={`px-2.5 py-2 min-h-[40px] text-xs font-medium rounded border transition-colors ${
                  anuvadaLang.code === lang.code
                    ? 'border-[#003B71] bg-[#003B71] text-white'
                    : 'border-[#D1D5DB] dark:border-[#2E333C] bg-white dark:bg-[#1B1E23] text-[#181A1F] dark:text-stone-200 hover:border-[#003B71]'
                }`}
              >
                {lang.code === 'en' ? 'English' : lang.nativeName}
              </button>
            ))}
          </div>
          <label htmlFor="a11y-anuvada-select" className="sr-only">
            Select any translation language
          </label>
          <select
            id="a11y-anuvada-select"
            value={anuvadaLang.group === 'custom' ? '' : anuvadaLang.code}
            onChange={(e) => {
              const found = findPresetLanguage(e.target.value);
              if (found) onAnuvadaLangChange(found);
            }}
            className="w-full min-h-[40px] px-3 py-1.5 text-xs bg-white dark:bg-[#1B1E23] border border-[#D1D5DB] dark:border-[#2E333C] rounded text-[#181A1F] dark:text-stone-100"
          >
            <option value="en">English (Default)</option>
            <optgroup label="Indian Languages">
              {INDIC_ANUVADA_LANGUAGES.map((l) => (
                <option key={l.code} value={l.code}>
                  {l.nativeName} — {l.name}
                </option>
              ))}
            </optgroup>
            <optgroup label="World Languages">
              {WORLD_ANUVADA_LANGUAGES.map((l) => (
                <option key={l.code} value={l.code}>
                  {l.nativeName} — {l.name}
                </option>
              ))}
            </optgroup>
          </select>
        </fieldset>

        {/* Primary Script Visibility */}
        <div className="flex items-center justify-between gap-4 pt-2 border-t border-stone-200 dark:border-stone-800">
          <div>
            <div className="text-sm font-medium text-stone-900 dark:text-stone-100">
              Show Devanāgarī Script by Default
            </div>
            <div className="text-xs text-stone-500 dark:text-stone-400">
              Display original Sanskrit Devanāgarī alongside IAST transliteration.
            </div>
          </div>
          <button
            type="button"
            role="switch"
            aria-checked={defaultShowDevanagari}
            onClick={() => onDevanagariChange(!defaultShowDevanagari)}
            className={`relative inline-flex h-7 w-12 shrink-0 items-center rounded-full border transition-colors ${
              defaultShowDevanagari
                ? 'bg-[#003B71] border-[#003B71]'
                : 'bg-stone-200 dark:bg-stone-800 border-[#D1D5DB] dark:border-[#2E333C]'
            }`}
          >
            <span
              className={`inline-block h-5 w-5 transform rounded-full bg-white shadow transition-transform ${
                defaultShowDevanagari ? 'translate-x-6' : 'translate-x-1'
              }`}
            />
          </button>
        </div>
      </div>
    </div>
  );
};

