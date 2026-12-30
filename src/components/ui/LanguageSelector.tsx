'use client';

import { Check, ChevronDown } from 'lucide-react';
import Image from 'next/image';
import { useRouter } from 'next/navigation';
import { useLocale, useTranslations } from 'next-intl';
import { useEffect, useRef, useState } from 'react';
import { DEFAULT_LOCALE, isLocale, LOCALES, type Locale } from '@/i18n/locales';

/**
 * One entry per message catalog in `messages/`, each labelled in its own
 * language so a reader can find theirs whatever the UI is currently showing.
 */
const LANGUAGES: Record<Locale, { label: string; flagUrl: string }> = {
  en: { label: 'English', flagUrl: '/images/flags/us.svg' },
  am: { label: 'አማርኛ', flagUrl: '/images/flags/et.svg' },
  om: { label: 'Afaan Oromoo', flagUrl: '/images/flags/et.svg' },
};

function Flag({ src }: { src: string }) {
  return (
    <span className="flex items-center justify-center w-5 h-3.5 shrink-0 overflow-hidden rounded-xs">
      {/* A small local SVG: there is nothing for the image optimiser to do. */}
      <Image src={src} alt="" width={20} height={14} unoptimized className="w-full h-full object-cover" />
    </span>
  );
}

/**
 * Shared LanguageSelector component used consistently across both the
 * dashboard Header and the Auth PortalShell card.
 *
 * The UI language is the `oan_locale` cookie the server reads (`i18n/request.ts`),
 * so picking one writes the cookie through `/api/locale` and re-renders from the server.
 */
export function LanguageSelector() {
  const t = useTranslations('common');
  const router = useRouter();
  const current = useLocale();
  const locale: Locale = isLocale(current) ? current : DEFAULT_LOCALE;
  const activeLanguage = LANGUAGES[locale];

  const [isOpen, setIsOpen] = useState(false);
  const [hasFailed, setHasFailed] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (ref.current && !ref.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  async function handleSelectLanguage(code: Locale) {
    setIsOpen(false);
    setHasFailed(false);
    if (code === locale) return;
    try {
      const response = await fetch('/api/locale', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ locale: code }),
      });
      if (response.ok) router.refresh();
      else setHasFailed(true);
    } catch {
      // Offline: the page stays in the current language and the choice can be made again.
      setHasFailed(true);
    }
  }

  return (
    <div className="relative inline-block text-start" ref={ref}>
      <button
        type="button"
        aria-haspopup="menu"
        aria-expanded={isOpen}
        aria-label={`${t('language')}, ${activeLanguage.label}`}
        onClick={() => setIsOpen(!isOpen)}
        className={`flex items-center gap-2 border rounded-lg px-2.5 sm:px-3.5 py-2 text-sm font-medium transition-all duration-200 cursor-pointer shadow-xs focus:outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-green ${
          isOpen
            ? 'border-brand-green bg-brand-green/5 text-brand-green'
            : 'border-gray-200 bg-white text-gray-700 hover:bg-gray-50 hover:border-gray-300'
        }`}
      >
        <Flag src={activeLanguage.flagUrl} />
        <span className="hidden sm:inline text-sm font-medium">{activeLanguage.label}</span>
        <ChevronDown
          className={`w-4 h-4 text-gray-400 shrink-0 transition-transform duration-200 ${
            isOpen ? 'rotate-180 text-brand-green' : ''
          }`}
        />
      </button>

      {hasFailed && !isOpen && (
        <p
          role="alert"
          className="absolute end-0 top-full mt-2 w-56 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs font-medium text-red-700 z-50"
        >
          {t('languageChangeFailed')}
        </p>
      )}

      {isOpen && (
        <div
          role="menu"
          aria-label={t('language')}
          className="absolute end-0 top-full mt-2 w-48 bg-white border border-gray-100 rounded-xl shadow-lg overflow-hidden z-50 py-1"
        >
          {LOCALES.map((code) => (
            <button
              type="button"
              key={code}
              role="menuitemradio"
              aria-checked={locale === code}
              lang={code}
              onClick={() => void handleSelectLanguage(code)}
              className={`w-full text-start px-4 py-2.5 text-sm hover:bg-gray-50 flex items-center justify-between cursor-pointer transition-colors ${
                locale === code ? 'font-bold text-brand-green bg-brand-green/5' : 'text-icon-slate'
              }`}
            >
              <span className="flex items-center gap-2.5">
                <Flag src={LANGUAGES[code].flagUrl} />
                <span>{LANGUAGES[code].label}</span>
              </span>
              {locale === code && <Check className="w-4 h-4 text-brand-green" />}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
