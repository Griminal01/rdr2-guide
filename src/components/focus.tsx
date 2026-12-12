import { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import type { GuideChapterId } from '../data/chapters';

/**
 * Jumping between views ("Show on map", "Go to entry") without putting any
 * ids in the DOM: the request lives in React state, and the target element
 * finds itself by comparing keys in memory.
 */
export type FocusRequest =
  | { readonly view: 'guide'; readonly chapter: GuideChapterId; readonly key: string }
  | { readonly view: 'route'; readonly key: string }
  | { readonly view: 'complete'; readonly section: string; readonly key: string }
  | { readonly view: 'challenges'; readonly key: string }
  | { readonly view: 'hunt'; readonly key: string }
  | { readonly view: 'map'; readonly x: number; readonly y: number; readonly key?: string };

export interface FocusApi {
  readonly focus: FocusRequest | null;
  readonly jump: (request: FocusRequest) => void;
  /** Called by the target once it has scrolled into view. */
  readonly settle: () => void;
}

export const FocusContext = createContext<FocusApi>({ focus: null, jump: () => {}, settle: () => {} });

export const useFocus = (): FocusApi => useContext(FocusContext);

/** True when the current request points at `key` in `view`. */
export function isFocused(focus: FocusRequest | null, view: FocusRequest['view'], key: string): boolean {
  return focus !== null && focus.view === view && 'key' in focus && focus.key === key;
}

/** How long a jump target glows; reduced motion swaps the glow for an outline. */
const FLASH_MS = 2600;

/** Marks an element as just arrived at. A class, not an attribute: no ids reach the DOM. */
export function flash(el: HTMLElement): void {
  el.classList.remove('flash');
  // Restart the animation if the same element is jumped to twice in a row.
  void el.offsetWidth;
  el.classList.add('flash');
  window.setTimeout(() => el.classList.remove('flash'), FLASH_MS);
}

/**
 * The key of the last jump that landed in `view`, kept after the jump settles.
 * Lists that filter use it to keep the target on screen even when a filter
 * would hide it, until the filters change.
 */
export function useLastJump(view: FocusRequest['view'], resetWhen: unknown): string | null {
  const { focus } = useFocus();
  const [last, setLast] = useState<string | null>(null);
  const incoming = focus?.view === view && 'key' in focus ? (focus.key ?? null) : null;
  useEffect(() => {
    if (incoming) setLast(incoming);
  }, [incoming]);
  const seen = useRef(resetWhen);
  useEffect(() => {
    if (seen.current === resetWhen) return;
    seen.current = resetWhen;
    setLast(null);
  }, [resetWhen]);
  return incoming ?? last;
}

/**
 * A ref for an element that a jump may target. When the request matches, the
 * element scrolls into view (the document scrolls, nothing else), takes focus
 * for keyboard and screen-reader users and glows briefly so the eye finds it.
 */
export function useFocusTarget<T extends HTMLElement>(view: FocusRequest['view'], key: string, enabled = true) {
  const { focus, settle } = useFocus();
  const ref = useRef<T | null>(null);
  const active = enabled && isFocused(focus, view, key);
  useEffect(() => {
    if (!active || !ref.current) return;
    ref.current.scrollIntoView?.({ block: 'start' });
    ref.current.focus({ preventScroll: true });
    flash(ref.current);
    settle();
  }, [active, settle]);
  return useCallback((el: T | null) => {
    ref.current = el;
  }, []);
}
