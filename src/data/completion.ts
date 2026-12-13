/**
 * 100% completion checklists: Rockstar's official 100% breakdown, and the
 * legendary animal, legendary fish, gang hideout and challenge lists. The
 * collectible lists live in ./collectibles; memorial sites load lazily from
 * ./memorials behind the epilogue gate.
 *
 * Every item's text is written to be safe for a player who has just reached its
 * `unlock` chapter. Names of later missions and later camps stay out.
 *
 * Sources (checked in December 2026; facts only one source supports carry a
 * "medium confidence" comment on the entry):
 *
 * Official 100% list
 *   https://reddead.fandom.com/wiki/100%25_Completion_(RDR2)
 *   https://www.gtabase.com/red-dead-redemption-2/guides/red-dead-redemption-2-100-completion-guide-checklist
 *   https://www.rdr2.org/guides/red-dead-redemption-2-100-completion-guide/
 *
 * Legendary animals
 *   https://reddead.fandom.com/wiki/Legendary_Bharati_Grizzly_Bear
 *   https://reddead.fandom.com/wiki/Legendary_Beaver_%22Malia%22
 *   https://reddead.fandom.com/wiki/Legendary_Boar_%22Oryx%22
 *   https://reddead.fandom.com/wiki/Legendary_Buck_%22Obie%22
 *   https://reddead.fandom.com/wiki/Legendary_Bullgator_%22Lacartus%22
 *   https://reddead.fandom.com/wiki/Legendary_Cougar
 *   https://reddead.fandom.com/wiki/Legendary_Coyote_%22Suki%22
 *   https://reddead.fandom.com/wiki/Legendary_Elk_%22Enyeto%22
 *   https://reddead.fandom.com/wiki/Legendary_Fox_%22Layla%22
 *   https://reddead.fandom.com/wiki/Legendary_Moose_%22Anoki%22
 *   https://reddead.fandom.com/wiki/Legendary_Giaguaro_Panther
 *   https://reddead.fandom.com/wiki/Legendary_Pronghorn_%22Ira%22
 *   https://reddead.fandom.com/wiki/Legendary_Bighorn_Ram
 *   https://reddead.fandom.com/wiki/Legendary_Tatanka_Bison
 *   https://reddead.fandom.com/wiki/Legendary_White_Bison
 *   https://reddead.fandom.com/wiki/Legendary_Wolf_%22Hotah%22
 *   https://progressbar.gg/rdr2/guides/legendary-animals/
 *   https://www.polygon.com/red-dead-redemption-2-rdr2-guide/2018/11/14/18068030/legendary-animals-locations-map-pelts-outfits-garment-sets-trinkets-talismans-giaguaro-panther/
 *   https://www.reddit.com/r/RDR2/comments/1wxkdx6/finished_master_hunter_10_in_chapter_2_sad_gotta/
 *
 * Legendary fish
 *   https://reddead.fandom.com/wiki/A_Fisher_of_Fish
 *   https://reddead.fandom.com/wiki/Baits_and_Lures_(Fishing)
 *   https://reddead.fandom.com/wiki/Legendary_Bluegill
 *   https://reddead.fandom.com/wiki/Legendary_Bullhead_Catfish
 *   https://reddead.fandom.com/wiki/Legendary_Chain_Pickerel
 *   https://reddead.fandom.com/wiki/Legendary_Lake_Sturgeon
 *   https://reddead.fandom.com/wiki/Legendary_Largemouth_Bass
 *   https://reddead.fandom.com/wiki/Legendary_Longnose_Gar
 *   https://reddead.fandom.com/wiki/Legendary_Muskie
 *   https://reddead.fandom.com/wiki/Legendary_Perch
 *   https://reddead.fandom.com/wiki/Legendary_Redfin_Pickerel
 *   https://reddead.fandom.com/wiki/Legendary_Rock_Bass
 *   https://reddead.fandom.com/wiki/Legendary_Smallmouth_Bass
 *   https://reddead.fandom.com/wiki/Legendary_Sockeye_Salmon
 *   https://reddead.fandom.com/wiki/Legendary_Steelhead_Trout
 *   https://progressbar.gg/rdr2/guides/legendary-fish/
 *   https://www.shacknews.com/article/108180/legendary-fish-locations-in-red-dead-redemption-2
 *   https://www.trueachievements.com/forum/viewthread.aspx?tid=1060169
 *
 * Gang hideouts
 *   https://reddead.fandom.com/wiki/Gang_Hideouts
 *   https://www.rdr2.org/guides/red-dead-redemption-2-gang-hideouts-guide/
 *   https://www.gamepressure.com/red-dead-redemption-2/gang-hideouts/z7b8d9
 *   https://segmentnext.com/red-dead-redemption-2/locations/gang-hideouts
 *
 * Challenges
 *   https://reddead.fandom.com/wiki/Single-player_Challenges_in_Redemption_2
 *   https://reddead.fandom.com/wiki/Bandit_Challenges
 *   https://reddead.fandom.com/wiki/Explorer_Challenges
 *   https://reddead.fandom.com/wiki/Gambler_Challenges
 *   https://reddead.fandom.com/wiki/Herbalist_Challenges
 *   https://reddead.fandom.com/wiki/Horseman_Challenges
 *   https://reddead.fandom.com/wiki/Master_Hunter_Challenges_in_Redemption_2
 *   https://reddead.fandom.com/wiki/Sharpshooter_Challenges_(Redemption_2)
 *   https://reddead.fandom.com/wiki/Survivalist_Challenges_in_Redemption_2
 *   https://reddead.fandom.com/wiki/Weapons_Expert_Challenges
 */
import { COLLECTIBLE_SECTIONS } from './collectibles';
import type { ChecklistGroup, ChecklistItem, ChecklistSection, Official100Entry, Spot, StoryChapter } from './model';

// ---------------------------------------------------------------------------
// Rockstar's official 100% breakdown (Progress > Total Completion in game)
// ---------------------------------------------------------------------------

export const OFFICIAL_100: readonly Official100Entry[] = [
  // Missions and events
  {
    id: 'story-missions',
    title: 'Story missions',
    requirement: "Finish every story mission needed to complete the story (the tracker counts 107). Gold medals don't matter.",
    trackedIn: 'route',
    unlock: 'c1',
  },
  {
    id: 'stranger-strands',
    title: 'Stranger missions',
    requirement: 'Complete any 10 Stranger mission strands from start to finish. You do not need them all.',
    trackedIn: 'route',
    unlock: 'c2',
  },
  {
    id: 'bounty-missions',
    title: 'Bounty hunting',
    requirement: 'Complete any five bounty hunter missions from the wanted posters at sheriff offices.',
    trackedIn: 'route',
    unlock: 'c2',
  },
  {
    id: 'random-encounters',
    title: 'Random encounters',
    requirement: 'Take part in 25 random encounters, the chance events you meet while travelling. Any 25 will do.',
    trackedIn: null,
    unlock: 'c2',
  },
  {
    id: 'gang-ambush',
    title: 'Gang ambush',
    requirement: 'Survive one ambush by a rival gang. It happens on its own as you ride around.',
    trackedIn: null,
    unlock: 'c2',
  },
  {
    id: 'gang-hideouts',
    title: 'Gang hideouts',
    requirement: 'Clear six gang hideouts. Story missions clear some of them for you; extra hideouts are not needed.',
    trackedIn: 'gang-hideouts',
    unlock: 'c2',
  },
  // Collectibles
  {
    id: 'point-of-interest',
    title: 'Point of interest',
    requirement: 'Find any one point of interest out in the world. One is enough.',
    trackedIn: null,
    unlock: 'c2',
  },
  {
    id: 'graves',
    title: 'Graves',
    requirement: 'Visit all nine graves of fallen gang members and pay your respects at each. This only counts once the story is over.',
    trackedIn: 'memorial-sites',
    unlock: 'e1',
  },
  {
    id: 'cigarette-card-set',
    title: 'Cigarette cards',
    requirement: 'Collect one complete set of 12 cigarette cards (any set). The other 132 cards are optional.',
    trackedIn: 'cigarette-cards',
    unlock: 'c2',
  },
  {
    id: 'a-test-of-faith',
    title: 'Dinosaur bones',
    requirement:
      "Finish the dinosaur bone collector's stranger strand by finding all 30 bones. A few lie in places you can't safely explore yet, so expect to finish it late.",
    trackedIn: 'dinosaur-bones',
    unlock: 'c2',
  },
  {
    id: 'a-fisher-of-fish',
    title: 'Legendary fish (A Fisher of Fish)',
    requirement: 'Finish the A Fisher of Fish strand: catch all 13 legendary fish and send them to Jeremy Gill. Three of them can only be caught late in the game.',
    trackedIn: 'legendary-fish',
    unlock: 'c3',
  },
  {
    id: 'duchesses-and-other-animals',
    title: 'Duchesses and Other Animals',
    requirement: 'Finish the Duchesses and Other Animals strand by bringing Algernon Wasp everything he asks for.',
    trackedIn: 'route',
    unlock: 'c4',
  },
  {
    id: 'geology-for-beginners',
    title: 'Rock carvings',
    requirement: "Finish the rock carving hunter's stranger strand by finding all 10 carvings.",
    trackedIn: 'rock-carvings',
    unlock: 'c2',
  },
  // medium confidence: GTABase ties this strand to the train station hunting requests; Fandom only names the strand.
  {
    id: 'a-better-world-a-new-friend',
    title: 'A Better World, a New Friend',
    requirement: 'Finish the A Better World, a New Friend strand, which is built around the hunting requests posted at train stations.',
    trackedIn: 'route',
    unlock: 'e1',
  },
  {
    id: 'treasure-hunt',
    title: 'Treasure hunt',
    requirement: 'Follow one treasure map chain all the way to its final treasure. One chain is enough.',
    trackedIn: null,
    unlock: 'c2',
  },
  {
    id: 'dreamcatchers',
    title: 'Dreamcatchers',
    requirement: 'Find all 20 dreamcatchers hanging in the trees. Every one counts.',
    trackedIn: 'dreamcatchers',
    unlock: 'c2',
  },
  // Compendium
  {
    id: 'compendium-animals',
    title: 'Compendium: animals',
    requirement: 'Discover any 50 animal species. Studying an animal is enough to add it.',
    trackedIn: null,
    unlock: 'c2',
  },
  {
    id: 'compendium-equipment',
    title: 'Compendium: equipment',
    requirement: 'Discover any 10 equipment items.',
    trackedIn: null,
    unlock: 'c2',
  },
  {
    id: 'compendium-fish',
    title: 'Compendium: fish',
    requirement: 'Discover any 10 fish species.',
    trackedIn: null,
    unlock: 'c2',
  },
  {
    id: 'compendium-gangs',
    title: 'Compendium: gangs',
    requirement: 'Discover all six gangs in the compendium by running into each of them.',
    trackedIn: null,
    unlock: 'c2',
  },
  {
    id: 'compendium-horses',
    title: 'Compendium: horse breeds',
    requirement: 'Discover any 10 horse breeds.',
    trackedIn: null,
    unlock: 'c2',
  },
  {
    id: 'compendium-plants',
    title: 'Compendium: plants',
    requirement: 'Discover any 20 plant species, for example by picking them.',
    trackedIn: null,
    unlock: 'c2',
  },
  {
    id: 'compendium-weapons',
    title: 'Compendium: weapons',
    requirement: 'Discover 48 weapons. You do not need every weapon in the game.',
    trackedIn: null,
    unlock: 'c2',
  },
  // Player
  {
    id: 'core-levels',
    title: 'Health, Stamina and Dead Eye at level 10',
    requirement:
      'Raise Health, Stamina and Dead Eye to level 10. Normal play stops at level 8: the last two levels come only from buying the challenge gear sets at the Trapper.',
    trackedIn: null,
    unlock: 'c2',
  },
  {
    id: 'horse-bonding',
    title: 'Horse bonding level 4',
    requirement: 'Reach bonding level 4 with any one horse.',
    trackedIn: null,
    unlock: 'c1',
  },
  {
    id: 'challenges',
    title: 'All 90 challenges',
    requirement: 'Complete all 90 challenges: ten ranks in each of the nine categories.',
    trackedIn: 'challenges',
    unlock: 'c2',
  },
  // Miscellaneous
  {
    id: 'shacks',
    title: 'Shacks',
    requirement: 'Investigate any five of the remote shacks that each hide a strange story.',
    trackedIn: null,
    unlock: 'c2',
  },
  {
    id: 'legendary-animals',
    title: 'Legendary animals',
    requirement: 'Kill any five of the 16 legendary animals. The rest are optional.',
    trackedIn: 'legendary-animals',
    unlock: 'c2',
  },
  {
    id: 'table-games',
    title: 'Table games',
    requirement: 'Play at least one game each of poker, blackjack, dominoes and five finger fillet.',
    trackedIn: null,
    unlock: 'c2',
  },
  {
    id: 'special-characters',
    title: 'Special characters',
    requirement: 'Interact with five of the special characters, the Ranters, Ravers and Campaigners who turn up at set places and times.',
    trackedIn: null,
    unlock: 'c2',
  },
  {
    id: 'bath',
    title: 'Take a bath',
    requirement: 'Take a bath at least once, for example at a hotel.',
    trackedIn: null,
    unlock: 'c2',
  },
  // medium confidence: which venues count comes from GTABase only.
  {
    id: 'watch-a-show',
    title: 'Watch a show',
    requirement: 'Watch one show, such as the picture show in Saint Denis or the travelling magic lantern show in Valentine.',
    trackedIn: null,
    unlock: 'c2',
  },
  // medium confidence: unlock set to chapter 4, when the story reaches Saint Denis; whether shows run earlier is unverified.
  {
    id: 'live-theatre-show',
    title: 'Live theatre show',
    requirement: 'Watch a live show at the Theatre Raleur in Saint Denis.',
    trackedIn: null,
    unlock: 'c4',
  },
  {
    id: 'crafting',
    title: 'Crafting',
    requirement: 'Craft at least one item in each of six categories: cooking, tonic, ammunition, hunting item, horse care and weapon (such as a throwable).',
    trackedIn: null,
    unlock: 'c2',
  },
  {
    id: 'home-and-shop-robbery',
    title: 'Home and shop robbery',
    requirement: 'Rob one home and one shop. Both are part of the single 100% line for robberies, with a coach and a train.',
    trackedIn: 'route',
    unlock: 'c2',
  },
  {
    id: 'coach-and-train-robbery',
    title: 'Coach and train robbery',
    requirement:
      'Rob one coach and one train to finish the robbery line. Quietly taking a tin from the freight car at the back of a train counts as a train robbery.',
    trackedIn: 'challenges',
    unlock: 'c2',
  },
];

// ---------------------------------------------------------------------------
// Legendary animals
// ---------------------------------------------------------------------------

const LEGENDARY_ANIMALS: ChecklistSection = {
  id: 'legendary-animals',
  title: 'Legendary animals',
  summary:
    "Sixteen one-off animals, each killed once per save. Ride into the marked territory, use Eagle Eye to follow the clues, and the animal appears. Any weapon gives a perfect pelt, so bring your strongest rifle and ammo. Sell pelts to the Trapper (his stall is in Saint Denis, and he also sets up at other spots) for outfit pieces, and take claws, horns and teeth to a fence for talismans and trinkets. Parts you can't carry are sent to the Trapper for you.",
  for100: 'partly',
  for100Note: 'Only five count: kill any five of the 16. Selling the pelts and crafting the outfits are optional.',
  unlock: 'c2',
  groups: [
    {
      id: 'ambarino',
      title: 'Ambarino',
      note: 'Hosea gives you a rough map of the legendary animals during chapter 2. Find it in your satchel under Documents, then Maps.',
      items: [
        {
          id: 'legendary-animals.bharati-grizzly-bear',
          name: 'Legendary Bharati Grizzly Bear',
          detail: "Grizzlies East: the high ground just north-west of O'Creagh's Run.",
          spot: { place: 'ocreaghs-run', nudge: [-300, 200] },
          unlock: 'c2',
          tips: [
            'You first meet it on a chapter 2 story mission. If you leave it then, it waits here for you.',
            'Only two clues lead to it, and it charges once it sees you: keep your distance and use heavy rounds.',
          ],
          reward:
            'Trapper: Legendary Bear Head Hat, Legendary Bear Roper and Legendary Bear Coat (The Bear Hunter set). Fence: Bear Claw Talisman, with a Silver Chain Bracelet and a Quartz Chunk; your Health core drains 10% slower.',
          synergy: [
            'Counts towards Master Hunter 5 (skin three bears).',
            // medium confidence: where the Quartz Chunk comes from is in Polygon only.
            "The Quartz Chunk for its talisman is a reward from the dinosaur bone collector's strand.",
          ],
        },
        {
          id: 'legendary-animals.white-bison',
          name: 'Legendary White Bison',
          detail: 'Grizzlies West: the north shore of Lake Isabella.',
          spot: { place: 'lake-isabella', nudge: [0, 250] },
          unlock: 'c2',
          tips: [
            // medium confidence: only Fandom says it waits for a mission with Charles; ProgressBar does not.
            'One wiki says it only appears after a chapter 2 story mission with Charles. If you find no clues, come back later in the chapter.',
            'The compendium suggests improved arrows or a long-scoped rifle; it takes a lot of punishment.',
          ],
          reward:
            'Trapper: Legendary White Bison Hat and Legendary White Bison Coat (The Ghost Bison set). Fence: Bison Horn Talisman, with an Abalone Shell Fragment and a Silver Earring; your Stamina core drains 10% slower.',
          synergy: [
            'The Legendary Sockeye Salmon lives in the same lake.',
            // medium confidence: Polygon only.
            'The Abalone Shell Fragment for its talisman is in a chest in Rhodes.',
          ],
        },
        // medium confidence: the gazetteer's Cattail Pond sits far from where sources put the ram, so the spot is nudged from Valentine.
        {
          id: 'legendary-animals.ram',
          name: 'Legendary Bighorn Ram',
          detail: 'Grizzlies West: around Cattail Pond, across the Dakota River west of Valentine.',
          spot: { place: 'valentine', nudge: [-700, 300] },
          unlock: 'c2',
          tips: ['The compendium suggests poison arrows, but any weapon gives a perfect hide.'],
          reward:
            'Trapper: Legendary Ram Batwing Chaps, Legendary Ram Hat and Legendary Ram Rifleman Gloves, the gloves with a Perfect Boar Pelt (The Stalker set). Fence: Ram Horn Trinket, which doubles the oregano, creeping thyme and wild mint you pick.',
          synergy: ['The Ram Horn Trinket speeds up gathering seasoning for Herbalist 10.'],
        },
        {
          id: 'legendary-animals.wolf',
          name: 'Legendary Wolf',
          detail: 'Grizzlies East: around the geyser and hot springs at Cotorra Springs.',
          spot: { place: 'cotorra-springs' },
          unlock: 'c2',
          tips: [
            'It likes to ambush: crouch, move slowly and keep a gun drawn. It howls just before it charges.',
            'The compendium suggests poison arrows or a rifle.',
          ],
          reward:
            'Trapper: Legendary Wolf Batwing Chaps, with a Perfect Goat Hide, and Legendary Cougar/Wolf Vest, with the Legendary Cougar Pelt (The Beast of Prey set). Fence: Wolf Heart Trinket, which doubles your resistance to alcohol.',
          synergy: ['Pair with the Legendary Elk, a short ride away near Bacchus Station.'],
        },
      ],
    },
    {
      id: 'new-hanover',
      title: 'New Hanover',
      items: [
        // medium confidence: sources differ slightly (Fandom: Elysian Pool; Polygon: dam south of it; ProgressBar: by Butcher Creek).
        {
          id: 'legendary-animals.beaver',
          name: 'Legendary Beaver',
          detail: 'Roanoke Ridge: the big beaver dam on the Kamassa River just south of Elysian Pool, west of Van Horn Trading Post.',
          spot: { place: 'elysian-pool', nudge: [50, -300] },
          unlock: 'c2',
          tips: ['The easiest legendary hunt: one varmint rifle headshot is usually enough.'],
          reward:
            'Trapper: Legendary Beaver Cavalry Gloves, and the Legendary Beaver Flop Hat, which also needs the Legendary Boar Pelt and a cardinal feather (The Dreamcatcher set). Fence: Beaver Tooth Trinket; your weapons wear 10% slower.',
          synergy: [
            'Pair with the Legendary Boar in Bluewater Marsh to the south.',
            'The Legendary Perch lives at Elysian Pool, right next door.',
          ],
        },
        {
          id: 'legendary-animals.elk',
          name: 'Legendary Elk',
          detail: 'Cumberland Forest: just east of Bacchus Station by the railway. The first clue is a little north of the map icon, across the tracks.',
          spot: { place: 'bacchus-station', nudge: [300, 0] },
          unlock: 'c2',
          tips: ['Elk startle easily: stay well back and use a long-scoped rifle or improved arrows.'],
          reward:
            'Trapper: Legendary Elk Moccasins (with a Perfect Goat Hide), Legendary Elk Half Chaps (with a Perfect Sheep Hide) and Legendary Elk Range Gloves (The Ghost Bison set). Fence: Elk Antler Trinket; you loot 10% more money.',
          synergy: ['Pair with the Legendary Wolf at Cotorra Springs nearby.'],
        },
        {
          id: 'legendary-animals.moose',
          name: 'Legendary Moose',
          detail: "Roanoke Ridge, far north-east: the largest river island west of Willard's Rest, east of Doverhill near Brandywine Drop.",
          spot: { place: 'doverhill', nudge: [300, 0] },
          unlock: 'c2',
          tips: [
            "Don't let it die in the water: it sinks and can't be skinned. If it flees into the river, chase it back onto land first.",
            'The compendium suggests a long-scoped rifle or improved arrows.',
          ],
          reward:
            'Trapper: Legendary Moose Hunting Jacket (with a Perfect Wolf Pelt) and Legendary Moose Moccasins (with a Perfect Cow Hide), part of The Stalker set. Fence: Moose Antler Trinket; Health XP rises 10% faster.',
          synergy: ['The Legendary Steelhead Trout lives in the river near Brandywine Drop.'],
        },
      ],
    },
    {
      id: 'west-elizabeth',
      title: 'West Elizabeth',
      items: [
        {
          id: 'legendary-animals.buck',
          name: 'Legendary Buck',
          detail: 'Big Valley: the middle of Black Bone Forest, north-west of Strawberry.',
          spot: { place: 'strawberry', nudge: [-300, 400] },
          unlock: 'c2',
          tips: ['The compendium suggests a rifle or poison arrows.'],
          reward:
            'Trapper: Legendary Buck Vest (with a Perfect Ram Hide) and Legendary Buck & Fox Range Gloves (with the Legendary Fox Pelt), part of The Trophy Buck set. Fence: Buck Antler Trinket, which improves the quality of the parts you skin.',
          synergy: [
            "The Buck Antler Trinket makes perfect pelts easier, a real help for Master Hunter 2's perfect rabbit pelts.",
            'The Legendary Smallmouth Bass at Owanjila is close by.',
          ],
        },
      ],
    },
    {
      id: 'lemoyne',
      title: 'Lemoyne',
      items: [
        {
          id: 'legendary-animals.boar',
          name: 'Legendary Boar',
          detail: 'Bluewater Marsh: the northern edge of the marsh by the east bank of the Kamassa River, north-east of Lagras.',
          spot: { place: 'bluewater-marsh', nudge: [300, 0] },
          unlock: 'c2',
          tips: ['The compendium suggests a rifle or poison arrows.'],
          reward:
            'Trapper: Legendary Boar & Bison Fowlers (also needs the Legendary Tatanka Bison Pelt), and it goes into the Legendary Beaver Flop Hat (The Dreamcatcher set). Fence: Boar Tusk Talisman, with a Gold Earring and Cobalt Petrified Wood; your horse drains Health and Stamina 10% slower.',
          synergy: [
            'Pair with the Legendary Beaver up the Kamassa River.',
            // medium confidence: Polygon only.
            'The Cobalt Petrified Wood for its talisman is in a hidden chest near Lake Isabella.',
          ],
        },
        {
          id: 'legendary-animals.coyote',
          name: 'Legendary Coyote',
          detail: 'Scarlett Meadows: along Dewberry Creek in the north of the meadows.',
          spot: { place: 'clemens-point', nudge: [200, 350] },
          unlock: 'c2',
          tips: ['The compendium suggests a repeater or a bow.'],
          reward:
            'Trapper: Legendary Coyote Mountain Hat (with two eagle feathers) and Legendary Coyote Half Chaps (with two perfect fox pelts), part of The Huntsman set. Fence: Coyote Fang Trinket; Dead Eye XP rises 10% faster.',
          synergy: ['Pair with the Legendary Fox at Mattock Pond, just north of Rhodes.'],
        },
        {
          id: 'legendary-animals.fox',
          name: 'Legendary Fox',
          detail: 'Scarlett Meadows: Mattock Pond, the small swampy pond just north of Rhodes.',
          spot: { place: 'rhodes', nudge: [0, 350] },
          unlock: 'c2',
          tips: ['The compendium suggests a repeater or a bow.'],
          // medium confidence: Fandom says the trinket extends Eagle Eye; Polygon says Dead Eye.
          reward:
            'Trapper: Legendary Fox Moccasins (with a Perfect Elk Pelt) and Legendary Buck & Fox Range Gloves (with the Legendary Buck Pelt), part of The Trophy Buck set. Fence: Fox Claw Trinket; Eagle Eye lasts five seconds longer.',
          synergy: ['Pair with the Legendary Coyote in northern Scarlett Meadows.'],
        },
        // medium confidence: MH10 in chapter 2 rests on a player report plus no restriction in the wiki.
        {
          id: 'legendary-animals.panther',
          name: 'Legendary Giaguaro Panther',
          detail: 'Scarlett Meadows: south of Bolger Glade and east of Braithwaite Manor, close to the water.',
          spot: { place: 'braithwaite-manor', nudge: [350, 100] },
          unlock: 'c2',
          tips: [
            'It only appears once you have finished Master Hunter 9.',
            'Save first. It stalks you after the last clue and can kill in one pounce: use predator bait and cover scent lotion to draw it into the open, keep Dead Eye full and dive aside when you hear it.',
            "It can't reach you on a wagon, which makes a safe firing platform. If the game says it will be a while before it returns, wait a day or two.",
          ],
          reward:
            "Trapper: Legendary Panther Cloak, and Legendary Panther Range Gloves with a Perfect Gila Monster Skin (The Death Roll set). Fence: Panther's Eye Trinket; Dead Eye drains 10% slower for the first three seconds.",
          synergy: ['Killing it completes Master Hunter 10.'],
        },
        // medium confidence: Fandom and ProgressBar tie it to a chapter 6 mission; Polygon names a chapter 4 one.
        {
          id: 'legendary-animals.bull-gator',
          name: 'Legendary Bullgator',
          detail: 'Bayou Nwa: the swamp just south of Lagras and west of Lakay.',
          spot: { place: 'lakay', nudge: [-150, 0] },
          unlock: 'c6',
          tips: [
            'It only turns up after an early story mission of this chapter; before that the territory is empty.',
            'It kills in one bite and has more health than any other animal. Keep far back, use explosive or express rifle ammo and never let it close the gap.',
          ],
          reward:
            "Trapper: Legendary Alligator Fowlers, Legendary Alligator Vest and Legendary Alligator Gambler's Hat, the hat with two perfect snake skins (The Death Roll set). Fence: Alligator Tooth Talisman, with Vintage Civil War Handcuffs and a Gold Jointed Bracelet; Dead Eye core drains 10% slower.",
          synergy: [
            'The Legendary Longnose Gar lives in the same swamp.',
            // medium confidence: Polygon only.
            'The Vintage Civil War Handcuffs are the reward for your first complete cigarette card set.',
          ],
        },
      ],
    },
    {
      id: 'new-austin',
      title: 'New Austin',
      items: [
        {
          id: 'legendary-animals.cougar',
          name: 'Legendary Cougar',
          detail: 'Gaptooth Ridge: the hills directly west of Tumbleweed, north of Gaptooth Breach.',
          spot: { place: 'gaptooth-breach', nudge: [0, 300] },
          unlock: 'e1',
          tips: ['Cougars attack on sight: use a long-range rifle or poison arrows and keep your distance.'],
          reward:
            'Trapper: Legendary Cougar/Wolf Vest (with the Legendary Wolf Pelt), Legendary Cougar Riding Gloves (with a Perfect Boar Pelt) and Legendary Cougar Flop Hat (with two turkey feathers), part of The Beast of Prey set. Fence: Cougar Fang Trinket; Stamina XP rises 10% faster.',
          synergy: ['Finishes The Beast of Prey set together with the Legendary Wolf.'],
        },
        {
          id: 'legendary-animals.pronghorn',
          name: 'Legendary Pronghorn',
          detail: 'Rio Bravo: open ground west of Rio Del Lobo Rock, between the rock and Fort Mercer.',
          spot: { place: 'fort-mercer', nudge: [500, 0] },
          unlock: 'e1',
          tips: ['The compendium suggests a rifle or poison arrows.'],
          reward:
            'Trapper: Legendary Pronghorn Coat (with a Perfect Moose Pelt) and Legendary Pronghorn Range Gloves (with a Perfect Muskrat Pelt), part of The Huntsman set. Fence: Pronghorn Horn Trinket; carcasses on your horse stop rotting.',
          synergy: ['The Fort Mercer gang hideout is close by.'],
        },
        {
          id: 'legendary-animals.tatanka-bison',
          name: 'Legendary Tatanka Bison',
          detail: "Hennigan's Stead: the grassland south of Stillwater Creek, south-east of MacFarlane's Ranch.",
          spot: { place: 'stillwater-creek', nudge: [100, -300] },
          unlock: 'e1',
          tips: ['It soaks up shots and may bolt before it drops: use a long-scoped rifle or improved arrows and keep firing.'],
          reward:
            'Trapper: Legendary Boar & Bison Fowlers (with the Legendary Boar Pelt), Legendary Bison Batwing Chaps and Legendary Bison Vest, completing The Dreamcatcher set. Fence: Tatanka Bison Horn Trinket; you take 10% less melee damage.',
          synergy: ['The Legendary Redfin Pickerel is in Stillwater Creek, just north.'],
        },
      ],
    },
  ],
};

// ---------------------------------------------------------------------------
// Legendary fish
// ---------------------------------------------------------------------------

const LEGENDARY_FISH: ChecklistSection = {
  id: 'legendary-fish',
  title: 'Legendary fish',
  summary:
    "Thirteen legendary fish for Jeremy Gill's A Fisher of Fish strand. Meet him at his cabin on the north shore of Flat Iron Lake for the map, then buy special lures (lake, river and swamp) at the bait shop in Lagras. Each fish waits at its marked spot: cast there with the right lure, ease off when the line strains and reel in while it tires. Weather helps; the tips say what each prefers. Send each catch to Jeremy Gill.",
  for100: 'required',
  for100Note: 'Required in full: 100% needs the A Fisher of Fish strand finished, which means all 13. Three can only be caught late in the game.',
  unlock: 'c3',
  startedBy: 'c3.a-fisher-of-fish',
  groups: [
    {
      id: 'special-lake-lure',
      title: 'Special Lake Lure',
      note: 'The lake lure suits these. Any special lure can work in a pinch, but the right one hooks much faster.',
      items: [
        {
          id: 'legendary-fish.bluegill',
          name: 'Legendary Bluegill',
          detail: 'Flat Iron Lake: the east shore west of Rhodes, in the water between the shore and the small islands.',
          spot: { place: 'rhodes', nudge: [-500, 0] },
          unlock: 'c3',
          tips: ['Special Lake Lure. Bites best in the rain.'],
          synergy: ['Counts as a bluegill and as a species for Survivalist 10.'],
        },
        {
          id: 'legendary-fish.perch',
          name: 'Legendary Perch',
          detail: 'Elysian Pool, Roanoke Ridge: below the waterfall on the east side. It has a sickly look.',
          spot: { place: 'elysian-pool' },
          unlock: 'c3',
          tips: ['Special Lake Lure. Bites best on sunny days.'],
          synergy: ['The Legendary Beaver lives at the beaver dam just downstream.'],
        },
        {
          id: 'legendary-fish.smallmouth-bass',
          name: 'Legendary Smallmouth Bass',
          detail: 'Owanjila, Big Valley: by the dam.',
          spot: { place: 'owanjila' },
          unlock: 'c3',
          tips: ['Special Lake Lure. Bites best in the rain.'],
          synergy: ['The Legendary Buck roams Black Bone Forest nearby.'],
        },
        // medium confidence: Fandom and Shacknews describe the casting spot differently (ice sheet vs. where Beartooth Beck runs in).
        {
          id: 'legendary-fish.sockeye-salmon',
          name: 'Legendary Sockeye Salmon',
          detail: 'Lake Isabella, Grizzlies West: fish from the ice on the lake near where Beartooth Beck runs in.',
          spot: { place: 'lake-isabella' },
          unlock: 'c3',
          tips: ['Special Lake Lure. Bites best on overcast days.', 'The heaviest of the 13, so expect a long fight.'],
          synergy: ['Easily clears Survivalist 9 (a fish of at least 19 lb).', 'The Legendary White Bison is on the same lake shore.'],
        },
        {
          id: 'legendary-fish.redfin-pickerel',
          name: 'Legendary Redfin Pickerel',
          detail: "Stillwater Creek, New Austin: east of MacFarlane's Ranch and west of Thieves Landing.",
          spot: { place: 'stillwater-creek' },
          unlock: 'e1',
          tips: ['Special Lake Lure or Special River Lure. Bites best on sunny days.'],
          synergy: ['The Thieves Landing hideout and the Legendary Tatanka Bison are both close.'],
        },
        // medium confidence: sources agree it only appears late, but do not say why.
        {
          id: 'legendary-fish.rock-bass',
          name: 'Legendary Rock Bass',
          detail: 'Aurora Basin, Tall Trees: cast from the dock at Swadbass Point.',
          spot: { place: 'aurora-basin' },
          unlock: 'e1',
          tips: ['Special Lake Lure or Special River Lure. Bites best on sunny days.'],
        },
      ],
    },
    {
      id: 'special-river-lure',
      title: 'Special River Lure',
      note: 'The river lure suits these.',
      items: [
        {
          id: 'legendary-fish.chain-pickerel',
          name: 'Legendary Chain Pickerel',
          detail: 'Dakota River: the bend just north-west of Flatneck Station, south of Valentine.',
          spot: { place: 'flatneck-station', nudge: [-100, 200] },
          unlock: 'c3',
          tips: ['Special River Lure. Bites best on sunny days.'],
          synergy: ['Close to Valentine, so an easy first catch.'],
        },
        {
          id: 'legendary-fish.lake-sturgeon',
          name: 'Legendary Lake Sturgeon',
          detail: 'South-west of Saint Denis, where the Kamassa meets the Lannahechee, on the south side of the railway bridge.',
          spot: { place: 'saint-denis', nudge: [-450, -100] },
          unlock: 'c3',
          tips: [
            'Special River Lure. Bites best on overcast days.',
            "The map sometimes doesn't cross it off: check the strand's progress after you send it.",
          ],
          synergy: ['Casting from the railway bridge also counts for the railway catch in Survivalist 5.'],
        },
        // medium confidence: exact spot from Shacknews only.
        {
          id: 'legendary-fish.largemouth-bass',
          name: 'Legendary Largemouth Bass',
          detail: "San Luis River, Hennigan's Stead: west and a little south of Lake Don Julio.",
          spot: { place: 'lake-don-julio', nudge: [-500, -300] },
          unlock: 'e1',
          tips: ['Special River Lure. Bites best in the rain.'],
          synergy: ['Pair with the Legendary Tatanka Bison in Hennigan\'s Stead.'],
        },
        {
          id: 'legendary-fish.muskie',
          name: 'Legendary Muskie',
          detail: 'Lannahechee River: just off Van Horn Trading Post, east of the pier.',
          spot: { place: 'van-horn', nudge: [150, 0] },
          unlock: 'c3',
          tips: ['Special River Lure. Bites best on overcast days.'],
          synergy: ['The Legendary Boar in Bluewater Marsh is a short ride south-west.'],
        },
        {
          id: 'legendary-fish.steelhead-trout',
          name: 'Legendary Steelhead Trout',
          detail: "Kamassa River, far north-east Roanoke Ridge: by the waterfall near Brandywine Drop and Willard's Rest. Cast downstream.",
          spot: { place: 'brandywine-drop' },
          unlock: 'c3',
          tips: ['Special River Lure. Bites best in the rain.'],
          synergy: ['The Legendary Moose is on a river island nearby.'],
        },
      ],
    },
    {
      id: 'special-swamp-lure',
      title: 'Special Swamp Lure',
      note: 'The swamp lure suits these.',
      items: [
        {
          id: 'legendary-fish.bullhead-catfish',
          name: 'Legendary Bullhead Catfish',
          detail: 'The inlet on the west side of the Sisika Penitentiary island.',
          spot: { place: 'sisika', nudge: [-200, 0] },
          unlock: 'c3',
          tips: [
            'Special Swamp Lure. Bites best in the rain.',
            // medium confidence: Shacknews suggests a river lure instead.
            'The prison is a restricted area: come by boat and fish from the water rather than walking onto the island.',
          ],
        },
        {
          id: 'legendary-fish.longnose-gar',
          name: 'Legendary Longnose Gar',
          detail: 'Bayou Nwa: the swamp north of Lakay and south of Lagras.',
          spot: { place: 'lakay', nudge: [0, 100] },
          unlock: 'c3',
          tips: ['Special Swamp Lure (the river lure also works). Bites best on overcast days.'],
          synergy: ['Oleander sage for Herbalist 8 grows in the same bayou.'],
        },
      ],
    },
  ],
};

// ---------------------------------------------------------------------------
// Gang hideouts
// ---------------------------------------------------------------------------

const GANG_HIDEOUTS: ChecklistSection = {
  id: 'gang-hideouts',
  title: 'Gang hideouts',
  summary:
    'Strongholds full of armed outlaws. Kill every enemy and the hideout counts as cleared; then loot it for cash and valuables. Story missions clear some of them for you. Hideouts are also the best places to work on the combat challenges.',
  for100: 'required',
  for100Note:
    "Six hideouts count, and this list has exactly those six. Twin Rocks (a Special and Ultimate Edition bonus), Gaptooth Breach and Solomon's Folly (added in later updates) are extras outside the six; clearing them is optional.",
  unlock: 'c2',
  groups: [
    {
      id: 'hideouts',
      title: 'Hideouts that count',
      note: 'Clearing crimes against gangs costs no honour, so hideouts are a safe place to fight.',
      items: [
        {
          id: 'gang-hideouts.six-point-cabin',
          name: 'Six Point Cabin',
          detail: "O'Driscoll Boys hideout in the Cumberland Forest north-east of Valentine, near the Dakota River. A chapter 2 story mission clears it for you.",
          spot: { place: 'six-point-cabin' },
          unlock: 'c2',
          tips: [
            'Pick off the lookouts from the trees with a scoped rifle before moving in.',
            "It fills up with O'Driscolls again after a while, so you can come back for combat challenges.",
          ],
          synergy: ['Good for Sharpshooter 8 (disarms) and Weapons Expert 2 and 6 (stack hogtied enemies together).'],
        },
        // medium confidence: GTABase and GamePressure say story progress clears it later; a free-roam clear counting is inferred.
        {
          id: 'gang-hideouts.hanging-dog-ranch',
          name: 'Hanging Dog Ranch',
          detail: "O'Driscoll Boys hideout in Big Valley, West Elizabeth: west of Wallace Station near the Little Creek River, north of Strawberry.",
          spot: { place: 'hanging-dog-ranch' },
          unlock: 'c2',
          tips: [
            'The guards around the edge can be picked off quietly with a bow, one at a time, before the rest notice.',
            'Guides report that story progress marks it cleared later on, but raiding it yourself any time works too.',
          ],
          synergy: [
            'Ideal for Sharpshooter 6 (snipe from across the creek), Sharpshooter 8 and Weapons Expert 9 (bow kills on unaware guards).',
          ],
        },
        {
          id: 'gang-hideouts.shady-belle',
          name: 'Shady Belle',
          detail: 'Lemoyne Raiders hideout in the old plantation house south-west of Saint Denis. It counts through story progress in this chapter, so there is nothing extra to do.',
          spot: { place: 'shady-belle' },
          unlock: 'c4',
        },
        {
          id: 'gang-hideouts.beaver-hollow',
          name: 'Beaver Hollow',
          detail: 'Murfree Brood hideout in a cave west of Annesburg, Roanoke Ridge. It counts through story progress in this chapter.',
          spot: { place: 'beaver-hollow' },
          unlock: 'c6',
        },
        {
          id: 'gang-hideouts.thieves-landing',
          name: 'Thieves Landing',
          detail: 'Del Lobo Gang hideout: the shanty town on the river south of Blackwater.',
          spot: { place: 'thieves-landing' },
          unlock: 'e1',
          tips: ['Use the moored fishing boats and shacks along the shore as cover.'],
          synergy: ['The Legendary Redfin Pickerel is in Stillwater Creek, just west.'],
        },
        {
          id: 'gang-hideouts.fort-mercer',
          name: 'Fort Mercer',
          detail: 'Del Lobo Gang hideout in the old fort in Rio Bravo, New Austin, south of Mercer Station.',
          spot: { place: 'fort-mercer' },
          unlock: 'e1',
          tips: ['Take one gate and hold it from the side rather than charging into the courtyard.'],
          synergy: ['The Legendary Pronghorn roams the open ground east of the fort.'],
        },
      ],
    },
  ],
};

// ---------------------------------------------------------------------------
// Challenges
// ---------------------------------------------------------------------------

type Gear = 'Bandolier' | 'Holster' | 'Off-Hand Holster' | 'Gun Belt';
type Core = 'Health' | 'Stamina' | 'Dead Eye';

interface Rank {
  readonly detail: string;
  /** Defaults to 'c2', when the challenges open. */
  readonly unlock?: StoryChapter;
  readonly tips?: readonly string[];
  readonly synergy?: readonly string[];
  readonly spot?: Spot;
}

type TenRanks = readonly [Rank, Rank, Rank, Rank, Rank, Rank, Rank, Rank, Rank, Rank];

const CORE_SETS: Readonly<Record<Core, string>> = {
  Health: 'Horseman, Sharpshooter and Weapons Expert',
  Stamina: 'Bandit, Gambler and Master Hunter',
  'Dead Eye': 'Explorer, Herbalist and Survivalist',
};

/** Ranks 1, 3, 7 and 10 unlock gear at the Trapper; the others pay XP and a little cash. */
function rankReward(title: string, core: Core, gear: readonly [Gear, Gear, Gear, Gear], rank: number): string | undefined {
  if (rank === 1) return `Unlocks the ${title} ${gear[0]} at the Trapper.`;
  if (rank === 3) return `Unlocks the ${title} ${gear[1]} at the Trapper.`;
  if (rank === 7) return `Unlocks the ${title} ${gear[2]} at the Trapper.`;
  if (rank === 10) {
    return `Unlocks the ${title} ${gear[3]}, the last piece of the set. Buying the whole set adds a bar to your ${core} core; owning all three ${core} sets (${CORE_SETS[core]}) adds a second.`;
  }
  return undefined;
}

function challengeGroup(
  id: string,
  title: string,
  core: Core,
  gear: readonly [Gear, Gear, Gear, Gear],
  note: string,
  ranks: TenRanks,
): ChecklistGroup {
  const items: ChecklistItem[] = ranks.map((r, i) => {
    const rank = i + 1;
    const reward = rankReward(title, core, gear, rank);
    return {
      id: `challenges.${id}-${rank}`,
      name: `${title} ${rank}`,
      detail: r.detail,
      unlock: r.unlock ?? 'c2',
      ...(r.spot ? { spot: r.spot } : {}),
      ...(r.tips ? { tips: r.tips } : {}),
      ...(r.synergy ? { synergy: r.synergy } : {}),
      ...(reward ? { reward } : {}),
    };
  });
  return { id, title, note, items };
}

const CHALLENGES: ChecklistSection = {
  id: 'challenges',
  title: 'Challenges',
  summary:
    'Nine categories of ten ranks each. Within a category only the active rank counts, so anything done before a rank is active is wasted, but all nine categories run side by side. Ranks 1, 3, 7 and 10 unlock gear at the Trapper; the full sets raise your cores past level 8. Every category except Herbalist can be finished before the late game.',
  for100: 'required',
  for100Note: 'All 90 count. The gear they unlock is also the only way to reach level 10 Health, Stamina and Dead Eye, another 100% requirement.',
  unlock: 'c2',
  groups: [
    challengeGroup(
      'bandit',
      'Bandit',
      'Stamina',
      ['Bandolier', 'Holster', 'Off-Hand Holster', 'Gun Belt'],
      'Crimes cost honour and draw lawmen: wear a mask, pick quiet spots and balance it with good deeds. Ranks 6 to 10 wait on a fence that opens in chapter 3.',
      [
        {
          detail: 'Hold up five townsfolk.',
          tips: ['Pick lone travellers on quiet roads so nobody reports you.'],
        },
        {
          detail: 'Rob two coaches, or sell two stolen coaches to a fence.',
          tips: ['Robbing a coach and then selling the same coach counts as two.', 'The fence at Emerald Ranch buys stolen coaches.'],
          synergy: ['A coach robbery also ticks part of the 100% robbery line.'],
        },
        {
          detail: 'Rob the cash registers of four different shops on the same in-game day.',
          tips: [
            'A loop such as the Valentine doctor and general store, Wallace Station and Strawberry fits into one day.',
            'Reloading a save resets the count.',
          ],
          synergy: ['Any shop robbery also ticks the shop part of the 100% robbery line.'],
        },
        {
          detail: 'Rob or sell three coaches within one in-game day.',
          tips: ['The roads around Valentine and Emerald Ranch are busy with coaches, and the Emerald Ranch fence is close.'],
        },
        {
          detail: 'Build up a $250 bounty in a single state.',
          tips: ['If you already owe $250 in a state when this rank goes active, just ride into that state.', 'Pay it off at a post office afterwards.'],
        },
        {
          detail: 'Steal five horses and sell them to the horse fence at Clemens Cove.',
          unlock: 'c3',
          spot: { place: 'clemens-cove' },
          tips: [
            'The horse fence opens after the chapter 3 story mission Horse Flesh for Dinner.',
            'Wild horses you have broken in count too.',
            "You can't sell while anyone is chasing you.",
          ],
          synergy: ['Wild horses broken for Horseman 10 can be sold here, but only sell spares.'],
        },
        {
          detail: 'Rob $50 in cash and valuables from townsfolk and travellers.',
          unlock: 'c3',
          tips: ['Loot the people you hold up or knock out; train passengers carry plenty.'],
        },
        {
          detail: 'Steal seven wagons and sell them to the fence at Emerald Ranch.',
          unlock: 'c3',
          spot: { place: 'emerald-ranch' },
          tips: ['Farms around Emerald Ranch keep the drive to the fence short.'],
        },
        {
          detail: 'Hogtie someone and leave them on a railway track, three times.',
          unlock: 'c3',
          tips: ['The same person can be untied and laid on the track again.'],
        },
        {
          detail: 'Complete five train robberies without dying or being caught.',
          unlock: 'c3',
          tips: [
            'Buy a ticket, then quietly take a tin from the freight car at the back: that counts as a train robbery.',
            'A short ride such as Valentine to Emerald Station makes it quick.',
          ],
          synergy: ['Also ticks the train part of the 100% robbery line.'],
        },
      ],
    ),
    challengeGroup(
      'explorer',
      'Explorer',
      'Dead Eye',
      ['Holster', 'Bandolier', 'Gun Belt', 'Off-Hand Holster'],
      'Ranks 2 to 10 each ask for one treasure. Every stop in a treasure chain that hands you the next map counts, so three or four chains cover the whole category.',
      [
        {
          detail: 'Find a treasure map.',
          tips: ['The first map of any chain counts, for example the Jack Hall Gang, Poisonous Trail or Elemental Trail maps.'],
        },
        { detail: 'Find a treasure.', tips: ['Map stops that give you the next map count as treasures.'] },
        { detail: 'Find a treasure.', tips: ['Gold bars from the final treasures sell well at a fence.'] },
        {
          detail: 'Find a treasure.',
          synergy: ['Finishing a whole chain also ticks the 100% treasure hunt requirement.'],
        },
        { detail: 'Find a treasure.', tips: ["The Torn Treasure Map and the Sketched Map finds don't count."] },
        { detail: 'Find a treasure.' },
        { detail: 'Find a treasure.' },
        { detail: 'Find a treasure.' },
        { detail: 'Find a treasure.' },
        { detail: 'Find a treasure.' },
      ],
    ),
    challengeGroup(
      'gambler',
      'Gambler',
      'Stamina',
      ['Holster', 'Bandolier', 'Gun Belt', 'Off-Hand Holster'],
      'Poker tables: Valentine, Flatneck Station and Saint Denis. Blackjack: Rhodes and Van Horn. Five finger fillet: Valentine, Strawberry and Van Horn. Dominoes: Saint Denis, Emerald Station and camp.',
      [
        {
          detail: 'Win five hands of poker.',
          tips: ['Each hand you win counts; you do not have to win the whole game.'],
          synergy: ['Counts for poker in the 100% table games requirement.'],
        },
        {
          detail: 'Double down at blackjack and win, five times.',
          tips: ['Double down on 10 or 11 when the dealer shows a low card.'],
          synergy: ['Counts for blackjack in the 100% table games requirement.'],
        },
        {
          detail: 'Win three games of five finger fillet.',
          synergy: ['Counts for five finger fillet in the 100% table games requirement.'],
        },
        {
          detail: 'Knock a poker opponent out of the game at Flatneck Station, Saint Denis and Valentine.',
          tips: ['Flatneck: the station building. Saint Denis: the Bastille Saloon. Valentine: Smithfield\'s Saloon.'],
        },
        {
          detail: 'Win three rounds of dominoes without drawing a tile, against two opponents or fewer.',
          tips: ['Pick a table with few players.'],
          synergy: ['Counts for dominoes in the 100% table games requirement.'],
        },
        {
          detail: 'Beat the blackjack dealer in Rhodes and in Van Horn.',
          tips: ['Rhodes: the Parlour House. Van Horn: the Old Light Saloon.'],
          synergy: ['Van Horn also has a fillet player for rank 7, so plan the trip.'],
        },
        {
          detail: 'Beat the five finger fillet player in Strawberry, Valentine and Van Horn.',
          tips: [
            "Strawberry: near the stagecoach stop at the south-west of town. Valentine: Keane's Saloon. Van Horn: behind the brick building south of the Old Light Saloon.",
          ],
        },
        {
          detail: 'Win three blackjack hands in which you took three or more hits.',
          tips: ['Bet the minimum and keep hitting on low totals; leave and rejoin if the cards run badly.'],
        },
        {
          detail: 'Win three full games of dominoes in a row.',
          tips: ['Camp dominoes in the morning (about 7am to noon) usually has a single opponent.', 'All Fives or All Threes rules finish faster.'],
        },
        {
          detail: 'Win three hands of poker in a row.',
          tips: ['A split pot counts as a win; standing up from the table resets the streak.'],
        },
      ],
    ),
    challengeGroup(
      'herbalist',
      'Herbalist',
      'Dead Eye',
      ['Off-Hand Holster', 'Gun Belt', 'Holster', 'Bandolier'],
      'Rank 9 needs four herbs that grow only in New Austin, so ranks 9 and 10 come late. Upgrade your satchels early: crafting ranks eat ingredients.',
      [
        {
          detail: 'Pick six yarrow.',
          tips: ['Yarrow has flat clusters of small white flowers and is common in open grassland.'],
          synergy: ['Every new plant picked also fills the compendium (20 plant species count for 100%).'],
        },
        {
          detail: 'Pick and eat four kinds of berry.',
          tips: ['Raspberry, blackberry, evergreen huckleberry and wintergreen berry all count; eat each from the satchel after picking.'],
        },
        {
          detail: 'Craft seven items that use sage.',
          tips: ['Potent Horse Stimulant (sage and bulrush) is the cheapest recipe to repeat. Hummingbird sage grows in forests.'],
          synergy: ['Horse care crafting also ticks one of the six recipe types for 100%.'],
        },
        {
          detail: 'Pick five mushrooms and feed them to your horse.',
          tips: ['Mushrooms already in your satchel count; feed them from the horse menu.'],
          synergy: ['Feeding your horse also builds bonding towards the 100% level 4 bond.'],
        },
        {
          detail: 'Craft nine items that use Indian tobacco.',
          tips: ['Potent Snake Oil is a common recipe that uses it.'],
          synergy: ['Tonics count as one of the six recipe types for 100%.'],
        },
        {
          detail: 'Pick fifteen different species of herb.',
          tips: ['Pick everything you pass on long rides; varied regions add species fastest.'],
        },
        {
          detail: 'Craft and use five Special Miracle Tonics.',
          tips: [
            'The recipe comes from a pamphlet sold by fences, or found on a plateau south-east of Vetter\'s Echo.',
            'Each tonic takes six yarrow, six burdock root and six currant, so gather 30 of each.',
          ],
        },
        {
          detail: 'Craft six poison weapons using oleander sage.',
          tips: ['Oleander sage grows in Bayou Nwa. Poison arrows and poison throwing knives need their recipe pamphlets first.'],
          synergy: ['Do alongside Survivalist 5, which also sends you to the bayou.', 'A poison arrow also counts for Survivalist 4 if that rank is active.'],
        },
        {
          detail: 'Pick one of every herb species, 43 in all.',
          unlock: 'e1',
          tips: [
            'Blackcurrant, wild feverfew, desert sage and red sage grow only in New Austin.',
            'Prairie poppy grows on the Great Plains; English mace in Grizzlies East.',
          ],
        },
        {
          detail: 'Season and cook all eleven types of meat.',
          unlock: 'e1',
          tips: [
            'Season with oregano, creeping thyme or wild mint at a campfire.',
            'The eleven: big game, game, mature venison, prime beef, tender pork loin, gristly mutton, plump bird, exotic bird, succulent fish, flaky fish and crustacean.',
          ],
          synergy: ['The Ram Horn Trinket (Legendary Bighorn Ram) doubles the seasoning herbs you pick.', 'Cooking also ticks the cooking recipe type for 100%.'],
        },
      ],
    ),
    challengeGroup(
      'horseman',
      'Horseman',
      'Health',
      ['Gun Belt', 'Holster', 'Bandolier', 'Off-Hand Holster'],
      'Timed rides fail if you dismount or get into a fight. Feed your horse a stimulant before you set off.',
      [
        {
          detail: 'Kill five rabbits from horseback.',
          tips: ['Open grassland in the Heartlands has plenty; a varmint rifle or bow works well.'],
          synergy: ['Small game arrows from the saddle also count towards Survivalist 7 if that rank is active.'],
        },
        { detail: 'Jump three obstacles within 15 seconds.', tips: ['The fences around Emerald Ranch are close together.'] },
        { detail: 'Ride from Valentine to Rhodes in under five minutes.', tips: ['Ride the roads and keep to a gallop; avoid anything that starts a fight.'] },
        {
          detail: 'Drag someone 3,300 feet (about 1 km) with your lasso while mounted.',
          tips: ['Dragging an innocent stranger is a crime; an enemy is safer. Ride in long straight lines on open ground.'],
        },
        { detail: 'Trample five animals on horseback.', tips: ['Small animals such as chickens and turkeys are the easiest.'] },
        {
          detail: 'Ride from Strawberry to Saint Denis in under nine minutes without touching water.',
          tips: ['Follow the railway east from Riggs Station; the railway bridges keep you dry.'],
        },
        {
          detail: 'Kill seven enemies from horseback without dismounting.',
          tips: ['A gang camp or hideout gives plenty of targets; keep circling.'],
          synergy: ['Throwing knives at riders from the saddle can count for Weapons Expert 5 at the same time.'],
        },
        {
          detail: 'Kill nine predators from horseback.',
          tips: ['Alligators in the Lemoyne swamps can be shot from the saddle with a scoped rifle; wolves and coyotes count too.'],
        },
        // medium confidence: the short route and the Dewberry Creek warning come from Fandom only.
        {
          detail: 'Ride from Van Horn to Blackwater in under 17 minutes without touching water.',
          tips: [
            "Cross rivers only on bridges. A short line runs via Bard's Crossing to the shore across the lake from Blackwater, where the ride can already count.",
            'Riding through Dewberry Creek may count as touching water, so use its bridge.',
          ],
        },
        {
          detail: 'Break in every wild horse breed.',
          tips: [
            'You need American Paint, American Standardbred, Appaloosa, Hungarian Halfbred, Kentucky Saddler, Morgan, Mustang, Nokota and Tennessee Walker. The Arabian and Thoroughbred are not needed.',
            'The Little Creek River area west of Wallace Station spawns most of them.',
          ],
          synergy: ['Each breed also fills the compendium (10 horse breeds count for 100%).'],
        },
      ],
    ),
    challengeGroup(
      'master-hunter',
      'Master Hunter',
      'Stamina',
      ['Off-Hand Holster', 'Bandolier', 'Gun Belt', 'Holster'],
      'Rank 10 is the Legendary Giaguaro Panther, which only appears once rank 9 is done.',
      [
        {
          detail: 'Skin three deer.',
          tips: ['Deer herds are common near Van Horn, Annesburg and north of Saint Denis. Handing a whole carcass to Pearson at camp also counts.'],
        },
        {
          detail: 'Collect three perfect rabbit pelts.',
          tips: ['Use the varmint rifle with a headshot on a three-star rabbit; any other hit spoils the pelt.'],
          synergy: ['The Buck Antler Trinket (Legendary Buck) makes perfect pelts easier.', 'Varmint rifle kills also count for Survivalist 3 if that rank is active.'],
        },
        { detail: 'Track ten different animal species using your binoculars.', tips: ['Birds and small animals around camp and towns add up quickly.'] },
        {
          detail: 'Call an animal, then kill it cleanly, five times.',
          tips: ['Deer answer the call; a headshot with a bow or the right rifle gives a clean kill.'],
        },
        {
          detail: 'Skin three black or grizzly bears.',
          tips: ['Bears roam Roanoke Ridge, the Cumberland Forest and the Grizzlies.'],
          synergy: ['The Legendary Bharati Grizzly Bear counts as one.', 'The grizzly for Weapons Expert 10 counts too if you skin it.'],
        },
        {
          detail: 'Kill five cougars with a bow and skin them.',
          tips: [
            'Cougars live in Roanoke Ridge and the hills north-west of Strawberry.',
            "Stand on a rock or a wagon they can't climb, and use poison or improved arrows.",
          ],
        },
        {
          detail: 'Use bait to lure and kill both a herbivore and a predator.',
          tips: ['Put down herbivore bait first, then predator bait, and kill each animal that comes.'],
          synergy: ['A baited carcass also draws scavengers for Survivalist 6.'],
        },
        {
          detail: 'Catch three small fish without a fishing rod.',
          tips: ['Shoot them in shallow water with a bow or varmint rifle, or gallop your horse through shallows where fish swim.'],
        },
        { detail: 'Kill an opossum that is playing dead.', tips: ['Startle an opossum so it plays dead, then kill it.'] },
        {
          detail: 'Find and kill the Legendary Giaguaro Panther.',
          spot: { place: 'braithwaite-manor', nudge: [350, 100] },
          tips: ['It lives south of Bolger Glade and east of Braithwaite Manor. See the legendary animals list for how to survive it.'],
          synergy: ['Counts as one of the five legendary animals for 100%.'],
        },
      ],
    ),
    challengeGroup(
      'sharpshooter',
      'Sharpshooter',
      'Health',
      ['Bandolier', 'Holster', 'Off-Hand Holster', 'Gun Belt'],
      'Hideouts give you plenty of targets for the combat ranks, and enemies there cost no honour.',
      [
        { detail: 'Kill three birds in flight.', tips: ['Ducks and geese take off when you fire near them.'] },
        {
          detail: 'Kill two different animal species in one use of Dead Eye.',
          tips: ['A lake shore where different birds mix makes it easy.'],
        },
        {
          detail: 'Kill five birds in flight from a moving train.',
          tips: ['Stand on the front platform of a carriage and shoot birds beside the track.'],
        },
        {
          detail: 'Kill someone at least 80 feet (about 24 m) away with a thrown tomahawk.',
          tips: ['Throw at a standing enemy, aiming slightly high.'],
          synergy: ['Tomahawk practice here pairs with Weapons Expert 7.'],
        },
        {
          detail: 'Kill six animals without switching weapons or reloading.',
          tips: ['Paint a flock of resting ducks or geese in Dead Eye and use the varmint rifle.'],
          synergy: ['Varmint rifle kills also count for Survivalist 3 if that rank is active.'],
        },
        // medium confidence: the Valentine cliffs suggestion is from Fandom only.
        {
          detail: 'Kill someone at least 660 feet (about 200 m) away with a long-scoped rifle.',
          tips: ['Snipe the Hanging Dog Ranch guards from across the creek.'],
          synergy: ['Do it while clearing Hanging Dog Ranch for the gang hideouts list.'],
        },
        {
          detail: 'Get seven headshots in a row.',
          tips: ['Hideout guards work; animals count too, such as turtles and alligators, or bison west of Heartland Overflow.'],
        },
        {
          detail: 'Disarm three enemies without reloading or switching weapons.',
          tips: ['Shoot the gun hand. A scoped repeater from cover at Hanging Dog Ranch or Six Point Cabin works; stay on foot.'],
        },
        // medium confidence: Fandom alone says the needed Dead Eye arrives with story progress in chapter 2.
        {
          detail: "Shoot three people's hats off in one use of Dead Eye, without killing anyone.",
          tips: ['You need the Dead Eye level that lets you paint targets yourself.', 'A shotgun at range, or people in tall hats, make it easier.'],
        },
        {
          detail: 'Kill three birds in flight with three long-scoped rifle shots in a row.',
          tips: ['A miss resets the count. Flocks south of the Heartland Oil Fields fly low and slow.'],
        },
      ],
    ),
    challengeGroup(
      'survivalist',
      'Survivalist',
      'Dead Eye',
      ['Gun Belt', 'Off-Hand Holster', 'Bandolier', 'Holster'],
      'Survivalist starts once a chapter 2 story mission gives you your fishing rod.',
      [
        { detail: 'Catch three bluegill.', tips: ['Bluegill bite on bread or cheese bait in lakes and ponds.'] },
        { detail: 'Hand in five animals at camp or to the Trapper.', tips: ['Carcasses and fish given to Pearson at camp count.'] },
        {
          detail: 'Kill five animals with the varmint rifle.',
          tips: ['Rabbits, squirrels and birds around camp are quick.'],
          synergy: ['Overlaps Master Hunter 2 and Sharpshooter 5, which both favour the varmint rifle.'],
        },
        {
          detail: 'Craft a dynamite arrow, fire arrow, improved arrow, poison arrow and small game arrow.',
          tips: ['The poison and dynamite arrow recipes are learned separately; the others come early.'],
          synergy: ['A poison arrow also counts for Herbalist 8 if that rank is active.'],
        },
        {
          detail: 'Catch a fish from a boat in the bayou, and another while standing on a railway track.',
          tips: ['Rowing boats are tied up at a dock north of Hagen Orchards.', 'The railway bridge south-west of Saint Denis works for the track catch.'],
          synergy: ['Do alongside Herbalist 8, which needs oleander sage from the same bayou.'],
        },
        {
          detail: 'Kill a scavenger while it feeds on a corpse, five times.',
          tips: ['Leave a carcass, or put down bait, and wait for vultures, crows or coyotes.'],
        },
        {
          detail: 'Kill eight small game animals in a row with small game arrows.',
          tips: [
            'A miss, another weapon or reloading a save resets the streak.',
            'Chickens at Emerald Ranch, rats in the cave by Elysian Pool or frogs north of Saint Denis are easy targets.',
          ],
        },
        {
          detail: 'Craft a homing tomahawk, an improved tomahawk, volatile dynamite and a volatile fire bottle.',
          tips: ['The homing tomahawk needs an owl feather.'],
        },
        {
          detail: 'Catch a fish weighing at least 19 lb.',
          tips: ['The Legendary Sockeye Salmon at Lake Isabella is the heaviest legendary fish and clears it easily.'],
        },
        {
          detail: 'Catch one of every fish species.',
          tips: ['Legendary fish count as their species. Check the compendium for what is still missing.'],
          synergy: ['Also fills the fish compendium (10 species count for 100%).'],
        },
      ],
    ),
    challengeGroup(
      'weapons-expert',
      'Weapons Expert',
      'Health',
      ['Holster', 'Gun Belt', 'Off-Hand Holster', 'Bandolier'],
      'Hogtying enemies and laying them side by side makes several of these ranks much easier.',
      [
        { detail: 'Kill three enemies with a knife.', tips: ['Hostile gang members at a camp or hideout are fair game.'] },
        {
          detail: 'Kill three enemies within 10 seconds using only throwing knives.',
          tips: ['Hogtie a few enemies, lay them side by side and throw quickly.'],
        },
        {
          detail: 'Kill three birds of prey using only tomahawks.',
          tips: ['Owls perch on the roofs of lonely cabins at night; an eagle often lands at the end of the dock at Swadbass Point.'],
        },
        {
          detail: 'Kill ten enemies with a shotgun using crafted ammo.',
          tips: ['Crafted shells at a hideout work well; hogtied enemies grouped together can be hit several at a time.'],
        },
        {
          detail: 'Kill five mounted enemies, using one throwing knife for each.',
          tips: ['Bounty hunters who chase you on horseback make good targets.'],
          synergy: ['Thrown from the saddle, these also count for Horseman 7 if that rank is active.'],
        },
        {
          detail: 'Kill four enemies at once with a single stick of dynamite.',
          tips: ['Hogtie four enemies, pile them together and throw the dynamite.'],
        },
        {
          detail: 'Kill four enemies in a row by throwing the same tomahawk and picking it up each time.',
          tips: ['Killing an animal between throws resets it, and a miss usually means starting again.'],
          synergy: ['A long throw can count for Sharpshooter 4 at the same time.'],
        },
        {
          detail: 'Kill 15 enemies with a long-barrelled sidearm.',
          tips: ["Fit a long barrel to a revolver or pistol at a gunsmith. The LeMat doesn't count."],
        },
        {
          detail: 'Kill nine unaware enemies from behind using a bow.',
          tips: ['The guards around Hanging Dog Ranch can be picked off one by one before anyone notices. Save first: one loud miss alerts everyone.'],
        },
        {
          detail: 'Kill a grizzly bear using only throwing knives, without taking any damage.',
          tips: ['Poison throwing knives make it far easier; fight from a rock it cannot climb.', "Grizzlies roam around Vetter's Echo and Cairn Lake in the Grizzlies."],
          synergy: ['Skin the bear afterwards for Master Hunter 5 if that rank is active.'],
        },
      ],
    ),
  ],
};

const CORE_SECTIONS: readonly ChecklistSection[] = [LEGENDARY_ANIMALS, LEGENDARY_FISH, GANG_HIDEOUTS, CHALLENGES];

/** Every checklist except memorial sites, which load lazily behind the epilogue gate. */
export const SECTIONS: readonly ChecklistSection[] = [...CORE_SECTIONS, ...COLLECTIBLE_SECTIONS];

export const loadMemorialSites = (): Promise<ChecklistSection> => import('./memorials').then((m) => m.MEMORIAL_SITES);
