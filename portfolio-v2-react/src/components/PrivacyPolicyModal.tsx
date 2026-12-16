import { useEffect, useRef, type KeyboardEvent as ReactKeyboardEvent, type ReactNode } from 'react';
import { X } from 'lucide-react';
import { LEGAL_LAST_UPDATED, PRIVACY_POLICY } from '../data/privacyPolicy';

export const LEGAL_TITLE_ID = 'legal-document-title';

/** Turns the plain URLs of the legal texts into links (opened in a new tab). */
function withLinks(text: string): ReactNode[] {
  return text.split(/(https?:\/\/[^\s,;]+[^\s,;.)])/g).map((part, i) =>
    /^https?:\/\//.test(part) ? (
      <a key={i} href={part} target="_blank" rel="noopener noreferrer" className="text-[#2563EB] hover:text-[#1D4ED8] underline underline-offset-2 break-words">
        {part.replace(/^https?:\/\//, '')}
      </a>
    ) : (
      part
    )
  );
}

/** Privacy & cookie notice (IT/EN). Same dialog behaviour, classes and
 * entrance animation as ProjectDetailsModal ("Read more"): focus moves in on
 * open, Tab stays inside, Escape / close button / backdrop close it, and the
 * caller restores focus to the trigger. No new styles or animations. */
export function PrivacyPolicyModal({ lang, onClose }: { lang: 'it' | 'en'; onClose: () => void }) {
  const panelRef = useRef<HTMLDivElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const t = (it: string, en: string) => (lang === 'it' ? it : en);
  const legal = PRIVACY_POLICY;

  useEffect(() => {
    // preventScroll: on mobile, focusing inside the fixed overlay would otherwise scroll the page behind it.
    closeRef.current?.focus({ preventScroll: true });
  }, []);

  const onKeyDown = (e: ReactKeyboardEvent<HTMLDivElement>) => {
    if (e.key === 'Escape') {
      e.stopPropagation();
      onClose();
      return;
    }
    if (e.key !== 'Tab' || !panelRef.current) return;
    const focusable = [...panelRef.current.querySelectorAll<HTMLElement>('a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])')];
    if (focusable.length === 0) return;
    const first = focusable[0];
    const last = focusable[focusable.length - 1];
    if (e.shiftKey && document.activeElement === first) {
      e.preventDefault();
      last.focus();
    } else if (!e.shiftKey && document.activeElement === last) {
      e.preventDefault();
      first.focus();
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-[#111111]/90 backdrop-blur-sm flex items-center justify-center p-3 sm:p-5 animate-in fade-in duration-200"
      onClick={onClose}
      onKeyDown={onKeyDown}
      role="dialog"
      aria-modal="true"
      aria-labelledby={LEGAL_TITLE_ID}
    >
      <div
        ref={panelRef}
        className="bg-[#FFFFFF] border border-[#E2E8F0] rounded-2xl max-w-3xl w-full overflow-hidden shadow-2xl flex flex-col max-h-[92vh] animate-in zoom-in-95 duration-150"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="px-5 py-3.5 sm:px-6 border-b border-[#E2E8F0] flex items-start justify-between gap-3 shrink-0">
          <div className="min-w-0">
            <h2 id={LEGAL_TITLE_ID} className="font-display text-lg sm:text-xl font-bold text-[#111111] leading-tight">
              {lang === 'it' ? legal.titleIt : legal.titleEn}
            </h2>
            <p className="mt-1 font-mono text-xs text-[#64748B]">
              {t('Ultimo aggiornamento', 'Last updated')}: {LEGAL_LAST_UPDATED}
            </p>
          </div>
          <button
            ref={closeRef}
            type="button"
            onClick={onClose}
            aria-label={t('Chiudi', 'Close')}
            className="p-1.5 rounded-lg text-[#475569] hover:text-[#111111] hover:bg-[#EFF6FF] border border-[#E2E8F0] cursor-pointer shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="overflow-y-auto px-5 py-4 sm:px-6 space-y-4 text-sm text-[#334155]">
          {legal.sections.map((section) => (
            <section key={section.id}>
              <h3 className="text-[10px] font-semibold text-[#64748B] uppercase tracking-wider mb-1.5">
                {lang === 'it' ? section.titleIt : section.titleEn}
              </h3>
              <div className="space-y-2 text-xs leading-relaxed">
                {(lang === 'it' ? section.it : section.en).map((paragraph) => <p key={paragraph}>{withLinks(paragraph)}</p>)}
              </div>
            </section>
          ))}

        </div>
      </div>
    </div>
  );
}
