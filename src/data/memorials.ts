/**
 * Memorial sites: the graves of fallen gang members. Loaded lazily, and only
 * once the epilogue is unlocked: the list itself is a spoiler, so it may name
 * who lies where. It still avoids naming steps from the epilogue's second part.
 *
 * Sources (checked in December 2026; facts only one source supports carry a
 * "medium confidence" comment on the entry):
 *   https://reddead.fandom.com/wiki/Paying_Respects
 *   https://reddead.fandom.com/wiki/100%25_Completion_(RDR2)
 *   https://www.shacknews.com/article/108778/all-grave-locations-in-red-dead-redemption-2
 */
import type { ChecklistSection } from './model';

export const MEMORIAL_SITES: ChecklistSection = {
  id: 'memorial-sites',
  title: 'Memorial sites',
  summary:
    'Nine graves of fallen gang members, spread from the snows above Colter to the Lemoyne bayou. Walk up to each one and use the prompt to pay your respects. Hosea and Lenny lie side by side but count as two graves.',
  for100: 'required',
  for100Note:
    "All nine are part of 100% (and the Paying Respects trophy). The prompt only counts now the story is over, so graves you visited earlier still need a visit.",
  unlock: 'e1',
  // medium confidence: that visits only count after the story ends comes from Fandom alone.
  groups: [
    {
      id: 'ambarino',
      title: 'Ambarino',
      items: [
        {
          id: 'memorial-sites.davey-callander',
          name: 'Davey Callander',
          detail: 'Colter: the graveyard behind the ruined church, a little beyond the other graves.',
          spot: { place: 'colter' },
          unlock: 'e1',
          tips: ['Pair with the next grave, a short ride north up the icy stream.'],
        },
        // medium confidence: the gazetteer's Spider Gorge sits south of Colter, but both sources put the grave north of it, so the spot is nudged from Colter.
        {
          id: 'memorial-sites.jenny-kirk',
          name: 'Jenny Kirk',
          detail: 'Spider Gorge, far north of Colter: beside the path in deep snow where the glacier stream forks.',
          spot: { place: 'colter', nudge: [0, 350] },
          unlock: 'e1',
          tips: ['Ride through Colter and follow the icy stream north; dress warmly.'],
        },
        {
          id: 'memorial-sites.rains-falls-son',
          name: "Rains Fall's son",
          detail: 'Grizzlies East: on a cliff on the west side of Donner Falls, looking out at the waterfall, north of Bacchus Station.',
          spot: { place: 'donner-falls', nudge: [-100, 0] },
          unlock: 'e1',
          tips: ['Approach from the west; the grave faces the falls.'],
        },
        // medium confidence: Fandom and Shacknews describe the area differently (south-east of the Mysterious Hill Home; north-east of Bacchus Station), so the spot is approximate.
        {
          id: 'memorial-sites.arthur-morgan',
          name: 'Arthur Morgan',
          detail: 'Grizzlies East: a hilltop in the northern peaks, north-east of Bacchus Station and south-east of the Mysterious Hill Home.',
          spot: { place: 'bacchus-station', nudge: [300, 350] },
          unlock: 'e1',
          tips: [
            "What you find depends on Arthur's honour at the end: flowers and a clean stone for high honour, a weathered stone for low.",
            'If the prompt is not there yet, carry on with the story for a while and come back.',
          ],
        },
      ],
    },
    {
      id: 'new-hanover',
      title: 'New Hanover',
      items: [
        {
          id: 'memorial-sites.susan-grimshaw',
          name: 'Susan Grimshaw',
          detail: 'Roanoke Ridge: the top of the steep hill south-west of Elysian Pool, overlooking the railway and the valley.',
          spot: { place: 'elysian-pool', nudge: [-300, -250] },
          unlock: 'e1',
          tips: ['Follow the hill’s steep edge up to the top. If the prompt is missing, come back a little later in the story.'],
        },
      ],
    },
    {
      id: 'lemoyne',
      title: 'Lemoyne',
      items: [
        {
          id: 'memorial-sites.sean-macguire',
          name: 'Sean MacGuire',
          detail: 'Flat Iron Lake, north-west of Rhodes: on a small hill under trees above the cliffs, north of Clemens Point, looking over the water.',
          spot: { place: 'clemens-point', nudge: [0, 300] },
          unlock: 'e1',
          tips: ['Follow the track north from Clemens Point, then climb the little hill.'],
        },
        // medium confidence: sources agree on the area but differ on the exact meadow, so the spot is approximate.
        {
          id: 'memorial-sites.kieran-duffy',
          name: 'Kieran Duffy',
          detail: 'Scarlett Meadows: the open meadow east of Braithwaite Manor and the Bolger Glade church ruins, west of Shady Belle.',
          spot: { place: 'braithwaite-manor', nudge: [450, 0] },
          unlock: 'e1',
        },
        {
          id: 'memorial-sites.hosea-matthews',
          name: 'Hosea Matthews',
          detail: 'Just south of Bluewater Marsh: ride north on the main road out of Saint Denis; the grave is under a small group of trees off the road to the west.',
          spot: { place: 'saint-denis', nudge: [-200, 600] },
          unlock: 'e1',
          tips: ['Lenny lies right beside him: pay respects at both graves.'],
        },
        {
          id: 'memorial-sites.lenny-summers',
          name: 'Lenny Summers',
          detail: "Beside Hosea's grave, just west of the main road north out of Saint Denis, before Bluewater Marsh.",
          spot: { place: 'saint-denis', nudge: [-200, 600] },
          unlock: 'e1',
          tips: ['It counts separately from Hosea’s, so use the prompt at each.'],
        },
      ],
    },
  ],
};
