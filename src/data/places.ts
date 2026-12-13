/**
 * Gazetteer for the offline map: every named place a data module may pin
 * something to, in game-world units (x grows east, y grows north; about one
 * unit per metre, the system the RedM and modding communities use). Data
 * modules refer to places by id (`Spot.place`) and may nudge a pin a short way
 * from it, so coordinates live in exactly one file.
 *
 * How the positions were found:
 *  - Most come from the game's own data: the centre of a town or district
 *    zone, or the building that marks a farm, cabin or camp. These carry no
 *    comment.
 *  - `// medium confidence: one source` marks a place pinned by a single
 *    source, or by a building whose data name only suggests the place.
 *  - `// estimated` marks a place we could only place from written
 *    descriptions of where it lies relative to its neighbours. Treat these as
 *    "somewhere about here".
 *  - Labels such as "Kamassa River (marsh)" or "Blackwater lakeside" are our
 *    own handles for a stretch of a river or shore, not names the game uses.
 *
 * The map's outlines (land, states, districts, water, railways) live in
 * src/data/mapGeometry.ts, generated from the game's own zone and track data.
 * Nothing is traced from map artwork.
 *
 * Sources (read 12-12-2026):
 *  - Game zone outlines (states, districts, towns, lakes, rivers, creeks) from
 *    the game's map zones, published as data by FiveMAD:
 *      https://fivemad.com/data/rdr3/zones.json
 *  - Placed buildings and map chunks (barns, cabins, shacks, stations), which
 *    pin down farms, camps and homesteads:
 *      https://fivemad.com/data/rdr3/interiors.json
 *      https://fivemad.com/data/rdr3/imaps.json
 *      https://fivemad.com/data/rdr3/trains.json
 *  - The game's own text, for spellings and for which district a place is in:
 *      https://fivemad.com/api/redm/text
 *  - Coordinate pickers and teleport lists used by the RedM and modding
 *    communities (towns, stations, landmarks):
 *      https://redm.fivemad.com/docs/tools/coords-picker
 *      https://redm.fivemad.com/redm/docs/tools/map.md
 *      https://forum.cfx.re/t/redm-vorp-cy-adminmenu-professional-administration-management-system/5377515
 *      https://www.rdr2mods.com/wiki/pages/list-of-rdr2-teleports/
 *      https://pastebin.com/raw/YRdi3fRK (a copy of the list above)
 *  - Written descriptions of where places lie relative to each other:
 *      https://reddead.fandom.com/wiki/Ewing_Basin
 *      https://reddead.fandom.com/wiki/Mount_Hagen
 *      https://reddead.fandom.com/wiki/Lake_Isabella
 *      https://reddead.fandom.com/wiki/Chez_Porter
 *      https://reddead.fandom.com/wiki/Window_Rock
 *      https://reddead.fandom.com/wiki/Dormin_Crest
 *      https://reddead.fandom.com/wiki/Flattened_Cabin
 *      https://reddead.fandom.com/wiki/O%27Creagh%27s_Run
 *      https://reddead.fandom.com/wiki/Witches_Cauldron
 *      https://reddead.fandom.com/wiki/Fort_Wallace
 *      https://reddead.fandom.com/wiki/Cumberland_Forest
 *      https://reddead.fandom.com/wiki/Horseshoe_Overlook
 *      https://reddead.fandom.com/wiki/Castor%27s_Ridge
 *      https://reddead.fandom.com/wiki/Clingman
 *      https://reddead.fandom.com/wiki/Osman_Grove
 *      https://reddead.fandom.com/wiki/Van_Horn_Trading_Post
 *      https://reddead.fandom.com/wiki/Aberdeen_Pig_Farm
 *      https://reddead.fandom.com/wiki/Dixon_Crossing
 *
 * Rules:
 *  - `id` is permanent once used by a data module (tests check every reference).
 *  - Only places on the main map. Nothing that only appears later in the story
 *    and is not on the in-game map from the start.
 *  - British English for descriptions; place names as the game spells them
 *    (the game writes "Catfish Jacksons", "Compsons Stead", "Coots Chapel" and
 *    "Thieves Landing" without apostrophes).
 *  - Every place lies on the land and inside its own state, as the game's own
 *    zones draw them (src/data/mapGeometry.ts; places.geometry.test.ts checks).
 */

export const REGIONS = ['ambarino', 'new-hanover', 'lemoyne', 'west-elizabeth', 'new-austin'] as const;
export type Region = (typeof REGIONS)[number];

export const REGION_NAME: Readonly<Record<Region, string>> = Object.freeze({
  ambarino: 'Ambarino',
  'new-hanover': 'New Hanover',
  lemoyne: 'Lemoyne',
  'west-elizabeth': 'West Elizabeth',
  'new-austin': 'New Austin',
});

/** town: always labelled; site: labelled when zoomed in; area: a district name, drawn faintly. */
export type PlaceKind = 'town' | 'site' | 'area';

export interface Place {
  readonly id: string;
  readonly name: string;
  readonly region: Region;
  readonly kind: PlaceKind;
  readonly x: number;
  readonly y: number;
}

/** World rectangle the map shows: LAND plus a small margin of sea. */
export const WORLD = Object.freeze({ minX: -7100, maxX: 4000, minY: -4350, maxY: 3600 });


const p = (id: string, name: string, region: Region, kind: PlaceKind, x: number, y: number): Place =>
  Object.freeze({ id, name, region, kind, x, y });

export const PLACES: readonly Place[] = Object.freeze([
  // --- Ambarino --------------------------------------------------------------
  p('grizzlies-west', 'Grizzlies West', 'ambarino', 'area', -1460, 2040),
  p('grizzlies-east', 'Grizzlies East', 'ambarino', 'area', 1250, 1900),
  p('colter', 'Colter', 'ambarino', 'site', -1330, 2430),
  p('mount-hagen', 'Mount Hagen', 'ambarino', 'site', -1504, 1247), // medium confidence: one source
  p('barrow-lagoon', 'Barrow Lagoon', 'ambarino', 'site', -985, 1615),
  p('lake-isabella', 'Lake Isabella', 'ambarino', 'site', -1790, 1680),
  p('cairn-lake', 'Cairn Lake', 'ambarino', 'site', -982, 2219),
  p('calumet-ravine', 'Calumet Ravine', 'ambarino', 'site', 716, 2259),
  p('chez-porter', 'Chez Porter', 'ambarino', 'site', -404, 1730),
  p('spider-gorge', 'Spider Gorge', 'ambarino', 'site', -1400, 2750),
  p('glacier', 'Glacier', 'ambarino', 'site', -1650, 3050), // estimated
  p('dormin-crest', 'Dormin Crest', 'ambarino', 'site', -1990, 2160), // medium confidence: one source
  p('wapiti', 'Wapiti', 'ambarino', 'site', 450, 2225),
  p('cotorra-springs', 'Cotorra Springs', 'ambarino', 'site', 183, 1875),
  p('donner-falls', 'Donner Falls', 'ambarino', 'site', -1100, 2450), // estimated
  p('window-rock', 'Window Rock', 'ambarino', 'site', -160, 1560), // estimated
  p('millesani-claim', 'Millesani Claim', 'ambarino', 'site', -1415, 1174),
  p('ocreaghs-run', "O'Creagh's Run", 'ambarino', 'site', 1620, 1440),
  p('moonstone-pond', 'Moonstone Pond', 'ambarino', 'site', 1263, 1194),
  p('bacchus-bridge', 'Bacchus Bridge', 'ambarino', 'site', 904, 1732), // medium confidence: one source
  p('dakota-river-north', 'Dakota River (north)', 'ambarino', 'site', -330, 1420), // estimated
  p('witchs-cauldron', 'Witches Cauldron', 'ambarino', 'site', 1450, 1650), // estimated
  p('cattail-pond', 'Cattail Pond', 'ambarino', 'site', -1044, 805),
  p('ewing-basin', 'Ewing Basin', 'ambarino', 'site', -2000, 1280), // estimated
  p('adler-ranch', 'Adler Ranch', 'ambarino', 'site', -555, 2703),
  p('cairn-lodge', 'Cairn Lodge', 'ambarino', 'site', -951, 2173), // medium confidence: one source
  p('the-loft', 'The Loft', 'ambarino', 'site', 1944, 1956),
  p('veterans-homestead', "Veteran's Homestead", 'ambarino', 'site', 1701, 1511),
  p('flattened-cabin', 'Flattened Cabin', 'ambarino', 'site', 1266, 1150), // medium confidence: one source
  p('whinyard-strait', 'Whinyard Strait', 'ambarino', 'site', -151, 1719),
  p('deadboot-creek', 'Deadboot Creek', 'ambarino', 'site', -1845, 2110),
  p('beartooth-beck', 'Beartooth Beck', 'ambarino', 'site', -1286, 1271),
  p('three-sisters', 'Three Sisters', 'ambarino', 'site', 1620, 1230), // estimated
  // --- New Hanover -----------------------------------------------------------
  p('heartlands', 'The Heartlands', 'new-hanover', 'area', 600, 170),
  p('cumberland-forest', 'Cumberland Forest', 'new-hanover', 'area', 300, 1250),
  p('roanoke-ridge', 'Roanoke Ridge', 'new-hanover', 'area', 2400, 1500),
  p('valentine', 'Valentine', 'new-hanover', 'town', -281, 793),
  p('annesburg', 'Annesburg', 'new-hanover', 'town', 2930, 1310),
  p('van-horn', 'Van Horn Trading Post', 'new-hanover', 'town', 2960, 530),
  p('fort-wallace', 'Fort Wallace', 'new-hanover', 'site', 347, 1492), // medium confidence: one source
  p('brandywine-drop', 'Brandywine Drop', 'new-hanover', 'site', 2350, 1700), // estimated
  p('bacchus-station', 'Bacchus Station', 'new-hanover', 'site', 571, 1710),
  p('horseshoe-overlook', 'Horseshoe Overlook', 'new-hanover', 'site', -150, 540), // estimated
  p('emerald-ranch', 'Emerald Ranch', 'new-hanover', 'site', 1427, 340),
  p('emerald-station', 'Emerald Station', 'new-hanover', 'site', 1529, 396),
  p('flatneck-station', 'Flatneck Station', 'new-hanover', 'site', -323, -341),
  p('heartland-oil-fields', 'Heartland Oil Fields', 'new-hanover', 'site', 930, 960), // medium confidence: one source
  p('heartland-overflow', 'Heartland Overflow', 'new-hanover', 'site', 1300, 560),
  // estimated: "south and slightly west of Valentine", a short ride north of Máximo's bluff on the Dakota
  // (https://reddead.fandom.com/wiki/Caliban%27s_Seat, https://reddead.fandom.com/wiki/All_That_Glitters),
  // "to the south of Valentine" (https://www.ign.com/wikis/red-dead-redemption-2/Jack_Hall_Gang_Treasure_Map_1).
  p('calibans-seat', "Caliban's Seat", 'new-hanover', 'site', -360, 180),
  p('downes-ranch', 'Downes Ranch', 'new-hanover', 'site', -840, 345),
  p('six-point-cabin', 'Six Point Cabin', 'new-hanover', 'site', -62, 1238),
  p('cumberland-falls', 'Cumberland Falls', 'new-hanover', 'site', -175, 1275), // estimated
  p('limpany', 'Limpany', 'new-hanover', 'site', 60, -300), // estimated
  p('larned-sod', 'Larned Sod', 'new-hanover', 'site', 902, 260),
  p('chadwick-farm', 'Chadwick Farm', 'new-hanover', 'site', 1100, 750), // estimated
  p('elysian-pool', 'Elysian Pool', 'new-hanover', 'site', 2385, 940),
  p('butcher-creek', 'Butcher Creek', 'new-hanover', 'site', 2538, 783),
  p('beaver-hollow', 'Beaver Hollow', 'new-hanover', 'site', 2305, 1400),
  p('doverhill', 'Doverhill', 'new-hanover', 'site', 2515, 2290),
  p('annesburg-mine', 'Annesburg coal mine', 'new-hanover', 'site', 2810, 1350), // medium confidence: one source
  p('kamassa-river-north', 'Kamassa River (Roanoke)', 'new-hanover', 'site', 2260, 1900), // estimated
  p('dakota-river-crossing', 'Dakota River crossing', 'new-hanover', 'site', -690, 600), // estimated
  p('fort-brennand', 'Fort Brennand', 'new-hanover', 'site', 2450, 285), // medium confidence: one source
  p('macleans-house', "Maclean's House", 'new-hanover', 'site', 2150, 1150), // estimated
  p('bards-crossing', "Bard's Crossing", 'new-hanover', 'site', 1600, 190), // estimated
  p('abandoned-trading-post', 'Abandoned Trading Post', 'new-hanover', 'site', 2450, 2100), // medium confidence: one source
  p('carmody-dell', 'Carmody Dell', 'new-hanover', 'site', 792, 878),
  p('castors-ridge', "Castor's Ridge", 'new-hanover', 'site', -444, 497), // medium confidence: one source
  p('central-union-camp', 'Central Union Railroad Camp', 'new-hanover', 'site', 2048, 783), // medium confidence: one source
  p('cornwall-kerosene-tar', 'Cornwall Kerosene & Tar', 'new-hanover', 'site', 500, 650),
  p('grangers-hoggery', "Granger's Hoggery", 'new-hanover', 'site', -68, -397),
  p('heartlands-trading-post', 'Trading Post', 'new-hanover', 'site', 191, -412),
  p('luckys-cabin', "Lucky's Cabin", 'new-hanover', 'site', -614, 527),
  p('meteor-house', 'Meteor House', 'new-hanover', 'site', 2476, 2000),
  p('van-horn-mansion', 'Van Horn Mansion', 'new-hanover', 'site', 2824, 274),
  p('willards-rest', "Willard's Rest", 'new-hanover', 'site', 2980, 2195),
  p('valentine-station', 'Valentine Station', 'new-hanover', 'site', -160, 645),
  p('annesburg-station', 'Annesburg Station', 'new-hanover', 'site', 2978, 1344),
  p('clingman', 'Clingman', 'new-hanover', 'site', 2014, 616), // medium confidence: one source
  p('osman-grove', 'Osman Grove', 'new-hanover', 'site', 1700, 330), // estimated
  p('fire-lookout-tower', 'Fire Lookout Tower', 'new-hanover', 'site', 2010, 820), // estimated
  // --- Lemoyne ---------------------------------------------------------------
  p('scarlett-meadows', 'Scarlett Meadows', 'lemoyne', 'area', 900, -1100),
  p('bayou-nwa', 'Bayou Nwa', 'lemoyne', 'area', 2150, -750),
  p('bluewater-marsh', 'Bluewater Marsh', 'lemoyne', 'area', 2620, -425),
  p('saint-denis', 'Saint Denis', 'lemoyne', 'town', 2632, -1312),
  p('rhodes', 'Rhodes', 'lemoyne', 'town', 1320, -1300),
  p('mattock-pond', 'Mattock Pond', 'lemoyne', 'site', 1290, -940),
  p('dewberry-creek', 'Dewberry Creek', 'lemoyne', 'site', 823, -390),
  p('catfish-jacksons', 'Catfish Jacksons', 'lemoyne', 'site', 1326, -2282),
  p('saint-denis-docks', 'Saint Denis docks', 'lemoyne', 'site', 2850, -1250), // medium confidence: one source
  p('saint-denis-station', 'Saint Denis station', 'lemoyne', 'site', 2752, -1437),
  p('lagras', 'Lagras', 'lemoyne', 'site', 2105, -610),
  p('lakay', 'Lakay', 'lemoyne', 'site', 2255, -770),
  p('shady-belle', 'Shady Belle', 'lemoyne', 'site', 1897, -1863),
  p('braithwaite-manor', 'Braithwaite Manor', 'lemoyne', 'site', 1010, -1780),
  p('caliga-hall', 'Caliga Hall', 'lemoyne', 'site', 1874, -1346),
  p('clemens-point', 'Clemens Point', 'lemoyne', 'site', 720, -840),
  p('clemens-cove', 'Clemens Cove', 'lemoyne', 'site', 560, -1050), // estimated
  p('bolger-glade', 'Bolger Glade', 'lemoyne', 'site', 1564, -1760), // medium confidence: one source
  p('lonnies-shack', "Lonnie's Shack", 'lemoyne', 'site', 1622, -363),
  p('pleasance', 'Pleasance', 'lemoyne', 'site', 1790, -280), // estimated
  p('southfield-flats', 'Southfield Flats', 'lemoyne', 'site', 1135, -1066),
  p('radleys-pasture', "Radley's Pasture", 'lemoyne', 'site', 1000, -1400), // estimated
  p('kamassa-river-south', 'Kamassa River (marsh)', 'lemoyne', 'site', 1950, -1000), // estimated
  p('lannahechee-river', 'Lannahechee River', 'lemoyne', 'site', 1190, -2240), // estimated
  p('sisika', 'Sisika Penitentiary', 'lemoyne', 'site', 3344, -613),
  p('flat-iron-lake', 'Flat Iron Lake', 'lemoyne', 'site', 300, -1500),
  p('hagen-orchards', 'Hagen Orchards', 'lemoyne', 'site', 1050, -650), // estimated
  p('hill-haven-ranch', 'Hill Haven Ranch', 'lemoyne', 'site', 820, -1520), // estimated
  p('aberdeen-pig-farm', 'Aberdeen Pig Farm', 'lemoyne', 'site', 1795, -80),
  p('canebreak-manor', 'Canebreak Manor', 'lemoyne', 'site', 2498, -421),
  p('copperhead-landing', 'Copperhead Landing', 'lemoyne', 'site', 2882, -224),
  p('crawdad-willies', 'Crawdad Willies', 'lemoyne', 'site', 2093, -1816),
  p('compsons-stead', 'Compsons Stead', 'lemoyne', 'site', 1250, -420),
  p('eris-field', 'Eris Field', 'lemoyne', 'site', 1410, -572),
  p('macombs-end', "Macomb's End", 'lemoyne', 'site', 1878, -750), // medium confidence: one source
  p('merkins-waller', 'Merkins Waller', 'lemoyne', 'site', 1854, -538),
  p('old-greenbank-mill', 'Old Greenbank Mill', 'lemoyne', 'site', 738, -462), // medium confidence: one source
  p('radleys-house', "Radley's House", 'lemoyne', 'site', 1114, -1301),
  p('ringneck-creek', 'Ringneck Creek', 'lemoyne', 'site', 1308, -648),
  p('rhodes-station', 'Rhodes Station', 'lemoyne', 'site', 1307, -1383),
  // --- West Elizabeth --------------------------------------------------------
  p('big-valley', 'Big Valley', 'west-elizabeth', 'area', -2183, -2),
  p('great-plains', 'Great Plains', 'west-elizabeth', 'area', -1100, -1650),
  p('tall-trees', 'Tall Trees', 'west-elizabeth', 'area', -2300, -1300),
  p('blackwater', 'Blackwater', 'west-elizabeth', 'town', -813, -1324),
  p('strawberry', 'Strawberry', 'west-elizabeth', 'town', -1791, -386),
  p('beryls-dream', "Beryl's Dream", 'west-elizabeth', 'site', -2150, -60), // estimated
  p('painted-sky', 'Painted Sky', 'west-elizabeth', 'site', -620, -38), // medium confidence: one source
  p('riggs-station', 'Riggs Station', 'west-elizabeth', 'site', -1080, -590),
  p('wallace-station', 'Wallace Station', 'west-elizabeth', 'site', -1310, 400),
  p('mount-shann', 'Mount Shann', 'west-elizabeth', 'site', -2000, -100), // estimated
  p('owanjila', 'Owanjila', 'west-elizabeth', 'site', -2440, -415),
  p('hanging-dog-ranch', 'Hanging Dog Ranch', 'west-elizabeth', 'site', -2214, 734),
  p('watsons-cabin', "Watson's Cabin", 'west-elizabeth', 'site', -1818, 650),
  p('little-creek-river', 'Little Creek River', 'west-elizabeth', 'site', -2300, 800), // estimated
  p('bear-claw', 'Bear Claw', 'west-elizabeth', 'site', -1980, -1760), // estimated
  p('manzanita-post', 'Manzanita Post', 'west-elizabeth', 'site', -1975, -1610),
  p('pacific-union-camp', 'Pacific Union Railroad Camp', 'west-elizabeth', 'site', -1960, -1840), // medium confidence: one source
  p('aurora-basin', 'Aurora Basin', 'west-elizabeth', 'site', -2560, -1470),
  p('cochinay', 'Cochinay', 'west-elizabeth', 'site', -2300, -1100), // estimated
  p('beechers-hope', "Beecher's Hope", 'west-elizabeth', 'site', -1625, -1385),
  p('quakers-cove', "Quaker's Cove", 'west-elizabeth', 'site', -1184, -1941),
  p('blackwater-lakeside', 'Blackwater lakeside', 'west-elizabeth', 'site', -700, -1450), // estimated
  p('flat-iron-west', 'Flat Iron Lake (west shore)', 'west-elizabeth', 'site', -500, -1700), // estimated
  p('blackbone-forest', 'Black Bone Forest', 'west-elizabeth', 'site', -2480, 20), // estimated
  p('appleseed-timber', 'Appleseed Timber Company', 'west-elizabeth', 'site', -1434, -218),
  p('broken-tree', 'Broken Tree', 'west-elizabeth', 'site', -1385, -1382),
  p('fort-riggs', 'Fort Riggs Holding Camp', 'west-elizabeth', 'site', -1584, -910), // medium confidence: one source
  p('hawks-eye-creek', "Hawk's Eye Creek", 'west-elizabeth', 'site', -1708, -482),
  p('lone-mule-stead', 'Lone Mule Stead', 'west-elizabeth', 'site', -857, -749),
  p('montos-rest', "Monto's Rest", 'west-elizabeth', 'site', -1389, -235),
  p('pronghorn-ranch', 'Pronghorn Ranch', 'west-elizabeth', 'site', -2558, 403),
  p('swadbass-point', 'Swadbass Point', 'west-elizabeth', 'site', -2573, -1372),
  p('tanners-reach', "Tanner's Reach", 'west-elizabeth', 'site', -2376, -1590),
  p('taxidermist-house', 'Taxidermist House', 'west-elizabeth', 'site', -1681, -338),
  p('upper-montana-river', 'Upper Montana River', 'west-elizabeth', 'site', -2004, -1058),
  p('owanjila-dam', 'Owanjila Dam', 'west-elizabeth', 'site', -2380, -560), // estimated
  p('lower-montana-river', 'Lower Montana River', 'west-elizabeth', 'site', -1900, -1800), // estimated
  // --- New Austin ------------------------------------------------------------
  p('hennigans-stead', "Hennigan's Stead", 'new-austin', 'area', -2300, -2600),
  p('cholla-springs', 'Cholla Springs', 'new-austin', 'area', -4089, -2714),
  p('rio-bravo', 'Rio Bravo', 'new-austin', 'area', -4374, -3643),
  p('gaptooth-ridge', 'Gaptooth Ridge', 'new-austin', 'area', -5900, -2700),
  p('armadillo', 'Armadillo', 'new-austin', 'town', -3685, -2623),
  p('tumbleweed', 'Tumbleweed', 'new-austin', 'town', -5512, -2950),
  p('dixon-crossing', 'Dixon Crossing', 'new-austin', 'site', -1400, -2130), // estimated
  p('thieves-landing', 'Thieves Landing', 'new-austin', 'site', -1410, -2240),
  p('lake-don-julio', 'Lake Don Julio', 'new-austin', 'site', -3337, -3246),
  p('macfarlanes-ranch', "MacFarlane's Ranch", 'new-austin', 'site', -2390, -2385),
  p('benedict-point', 'Benedict Point', 'new-austin', 'site', -5235, -3480),
  p('fort-mercer', 'Fort Mercer', 'new-austin', 'site', -4217, -3458),
  p('rathskeller-fork', 'Rathskeller Fork', 'new-austin', 'site', -5194, -2123),
  p('gaptooth-breach', 'Gaptooth Breach', 'new-austin', 'site', -5929, -3148),
  p('plainview', 'Plainview', 'new-austin', 'site', -4689, -3745),
  p('twin-rocks', 'Twin Rocks', 'new-austin', 'site', -3954, -2135),
  p('solomons-folly', "Solomon's Folly", 'new-austin', 'site', -5408, -3656),
  p('pikes-basin', "Pike's Basin", 'new-austin', 'site', -2150, -2950), // estimated
  p('ridgewood-farm', 'Ridgewood Farm', 'new-austin', 'site', -4798, -2703),
  p('rileys-charge', "Riley's Charge", 'new-austin', 'site', -3854, -3172),
  p('cueva-seca', 'Cueva Seca', 'new-austin', 'site', -3500, -2250), // estimated
  p('mercer-station', 'Mercer Station', 'new-austin', 'site', -4365, -3084),
  p('silent-stead', 'Silent Stead', 'new-austin', 'site', -5550, -2394),
  p('stillwater-creek', 'Stillwater Creek', 'new-austin', 'site', -1811, -2337),
  p('repentance', 'Repentance', 'new-austin', 'site', -3900, -3700), // estimated
  p('coots-chapel', 'Coots Chapel', 'new-austin', 'site', -3365, -2796),
  p('jorges-gap', "Jorge's Gap", 'new-austin', 'site', -3100, -3050), // estimated
  p('scratching-post', 'Scratching Post', 'new-austin', 'site', -5844, -3738),
  p('benedict-pass', 'Benedict Pass', 'new-austin', 'site', -5058, -3130),
  p('brittlebrush-trawl', 'Brittlebrush Trawl', 'new-austin', 'site', -1990, -3136),
  p('greenhollow', 'Greenhollow', 'new-austin', 'site', -2771, -3210),
  p('oddfellows-rest', "Oddfellow's Rest", 'new-austin', 'site', -4444, -2689),
  p('pleasance-house', 'Pleasance House', 'new-austin', 'site', -4344, -2433),
  p('rio-del-lobo-rock', 'Rio del Lobo Rock', 'new-austin', 'site', -3484, -3469), // medium confidence: one source
  p('two-crows', 'Two Crows', 'new-austin', 'site', -3830, -2990),
  p('venters-place', "Venter's Place", 'new-austin', 'site', -3552, -3010),
  p('sea-of-coronado', 'Sea of Coronado', 'new-austin', 'site', -6480, -3650),
  p('san-luis-river', 'San Luis River', 'new-austin', 'site', -3000, -3500), // estimated
] satisfies readonly Place[]);

export type PlaceId = (typeof PLACES)[number]['id'];

export const PLACE_BY_ID: ReadonlyMap<string, Place> = new Map(PLACES.map((pl) => [pl.id, pl]));

/** A pin position: a gazetteer place, optionally nudged (east, north) in world units. */
export interface Spot {
  readonly place: string;
  readonly nudge?: readonly [east: number, north: number];
}

export function spotXY(spot: Spot): { x: number; y: number } {
  const place = PLACE_BY_ID.get(spot.place);
  if (!place) throw new RangeError(`Unknown place "${spot.place}"`);
  return { x: place.x + (spot.nudge?.[0] ?? 0), y: place.y + (spot.nudge?.[1] ?? 0) };
}
