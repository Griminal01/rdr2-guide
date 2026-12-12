import { useEffect, useId, useRef, type ReactNode } from 'react';

/**
 * A sheet that drops down from the header. It sits in the document's own flow
 * (CLAUDE.md §4: no modals, no scroll locks, no nested scroll areas): while it
 * is open the screen underneath is set aside, the page scrolls as usual, and
 * closing it puts the player back where they were. It takes focus when it
 * opens and Escape closes it, as a dialog would.
 */
export function Sheet({ title, onClose, children }: { title: string; onClose: () => void; children: ReactNode }) {
  const headingId = useId();
  const heading = useRef<HTMLHeadingElement>(null);

  useEffect(() => {
    heading.current?.focus({ preventScroll: true });
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [onClose]);

  return (
    <section aria-labelledby={headingId} className="sheet-in mx-auto max-w-[440px] px-4 pt-4">
      <div className="rounded-2xl border border-line bg-card p-4 shadow-[0_12px_32px_rgb(0_0_0/0.45)]">
        <div className="mb-3 flex items-center gap-2">
          <h2 ref={heading} id={headingId} tabIndex={-1} className="min-w-0 flex-1 font-display text-2xl leading-tight">
            {title}
          </h2>
          <button
            type="button"
            onClick={() => onClose()}
            className="tap inline-flex items-center gap-1 rounded-xl border border-line px-3 text-sm font-semibold text-ink"
          >
            <svg viewBox="0 0 24 24" className="size-4" aria-hidden="true">
              <path d="M6 6l12 12M18 6L6 18" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" />
            </svg>
            Close
          </button>
        </div>
        {children}
      </div>
    </section>
  );
}
