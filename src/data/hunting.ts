/**
 * Hunting reference: Pearson’s satchels, Fence talismans and trinkets, the
 * clean-kill weapon matrix, where to find the animals, and the trappers,
 * fences and butchers that buy what you hunt. Story mode only.
 *
 * Every entry is written to be safe for a player who has just reached its
 * `unlock` chapter. Exact gating missions are kept here in the comments, not
 * in the visible text, so an early-chapter player is not shown the names of
 * story missions they have not reached:
 *  - Most legendary animals unlock after "Exit, Pursued by a Bruised Ego"
 *    (Chapter 2); the legendary panther after Master Hunter challenge 9; the
 *    legendary bull gator after "That’s Murfree Country" (Chapter 6); the
 *    legendary cougar, pronghorn and Tatanka bison after "The Wheel"
 *    (epilogue).
 *  - The camp ledger, needed for Pearson’s Leather Working Tools, opens after
 *    the debt from "Money Lending and Other Sins I & II" goes in the box.
 *  - The Emerald Ranch fence opens after "The Spines of America"; the horse
 *    fence after "Horse Flesh for Dinner" (Chapter 3).
 *  - Crafted talismans, trinkets and unused legendary parts carry over into
 *    the epilogue; satchels not crafted earlier can then be bought from a
 *    fence instead (not mentioned in Chapter 2 text for spoiler reasons).
 *
 * Size classes: Rockstar sorts animals into small, moderate, medium, large and
 * massive for weapon choice. The data model has small / moderate / large, so
 * medium, large and massive animals are all filed as 'large' and the game’s
 * own class is given in the tips where it changes the weapon.
 *
 * Sources (read and cross-checked; all text is our own wording):
 *  Satchels
 *   https://reddead.fandom.com/wiki/Satchel
 *   https://steamcommunity.com/sharedfiles/filedetails/?id=3793582827
 *   https://www.reddit.com/r/reddeadredemption/comments/9v0nkk/list_of_all_satchel_crafting_peltsskins/
 *   https://www.tech-spy.co.uk/2025/03/satchel-pelts-list-for-red-dead-redemption-2/
 *   https://www.rdr2.org/guides/story-mode/pearson-crafting-guide/
 *   https://www.ign.com/wikis/red-dead-redemption-2/Satchel_Upgrades
 *   https://www.ign.com/wikis/red-dead-redemption-2/Squirrel_Location_and_Perfect_Pelt_Hunting_Guide
 *   https://rankedboost.com/red-dead-redemption-2/badger/
 *   https://gamefaqs.gamespot.com/boards/200179-red-dead-redemption-2/77143458
 *   https://steamcommunity.com/app/1174180/discussions/0/3271310323774707937/
 *   https://www.reddit.com/r/reddeadredemption2/comments/17y995n/how_many_pelts_can_you_carry_on_your_horse/
 *  Talismans and trinkets
 *   https://reddead.fandom.com/wiki/Talismans_%26_Trinkets
 *   https://reddead.fandom.com/wiki/Alligator_Tooth_Talisman
 *   https://reddead.fandom.com/wiki/Bear_Claw_Talisman
 *   https://reddead.fandom.com/wiki/Bison_Horn_Talisman
 *   https://reddead.fandom.com/wiki/Boar_Tusk_Talisman
 *   https://reddead.fandom.com/wiki/Raven_Claw_Talisman
 *   https://reddead.fandom.com/wiki/Buck_Antler_Trinket
 *   https://reddead.fandom.com/wiki/Cougar_Fang_Trinket
 *   https://reddead.fandom.com/wiki/Coyote_Fang_Trinket
 *   https://reddead.fandom.com/wiki/Elk_Antler_Trinket
 *   https://reddead.fandom.com/wiki/Lion%27s_Paw_Trinket
 *   https://reddead.fandom.com/wiki/Panther%27s_Eye_Trinket
 *   https://reddead.fandom.com/wiki/Pronghorn_Horn_Trinket
 *   https://reddead.fandom.com/wiki/Tatanka_Bison_Horn_Trinket
 *   https://www.shacknews.com/article/108291/all-talismans-and-trinkets-in-red-dead-redemption-2
 *   https://www.powerpyx.com/red-dead-redemption-2-how-to-get-talismans/
 *   https://www.powerpyx.com/red-dead-redemption-2-how-to-get-trinkets/
 *   https://www.ign.com/wikis/red-dead-redemption-2/Talismans_and_Trinkets_Guide:_Legendary_Animal_Perks_from_the_Fence
 *   https://reddead.fandom.com/wiki/Legendary_Animals
 *   https://reddead.fandom.com/wiki/Legendary_Bullgator_%22Lacartus%22
 *   https://www.ign.com/wikis/red-dead-redemption-2/Legendary_Alligator_(Bull_Gator)_Location,_Skin,_and_Kill_Guide
 *   https://www.reddit.com/r/reddeadredemption/comments/b0gzc5/when_does_the_legendary_alligator_spawn/
 *   https://reddead.fandom.com/wiki/He%27s_British,_of_Course
 *   https://www.reddit.com/r/reddeadredemption/comments/9t3nbb/have_i_lost_the_only_lions_paw_in_the_game/
 *   https://steamcommunity.com/sharedfiles/filedetails/?id=3284244564
 *   https://steamcommunity.com/sharedfiles/filedetails/?id=3100436830
 *   https://www.reddit.com/r/reddeadredemption/comments/ubf5ml/what_carries_over_from_arthur_to_john_in_the/
 *   https://steamcommunity.com/app/1174180/discussions/0/3414305211872069815/
 *  Clean kills
 *   https://www.xainesworld.com/perfect-pelt-weapon-table-red-dead-redemption-2/
 *   https://www.powerpyx.com/red-dead-redemption-2-how-to-get-perfect-pelts/
 *   https://www.fandom.com/articles/rdr2-hunting-guide
 *   https://www.reddit.com/r/reddeadredemption2/comments/a3afo9/perfect_pelt_weapon_guide/
 *  Animals
 *   https://reddead.fandom.com/wiki/Deer_(RDR_2)
 *   https://reddead.fandom.com/wiki/Buck_(RDR_2)
 *   https://reddead.fandom.com/wiki/Elk_(RDR_2)
 *   https://reddead.fandom.com/wiki/Bison
 *   https://reddead.fandom.com/wiki/Raccoon_(RDR_2)
 *   https://reddead.fandom.com/wiki/Badger
 *   https://reddead.fandom.com/wiki/Squirrel
 *   https://reddead.fandom.com/wiki/Boar_(RDR_2)
 *   https://reddead.fandom.com/wiki/Iguana
 *   https://reddead.fandom.com/wiki/Panther
 *   https://reddead.fandom.com/wiki/Old_Harry_Fen
 *   https://www.reddit.com/r/RDR2/comments/1t4q835/help_for_panther_pls/
 *   https://reddead.fandom.com/wiki/Beaver_(RDR_2)
 *   https://rankedboost.com/red-dead-redemption-2/beaver/
 *   https://reddead.fandom.com/wiki/Rabbit
 *   https://reddead.fandom.com/wiki/Cougar_(RDR_2)
 *   https://reddead.fandom.com/wiki/Wolf_(RDR_2)
 *   https://reddead.fandom.com/wiki/Black_Bone_Forest
 *  Trappers, fences and butchers
 *   https://reddead.fandom.com/wiki/Trapper
 *   https://www.ign.com/wikis/red-dead-redemption-2/Trapper_Locations,_Legendary_Pelts_and_Outfits_Guide_(Where_to_Sell_Legendary_Bear_Pelt)
 *   https://www.rdr2.org/guides/red-dead-redemption-2-trapper-locations-guide/
 *   https://www.reddit.com/r/RDR2/comments/1te1zyd/found_this_map_that_displays_the_trapper_locations/
 *   https://reddead.fandom.com/wiki/Bearclaw_Camp
 *   https://reddead.fandom.com/wiki/Fence
 *   https://www.powerpyx.com/red-dead-redemption-2-fence-vendor-locations/
 *   https://reddead.fandom.com/wiki/Butcher
 *   https://www.powerpyx.com/red-dead-redemption-2-butcher-locations/
 */
import type { Animal, CleanKillRow, Ingredient, Satchel, Service, TrinketRecipe } from './model';

/* ------------------------------------------------------------------------ */
/* Animals                                                                  */
/* ------------------------------------------------------------------------ */

export const ANIMALS: readonly Animal[] = [
  {
    id: 'deer',
    name: 'Whitetail Deer (doe)',
    size: 'large',
    where:
      'Common everywhere outside New Austin and thickest in the eastern woods: the Heartlands, Scarlett Meadows and Big Valley are all good.',
    spots: [{ place: 'heartlands' }, { place: 'scarlett-meadows' }, { place: 'big-valley' }],
    unlock: 'c2',
    tips: [
      'Pearson wants the doe’s pelt (Perfect Deer Pelt), not the buck’s. Every satchel needs one, seven in all.',
      'Easily startled: shoot from long range with a rifle or a bow, aiming for the head or heart.',
      'Herbivore bait brings them in so you can study them first. Only a 3-star doe can give a perfect pelt.',
      'Deer pelts stack on the back of your horse, so you can bring several to camp in one trip.',
    ],
  },
  {
    id: 'buck',
    name: 'Whitetail Buck',
    size: 'large',
    where:
      'Found almost everywhere, most often in the east; scarce in Grizzlies West and New Austin. The Heartlands and Big Valley are reliable.',
    spots: [{ place: 'heartlands' }, { place: 'big-valley' }],
    unlock: 'c2',
    tips: [
      'A rifle, or a bow with plain arrows, gives a clean kill.',
      'Very hard to hit once running because they bound up and down: take a long scoped shot, or creep up crouched.',
      'Herbivore bait holds one still long enough to study it.',
    ],
  },
  {
    id: 'elk',
    name: 'Rocky Mountain Elk',
    size: 'large',
    where:
      'Northern country from Tall Trees up to Roanoke Ridge: Cumberland Forest, Big Valley, the Grizzlies and Roanoke Ridge. None in Lemoyne, the Heartlands, the Great Plains or New Austin.',
    spots: [{ place: 'cumberland-forest' }, { place: 'big-valley' }, { place: 'roanoke-ridge' }],
    unlock: 'c2',
    tips: [
      'You need two perfect elk pelts: one for the Tonics Satchel and one for the Kit Satchel.',
      'Most often seen in the early morning and early evening.',
      'Rockstar classes elk as massive: use a long scoped rifle or a bow with Improved Arrows, from as far away as you can. Plain arrows and repeaters are too weak.',
      'Too big to pick up: skin it where it falls. Only one big pelt fits on your horse at a time.',
    ],
  },
  {
    id: 'bison',
    name: 'American Bison',
    size: 'large',
    where:
      'Open grassland: the south-western Heartlands west of Emerald Ranch, and the Great Plains. Almost always in herds.',
    spots: [{ place: 'heartlands' }, { place: 'great-plains' }],
    unlock: 'c2',
    tips: [
      'A herd makes it easy to find a 3-star animal: study several with binoculars before you shoot.',
      'A sniper rifle with regular ammo drops one in a single shot; other rifles need Express ammo. Improved Arrows also work.',
      'Massive class: skin it where it falls. The big pelt rides on your horse on its own, so take it straight to camp.',
    ],
  },
  {
    id: 'raccoon',
    name: 'Raccoon',
    size: 'moderate',
    where:
      'Almost everywhere except the New Austin deserts (Cholla Springs, Rio Bravo and Gaptooth Ridge); rare in Grizzlies West.',
    spots: [{ place: 'heartlands' }, { place: 'scarlett-meadows' }, { place: 'roanoke-ridge' }],
    unlock: 'c2',
    tips: [
      'Use the Varmint Rifle and aim for the head.',
      'Small pelt: skin it and the pelt goes into your satchel until you reach Pearson.',
    ],
  },
  {
    id: 'badger',
    name: 'American Badger',
    size: 'moderate',
    where:
      'Common across most of the map except the snowy north. Best around Rhodes in south-west Lemoyne, and in Tall Trees west of Blackwater.',
    spots: [{ place: 'rhodes' }, { place: 'tall-trees' }],
    unlock: 'c2',
    tips: [
      'Varmint Rifle to the head; anything heavier wrecks the pelt.',
      'Low, grey and easy to lose in long grass: Eagle Eye helps you spot one before it spots you.',
    ],
  },
  {
    id: 'squirrel',
    name: 'Squirrel',
    size: 'small',
    where:
      'Woodland across the map; fewest in Grizzlies West, Cholla Springs, the Great Plains and Bayou Nwa.',
    spots: [{ place: 'heartlands' }, { place: 'big-valley' }, { place: 'scarlett-meadows' }],
    unlock: 'c2',
    tips: [
      'A bow with Small Game Arrows is the only reliable clean kill; even the Varmint Rifle can spoil it.',
      'Get close and steady before you loose: it is a tiny target.',
      // medium confidence: most sources say Perfect Squirrel Pelt, two (rdr2.org, a Steam guide) say Carcass.
      'Some guides list the satchel item as a perfect squirrel carcass instead of a pelt. If Pearson will not take the pelt, bring a perfect carcass.',
    ],
  },
  {
    id: 'boar',
    name: 'Wild Boar',
    size: 'large',
    where:
      'Commonest all over Lemoyne, especially its marshes and woods; also in southern and western West Elizabeth.',
    spots: [{ place: 'scarlett-meadows' }, { place: 'bluewater-marsh' }, { place: 'bayou-nwa' }],
    unlock: 'c2',
    tips: [
      'A rifle, or a bow with plain or poison arrows, gives a perfect pelt.',
      'It cannot be picked up like a deer: skin it where it falls and carry the pelt on your horse.',
    ],
  },
  {
    id: 'iguana',
    name: 'Green Iguana',
    size: 'moderate',
    where:
      'Green iguanas live on the large island on the eastern side of Flat Iron Lake, in Lemoyne. It is the reliable place for the Materials Satchel.',
    // medium confidence: island position estimated from "eastern side of Flat Iron Lake"; no gazetteer place for it.
    spots: [{ place: 'flat-iron-lake', nudge: [300, 200] }],
    unlock: 'c2',
    tips: [
      'Use the Varmint Rifle for a clean kill.',
      'Study each one first: you need a 3-star iguana for the Perfect Iguana Skin.',
    ],
  },
  {
    id: 'panther',
    name: 'Panther',
    size: 'large',
    where:
      'Lemoyne only. The woods around Old Harry Fen, south-east of Braithwaite Manor in Scarlett Meadows, are the surest bet; also north of Lakay in Bayou Nwa.',
    spots: [
      // medium confidence: Old Harry Fen is not in the gazetteer; pin estimated from "south-east of Braithwaite Manor".
      { place: 'braithwaite-manor', nudge: [450, -250] },
      { place: 'lakay', nudge: [0, 300] },
    ],
    unlock: 'c2',
    tips: [
      'Very aggressive and hard to see in cover: keep a rifle or bow drawn and use Eagle Eye.',
      // medium confidence: respawn time and hours come from one wiki page.
      'Only one panther is around Old Harry Fen at a time and a new one takes about three in-game days. Late evening, about 10.30 to 11.30 pm, is the likeliest time.',
      'For a perfect pelt, shoot it in the head with a rifle using Split Point, High Velocity or Express ammo, or with an Improved Arrow. Explosive ammo drops it to one star.',
      'Predator bait in an open clearing draws it out where you can see it coming.',
    ],
  },
  {
    id: 'beaver',
    name: 'North American Beaver',
    // medium confidence: the in-game compendium names the Varmint Rifle (moderate); some tables list beaver as medium.
    size: 'moderate',
    where:
      'Rivers and lakes with dams: Owanjila in Big Valley, the north end of Lake Isabella, and Huron Glen on the Kamassa River in Roanoke Ridge.',
    spots: [
      { place: 'owanjila' },
      { place: 'lake-isabella', nudge: [0, 250] },
      // medium confidence: Huron Glen is not in the gazetteer; pinned on the Roanoke stretch of the Kamassa.
      { place: 'kamassa-river-north' },
    ],
    unlock: 'c2',
    tips: [
      'Varmint Rifle, ideally scoped, aimed at the head: a body shot only wounds it.',
      'Shoot while it is on the bank, from a distance. A startled beaver dives into the water and you lose the pelt.',
      'Dead Eye makes the head shot much easier.',
    ],
  },
  {
    id: 'rabbit',
    name: 'Black-tailed Jackrabbit',
    size: 'moderate',
    where: 'Common almost everywhere in open grass and scrub.',
    spots: [{ place: 'heartlands' }, { place: 'big-valley' }, { place: 'great-plains' }],
    unlock: 'c2',
    tips: [
      'One shot from the Varmint Rifle keeps the pelt perfect.',
      'They bolt from a galloping horse or a running player: walk slowly or crouch.',
      'Small pelt: it goes into your satchel.',
    ],
  },
  {
    id: 'cougar',
    name: 'Cougar',
    size: 'large',
    where:
      'Remote forest and hills: western Big Valley around Black Bone Forest (north of Owanjila), and Roanoke Ridge, including Roanoke Valley, both sides of Brandywine Drop and the coast between Annesburg and Van Horn.',
    spots: [
      { place: 'owanjila', nudge: [-250, 350] },
      { place: 'brandywine-drop' },
      { place: 'roanoke-ridge' },
    ],
    unlock: 'c2',
    tips: [
      'An ambush hunter that can kill you in seconds: keep a weapon drawn and Dead Eye topped up in cougar country.',
      'A rifle, or a bow with Improved or Poison Arrows, gives a perfect pelt.',
      'A poison arrow slows it down long enough to study it before the finishing shot.',
    ],
  },
  {
    id: 'wolf',
    name: 'Wolf',
    size: 'large',
    where:
      'Packs roam Big Valley around Hanging Dog Ranch, Cumberland Forest, Tall Trees, the hills east of Aurora Basin and far north of O’Creagh’s Run. Timber wolves live west of Cairn Lake.',
    spots: [
      { place: 'hanging-dog-ranch' },
      { place: 'cairn-lake', nudge: [-300, 0] },
      { place: 'cumberland-forest' },
    ],
    unlock: 'c2',
    tips: [
      'Packs of three to six: shoot from high ground or long range with a rifle, or use arrows.',
      'Wolves will not follow you into water, and a pack that loses most of its members usually runs.',
      // medium confidence: day and night variants from one wiki page.
      'Grey wolves are about by day; the timber wolves west of Cairn Lake come out at night.',
    ],
  },
];

/* ------------------------------------------------------------------------ */
/* Pearson’s satchels                                                       */
/* ------------------------------------------------------------------------ */

// medium confidence: the "donate for crafting" menu choice is named by one guide (Steam).
const PEARSON =
  'Pearson needs the Leather Working Tools ($225 in the camp ledger, which opens during Chapter 2) before he can craft any satchel. Hand him each perfect pelt and choose to donate it for crafting.';

export const SATCHELS: readonly Satchel[] = [
  {
    id: 'provisions-satchel',
    name: 'Provisions Satchel',
    effect: 'Doubles how many provisions (food and drink) you can carry.',
    needs: [
      { animal: 'deer', item: 'Perfect Deer Pelt', count: 1 },
      { animal: 'bison', item: 'Perfect Bison Pelt', count: 1 },
      { animal: 'raccoon', item: 'Perfect Raccoon Pelt', count: 1 },
    ],
    unlock: 'c2',
    note: `${PEARSON} The recipe appears once the provisions wagon has been upgraded twice. A bison pelt is too big for the satchel: it rides alone on your horse, so take it off and carry it to Pearson.`,
  },
  {
    id: 'tonics-satchel',
    name: 'Tonics Satchel',
    effect: 'Doubles how many tonics you can carry.',
    needs: [
      { animal: 'deer', item: 'Perfect Deer Pelt', count: 1 },
      { animal: 'buck', item: 'Perfect Buck Pelt', count: 1 },
      { animal: 'elk', item: 'Perfect Elk Pelt', count: 1 },
    ],
    unlock: 'c2',
    note: `${PEARSON} The recipe appears once the medicine wagon has been upgraded twice. An elk pelt rides alone on your horse; carry it to Pearson by hand.`,
  },
  {
    id: 'ingredients-satchel',
    name: 'Ingredients Satchel',
    effect: 'Doubles how many ingredients, such as herbs, you can carry.',
    needs: [
      { animal: 'deer', item: 'Perfect Deer Pelt', count: 1 },
      { animal: 'badger', item: 'Perfect Badger Pelt', count: 1 },
      // medium confidence: two of seven sources name this a Perfect Squirrel Carcass.
      { animal: 'squirrel', item: 'Perfect Squirrel Pelt', count: 1 },
    ],
    unlock: 'c2',
    note: `${PEARSON} The recipe appears after you donate five animal carcasses to Pearson. The squirrel needs Small Game Arrows and the badger the Varmint Rifle.`,
  },
  {
    id: 'materials-satchel',
    name: 'Materials Satchel',
    effect: 'Doubles how many crafting materials you can carry.',
    needs: [
      { animal: 'deer', item: 'Perfect Deer Pelt', count: 1 },
      { animal: 'boar', item: 'Perfect Boar Pelt', count: 1 },
      { animal: 'iguana', item: 'Perfect Iguana Skin', count: 1 },
    ],
    unlock: 'c2',
    note: `${PEARSON} The recipe appears after you craft three recipes at a scout fire. Green iguanas live on the large island on the eastern side of Flat Iron Lake.`,
  },
  {
    id: 'kit-satchel',
    name: 'Kit Satchel',
    effect: 'Doubles how many kit items you can carry.',
    needs: [
      { animal: 'deer', item: 'Perfect Deer Pelt', count: 1 },
      { animal: 'elk', item: 'Perfect Elk Pelt', count: 1 },
      { animal: 'panther', item: 'Perfect Panther Pelt', count: 1 },
    ],
    unlock: 'c2',
    note: `${PEARSON} The recipe appears after you donate three valuables to the camp. Panthers live only in Lemoyne and can take a while to find, so start early.`,
  },
  {
    id: 'valuables-satchel',
    name: 'Valuables Satchel',
    effect: 'Doubles how many valuables you can carry.',
    needs: [
      { animal: 'deer', item: 'Perfect Deer Pelt', count: 1 },
      { animal: 'beaver', item: 'Perfect Beaver Pelt', count: 1 },
      { animal: 'rabbit', item: 'Perfect Rabbit Pelt', count: 1 },
    ],
    unlock: 'c2',
    // medium confidence: the Varmint Rifle price is from one wiki page and varies with honour.
    note: `${PEARSON} The recipe appears after you put $50 of your own money in the camp box. Beaver and rabbit both need the Varmint Rifle (about $72 at a gunsmith).`,
  },
  {
    id: 'legend-of-the-east-satchel',
    name: 'Legend of the East Satchel',
    effect: 'Raises the carry limit of most items to 99. Watches stay capped at 5.',
    needs: [
      { animal: 'deer', item: 'Perfect Deer Pelt', count: 1 },
      { animal: 'cougar', item: 'Perfect Cougar Pelt', count: 1 },
      { animal: 'wolf', item: 'Perfect Wolf Pelt', count: 1 },
    ],
    needsSatchels: [
      'provisions-satchel',
      'tonics-satchel',
      'ingredients-satchel',
      'materials-satchel',
      'kit-satchel',
      'valuables-satchel',
    ],
    unlock: 'c2',
    note: 'Craft the other six satchels first. All seven together take 7 perfect deer pelts, 2 perfect elk pelts and one perfect pelt or skin each of bison, raccoon, buck, badger, squirrel, boar, iguana, panther, beaver, rabbit, cougar and wolf.',
  },
];

/* ------------------------------------------------------------------------ */
/* Fence talismans and trinkets                                             */
/* ------------------------------------------------------------------------ */

const legendary = (item: string, id: string, where: string): Ingredient => ({
  item,
  count: 1,
  kind: 'legendary',
  legendary: `legendary-animals.${id}`,
  where,
});

const KEEPS = 'Once crafted it works passively and stays with you for the rest of the game.';
const FENCE = 'Take the ingredients to any fence and pay the price to craft it.';

export const TRINKETS: readonly TrinketRecipe[] = [
  {
    id: 'alligator-tooth-talisman',
    name: 'Alligator Tooth Talisman',
    kind: 'talisman',
    effect: 'Your Dead Eye core drains 10% more slowly.',
    price: 40,
    ingredients: [
      legendary('Legendary Alligator Tooth', 'bull-gator', 'Legendary bull gator, in the swamps of Bayou Nwa south of Lagras.'),
      {
        item: 'Gold Jointed Bracelet',
        count: 1,
        kind: 'jewellery',
        where: 'Random loot from bodies, drawers, houses and lockboxes.',
      },
      {
        item: 'Vintage Civil War Handcuffs',
        count: 1,
        kind: 'valuable',
        where: 'Posted to you a day or two after you mail your first full set of cigarette cards to the stranger who collects them.',
      },
    ],
    unlock: 'c6',
    note: `The legendary bull gator only appears after That’s Murfree Country. ${FENCE} ${KEEPS}`,
  },
  {
    id: 'bear-claw-talisman',
    name: 'Bear Claw Talisman',
    kind: 'talisman',
    effect: 'Your Health core drains 10% more slowly.',
    price: 34.75,
    ingredients: [
      legendary('Legendary Bear Claw', 'bharati-grizzly-bear', 'Legendary Bharati grizzly bear, in Grizzlies East.'),
      {
        item: 'Silver Chain Bracelet',
        count: 1,
        kind: 'jewellery',
        where: 'Random loot from bodies, drawers, houses and lockboxes.',
      },
      {
        item: 'Quartz Chunk',
        count: 1,
        kind: 'valuable',
        where: 'Posted to you after you mail the location of your first dinosaur bone to the stranger who collects them.',
      },
    ],
    unlock: 'c2',
    note: `The legendary bear can be hunted from partway through Chapter 2. ${FENCE} ${KEEPS}`,
  },
  {
    id: 'bison-horn-talisman',
    name: 'Bison Horn Talisman',
    kind: 'talisman',
    effect: 'Your Stamina core drains 10% more slowly.',
    price: 38.5,
    ingredients: [
      legendary('Legendary Bison Horn', 'white-bison', 'Legendary white bison, by Lake Isabella.'),
      {
        item: 'Abalone Shell Fragment',
        count: 1,
        kind: 'valuable',
        where: 'Inside a house on the north side of Rhodes.',
      },
      {
        item: 'Silver Earring',
        count: 1,
        kind: 'jewellery',
        where: 'Random loot from bodies, drawers, houses and lockboxes.',
      },
    ],
    unlock: 'c2',
    note: `The legendary white bison can be hunted from partway through Chapter 2. ${FENCE} ${KEEPS}`,
  },
  {
    id: 'boar-tusk-talisman',
    name: 'Boar Tusk Talisman',
    kind: 'talisman',
    effect: 'Your horse’s Health and Stamina cores drain 10% more slowly.',
    price: 31,
    ingredients: [
      legendary('Legendary Boar Tusk', 'boar', 'Legendary boar, in Bluewater Marsh.'),
      {
        item: 'Gold Earring',
        count: 1,
        kind: 'jewellery',
        where: 'Random loot from bodies, drawers, houses and lockboxes.',
      },
      {
        item: 'Cobalt Petrified Wood',
        count: 1,
        kind: 'valuable',
        where: 'Lockbox on a cart in a small cave at the foot of the mountains north-west of Lake Isabella.',
      },
    ],
    unlock: 'c2',
    note: `The legendary boar can be hunted from partway through Chapter 2. ${FENCE} ${KEEPS}`,
  },
  {
    id: 'raven-claw-talisman',
    name: 'Raven Claw Talisman',
    kind: 'talisman',
    // medium confidence: Fandom and PowerPyx say 20%, Shacknews says 10%.
    effect: 'Your weapons degrade 20% more slowly.',
    price: 29,
    ingredients: [
      {
        item: 'Old Brass Compass',
        count: 1,
        kind: 'valuable',
        where: 'Reward for mailing all ten rock carvings to the stranger who asks for them, then collect it at the quest giver’s cabin.',
      },
    ],
    // medium confidence: possible from Chapter 2 once all ten carvings are found, though most players finish later.
    unlock: 'c2',
    note: `Needs all ten rock carvings, so most players craft it late. ${FENCE} ${KEEPS}`,
  },
  {
    id: 'beaver-tooth-trinket',
    name: 'Beaver Tooth Trinket',
    kind: 'trinket',
    effect: 'Your weapons degrade 10% more slowly.',
    price: 18.25,
    ingredients: [
      legendary('Legendary Beaver Tooth', 'beaver', 'Legendary beaver, around Butcher Creek in Roanoke Ridge, south-west of Annesburg.'),
    ],
    unlock: 'c2',
    note: `The legendary beaver can be hunted from partway through Chapter 2. ${FENCE} ${KEEPS}`,
  },
  {
    id: 'buck-antler-trinket',
    name: 'Buck Antler Trinket',
    kind: 'trinket',
    effect: 'Raises the chance of better-quality pelts and parts when you skin.',
    price: 22,
    ingredients: [legendary('Legendary Buck Antler', 'buck', 'Legendary buck, in the south of Black Bone Forest, Big Valley.')],
    unlock: 'c2',
    // medium confidence: the "never above the animal's own stars" limit comes from one wiki page.
    note: `It cannot lift a pelt above the animal’s own star rating, so you still need a 3-star animal. Worth crafting early. ${FENCE} ${KEEPS}`,
  },
  {
    id: 'cougar-fang-trinket',
    name: 'Cougar Fang Trinket',
    kind: 'trinket',
    effect: 'You earn 10% more Stamina XP.',
    price: 20.5,
    ingredients: [legendary('Legendary Cougar Fang', 'cougar', 'Legendary cougar, in Gaptooth Ridge, New Austin.')],
    unlock: 'e1',
    note: `The legendary cougar only appears once the epilogue is under way, so this is crafted in the epilogue. ${FENCE} ${KEEPS}`,
  },
  {
    id: 'coyote-fang-trinket',
    name: 'Coyote Fang Trinket',
    kind: 'trinket',
    effect: 'You earn 10% more Dead Eye XP.',
    price: 21.25,
    ingredients: [legendary('Legendary Coyote Fang', 'coyote', 'Legendary coyote, in Scarlett Meadows.')],
    unlock: 'c2',
    note: `The legendary coyote can be hunted from partway through Chapter 2. ${FENCE} ${KEEPS}`,
  },
  {
    id: 'elk-antler-trinket',
    name: 'Elk Antler Trinket',
    kind: 'trinket',
    effect: 'You loot 10% more money.',
    price: 22.75,
    ingredients: [legendary('Legendary Elk Antler', 'elk', 'Legendary elk, near Bacchus Station.')],
    unlock: 'c2',
    note: `The legendary elk can be hunted from partway through Chapter 2. ${FENCE} ${KEEPS}`,
  },
  {
    id: 'fox-claw-trinket',
    name: 'Fox Claw Trinket',
    kind: 'trinket',
    effect: 'Eagle Eye lasts 5 seconds longer.',
    price: 23.5,
    ingredients: [legendary('Legendary Fox Claw', 'fox', 'Legendary fox, just north of the Rhodes fence.')],
    unlock: 'c2',
    note: `The legendary fox can be hunted from partway through Chapter 2. ${FENCE} ${KEEPS}`,
  },
  {
    id: 'lions-paw-trinket',
    name: 'Lion’s Paw Trinket',
    kind: 'trinket',
    effect: 'You earn 10% more Stamina XP.',
    price: 19.75,
    ingredients: [
      {
        item: 'Lion’s Paw',
        count: 1,
        kind: 'other',
        where: 'Loot it from the lion in the He’s British, of Course stranger missions.',
      },
    ],
    unlock: 'c3',
    note: `Missable: there is only one Lion’s Paw. After the lion goes down, loot the paw before you leave. ${FENCE} ${KEEPS}`,
  },
  {
    id: 'moose-antler-trinket',
    name: 'Moose Antler Trinket',
    kind: 'trinket',
    effect: 'You earn 10% more Health XP.',
    price: 19,
    ingredients: [legendary('Legendary Moose Antler', 'moose', 'Legendary moose, in Roanoke Ridge.')],
    unlock: 'c2',
    note: `The legendary moose can be hunted from partway through Chapter 2. ${FENCE} ${KEEPS}`,
  },
  {
    id: 'panthers-eye-trinket',
    name: 'Panther’s Eye Trinket',
    kind: 'trinket',
    effect: 'Dead Eye drains 10% more slowly for 3 seconds.',
    price: 25,
    ingredients: [legendary('Legendary Panther Eye', 'panther', 'Legendary panther (Giaguaro), in Lemoyne.')],
    // medium confidence: gated by Master Hunter challenge 9 rather than a chapter; Chapter 2 is the earliest possible.
    unlock: 'c2',
    note: `The legendary panther only appears after you complete Master Hunter challenge 9. ${FENCE} ${KEEPS}`,
  },
  {
    id: 'pronghorn-horn-trinket',
    name: 'Pronghorn Horn Trinket',
    kind: 'trinket',
    effect: 'Carcasses stowed on your horse no longer rot.',
    price: 24.5,
    ingredients: [legendary('Legendary Pronghorn Horn', 'pronghorn', 'Legendary pronghorn, around Del Lobo Rock.')],
    unlock: 'e1',
    note: `The legendary pronghorn only appears once the epilogue is under way. ${FENCE} ${KEEPS}`,
  },
  {
    id: 'ram-horn-trinket',
    name: 'Ram Horn Trinket',
    kind: 'trinket',
    effect: 'Picking oregano, creeping thyme or wild mint gives twice as much.',
    price: 17.5,
    ingredients: [legendary('Legendary Ram Horn', 'ram', 'Legendary bighorn ram, around Cattail Pond.')],
    unlock: 'c2',
    note: `The legendary ram can be hunted from partway through Chapter 2. ${FENCE} ${KEEPS}`,
  },
  {
    id: 'tatanka-bison-horn-trinket',
    name: 'Tatanka Bison Horn Trinket',
    kind: 'trinket',
    effect: 'You take 10% less melee damage.',
    price: 16.75,
    ingredients: [legendary('Legendary Tatanka Bison Horn', 'tatanka-bison', 'Legendary Tatanka bison, in Hennigan’s Stead.')],
    unlock: 'e1',
    note: `The legendary Tatanka bison only appears once the epilogue is under way. ${FENCE} ${KEEPS}`,
  },
  {
    id: 'wolf-heart-trinket',
    name: 'Wolf Heart Trinket',
    kind: 'trinket',
    effect: 'Your resistance to alcohol is doubled.',
    price: 16,
    ingredients: [legendary('Legendary Wolf Heart', 'wolf', 'Legendary wolf, around Cotorra Springs.')],
    unlock: 'c2',
    note: `The legendary wolf can be hunted from partway through Chapter 2. ${FENCE} ${KEEPS}`,
  },
];

/** Extra advice for items that must not be sold, keyed by exact item name. */
export const KEEP_NOTES: Readonly<Record<string, string>> = {
  'Gold Jointed Bracelet':
    'Do not sell or donate your first one: the Alligator Tooth Talisman needs it. It turns up as random loot on bodies and in drawers, houses and lockboxes, so keep one as soon as you find it.',
  'Silver Chain Bracelet':
    'Do not sell or donate your first one: the Bear Claw Talisman needs it. Random loot from bodies, drawers, houses and lockboxes.',
  'Silver Earring':
    'Do not sell or donate your first one: the Bison Horn Talisman needs it. Common random loot from bodies, drawers, houses and lockboxes, and easy to sell by mistake.',
  'Gold Earring':
    'Do not sell or donate your first one: the Boar Tusk Talisman needs it. Random loot from bodies, drawers, houses and lockboxes.',
  'Vintage Civil War Handcuffs':
    'Keep for the Alligator Tooth Talisman. There is only one: it arrives by post a day or two after you mail your first complete set of cigarette cards to the stranger who collects them.',
  'Quartz Chunk':
    'Keep for the Bear Claw Talisman. It arrives by post after you mail the location of your first dinosaur bone to the stranger who collects them.',
  'Abalone Shell Fragment':
    'Keep for the Bison Horn Talisman. Found inside a house on the north side of Rhodes.',
  'Cobalt Petrified Wood':
    'Keep for the Boar Tusk Talisman. It is in a lockbox on a cart in a small cave at the foot of the mountains north-west of Lake Isabella.',
  'Old Brass Compass':
    'Keep for the Raven Claw Talisman. Mail all ten rock carvings to the stranger who asks for them; about two in-game days later a letter invites you to the quest giver’s cabin. Take the compass on that visit, as you may not get back in later.',
};

/* ------------------------------------------------------------------------ */
/* Clean-kill matrix                                                        */
/* ------------------------------------------------------------------------ */

export const CLEAN_KILL: readonly CleanKillRow[] = [
  {
    size: 'small',
    label: 'Small animals',
    examples: ['Squirrel', 'Chipmunk', 'Rat', 'Bat', 'Songbirds', 'Toad', 'Snake'],
    best: [
      {
        weapon: 'Bow',
        ammo: 'Small Game Arrows',
        note: 'The one clean-kill choice for this size; the Varmint Rifle sometimes damages the pelt.',
      },
    ],
    avoid: [
      'Rifles, repeaters, revolvers and shotguns: they blow the carcass apart or leave a ruined pelt.',
      'Plain, poison, fire or dynamite arrows: far too much for a tiny animal.',
    ],
    tips: [
      'Get close and steady first: these are very small targets, and a miss sends them running.',
      'Aim for the head. A shot anywhere else can lower the quality.',
      'Study the animal with binoculars first: only a 3-star animal can give a perfect pelt.',
    ],
  },
  {
    size: 'moderate',
    label: 'Moderate animals',
    examples: ['Rabbit', 'Raccoon', 'Badger', 'Beaver', 'Iguana', 'Skunk', 'Possum', 'Muskrat', 'Armadillo', 'Turkey', 'Hawk', 'Owl'],
    best: [
      {
        weapon: 'Varmint Rifle',
        ammo: 'Varmint (.22) ammo',
        note: 'About $72 from a gunsmith; add a scope for longer shots.',
      },
    ],
    avoid: [
      'Repeaters, rifles and shotguns: too powerful for this size and they spoil the pelt.',
      'Bows: the game lists only the Varmint Rifle as the clean-kill weapon for this size.',
      'Explosive or incendiary ammo of any kind.',
    ],
    tips: [
      'Aim for the head. A heart shot can still mark the pelt on animals this small.',
      'Beavers need a head shot even with the Varmint Rifle: a body shot only wounds them and they dive into the water.',
      'Walk or crouch: moderate animals bolt from a galloping horse or a running player.',
      'Small pelts go straight into your satchel; you can also stow the whole carcass on your horse.',
    ],
  },
  {
    size: 'large',
    label: 'Large animals (Rockstar’s medium, large and massive)',
    examples: ['Coyote', 'Fox', 'Deer', 'Buck', 'Boar', 'Wolf', 'Cougar', 'Panther', 'Bighorn Ram', 'Pronghorn', 'Elk', 'Bison', 'Moose', 'Bear', 'Alligator'],
    best: [
      {
        weapon: 'Rifle (Springfield or Bolt Action)',
        ammo: 'Regular, Split Point, High Velocity or Express',
        note: 'Good for everything from coyotes to cougars. Use Express on the biggest game.',
      },
      {
        weapon: 'Sniper rifle (Rolling Block or Carcano)',
        ammo: 'Regular, Split Point, High Velocity or Express',
        note: 'Best for massive animals: a sniper with regular ammo drops a bison in one shot.',
      },
      {
        weapon: 'Bow',
        ammo: 'Arrows; Improved or Poison Arrows for massive animals',
        note: 'Plain arrows suit coyotes, foxes, deer and boar. Bears, elk, bison and moose need Improved or Poison Arrows.',
      },
      {
        weapon: 'Repeater (Carbine, Lancaster or Litchfield)',
        ammo: 'Regular, Split Point, High Velocity or Express',
        note: 'Medium animals only, such as coyotes and foxes.',
      },
      {
        weapon: 'Throwing knives',
        ammo: 'Poison throwing knives',
        note: 'Silent and clean on all of these; plain throwing knives only suit medium animals.',
      },
      {
        weapon: 'Shotgun',
        ammo: 'Slugs',
        note: 'Massive animals only, at close range.',
      },
    ],
    avoid: [
      'Explosive or incendiary rounds, fire arrows and dynamite: they ruin the pelt.',
      'Repeaters on anything deer-sized or bigger: not enough power for a one-shot kill.',
      'The Varmint Rifle and Small Game Arrows: they only wound big animals.',
      'Shotgun buckshot: pellets spread across the pelt. Only slugs, and only on massive animals.',
      'A second shot: every extra hit lowers the quality.',
    ],
    tips: [
      'Study first with binoculars: only a 3-star animal can give a perfect pelt.',
      'Make the first shot count: head, heart or lungs. Later in the story your Dead Eye can mark the critical spots in red.',
      'Use bait and keep downwind: herbivore bait for deer, elk and bison, predator bait for wolves, cougars and panthers.',
      'A poison arrow or knife lets a dangerous animal weaken before you finish it, and buys time to study it.',
      'Deer-sized pelts stack on your horse. Elk, bison, bear and moose cannot be picked up: skin them where they fall, and only one of their big pelts fits on the horse at a time.',
      // medium confidence: pelt versus carcass decay inferred from the Pronghorn Horn Trinket and trapper and butcher pages.
      'A stowed carcass slowly rots and loses value; a pelt keeps. Skin anything you are not selling whole straight away.',
    ],
  },
  {
    size: 'legendary',
    label: 'Legendary animals',
    examples: ['Legendary Buck', 'Legendary Bharati Grizzly Bear', 'Legendary Wolf', 'Legendary Moose', 'Legendary Bighorn Ram'],
    best: [
      {
        weapon: 'Rifle or sniper rifle',
        ammo: 'Express or High Velocity',
        note: 'Ends the fight fast; the pelt is perfect whatever you use.',
      },
      {
        weapon: 'Bow',
        ammo: 'Improved or Poison Arrows',
        note: 'Quiet, and poison slows the fast or dangerous ones.',
      },
    ],
    avoid: [
      'Walking up to a dangerous one without Dead Eye ready and a tonic or two: they hit much harder than normal animals.',
      'Riding off before you skin it: a legendary animal never appears again in the same save once killed.',
    ],
    tips: [
      'In the marked area, use Eagle Eye to follow three clues; the third leads you to the animal.',
      'Legendary pelts are always perfect in story mode, whatever weapon or ammo you use.',
      'Sell the legendary pelt to a trapper to unlock its clothing or saddle. The separate legendary part (antler, claw, tooth and so on) goes to a fence for a trinket or talisman.',
      'Most legendary animals can be hunted from partway through Chapter 2.',
    ],
  },
];

/* ------------------------------------------------------------------------ */
/* Trappers, fences and butchers                                            */
/* ------------------------------------------------------------------------ */

export const SERVICES: readonly Service[] = [
  // Trappers
  {
    id: 'trapper-saint-denis',
    kind: 'trapper',
    name: 'Saint Denis Trapper',
    spot: { place: 'saint-denis' },
    unlock: 'c2',
    note: 'A permanent stall in the outdoor market. Buys pelts, carcasses and legendary pelts, and makes clothing and saddles from them.',
  },
  {
    id: 'trapper-roanoke-ridge',
    kind: 'trapper',
    name: 'Roanoke Ridge Trapper',
    // medium confidence: pin estimated from "directly west of Elysian Pool".
    spot: { place: 'elysian-pool', nudge: [-450, 0] },
    unlock: 'c2',
    note: 'In the woods directly west of Elysian Pool, north-east of Emerald Ranch and south-west of Annesburg.',
  },
  {
    id: 'trapper-riggs-station',
    kind: 'trapper',
    name: 'Big Valley Trapper (Riggs Station)',
    spot: { place: 'riggs-station', nudge: [250, 100] },
    unlock: 'c2',
    note: 'On a hilltop just east of Riggs Station.',
  },
  {
    id: 'trapper-black-bone-forest',
    kind: 'trapper',
    name: 'Big Valley Trapper (Black Bone Forest)',
    // medium confidence: pin estimated; Black Bone Forest lies north of Owanjila and the trapper just west of it.
    spot: { place: 'owanjila', nudge: [-420, 440] },
    unlock: 'c2',
    note: 'Just west of Black Bone Forest, in the far west of Big Valley north of Owanjila.',
  },
  {
    id: 'trapper-tall-trees',
    kind: 'trapper',
    name: 'Tall Trees Trapper',
    // medium confidence: pin estimated from "due west of Bear Claw, almost at the river"; Bear Claw is just south of Manzanita Post.
    spot: { place: 'manzanita-post', nudge: [-350, -200] },
    unlock: 'e1',
    note: 'Due west of the Bear Claw cabins (just south of Manzanita Post), almost at the Lower Montana River. Only open in the epilogue.',
  },
  // Fences
  {
    id: 'fence-rhodes',
    kind: 'fence',
    name: 'Rhodes Fence',
    spot: { place: 'rhodes', nudge: [0, 120] },
    unlock: 'c2',
    note: 'North of the town centre. Buys stolen goods and valuables, and crafts talismans and trinkets.',
  },
  {
    id: 'fence-saint-denis',
    kind: 'fence',
    name: 'Saint Denis Pawnbroker',
    spot: { place: 'saint-denis' },
    unlock: 'c2',
    note: 'By the market on the east side of the city. Buys stolen goods and valuables, and crafts talismans and trinkets.',
  },
  {
    id: 'fence-van-horn',
    kind: 'fence',
    name: 'Van Horn Trading Post',
    spot: { place: 'van-horn' },
    unlock: 'c2',
    note: 'The fence in Van Horn. Buys stolen goods and valuables, and crafts talismans and trinkets.',
  },
  {
    id: 'fence-emerald-ranch',
    kind: 'fence',
    name: 'Emerald Ranch Fence',
    spot: { place: 'emerald-ranch' },
    unlock: 'c2',
    note: 'Opens partway through Chapter 2. Works as a normal fence and also buys stolen wagons.',
  },
  {
    id: 'fence-horses-clemens-cove',
    kind: 'fence',
    // medium confidence: one wiki page lists this horse fence for story mode.
    name: 'Davies Brothers Horse Fence',
    spot: { place: 'clemens-cove' },
    unlock: 'c3',
    note: 'At Clemens Cove. Horses only: pays more than a stable for stolen or wild horses. Opens after Horse Flesh for Dinner.',
  },
  // Butchers
  {
    id: 'butcher-valentine',
    kind: 'butcher',
    name: 'Valentine Butcher',
    spot: { place: 'valentine' },
    unlock: 'c2',
    note: 'North-west corner of town, by the road. Buys carcasses, pelts and meat, paying by quality.',
  },
  {
    id: 'butcher-rhodes',
    kind: 'butcher',
    name: 'Rhodes Butcher',
    spot: { place: 'rhodes' },
    unlock: 'c2',
    note: 'Buys carcasses, pelts and meat, paying by quality.',
  },
  {
    id: 'butcher-saint-denis',
    kind: 'butcher',
    name: 'Saint Denis Butcher',
    spot: { place: 'saint-denis' },
    unlock: 'c2',
    note: 'Buys carcasses, pelts and meat, paying by quality.',
  },
  {
    id: 'butcher-strawberry',
    kind: 'butcher',
    name: 'Strawberry Butcher',
    spot: { place: 'strawberry' },
    unlock: 'c2',
    note: 'Buys carcasses, pelts and meat, paying by quality.',
  },
  {
    id: 'butcher-blackwater',
    kind: 'butcher',
    name: 'Blackwater Butcher',
    spot: { place: 'blackwater' },
    // medium confidence: Blackwater is technically reachable earlier but not safely usable until the epilogue.
    unlock: 'e1',
    note: 'Usable without trouble once the epilogue begins. Buys carcasses, pelts and meat, paying by quality.',
  },
  {
    id: 'butcher-tumbleweed',
    kind: 'butcher',
    name: 'Tumbleweed Butcher',
    spot: { place: 'tumbleweed' },
    unlock: 'e1',
    note: 'In New Austin, so in practice an epilogue stop. Buys carcasses, pelts and meat, paying by quality.',
  },
];
