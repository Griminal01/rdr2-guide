/**
 * Chapter guide: Epilogue, Part 2 (chapter id 'e2').
 *
 * Every string is written for a player who has just reached the step it sits
 * on: what to do, never what happens later in the story.
 *
 * Sources (checked December 2026):
 *  https://gamefaqs.gamespot.com/xboxone/200180-red-dead-redemption-2/faqs/76594/epilogue-part-2-beechers-hope
 *  https://www.scribd.com/document/900214441/Red-Dead-Redemption-2-100-Chronological-Order
 *  https://reddead.fandom.com/wiki/Missions_in_Redemption_2
 *  https://reddead.fandom.com/wiki/Beecher%27s_Hope
 *  https://reddead.fandom.com/wiki/American_Venom
 *  https://reddead.fandom.com/wiki/The_American_Inferno,_Burnt_Out
 *  https://reddead.fandom.com/wiki/Tanner%27s_Reach
 *  https://www.rdr2.org/guides/the-american-inferno-burnt-out-guide/
 *  https://www.rdr2.org/guides/story-mode/red-dead-redemption-2-bounty-hunting-missions-guide/
 *  https://reddead.fandom.com/wiki/Bounty_Hunting
 *  https://reddead.fandom.com/wiki/Elias_Green
 *  https://reddead.fandom.com/wiki/Anthony_Foreman
 *  https://reddead.fandom.com/wiki/Esteban_Cortez
 *  https://reddead.fandom.com/wiki/Joaqu%C3%ADn_Arroyo
 *  https://reddead.fandom.com/wiki/Otis_Skinner
 *  https://rdr2lists.weebly.com/bounties-list.html
 *  https://reddead.fandom.com/wiki/A_Fisher_of_Fish
 *  https://reddead.fandom.com/wiki/Jeremy_Gill
 *  https://questcompendium.com/guides/red-dead-redemption-2/a-fisher-of-fish/
 *  https://progressbar.gg/rdr2/guides/legendary-fish/
 *  https://www.trueachievements.com/forum/viewthread.aspx?tid=1060169
 *  https://reddead.fandom.com/wiki/A_Test_of_Faith
 *  https://reddead.fandom.com/wiki/Firwood_Rise
 *  https://reddead.fandom.com/wiki/The_Veteran
 *  https://reddead.fandom.com/wiki/Charlotte_Balfour
 *  https://reddead.fandom.com/wiki/Willard%27s_Rest
 *  https://www.rdr2.org/guides/story-mode/the-widow-of-willards-rest-stranger-mission-guide/
 *  https://www.redbull.com/us-en/red-dead-redemption-2-post-epilogue
 *  https://reddead.fandom.com/wiki/Tilly_Jackson
 *  https://reddead.fandom.com/wiki/Paying_Respects
 *  https://www.shacknews.com/article/108778/all-grave-locations-in-red-dead-redemption-2
 *  https://www.rockpapershotgun.com/red-dead-redemption-2-grave-locations
 *  https://www.powerpyx.com/red-dead-redemption-2-trophy-guide-roadmap/
 *  https://reddead.fandom.com/wiki/Smoking_and_other_Hobbies
 *  https://www.polygon.com/red-dead-redemption-2-guide/2018/11/12/18080914/rdr2-cigarette-cards-smoking-and-other-hobbies/
 *  https://www.polygon.com/red-dead-redemption-2-rdr2-guide/2018/11/14/18068030/legendary-animals-locations-map-pelts-outfits-garment-sets-trinkets-talismans-giaguaro-panther/
 *  https://progressbar.gg/rdr2/guides/legendary-animals/
 *  https://www.shacknews.com/article/108175/all-legendary-animal-locations-in-red-dead-redemption-2
 *  https://reddead.fandom.com/wiki/Herbalist_Challenges
 *  https://steamcommunity.com/sharedfiles/filedetails/?id=2051124064
 *  https://reddead.fandom.com/wiki/A_Better_World,_A_New_Friend
 */
import type { ChapterGuide } from './types';
import type { Spot } from '../places';

const HOME: Spot = { place: 'beechers-hope' };
// medium confidence: Tanner's Reach is not in the gazetteer; Fandom puts it in
// Tall Trees, east of the river that runs south from Aurora Basin.
const MILLER_CABIN: Spot = { place: 'aurora-basin', nudge: [200, -300] };

const guide: ChapterGuide = {
  chapter: 'e2',
  intro:
    'The whole map is open now, New Austin included, with its legendary animals, epilogue-only fish, desert herbs and the last collectible sites. Weave the stranger finishes, bounties and graves between the story missions as listed, and use the long stretches of free time for 100% clean-up. Bounty posters are up again at sheriff’s offices.',
  order: [
    {
      type: 'step',
      node: 'e2.an-american-inferno-burnt-out-1',
      // medium confidence: exact spot from written descriptions only.
      start: {
        text: 'Evelyn Miller, on a hill above the Upper Montana River south of Strawberry.',
        spot: { place: 'strawberry', nudge: [-150, -450] },
      },
      giver: 'Evelyn Miller',
      tactics: [
        'Ride to the stranger marker and talk to him; this first meeting is a short conversation.',
        'The strand runs over five visits, each a full in-game day after the last. Sleep or wait to move time on.',
        'Later visits are at his cabin at Tanner’s Reach in Tall Trees.',
      ],
      reward: 'Counts towards the Western Stranger trophy and 100% completion once all five parts are done.',
    },
    {
      type: 'step',
      node: 'e2.bare-knuckle-friendships',
      start: { text: 'Talk to Uncle at Beecher’s Hope.', spot: HOME },
      giver: 'Uncle',
      tactics: [
        'Take the train to Saint Denis and ask at the fence in the market alleys.',
        'Gold: find Charles within 1:50. Start the fence’s chat, walk straight back out, and go on foot down the next alley to the marker.',
        'At the fight, bet on Charles when offered, then cheer him on with the prompt.',
        'At the docks, open with Dead Eye: gold needs all four attackers down within 10 seconds.',
      ],
    },
    {
      type: 'step',
      node: 'e2.an-american-inferno-burnt-out-2',
      start: { text: 'Evelyn Miller’s cabin at Tanner’s Reach, a day after the first meeting.', spot: MILLER_CABIN },
      giver: 'Evelyn Miller',
      tactics: [
        'Ride after Miller. When you come across a trapped deer, mash the prompt to free it.',
        'At the hunters’ camp a gunfight breaks out: use Dead Eye and drop them before they fire.',
        'The next visit unlocks a full day later.',
      ],
    },
    {
      type: 'step',
      node: 'e2.an-honest-days-labors',
      start: { text: 'Meet Sadie in the Blackwater saloon.', spot: { place: 'blackwater' } },
      giver: 'Sadie Adler',
      tactics: [
        'Ride with Sadie to the cliff above Armadillo, watch the riders through binoculars, then follow her to the canyon.',
        'Approach: threatening is the weakest opening. Shooting from the rim gives a safe high position; sneaking with Sadie ends in a gunfight anyway.',
        'On the rim path, kill the riflemen up top first, then pick off the men in the canyon below with Dead Eye.',
        'At the bottom, use the big rock at the back of the canyon as cover against the mounted reinforcements.',
        'Put Finley on your horse and ride out. Gold needs every chasing rider killed, then deliver him to the Blackwater jail.',
        'Gold also wants the escape within 5 minutes of choosing your approach, 70% accuracy and no health items.',
      ],
    },
    {
      type: 'interlude',
      id: 'e2-ride-into-new-austin',
      title: 'Ride into New Austin',
      why: 'The far south-west is open to you now, and a good share of the 100% list is out there.',
      steps: [
        'Look round Armadillo and Tumbleweed; Tumbleweed has a gunsmith and a sheriff’s office with bounty posters.',
        'Study the desert animals for the Compendium as you ride.',
        'Pick the desert herbs and hunt the legendary animals when the detours below come up.',
      ],
      spot: { place: 'armadillo' },
    },
    {
      type: 'step',
      node: 'e2.an-american-inferno-burnt-out-3',
      start: { text: 'Evelyn Miller’s cabin at Tanner’s Reach, a day after the last visit.', spot: MILLER_CABIN },
      giver: 'Evelyn Miller',
      tactics: [
        'He will not come out: use the prompt to leave food at his door.',
        'Wait a while, then check back at the cabin to finish this part.',
      ],
    },
    {
      type: 'step',
      node: 'e2.home-improvement-for-beginners',
      start: { text: 'Mission marker at Beecher’s Hope.', spot: HOME },
      tactics: [
        'Hitch up when prompted, then hold back on the stick and mash the prompt to pull the old shack down.',
        'Gold: done within 18 seconds, so start mashing the moment the prompt appears.',
      ],
    },
    {
      type: 'step',
      node: 'e2.the-tool-box',
      start: { text: 'The lumberyard in Blackwater (open once the previous two missions are done).', spot: { place: 'blackwater' } },
      tactics: [
        'Buy the pre-cut house, then drive behind Charles to Manzanita Post and collect the tools.',
        'In the ambush, watch the minimap: halfway through, enemies circle behind you, so move to the far side of a wagon.',
        'Machete rushers can kill in one hit. Dead Eye anyone sprinting at you.',
        'At the fallen log, take cover and shoot the two men hiding up in the trees first; gold wants headshots on every tree-hider.',
        'Search the marked area for the tools and the missing hired man, carry the tools to the wagon and wait for Charles before driving off.',
        'Gold: sidearms only, find Mr Wayne within 2:15, no health items.',
      ],
    },
    {
      type: 'step',
      node: 'e2.a-new-jerusalem',
      start: { text: 'Talk to Uncle at Beecher’s Hope.', spot: HOME },
      giver: 'Uncle',
      tactics: [
        'Follow the prompts: mash to hammer nails, hold the stick to carry boards, and lift walls when told.',
        'Gold: hammer with at least 80% accuracy and finish within 3:35.',
      ],
    },
    {
      type: 'step',
      node: 'e2.an-american-inferno-burnt-out-4',
      start: { text: 'Evelyn Miller’s cabin at Tanner’s Reach, a day after the last visit.', spot: MILLER_CABIN },
      giver: 'Evelyn Miller',
      tactics: ['Same as last time: leave food at his door with the prompt, then come back later.', 'The final part unlocks a full day after this one.'],
    },
    {
      type: 'interlude',
      id: 'e2-herbalist-nine',
      title: 'Pick the New Austin herbs for Herbalist 9',
      why: 'The last Herbalist rank needs one of each of the 43 herb types, and some only grow in New Austin.',
      steps: [
        'Pick Blackcurrant, Wild Feverfew, Desert Sage and Red Sage, which only grow in New Austin.',
        'English Mace is easiest to find there too.',
        'Check the challenge list in the progress menu to see which herbs are still missing.',
      ],
      spot: { place: 'hennigans-stead' },
    },
    {
      type: 'interlude',
      id: 'e2-new-austin-legendary-animals',
      title: 'Hunt the three New Austin legendary animals',
      why: 'They only exist for John, they complete the last Trapper sets, and the Pronghorn’s horn makes a trinket that stops carcasses on your horse spoiling.',
      steps: [
        'Tatanka Bison: Hennigan’s Stead, south of Stillwater Creek and west of Thieves Landing.',
        'Pronghorn: Río Bravo, between Rio Del Lobo Rock and Fort Mercer.',
        'Cougar: Gaptooth Ridge, due west of Tumbleweed. It will charge, so keep Dead Eye ready.',
        'Track each with Eagle Eye, approach from downwind and use your strongest rifle for a clean kill.',
        'The fence turns their horns and fangs into trinkets; the Trapper takes the pelts for his garments.',
      ],
      spot: { place: 'stillwater-creek', nudge: [0, -300] },
    },
    {
      type: 'step',
      node: 'e2.anthony-foreman',
      start: { text: 'Bounty poster at the Saint Denis police station.', spot: { place: 'saint-denis' } },
      giver: 'Saint Denis police (poster)',
      tactics: [
        'Wanted alive only, for $85.',
        // medium confidence: the bartender detail comes from one source.
        'Go to Doyle’s Tavern in Saint Denis and ask the bartender about him; he bolts once found.',
        'Chase him down, lasso or tackle him and hogtie him. Do not shoot: he must arrive alive.',
        'Take him to the Saint Denis jail.',
      ],
      reminders: [
        {
          choice: 'anthony-foreman',
          options: ['spared'],
          text: 'You spared him in Chapter IV, so his poster is up. Bring him in alive.',
        },
        {
          choice: 'anthony-foreman',
          options: ['killed'],
          text: 'You killed him in Chapter IV, so this poster never appears. Skip this step.',
        },
      ],
    },
    {
      type: 'step',
      node: 'e2.elias-green',
      start: { text: 'Bounty poster at the Blackwater sheriff’s office.', spot: { place: 'blackwater' } },
      giver: 'Blackwater sheriff (poster)',
      tactics: [
        'Wanted dead or alive for $90; he rides with the Skinner Brothers.',
        'The search area is in Tall Trees west of Manzanita Post. Use Eagle Eye and check the south-west edge of the circle.',
        'Expect other Skinners nearby. Hogtie him, or carry the body, back to the Blackwater sheriff.',
      ],
      near: [{ text: 'Manzanita Post is the nearest landmark to the search area.', spot: { place: 'manzanita-post' } }],
    },
    {
      type: 'step',
      node: 'e2.a-quick-favor-for-an-old-friend',
      start: { text: 'Talk to Uncle, napping under a tree at Beecher’s Hope.', spot: HOME },
      giver: 'Uncle',
      tactics: [
        'Ride with Uncle to the Blackwater lumberyard, then meet Sadie when the marker moves. Bring a rifle with a long scope if you own one.',
        'At the Painted Sky barn, break in, mash to throw off the man who jumps you, then win the fist fight.',
        'In Rhodes, shoot from the sheriff’s doorway, then chase the rest out of town; gold wants them gone within 30 seconds.',
        'At the old sawmill by Dewberry Creek you cover Sadie from a roof with no minimap: check the road ahead, then the right ridge, then the left.',
        'At the lake, shoot at the boat, not the man in it, until he rows back to shore.',
        'Gold: 5 headshots while covering Sadie, 4 hip-fire kills, no health items. Loot the bodies in Rhodes for chewing tobacco.',
      ],
    },
    {
      type: 'interlude',
      id: 'e2-last-dinosaur-bones',
      title: 'Inspect the last dinosaur bone sites',
      why: 'Deborah MacGuiness only sends her invitation once all 30 sites are mailed, and several lie in New Austin.',
      steps: [
        'Sweep New Austin with Eagle Eye: bone sites glow when you are close.',
        'The final site only shows up once the rest of the strand has been started.',
        'Mail the sites to her from any post office as you find them.',
      ],
      spot: { place: 'armadillo' },
    },
    {
      type: 'interlude',
      id: 'e2-epilogue-legendary-fish',
      title: 'Catch the three epilogue-only legendary fish',
      why: 'Jeremy Gill’s strand needs all 13 legendary fish mailed, and these three can only be caught now.',
      steps: [
        'Buy the special lake and river lures at the Lagras bait shop.',
        'Largemouth Bass: the San Luis River at Hennigan’s Stead, special river lure, best in rain.',
        'Redfin Pickerel: Stillwater Creek, special lake or river lure, best in sunshine.',
        'Rock Bass: Aurora Basin, special lake or river lure, best in sunshine.',
        'Mail each one to Jeremy Gill from any post office.',
      ],
      spot: { place: 'stillwater-creek' },
    },
    {
      type: 'step',
      node: 'e2.a-fisher-of-fish-finish',
      start: {
        text: 'Read Jeremy Gill’s invitation at a post office, then go to Gill Landing on the north-east shore of Flat Iron Lake.',
        spot: { place: 'flat-iron-lake' },
      },
      giver: 'Jeremy Gill',
      tactics: [
        'The invitation only comes once all 13 legendary fish have been mailed (see the detour above).',
        'Ride with him to Río Bravo and take his photograph when he asks for it.',
        'Before you leave the riverbank, look around the fishing spot and pick up what is left there.',
      ],
      loot: [
        // medium confidence: treated as missable because it sits on the ground
        // at a one-off scene; not confirmed by a second source.
        { item: 'Fisherman’s Hat', where: 'At the fishing spot in Río Bravo, after the scene ends.', missable: true },
        { item: 'Special Spinner', where: 'At the same spot.', missable: true },
      ],
    },
    {
      type: 'step',
      node: 'e2.visit-old-friends',
      start: { text: 'Start with the general store in Rhodes.', spot: { place: 'rhodes' } },
      tactics: [
        'Rhodes: Pearson now runs the general store; walk in and talk to him.',
        'Valentine: Mary-Beth waits on the train station platform.',
        'Saint Denis: Tilly sits on a bench by the park next to the tailor’s shop.',
        'Each is a short, optional conversation.',
      ],
      near: [
        { text: 'Mary-Beth: the Valentine station platform.', spot: { place: 'valentine' } },
        { text: 'Tilly: the park bench beside the Saint Denis tailor.', spot: { place: 'saint-denis' } },
      ],
    },
    {
      type: 'step',
      node: 'e2.the-widow-of-willards-rest-revisit',
      // medium confidence: Willard's Rest is not in the gazetteer; Fandom puts it
      // north-east of Brandywine Drop, north of Annesburg.
      start: {
        text: 'Charlotte Balfour at Willard’s Rest, in Roanoke Ridge north of Annesburg.',
        spot: { place: 'brandywine-drop', nudge: [300, 250] },
      },
      giver: 'Charlotte Balfour',
      tactics: [
        'Ride to her homestead and talk to her; it is a short visit.',
        'This visit only appears if all three earlier visits with her were finished.',
        // medium confidence: inferred from Fandom's note on John meeting her without earlier visits.
        'If her earlier visits never happened at all, John can take up her strand from the start instead.',
      ],
    },
    {
      type: 'step',
      node: 'e2.the-veteran-4-finish',
      start: { text: 'Hamish Sinclair’s homestead beside O’Creagh’s Run.', spot: { place: 'ocreaghs-run' } },
      giver: 'Hamish Sinclair',
      tactics: [
        'Visit Hamish for his last hunt: a giant boar in the woods near his home.',
        'Split up when he suggests it and follow the trail.',
        'Shots fired before the scripted moment do not bring the boar down, so save your ammunition until the game lets you finish it.',
      ],
      loot: [{ item: 'Giant Boar Tusk', where: 'From the giant boar once it is down.' }],
      choices: [
        {
          id: 'e2-buell',
          prompt: 'Did you take Buell?',
          options: [
            { id: 'took-buell', label: 'Take Buell', effect: 'An honour boost and an extra horse.' },
            { id: 'left-buell', label: 'Leave him', effect: 'Nothing gained.' },
          ],
          best: 'took-buell',
          why: 'Taking him costs nothing and gives honour and a good horse.',
        },
      ],
    },
    {
      type: 'step',
      node: 'e2.a-test-of-faith-finish',
      start: { text: 'Once all 30 sites are mailed and her invitation arrives, visit Deborah MacGuiness at Firwood Rise in Cumberland Forest.', spot: { place: 'cumberland-forest' } },
      giver: 'Deborah MacGuiness',
      tactics: [
        'Mail any remaining bone sites from a post office, then wait for the invitation.',
        'Ride to her homestead at Firwood Rise and go to the barn.',
      ],
      reward: 'The Jawbone Knife.',
    },
    {
      type: 'interlude',
      id: 'e2-paying-respects',
      title: 'Check off the remaining graves',
      why: 'The Paying Respects trophy needs all nine graves, in any order.',
      steps: [
        'Six of the nine are grave steps in earlier chapters of this route; visit any you have not ticked yet.',
        'The other three come up as steps in this part.',
        'At each one, walk up and use the prompt to pay your respects.',
      ],
    },
    {
      type: 'step',
      node: 'e2.eagle-flies',
      start: { text: 'On the west side of Donner Falls, on a cliff facing the falls.', spot: { place: 'donner-falls', nudge: [-150, 0] } },
      tactics: [
        'Look for a sash tied to a branch at the cliff edge opposite the falls; the grave lies beneath it.',
        'Walk up quietly and use the prompt to pay your respects.',
      ],
    },
    {
      type: 'step',
      node: 'e2.uncles-bad-day-the-best-of-women',
      start: { text: 'Talk to Uncle at Beecher’s Hope.', spot: HOME },
      giver: 'Uncle',
      tactics: [
        'After the evening at the ranch, follow Charles to Tall Trees and continue on foot when he says.',
        'Equip the bow: headshot one of the two guards while Charles takes the other, then let the patrol walk past.',
        'Follow the wagon and, when Charles signals, drop the driver with an unseen bow headshot.',
        'From the rock a scripted Dead Eye starts: fire as the marker lines up with the attacker’s head.',
        'Clear the camp from cover, cut Uncle free, then fight your way out. Dead Eye any machete rushers at once.',
        'Gold: 5 bow headshots, 80% accuracy, no health items, and home within 3:10 of freeing Uncle.',
      ],
    },
    {
      type: 'step',
      node: 'e2.susan-grimshaw-and-arthur-morgan',
      start: { text: 'Susan Grimshaw: a hilltop above the railway south-west of Elysian Pool.', spot: { place: 'elysian-pool', nudge: [-300, -200] } },
      tactics: [
        'Susan: climb the hill above the tracks south-west of Elysian Pool and pay your respects at the grave.',
        'Arthur: a hilltop in the Grizzlies East north of Bacchus Bridge, above the Mysterious Hill Home, looking out towards Donner Falls.',
        'Arthur’s grave reflects his honour: high honour brings flowers and an eagle, low honour a weathered stone and a coyote.',
        'Use the prompt at each grave.',
      ],
      near: [
        {
          // medium confidence: estimated from several written directions.
          text: 'Arthur Morgan’s grave, north of Bacchus Bridge.',
          spot: { place: 'bacchus-bridge', nudge: [100, 400] },
        },
      ],
    },
    {
      type: 'step',
      node: 'e2.otis-skinner',
      start: { text: 'Bounty poster at the Blackwater sheriff’s office.', spot: { place: 'blackwater' } },
      giver: 'Blackwater sheriff (poster)',
      tactics: [
        'Wanted dead or alive for $75.',
        'He is with the Skinners south-west of Manzanita Post in Tall Trees: look for the man in the tall hat.',
        'Fight from cover; Skinners like to rush in with machetes.',
        'Bring him, or the body, back to the Blackwater sheriff.',
      ],
      near: [{ text: 'The Skinner ground lies south-west of Manzanita Post.', spot: { place: 'manzanita-post', nudge: [-300, -300] } }],
    },
    {
      type: 'step',
      node: 'e2.esteban-cortez',
      start: { text: 'Bounty poster at the Tumbleweed sheriff’s office.', spot: { place: 'tumbleweed' } },
      giver: 'Tumbleweed sheriff (poster)',
      tactics: [
        'Wanted dead or alive for $65: a Del Lobo leader.',
        // medium confidence: single source for the trigger.
        'No poster yet? It can appear after you witness a Del Lobo execution scene in Tumbleweed.',
        'He hides at Gaptooth Breach, the mining camp south-west of Tumbleweed, with Del Lobos around him.',
        'Expect an ambush on the way out; keep cover between you and the gang.',
      ],
      near: [{ text: 'Gaptooth Breach, his hideout.', spot: { place: 'gaptooth-breach' } }],
    },
    {
      type: 'step',
      node: 'e2.joaquin-arroyo',
      start: { text: 'Bounty poster at the Tumbleweed sheriff’s office.', spot: { place: 'tumbleweed' } },
      giver: 'Tumbleweed sheriff (poster)',
      tactics: [
        'Wanted alive only, for $60. Do not shoot him.',
        // medium confidence: single source for the clue.
        'A clue in the barn south-west of Benedict Point points the way.',
        'He is at Solomon’s Folly with two companions, planning a train hold-up. Deal with them, then hogtie him.',
        'Deliver him to the sheriff who posted the bounty.',
      ],
      near: [{ text: 'Solomon’s Folly, where he hides out.', spot: { place: 'solomons-folly' } }],
    },
    {
      type: 'step',
      node: 'e2.smoking-and-other-hobbies-finish',
      start: { text: 'Any post office, with every cigarette card set complete.' },
      giver: 'Phineas T. Ramsbottom (by post)',
      tactics: [
        'Mail each complete set of 12 from any post office; every set pays $50 or $100 plus an item.',
        'Missing cards? Premium Cigarettes from general stores hold one random card per pack. Sell duplicates to a fence.',
        'Mailing all 12 sets adds a $200 bonus and counts towards the Collector’s Item trophy.',
        // medium confidence: single source.
        'Once finished, picking up another card reopens the entry in your log, so stop buying Premium Cigarettes.',
      ],
      reward: '$200 on top of the per-set rewards.',
    },
    {
      type: 'step',
      node: 'e2.an-american-inferno-burnt-out-5-finish',
      start: { text: 'Evelyn Miller’s cabin at Tanner’s Reach, when the marker returns.', spot: MILLER_CABIN },
      giver: 'Evelyn Miller',
      tactics: [
        'Go inside the cabin.',
        'Read the letter you find, take the watch from the desk, then use the prompt at the curtains.',
      ],
      reward: 'The strand is complete for the stranger count.',
    },
    {
      type: 'step',
      node: 'e2.trying-again',
      start: { text: 'Talk to Jack at Beecher’s Hope.', spot: HOME },
      giver: 'Jack',
      tactics: [
        'Catch a fish while you are out with Jack; gold needs one.',
        'When the dog runs off, search the marked area for him.',
        'If Jack is bitten, follow the prompts to draw out the venom three times, then carry him home.',
        'Gold: the whole mission within 5:20, so keep moving.',
      ],
    },
    {
      type: 'step',
      node: 'e2.a-really-big-bastard',
      start: { text: 'Talk to Abigail at Beecher’s Hope.', spot: HOME },
      giver: 'Abigail',
      tactics: [
        'Ride with Sadie, then take over the trail: Eagle Eye shows tracks labelled bounty target. Follow them to Bear Claw.',
        'When the grizzly attacks, a scripted Dead Eye starts: put shots into it (gold wants at least four hits), then mash to throw it off.',
        'On the way back two rival bounty hunters confront you: Dead Eye headshots on both, which gold also asks for.',
        'Deliver Thurwell to Blackwater. Gold: the whole mission within 7:15.',
      ],
    },
    {
      type: 'step',
      node: 'e2.a-new-future-imagined',
      start: { text: 'Talk to Abigail at Beecher’s Hope (open once the previous two missions are done).', spot: HOME },
      giver: 'Abigail',
      tactics: [
        'Drive into Blackwater. At the photo studio, pick any backdrop and pose; nothing depends on it.',
        'At the theatre you can put your arm round Abigail when prompted.',
        'Row out on the lake and follow the prompts.',
        'Gold: finish within 7:30, so don’t dawdle between stops.',
      ],
    },
    {
      type: 'step',
      node: 'e2.american-venom',
      start: { text: 'Mission marker at Beecher’s Hope.', spot: HOME },
      giver: 'Sadie Adler',
      tactics: [
        'Before you set off, carry a repeater and a scoped bolt-action rifle with plenty of ammunition.',
        'In Strawberry, chase the man who runs from the post office until Sadie tackles him. Don’t shoot him or leave town early (gold: caught within 35 seconds).',
        'At the mountain, dismount on the left so Sadie’s horse is not in the sniper’s line, move rock to rock only when Sadie says, then Dead Eye a headshot (gold).',
        'Higher up, enemies appear on far ledges and behind you in small groups; a long-range weapon helps.',
        'Gold needs 85% accuracy and no health items: aim for the body rather than the head at long range.',
      ],
      choices: [
        {
          id: 'e2-cleet',
          prompt: 'At the gallows, did you hang Cleet or spare him?',
          options: [
            { id: 'spared', label: 'Spare him', effect: 'A small honour boost.' },
            { id: 'hanged', label: 'Hang him', effect: 'No honour change.' },
          ],
          best: 'spared',
          why: 'Sparing him gives a little honour; the rest of the mission plays the same either way.',
        },
      ],
    },
    {
      type: 'interlude',
      id: 'e2-after-the-credits',
      title: 'Give the squirrel statue a home',
      why: 'The It’s Art trophy can only be earned once the story is over.',
      steps: [
        'Place the Squirrel Statue from the wildlife art strand on the fireplace in the house at Beecher’s Hope.',
        'It vanishes from time to time (after a save and reload, for example): find it and put it back, six times in all, until it stays.',
        'It turns up in the main bedroom chest or its chimney, the chest in Uncle’s room, the wheelbarrow in the sheep pen, the barn chest, or on top of Mount Shann.',
        'Finding it again is not needed for 100% completion.',
      ],
      spot: HOME,
    },
  ],
  companions: [],
  campRequests: [
    {
      id: 'ranch-chores',
      who: 'The ranch at Beecher’s Hope',
      request: 'Daily chores: muck out the barn, milk the cow, chop firewood, carry hay and water to the animals and feed the chickens.',
      // medium confidence: sources describe the chores late in this part and
      // after the story; the exact point they unlock is not documented.
      how: 'Look for chore prompts around the barn, pens and woodpile once the ranch is up and running. Each can be done once a day, and the produce can be sold at the cart by the house.',
      reward: 'A few dollars (about $8 for a full round after the story), and the clock moves on to the late afternoon.',
    },
  ],
};

export default guide;
