/**
 * Small, device-only interface preferences: the pinned goals and whether the
 * pinned strip is open. Not progress, so they live under their own key, are
 * not part of a backup and never touch `rdr2_companion_state`.
 *
 * A pin is a key of the form `node:<route id>` or `check:<checklist id>`. Keys
 * stay in memory and storage only; the strip renders names from the
 * spoiler-safe view, never the key.
 */

export const UI_KEY = 'rdr2_companion_ui';
export const MAX_PINS = 3;

export type PinKey = `node:${string}` | `check:${string}`;

export interface UiPrefs {
  readonly pins: readonly PinKey[];
  readonly pinsOpen: boolean;
}

/** No pins, and the strip closed: with nothing pinned the header shows no strip at all. */
export const DEFAULT_UI: UiPrefs = Object.freeze({ pins: Object.freeze([]), pinsOpen: false });

const isPinKey = (v: unknown): v is PinKey => typeof v === 'string' && /^(node|check):\S+$/.test(v);

/** Reads whatever is stored, keeping only what makes sense. Never throws. */
export function parseUiPrefs(raw: string | null): UiPrefs {
  if (raw === null) return DEFAULT_UI;
  try {
    const value: unknown = JSON.parse(raw);
    if (typeof value !== 'object' || value === null) return DEFAULT_UI;
    const pins = Reflect.get(value, 'pins');
    const open = Reflect.get(value, 'pinsOpen');
    const kept = Array.isArray(pins) ? [...new Set(pins.filter(isPinKey))].slice(0, MAX_PINS) : [];
    return { pins: kept, pinsOpen: typeof open === 'boolean' ? open : DEFAULT_UI.pinsOpen };
  } catch {
    return DEFAULT_UI;
  }
}

/** Pins or unpins `key`. A fourth pin is refused: the list comes back unchanged. */
export function togglePin(pins: readonly PinKey[], key: PinKey): readonly PinKey[] {
  if (pins.includes(key)) return pins.filter((p) => p !== key);
  if (pins.length >= MAX_PINS) return pins;
  return [...pins, key];
}
