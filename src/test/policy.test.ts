/**
 * Enforces CLAUDE.md rules that a type checker cannot: offline-only runtime,
 * no external CDNs, native document scrolling. Scans the shipped source.
 */
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join, relative } from 'node:path';
import { describe, expect, it } from 'vitest';

const ROOT = join(import.meta.dirname, '..', '..');

function walk(dir: string): string[] {
  return readdirSync(dir).flatMap((name) => {
    const path = join(dir, name);
    return statSync(path).isDirectory() ? walk(path) : [path];
  });
}

/** Runtime source: everything under src except tests and fixtures. */
const SHIPPED = walk(join(ROOT, 'src'))
  .filter((p) => /\.(ts|tsx|css)$/.test(p))
  .filter((p) => !/\.test\.tsx?$/.test(p) && !p.includes('__fixtures__') && !p.includes(`${join('src', 'test')}`));

const stripComments = (code: string): string => code.replace(/\/\*[\s\S]*?\*\//g, '').replace(/(^|[^:'"`])\/\/.*$/gm, '$1');

const read = (p: string): string => readFileSync(p, 'utf8');
const label = (p: string): string => relative(ROOT, p);

describe('offline-first, zero runtime CDNs', () => {
  it('ships no external URLs outside comments', () => {
    for (const file of [...SHIPPED, join(ROOT, 'index.html')]) {
      expect(stripComments(read(file)), label(file)).not.toMatch(/https?:\/\//);
    }
  });

  it('makes no network requests at runtime', () => {
    for (const file of SHIPPED) {
      expect(stripComments(read(file)), label(file)).not.toMatch(/\bfetch\(|XMLHttpRequest|sendBeacon|new WebSocket|EventSource\(/);
    }
  });

  it('gives the service worker no runtime caching of other hosts', () => {
    const config = read(join(ROOT, 'vite.config.ts'));
    expect(config).not.toMatch(/runtimeCaching/);
    expect(config).toMatch(/globPatterns/);
  });
});

describe('native document scrolling', () => {
  it('never creates scroll containers or locks body scroll', () => {
    for (const file of SHIPPED) {
      const code = stripComments(read(file));
      expect(code, label(file)).not.toMatch(/overflow-(y-)?(auto|scroll)\b|\bh-(screen|dvh|svh)\b/);
      expect(code, label(file)).not.toMatch(/(document\.body|documentElement)\.style\.overflow/);
    }
    const css = stripComments(read(join(ROOT, 'src', 'index.css')));
    for (const block of css.match(/\b(html|body)\s*\{[^}]*\}/g) ?? []) {
      expect(block).not.toMatch(/overflow(-y)?\s*:\s*(hidden|auto|scroll)/);
      expect(block).not.toMatch(/position\s*:\s*fixed|height\s*:\s*100(vh|dvh|%)/);
    }
  });
});

describe('Spoiler Firewall boundaries', () => {
  it('keeps the raw graph out of the UI layer', () => {
    const ui = SHIPPED.filter((p) => p.includes(join('src', 'components')) || p.endsWith('App.tsx'));
    expect(ui.length).toBeGreaterThan(0);
    for (const file of ui) {
      const code = read(file);
      expect(code, label(file)).not.toMatch(/\bGRAPH\b|\bNodeDef\b|\bbuildGraph\b|\bevaluate\(|from '\.\.\/data\/route'/);
    }
  });

  it('imports gated guides and the memorial list only lazily, behind their gates', () => {
    const GATED = /(?:chapters\/|\.\/)(?:ch[2-6]|ep[12])['"]|\/memorials['"]|'\.\/memorials'/;
    for (const file of SHIPPED) {
      const code = stripComments(read(file));
      // Static imports would put gated text in the start-up bundle.
      for (const line of code.match(/^\s*(?:import|export)\s(?!type\b)[^;]*from\s*['"][^'"]+['"]/gm) ?? []) {
        expect(line, label(file)).not.toMatch(GATED);
      }
      if (/\bimport\((['"])[^'"]*(?:ch[2-6]|ep[12]|memorials)\1\)/.test(code)) {
        expect([join('src', 'data', 'chapters', 'index.ts'), join('src', 'data', 'completion.ts')]).toContain(label(file));
      }
    }
  });

  it('calls createView in exactly one place', () => {
    const callers = SHIPPED.filter((p) => /createView\(/.test(read(p)) && !p.includes(join('src', 'engine')));
    expect(callers.map(label)).toEqual([join('src', 'state', 'useCompanion.ts')]);
  });
});

describe('British English in shipped copy', () => {
  // Official mission titles keep Rockstar's spelling, so route data is exempt.
  const COPY = SHIPPED.filter((p) => !p.includes(join('src', 'data', 'route.ts')));
  const AMERICAN = /\b(honor|color|favorite|behavior|center|organize|recognize|canceled|traveled|realize)\b/i;
  const BARE_UTILITIES = new Set(['flex', 'grid', 'block', 'inline', 'hidden', 'relative', 'absolute', 'fixed', 'sticky', 'uppercase', 'italic', 'underline', 'truncate', 'tap', 'border', 'rounded', 'shadow', 'shadow-lg']);
  /** A Tailwind class list, not prose: every token is a utility. */
  const isClassList = (s: string): boolean =>
    s
      .slice(1, -1)
      .trim()
      .split(/\s+/)
      .every((t) => BARE_UTILITIES.has(t) || (/[-:[]/.test(t) && !/^[A-Z]/.test(t)));

  it('uses British spellings outside official titles', () => {
    for (const file of COPY) {
      const strings = stripComments(read(file)).match(/(['"`])(?:(?!\1)[^\\\n]|\\.)*\1|>[^<>{}]+</g) ?? [];
      const prose = strings.filter((s) => /\s/.test(s));
      for (const s of prose) {
        // Tailwind classes such as `items-center` are not prose.
        if (isClassList(s)) continue;
        expect(s, label(file)).not.toMatch(AMERICAN);
      }
    }
  });
});
