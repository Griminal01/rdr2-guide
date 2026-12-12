/**
 * Chapter guide: c6 (Beaver Hollow).
 *
 * Steps follow the route in src/data/route.ts. Every entry is written for a
 * player who has just reached it: no later missions by name, no later story
 * events, and nothing past the chapter. The engine's own decision on the
 * final story mission ('final-choice', options 'help' and 'money') is reused
 * as-is.
 *
 * Sources (each claim checked against at least two unless marked):
 * - https://reddead.fandom.com/wiki/Dear_Uncle_Tacitus?action=raw
 * - https://reddead.fandom.com/wiki/Fleeting_Joy?action=raw
 * - https://reddead.fandom.com/wiki/Paying_Respects
 * - https://www.shacknews.com/article/108778/all-grave-locations-in-red-dead-redemption-2
 * - https://reddead.fandom.com/wiki/A_Fork_in_the_Road?action=raw
 * - https://reddead.fandom.com/wiki/Icarus_and_Friends?action=raw
 * - https://reddead.fandom.com/wiki/That%27s_Murfree_Country?action=raw
 * - https://reddead.fandom.com/wiki/Visiting_Hours?action=raw
 * - https://reddead.fandom.com/wiki/Just_a_Social_Call?action=raw
 * - https://reddead.fandom.com/wiki/The_Course_of_True_Love_IV?action=raw
 * - https://reddead.fandom.com/wiki/The_Course_of_True_Love_V?action=raw
 * - https://www.ign.com/wikis/red-dead-redemption-2/The_Course_of_True_Love_(Pt._4-5)
 * - https://reddead.fandom.com/wiki/The_Wisdom_of_the_Elders?action=raw
 * - https://reddead.fandom.com/wiki/The_Noblest_of_Men,_and_a_Woman?action=raw
 * - https://reddead.fandom.com/wiki/Slim_Grant?action=raw
 * - https://reddead.fandom.com/wiki/A_Rage_Unleashed?action=raw
 * - https://reddead.fandom.com/wiki/Of_Men_and_Angels?action=raw
 * - https://reddead.fandom.com/wiki/Goodbye,_Dear_Friend?action=raw
 * - https://reddead.fandom.com/wiki/Archeology_for_Beginners?action=raw
 * - https://reddead.fandom.com/wiki/The_Veteran?action=raw
 * - https://reddead.fandom.com/wiki/Charlotte_Balfour?action=raw
 * - https://reddead.fandom.com/wiki/Willard%27s_Rest?action=raw
 * - https://reddead.fandom.com/wiki/A_Bright_Bouncing_Boy?action=raw
 * - https://reddead.fandom.com/wiki/Honor,_Amongst_Thieves?action=raw
 * - https://reddead.fandom.com/wiki/Money_Lending_and_Other_Sins_VI_%26_VII?action=raw
 * - https://reddead.fandom.com/wiki/Leopold_Strauss
 * - https://reddead.fandom.com/wiki/The_Smell_of_the_Grease_Paint?action=raw
 * - https://reddead.fandom.com/wiki/Do_Not_Seek_Absolution_I?action=raw
 * - https://reddead.fandom.com/wiki/Do_Not_Seek_Absolution_II?action=raw
 * - https://reddead.fandom.com/wiki/The_Fine_Art_of_Conversation?action=raw
 * - https://reddead.fandom.com/wiki/Oh,_Brother?action=raw
 * - https://reddead.fandom.com/wiki/Arcadia_for_Amateurs?action=raw
 * - https://reddead.fandom.com/wiki/Geology_for_Beginners?action=raw
 * - https://reddead.fandom.com/wiki/Raven_Claw_Talisman
 * - https://www.reddit.com/r/reddeadredemption/comments/9udd66/how_to_obtain_the_old_brass_compass_if_you_didnt/
 * - https://reddead.fandom.com/wiki/Van_Horn_Mansion?action=raw
 * - https://reddead.fandom.com/wiki/Favored_Sons?action=raw
 * - https://reddead.fandom.com/wiki/Duchesses_and_other_Animals?action=raw
 * - https://reddead.fandom.com/wiki/The_Delights_of_Van_Horn?action=raw
 * - https://reddead.fandom.com/wiki/The_Bridge_to_Nowhere?action=raw
 * - https://reddead.fandom.com/wiki/The_King%27s_Son?action=raw
 * - https://reddead.fandom.com/wiki/Mrs._Sadie_Adler,_Widow?action=raw
 * - https://reddead.fandom.com/wiki/My_Last_Boy?action=raw
 * - https://reddead.fandom.com/wiki/Our_Best_Selves?action=raw
 * - https://reddead.fandom.com/wiki/Legendary_Bullgator_%22Lacartus%22
 * - https://www.ign.com/wikis/red-dead-redemption-2/Legendary_Alligator_(Bull_Gator)_Location,_Skin,_and_Kill_Guide
 * - https://reddead.fandom.com/wiki/Missable_Content_in_Redemption_2?action=raw
 * - https://fullclear.gg/rdr2/articles/missables.html
 * - https://www.powerpyx.com/red-dead-redemption-2-trophy-guide-roadmap/
 *
 * medium confidence: gold medal targets come from the Fandom mission pages
 * only; the game lists them on the mission's pause and replay screens.
 */
import type { ChapterGuide } from './types';

/** Willard's Rest: a homestead in Roanoke Ridge, north-east of Brandywine Drop. */
// medium confidence: the nudge is estimated from a written description, not measured.
const WILLARDS_REST = { place: 'brandywine-drop', nudge: [350, 200] } as const;

const guide: ChapterGuide = {
  chapter: 'c6',
  intro:
    'Back on the mainland, the whole map is open and most strangers’ stories reach their end in this chapter. Keep your honour high: one optional mission needs it, and several others are honour missions in their own right. Finish everything optional before the final story missions, because once the last one starts it runs to the end of the chapter with no free roam. Keep a free-roam save from before it.',
  order: [
    {
      type: 'step',
      node: 'c6.dear-uncle-tacitus',
      start: {
        text: 'Starts automatically when the boat lands across the river from Van Horn Trading Post.',
        spot: { place: 'van-horn' },
      },
      giver: 'Dutch van der Linde',
      tactics: [
        'Take the hitched Hungarian Half-bred in the street and ride to Shady Belle.',
        'Search the house for the letter left for you.',
        'When Pinkertons walk in, wait a moment, then crouch past behind them and slip out unseen.',
        'Gold: leave Shady Belle undetected; finish within 8 minutes.',
        'To keep the island outfit, buy any hat at a general store during this mission and save the look as a custom outfit.',
      ],
      // medium confidence: the outfit tip is a single Fandom trivia note.
      reward: 'A letter telling you where to find the others.',
    },
    {
      type: 'step',
      node: 'c6.fleeting-joy',
      start: {
        text: 'At Lakay, the stilt village in the bayou north of Saint Denis, where the letter sends you.',
        spot: { place: 'lakay' },
      },
      giver: 'Dutch van der Linde',
      tactics: [
        'When the attack starts, follow Sadie through the trapdoor to flank the Pinkertons.',
        'Save your Dead Eye for the mounted gun section instead of spending it early.',
        'On the gun, fire only when locked on a target. Once you have 5 headshots, step off to protect your accuracy.',
        'Gold: kill 2 Pinkertons in the Dead Eye ambush; 5 headshots and 70% accuracy with the gun; no health items.',
      ],
      reward: 'Double-Action Revolver; Hatchet, Machete and Cleaver at fences; Dead Eye now highlights fatal regions.',
    },
    {
      type: 'step',
      node: 'c6.hosea-matthews-and-lenny-summers',
      start: {
        text: 'Under a small group of trees by the swamp in south-eastern Bluewater Marsh, just west of the main road north out of Saint Denis.',
        spot: { place: 'saint-denis', nudge: [-200, 550] },
      },
      // medium confidence: the pin is estimated from written directions.
      tactics: [
        'Ride north out of Saint Denis on the main road. Before you reach the marsh proper, look west of the road for a cluster of trees.',
        'The two graves lie side by side. Dismount, walk up and hold the prompt to pay your respects.',
      ],
    },
    {
      type: 'step',
      node: 'c6.a-fork-in-the-road',
      start: {
        text: 'Unmarked: it begins on its own the next time you ride into Saint Denis.',
        spot: { place: 'saint-denis' },
      },
      tactics: [
        'Nothing to fight. Ride into town and follow the prompts.',
        'Carry a few dollars: there is a small fee to pay along the way.',
      ],
    },
    {
      type: 'interlude',
      id: 'raise-your-honour',
      title: 'Raise your honour',
      why: 'One optional mission this chapter needs honour level 4 or better, and the very top or bottom of the scale can now be reached for the Extreme Personality trophy.',
      steps: [
        'Help strangers in random encounters, and greet people as you ride.',
        'Catch and release fish: each release adds a little honour.',
        'Avoid crimes, and spare people who surrender or are unarmed.',
        'Make a manual save before anything that could cost you honour.',
      ],
    },
    {
      type: 'step',
      node: 'c6.icarus-and-friends',
      start: { text: 'Sadie waits at Doyle’s Tavern in Saint Denis.', spot: { place: 'saint-denis' } },
      giver: 'Sadie Adler',
      tactics: [
        'Bring a scoped rifle such as the Rolling Block: much of the shooting is at long range.',
        'Steer the balloon so the altitude marker stays inside the band.',
        'Shoot the O’Driscolls when they appear, and throw the rope to Sadie when prompted.',
        'After the crash by the Kamassa River, take cover and clear the rest.',
        'Gold: stay in the altitude band; 5 headshots; 70% accuracy; no health items.',
      ],
    },
    {
      type: 'step',
      node: 'c6.thats-murfree-country',
      start: {
        text: 'Dutch at Lakay sends you and Charles north to scout Beaver Hollow as a new camp.',
        spot: { place: 'lakay' },
      },
      giver: 'Dutch van der Linde',
      tactics: [
        'When offered horse or canoe, take your horse: it is faster than the village horse for the final ride.',
        'Pick off the two Murfrees patrolling outside the cave without waiting for Charles.',
        'Open the cage and ride the girl to Annesburg. Take the left downhill shortcut at the three-way junction.',
        'Never hurt a villager, and don’t wreck the canoe if you take it: either fails the mission.',
        'Gold: deliver her within 2 minutes; 15 headshots; 85% accuracy; no health items.',
      ],
      choices: [
        {
          id: 'c6-murfree-cave',
          prompt: 'How did you clear the cave?',
          options: [
            {
              id: 'dynamite',
              label: 'Use dynamite',
              effect: 'Quick and loud. Reports say you keep the dynamite you are handed even if you never throw it.',
            },
            { id: 'stealth', label: 'Go in quietly', effect: 'Slower, with no other known difference.' },
          ],
          best: 'dynamite',
          why: 'It is faster for the time-limited ride and may leave you with spare dynamite.',
        },
      ],
      // medium confidence: keeping the dynamite is a single Fandom note.
      near: [
        {
          text: 'Two scarred horses (a Black Rabicano Tennessee Walker and a Blanket Appaloosa) are said to turn up only around Murfree territory. Take one if you want it.',
        },
      ],
      // medium confidence: the scarred horses rest on Fandom only.
      reward: 'Mauser Pistol at gunsmiths; the Legendary Bullgator can now be hunted; the No Traitors trophy (the game closes its own Chapter 5 here).',
    },
    {
      type: 'interlude',
      id: 'hunt-the-legendary-bullgator',
      title: 'Hunt the Legendary Bullgator',
      why: 'Now unlocked. Its tooth makes the Alligator Tooth Talisman, which slows the drain on your Dead Eye core by 10%.',
      steps: [
        'Ride to the swamps just south of Lagras.',
        'Bring your hardest-hitting rifle and spare tonics, keep your distance and back off when it charges.',
        'Skin it for the Legendary Alligator Tooth and its hide.',
        'At any Fence, craft the talisman from the tooth, Vintage Civil War Handcuffs, a Gold Jointed Bracelet and $40.',
      ],
      spot: { place: 'lagras' },
      // medium confidence: the talisman recipe is from Fandom only; IGN confirms the effect.
    },
    {
      type: 'step',
      node: 'c6.visiting-hours',
      start: {
        text: 'Sadie’s marker at Copperhead Landing, on the shore facing Sisika Penitentiary.',
        spot: { place: 'sisika', nudge: [-400, 100] },
      },
      // medium confidence: the landing's pin is estimated from its description.
      giver: 'Sadie Adler',
      tactics: [
        'Row to the island, climb the watchtower and deal with its guard.',
        'With the tower’s Rolling Block, headshot the mounted guard first, then the one on foot.',
        'Take the guard Milliken hostage as planned, and don’t kill him: it costs a lot of honour.',
        'On the way out, run between cover to the boat rather than trading fire, then follow Sadie back to camp.',
        'Gold: headshot both guards from the tower; reach the boat within 2:45; finish within 9 minutes; 80% accuracy; no health items.',
        'Afterwards you are wanted dead or alive in Roanoke Ridge, Bluewater Marsh and Bayou Nwa for the rest of the chapter. It can’t be paid off: watch for Pinkerton patrols.',
      ],
      // medium confidence: the lasting bounty is a single Fandom note.
      reward: 'Repeating Shotgun at gunsmiths.',
    },
    {
      type: 'step',
      node: 'c6.just-a-social-call',
      start: { text: 'Micah’s marker in Annesburg.', spot: { place: 'annesburg' } },
      giver: 'Micah Bell',
      tactics: [
        'Stock up on Dead Eye tonics first: this becomes a long fight through the harbour and the coal works.',
        'Fight your way up through the mine buildings and ride the coal elevator to the top.',
        'Free the horses and stay close to Dutch and Micah during the escape; they cut down riders fast.',
        'Gold: 3 headshots on mounted enemies; reach the horses within 2:45 once the timer starts; no health items.',
      ],
      loot: [
        {
          item: 'Newsboy Cap',
          where: 'Worn by some enemies here. Pick one up and store it on your horse.',
          missable: true,
        },
      ],
    },
    {
      type: 'step',
      node: 'c6.the-course-of-true-love-iv-v',
      start: {
        text: 'A letter from Penelope reaches you at camp; meet her at the cabin behind Braithwaite Manor.',
        spot: { place: 'braithwaite-manor' },
      },
      giver: 'Penelope Braithwaite',
      tactics: [
        'The gold timer is strict: cut left across the Braithwaite fields to reach Rhodes station quickly.',
        'Win the fistfight with Beau’s cousins at the station; hurting them costs no honour. Don’t alert the law.',
        'On the train, headshot the pursuing Braithwaites, then move up to the engine after the water tower and keep it at full speed to Riggs Station.',
        'Gold: 5 headshots on the pursuing Braithwaites; finish within 7:30.',
        'This is an optional honour mission and counts towards the Lending a Hand trophy.',
      ],
      choices: [
        {
          id: 'c6-penelope-bracelet',
          prompt: 'Did you accept Penelope’s bracelet?',
          options: [
            {
              id: 'accept',
              label: 'Take the bracelet',
              effect: 'A valuable worth about $75 at a Fence. Reports say it doesn’t cost honour.',
            },
            { id: 'decline', label: 'Turn it down', effect: 'No reward and no other known effect.' },
          ],
          best: 'accept',
          why: 'There is no known downside, and it is worth money.',
        },
      ],
      // medium confidence: the price and the honour effect come from Fandom only.
    },
    {
      type: 'step',
      node: 'c6.the-wisdom-of-the-elders-1',
      start: {
        text: 'A dazed man, Lemuel, lying beside a bridge just south of Butcher Creek.',
        spot: { place: 'butcher-creek' },
      },
      giver: 'Lemuel, then Obediah Hinton',
      tactics: [
        'Take Lemuel north to the village at Butcher Creek and talk to the man who knows him.',
        'If Lemuel turns on you, knock him out with your fists. Don’t draw a gun on anyone here.',
      ],
    },
    {
      type: 'step',
      node: 'c6.the-wisdom-of-the-elders-2',
      start: {
        text: 'Obediah’s house in Butcher Creek, between midnight and 6 am.',
        spot: { place: 'butcher-creek' },
      },
      giver: 'Obediah Hinton',
      tactics: [
        'Knock on Obediah’s door at night (00:00 to 06:00).',
        'Answer the cries for help: kill the sick dogs attacking villagers at three spots around the village.',
        'Shoot only the dogs; leave the villagers and their animals alone.',
      ],
    },
    {
      type: 'step',
      node: 'c6.the-noblest-of-men-and-a-woman-finish',
      start: {
        text: 'Ask the deputy in Annesburg about the missing State Marshal, Slim Grant.',
        spot: { place: 'annesburg' },
      },
      giver: 'Theodore Levin and Jim Calloway',
      tactics: [
        'Follow the lead to the outlaws holding the marshal in the woods around Beaver Hollow, clear them out and free him.',
        'Take him to Brandywine Drop, where Calloway is waiting.',
        'If a duel starts, wait for the prompt, then paint your shots in Dead Eye.',
        'Pick up Calloway’s Revolver straight after the duel: it is unique and won’t wait for you.',
      ],
      loot: [{ item: 'Calloway’s Revolver', where: 'On the ground at Brandywine Drop after the duel.', missable: true }],
      reward: 'Calloway’s Revolver; a letter with $350 arrives a few days later.',
    },
    {
      type: 'step',
      node: 'c6.a-rage-unleashed',
      start: { text: 'At camp: talk to Reverend Swanson, then Dutch.', spot: { place: 'beaver-hollow' } },
      giver: 'Dutch van der Linde',
      tactics: [
        'Keep your weapons holstered when you sneak up on the soldiers on the boat, or Arthur kills instead of subduing them.',
        'Don’t raise the alarm early, and never shoot the captured horses.',
        'Once the horses are loose, swim to the nearest marked one and sprint it to shore.',
        'Gold: subdue 2 soldiers on the boat; round up the horses and reach shore within 1:30.',
      ],
      choices: [
        {
          id: 'c6-visit-rains-fall',
          prompt: 'Did you agree to Charles’s request at the end?',
          options: [
            { id: 'accept', label: 'Say yes', effect: 'Opens an optional honour mission at Wapiti.' },
            { id: 'decline', label: 'Say no', effect: 'That mission may not appear at all.' },
          ],
          best: 'accept',
          why: 'It is an optional honour mission (Lending a Hand) and leads on to another.',
        },
      ],
      // medium confidence: what declining does rests on player reports only.
    },
    {
      type: 'step',
      node: 'c6.of-men-and-angels',
      start: {
        text: 'Sister Calderón, in Saint Denis near the cathedral.',
        spot: { place: 'saint-denis' },
      },
      giver: 'Sister Calderón',
      tactics: [
        'Only appears if you helped her in Chapter IV.',
        'Donate food or $10 when asked: either earns honour.',
        'Don’t put it off: it disappears a few story missions later.',
        'It counts as an optional honour mission for the Lending a Hand trophy.',
      ],
      // medium confidence: the exact cut-off comes from Fandom only.
      missables: ['This visit is lost if left for a few story missions.'],
    },
    {
      type: 'step',
      node: 'c6.goodbye-dear-friend',
      start: { text: 'Sadie and Dutch’s marker in Saint Denis.', spot: { place: 'saint-denis' } },
      giver: 'Sadie Adler and Dutch van der Linde',
      tactics: [
        'Start with a full Dead Eye core: the sniping section locks you into the scope, so tonics can’t be used.',
        'Disguised as lawmen, follow the O’Driscoll; never alert the police or go near the crowd.',
        'Have your knife ready before climbing to the rooftop shooter: a fistfight costs time.',
        'In the scope, tag targets in Dead Eye, then cancel it to swing the slow scope faster.',
        'Gold: find the backup within 45 seconds; 8 scoped headshots; finish within 6:30.',
      ],
      reward: 'Carcano Rifle; Litchfield Repeater at gunsmiths; Dead Eye now highlights critical regions; a letter and keepsakes at camp; Third Time Lucky trophy.',
    },
    {
      type: 'step',
      node: 'c6.archaeology-for-beginners',
      start: { text: 'Rains Fall’s tent at the Wapiti reservation.', spot: { place: 'wapiti' } },
      giver: 'Rains Fall',
      tactics: [
        'When an army captain stops you on the ride, agree to help him: it opens a later optional mission.',
        'At the army camp, steal the Chanupa without killing anyone. Being seen is fine; a kill is not.',
        'Crouch-sprint behind the soldiers to the relic and back.',
        'Gold: recover the relics undetected, within 1:30.',
        'An optional honour mission for the Lending a Hand trophy.',
      ],
      loot: [
        {
          item: 'Owl Feather Trinket',
          where: 'Given if nobody dies by your hand during the mission. It slows the drain on all your cores by 15%.',
          missable: true,
        },
        { item: 'English Mace (3)', where: 'Found during the mission.' },
      ],
      reminders: [
        {
          choice: 'c6-visit-rains-fall',
          options: ['decline'],
          text: 'You turned Charles down. If this mission isn’t on your map, only a save from before that answer brings it back.',
        },
      ],
    },
    {
      type: 'step',
      node: 'c6.the-veteran-1',
      start: {
        text: 'Hamish, a one-legged veteran, calls for help by a rock in Grizzlies East, near O’Creagh’s Run.',
        spot: { place: 'ocreaghs-run' },
      },
      // medium confidence: the exact meeting point is not pinned in either source.
      giver: 'Hamish Sinclair',
      tactics: [
        'Find his runaway horse, Buell, and lead him back by the reins.',
        'Leading him can fail in first-person view: switch to third person if he won’t follow.',
      ],
      reward: 'An open invitation to his homestead on O’Creagh’s Run, a day or so later.',
    },
    {
      type: 'step',
      node: 'c6.the-widow-of-willards-rest-1',
      start: {
        text: 'Charlotte, at a grave by her cabin at Willard’s Rest, north-east of Brandywine Drop.',
        spot: WILLARDS_REST,
      },
      giver: 'Charlotte Balfour',
      tactics: [
        'Teach her to hunt: track, kill and skin a rabbit together.',
        'Be ready for wolves on the walk back.',
        'Don’t arrive with a body or captive on your horse.',
      ],
      // medium confidence: the warning about carrying a body comes from Fandom only.
      missables: ['Finish all three visits, or the later ones are lost.'],
    },
    {
      type: 'step',
      node: 'c6.a-bright-bouncing-boy-2',
      start: { text: 'Marko Dragic’s workshop at Doverhill, at night.', spot: { place: 'doverhill' } },
      giver: 'Marko Dragic',
      tactics: [
        'Use the detector to place the three conducting rods.',
        'Climb the tower and throw the switches in this order: middle, left, right.',
      ],
    },
    {
      type: 'step',
      node: 'c6.the-widow-of-willards-rest-2',
      start: { text: 'Charlotte’s cabin at Willard’s Rest, a few days after the first visit.', spot: WILLARDS_REST },
      giver: 'Charlotte Balfour',
      tactics: [
        'Give her a shooting lesson until she hits a bottle; shooting the rat is optional.',
        'Before you leave the cabin, take the money she leaves for you on the nightstand.',
      ],
      missables: ['Finish all three visits, or the later ones are lost.'],
    },
    {
      type: 'step',
      node: 'c6.a-bright-bouncing-boy-finish',
      start: { text: 'Dragic’s workshop at Doverhill, a few days later.', spot: { place: 'doverhill' } },
      tactics: [
        'Search the workshop thoroughly and take everything you can read or carry.',
        'Use the Electric Lantern as a guide: it points to the mountains near Colter, where the story ends (and a trophy pops).',
      ],
      loot: [
        { item: 'Electric Lantern', where: 'In the workshop.', missable: true },
        { item: 'Inventor’s Note', where: 'In the workshop.', missable: true },
        { item: 'Inventor’s Plan', where: 'In the workshop.', missable: true },
      ],
    },
    {
      type: 'step',
      node: 'c6.honor-amongst-thieves',
      start: { text: 'Captain Monroe at the Wapiti reservation.', spot: { place: 'wapiti' } },
      giver: 'Captain Lyndon Monroe',
      tactics: [
        'Head left straight after the opening scene to catch the wagon in Cumberland Forest.',
        'Ride up on the wagon’s right side at an easy gallop, not flat out, and jump aboard only when the prompt appears.',
        'Gold: recover the vaccine undetected; finish within 5 minutes.',
        'An optional honour mission for the Lending a Hand trophy, and it can’t be played after this chapter.',
      ],
    },
    {
      type: 'step',
      node: 'c6.money-lending-and-other-sins-vi',
      start: { text: 'Strauss at camp hands you two debts.', spot: { place: 'beaver-hollow' } },
      giver: 'Leopold Strauss',
      tactics: [
        'Find the deserter Weathers fixing a wagon on a road in Grizzlies East, and help him fight off the soldiers.',
        'Ask the foreman at the Annesburg mine about Londonderry, then follow his directions.',
        'Don’t leave it too long: a later story mission cancels these debts if you finish it first.',
        'Optional honour mission: forgiving the debts suits Lending a Hand.',
      ],
      choices: [
        {
          id: 'c6-weathers-debt',
          prompt: 'What did you do about Weathers’s debt?',
          options: [
            { id: 'take-locket', label: 'Take the silver locket', effect: 'A valuable to sell; no honour gained.' },
            { id: 'forgive', label: 'Forgive the debt', effect: 'Honour gained.' },
          ],
          best: 'forgive',
          why: 'He has nothing else to give, and forgiving earns honour.',
        },
        {
          id: 'c6-londonderry-debt',
          prompt: 'What did you do about the Londonderry debt?',
          options: [
            { id: 'forgive', label: 'Forgive the debt', effect: 'Honour gained.' },
            { id: 'forgive-and-give', label: 'Forgive it and give money', effect: 'Costs a little cash; the kindest choice.' },
          ],
          best: 'forgive-and-give',
          why: 'The family can’t pay, and helping them is the most honourable outcome.',
        },
      ],
      // medium confidence: the honour gained for each option is inferred from Fandom and PowerPyx's advice to absolve.
      near: [{ text: 'The mine sits just north of Annesburg.', spot: { place: 'annesburg-mine' } }],
    },
    {
      type: 'step',
      node: 'c6.the-smell-of-the-greasepaint-1-2',
      start: { text: 'Miss Marjorie at the saloon in Van Horn Trading Post.', spot: { place: 'van-horn' } },
      giver: 'Miss Marjorie',
      tactics: [
        'Win the fistfight with the strongman Bertram by blocking and countering.',
        'Then chase the magician Magnifico south-west of Van Horn, through his smoke clouds and the trees, across the river and the railway.',
      ],
    },
    {
      type: 'step',
      node: 'c6.the-veteran-2',
      start: { text: 'Hamish’s homestead on the shore of O’Creagh’s Run.', spot: { place: 'ocreaghs-run' } },
      giver: 'Hamish Sinclair',
      tactics: [
        'Go fishing with Hamish out on the lake.',
        'Use the special lure he gives you to land the big northern pike he’s been after.',
      ],
      reward: 'The Legendary Northern Pike; it is heavy enough for the It was THIS Big! trophy.',
    },
    {
      type: 'step',
      node: 'c6.the-widow-of-willards-rest-3-finish',
      start: { text: 'Charlotte’s cabin at Willard’s Rest, a few days after the second visit.', spot: WILLARDS_REST },
      giver: 'Charlotte Balfour',
      tactics: [
        'Just talk to her; there is nothing to fight.',
        'Take the premium cigarettes inside the cabin before you leave.',
      ],
      missables: ['Finish all three visits, or the later ones are lost.'],
    },
    {
      type: 'step',
      node: 'c6.do-not-seek-absolution',
      start: { text: 'Edith Downes, in Annesburg.', spot: { place: 'annesburg' } },
      giver: 'Edith Downes',
      tactics: [
        'Needs honour level 4 or better: if she isn’t marked, raise your honour first.',
        'Head to the mine and win the fistfight with the foreman Dockery and a miner.',
        'Don’t scare off or kill any miners: either fails the mission.',
        'Gold: finish within 1:20.',
        'An optional honour mission for the Lending a Hand trophy.',
      ],
    },
    {
      type: 'step',
      node: 'c6.money-lending-and-other-sins-vii',
      start: { text: 'Back at camp once both debts are settled: talk to Strauss.', spot: { place: 'beaver-hollow' } },
      giver: 'Leopold Strauss',
      tactics: ['Nothing to fight: report back to Strauss and let the scene play out.'],
      // medium confidence: whether this needs its own marker or plays as you return is not clear from the sources.
    },
    {
      type: 'step',
      node: 'c6.the-wisdom-of-the-elders-3',
      start: { text: 'The woods around Butcher Creek.', spot: { place: 'butcher-creek' } },
      giver: 'Obediah Hinton',
      tactics: [
        'Destroy all 13 charms hanging from branches in the woods.',
        'Listen for their jingle; they flash as red dots on the minimap and stand out in Eagle Eye.',
        'A shotgun or explosive rounds make short work of them.',
      ],
    },
    {
      type: 'step',
      node: 'c6.the-wisdom-of-the-elders-4-5-finish',
      start: { text: 'Obediah’s porch in Butcher Creek.', spot: { place: 'butcher-creek' } },
      giver: 'Obediah Hinton',
      tactics: [
        'Report back, then investigate the abandoned mine over the hill to the north.',
        'Take the water sample when prompted.',
        'If the way back is blocked, keep moving: follow the flowing water through the tunnels to fresh air, as your health drains until you get there.',
        'Two dead miners in the tunnels carry gold, but looting them is grave robbing and costs honour.',
        'Back in the village, pick up the $50 left on the table beside the papers.',
      ],
      loot: [
        { item: 'Liability Agreement', where: 'On the table in the village at the end.', missable: true },
        { item: '$50', where: 'Beside the Liability Agreement.' },
        { item: 'Miner’s Hat', where: 'Next to the first body in the escape tunnel.' },
      ],
      reward: 'Honour.',
    },
    {
      type: 'step',
      node: 'c6.do-not-seek-absolution-ii',
      start: { text: 'Archie Downes, in Annesburg.', spot: { place: 'annesburg' } },
      giver: 'Archie Downes',
      tactics: [
        'Ride fast towards Willard’s Rest to find Edith.',
        'Send the man with her on his way, then take her home.',
        'Gold: find Edith within 1:10.',
      ],
    },
    {
      type: 'step',
      node: 'c6.the-fine-art-of-conversation',
      start: { text: 'Trelawny at camp, on behalf of Rains Fall.', spot: { place: 'beaver-hollow' } },
      giver: 'Josiah Trelawny and Rains Fall',
      tactics: [
        'Never shoot Colonel Favours: it fails the mission.',
        'When you go on foot with Captain Monroe, protect him: he won’t fight back.',
        'Shooting pursuers’ horses costs no honour in this mission.',
        'Gold: kill a pursuer’s horse; finish within 9:30; 75% accuracy; no health items.',
      ],
    },
    {
      type: 'step',
      node: 'c6.oh-brother-finish',
      start: { text: 'Helen and the twins, at Cumberland Falls.', spot: { place: 'cumberland-falls' } },
      tactics: [
        'Push the brothers’ barrels down the river when they ask, then ride down after them with Helen.',
        'Never shoot either twin, and don’t leave Helen behind.',
      ],
    },
    {
      type: 'step',
      node: 'c6.arcadia-for-amateurs-finish',
      start: {
        text: 'Albert Mason at a viewpoint a short ride north of Horseshoe Overlook, two or more days after his last request.',
        spot: { place: 'horseshoe-overlook' },
      },
      giver: 'Albert Mason',
      tactics: ['A cutscene only. Arrive before 18:00: once the light goes, he packs up for the day.'],
    },
    {
      type: 'step',
      node: 'c6.geology-for-beginners-finish',
      start: {
        text: 'Francis Sinclair’s cabin north-west of Strawberry, once his letter arrives a couple of days after all ten carvings are mailed.',
        spot: { place: 'strawberry' },
      },
      giver: 'Francis Sinclair',
      tactics: ['Search the cabin and take the Old Brass Compass from the table.'],
      loot: [{ item: 'Old Brass Compass', where: 'On the table in the cabin.', missable: true }],
      // medium confidence: Reddit reports ways back in, so it may be recoverable later.
    },
    {
      type: 'interlude',
      id: 'craft-the-raven-claw-talisman',
      title: 'Craft the Raven Claw Talisman',
      why: 'The Old Brass Compass from the cabin lets a Fence make this talisman, which cuts weapon wear by 20%.',
      steps: ['Take the compass to any Fence.', 'Pay for the Raven Claw Talisman and equip it.'],
    },
    {
      type: 'step',
      node: 'c6.van-horn-mansion',
      start: {
        text: 'An abandoned two-storey house south-west of Van Horn Trading Post, just off the road to Saint Denis.',
        spot: { place: 'van-horn' },
      },
      tactics: [
        'Two outlaws are asleep inside. Step softly: getting too close, or taking the money, wakes them.',
        'Be ready for a fight when you take the money, or deal with them before they wake.',
        'Being chased past the house can set it off early and lose the loot.',
      ],
      // medium confidence: the chase warning comes from Fandom only.
      loot: [
        { item: '$50', where: 'On the table downstairs.' },
        { item: 'Cocaine gum, crackers, coffee, Guarma rum and premium cigarettes', where: 'Around the downstairs room.' },
      ],
    },
    {
      type: 'step',
      node: 'c6.favored-sons',
      start: { text: 'Eagle Flies’s marker in Cumberland Forest.', spot: { place: 'cumberland-forest' } },
      giver: 'Eagle Flies',
      tactics: [
        'Plant the dynamite on the trees as directed, then blow them when the column arrives.',
        'From the bluff, a Rolling Block makes headshots easy. Avoid shotguns: scatter may not count.',
        'Sprint for the cannon, ignoring most enemies on the way, and headshot its gunner the moment you see him.',
        'Gold: kill the cannon gunner within 45 seconds; 35 headshots; no health items.',
      ],
      loot: [{ item: 'Military Mountie Hat', where: 'Worn by some soldiers; also found at Fort Wallace.' }],
    },
    {
      type: 'step',
      node: 'c6.the-smell-of-the-greasepaint-finish',
      start: { text: 'The Théâtre Râleur in Saint Denis.', spot: { place: 'saint-denis' } },
      giver: 'Miss Marjorie',
      tactics: [
        'Tell the ticket-taker who sent you, then watch the show.',
        'See the ticket-taker again afterwards to collect what you are owed.',
      ],
      reward: '$40 and a letter.',
    },
    {
      type: 'step',
      node: 'c6.duchesses-and-other-animals-finish',
      start: { text: 'Algernon Wasp’s greenhouse on the northern edge of Saint Denis.', spot: { place: 'saint-denis' } },
      giver: 'Algernon Wasp',
      tactics: [
        'Bring the final list: 5 Clamshell, 5 Queen’s, 10 Sparrow Egg and 5 Dragon’s Mouth orchids.',
        'Clamshell: west banks of the Kamassa and Lannahechee rivers. Queen’s: the swamp between Lagras and Lakay.',
        'Sparrow Egg: Roanoke Ridge, between Elysian Pool and Roanoke Valley. Dragon’s Mouth: Grizzlies East.',
        'Afterwards, take the Rare Orchids Order poster from any post office wall before you save or reload: it can vanish.',
      ],
      loot: [
        { item: 'Algernon’s Revolver', where: 'Handed over during the final visit.' },
        { item: 'Rare Orchids Order', where: 'Poster on a post office wall.', missable: true },
      ],
      reward: '$200, the Exotic Hat and Algernon’s Revolver.',
    },
    {
      type: 'step',
      node: 'c6.the-delights-of-van-horn',
      start: { text: 'Micah’s marker at an old house in Roanoke Ridge.', spot: { place: 'roanoke-ridge' } },
      giver: 'Micah Bell',
      tactics: [
        'Ride with Bill and stay hidden while the Pinkerton patrol passes.',
        'Your shoulder slot switches to a Carcano. Snipe from the upper floor of the old building in Van Horn.',
        'Don’t load explosive rounds: hitting the wagon can blow up its cargo and fail the mission.',
        'On the wagon, fend off the riders; a pistol helps your accuracy.',
        'Gold: 5 headshots with a long scoped rifle; 85% accuracy.',
      ],
      reward: 'A $20 bounty across New Hanover, payable at a post office.',
    },
    {
      type: 'step',
      node: 'c6.the-bridge-to-nowhere',
      start: { text: 'John’s marker at Bacchus Station.', spot: { place: 'bacchus-station' } },
      giver: 'John Marston',
      tactics: [
        'Plant the charges on the nearest column first, working outwards, and hit each prompt the moment it appears.',
        'When the train comes, go straight for the ladder and up to the handcart.',
        'Gold: plant the dynamite within 1:35; escape the train within 19 seconds.',
        'Afterwards the bridge is down: find another way across the river.',
      ],
    },
    {
      type: 'step',
      node: 'c6.the-kings-son',
      start: { text: 'Charles at the Wapiti reservation.', spot: { place: 'wapiti' } },
      giver: 'Charles Smith',
      tactics: [
        'Bring plenty of Dead Eye tonics: there is no time limit, so make every shot count.',
        'Inside Fort Wallace, headshot each soldier in your way with the bow using Dead Eye, waiting for Charles’s call when two stand together.',
        'Shoot only the lantern Charles points out: the wrong one fails the mission.',
        'Escape in the canoe, shooting pursuers as you go.',
        'Gold: headshot every soldier on the way in; 15 kills from the canoe; 80% accuracy.',
      ],
      loot: [{ item: 'Military Mountie Hat', where: 'Worn by some soldiers.' }],
    },
    {
      type: 'step',
      node: 'c6.the-veteran-3',
      start: { text: 'Hamish’s homestead on O’Creagh’s Run.', spot: { place: 'ocreaghs-run' } },
      giver: 'Hamish Sinclair',
      tactics: [
        'Help Hamish track the she-wolf he has been following.',
        'Expect an ambush by the pack, including a big alpha male.',
      ],
      reward: 'A good wolf pelt and honour.',
    },
    {
      type: 'interlude',
      id: 'study-the-odriscolls',
      title: 'Study the O’Driscolls for the compendium',
      why: 'O’Driscolls stop appearing in free roam by the end of this chapter, and some players report losing them sooner.',
      steps: [
        'Find an O’Driscoll camp or ambush and study a member through binoculars.',
        'Check the gang entry in the compendium before you move on.',
      ],
      // medium confidence: the timing differs between Fandom and player reports.
    },
    {
      type: 'interlude',
      id: 'finish-camp-crafting',
      title: 'Finish camp upgrades and satchels',
      why: 'Pearson’s crafting and the camp ledger are easiest to use while camp life is quiet, and the final story missions leave little time.',
      steps: [
        'Hand Pearson the pelts and materials for any satchel upgrades you still want, working towards the Legend of the East satchel.',
        'Buy any camp ledger upgrades you want while you are there.',
        'Sell spare pelts at a butcher or trapper.',
      ],
      spot: { place: 'beaver-hollow' },
      // medium confidence: ledger and satchel availability at this camp is inferred, not stated by a source.
    },
    {
      type: 'step',
      node: 'c6.mrs-sadie-adler-widow-i-ii',
      start: { text: 'Sadie at camp.', spot: { place: 'beaver-hollow' } },
      giver: 'Sadie Adler',
      tactics: [
        'After the opening scene at Hanging Dog Ranch, pick up the Litchfield Repeater at the campsite behind you.',
        'Use long guns and peek from cover only briefly; the rocks by the main entrance are good cover.',
        'Circle the barn and shoot its sniper through the window rather than going in the front.',
        'When the fight is over, don’t linger looting: the law turns up.',
        'Gold (second part): headshot the barn sniper; take no damage securing the barn; finish within 5:30.',
      ],
      choices: [
        {
          id: 'c6-help-sadie',
          prompt: 'Did you agree to help Sadie?',
          options: [
            { id: 'help', label: 'Agree to help', effect: 'The mission goes ahead and honour is earned.' },
            { id: 'decline', label: 'Turn her down', effect: 'Costs honour, and the second part is lost.' },
          ],
          best: 'help',
          why: 'Declining loses an optional honour mission needed for Lending a Hand.',
        },
      ],
      loot: [
        { item: 'Litchfield Repeater', where: 'At the campsite behind you after the first scene.' },
        { item: 'Letter to Tom from Colm', where: 'On the last O’Driscoll in the second part.', missable: true },
      ],
      missables: ['Any open Strauss debts are cancelled once this is done.'],
    },
    {
      type: 'step',
      node: 'c6.my-last-boy',
      start: { text: 'Dutch at camp.', spot: { place: 'beaver-hollow' } },
      giver: 'Dutch van der Linde',
      tactics: [
        'Bring rifles or repeaters: most of the fighting is at range across the oil fields.',
        'After crossing the train with the Gatling gun, look left: Paytah is struggling with a soldier by a car. Save him.',
        'If your accuracy slips, aim for bodies for a while to recover it.',
        'Gold: save Paytah; 30 headshots; 80% accuracy; no health items.',
      ],
      loot: [{ item: 'Military Mountie Hat', where: 'Worn by some soldiers.' }],
    },
    {
      type: 'interlude',
      id: 'tie-up-loose-ends',
      title: 'Tie up every loose end',
      why: 'The next story mission runs straight to the end of the chapter with no free roam, and much of what is still open can’t be done afterwards.',
      steps: [
        'Open the Progress menu and finish any stranger missions still open, including Fundraiser and The Mercies of Knowledge from earlier chapters.',
        'Make sure all three of Charlotte’s visits are done.',
        'Finish any optional honour missions you skipped, and the last Strauss debts if they are still open.',
        'Keep a free-roam save from before the next mission.',
      ],
    },
    {
      type: 'interlude',
      id: 'sell-and-restock',
      title: 'Sell up and restock',
      why: 'The last missions are long fights with no chance to shop in between.',
      steps: [
        'Sell gold bars, jewellery and other valuables at a Fence.',
        'Buy health and Dead Eye tonics, food and plenty of ammo; carry regular dynamite, not volatile.',
        'Feed, brush and heal your horse, and fill all of Arthur’s cores.',
      ],
    },
    {
      type: 'step',
      node: 'c6.our-best-selves',
      start: { text: 'Dutch at camp.', spot: { place: 'beaver-hollow' } },
      giver: 'Dutch van der Linde',
      tactics: [
        'Starting this runs straight to the end of the chapter: save in free roam first.',
        'Use regular dynamite on the armoured car: volatile dynamite won’t open its doors.',
        'Take careful shots through the train: accuracy stops counting once you reach the mounted gun.',
        'Gold: a Dead Eye headshot after leaping from Dutch’s horse; finish within 11 minutes; 80% accuracy through the train; no health items.',
      ],
      missables: ['Everything optional in this chapter closes once this mission starts.'],
    },
    {
      type: 'step',
      node: 'c6.red-dead-redemption',
      start: { text: 'Follows straight on from the previous mission.' },
      tactics: [
        'A long run of fights: keep tonics and ammo topped up from what you find.',
        'When the game asks you to choose a path, it is clearly prompted. Take your time.',
        'Your honour and this choice together shape the closing scenes.',
      ],
      choices: [
        {
          id: 'final-choice',
          prompt: 'Which way did you go at the end?',
          options: [
            { id: 'help', label: 'Help John', effect: 'Go with John.' },
            { id: 'money', label: 'Go back for the money', effect: 'Turn back for the gang’s money.' },
          ],
          best: 'help',
          why: 'It is the honourable choice and the one most guides recommend for a first playthrough.',
        },
      ],
    },
  ],
  companions: [],
  campRequests: [],
};

export default guide;
