import { useEffect, useId, useRef, type ReactNode, type RefObject } from 'react';

/**
 * A sheet that drops down from the header. It sits in the document's own flow
 * (CLAUDE.md §4: no modals, no scroll locks, no nested scroll areas): while it
 * is open the screen underneath is set aside, the page scrolls as usual, and
 * closing it puts the player back where they were. It takes focus when it
 * opens and Escape closes it, as a dialog would.
 *
 * Focus goes to `initialFocus` when given (the search box, so the player can
 * type at once), otherwise to the heading. It moves only when the sheet
 * opens, never again while it stays open.
 */
export function Sheet({
  title,
  onClose,
  initialFocus,
  children,
}: {
  title: string;
  onClose: () => void;
  initialFocus?: RefObject<HTMLElement | null>;
  children: ReactNode;
}) {
  const headingId = useId();
  const heading = useRef<HTMLHeadingElement>(null);
  const close = useRef(onClose);
  close.current = onClose;

  useEffect(() => {
    (initialFocus?.current ?? heading.current)?.focus({ preventScroll: true });
    // Only on opening: a re-render must not pull focus away from where the player is.
  }, []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') close.current();
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, []);

  return (
    <section aria-labelledby={headingId} className="sheet-in mx-auto max-w-[440px] px-4 pt-4">
      <div className="rounded-2xl border border-line bg-card p-4 shadow-[0_16px_40px_rgb(0_0_0/0.5)]">
        <div className="mb-3 flex items-center gap-2">
          <h2 ref={heading} id={headingId} tabIndex={-1} className="min-w-0 flex-1 text-[26px] leading-tight font-semibold">
            {title}
          </h2>
          <button
            type="button"
            onClick={() => onClose()}
            className="tap inline-flex items-center gap-1 rounded-lg border border-edge/70 px-3 text-[15px] font-semibold text-ink"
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
