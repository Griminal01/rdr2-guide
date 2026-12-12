import { describe, expect, it } from 'vitest';
import { DEFAULT_UI, MAX_PINS, parseUiPrefs, togglePin, type PinKey } from './uiPrefs';

describe('pinned goals', () => {
  it('pins up to three and refuses a fourth', () => {
    let pins: readonly PinKey[] = [];
    for (const key of ['node:a', 'check:b', 'node:c', 'node:d'] as const) pins = togglePin(pins, key);
    expect(pins).toEqual(['node:a', 'check:b', 'node:c']);
    expect(pins).toHaveLength(MAX_PINS);
  });

  it('unpins a pinned key and frees the slot', () => {
    const pins = togglePin(['node:a', 'check:b', 'node:c'], 'check:b');
    expect(pins).toEqual(['node:a', 'node:c']);
    expect(togglePin(pins, 'node:d')).toEqual(['node:a', 'node:c', 'node:d']);
  });
});

describe('parseUiPrefs', () => {
  it('falls back to defaults for missing or unreadable values', () => {
    expect(parseUiPrefs(null)).toEqual(DEFAULT_UI);
    expect(parseUiPrefs('{nope')).toEqual(DEFAULT_UI);
    expect(parseUiPrefs('42')).toEqual(DEFAULT_UI);
  });

  it('keeps well-formed pins only, without duplicates, at most three', () => {
    const raw = JSON.stringify({ pins: ['node:a', 'node:a', 7, 'bogus', 'check:b', 'node:c', 'node:d'], pinsOpen: false });
    expect(parseUiPrefs(raw)).toEqual({ pins: ['node:a', 'check:b', 'node:c'], pinsOpen: false });
  });
});
