import {
  useEffect,
  useId,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type KeyboardEvent as ReactKeyboardEvent,
  type PointerEvent as ReactPointerEvent,
  type ReactNode,
  type RefObject,
} from 'react';
import { isGuideOpen, openGuides } from '../data/chapters';
import { SECTIONS } from '../data/completion';
import { peltsByAnimal } from '../data/huntingProgress';
import { BORDERS, DISTRICTS, LAND, RAILWAYS, STATES, WATER, type Ring, type Terrain, type WaterKind } from '../data/mapGeometry';
import {
  PIN_LAYERS,
  bundleByRegion,
  checklistPins,
  guidePins,
  mapLabels,
  peltPins,
  servicePins,
  visiblePins,
  type MapPin,
  type PinLayer,
  type RegionBundle,
} from '../data/mapPins';
import { REGION_NAME, WORLD, type Place } from '../data/places';
import { currentCamp, ridePlan, type RidePlan } from '../data/ridePlan';
import type { Companion } from '../state/useCompanion';
import { useGuides, useMemorialSites } from '../state/useLazy';
import { useFocus, type FocusRequest } from './focus';
import type { Camera, MapUi } from './mapUi';
import { kindLabel, NodeTitle, useReveal } from './reveal';
import { TickButton, type StepActions } from './StepRow';
import { btn, Card, CheckButton, Disclosure, plural } from './ui';

/**
 * The offline map: a survey chart drawn from the game's own zone and track
 * data (src/data/mapGeometry.ts), with pins as real buttons laid over it.
 * Nothing is fetched; nothing is traced from map artwork.
 *
 * Scrolling stays native: the frame claims only horizontal drags and pinches
 * (`touch-action: pan-y`), so a vertical swipe over the map still scrolls the
 * page. Buttons, the keyboard, a double tap and a trackpad pinch do
 * everything a drag can.
 */

const W = WORLD.maxX - WORLD.minX;
const MAX_ZOOM = 16;
/** 44 px targets plus 8 px between them. */
const MIN_GAP = 52;
const HALF = 22;
const FALLBACK = { w: 358, h: 448 };
/** Control buttons below the map: exactly 44 px wide. */
const ctl = btn.replace('px-4', 'px-0');
/** Buttons floating on the map: solid, so they read over any terrain. */
const floating =
  'tap inline-flex size-11 items-center justify-center rounded-lg border border-edge/80 bg-bg/90 text-ink shadow-md active:bg-card-hi disabled:opacity-50';

const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v));

interface Bounds {
  readonly minX: number;
  readonly maxX: number;
  readonly minY: number;
  readonly maxY: number;
}

function boundsOf(points: readonly { x: number; y: number }[]): Bounds | null {
  if (points.length === 0) return null;
  return {
    minX: Math.min(...points.map((p) => p.x)),
    maxX: Math.max(...points.map((p) => p.x)),
    minY: Math.min(...points.map((p) => p.y)),
    maxY: Math.max(...points.map((p) => p.y)),
  };
}

const LAND_BOUNDS = boundsOf(
  LAND.rings.flatMap((r) => Array.from({ length: r.length / 2 }, (_, i) => ({ x: r[2 * i] as number, y: r[2 * i + 1] as number }))),
) as Bounds;

/** World-to-frame projection for a frame `w` × `h` px. */
function projection(c: Camera, w: number, h: number) {
  const span = W / c.zoom;
  const scale = w / span;
  const spanY = h / scale;
  const left = c.cx - span / 2;
  const top = c.cy + spanY / 2;
  return {
    span,
    spanY,
    scale,
    left,
    top,
    toScreen: (x: number, y: number) => ({ sx: (x - left) * scale, sy: (top - y) * scale }),
    toWorld: (sx: number, sy: number) => ({ x: left + sx / scale, y: top - sy / scale }),
  };
}

/** The camera that fits `b` in the frame with `pad` px to spare on every side. */
function fit(b: Bounds, w: number, h: number, pad: number): Camera {
  const bw = Math.max(b.maxX - b.minX, 300);
  const bh = Math.max(b.maxY - b.minY, 300);
  const zoom = Math.min(((w - 2 * pad) * W) / (w * bw), ((h - 2 * pad) * W) / (w * bh));
  return { cx: (b.minX + b.maxX) / 2, cy: (b.minY + b.maxY) / 2, zoom };
}

const minZoom = (w: number, h: number) => fit(LAND_BOUNDS, w, h, 4).zoom;

function clampCamera(c: Camera, w: number, h: number): Camera {
  return {
    zoom: clamp(c.zoom, minZoom(w, h), MAX_ZOOM),
    cx: clamp(c.cx, LAND_BOUNDS.minX, LAND_BOUNDS.maxX),
    cy: clamp(c.cy, LAND_BOUNDS.minY, LAND_BOUNDS.maxY),
  };
}

/** Zooms by `f` keeping the world point under (sx, sy) where it is. */
function zoomAt(c: Camera, w: number, h: number, sx: number, sy: number, f: number): Camera {
  const p = projection(c, w, h);
  const at = p.toWorld(sx, sy);
  const zoom = clamp(c.zoom * f, minZoom(w, h), MAX_ZOOM);
  const span = W / zoom;
  const s = w / span;
  return { zoom, cx: at.x + span / 2 - sx / s, cy: at.y - h / s / 2 + sy / s };
}

// --- Geometry, as SVG path data (y flipped: SVG grows downwards) ---------------

function ringD(r: Ring): string {
  const parts: string[] = [];
  for (let i = 0; i < r.length; i += 2) parts.push(`${r[i]} ${-(r[i + 1] as number)}`);
  return `M${parts.join('L')}Z`;
}
const lineD = (r: Ring): string => ringD(r).slice(0, -1);
const areaD = (rings: readonly Ring[]): string => rings.map(ringD).join('');

const LAND_D = areaD(LAND.rings);
const DISTRICT_D = DISTRICTS.map((d) => ({ id: d.id, terrain: d.terrain, d: areaD(d.rings) }));
const WATER_D = WATER.map((w) => ({ id: w.id, kind: w.kind, d: areaD(w.rings) }));
const BORDER_D = BORDERS.map((b) => ({ id: b.id, d: lineD(b.points) }));
const RAIL_D = RAILWAYS.map((r) => ({ id: r.id, d: lineD(r.points) }));

const TERRAIN_FILL: Readonly<Record<Terrain, string>> = {
  mountains: 'fill-mountains',
  forest: 'fill-forest',
  plains: 'fill-plains',
  swamp: 'fill-swamp',
  desert: 'fill-desert',
};
const WATER_OPACITY: Readonly<Record<WaterKind, number>> = { lake: 1, river: 1, sea: 1, swamp: 0.5 };

/**
 * Fine textures, one per terrain, drawn in screen pixels whatever the zoom:
 * stipple for forest, ridges for mountains, reeds for swamp, sand for desert
 * and grass for plains. Faint on purpose; the pins carry the colour.
 */
function TerrainPatterns({ id, k }: { id: (t: Terrain) => string; k: number }) {
  const t = `scale(${k})`;
  return (
    <defs>
      <pattern id={id('forest')} patternUnits="userSpaceOnUse" width="12" height="12" patternTransform={t}>
        <circle cx="3" cy="4" r="1.6" className="fill-emerald-ink" opacity="0.2" />
        <circle cx="9" cy="10" r="1.6" className="fill-emerald-ink" opacity="0.2" />
      </pattern>
      <pattern id={id('mountains')} patternUnits="userSpaceOnUse" width="18" height="16" patternTransform={t}>
        <path d="M2 11 6 6l4 5M11 15l3.5-4 3.5 4" fill="none" className="stroke-ink" strokeWidth="1" opacity="0.28" />
      </pattern>
      <pattern id={id('swamp')} patternUnits="userSpaceOnUse" width="14" height="10" patternTransform={t}>
        <path d="M1 4h5M8 9h5M3 4V2M10 9V7" fill="none" className="stroke-water-edge" strokeWidth="1" opacity="0.55" />
      </pattern>
      <pattern id={id('desert')} patternUnits="userSpaceOnUse" width="9" height="9" patternTransform={t}>
        <circle cx="2" cy="2" r="0.8" className="fill-paper" opacity="0.18" />
        <circle cx="6.5" cy="6.5" r="0.8" className="fill-paper" opacity="0.18" />
      </pattern>
      <pattern id={id('plains')} patternUnits="userSpaceOnUse" width="16" height="16" patternTransform={t}>
        <path d="M4 10l1-2 1 2M12 4l1-2 1 2" fill="none" className="stroke-paper" strokeWidth="0.9" opacity="0.16" />
      </pattern>
    </defs>
  );
}

// --- Pins ---------------------------------------------------------------------

const LAYER_RANK: Readonly<Record<PinLayer, number>> = Object.fromEntries(PIN_LAYERS.map((l, i) => [l.id, i])) as Record<
  PinLayer,
  number
>;
const LAYER_LABEL: Readonly<Record<PinLayer, string>> = Object.fromEntries(PIN_LAYERS.map((l) => [l.id, l.label])) as Record<
  PinLayer,
  string
>;

const LAYER_STYLE: Readonly<Record<PinLayer, string>> = {
  story: 'bg-blood text-ink',
  side: 'bg-pin-side text-bg',
  detour: 'bg-brass text-bg',
  legendary: 'bg-pin-legendary text-bg',
  hideout: 'bg-pin-hideout text-bg',
  collectible: 'bg-sky text-bg',
  memorial: 'bg-pin-memorial text-bg',
  pelt: 'bg-sage text-bg',
  service: 'bg-pin-service text-bg',
};

const legendDot = 'flex size-5 items-center justify-center rounded-full';

/** A shape per layer, so pins are told apart by more than colour. */
function Glyph({ layer }: { layer: PinLayer }) {
  const text = (ch: string) => (
    <text x="6" y="10" textAnchor="middle" fontSize="11" fontWeight="800" fill="currentColor">
      {ch}
    </text>
  );
  let shape: ReactNode;
  switch (layer) {
    case 'story':
      shape = <path d="M6 .8l1.6 3.4 3.7.4-2.8 2.5.8 3.7L6 9 2.7 10.8l.8-3.7L.7 4.6l3.7-.4z" fill="currentColor" />;
      break;
    case 'side':
      shape = text('?');
      break;
    case 'detour':
      shape = text('!');
      break;
    case 'legendary':
      shape = (
        <g fill="currentColor">
          <circle cx="2.6" cy="4.6" r="1.3" />
          <circle cx="6" cy="2.8" r="1.3" />
          <circle cx="9.4" cy="4.6" r="1.3" />
          <ellipse cx="6" cy="8.2" rx="2.8" ry="2.3" />
        </g>
      );
      break;
    case 'hideout':
      shape = <path d="M2.5 2.5l7 7M9.5 2.5l-7 7" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" />;
      break;
    case 'collectible':
      shape = <path d="M6 1l4.2 5L6 11 1.8 6z" fill="currentColor" />;
      break;
    case 'memorial':
      shape = <path d="M5 1h2v3h3v2H7v5H5V6H2V4h3z" fill="currentColor" />;
      break;
    case 'pelt':
      shape = <path d="M3 1.5c1.3 1 4.7 1 6 0l1 2.3-1.2 1.5 1 2.6-1.6 1.4-.7 1.7H3.5l-.7-1.7-1.6-1.4 1-2.6L1 3.8z" fill="currentColor" />;
      break;
    case 'service':
      shape = text('$');
      break;
  }
  return (
    <svg viewBox="0 0 12 12" className="size-3.5" aria-hidden="true">
      {shape}
    </svg>
  );
}

interface Cluster {
  readonly sx: number;
  readonly sy: number;
  readonly pins: MapPin[];
}

/**
 * Greedy clustering in screen space: a pin joins the first cluster within
 * MIN_GAP px, so button centres are always at least 52 px apart and no two
 * targets crowd each other. Story pins seed first.
 */
function clusterPins(pins: readonly MapPin[], cam: Camera, w: number, h: number): Cluster[] {
  const { toScreen } = projection(cam, w, h);
  const ordered = [...pins].sort((a, b) => LAYER_RANK[a.layer] - LAYER_RANK[b.layer] || a.key.localeCompare(b.key));
  const out: Cluster[] = [];
  for (const pin of ordered) {
    const p = toScreen(pin.x, pin.y);
    if (p.sx < 0 || p.sy < 0 || p.sx > w || p.sy > h) continue;
    const sx = clamp(p.sx, HALF, w - HALF);
    const sy = clamp(p.sy, HALF, h - HALF);
    const near = out.find((c) => Math.hypot(c.sx - sx, c.sy - sy) < MIN_GAP);
    if (near) near.pins.push(pin);
    else out.push({ sx, sy, pins: [pin] });
  }
  return out;
}

// --- Labels -------------------------------------------------------------------

type Side = 'above' | 'below' | 'right' | 'left';

interface PlacedLabel {
  readonly place: Place;
  readonly fontPx: number;
  readonly side: Side;
  /** Px between the point and the name. */
  readonly lift: number;
}

interface StateLabel {
  readonly name: string;
  readonly x: number;
  readonly y: number;
}

const KIND_ZOOM: Readonly<Record<Place['kind'], number>> = { town: 0, area: 1.9, site: 3.4 };
const STATE_FONT = 14;
const STATE_MAX_ZOOM = 2.6;

type Box = [number, number, number, number];
const overlaps = (a: Box, b: Box) => a[0] < b[2] && b[0] < a[2] && a[1] < b[3] && b[1] < a[3];

/**
 * Labels that fit at this zoom: your camp first, then towns, state names,
 * districts and sites. A name tries above its point, then below, right and
 * left, and is skipped if it would sit on a pin, a map control, another name
 * or the frame's edge.
 */
function placeLabels(
  places: readonly Place[],
  states: readonly StateLabel[],
  camp: Place | null,
  reserved: readonly Box[],
  cam: Camera,
  w: number,
  h: number,
): { places: PlacedLabel[]; states: StateLabel[] } {
  const { toScreen } = projection(cam, w, h);
  const boxes: Box[] = [...reserved];
  const free = (box: Box) => box[0] >= 2 && box[1] >= 2 && box[2] <= w - 2 && box[3] <= h - 2 && !boxes.some((b) => overlaps(b, box));
  const fits = (box: Box) => {
    if (!free(box)) return false;
    boxes.push(box);
    return true;
  };
  const shown = places.filter((p) => cam.zoom >= KIND_ZOOM[p.kind] && (p.kind !== 'area' || cam.zoom < 9));
  const outPlaces: PlacedLabel[] = [];
  const outStates: StateLabel[] = [];
  const add = (place: Place, fontPx: number) => {
    const { sx, sy } = toScreen(place.x, place.y);
    if (sx < 0 || sy < 0 || sx > w || sy > h) return;
    const width = place.name.length * fontPx * (place === camp ? 0.56 : 0.5);
    if (place.kind === 'area') {
      if (fits([sx - width / 2, sy - fontPx, sx + width / 2, sy + 3])) outPlaces.push({ place, fontPx, side: 'above', lift: 0 });
      return;
    }
    // Close in first; camps and towns may step out past a pin sitting on them.
    const base = place === camp ? 11 : 5;
    const lifts = place.kind === 'site' && place !== camp ? [base] : [base, base + 16];
    for (const lift of lifts) {
      const spots: [Side, Box][] = [
        ['above', [sx - width / 2, sy - lift - fontPx, sx + width / 2, sy - lift + 3]],
        ['below', [sx - width / 2, sy + lift - 2, sx + width / 2, sy + lift + fontPx + 1]],
        ['right', [sx + lift, sy - fontPx * 0.7, sx + lift + width, sy + fontPx * 0.45]],
        ['left', [sx - lift - width, sy - fontPx * 0.7, sx - lift, sy + fontPx * 0.45]],
      ];
      for (const [side, box] of spots) {
        if (fits(box)) {
          outPlaces.push({ place, fontPx, side, lift });
          return;
        }
      }
    }
  };
  if (camp) add(camp, 13);
  for (const p of shown) if (p.kind === 'town' && p !== camp) add(p, 12.5);
  if (cam.zoom < STATE_MAX_ZOOM) {
    for (const s of states) {
      const { sx, sy } = toScreen(s.x, s.y);
      const half = (s.name.length * (STATE_FONT * 0.62 + 2)) / 2;
      if (fits([sx - half, sy - STATE_FONT, sx + half, sy + 3])) outStates.push(s);
    }
  }
  for (const p of shown) if (p.kind === 'area') add(p, 11.5);
  for (const p of shown) if (p.kind === 'site' && p !== camp) add(p, 11.5);
  return { places: outPlaces, states: outStates };
}

const STATE_LABELS: readonly StateLabel[] = STATES.map((s) => ({ name: s.name, x: s.label[0], y: s.label[1] }));

function nearestName(places: readonly Place[], x: number, y: number): string | null {
  let best: Place | null = null;
  let bestD = Infinity;
  for (const p of places) {
    if (p.kind === 'area') continue;
    const d = (p.x - x) ** 2 + (p.y - y) ** 2;
    if (d < bestD) {
      bestD = d;
      best = p;
    }
  }
  return best?.name ?? null;
}

/** A round distance whose bar is 60 to 130 px long at this scale. */
function scaleBar(scale: number): { metres: number; px: number } {
  const steps = [50, 100, 200, 250, 500, 1000, 2000, 2500, 5000];
  const metres = steps.find((m) => m * scale >= 60) ?? 5000;
  return { metres, px: metres * scale };
}

const distance = (m: number) => (m >= 1000 ? `${m / 1000} km` : `${m} m`);

function useFrameSize(ref: RefObject<HTMLDivElement | null>): { w: number; h: number } {
  const [size, setSize] = useState(FALLBACK);
  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    const measure = () => {
      const r = el.getBoundingClientRect();
      if (r.width > 0 && r.height > 0) setSize({ w: r.width, h: r.height });
    };
    measure();
    if (typeof ResizeObserver === 'undefined') return;
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, [ref]);
  return size;
}

/** Where "Open" takes the player for each kind of pin. */
function destination(pin: MapPin): { request: FocusRequest; label: string } {
  const t = pin.target;
  switch (t.kind) {
    case 'node':
      return { request: { view: 'guide', chapter: t.chapter, key: `node:${t.id}` }, label: 'Open in the guide' };
    case 'check':
      return t.chapter
        ? { request: { view: 'guide', chapter: t.chapter, key: t.id }, label: 'Open in the guide' }
        : t.section === 'challenges'
          ? { request: { view: 'challenges', key: t.id }, label: 'Open in challenges' }
          : { request: { view: 'complete', section: t.section, key: t.id }, label: 'Open in 100%' };
    case 'pelt':
      return { request: { view: 'hunt', key: `animal:${t.animal}` }, label: 'Open in hunting' };
    case 'service':
      return { request: { view: 'hunt', key: `service:${t.id}` }, label: 'Open in hunting' };
  }
}

export function MapView({
  companion,
  actions,
  ui,
  setUi,
}: {
  companion: Companion;
  actions: StepActions;
  ui: MapUi;
  setUi: (update: (ui: MapUi) => MapUi) => void;
}) {
  const { state, view } = companion;
  const open = openGuides(state.unlocked);
  const { guides } = useGuides(open, state.unlocked);
  const memorials = useMemorialSites(isGuideOpen(state.unlocked, 'e1'));
  const { focus, settle } = useFocus();
  const { isHidden } = useReveal();
  const frameRef = useRef<HTMLDivElement | null>(null);
  const { w, h } = useFrameSize(frameRef);
  const uid = useId().replace(/[^a-zA-Z0-9]/g, '');
  const patternId = (t: Terrain) => `map${uid}-${t}`;

  // Pins change with progress, not with the camera: build them once per change,
  // not on every frame of a drag.
  const guideKey = [...guides.keys()].join(',');
  const candidates = useMemo(() => {
    const all: MapPin[] = [
      ...checklistPins(memorials ? [...SECTIONS, memorials] : SECTIONS),
      ...[...guides.values()].flatMap(guidePins),
      ...servicePins(),
      ...peltPins(peltsByAnimal(state)),
    ];
    return visiblePins(all, {
      unlocked: state.unlocked,
      layers: new Set(PIN_LAYERS.map((l) => l.id)),
      isAvailableNode: (id) => view.byId.get(id)?.status === 'available',
      isChecked: (id) => Object.hasOwn(state.checks, id),
    });
    // `guides` is a new Map each render; its contents change only with `guideKey`.
  }, [state, view, memorials, guideKey]);
  const layerSet = new Set(ui.layers);
  const shown = candidates.filter((p) => layerSet.has(p.layer));
  const counts = new Map<PinLayer, number>();
  for (const p of candidates) counts.set(p.layer, (counts.get(p.layer) ?? 0) + 1);

  const labels = useMemo(() => mapLabels(state.unlocked), [state.unlocked]);
  const labelNames = useMemo(() => new Set(labels.map((p) => p.name)), [labels]);
  const camp = useMemo(() => currentCamp(view), [view]);
  const ride = useMemo(() => {
    const byNode = new Map<string, MapPin>();
    for (const p of candidates) if (p.target.kind === 'node') byNode.set(p.target.id, p);
    return ridePlan(view, byNode);
  }, [view, candidates]);
  const rideNumber = new Map<string, number>();
  ride?.stops.forEach((s, i) => s.pin && rideNumber.set(s.pin.key, i + 1));
  const drawRide = ui.ride && ride !== null && ride.stops.some((s) => s.pin);

  /** Until the player moves the map, it frames their camp and this stretch's ride. */
  const auto = useMemo((): Camera => {
    const points = [
      ...(camp ? [camp] : []),
      ...(ride?.stops.flatMap((s) => (s.pin ? [s.pin] : [])) ?? []),
    ];
    const b = boundsOf(points);
    if (!b) return fit(LAND_BOUNDS, w, h, 4);
    const c = fit(b, w, h, 56);
    return clampCamera({ ...c, zoom: clamp(c.zoom, 2.4, 7) }, w, h);
  }, [camp, ride, w, h]);
  const cam = ui.camera ? clampCamera(ui.camera, w, h) : auto;
  const proj = projection(cam, w, h);
  const clusters = clusterPins(shown, cam, w, h);
  const bar = scaleBar(proj.scale);

  /** A pin's name, or its kind while the step's name is hidden. */
  const pinLabel = (pin: MapPin): string => {
    if (pin.target.kind !== 'node') return pin.label;
    const node = view.byId.get(pin.target.id);
    return node && !isHidden(node) ? pin.label : node ? kindLabel(node) : pin.label;
  };

  const setCamera = (update: (c: Camera) => Camera) =>
    setUi((u) => ({ ...u, camera: clampCamera(update(u.camera ?? auto), w, h) }));
  const zoomBy = (f: number) => setCamera((c) => zoomAt(c, w, h, w / 2, h / 2, f));
  const panBy = (fx: number, fy: number) =>
    setCamera((c) => ({ ...c, cx: c.cx + fx * (W / c.zoom), cy: c.cy + fy * (W / c.zoom) }));
  const showWhole = () => setUi((u) => ({ ...u, camera: fit(LAND_BOUNDS, w, h, 4), marker: null }));
  const showHome = () => setUi((u) => ({ ...u, camera: null, marker: null }));
  const centreOn = (pins: readonly { x: number; y: number }[], minZoom = 3) => {
    const b = boundsOf(pins);
    if (!b) return;
    const c = fit(b, w, h, 64);
    setUi((u) => ({ ...u, camera: clampCamera({ ...c, zoom: clamp(c.zoom, minZoom, 9) }, w, h), marker: null }));
    frameRef.current?.scrollIntoView?.({ block: 'start', behavior: 'smooth' });
  };

  // A jump from another view: centre on the spot and mark it.
  useEffect(() => {
    if (focus?.view !== 'map') return;
    const { x, y } = focus;
    setUi((u) => ({
      ...u,
      camera: { cx: x, cy: y, zoom: Math.max(u.camera?.zoom ?? 0, 4.5) },
      marker: { x, y },
      selected: focus.key ? [focus.key] : null,
    }));
    frameRef.current?.scrollIntoView?.({ block: 'start' });
    settle();
  }, [focus, setUi, settle]);

  // A trackpad pinch arrives as a wheel event with the control key held. Plain
  // wheel scrolling is left to the page. Registered by hand: React's wheel
  // listener is passive and could not stop the page zooming.
  const latest = useRef({ setCamera, w, h });
  latest.current = { setCamera, w, h };
  useEffect(() => {
    const el = frameRef.current;
    if (!el) return;
    const onWheel = (e: WheelEvent) => {
      if (!e.ctrlKey) return;
      e.preventDefault();
      const r = el.getBoundingClientRect();
      const { setCamera: set, w: fw, h: fh } = latest.current;
      set((c) => zoomAt(c, fw, fh, e.clientX - r.left, e.clientY - r.top, Math.exp(-e.deltaY * 0.01)));
    };
    el.addEventListener('wheel', onWheel, { passive: false });
    return () => el.removeEventListener('wheel', onWheel);
  }, []);

  // Gestures. Pointer capture starts only once a drag is under way, so a
  // plain tap still reaches the pin under the finger.
  const pointers = useRef(new Map<number, { x: number; y: number }>());
  const start = useRef({ x: 0, y: 0 });
  const dragged = useRef(false);
  const lastTap = useRef({ t: 0, x: 0, y: 0 });

  const onPointerDown = (e: ReactPointerEvent<HTMLDivElement>) => {
    pointers.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (pointers.current.size === 1) {
      dragged.current = false;
      start.current = { x: e.clientX, y: e.clientY };
    }
  };

  const onPointerMove = (e: ReactPointerEvent<HTMLDivElement>) => {
    const pts = pointers.current;
    const prev = pts.get(e.pointerId);
    if (!prev) return;
    if (pts.size === 1) {
      if (!dragged.current) {
        if (Math.hypot(e.clientX - start.current.x, e.clientY - start.current.y) < 6) return;
        dragged.current = true;
        e.currentTarget.setPointerCapture?.(e.pointerId);
      }
      const dx = e.clientX - prev.x;
      const dy = e.clientY - prev.y;
      setCamera((c) => {
        const s = w / (W / c.zoom);
        return { ...c, cx: c.cx - dx / s, cy: c.cy + dy / s };
      });
    } else if (pts.size === 2) {
      const other = [...pts.entries()].find(([id]) => id !== e.pointerId)?.[1];
      if (other) {
        dragged.current = true;
        const rect = e.currentTarget.getBoundingClientRect();
        const before = Math.hypot(prev.x - other.x, prev.y - other.y);
        const after = Math.hypot(e.clientX - other.x, e.clientY - other.y);
        const m0 = { x: (prev.x + other.x) / 2 - rect.left, y: (prev.y + other.y) / 2 - rect.top };
        const m1 = { x: (e.clientX + other.x) / 2 - rect.left, y: (e.clientY + other.y) / 2 - rect.top };
        if (before > 0) {
          setCamera((c) => {
            // Zoom about the old midpoint, then follow the fingers to the new one.
            const z = zoomAt(c, w, h, m0.x, m0.y, after / before);
            const s = w / (W / z.zoom);
            return { ...z, cx: z.cx - (m1.x - m0.x) / s, cy: z.cy + (m1.y - m0.y) / s };
          });
        }
      }
    }
    pts.set(e.pointerId, { x: e.clientX, y: e.clientY });
  };

  const onPointerEnd = (e: ReactPointerEvent<HTMLDivElement>) => {
    pointers.current.delete(e.pointerId);
    // A double tap on the map itself (not on a pin or a button) zooms in there.
    if (e.type !== 'pointerup' || dragged.current || (e.target as Element).closest?.('button')) return;
    const r = e.currentTarget.getBoundingClientRect();
    const tap = { t: e.timeStamp, x: e.clientX, y: e.clientY };
    const prev = lastTap.current;
    if (tap.t - prev.t < 320 && Math.hypot(tap.x - prev.x, tap.y - prev.y) < 30) {
      setCamera((c) => zoomAt(c, w, h, tap.x - r.left, tap.y - r.top, 2));
      lastTap.current = { t: 0, x: 0, y: 0 };
    } else lastTap.current = tap;
  };

  const onKeyDown = (e: ReactKeyboardEvent<HTMLDivElement>) => {
    if (e.target !== e.currentTarget) return;
    const step = 0.15;
    const actionsByKey: Record<string, () => void> = {
      ArrowLeft: () => panBy(-step, 0),
      ArrowRight: () => panBy(step, 0),
      ArrowUp: () => panBy(0, step),
      ArrowDown: () => panBy(0, -step),
      '+': () => zoomBy(1.6),
      '=': () => zoomBy(1.6),
      '-': () => zoomBy(1 / 1.6),
      '0': showWhole,
      Home: showHome,
    };
    const act = actionsByKey[e.key];
    if (!act) return;
    e.preventDefault();
    act();
  };

  const selectedSet = new Set(ui.selected ?? []);
  const drawer = shown.filter((p) => selectedSet.has(p.key));
  const drawerCentre = drawer.length
    ? { x: drawer.reduce((s, p) => s + p.x, 0) / drawer.length, y: drawer.reduce((s, p) => s + p.y, 0) / drawer.length }
    : null;
  const drawerPlace = drawerCentre ? nearestName(labels, drawerCentre.x, drawerCentre.y) : null;
  const callout = drawer.length === 1 ? (drawer[0] as MapPin) : null;
  const calloutAt = callout ? proj.toScreen(callout.x, callout.y) : null;

  const toggleLayer = (id: PinLayer) =>
    setUi((u) => ({
      ...u,
      layers: u.layers.includes(id) ? u.layers.filter((l) => l !== id) : [...u.layers, id],
    }));

  // Names keep clear of the pins and of the controls floating on the map.
  const reserved: Box[] = [
    ...clusters.map((c): Box => {
      const r = c.pins.length === 1 ? 13 : 15;
      return [c.sx - r, c.sy - r, c.sx + r, c.sy + r];
    }),
    [w - 58, 0, w, 112],
    [w - 58, h - 112, w, h],
    [0, h - 40, bar.px + 24, h],
  ];
  const placed = placeLabels(labels, STATE_LABELS, camp, reserved, cam, w, h);
  const px = (n: number) => n / proj.scale;
  const ridePoints = drawRide
    ? [...(camp ? [camp] : []), ...(ride?.stops.flatMap((s) => (s.pin ? [s.pin] : [])) ?? [])]
        .map((p) => `${p.x},${-p.y}`)
        .join(' ')
    : '';

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-col gap-2">
        <div
          ref={frameRef}
          role="group"
          aria-label="Map"
          aria-describedby={`map${uid}-help`}
          tabIndex={0}
          onKeyDown={onKeyDown}
          className="relative aspect-[4/5] w-full touch-pan-y overflow-clip rounded-2xl border border-line bg-sea select-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brass"
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={onPointerEnd}
          onPointerCancel={onPointerEnd}
        >
          <svg
            viewBox={`${proj.left} ${-proj.top} ${proj.span} ${proj.spanY}`}
            preserveAspectRatio="none"
            className="absolute inset-0 block size-full"
            aria-hidden="true"
          >
            <TerrainPatterns id={patternId} k={px(1)} />
            <path d={LAND_D} className="fill-land" fillRule="evenodd" />
            {DISTRICT_D.map((d) => (
              <g key={d.id}>
                <path d={d.d} className={TERRAIN_FILL[d.terrain]} fillRule="evenodd" />
                <path d={d.d} fill={`url(#${patternId(d.terrain)})`} fillRule="evenodd" />
              </g>
            ))}
            {WATER_D.map((wa) => (
              <path
                key={wa.id}
                d={wa.d}
                className="fill-water stroke-water-edge"
                strokeWidth={0.8}
                vectorEffect="non-scaling-stroke"
                fillRule="evenodd"
                opacity={WATER_OPACITY[wa.kind]}
              />
            ))}
            {BORDER_D.map((b) => (
              <path
                key={b.id}
                d={b.d}
                fill="none"
                className="stroke-paper"
                strokeOpacity={0.55}
                strokeWidth={1.3}
                strokeDasharray="7 4 1.5 4"
                vectorEffect="non-scaling-stroke"
              />
            ))}
            {RAIL_D.map((r) => (
              <g key={r.id}>
                <path d={r.d} fill="none" className="stroke-bg" strokeOpacity={0.8} strokeWidth={3} vectorEffect="non-scaling-stroke" />
                <path
                  d={r.d}
                  fill="none"
                  className="stroke-paper"
                  strokeOpacity={0.8}
                  strokeWidth={1.2}
                  strokeDasharray="5 3"
                  vectorEffect="non-scaling-stroke"
                />
              </g>
            ))}
            {ridePoints && (
              <g>
                <polyline points={ridePoints} fill="none" className="stroke-bg" strokeWidth={6} strokeLinejoin="round" strokeLinecap="round" vectorEffect="non-scaling-stroke" />
                <polyline
                  points={ridePoints}
                  fill="none"
                  className="stroke-brass"
                  strokeWidth={2.6}
                  strokeDasharray="8 6"
                  strokeLinejoin="round"
                  strokeLinecap="round"
                  vectorEffect="non-scaling-stroke"
                />
              </g>
            )}
            {placed.states.map((s) => (
              <text
                key={s.name}
                x={s.x}
                y={-s.y}
                fontSize={px(STATE_FONT)}
                textAnchor="middle"
                className="fill-ink stroke-bg"
                fillOpacity={0.85}
                strokeWidth={px(3)}
                paintOrder="stroke"
                fontStyle="italic"
                fontWeight="600"
                letterSpacing={px(1.5)}
              >
                {s.name}
              </text>
            ))}
            {/* Town dots and your camp's tent show even when their names don't fit. */}
            {labels.map((place) =>
              place === camp ? (
                <path
                  key={place.id}
                  transform={`translate(${place.x} ${-place.y}) scale(${px(1)})`}
                  d="M-8 6 0-8 8 6zM-2.2 6 0 1.6 2.2 6z"
                  fillRule="evenodd"
                  className="fill-brass stroke-bg"
                  strokeWidth={1.4}
                />
              ) : place.kind === 'town' ? (
                <circle key={place.id} cx={place.x} cy={-place.y} r={px(3)} className="fill-ink stroke-bg" strokeWidth={px(1.2)} />
              ) : null,
            )}
            {placed.places.map(({ place, fontPx, side, lift }) => {
              const isCamp = place === camp;
              const area = place.kind === 'area';
              const at =
                area || side === 'above'
                  ? { x: place.x, y: -place.y - (area ? 0 : px(lift)), anchor: 'middle' as const }
                  : side === 'below'
                    ? { x: place.x, y: -place.y + px(lift + fontPx * 0.8), anchor: 'middle' as const }
                    : side === 'right'
                      ? { x: place.x + px(lift), y: -place.y + px(fontPx * 0.35), anchor: 'start' as const }
                      : { x: place.x - px(lift), y: -place.y + px(fontPx * 0.35), anchor: 'end' as const };
              return (
                <g key={place.id}>
                  {place.kind === 'site' && !isCamp && (
                    <circle cx={place.x} cy={-place.y} r={px(2.4)} className="fill-ink stroke-bg" strokeWidth={px(1)} />
                  )}
                  <text
                    x={at.x}
                    y={at.y}
                    fontSize={px(fontPx)}
                    textAnchor={at.anchor}
                    className={`${isCamp ? 'fill-brass' : area ? 'fill-paper' : 'fill-ink'} stroke-bg`}
                    fillOpacity={area ? 0.75 : 1}
                    fontStyle={area ? 'italic' : undefined}
                    fontWeight={isCamp ? 700 : place.kind === 'town' ? 600 : 400}
                    strokeWidth={px(3)}
                    paintOrder="stroke"
                  >
                    {place.name}
                  </text>
                </g>
              );
            })}
            {ui.marker && (
              <circle
                cx={ui.marker.x}
                cy={-ui.marker.y}
                r={px(17)}
                fill="none"
                className="stroke-brass"
                strokeWidth={3}
                vectorEffect="non-scaling-stroke"
              />
            )}
          </svg>

          {clusters.map((c) => {
            const first = c.pins[0] as MapPin;
            const single = c.pins.length === 1;
            const world = proj.toWorld(c.sx, c.sy);
            const near = single ? null : nearestName(labels, world.x, world.y);
            const stops = drawRide ? c.pins.flatMap((p) => rideNumber.get(p.key) ?? []).sort((a, b) => a - b) : [];
            const stop = stops[0];
            const name = single
              ? `${stop ? `Stop ${stop} of your ride: ` : ''}${pinLabel(first)}, ${LAYER_LABEL[first.layer]}`
              : `${c.pins.length} pins${near ? ` near ${near}` : ''}`;
            const active = c.pins.some((p) => selectedSet.has(p.key));
            return (
              <button
                key={first.key}
                type="button"
                aria-label={name}
                aria-pressed={active}
                onClick={() => {
                  if (dragged.current) return;
                  setUi((u) => ({ ...u, selected: c.pins.map((p) => p.key), marker: null }));
                }}
                className="tap absolute flex size-11 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full"
                style={{ left: c.sx, top: c.sy }}
              >
                <span
                  className={`flex items-center justify-center rounded-full border-2 text-xs font-bold shadow-md ${
                    LAYER_STYLE[first.layer]
                  } ${active ? 'border-ink' : stop ? 'border-brass' : 'border-bg'} ${single ? 'size-6' : 'size-7'}`}
                  aria-hidden="true"
                >
                  {single ? stop ? <span className="text-[12px] tabular-nums">{stop}</span> : <Glyph layer={first.layer} /> : c.pins.length > 99 ? '99+' : c.pins.length}
                </span>
                {!single && stop && (
                  <span
                    className="absolute -top-0.5 -right-0.5 rounded-full bg-brass px-1 text-[11px] leading-4 font-bold tabular-nums text-bg"
                    aria-hidden="true"
                  >
                    {stop}
                  </span>
                )}
              </button>
            );
          })}

          {callout && calloutAt && calloutAt.sx > 0 && calloutAt.sx < w && calloutAt.sy > 0 && calloutAt.sy < h && (
            <div
              className="pointer-events-none absolute max-w-[220px] -translate-x-1/2 -translate-y-full rounded-md border border-edge/70 bg-bg/95 px-2 py-1 text-[14px] leading-snug font-semibold break-words text-ink shadow-md"
              style={{ left: clamp(calloutAt.sx, 116, w - 116), top: calloutAt.sy - 18 }}
              aria-hidden="true"
            >
              {pinLabel(callout)}
            </div>
          )}

          <div className="absolute top-2 right-2 flex flex-col gap-2">
            <button type="button" className={floating} aria-label="Zoom in" onClick={() => zoomBy(1.6)} disabled={cam.zoom >= MAX_ZOOM}>
              <svg viewBox="0 0 16 16" className="size-4" aria-hidden="true">
                <path d="M8 2v12M2 8h12" stroke="currentColor" strokeWidth="2" />
              </svg>
            </button>
            <button
              type="button"
              className={floating}
              aria-label="Zoom out"
              onClick={() => zoomBy(1 / 1.6)}
              disabled={cam.zoom <= minZoom(w, h) + 1e-6}
            >
              <svg viewBox="0 0 16 16" className="size-4" aria-hidden="true">
                <path d="M2 8h12" stroke="currentColor" strokeWidth="2" />
              </svg>
            </button>
          </div>
          <div className="absolute right-2 bottom-2 flex flex-col gap-2">
            <button type="button" className={floating} aria-label="Show your camp and ride" onClick={showHome}>
              <svg viewBox="0 0 16 16" className="size-[18px]" aria-hidden="true">
                <path d="M1 14 8 2l7 12zM6.4 14 8 10.6 9.6 14z" fillRule="evenodd" fill="currentColor" />
              </svg>
            </button>
            <button type="button" className={floating} aria-label="Show the whole map" onClick={showWhole}>
              <svg viewBox="0 0 16 16" className="size-4" aria-hidden="true">
                <path d="M2 6V2h4M10 2h4v4M14 10v4h-4M6 14H2v-4" fill="none" stroke="currentColor" strokeWidth="1.8" />
              </svg>
            </button>
          </div>
          <div className="pointer-events-none absolute bottom-2 left-2 rounded-md bg-bg/80 px-2 pt-0.5 pb-1" aria-hidden="true">
            <span className="block text-[12px] leading-4 text-paper">{distance(bar.metres)}</span>
            <span className="block h-1.5 border-x-2 border-b-2 border-paper" style={{ width: bar.px }} />
          </div>
        </div>

        <div className="flex items-center justify-between gap-2">
          <p id={`map${uid}-help`} className="min-w-0 text-sm text-mute">
            {shown.length === 0
              ? 'Nothing left to show with these layers.'
              : `${plural(shown.length, 'pin')} for things not done yet.`}{' '}
            Drag or pinch to move; double-tap to zoom. Positions are approximate.
          </p>
          <div className="flex shrink-0 gap-2" role="group" aria-label="Move the map">
            <button type="button" className={ctl} aria-label="Pan west" onClick={() => panBy(-0.3, 0)}>
              ←
            </button>
            <div className="flex flex-col gap-2">
              <button type="button" className={ctl} aria-label="Pan north" onClick={() => panBy(0, 0.3)}>
                ↑
              </button>
              <button type="button" className={ctl} aria-label="Pan south" onClick={() => panBy(0, -0.3)}>
                ↓
              </button>
            </div>
            <button type="button" className={ctl} aria-label="Pan east" onClick={() => panBy(0.3, 0)}>
              →
            </button>
          </div>
        </div>
      </div>

      {drawer.length > 0 && (
        <Card>
          <div className="mb-2 flex items-start justify-between gap-2">
            <h2 className="text-[22px] leading-tight font-semibold">
              {drawer.length === 1 ? pinLabel(drawer[0] as MapPin) : `${drawer.length} pins${drawerPlace ? ` near ${drawerPlace}` : ''}`}
            </h2>
            <button type="button" className={btn} onClick={() => setUi((u) => ({ ...u, selected: null }))}>
              Close
            </button>
          </div>
          <ul className="flex flex-col gap-3">
            {drawer.map((pin) => (
              <PinRow key={pin.key} pin={pin} label={pinLabel(pin)} companion={companion} actions={actions} />
            ))}
          </ul>
        </Card>
      )}
      {ui.selected && drawer.length === 0 && (
        <Card>
          <p className="text-mute" role="status">
            Nothing left there.
          </p>
          <button type="button" className={`${btn} mt-2`} onClick={() => setUi((u) => ({ ...u, selected: null }))}>
            Close
          </button>
        </Card>
      )}

      {ride && ride.stops.length > 0 && (
        <YourRide
          ride={ride}
          shownOnMap={ui.ride}
          onToggle={() => setUi((u) => ({ ...u, ride: !u.ride }))}
          onShow={(pin) => {
            centreOn([pin], 4);
            setUi((u) => ({ ...u, selected: [pin.key] }));
          }}
          actions={actions}
        />
      )}

      <Card>
        <h2 className="mb-2 text-[24px] leading-tight font-semibold">Layers</h2>
        <div className="flex flex-wrap gap-2">
          {PIN_LAYERS.map((l) => {
            const on = layerSet.has(l.id);
            return (
              <button
                key={l.id}
                type="button"
                aria-pressed={on}
                onClick={() => toggleLayer(l.id)}
                className={`tap inline-flex items-center gap-2 rounded-lg border px-3 text-[15px] font-semibold ${
                  on ? 'border-ink/40 bg-card-hi text-ink' : 'border-line text-mute'
                }`}
              >
                <span
                  className={[legendDot, LAYER_STYLE[l.id], on ? '' : 'opacity-40'].join(' ')}
                  aria-hidden="true"
                >
                  <Glyph layer={l.id} />
                </span>
                {l.label}
                <span className="tabular-nums text-mute">{counts.get(l.id) ?? 0}</span>
              </button>
            );
          })}
        </div>
        <p className="mt-2 text-sm text-mute">
          Only parts of the story you have opened in the guide put pins here, and only for things you have not done.
        </p>
      </Card>

      <RouteBundler
        bundles={bundleByRegion(candidates, (name) => labelNames.has(name))}
        pinLabel={pinLabel}
        companion={companion}
        actions={actions}
        onShow={(pins) => centreOn(pins)}
      />

      <PinList pins={shown} pinLabel={pinLabel} companion={companion} actions={actions} />
    </div>
  );
}

/**
 * This stretch of free time as one ride: the stops in order from camp to the
 * next story mission, each with its leg. Straight-line distances, so a rough
 * guide to the riding rather than a promise.
 */
function YourRide({
  ride,
  shownOnMap,
  onToggle,
  onShow,
  actions,
}: {
  ride: RidePlan;
  shownOnMap: boolean;
  onToggle: () => void;
  onShow: (pin: MapPin) => void;
  actions: StepActions;
}) {
  const sides = ride.stops.filter((s) => s.node.kind !== 'main').length;
  return (
    <Card>
      <div className="flex items-start justify-between gap-2">
        <h2 className="text-[24px] leading-tight font-semibold">Your ride</h2>
        <button type="button" aria-pressed={shownOnMap} onClick={onToggle} className={`${btn} text-[15px]`}>
          {shownOnMap ? 'On the map' : 'Off the map'}
        </button>
      </div>
      <p className="mt-1 text-[15px] text-paper">
        {sides > 0
          ? `${plural(sides, 'stop')} in this stretch of free time, then the next story mission`
          : 'Nothing left in this stretch of free time: the next story mission'}
        {ride.totalKm > 0 ? `, about ${ride.totalKm} km from ${ride.camp ? 'camp' : 'the first stop'}.` : '.'}
      </p>
      {ride.earlier > 0 && (
        <p className="mt-1 text-sm text-mute">
          {plural(ride.earlier, 'stop')} from earlier {ride.earlier === 1 ? 'is' : 'are'} still open too; they’re on the Route screen.
        </p>
      )}
      <ol className="mt-2 flex flex-col">
        {ride.stops.map((s, i) => (
          <li key={s.node.id} className="flex gap-3 border-b border-line/70 py-3 last:border-b-0">
            <TickButton node={s.node} actions={actions} />
            <div className="flex min-w-0 flex-1 flex-col gap-0.5">
              <span className="flex flex-wrap items-center gap-x-2 text-[15px] text-mute italic">
                <b className="rounded-[3px] bg-brass px-1.5 text-[13px] leading-5 font-semibold tabular-nums text-bg not-italic">
                  {i + 1}
                </b>
                {kindLabel(s.node)}
                {s.legKm !== null && (
                  <span className="not-italic tabular-nums">
                    {s.legKm} km {i === 0 && ride.camp ? 'from camp' : 'on'}
                  </span>
                )}
              </span>
              <NodeTitle node={s.node} className="text-[17px] leading-snug font-medium" />
              {s.pin ? (
                <button
                  type="button"
                  onClick={() => onShow(s.pin as MapPin)}
                  className="tap -ml-1 self-start rounded-lg px-1 text-left text-[15px] font-semibold text-sky"
                >
                  Show on map
                </button>
              ) : (
                <span className="text-sm text-mute">No map position until its part of the guide is open.</span>
              )}
            </div>
          </li>
        ))}
      </ol>
    </Card>
  );
}

/**
 * The route bundler: every unfinished task the map knows about (whatever
 * layers are switched on), grouped by region and then by the place it hangs
 * off, so one ride can clear a cluster. Built from the map's own filtered
 * pins, so it never shows more than the map could.
 */
function RouteBundler({
  bundles,
  pinLabel,
  companion,
  actions,
  onShow,
}: {
  bundles: readonly RegionBundle[];
  pinLabel: (pin: MapPin) => string;
  companion: Companion;
  actions: StepActions;
  onShow: (pins: readonly MapPin[]) => void;
}) {
  const [open, setOpen] = useState<ReadonlySet<string>>(() => new Set());
  const total = bundles.reduce((n, b) => n + b.count, 0);
  return (
    <Card>
      <h2 className="text-[24px] leading-tight font-semibold">Route bundler</h2>
      <p className="mb-2 text-sm text-mute">
        {total === 0
          ? 'Nothing left to do in the parts you have opened. Well ridden.'
          : `${plural(total, 'unfinished task')} grouped by region, busiest first, so one ride clears a cluster.`}
      </p>
      <ul className="flex flex-col gap-2">
        {bundles.map((b) => {
          const isOpen = open.has(b.region);
          const busiest = b.places[0];
          return (
            <li key={b.region} className="rounded-lg border border-line bg-card">
              <button
                type="button"
                aria-expanded={isOpen}
                onClick={() =>
                  setOpen((s) => {
                    const next = new Set(s);
                    if (isOpen) next.delete(b.region);
                    else next.add(b.region);
                    return next;
                  })
                }
                className="tap flex w-full items-center gap-3 px-3 py-2 text-left"
              >
                <span className="flex min-w-0 flex-1 flex-col">
                  <b className="font-semibold">{REGION_NAME[b.region]}</b>
                  <span className="truncate text-sm text-mute">
                    {plural(b.places.length, 'stop')}
                    {busiest ? `, most at ${busiest.place} (${busiest.pins.length})` : ''}
                  </span>
                </span>
                <span className="rounded-[3px] bg-brass px-1.5 text-[15px] font-semibold tabular-nums text-bg">{b.count}</span>
              </button>
              {isOpen && (
                <div className="flex flex-col gap-3 px-3 pb-3">
                  {b.places.map((pl) => (
                    <section key={pl.place} aria-label={pl.place}>
                      <div className="flex items-center gap-2">
                        <h3 className="min-w-0 flex-1 text-[16px] font-semibold break-words text-paper">
                          {pl.place} <span className="tabular-nums">({pl.pins.length})</span>
                        </h3>
                        <button
                          type="button"
                          onClick={() => onShow(pl.pins)}
                          className="tap -mr-1 rounded-lg px-1 text-sm font-semibold text-sky"
                        >
                          Show on map
                        </button>
                      </div>
                      <ul className="mt-1 flex flex-col gap-3">
                        {pl.pins.map((pin) => (
                          <PinRow key={pin.key} pin={pin} label={pinLabel(pin)} companion={companion} actions={actions} />
                        ))}
                      </ul>
                    </section>
                  ))}
                </div>
              )}
            </li>
          );
        })}
      </ul>
    </Card>
  );
}

/** The same pins as a list, for screen readers and for anyone who prefers it. */
function PinList({
  pins,
  pinLabel,
  companion,
  actions,
}: {
  pins: readonly MapPin[];
  pinLabel: (pin: MapPin) => string;
  companion: Companion;
  actions: StepActions;
}) {
  const [open, setOpen] = useState(false);
  if (pins.length === 0) return null;
  return (
    <Card>
      <Disclosure label={`List every pin shown (${pins.length})`} open={open} onToggle={setOpen}>
        {PIN_LAYERS.map((l) => {
          const group = pins.filter((p) => p.layer === l.id);
          if (group.length === 0) return null;
          return (
            <section key={l.id} aria-label={l.label}>
              <h3 className="mt-2 mb-1 text-[16px] font-semibold text-paper">{l.label}</h3>
              <ul className="flex flex-col gap-3">
                {group.map((pin) => (
                  <PinRow key={pin.key} pin={pin} label={pinLabel(pin)} companion={companion} actions={actions} />
                ))}
              </ul>
            </section>
          );
        })}
      </Disclosure>
    </Card>
  );
}

function PinRow({
  pin,
  label,
  companion,
  actions,
}: {
  pin: MapPin;
  label: string;
  companion: Companion;
  actions: StepActions;
}) {
  const { jump } = useFocus();
  const t = pin.target;
  const node = t.kind === 'node' ? companion.view.byId.get(t.id) : undefined;
  const dest = destination(pin);
  return (
    <li className="flex gap-3">
      {t.kind === 'check' ? (
        <CheckButton done={false} label={label} onToggle={() => companion.check(t.id, true)} />
      ) : node ? (
        <TickButton node={node} actions={actions} />
      ) : (
        <span className="flex size-11 shrink-0 items-center justify-center" aria-hidden="true">
          <span className={`size-4 rounded-full ${LAYER_STYLE[pin.layer]}`} />
        </span>
      )}
      <div className="flex min-w-0 flex-1 flex-col break-words">
        <span className="text-[15px] text-mute italic">{LAYER_LABEL[pin.layer]}</span>
        <span className="font-semibold">{label}</span>
        <span className="text-sm text-mute">{pin.sub}</span>
        <button
          type="button"
          onClick={() => jump(dest.request)}
          className="tap -ml-1 self-start rounded-lg px-1 text-left text-sm font-semibold text-sky"
        >
          {dest.label}
        </button>
      </div>
    </li>
  );
}
