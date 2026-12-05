import React, { useState } from 'react';
import { Globe, Loader2, RefreshCw, Sparkles, X } from 'lucide-react';
import {
  AnuvadaLanguage,
  createCustomAnuvadaLanguage,
  DEFAULT_ANUVADA_LANGUAGE,
  findPresetLanguage,
  formatLanguageDescriptor,
  INDIC_ANUVADA_LANGUAGES,
  QUICK_ANUVADA_LANGUAGES,
  WORLD_ANUVADA_LANGUAGES,
} from '../lib/translationService';

interface AnuvadaLanguageBarProps {
  selectedLanguage: AnuvadaLanguage;
  onSelectLanguage: (lang: AnuvadaLanguage) => void;
  compareWithEnglish: boolean;
  onToggleCompareWithEnglish: () => void;
  translating: boolean;
  progress?: { done: number; total: number } | null;
  error?: string | null;
  onRetry?: () => void;
  hasEmbeddedHindiSource?: boolean;
}

export const AnuvadaLanguageBar: React.FC<AnuvadaLanguageBarProps> = ({
  selectedLanguage,
  onSelectLanguage,
  compareWithEnglish,
  onToggleCompareWithEnglish,
  translating,
  progress,
  error,
  onRetry,
  hasEmbeddedHindiSource = false,
}) => {
  const [customOpen, setCustomOpen] = useState(selectedLanguage.group === 'custom');
  const [customDraft, setCustomDraft] = useState(
    selectedLanguage.group === 'custom' ? selectedLanguage.name : ''
  );

  const isPresetDropdownSelected =
    selectedLanguage.group !== 'custom' &&
    !QUICK_ANUVADA_LANGUAGES.some((q) => q.code === selectedLanguage.code);

  const handleDropdownChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const val = e.target.value;
    if (val === '__custom__') {
      setCustomOpen(true);
      return;
    }
    const found = findPresetLanguage(val);
    if (found) {
      setCustomOpen(false);
      onSelectLanguage(found);
    }
  };

  const handleCustomSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const customLang = createCustomAnuvadaLanguage(customDraft);
    if (customLang) {
      onSelectLanguage(customLang);
      if (customLang.group !== 'custom') {
        setCustomOpen(false);
      }
    }
  };

  return (
    <div
      className="py-3.5 px-4 sm:px-5 bg-[#F8F9FA] dark:bg-[#16191F] border-b border-[#E2E5E9] dark:border-[#2E333C] space-y-2.5"
      aria-label="Anuvāda translation language selector"
    >
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
        {/* Left: Label + Quick Language Buttons (English Default, Bengali, Hindi) + Full Language Dropdown */}
        <div className="flex flex-wrap items-center gap-2">
          <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-[#003B71] dark:text-[#7EB3E6] mr-1">
            <Globe className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Anuvāda (Language):</span>
          </span>

          {/* Quick-access buttons: English (Default), বাংলা (Bengali), हिन्दी (Hindi) */}
          <div className="inline-flex flex-wrap items-center gap-1.5" role="group" aria-label="Quick translation languages">
            {QUICK_ANUVADA_LANGUAGES.map((lang) => {
              const active = selectedLanguage.code === lang.code;
              const displayLabel =
                lang.code === 'en'
                  ? 'English (Default)'
                  : `${lang.nativeName} · ${lang.name}`;
              return (
                <button
                  key={lang.code}
                  type="button"
                  aria-pressed={active}
                  onClick={() => {
                    setCustomOpen(false);
                    onSelectLanguage(lang);
                  }}
                  className={`px-3 py-1.5 min-h-[36px] text-xs font-medium rounded border transition-colors whitespace-nowrap shrink-0 ${
                    active
                      ? 'border-[#003B71] bg-[#003B71] text-white'
                      : 'border-[#D1D5DB] dark:border-[#2E333C] bg-white dark:bg-[#121417] text-[#181A1F] dark:text-stone-200 hover:border-[#003B71] hover:text-[#003B71] dark:hover:border-[#7EB3E6] dark:hover:text-[#7EB3E6]'
                  }`}
                >
                  {displayLabel}
                </button>
              );
            })}
          </div>

          {/* All Indian & World Languages Dropdown */}
          <label htmlFor="anuvada-language-select" className="sr-only">
            Choose any other translation language
          </label>
          <select
            id="anuvada-language-select"
            value={
              customOpen
                ? '__custom__'
                : isPresetDropdownSelected
                  ? selectedLanguage.code
                  : ''
            }
            onChange={handleDropdownChange}
            className={`min-h-[36px] px-2.5 py-1 text-xs rounded border bg-white dark:bg-[#121417] text-[#181A1F] dark:text-stone-100 focus:outline-none focus:border-[#003B71] dark:focus:border-[#7EB3E6] ${
              isPresetDropdownSelected || selectedLanguage.group === 'custom'
                ? 'border-[#003B71] dark:border-[#7EB3E6] font-medium'
                : 'border-[#D1D5DB] dark:border-[#2E333C]'
            }`}
          >
            <option value="">All Languages ({INDIC_ANUVADA_LANGUAGES.length + WORLD_ANUVADA_LANGUAGES.length}+)…</option>
            <optgroup label="Indian Languages (भारतीय भाषाएँ)">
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
            <optgroup label="Other">
              <option value="__custom__">+ Type any other language…</option>
            </optgroup>
          </select>

          {!customOpen && (
            <button
              type="button"
              onClick={() => setCustomOpen(true)}
              className="px-2.5 py-1.5 min-h-[36px] text-xs font-medium text-[#003B71] dark:text-[#7EB3E6] hover:underline whitespace-nowrap shrink-0"
            >
              + Any Language
            </button>
          )}
        </div>

        {/* Right: Active Translation Status & Compare English Toggle */}
        <div className="flex flex-wrap items-center gap-3 text-xs">
          {selectedLanguage.code !== 'en' && (
            <label className="inline-flex items-center gap-1.5 cursor-pointer text-stone-700 dark:text-stone-300 select-none">
              <input
                type="checkbox"
                checked={compareWithEnglish}
                onChange={onToggleCompareWithEnglish}
                className="rounded border-stone-300 text-[#003B71] focus:ring-[#003B71]"
              />
              <span>Show English alongside</span>
            </label>
          )}

          {translating && (
            <span className="inline-flex items-center gap-1.5 text-[#003B71] dark:text-[#7EB3E6] font-medium">
              <Loader2 className="w-3.5 h-3.5 animate-spin" aria-hidden="true" />
              <span>
                Translating to {selectedLanguage.nativeName}
                {progress && progress.total > 0 ? ` (${progress.done}/${progress.total})` : '…'}
              </span>
            </span>
          )}

          {!translating && selectedLanguage.code !== 'en' && !error && (
            <span className="inline-flex items-center gap-1 text-[#2E6B24] dark:text-[#7AC46B] font-medium">
              <Sparkles className="w-3.5 h-3.5" aria-hidden="true" />
              <span>
                {formatLanguageDescriptor(selectedLanguage)}
                {selectedLanguage.code === 'bn' && hasEmbeddedHindiSource
                  ? ' · via Sanskrit & Hindi'
                  : ''}
              </span>
            </span>
          )}
        </div>
      </div>

      {/* Custom Language Input Row */}
      {customOpen && (
        <form onSubmit={handleCustomSubmit} className="flex flex-wrap items-center gap-2 pt-1">
          <label htmlFor="custom-anuvada-input" className="text-xs text-stone-600 dark:text-stone-400">
            Request any language:
          </label>
          <input
            id="custom-anuvada-input"
            type="text"
            value={customDraft}
            onChange={(e) => setCustomDraft(e.target.value)}
            maxLength={60}
            placeholder="e.g., Bhojpuri, Pali, Tibetan, Italian, Greek, Swahili…"
            className="flex-1 min-w-[200px] max-w-sm min-h-[36px] px-3 py-1 text-xs bg-white dark:bg-[#121417] border border-[#D1D5DB] dark:border-[#2E333C] rounded text-[#181A1F] dark:text-stone-100 focus:outline-none focus:border-[#003B71] dark:focus:border-[#7EB3E6]"
          />
          <button
            type="submit"
            disabled={customDraft.trim().length < 2}
            className="px-3 py-1.5 min-h-[36px] text-xs font-medium bg-[#003B71] text-white rounded hover:bg-[#002A52] disabled:opacity-40 transition-colors"
          >
            Translate
          </button>
          <button
            type="button"
            onClick={() => {
              setCustomOpen(false);
              if (selectedLanguage.group === 'custom') {
                onSelectLanguage(DEFAULT_ANUVADA_LANGUAGE);
              }
            }}
            aria-label="Close custom language input"
            className="p-1.5 text-stone-500 hover:text-stone-800 dark:hover:text-stone-200"
          >
            <X className="w-4 h-4" />
          </button>
        </form>
      )}

      {/* Non-blocking Error Banner with Retry */}
      {error && selectedLanguage.code !== 'en' && (
        <div
          role="alert"
          className="flex flex-wrap items-center justify-between gap-2 px-3 py-2 text-xs bg-amber-50 dark:bg-amber-950/30 border border-amber-300 dark:border-amber-800 text-amber-900 dark:text-amber-200 rounded"
        >
          <span>{error} English source text remains visible below.</span>
          {onRetry && (
            <button
              type="button"
              onClick={onRetry}
              className="inline-flex items-center gap-1 px-2.5 py-1 font-medium bg-white dark:bg-[#121417] border border-amber-400 dark:border-amber-700 rounded hover:bg-amber-100 dark:hover:bg-amber-900/40"
            >
              <RefreshCw className="w-3 h-3" aria-hidden="true" />
              <span>Retry</span>
            </button>
          )}
        </div>
      )}
    </div>
  );
};
