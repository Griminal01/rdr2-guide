export const VIEWS = [
  { id: 'next', label: 'Next' },
  { id: 'route', label: 'Route' },
  { id: 'guide', label: 'Guide' },
  { id: 'map', label: 'Map' },
  { id: 'audit', label: 'Audit' },
  { id: 'hunt', label: 'Hunting' },
  { id: 'complete', label: '100%' },
  { id: 'more', label: 'More' },
] as const;

export type ViewId = (typeof VIEWS)[number]['id'];

/**
 * Sticky, not fixed: the document itself still scrolls underneath. Two rows of
 * four so every tab stays a comfortable target at 390 px.
 */
export function Header({ current }: { current: ViewId }) {
  return (
    <header className="sticky top-0 z-20 border-b border-line bg-bg/95 pt-[env(safe-area-inset-top)] backdrop-blur-sm">
      <nav aria-label="Sections" className="mx-auto grid max-w-[440px] grid-cols-4 gap-2 px-2 py-1.5">
        {VIEWS.map((v) => (
          <a
            key={v.id}
            href={`#${v.id}`}
            aria-current={current === v.id ? 'page' : undefined}
            className={`tap flex items-center justify-center rounded-lg text-[15px] font-semibold ${
              current === v.id ? 'bg-card text-ink' : 'text-mute'
            }`}
          >
            {v.label}
          </a>
        ))}
      </nav>
    </header>
  );
}
