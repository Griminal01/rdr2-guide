import { createContext, useCallback, useContext, useEffect, useRef } from 'react';
import type { GuideChapterId } from '../data/chapters';

/**
 * Jumping between views ("Show on map", "Go to entry") without putting any
 * ids in the DOM: the request lives in React state, and the target element
 * finds itself by comparing keys in memory.
 */
export type FocusRequest =
  | { readonly view: 'guide'; readonly chapter: GuideChapterId; readonly key: string }
  | { readonly view: 'complete'; readonly section: string; readonly key: string }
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

/**
 * A ref for an element that a jump may target. When the request matches, the
 * element scrolls into view (the document scrolls, nothing else) and takes
 * focus for keyboard and screen-reader users.
 */
export function useFocusTarget<T extends HTMLElement>(view: FocusRequest['view'], key: string) {
  const { focus, settle } = useFocus();
  const ref = useRef<T | null>(null);
  const active = isFocused(focus, view, key);
  useEffect(() => {
    if (!active || !ref.current) return;
    ref.current.scrollIntoView?.({ block: 'start' });
    ref.current.focus({ preventScroll: true });
    settle();
  }, [active, settle]);
  return useCallback((el: T | null) => {
    ref.current = el;
  }, []);
}
