export const VIEWS = [
  { id: 'next', label: 'Next' },
  { id: 'route', label: 'Route' },
  { id: 'audit', label: 'Audit' },
  { id: 'more', label: 'More' },
] as const;

export type ViewId = (typeof VIEWS)[number]['id'];

/** Sticky, not fixed: the document itself still scrolls underneath. */
export function Header({ current }: { current: ViewId }) {
  return (
    <header className="sticky top-0 z-10 border-b border-line bg-bg/95 backdrop-blur-sm">
      <nav aria-label="Sections" className="mx-auto flex max-w-[440px] gap-1 px-2 py-1.5">
        {VIEWS.map((v) => (
          <a
            key={v.id}
            href={`#${v.id}`}
            aria-current={current === v.id ? 'page' : undefined}
            className={`tap flex flex-1 items-center justify-center rounded-lg text-[15px] font-semibold ${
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
