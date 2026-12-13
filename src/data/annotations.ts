/**
 * Verified facts layered onto the route: missables, decisions, reminders and
 * high-value interludes. Every entry cites its sources (keys below).
 *
 * Spoiler rules for every string in this file:
 *  - A note is shown wherever its own step or chapter is visible, so it may
 *    only mention things the player already knows at that point.
 *  - Never say why something is missable when the reason is a story event.
 *  - Never imply who is playable, who survives, or how many chapters remain.
 *  - Decision prompts and options appear only after their mission is done.
 *
 * Sources (checked December 2026):
 *  FM   https://reddead.fandom.com/wiki/Missable_Content_in_Redemption_2
 *  PPT  https://www.powerpyx.com/red-dead-redemption-2-trophy-guide-roadmap/
 *  PPF  https://www.powerpyx.com/red-dead-redemption-2-how-to-unlock-fast-travel/
 *  PPH  https://www.powerpyx.com/red-dead-redemption-2-homestead-stash-locations/
 *  FC   https://fullclear.gg/rdr2/articles/missables.html
 *  GR   https://www.gamerevolution.com/guides/450689-red-dead-redemption-2-missable-missions-quests-point-of-no-return
 *  GRT  https://gamerant.com/red-dead-redemption-2-point-of-no-return-when/
 *  FJ   https://reddead.fandom.com/wiki/Rob_a_Homestead_(Javier_Escuella)
 *  FL   https://reddead.fandom.com/wiki/Lonnie%27s_Shack
 *  FR   https://reddead.fandom.com/wiki/Robbery
 *  FSK  https://reddead.fandom.com/wiki/A_Strange_Kindness
 *  ST   https://steamcommunity.com/sharedfiles/filedetails/?id=3284244564 (built from FM)
 *  FAF  https://reddead.fandom.com/wiki/Anthony_Foreman
 *  FRDR https://reddead.fandom.com/wiki/Red_Dead_Redemption_(mission)
 *  FG   https://reddead.fandom.com/wiki/The_Noblest_of_Men,_and_a_Woman
 *  FDu  https://reddead.fandom.com/wiki/Duchesses_and_other_Animals
 *  FAA  https://reddead.fandom.com/wiki/Arcadia_for_Amateurs
 */
import type { ChapterAnnotation, NodeAnnotation } from './schema';

const BEFORE_CHAPTER_VI_ENDS = 'c6.our-best-selves';
const CANNOT_FINISH_LATER = 'Cannot be finished later in the story.';

export const CHAPTER_NOTES: Readonly<Record<string, ChapterAnnotation>> = {
  // FM, PPT, FSK: the camp packs up after The Sheep and the Goats.
  c2: {
    pointOfNoReturn: 'c2.the-sheep-and-the-goats',
    auditNotes: [
      'Camp activities and item requests at this camp end with the chapter: Charles’s hunting trip, Lenny’s Five Finger Fillet and the gang’s item requests.',
      'If Pearson asks for rabbits, deliver them now: the Scout Jacket reward is only offered in this chapter.',
    ],
  },
  // FM, PPT.
  c3: {
    auditNotes: ['Camp activities and item requests at this camp end with the chapter.'],
  },
  // FM, PPT, FC: trophy deadline for camp contributions.
  c4: {
    auditNotes: [
      'Camp activities and item requests at this camp end with the chapter.',
      'Camp trophies close here: $250 in the tithing box, five item requests and one companion activity at each camp so far (Give to the Poor, Errand Boy, Friends With Benefits).',
    ],
  },
  // FM, FC, PPT: free roam ends once Savagery Unleashed and this mission are done.
  c5: {
    pointOfNoReturn: 'c5.a-kind-and-benevolent-despot',
    auditNotes: [
      'Guarma can only be explored in this chapter. Its macaws, Red-footed Booby and boas, and the Sun Hat, cannot be had anywhere else.',
    ],
  },
  // GR, GRT, FC: starting Our Best Selves runs straight to the chapter's end.
  c6: {
    pointOfNoReturn: BEFORE_CHAPTER_VI_ENDS,
    auditNotes: [
      'Starting this mission runs straight through to the end of the chapter with no free roam in between. Keep a free-roam save from before it.',
    ],
  },
};

export const NODE_NOTES: Readonly<Record<string, NodeAnnotation>> = {
  // --- High-value interludes ----------------------------------------------

  // PPF: the ledger opens after the debt money goes in; lodging upgrades in order.
  'c2.camp-fast-travel': {
    value: 'high',
    valueNote:
      'Once the camp ledger opens, buy the Lodging upgrades in order (First Things First, then Next in Line). The second adds a map behind Arthur’s tent for fast travel to towns you have found.',
    keywords: ['ledger', 'fast travel', 'map', 'lodging', 'upgrade'],
  },
  // FG, FC: each duel drops a unique revolver.
  'c2.the-noblest-of-men-and-a-woman-flaco-hernandez': {
    value: 'high',
    valueNote: 'Unique revolver: pick it up straight after the duel.',
  },
  'c3.the-noblest-of-men-and-a-woman-emmet-granger': {
    value: 'high',
    valueNote: 'Unique revolver: pick it up straight after the duel.',
  },
  'c3.the-noblest-of-men-and-a-woman-billy-midnight': {
    value: 'high',
    valueNote: 'Unique revolver: pick it up straight after the duel.',
  },
  'c6.the-noblest-of-men-and-a-woman-finish': {
    value: 'high',
    valueNote: 'Unique revolver: pick it up straight after the duel.',
  },
  // FDu: $750 in total, a bespoke revolver and the Exotic Hat.
  'c4.duchesses-and-other-animals': {
    value: 'high',
    valueNote: 'Pays out as you hand items in ($750 in total) and ends with a unique revolver and hat.',
    // The route's own "(finish)" step closes the collection later.
    collection: 'Tick it once you’ve met him. Hand in each list as it fills up; the route brings you back to finish.',
  },
  'c6.duchesses-and-other-animals-finish': {
    value: 'high',
    valueNote: 'Hand in the rest of the collection for the unique revolver and hat.',
  },

  // --- Collections this step only starts ---------------------------------
  // Each runs for most of the game and has a "(finish)" step later in the
  // route, so the step is done once the collector has been met. The chapter
  // guides cite where each collector is and what they want.

  'c2.smoking-and-other-hobbies': {
    collection: 'Tick it once you’ve met him. Pick up cards as you go; the route brings you back to finish.',
  },
  'c2.a-test-of-faith': {
    collection: 'Tick it once you’ve met her. Log bones as you pass them; the route brings you back to finish.',
  },
  'c2.geology-for-beginners': {
    collection: 'Tick it once you’ve met him. Mail carvings in as you find them; the route brings you back to finish.',
  },
  'c3.a-fisher-of-fish': {
    collection: 'Tick it once you’ve met him. Catch legendary fish as you pass them; the route brings you back to finish.',
  },

  // --- Missables -----------------------------------------------------------

  // FJ, PPH, PPT, FM: offered in Chapters II and III only; the barn stash needs Javier.
  'c2.chez-porter-with-javier': {
    missable: {
      before: 'c3.blood-feuds-ancient-and-modern',
      note: 'Javier only offers this robbery, with its barn stash, for a limited time. The house can still be robbed alone afterwards.',
    },
  },
  // FL, FR, FM, GRT: a Chapter III-only camp activity. Exact deadline mission is
  // inferred (medium confidence); the shack can still be robbed solo later.
  'c3.lonnies-shack-with-sean': {
    missable: {
      before: 'c3.a-short-walk-in-a-pretty-town',
      note: 'Sean only offers this robbery for a short while. The shack can still be robbed alone afterwards.',
    },
  },
  // FM, ST (medium confidence): not available in the later story.
  'c4.fundraiser': {
    missable: { before: BEFORE_CHAPTER_VI_ENDS, note: CANNOT_FINISH_LATER },
  },
  'c4.the-mercies-of-knowledge-1': {
    missable: { before: BEFORE_CHAPTER_VI_ENDS, note: CANNOT_FINISH_LATER },
  },
  'c4.the-mercies-of-knowledge-2-3': {
    missable: { before: BEFORE_CHAPTER_VI_ENDS, note: CANNOT_FINISH_LATER },
  },
  'c4.the-mercies-of-knowledge-4-6': {
    missable: { before: BEFORE_CHAPTER_VI_ENDS, note: CANNOT_FINISH_LATER },
  },
  'c4.the-mercies-of-knowledge-7-finish': {
    missable: { before: BEFORE_CHAPTER_VI_ENDS, note: CANNOT_FINISH_LATER },
  },
  // FM, FC (high): finish all three visits or the later ones are lost.
  'c6.the-widow-of-willards-rest-1': {
    missable: { before: BEFORE_CHAPTER_VI_ENDS, note: 'Finish all three visits, or the later ones are lost.' },
  },
  'c6.the-widow-of-willards-rest-2': {
    missable: { before: BEFORE_CHAPTER_VI_ENDS, note: 'Finish all three visits, or the later ones are lost.' },
  },
  'c6.the-widow-of-willards-rest-3-finish': {
    missable: { before: BEFORE_CHAPTER_VI_ENDS, note: 'Finish all three visits, or the later ones are lost.' },
  },

  // --- Decisions and their downstream reminders ---------------------------

  // FAF, FM (high): spare him and he becomes a Saint Denis bounty later.
  'c4.no-no-and-thrice-no': {
    decision: {
      id: 'anthony-foreman',
      prompt: 'Did you kill or spare Anthony Foreman?',
      options: [
        { id: 'killed', label: 'Killed him' },
        { id: 'spared', label: 'Spared him' },
      ],
    },
  },
  'e2.anthony-foreman': {
    reminders: [
      {
        decision: 'anthony-foreman',
        options: ['spared'],
        text: 'You spared him in Chapter IV, so this bounty is live.',
      },
      {
        decision: 'anthony-foreman',
        options: ['killed'],
        text: 'You killed him in Chapter IV, so this bounty never appears. Skip it.',
        unavailable: true,
      },
    ],
  },
  // FRDR (high): the choice and honour together decide the final scenes.
  'c6.red-dead-redemption': {
    decision: {
      id: 'final-choice',
      prompt: 'Which way did you go at the end?',
      options: [
        { id: 'help', label: 'Helped John' },
        { id: 'money', label: 'Went back for the money' },
      ],
    },
  },
};
