import { useEffect, useRef, type KeyboardEvent as ReactKeyboardEvent } from 'react';
import { ExternalLink, Github, X } from 'lucide-react';
import type { NotionProjectData } from '../data/portfolioData';
import { outputTypeLabel } from '../data/outputTypes';
import { localizedCover, SECONDARY_PROJECT_LINKS } from '../data/projectMedia';
import { ProjectNotes } from './ProjectNotes';

/** "Leggi di più / Read more": a fuller, read-only view of one project, built
 * only from the fields already synced from Notion. A modal dialog keeps the
 * page, its scroll position and its #project deep links untouched.
 *  - Focus moves into the dialog on open, Tab stays inside it, and the caller
 *    restores focus to the trigger on close.
 *  - Escape, the close button and a click on the backdrop close it. Escape is
 *    handled here and does not reach the page-level Escape handler, so other
 *    open layers (e.g. the chatbot) are not closed with it.
 *  - Overlay and panel reuse the fullscreen viewer's existing classes and
 *    entrance animation; no new animation is introduced. */
export function ProjectDetailsModal({ project, lang, onClose }: { project: NotionProjectData; lang: 'it' | 'en'; onClose: () => void }) {
  const panelRef = useRef<HTMLDivElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const titleId = `project-details-title-${project.id}`;
  const t = (it: string, en: string) => (lang === 'it' ? it : en);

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

  const title = lang === 'it' ? project.titleIt : project.titleEn;
  const goal = lang === 'it' ? project.businessGoalIt : project.businessGoalEn;
  const dataset = lang === 'it' ? project.datasetIt : project.datasetEn;
  const notes = lang === 'it' ? project.notesIt : project.notesEn;
  const secondaryLinks = SECONDARY_PROJECT_LINKS[project.githubUrl] ?? [];

  return (
    <div
      className="fixed inset-0 z-50 bg-[#111111]/90 backdrop-blur-sm flex items-center justify-center p-3 sm:p-5 animate-in fade-in duration-200"
      onClick={onClose}
      onKeyDown={onKeyDown}
      role="dialog"
      aria-modal="true"
      aria-labelledby={titleId}
    >
      <div
        ref={panelRef}
        className="bg-[#FFFFFF] border border-[#E2E8F0] rounded-2xl max-w-3xl w-full overflow-hidden shadow-2xl flex flex-col max-h-[92vh] animate-in zoom-in-95 duration-150"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="px-5 py-3.5 sm:px-6 border-b border-[#E2E8F0] flex items-start justify-between gap-3 shrink-0">
          <div className="min-w-0">
            <h2 id={titleId} className="font-display text-lg sm:text-xl font-bold text-[#111111] leading-tight">
              {title}
            </h2>
            {project.date && <p className="mt-1 font-mono text-xs text-[#64748B]">{project.date}</p>}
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
          {project.image && (
            <img
              src={localizedCover(project.image, lang)}
              onError={(e) => {
                if (e.currentTarget.src !== project.image) e.currentTarget.src = project.image;
              }}
              alt={`${project.titleEn} preview`}
              className="w-full h-auto object-contain rounded-xl border border-[#CBD5E1] bg-[#FFFFFF]"
            />
          )}

          {goal && <p className="leading-relaxed text-[#475569]">{goal}</p>}

          <div className="flex flex-wrap items-center gap-2">
            {project.dashboardUrl && (
              <a
                href={project.dashboardUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-semibold text-white bg-[#2563EB] hover:bg-[#1D4ED8] rounded-lg transition-colors shadow-2xs"
              >
                <span>{outputTypeLabel(project.outputType, lang)}</span>
                <ExternalLink className="w-3 h-3" />
              </a>
            )}
            {secondaryLinks.map((link) => (
              <a
                key={link.url}
                href={link.url}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-semibold text-[#1D4ED8] bg-[#FFFFFF] border border-[#93C5FD] hover:bg-[#EFF6FF] rounded-lg transition-colors"
              >
                <span>{lang === 'it' ? link.labelIt : link.labelEn}</span>
                <ExternalLink className="w-3 h-3" />
              </a>
            ))}
            {project.githubUrl && (
              <a
                href={project.githubUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-semibold text-[#111111] bg-[#F8FAFC] border border-[#CBD5E1] hover:bg-[#EFF6FF] rounded-lg transition-colors"
              >
                <Github className="w-3.5 h-3.5" />
                <span>GitHub</span>
              </a>
            )}
          </div>

          {project.tools.length > 0 && (
            <section>
              <h3 className="text-[10px] font-semibold text-[#64748B] uppercase tracking-wider mb-1.5">{t('Tecnologie e strumenti', 'Technologies and tools')}</h3>
              <div className="flex flex-wrap gap-1 font-mono text-[10px] text-[#475569]">
                {project.tools.map((tool) => (
                  <span key={tool} className="bg-[#F8FAFC] border border-[#E2E8F0] px-1.5 py-0.5 rounded">{tool}</span>
                ))}
              </div>
            </section>
          )}

          {project.keyKPIs.length > 0 && (
            <section>
              <h3 className="text-[10px] font-semibold text-[#64748B] uppercase tracking-wider mb-1.5">KPI</h3>
              <ul className="list-disc pl-4 space-y-0.5 text-xs">
                {project.keyKPIs.map((kpi) => <li key={kpi}>{kpi}</li>)}
              </ul>
            </section>
          )}

          {dataset && (
            <section>
              <h3 className="text-[10px] font-semibold text-[#64748B] uppercase tracking-wider mb-1.5">Dataset</h3>
              <p className="text-xs leading-relaxed whitespace-pre-line">{dataset}</p>
            </section>
          )}

          {notes && (
            <section className="p-3 bg-[#EFF6FF] border border-[#BFDBFE] rounded-xl text-xs leading-relaxed">
              <h3 className="text-[10px] font-semibold text-[#64748B] uppercase tracking-wider mb-1.5">{t('Metodologia e note', 'Methodology and notes')}</h3>
              <ProjectNotes text={notes} />
            </section>
          )}
        </div>
      </div>
    </div>
  );
}
