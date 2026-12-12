import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { createView, type SpoilerSafeView } from '../engine/graph';
import { GRAPH, migrationContext } from '../data';
import {
  catchUpTo,
  clearDecision,
  recordDecision,
  recordGuideChoice,
  setCheck,
  setCounter,
  setNodeDone,
  setPrefs,
  setUnlocked,
  type ChoiceSite,
} from '../engine/state';
import { GUIDE_CHAPTERS, isGuideOpen, lastOpenedGate, nextGate, type GuideChapterId } from '../data/chapters';
import {
  exportBackup,
  importBackup,
  loadState,
  previewImport,
  saveState,
  undoImport,
  type ImportPreview,
  type ImportResult,
  type KeyValueStore,
  type LoadResult,
} from '../engine/storage';
import type { CompanionState, NodeId, Prefs } from '../engine/types';
import { parseUiPrefs, togglePin as toggle, UI_KEY, type PinKey, type UiPrefs } from './uiPrefs';

/** localStorage, or an in-memory stand-in where the browser refuses it (private modes). */
function browserStore(): KeyValueStore {
  try {
    const probe = '__rdr2_probe__';
    window.localStorage.setItem(probe, probe);
    window.localStorage.removeItem(probe);
    return window.localStorage;
  } catch {
    const memory = new Map<string, string>();
    return {
      getItem: (k) => memory.get(k) ?? null,
      setItem: (k, v) => void memory.set(k, v),
      removeItem: (k) => void memory.delete(k),
    };
  }
}

export interface Companion {
  readonly state: CompanionState;
  /** The only thing components may render from: the spoiler-safe view. */
  readonly view: SpoilerSafeView;
  readonly boot: LoadResult;
  readonly saveError: string | null;
  setDone(id: NodeId, done: boolean): void;
  decide(decision: string, option: string | null): void;
  setCount(key: string, value: number): void;
  /** Ticks a reference item (checklist entry, satchel, talisman, guide extra). */
  check(id: string, done: boolean): void;
  /** Logs a reference-guide choice; `null` forgets it. */
  choose(site: ChoiceSite, option: string | null): void;
  /** Opens the next spoiler gate, or closes the most recently opened one. */
  setGate(id: GuideChapterId, open: boolean): void;
  updatePrefs(patch: Partial<Prefs>): void;
  /**
   * For a player already partway through: ticks every story mission (and,
   * with `sideSteps`, every other step) before story part `part`, and opens
   * the guide up to that part. `undoCatchUp` puts back what was there before.
   */
  catchUp(part: number, sideSteps: boolean): void;
  undoCatchUp(): boolean;
  /** Device-only interface preferences: pinned goals (never part of a backup). */
  readonly ui: UiPrefs;
  togglePin(key: PinKey): void;
  setPinsOpen(open: boolean): void;
  /** Works out what importing `text` would change, without changing anything. Throws for non-backups. */
  previewImport(text: string): ImportPreview;
  importText(text: string): ImportResult;
  undoLastImport(): boolean;
  exportFile(): { filename: string; text: string };
}

export function useCompanion(store?: KeyValueStore): Companion {
  const [kv] = useState(() => store ?? browserStore());
  const storeRef = useRef(kv);
  const [boot] = useState(() => loadState(storeRef.current, migrationContext(Date.now())));
  const [state, setState] = useState(boot.state);
  const [saveError, setSaveError] = useState<string | null>(null);
  const view = useMemo(() => createView(GRAPH, state), [state]);
  const [ui, setUi] = useState<UiPrefs>(() => {
    try {
      return parseUiPrefs(storeRef.current.getItem(UI_KEY));
    } catch {
      return parseUiPrefs(null);
    }
  });
  const uiBoot = useRef(ui);

  // Persist every change after the first render. The loaded state is never
  // written back unprompted, so a recovered or legacy save is left alone until
  // the player actually changes something.
  useEffect(() => {
    if (state === boot.state) return;
    const result = saveState(storeRef.current, state);
    setSaveError(result.ok ? null : result.error);
  }, [state, boot.state]);

  useEffect(() => {
    if (ui === uiBoot.current) return;
    try {
      storeRef.current.setItem(UI_KEY, JSON.stringify(ui));
    } catch {
      // Pins are a convenience: if there is no room, they last for this visit.
    }
  }, [ui]);

  // A new pin opens the strip, so the player sees where it went.
  const togglePin = useCallback(
    (key: PinKey) =>
      setUi((u) => {
        const pins = toggle(u.pins, key);
        return { pins, pinsOpen: pins.length > u.pins.length ? true : u.pinsOpen };
      }),
    [],
  );
  const setPinsOpen = useCallback((open: boolean) => setUi((u) => ({ ...u, pinsOpen: open })), []);

  const setDone = useCallback((id: NodeId, done: boolean) => {
    setState((s) => setNodeDone(createView(GRAPH, s), s, id, done, Date.now()));
  }, []);

  const decide = useCallback((decision: string, option: string | null) => {
    setState((s) => {
      const v = createView(GRAPH, s);
      return option === null ? clearDecision(v, s, decision, Date.now()) : recordDecision(v, s, decision, option, Date.now());
    });
  }, []);

  const setCount = useCallback((key: string, value: number) => {
    setState((s) => setCounter(s, key, value, Date.now()));
  }, []);

  const check = useCallback((id: string, done: boolean) => {
    setState((s) => setCheck(s, id, done, Date.now()));
  }, []);

  const choose = useCallback((site: ChoiceSite, option: string | null) => {
    setState((s) => recordGuideChoice(s, site, option, Date.now()));
  }, []);

  const setGate = useCallback((id: GuideChapterId, open: boolean) => {
    setState((s) => {
      // Gates open strictly in order and close from the most recent backwards.
      if (open && nextGate(s.unlocked) !== id) return s;
      if (!open && lastOpenedGate(s.unlocked) !== id) return s;
      if (open === isGuideOpen(s.unlocked, id)) return s;
      return setUnlocked(s, id, open, Date.now());
    });
  }, []);

  const updatePrefs = useCallback((patch: Partial<Prefs>) => {
    setState((s) => setPrefs(s, patch, Date.now()));
  }, []);

  const beforeCatchUp = useRef<CompanionState | null>(null);
  const catchUp = useCallback((part: number, sideSteps: boolean) => {
    setState((s) => {
      const now = Date.now();
      beforeCatchUp.current = s;
      let next = catchUpTo(GRAPH, s, part, sideSteps, now);
      for (const ch of GRAPH.chapters) {
        const gate = GUIDE_CHAPTERS.find((g) => g === ch.id);
        if (ch.order <= part && gate && !isGuideOpen(next.unlocked, gate)) next = setUnlocked(next, gate, true, now);
      }
      return next;
    });
  }, []);

  const undoCatchUp = useCallback(() => {
    const before = beforeCatchUp.current;
    if (!before) return false;
    beforeCatchUp.current = null;
    setState(before);
    return true;
  }, []);

  const preview = useCallback(
    (text: string) => previewImport(state, text, migrationContext(Date.now())),
    [state],
  );

  const importText = useCallback(
    (text: string) => {
      const result = importBackup(storeRef.current, state, text, migrationContext(Date.now()));
      setState(result.state);
      return result;
    },
    [state],
  );

  const undoLastImport = useCallback(() => {
    const restored = undoImport(storeRef.current, migrationContext(Date.now()));
    if (restored) setState(restored);
    return restored !== null;
  }, []);

  const exportFile = useCallback(() => exportBackup(state, Date.now()), [state]);

  return {
    state,
    view,
    boot,
    saveError,
    setDone,
    decide,
    setCount,
    check,
    choose,
    setGate,
    updatePrefs,
    catchUp,
    undoCatchUp,
    ui,
    togglePin,
    setPinsOpen,
    previewImport: preview,
    importText,
    undoLastImport,
    exportFile,
  };
}
