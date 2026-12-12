import { useEffect, useLayoutEffect, useMemo, useRef, useState, type PointerEvent as ReactPointerEvent, type RefObject } from 'react';
import { isGuideOpen, openGuides } from '../data/chapters';
import { SECTIONS } from '../data/completion';
import { peltsByAnimal } from '../data/huntingProgress';
import {
  DEFAULT_LAYERS,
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
import {
  LAKES,
  LAND,
  REGION_NAME,
  REGION_SHAPES,
  REGIONS,
  RIVERS,
  WORLD,
  type Place,
  type Point,
  type Region,
} from '../data/places';
import type { Companion } from '../state/useCompanion';
import { useGuides, useMemorialSites } from '../state/useLazy';
import { useFocus, type FocusRequest } from './focus';
import { kindLabel, useReveal } from './reveal';
import { TickButton, type StepActions } from './StepRow';
import { btn, Card, CheckButton, Disclosure, plural } from './ui';

/**
 * Offline regional map: a stylised SVG drawn from the gazetteer, with pins as
 * real buttons laid over it. Nothing is fetched; nothing is traced.
 *
 * Scrolling stays native: the frame claims only horizontal drags and pinches
 * (`touch-action: pan-y`), so a vertical swipe over the map still scrolls the
 * page. Zoom and pan buttons do everything a gesture can.
 */

const W = WORLD.maxX - WORLD.minX;
const MIN_ZOOM = 1;
const MAX_ZOOM = 14;
/** 44 px targets plus 8 px between them. */
const MIN_GAP = 52;
const HALF = 22;
const FALLBACK_SIZE = 358;
/** Map control buttons: exactly 44 px wide, so all seven fit one row at 390 px. */
const ctl = btn.replace('px-4', 'px-0');

export interface Camera {
  /** Centre, in world units. */
  readonly cx: number;
  readonly cy: number;
  /** 1 shows the whole world across the frame. */
  readonly zoom: number;
}

export interface MapUi {
  readonly camera: Camera;
  readonly layers: readonly PinLayer[];
  /** Keys of the pins in the open drawer. Internal; never rendered. */
  readonly selected: readonly string[] | null;
  /** A spot another view asked to see. */
  readonly marker: { readonly x: number; readonly y: number } | null;
}

const HOME: Camera = { cx: (WORLD.minX + WORLD.maxX) / 2, cy: (WORLD.minY + WORLD.maxY) / 2, zoom: 1 };

export const INITIAL_MAP_UI: MapUi = { camera: HOME, layers: DEFAULT_LAYERS, selected: null, marker: null };

const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v));

function clampCamera(c: Camera): Camera {
  return {
    zoom: clamp(c.zoom, MIN_ZOOM, MAX_ZOOM),
    cx: clamp(c.cx, WORLD.minX, WORLD.maxX),
    cy: clamp(c.cy, WORLD.minY, WORLD.maxY),
  };
}

/** World-to-frame projection for a square frame `size` px wide. */
function projection(c: Camera, size: number) {
  const span = W / c.zoom;
  const scale = size / span;
  const left = c.cx - span / 2;
  const top = c.cy + span / 2;
  return {
    span,
    scale,
    left,
    top,
    toScreen: (x: number, y: number) => ({ sx: (x - left) * scale, sy: (top - y) * scale }),
    toWorld: (sx: number, sy: number) => ({ x: left + sx / scale, y: top - sy / scale }),
  };
}

const LAYER_RANK: Readonly<Record<PinLayer, number>> = Object.fromEntries(PIN_LAYERS.map((l, i) => [l.id, i])) as Record<
  PinLayer,
  number
>;
const LAYER_LABEL: Readonly<Record<PinLayer, string>> = Object.fromEntries(PIN_LAYERS.map((l) => [l.id, l.label])) as Record<
  PinLayer,
  string
>;

const LAYER_STYLE: Readonly<Record<PinLayer, string>> = {
  story: 'bg-blood text-white',
  side: 'bg-[#d0813f] text-bg',
  detour: 'bg-brass text-bg',
  legendary: 'bg-[#b893e0] text-bg',
  hideout: 'bg-[#e8735f] text-bg',
  collectible: 'bg-sky text-bg',
  memorial: 'bg-[#cfc6ba] text-bg',
  pelt: 'bg-sage text-bg',
  service: 'bg-[#8fa3ad] text-bg',
};

const REGION_FILL: Readonly<Record<string, string>> = {
  ambarino: '#3b3b3e',
  'new-hanover': '#3b3628',
  lemoyne: '#2f3a2b',
  'west-elizabeth': '#34392b',
  'new-austin': '#4a3b29',
};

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
function clusterPins(pins: readonly MapPin[], cam: Camera, size: number): Cluster[] {
  const { toScreen } = projection(cam, size);
  const ordered = [...pins].sort((a, b) => LAYER_RANK[a.layer] - LAYER_RANK[b.layer] || a.key.localeCompare(b.key));
  const out: Cluster[] = [];
  for (const pin of ordered) {
    const p = toScreen(pin.x, pin.y);
    if (p.sx < 0 || p.sy < 0 || p.sx > size || p.sy > size) continue;
    const sx = clamp(p.sx, HALF, size - HALF);
    const sy = clamp(p.sy, HALF, size - HALF);
    const near = out.find((c) => Math.hypot(c.sx - sx, c.sy - sy) < MIN_GAP);
    if (near) near.pins.push(pin);
    else out.push({ sx, sy, pins: [pin] });
  }
  return out;
}

interface PlacedLabel {
  readonly place: Place;
  readonly fontPx: number;
}

interface RegionLabel {
  readonly region: Region;
  readonly x: number;
  readonly y: number;
}

const KIND_ZOOM: Readonly<Record<Place['kind'], number>> = { town: 1, area: 2.2, site: 3.2 };
const KIND_RANK: Readonly<Record<Place['kind'], number>> = { town: 0, area: 1, site: 2 };
const REGION_FONT = 12;

type Box = [number, number, number, number];
const overlaps = (a: Box, b: Box) => a[0] < b[2] && b[0] < a[2] && a[1] < b[3] && b[1] < a[3];

/**
 * Labels that fit at this zoom: towns first, then region names, then areas and
 * sites, skipping any label that would overlap one already placed.
 */
function placeLabels(
  places: readonly Place[],
  regions: readonly RegionLabel[],
  cam: Camera,
  size: number,
): { places: PlacedLabel[]; regions: RegionLabel[] } {
  const { toScreen } = projection(cam, size);
  const boxes: Box[] = [];
  const fits = (box: Box) => {
    if (boxes.some((b) => overlaps(b, box))) return false;
    boxes.push(box);
    return true;
  };
  const placeBox = (place: Place, fontPx: number): Box | null => {
    const { sx, sy } = toScreen(place.x, place.y);
    if (sx < 0 || sy < 0 || sx > size || sy > size) return null;
    const w = place.name.length * fontPx * 0.56;
    // A label cut off by the frame's edge is worse than none.
    if (sx - w / 2 < 2 || sx + w / 2 > size - 2 || sy - fontPx * 1.4 < 2) return null;
    return [sx - w / 2, sy - fontPx * 1.4, sx + w / 2, sy];
  };
  const visible = (kind: Place['kind']) => cam.zoom >= KIND_ZOOM[kind];
  const ordered = [...places].filter((p) => visible(p.kind)).sort((a, b) => KIND_RANK[a.kind] - KIND_RANK[b.kind]);

  const outPlaces: PlacedLabel[] = [];
  const outRegions: RegionLabel[] = [];
  for (const place of ordered.filter((p) => p.kind === 'town')) {
    const box = placeBox(place, 12);
    if (box && fits(box)) outPlaces.push({ place, fontPx: 12 });
  }
  for (const r of regions) {
    const { sx, sy } = toScreen(r.x, r.y);
    const w = REGION_NAME[r.region].length * (REGION_FONT * 0.72 + 2);
    const box: Box = [sx - w / 2, sy - REGION_FONT, sx + w / 2, sy + 2];
    if (box[0] > 2 && box[1] > 2 && box[2] < size - 2 && box[3] < size - 2 && fits(box)) outRegions.push(r);
  }
  for (const place of ordered.filter((p) => p.kind !== 'town')) {
    const box = placeBox(place, 11);
    if (box && fits(box)) outPlaces.push({ place, fontPx: 11 });
  }
  return { places: outPlaces, regions: outRegions };
}

const pointsAttr = (points: readonly Point[]): string => points.map(([x, y]) => `${x},${-y}`).join(' ');

const LAND_POINTS = LAND.points.length >= 3 ? pointsAttr(LAND.points) : null;
const REGION_POLYS = REGION_SHAPES.map((r) => ({ id: r.id, region: r.region, points: pointsAttr(r.points) }));
const LAKE_POLYS = LAKES.map((l) => ({ id: l.id, points: pointsAttr(l.points) }));
const RIVER_LINES = RIVERS.map((r) => ({ id: r.id, width: r.width, points: pointsAttr(r.points) }));

function centroid(points: readonly Point[]): { x: number; y: number } | null {
  if (points.length === 0) return null;
  const sum = points.reduce((s, [x, y]) => ({ x: s.x + x, y: s.y + y }), { x: 0, y: 0 });
  return { x: sum.x / points.length, y: sum.y / points.length };
}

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

function useFrameSize(ref: RefObject<HTMLDivElement | null>): number {
  const [size, setSize] = useState(FALLBACK_SIZE);
  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    const measure = () => {
      const w = el.getBoundingClientRect().width;
      if (w > 0) setSize(w);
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
  const size = useFrameSize(frameRef);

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
  const cam = ui.camera;
  const proj = projection(cam, size);
  const clusters = clusterPins(shown, cam, size);

  /** A pin's name, or its kind while the step's name is hidden. */
  const pinLabel = (pin: MapPin): string => {
    if (pin.target.kind !== 'node') return pin.label;
    const node = view.byId.get(pin.target.id);
    return node && !isHidden(node) ? pin.label : node ? kindLabel(node) : pin.label;
  };

  // A jump from another view: centre on the spot and mark it.
  useEffect(() => {
    if (focus?.view !== 'map') return;
    const { x, y } = focus;
    setUi((u) => ({
      ...u,
      camera: clampCamera({ cx: x, cy: y, zoom: Math.max(u.camera.zoom, 4) }),
      marker: { x, y },
      selected: focus.key ? [focus.key] : null,
    }));
    frameRef.current?.scrollIntoView?.({ block: 'start' });
    settle();
  }, [focus, setUi, settle]);

  const setCamera = (update: (c: Camera) => Camera) => setUi((u) => ({ ...u, camera: clampCamera(update(u.camera)) }));
  const zoomBy = (f: number) => setCamera((c) => ({ ...c, zoom: c.zoom * f }));
  const panBy = (fx: number, fy: number) =>
    setCamera((c) => ({ ...c, cx: c.cx + fx * (W / c.zoom), cy: c.cy + fy * (W / c.zoom) }));

  // Gestures. Pointer capture starts only once a drag is under way, so a
  // plain tap still reaches the pin under the finger.
  const pointers = useRef(new Map<number, { x: number; y: number }>());
  const start = useRef({ x: 0, y: 0 });
  const dragged = useRef(false);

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
        const s = size / (W / c.zoom);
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
            const p0 = projection(c, size);
            const w = p0.toWorld(m0.x, m0.y);
            const zoom = clamp(c.zoom * (after / before), MIN_ZOOM, MAX_ZOOM);
            const span = W / zoom;
            const s = size / span;
            return { zoom, cx: w.x + span / 2 - m1.x / s, cy: w.y - span / 2 + m1.y / s };
          });
        }
      }
    }
    pts.set(e.pointerId, { x: e.clientX, y: e.clientY });
  };

  const onPointerEnd = (e: ReactPointerEvent<HTMLDivElement>) => {
    pointers.current.delete(e.pointerId);
  };

  const selectedSet = new Set(ui.selected ?? []);
  const drawer = shown.filter((p) => selectedSet.has(p.key));
  const drawerCentre = drawer.length
    ? { x: drawer.reduce((s, p) => s + p.x, 0) / drawer.length, y: drawer.reduce((s, p) => s + p.y, 0) / drawer.length }
    : null;
  const drawerPlace = drawerCentre ? nearestName(labels, drawerCentre.x, drawerCentre.y) : null;

  const toggleLayer = (id: PinLayer) =>
    setUi((u) => ({
      ...u,
      layers: u.layers.includes(id) ? u.layers.filter((l) => l !== id) : [...u.layers, id],
    }));

  const regionAnchors: RegionLabel[] =
    cam.zoom < 3.2
      ? REGIONS.flatMap((r) => {
          const shape = REGION_SHAPES.find((s) => s.region === r);
          const c =
            (shape && centroid(shape.points)) ??
            centroid(labels.filter((p) => p.region === r).map((p): Point => [p.x, p.y]));
          return c ? [{ region: r, ...c }] : [];
        })
      : [];
  const placed = placeLabels(labels, regionAnchors, cam, size);

  const px = (n: number) => n / proj.scale;

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-col gap-2">
        <div className="flex flex-wrap justify-between gap-2" role="group" aria-label="Map controls">
          <button type="button" className={ctl} aria-label="Zoom out" onClick={() => zoomBy(1 / 1.6)} disabled={cam.zoom <= MIN_ZOOM}>
            −
          </button>
          <button type="button" className={ctl} aria-label="Zoom in" onClick={() => zoomBy(1.6)} disabled={cam.zoom >= MAX_ZOOM}>
            +
          </button>
          <button type="button" className={ctl} aria-label="Pan west" onClick={() => panBy(-0.3, 0)}>
            ←
          </button>
          <button type="button" className={ctl} aria-label="Pan north" onClick={() => panBy(0, 0.3)}>
            ↑
          </button>
          <button type="button" className={ctl} aria-label="Pan south" onClick={() => panBy(0, -0.3)}>
            ↓
          </button>
          <button type="button" className={ctl} aria-label="Pan east" onClick={() => panBy(0.3, 0)}>
            →
          </button>
          <button
            type="button"
            className={ctl}
            aria-label="Show the whole map"
            onClick={() => setUi((u) => ({ ...u, camera: HOME, marker: null }))}
          >
            <svg viewBox="0 0 16 16" className="size-4" aria-hidden="true">
              <path d="M2 6V2h4M10 2h4v4M14 10v4h-4M6 14H2v-4" fill="none" stroke="currentColor" strokeWidth="1.8" />
            </svg>
          </button>
        </div>

        <div
          ref={frameRef}
          role="group"
          aria-label="Map"
          className="relative aspect-square w-full touch-pan-y overflow-clip rounded-2xl border border-line bg-[#1c2a30] select-none"
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={onPointerEnd}
          onPointerCancel={onPointerEnd}
        >
          <svg
            viewBox={`${proj.left} ${-proj.top} ${proj.span} ${proj.span}`}
            preserveAspectRatio="none"
            className="absolute inset-0 block size-full"
            aria-hidden="true"
          >
            {LAND_POINTS ? (
              <polygon points={LAND_POINTS} fill="#2f2a24" />
            ) : (
              <rect x={WORLD.minX} y={-WORLD.maxY} width={W} height={WORLD.maxY - WORLD.minY} fill="#2f2a24" />
            )}
            {REGION_POLYS.map((r) => (
              <polygon
                key={r.id}
                points={r.points}
                fill={REGION_FILL[r.region] ?? '#2f2a24'}
                stroke="#5b524c"
                strokeWidth={1}
                strokeDasharray="4 3"
                vectorEffect="non-scaling-stroke"
              />
            ))}
            {RIVER_LINES.map((r) => (
              <polyline
                key={r.id}
                points={r.points}
                fill="none"
                stroke="#2f5566"
                strokeWidth={Math.max(1.5, r.width * proj.scale)}
                strokeLinejoin="round"
                strokeLinecap="round"
                vectorEffect="non-scaling-stroke"
              />
            ))}
            {LAKE_POLYS.map((l) => (
              <polygon key={l.id} points={l.points} fill="#2a4552" />
            ))}
            {placed.regions.map((r) => (
              <text
                key={r.region}
                x={r.x}
                y={-r.y}
                fontSize={px(REGION_FONT)}
                textAnchor="middle"
                fill="#aba197"
                fontWeight="700"
                letterSpacing={px(2)}
              >
                {REGION_NAME[r.region].toUpperCase()}
              </text>
            ))}
            {placed.places.map(({ place, fontPx }) => (
              <g key={place.id}>
                {place.kind !== 'area' && <circle cx={place.x} cy={-place.y} r={px(2.5)} fill="#efe9df" />}
                <text
                  x={place.x}
                  y={-place.y - px(5)}
                  fontSize={px(fontPx)}
                  textAnchor="middle"
                  fill={place.kind === 'area' ? '#aba197' : '#efe9df'}
                  fontStyle={place.kind === 'area' ? 'italic' : undefined}
                  stroke="#0e0c0b"
                  strokeWidth={px(3)}
                  paintOrder="stroke"
                >
                  {place.name}
                </text>
              </g>
            ))}
            {ui.marker && (
              <circle
                cx={ui.marker.x}
                cy={-ui.marker.y}
                r={px(16)}
                fill="none"
                stroke="#d01f2f"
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
            const name = single
              ? `${pinLabel(first)}, ${LAYER_LABEL[first.layer]}`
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
                  className={`flex items-center justify-center rounded-full border-2 text-xs font-bold shadow ${
                    LAYER_STYLE[first.layer]
                  } ${active ? 'border-white' : 'border-bg'} ${single ? 'size-5' : 'size-7'}`}
                  aria-hidden="true"
                >
                  {single ? '' : c.pins.length > 99 ? '99+' : c.pins.length}
                </span>
              </button>
            );
          })}
        </div>
        <p className="text-sm text-mute">
          {shown.length === 0
            ? 'Nothing left to show with these layers. Everything here is done, or still locked.'
            : `${plural(shown.length, 'pin')} for things not done yet. Drag sideways or pinch to move; swipe up and down to scroll the page. Positions are approximate.`}
        </p>
      </div>

      {drawer.length > 0 && (
        <Card>
          <div className="mb-2 flex items-start justify-between gap-2">
            <h2 className="font-display text-xl leading-tight">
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

      <Card>
        <h2 className="mb-2 font-display text-xl">Layers</h2>
        <div className="flex flex-wrap gap-2">
          {PIN_LAYERS.map((l) => {
            const on = layerSet.has(l.id);
            return (
              <button
                key={l.id}
                type="button"
                aria-pressed={on}
                onClick={() => toggleLayer(l.id)}
                className={`tap inline-flex items-center gap-2 rounded-xl border px-3 text-sm font-semibold ${
                  on ? 'border-ink/40 bg-card-hi text-ink' : 'border-line text-mute'
                }`}
              >
                <span className={`size-3 rounded-full ${LAYER_STYLE[l.id]} ${on ? '' : 'opacity-40'}`} aria-hidden="true" />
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
        onShow={(pins) => {
          const x = pins.reduce((n, p) => n + p.x, 0) / pins.length;
          const y = pins.reduce((n, p) => n + p.y, 0) / pins.length;
          setUi((u) => ({
            ...u,
            camera: clampCamera({ cx: x, cy: y, zoom: Math.max(u.camera.zoom, 3) }),
            marker: null,
            selected: null,
          }));
          frameRef.current?.scrollIntoView?.({ block: 'start', behavior: 'smooth' });
        }}
      />

      <PinList pins={shown} pinLabel={pinLabel} companion={companion} actions={actions} />
    </div>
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
      <h2 className="font-display text-xl">Route bundler</h2>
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
            <li key={b.region} className="rounded-xl border border-line bg-card-hi">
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
                    {busiest ? ` · busiest: ${busiest.place} (${busiest.pins.length})` : ''}
                  </span>
                </span>
                <span className="rounded-full bg-brass px-2 text-sm font-bold tabular-nums text-bg">{b.count}</span>
              </button>
              {isOpen && (
                <div className="flex flex-col gap-3 px-3 pb-3">
                  {b.places.map((pl) => (
                    <section key={pl.place} aria-label={pl.place}>
                      <div className="flex items-center gap-2">
                        <h3 className="min-w-0 flex-1 text-xs font-bold tracking-wide break-words text-mute uppercase">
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
              <h3 className="mt-2 mb-1 text-xs font-bold tracking-wide text-mute uppercase">{l.label}</h3>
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
        <span className="text-xs font-bold tracking-wide text-mute uppercase">{LAYER_LABEL[pin.layer]}</span>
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
