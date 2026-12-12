/**
 * The same playthrough (Chapter I done, early Chapter II, two collectibles,
 * names shown) as each legacy app version would have saved it. v1 is the real
 * shape of the v1 page; v2 and v3 follow docs/legacy-state.md; v4 is exactly
 * what this app stored before schema 5.
 */

/** The state the v1 page shipped with: Chapter I ticked off. */
export const V1_PAGE_DEFAULT = {
  v: 1,
  ts: 1,
  done: { 'c1-0': 1, 'c1-1': 1, 'c1-2': 1, 'c1-3': 1, 'c1-4': 1, 'c1-6': 1, 'c1-8': 1 },
  names: false,
  n: {},
} as const;

const CH1 = ['c1-0', 'c1-1', 'c1-2', 'c1-3', 'c1-4', 'c1-6', 'c1-8'];
// c2-0 Who Is Not Without Sin, c2-2 Smoking and Other Hobbies,
// c2-3 Polite Society, Valentine, c2-19 Chez Porter (with Javier)
const CH2 = ['c2-0', 'c2-2', 'c2-3', 'c2-19'];

export const SAME_PLAYTHROUGH_NODE_IDS = [
  'c1.outlaws-from-the-west',
  'c1.enter-pursued-by-a-memory',
  'c1.davey-callander',
  'c1.the-aftermath-of-genesis',
  'c1.old-friends',
  'c1.who-the-hell-is-leviticus-cornwall',
  'c1.eastward-bound',
  'c2.who-is-not-without-sin',
  'c2.smoking-and-other-hobbies',
  'c2.polite-society-valentine',
  'c2.chez-porter-with-javier',
].sort();

export const V1_BACKUP = {
  v: 1,
  ts: 1765540800000,
  done: Object.fromEntries([...CH1, ...CH2].map((id) => [id, 1])),
  names: true,
  n: { cards: 12, bones: 3 },
};

export const V2_BACKUP = {
  version: 2,
  savedAt: '2025-12-12T12:00:00.000Z',
  completed: [...CH1, ...CH2],
  settings: { showNames: true },
  collectibles: { cards: 12, bones: 3 },
};

export const V3_BACKUP = {
  version: 3,
  savedAt: 1765540800000,
  progress: Object.fromEntries(SAME_PLAYTHROUGH_NODE_IDS.map((id) => [id, { done: true, at: 1765540000000 }])),
  choices: {},
  settings: { showNames: true },
  collectibles: { cards: 12, bones: 3 },
};

/** What this app saved under schema 4 for the same playthrough, after a v1 import. */
export const V4_BACKUP = {
  schema: 4,
  updatedAt: 1765540800000,
  completed: Object.fromEntries(SAME_PLAYTHROUGH_NODE_IDS.map((id) => [id, 1765540000000])),
  decisions: { 'anthony-foreman': { option: 'spared', at: 1765540900000 } },
  counters: { 'cigarette-cards': 12, 'dinosaur-bones': 3 },
  prefs: { revealMissionNames: true },
  legacy: [
    {
      fromSchema: 1,
      importedAt: 1765540700000,
      sourceSavedAt: 1765540600000,
      raw: { v: 1, ts: 1765540600000, done: { 'c1-0': 1 }, names: true, n: { cards: 12 } },
      unmapped: [],
    },
  ],
};
