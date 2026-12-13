#!/usr/bin/env python3
"""
Builds src/data/mapGeometry.ts from the game's own map data.

    python3 scripts/build-map-geometry.py zones.json trains.json > src/data/mapGeometry.ts

Inputs are the two data files FiveMAD publishes from the game (download them
first; this script never touches the network):
    https://fivemad.com/data/rdr3/zones.json   (mapzones.meta)
    https://fivemad.com/data/rdr3/trains.json  (traintracks.xml)

Needs shapely (pip install shapely). Output is deterministic for the same input.
"""
import json
import sys

from shapely.geometry import LineString, Polygon, box
from shapely.ops import linemerge, polylabel, unary_union

ZONES = json.load(open(sys.argv[1]))
TRAINS = json.load(open(sys.argv[2]))
BY_NAME = {z['name']: z for z in ZONES['zones']}

# Metres a simplified outline may stray from the game's. Small enough that a
# lake keeps its shape at full zoom, large enough to keep the file small.
TOLERANCE = {'land': 10, 'state': 10, 'district': 12, 'water': 8, 'rail': 10}
# Anything smaller than this many square metres is dropped (slivers left by clipping).
MIN_AREA = 1500

# The game splits West Elizabeth into an upper and a lower zone as well, and
# the plain one misses the shore around Aurora Basin: take all three.
STATES = [
    ('ambarino', ['Ambarino']),
    ('new-hanover', ['NewHanover']),
    ('lemoyne', ['Lemoyne']),
    ('west-elizabeth', ['WestElizabeth', 'LowerWestElizabeth', 'UpperWestElizabeth']),
    ('new-austin', ['NewAustin']),
]
# The rectangle the map shows (WORLD in src/data/places.ts): water beyond it is cut off.
WORLD = box(-7100, -4350, 4000, 3600)
DISTRICTS = {
    'GrizzliesWest': 'mountains', 'GrizzliesEast': 'mountains',
    'bigvalley': 'forest', 'Cumberland': 'forest', 'roanoke': 'forest', 'TallTrees': 'forest',
    'Heartlands': 'plains', 'greatPlains': 'plains', 'scarlettMeadows': 'plains', 'HennigansStead': 'plains',
    'BayouNwa': 'swamp', 'BluewaterMarsh': 'swamp',
    'ChollaSprings': 'desert', 'GaptoothRidge': 'desert', 'RioBravo': 'desert',
}
# The game's labels, where they differ from how the in-game map names the place.
DISTRICT_NAME = {'Cumberland': 'Cumberland Forest'}
WATER_KIND = {'LAKE': 'lake', 'POND': 'lake', 'RIVER': 'river', 'CREEK': 'river', 'SWAMP': 'swamp', 'OCEAN': 'sea'}
# Shown on the map with the game's spelling as the in-game map writes it.
WATER_NAME = {'WATER_O_CREAGHS_RUN': "O'Creagh's Run", 'WATER_HAWKS_EYE_CREEK': "Hawks Eye Creek", 'WATER_CATTIAL_POND': 'Cattail Pond'}
# Freight and passenger lines only: no trolleys, mine carts or the riverboat's route.
RAIL_SKIP = ('trolley', 'minecart', 'riverboat')


def state(names):
    return unary_union([zone(n) for n in names])


def zone(name):
    hulls = []
    for flat in BY_NAME[name]['hulls']:
        pts = list(zip(flat[0::2], flat[1::2]))
        if len(pts) >= 3:
            p = Polygon(pts)
            hulls.append(p if p.is_valid else p.buffer(0))
    return unary_union(hulls)


def rings(geom, tol):
    geom = geom.simplify(tol, preserve_topology=True)
    polys = [geom] if geom.geom_type == 'Polygon' else [g for g in getattr(geom, 'geoms', []) if g.geom_type == 'Polygon']
    out = []
    for p in sorted(polys, key=lambda p: -p.area):
        if p.area < MIN_AREA:
            continue
        for ring in [p.exterior, *p.interiors]:
            coords = list(ring.coords)[:-1]
            if len(coords) >= 3 and Polygon(coords).area >= MIN_AREA:
                out.append([v for x, y in coords for v in (round(x), round(y))])
    return out


def ts_rings(rs):
    return '[' + ', '.join('[' + ','.join(str(v) for v in r) + ']' for r in rs) + ']'


def kebab(s):
    s = s.lower().replace("'", '')
    return '-'.join(''.join(c if c.isalnum() else ' ' for c in s).split())


land = unary_union([state(names) for _, names in STATES])
lines = []
w = lines.append
w('/**')
w(' * Map geometry for the offline map, generated from the game\'s own data by')
w(' * scripts/build-map-geometry.py. Do not edit by hand: re-run the script.')
w(' *')
w(' * Sources (game files, published as data by FiveMAD; read 13-12-2026):')
w(' *   https://fivemad.com/data/rdr3/zones.json   mapzones.meta: states, districts, water')
w(' *   https://fivemad.com/data/rdr3/trains.json  traintracks.xml: railway track nodes')
w(' *')
w(' * Each zone\'s hulls are merged, districts are clipped to the land, and every')
w(' * outline is simplified to within about ten metres and rounded to the metre.')
w(' * Guarma and Nuevo Paraíso are left out. Nothing here is traced from map')
w(' * artwork. Rings are flat [x0, y0, x1, y1, …] lists in world units (x east,')
w(' * y north), closed implicitly; an area\'s rings are drawn even-odd, so a lake')
w(' * inside a district is a hole in it.')
w(' */')
w("import type { Region } from './places';")
w('')
w("export type Terrain = 'mountains' | 'forest' | 'plains' | 'swamp' | 'desert';")
w("export type WaterKind = 'lake' | 'river' | 'swamp' | 'sea';")
w('export type Ring = readonly number[];')
w('')
w('export interface Area {')
w('  readonly id: string;')
w('  readonly name: string;')
w('  readonly rings: readonly Ring[];')
w('}')
w('')
w(f"export const LAND: Area = {{ id: 'land', name: 'Land', rings: {ts_rings(rings(land, TOLERANCE['land']))} }};")
w('')
w('/** `label` is the point deepest inside the state, where its name is written. */')
w('export const STATES: readonly (Area & { readonly region: Region; readonly label: readonly [number, number] })[] = [')
for region, names in STATES:
    g = state(names).intersection(land)
    main = g if g.geom_type == 'Polygon' else max(g.geoms, key=lambda p: p.area)
    lx, ly = polylabel(main, tolerance=20).coords[0]
    w(f"  {{ id: '{region}', name: {json.dumps(BY_NAME[names[0]]['label'])}, region: '{region}', label: [{round(lx)}, {round(ly)}], rings: {ts_rings(rings(g, TOLERANCE['state']))} }},")
w('];')
w('')
w('/** Borders between neighbouring states, as lines: the coast is drawn by the land itself. */')
w('export const BORDERS: readonly { readonly id: string; readonly points: Ring }[] = [')
shapes = {region: state(names).intersection(land) for region, names in STATES}
n = 0
regions = [r for r, _ in STATES]
for i, a in enumerate(regions):
    for b in regions[i + 1:]:
        shared = shapes[a].boundary.intersection(shapes[b].buffer(6))
        if shared.is_empty:
            continue
        merged = linemerge(shared) if shared.geom_type == 'MultiLineString' else shared
        parts = [merged] if merged.geom_type == 'LineString' else [g for g in getattr(merged, 'geoms', []) if g.geom_type == 'LineString']
        for part in parts:
            if part.length < 60:
                continue
            coords = [v for x, y in part.simplify(TOLERANCE['state']).coords for v in (round(x), round(y))]
            n += 1
            w(f"  {{ id: 'border-{n}', points: [{','.join(str(v) for v in coords)}] }},")
w('];')
w('')
w('export const DISTRICTS: readonly (Area & { readonly terrain: Terrain })[] = [')
for name, terrain in DISTRICTS.items():
    label = DISTRICT_NAME.get(name, BY_NAME[name]['label'])
    w(f"  {{ id: '{kebab(label)}', name: {json.dumps(label)}, terrain: '{terrain}', rings: {ts_rings(rings(zone(name).intersection(land), TOLERANCE['district']))} }},")
w('];')
w('')
w('export const WATER: readonly (Area & { readonly kind: WaterKind })[] = [')
for z in ZONES['zones']:
    if z['type'] not in WATER_KIND or z['name'] in ('WATER_ARROYO_DE_LA_VIBORA',):
        continue
    g = zone(z['name']).intersection(WORLD)
    # Water reaching beyond the states is sea or a river mouth: keep it, it carves the coast.
    rs = rings(g, TOLERANCE['water'])
    if not rs:
        continue
    label = WATER_NAME.get(z['name'], z['label'])
    w(f"  {{ id: '{kebab(label)}', name: {json.dumps(label)}, kind: '{WATER_KIND[z['type']]}', rings: {ts_rings(rs)} }},")
w('];')
w('')
w('export const RAILWAYS: readonly { readonly id: string; readonly points: Ring }[] = [')
n = 0
for t in TRAINS['tracks']:
    if any(s in t['config'] for s in RAIL_SKIP):
        continue
    pts = list(zip(t['pts'][0::3], t['pts'][1::3]))
    if len(pts) < 2:
        continue
    line = LineString(pts + ([pts[0]] if t['closed'] else [])).simplify(TOLERANCE['rail'])
    coords = [v for x, y in line.coords for v in (round(x), round(y))]
    n += 1
    w(f"  {{ id: 'rail-{n}', points: [{','.join(str(v) for v in coords)}] }},")
w('];')
print('\n'.join(lines))
