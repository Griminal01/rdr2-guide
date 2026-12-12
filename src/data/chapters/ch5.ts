/**
 * Chapter guide: c5 (Guarma).
 *
 * The whole chapter is played on Guarma, an island away from the main map, so
 * no step carries a `spot`: the gazetteer deliberately leaves the island out.
 * Steps follow the route in src/data/route.ts; text stays safe for a player
 * who has just reached each step and never looks past the chapter.
 *
 * Sources (each claim checked against at least two unless marked):
 * - https://reddead.fandom.com/wiki/Welcome_to_the_New_World?action=raw
 * - https://reddead.fandom.com/wiki/Savagery_Unleashed?action=raw
 * - https://reddead.fandom.com/wiki/A_Kind_and_Benevolent_Despot?action=raw
 * - https://reddead.fandom.com/wiki/Hell_Hath_No_Fury?action=raw
 * - https://reddead.fandom.com/wiki/Paradise_Mercifully_Departed?action=raw
 * - https://reddead.fandom.com/wiki/Guarma?action=raw
 * - https://reddead.fandom.com/wiki/Missable_Content_in_Redemption_2?action=raw
 * - https://fullclear.gg/rdr2/articles/missables.html
 * - https://www.powerpyx.com/red-dead-redemption-2-trophy-guide-roadmap/
 * - https://www.reddit.com/r/reddeadredemption/comments/1evg7yl/sun_hat_question/
 * - https://gtaforums.com/topic/919387-stolen-hatsfound-hats/
 *
 * medium confidence: gold medal targets come from the Fandom mission pages
 * only; the game lists them on the mission's pause and replay screens.
 */
import type { ChapterGuide } from './types';

const SUN_HAT_WHERE =
  'Worn by some soldiers in the island’s later missions. Pick one up, keep it on, and store it on a horse or in a camp chest at the first chance.';

const guide: ChapterGuide = {
  chapter: 'c5',
  intro:
    'Arthur and the others wash up on Guarma, an island off the main map, with almost nothing. There are no shops or fences here: loot every body and crate, and use the supplies at the rebel camp. Free roam is short, so study the island’s unique wildlife before the third mission, because from then on the chapter plays straight through. Plan a full restock for the moment you are back.',
  order: [
    {
      type: 'step',
      node: 'c5.welcome-to-the-new-world',
      start: { text: 'Starts automatically: Arthur wakes on a beach on Guarma, far from the main map.' },
      giver: 'Dutch van der Linde',
      tactics: [
        'You arrive with no horse, no provisions and a drained Dead Eye core. Follow the smoke to find the others.',
        'Once you are chained to the line of prisoners, keep pace with them and follow the prompts.',
        'In the fight at the old outpost, stay in cover and pick off soldiers one at a time.',
        'Never hit a gang member or the rebels Hercule and Leon: harming any of them fails the mission.',
        'Loot every soldier you drop for ammo and tonics. The island has nowhere to buy more.',
        'Gold: 10 headshots.',
      ],
      near: [
        {
          text: 'Two random encounters exist only on Guarma: a pit trap in the jungle, and soldiers chasing escaped workers. Both are worth a look while you explore.',
        },
      ],
      reward: 'A base at the rebel camp, La Capilla, where supplies refill over time.',
    },
    {
      type: 'step',
      node: 'c5.savagery-unleashed',
      start: { text: 'Hercule’s marker near the rebel camp at La Capilla; the mission moves into the jungle.' },
      giver: 'Hercule Fontaine',
      tactics: [
        'When you come round tied to a chair, rock it free at once by following the prompt, or Arthur dies.',
        'Take the knife, free Leon and Baptiste, and pick up the Carbine Repeater.',
        'Sneak through the ruins with Leon. Don’t alert the guards early and never shoot the prisoners.',
        'At the gallows, use Dead Eye: tag the hangman first, then each of the three ropes.',
        'Players report that a Sun Hat taken in this mission doesn’t stay with you; wait for the later fights.',
      ],
      // medium confidence: the Sun Hat note comes from one Fandom remark and player reports.
      reward: '$450.',
    },
    {
      type: 'interlude',
      id: 'study-guarma-wildlife',
      title: 'Study Guarma’s island wildlife',
      why: 'Three macaws, the Red-footed Booby and three boas live only on Guarma, and you can’t come back. They aren’t needed for the Zoologist or Skin Deep trophies, but they complete the compendium.',
      steps: [
        'Study each animal through binoculars, then kill it cleanly and pluck or skin it to fill its compendium entry.',
        'Macaws (Blue-and-yellow, Great Green and Scarlet): look around the waterfall near the rebel camp.',
        'Red-footed Booby: watch the sky above the river.',
        'Boas (Red, Rainbow and Sunglow): search the undergrowth downhill from the camp.',
        'Keep away from the edges of the map and the army patrol zones: an unseen sniper and sharp-eyed guards cover them.',
      ],
      // medium confidence: the spots for each animal come from Fandom only.
    },
    {
      type: 'interlude',
      id: 'save-before-the-final-push',
      title: 'Save and stock up before the final push',
      why: 'Starting the next story mission ends free roam on Guarma: the rest of the chapter runs mission to mission.',
      steps: [
        'Finish any wildlife studies first.',
        'Collect the supplies at the rebel camp and loot any crates you pass.',
        'Make a manual save in free roam, so you can come back for anything you missed.',
      ],
    },
    {
      type: 'step',
      node: 'c5.a-kind-and-benevolent-despot',
      start: { text: 'Dutch’s marker at a cliff ledge at Arroyo de la Vibora.' },
      giver: 'Dutch van der Linde',
      tactics: [
        'Edge along the cliff with your torch and follow your guide through the cave.',
        'At the sugar works in Aguasdulces, rip open the sacks and start the fire as instructed.',
        'Free Javier, then fight through the cane fields, covering Dutch, and hold off the pursuers at the stream.',
        'Don’t shoot at Fussar before the game tells you to: it fails the mission.',
        'Gold: get Javier to safety within 2 minutes; 10 headshots.',
      ],
      loot: [{ item: 'Sun Hat', where: SUN_HAT_WHERE, missable: true }],
      // medium confidence: keeping the hat relies on player reports (Reddit, GTAForums) plus Fandom.
      missables: [
        'Free roam on Guarma ends here: the next mission follows straight on. The island’s wildlife and the Sun Hat can’t be had anywhere else.',
      ],
    },
    {
      type: 'step',
      node: 'c5.hell-hath-no-fury',
      start: { text: 'Follows straight on, at the old fortress of Cinco Torres.' },
      giver: 'Hercule Fontaine',
      tactics: [
        'Hold the fort against soldiers and landing boats, moving between cover.',
        'Push the cannon into place, aim for the warship’s funnel and let the camera shake settle before each shot.',
        'Gold: stop 4 boats; don’t miss a cannon shot; 70% accuracy.',
        'You can make a manual save during the walk after the battle, before the next mission starts.',
      ],
      loot: [{ item: 'Sun Hat', where: SUN_HAT_WHERE, missable: true }],
    },
    {
      type: 'step',
      node: 'c5.paradise-mercifully-departed',
      start: { text: 'Starts after the battle, with Bill at Manicato.' },
      giver: 'Bill Williamson',
      tactics: [
        'Your long-arm slot is set to a Bolt Action Rifle. No gold target bans health items here, so use tonics freely.',
        'Take out the sentries quietly, then destroy the gun batteries with dynamite.',
        'In the standoff at the captain’s cabin, kick the rifle across to the captain when prompted.',
        'Turn a cannon on the machine-gun tower, then make for the boat.',
        'Gold: kill 2 sentries unseen; escort the captain within 1:45; finish within 6:45; 25 headshots.',
      ],
      loot: [{ item: 'Sun Hat', where: `Last chance. ${SUN_HAT_WHERE}`, missable: true }],
      missables: ['Anything you still want from Guarma has to be picked up during this mission.'],
    },
    {
      type: 'interlude',
      id: 'restock-on-your-return',
      title: 'Restock as soon as you’re back',
      why: 'Arthur leaves the island low on everything, and there was nowhere to buy supplies on Guarma.',
      steps: [
        'Buy food and tonics at the first general store and eat to refill your cores.',
        'Top up ammunition for every weapon you carry at a gunsmith.',
        'If you kept a Sun Hat, store it on your horse or in a camp chest straight away.',
        'Once you are back with your own horse, feed and brush it.',
      ],
    },
  ],
  companions: [],
  campRequests: [],
};

export default guide;
