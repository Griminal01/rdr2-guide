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
 * The geometry at the bottom (land, states, lakes, rivers) is stylised and
 * simplified from the game's zone outlines: good enough to show where a place
 * is, not for surveying. Nothing is traced from map artwork. Sisika
 * Penitentiary sits on an island; it is joined to the shore by a hairline so
 * that LAND stays one outline.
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
 *  - Every place lies inside LAND and inside its own region's shape
 *    (places.geometry.test.ts checks both).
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

// ---------------------------------------------------------------------------
// Map geometry (stylised, approximate; drawn by the map view). Points are
// [x, y] in the same world units as the places; rings are closed implicitly.
// ---------------------------------------------------------------------------

export type Point = readonly [x: number, y: number];

export interface Shape {
  readonly id: string;
  readonly name: string;
  readonly points: readonly Point[];
}

/** The playable landmass as one closed ring (126 points; the last point joins the first). */
export const LAND: Shape = {
  id: 'land',
  name: 'Land',
  points: [
    [-1205, -2481], [-1228, -2622], [-1455, -2723], [-1622, -2873], [-1770, -3080], [-1846, -3120], [-2139, -3175], [-2503, -3307],
    [-2824, -3350], [-2953, -3459], [-2980, -3612], [-3079, -3708], [-3400, -3720], [-3701, -3818], [-3834, -4015], [-3961, -4032],
    [-4222, -3909], [-4382, -3904], [-4536, -3946], [-5055, -4203], [-5183, -4206], [-5386, -4142], [-5717, -3958], [-5942, -3903],
    [-6340, -3938], [-6455, -3899], [-6967, -3467], [-6774, -2562], [-5137, -1960], [-3970, -1681], [-3259, -1701], [-2906, -1753],
    [-2843, -1731], [-2812, -1652], [-2839, -1426], [-2688, -1186], [-2554, -1125], [-2598, -959], [-2557, -867], [-2607, -771],
    [-3100, -591], [-3262, -311], [-3128, 510], [-3088, 1210], [-2662, 1298], [-2599, 1349], [-2594, 1413], [-2866, 2284],
    [-2578, 2866], [-1401, 3438], [-1173, 3043], [-1074, 3000], [-524, 3128], [-257, 2796], [-305, 2306], [-215, 2207],
    [-68, 2207], [155, 2270], [493, 2617], [975, 2492], [1062, 2215], [1204, 2190], [1399, 2369], [1607, 2323],
    [1785, 2174], [2149, 2225], [2322, 2283], [2466, 2536], [2889, 2536], [3290, 2468], [3841, 1713], [3684, 1469],
    [3357, 1493], [3108, 1450], [3084, 1313], [2832, 1106], [2877, 903], [3028, 766], [2970, 663], [2993, 419],
    [2946, 386], [2914, 210], [2823, 146], [2829, 4], [2988, -143], [2966, -294], [3247, -512], [3358, -474],
    [3478, -572], [3460, -691], [3385, -747], [3266, -729], [3222, -544], [2935, -320], [2737, -340], [2674, -529],
    [2675, -682], [2775, -892], [2884, -1021], [2915, -1243], [2776, -1464], [2356, -1516], [2199, -1492], [2049, -1627],
    [2199, -1785], [2162, -1902], [2013, -2002], [1855, -1997], [1733, -2099], [1650, -2082], [1381, -2305], [1157, -2307],
    [1076, -2147], [956, -2071], [837, -2094], [631, -2369], [497, -2306], [167, -2465], [-62, -2484], [-849, -2551],
    [-1043, -2451], [-1030, -2251], [-955, -2168], [-982, -2068], [-1099, -2028], [-1218, -2091],
  ],
};

/**
 * One polygon per state. Neighbours share their border points exactly, and
 * together the five tile LAND. Borders mostly follow rivers: the Dakota, the
 * Little Creek, the Kamassa and the Lower Montana / San Luis.
 */
export const REGION_SHAPES: readonly (Shape & { readonly region: Region })[] = [
  {
    id: 'ambarino',
    name: 'Ambarino',
    region: 'ambarino',
    points: [
      [-1042, 439], [-1195, 545], [-1367, 583], [-1380, 747], [-1488, 932], [-1963, 997], [-2095, 1052], [-2599, 1349],
      [-2594, 1413], [-2866, 2284], [-2578, 2866], [-1401, 3438], [-1173, 3043], [-1074, 3000], [-524, 3128], [-257, 2796],
      [-305, 2306], [-215, 2207], [-68, 2207], [155, 2270], [493, 2617], [975, 2492], [1062, 2215], [1204, 2190],
      [1399, 2369], [1607, 2323], [1785, 2174], [2149, 2225], [2118, 1864], [2054, 1772], [2122, 1702], [2061, 1455],
      [2041, 1046], [1813, 1019], [1603, 915], [1387, 881], [1018, 1016], [811, 1022], [847, 1353], [771, 1707],
      [621, 1869], [489, 1708], [269, 1530], [-41, 1549], [-77, 1443], [-246, 1397], [-278, 1326], [-231, 1184],
      [-476, 1053], [-499, 935], [-625, 908], [-724, 803], [-764, 557], [-969, 534],
    ],
  },
  {
    id: 'new-hanover',
    name: 'New Hanover',
    region: 'new-hanover',
    points: [
      [-22, -1051], [-222, -931], [-302, -811], [-382, -811], [-693, -581], [-804, -397], [-459, -127], [-393, 78],
      [-530, 203], [-695, 154], [-946, -53], [-1092, -64], [-1210, 131], [-1175, 273], [-1042, 439], [-969, 534],
      [-764, 557], [-724, 803], [-625, 908], [-499, 935], [-476, 1053], [-231, 1184], [-278, 1326], [-246, 1397],
      [-77, 1443], [-41, 1549], [269, 1530], [489, 1708], [621, 1869], [771, 1707], [847, 1353], [811, 1022],
      [1018, 1016], [1387, 881], [1603, 915], [1813, 1019], [2041, 1046], [2061, 1455], [2122, 1702], [2054, 1772],
      [2118, 1864], [2149, 2225], [2322, 2283], [2466, 2536], [2889, 2536], [3290, 2468], [3841, 1713], [3684, 1469],
      [3357, 1493], [3108, 1450], [3084, 1313], [2832, 1106], [2877, 903], [3028, 766], [2970, 663], [2993, 419],
      [2946, 386], [2914, 210], [2823, 146], [2673, 78], [2557, -94], [2339, -196], [2329, -285], [2237, -326],
      [2149, -257], [1989, -292], [1871, -186], [1812, -5], [1631, 121], [1348, 121], [796, -293], [736, -416],
      [551, -571], [514, -641], [548, -799], [258, -891], [178, -971], [58, -971],
    ],
  },
  {
    id: 'lemoyne',
    name: 'Lemoyne',
    region: 'lemoyne',
    points: [
      [-22, -1051], [58, -971], [178, -971], [258, -891], [548, -799], [514, -641], [551, -571], [736, -416],
      [796, -293], [1348, 121], [1631, 121], [1812, -5], [1871, -186], [1989, -292], [2149, -257], [2237, -326],
      [2329, -285], [2339, -196], [2557, -94], [2673, 78], [2823, 146], [2829, 4], [2988, -143], [2966, -294],
      [3247, -512], [3358, -474], [3478, -572], [3460, -691], [3385, -747], [3266, -729], [3222, -544], [2935, -320],
      [2737, -340], [2674, -529], [2675, -682], [2775, -892], [2884, -1021], [2915, -1243], [2776, -1464], [2356, -1516],
      [2199, -1492], [2049, -1627], [2199, -1785], [2162, -1902], [2013, -2002], [1855, -1997], [1733, -2099], [1650, -2082],
      [1381, -2305], [1157, -2307], [1076, -2147], [956, -2071], [837, -2094], [631, -2369], [497, -2306], [167, -2465],
      [-62, -2484], [-62, -2091], [-102, -2091], [-102, -1491], [-22, -1371],
    ],
  },
  {
    id: 'west-elizabeth',
    name: 'West Elizabeth',
    region: 'west-elizabeth',
    points: [
      [-62, -2484], [-849, -2551], [-1043, -2451], [-1030, -2251], [-955, -2168], [-982, -2068], [-1099, -2028], [-1218, -2091],
      [-1445, -2039], [-1580, -2049], [-1578, -2168], [-1813, -2253], [-2073, -2159], [-2222, -2030], [-2702, -1771], [-2843, -1731],
      [-2812, -1652], [-2839, -1426], [-2688, -1186], [-2554, -1125], [-2598, -959], [-2557, -867], [-2607, -771], [-3100, -591],
      [-3262, -311], [-3128, 510], [-3088, 1210], [-2662, 1298], [-2599, 1349], [-2095, 1052], [-1963, 997], [-1488, 932],
      [-1380, 747], [-1367, 583], [-1195, 545], [-1042, 439], [-1175, 273], [-1210, 131], [-1092, -64], [-946, -53],
      [-695, 154], [-530, 203], [-393, 78], [-459, -127], [-804, -397], [-693, -581], [-382, -811], [-302, -811],
      [-222, -931], [-22, -1051], [-22, -1371], [-102, -1491], [-102, -2091], [-62, -2091],
    ],
  },
  {
    id: 'new-austin',
    name: 'New Austin',
    region: 'new-austin',
    points: [
      [-2843, -1731], [-2702, -1771], [-2222, -2030], [-2073, -2159], [-1813, -2253], [-1578, -2168], [-1580, -2049], [-1445, -2039],
      [-1218, -2091], [-1205, -2481], [-1228, -2622], [-1455, -2723], [-1622, -2873], [-1770, -3080], [-1846, -3120], [-2139, -3175],
      [-2503, -3307], [-2824, -3350], [-2953, -3459], [-2980, -3612], [-3079, -3708], [-3400, -3720], [-3701, -3818], [-3834, -4015],
      [-3961, -4032], [-4222, -3909], [-4382, -3904], [-4536, -3946], [-5055, -4203], [-5183, -4206], [-5386, -4142], [-5717, -3958],
      [-5942, -3903], [-6340, -3938], [-6455, -3899], [-6967, -3467], [-6774, -2562], [-5137, -1960], [-3970, -1681], [-3259, -1701],
      [-2906, -1753],
    ],
  },
];

/** Lakes and ponds, drawn over LAND. Flat Iron Lake straddles West Elizabeth and Lemoyne. */
export const LAKES: readonly Shape[] = [
  {
    id: 'flat-iron-lake',
    name: 'Flat Iron Lake',
    points: [
      [498, -2281], [486, -2283], [160, -2440], [-844, -2525], [-1017, -2436], [-940, -2189], [-931, -2176], [-931, -2160],
      [-529, -1996], [-374, -1303], [-211, -1268], [-327, -924], [-554, -688], [335, -865], [191, -1062], [151, -1386],
      [447, -2086], [680, -2262], [623, -2338], [537, -2273], [511, -2285],
    ],
  },
  {
    id: 'lake-isabella',
    name: 'Lake Isabella',
    points: [
      [-1820, 1516], [-1786, 1618], [-1868, 1748], [-1956, 1748], [-1991, 1808], [-1880, 1850], [-1672, 1710], [-1623, 1630],
      [-1733, 1497],
    ],
  },
  {
    id: 'ocreaghs-run',
    name: "O'Creagh's Run",
    points: [
      [1537, 1332], [1522, 1538], [1581, 1569], [1672, 1562], [1684, 1553], [1669, 1543], [1659, 1528], [1656, 1511],
      [1659, 1494], [1676, 1474], [1688, 1468], [1702, 1466], [1702, 1444], [1735, 1392], [1683, 1316],
    ],
  },
  {
    id: 'owanjila',
    name: 'Owanjila',
    points: [
      [-2362, -519], [-2376, -515], [-2393, -517], [-2405, -523], [-2416, -534], [-2545, -513], [-2652, -396], [-2634, -336],
      [-2563, -296], [-2384, -312], [-2332, -383], [-2323, -465], [-2234, -471], [-2262, -512], [-2327, -499],
    ],
  },
  {
    id: 'lake-don-julio',
    name: 'Lake Don Julio',
    points: [
      [-3521, -3199], [-3447, -3129], [-3171, -3143], [-3153, -3193], [-3254, -3270], [-3271, -3357], [-3387, -3369],
    ],
  },
  {
    id: 'elysian-pool',
    name: 'Elysian Pool',
    points: [
      [2290, 892], [2291, 964], [2342, 1008], [2368, 1009], [2480, 942], [2473, 906], [2313, 874],
    ],
  },
  {
    id: 'barrow-lagoon',
    name: 'Barrow Lagoon',
    points: [
      [-1043, 1546], [-1060, 1588], [-1026, 1674], [-1002, 1686], [-944, 1652], [-906, 1560], [-984, 1537],
    ],
  },
  {
    id: 'cairn-lake',
    name: 'Cairn Lake',
    points: [
      [-1003, 2215], [-1003, 2223], [-988, 2240], [-964, 2224], [-962, 2216], [-976, 2210], [-988, 2198],
    ],
  },
  {
    id: 'moonstone-pond',
    name: 'Moonstone Pond',
    points: [
      [1237, 1184], [1232, 1204], [1255, 1226], [1279, 1222], [1292, 1208], [1297, 1183], [1283, 1192], [1270, 1195],
      [1257, 1194],
    ],
  },
  {
    id: 'mattock-pond',
    name: 'Mattock Pond',
    points: [
      [1271, -961], [1248, -984], [1225, -980], [1209, -929], [1218, -894], [1266, -894], [1412, -983], [1404, -1002],
      [1240, -910],
    ],
  },
  {
    id: 'heartland-overflow',
    name: 'Heartland Overflow',
    points: [
      [1246, 524], [1116, 568], [1121, 598], [1180, 590], [1135, 721], [1243, 546], [1313, 703], [1468, 626],
      [1328, 475], [1324, 392], [1310, 473],
    ],
  },
  {
    id: 'aurora-basin',
    name: 'Aurora Basin',
    points: [
      [-2542, -1517], [-2640, -1494], [-2660, -1474], [-2662, -1436], [-2611, -1395], [-2598, -1409], [-2577, -1417], [-2556, -1414],
      [-2538, -1400], [-2526, -1410], [-2470, -1415], [-2460, -1429], [-2510, -1466], [-2487, -1548],
    ],
  },
  {
    id: 'calumet-ravine',
    name: 'Calumet Ravine',
    points: [
      [734, 2245], [700, 2214], [688, 2152], [621, 2141], [580, 2324], [593, 2378], [652, 2340], [690, 2266],
      [758, 2312], [746, 2262], [852, 2257], [844, 2222],
    ],
  },
  {
    id: 'cattail-pond',
    name: 'Cattail Pond',
    points: [
      [-1102, 822], [-1098, 832], [-1043, 849], [-1014, 830], [-1004, 800], [-1018, 767],
    ],
  },
  {
    id: 'cotorra-springs',
    name: 'Cotorra Springs',
    points: [
      [106, 1856], [109, 1894], [221, 1965], [260, 1968], [276, 1907], [215, 1787], [175, 1782],
    ],
  },
  {
    id: 'southfield-flats',
    name: 'Southfield Flats',
    points: [
      [1087, -1076], [1095, -1042], [1115, -1029], [1191, -1017], [1201, -1021], [1198, -1057], [1122, -1100],
    ],
  },
  {
    id: 'sea-of-coronado',
    name: 'Sea of Coronado',
    points: [
      [-6515, -3696], [-6569, -3630], [-6694, -3564], [-6788, -3417], [-6779, -3348], [-6613, -3345], [-6430, -3547], [-6373, -3460],
      [-6368, -3552], [-6244, -3525], [-6407, -3677], [-6333, -3819], [-6268, -3841], [-6379, -3898], [-6508, -3815],
    ],
  },
];

/**
 * Rivers and creeks as centre lines; `width` is the drawn width in world
 * units. The Lannahechee runs offshore along the east and south coasts, and the
 * San Luis marks the southern edge of New Austin.
 */
export const RIVERS: readonly (Shape & { readonly width: number })[] = [
  {
    id: 'dakota-river',
    name: 'Dakota River',
    width: 90,
    points: [
      [-692, -756], [-667, -612], [-783, -415], [-451, -95], [-419, 106], [-537, 185], [-1092, -58], [-1202, 117],
      [-1127, 345], [-950, 534], [-775, 573], [-670, 857], [-256, 1177], [-248, 1404], [-23, 1557], [269, 1533],
      [489, 1718], [631, 2129],
    ],
  },
  {
    id: 'kamassa-river',
    name: 'Kamassa River',
    width: 80,
    points: [
      [1928, -1625], [2171, -1409], [2217, -1234], [1923, -1098], [1687, -1202], [1548, -803], [1654, -667], [1786, -699],
      [1942, -560], [1996, -296], [2309, -244], [2466, 100], [2263, 353], [2545, 443], [2401, 661], [2480, 942],
    ],
  },
  {
    id: 'lannahechee-river',
    name: 'Lannahechee River',
    width: 120,
    points: [
      [885, -2030], [932, -2371], [1463, -2493], [1955, -2290], [2358, -1938], [2872, -1769], [3247, -1398], [3357, -1212],
      [2931, -610], [2965, -383], [3097, -248], [2994, 155], [3144, 399], [3201, 796], [3132, 1110], [3339, 1276],
      [3762, 1388], [3980, 1597],
    ],
  },
  {
    id: 'san-luis-river',
    name: 'San Luis River',
    width: 110,
    points: [
      [-6245, -4330], [-6369, -4109], [-6227, -3950], [-6001, -3901], [-5093, -4213], [-4744, -3979], [-4517, -3999], [-4282, -3888],
      [-3860, -3965], [-3416, -3731], [-3093, -3738], [-2993, -3667], [-2959, -3407], [-2450, -3331], [-1808, -3089], [-1277, -2624],
      [-1221, -2033], [-1069, -1979], [-971, -2060], [-1030, -2249],
    ],
  },
  {
    id: 'upper-montana-river',
    name: 'Upper Montana River',
    width: 70,
    points: [
      [-2234, -471], [-1885, -1170], [-1261, -880], [-1011, -855], [-771, -1102],
    ],
  },
  {
    id: 'lower-montana-river',
    name: 'Lower Montana River',
    width: 70,
    points: [
      [-2514, -1540], [-2285, -1990], [-1930, -2233], [-1752, -2245], [-1584, -2165], [-1545, -2041], [-1355, -2030],
    ],
  },
  {
    id: 'little-creek-river',
    name: 'Little Creek River',
    width: 50,
    points: [
      [-2685, 1319], [-2614, 1243], [-2564, 869], [-2440, 730], [-2151, 547], [-1845, 552], [-1664, 387], [-1281, 206],
      [-1213, 223],
    ],
  },
  {
    id: 'dewberry-creek',
    name: 'Dewberry Creek',
    width: 40,
    points: [
      [577, -605], [1115, -116], [1126, -41],
    ],
  },
  {
    id: 'ringneck-creek',
    name: 'Ringneck Creek',
    width: 40,
    points: [
      [1172, -518], [1442, -784],
    ],
  },
  {
    id: 'hawks-eye-creek',
    name: "Hawk's Eye Creek",
    width: 40,
    points: [
      [-2087, -80], [-2058, -201], [-1877, -303], [-1654, -549], [-1500, -652], [-1313, -677], [-1114, -842],
    ],
  },
  {
    id: 'beartooth-beck',
    name: 'Beartooth Beck',
    width: 40,
    points: [
      [-1623, 1630], [-1551, 1668], [-1473, 1614], [-1401, 1406], [-1062, 984], [-1043, 849],
    ],
  },
  {
    id: 'deadboot-creek',
    name: 'Deadboot Creek',
    width: 40,
    points: [
      [-1934, 1851], [-1770, 2025], [-1853, 2383],
    ],
  },
  {
    id: 'spider-gorge',
    name: 'Spider Gorge',
    width: 40,
    points: [
      [-1756, 2026], [-1501, 2310], [-1324, 2408], [-1333, 2938], [-1555, 3100], [-1489, 3302],
    ],
  },
  {
    id: 'whinyard-strait',
    name: 'Whinyard Strait',
    width: 40,
    points: [
      [-241, 1851], [-30, 1596],
    ],
  },
  {
    id: 'stillwater-creek',
    name: 'Stillwater Creek',
    width: 40,
    points: [
      [-1846, -2477], [-1744, -2371], [-1617, -2448],
    ],
  },
];
