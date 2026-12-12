/**
 * Chapter guide: Epilogue, Part 1 (chapter id 'e1').
 *
 * Every string is written for a player who has just reached the step it sits
 * on: what to do, never what happens later. Nothing here may point at the
 * next part of the epilogue (no later camp, mission or character names).
 *
 * Sources (checked December 2026):
 *  https://gamefaqs.gamespot.com/xboxone/200180-red-dead-redemption-2/faqs/76594/epilogue-part-i-pronghorn-ranch
 *  https://reddead.fandom.com/wiki/The_Wheel
 *  https://reddead.fandom.com/wiki/Simple_Pleasures
 *  https://reddead.fandom.com/wiki/Farming,_For_Beginners
 *  https://reddead.fandom.com/wiki/Fatherhood,_For_Beginners
 *  https://reddead.fandom.com/wiki/Old_Habits
 *  https://reddead.fandom.com/wiki/Fatherhood,_For_Idiots
 *  https://reddead.fandom.com/wiki/Jim_Milton_Rides,_Again%3F
 *  https://reddead.fandom.com/wiki/Motherhood
 *  https://reddead.fandom.com/wiki/Gainful_Employment
 *  https://reddead.fandom.com/wiki/The_Landowning_Classes
 *  https://reddead.fandom.com/wiki/Home_of_the_Gentry%3F
 *  https://reddead.fandom.com/wiki/Pronghorn_Ranch
 *  https://reddead.fandom.com/wiki/Big_Valley
 *  https://gamefaqs.gamespot.com/boards/200179-red-dead-redemption-2/77212850 (Pronghorn Ranch lies west of Vetter's Echo, south-west of Hanging Dog Ranch)
 *  https://reddead.fandom.com/wiki/A_Better_World,_A_New_Friend
 *  https://reddead.fandom.com/wiki/Taxidermist_House
 *  https://www.ign.com/wikis/red-dead-redemption-2/Hunting_Requests
 *  https://www.rdr2.org/guides/hunting-request-guide/
 *  https://steamcommunity.com/sharedfiles/filedetails/?id=1943715479
 *  https://www.rdr2.org/guides/epilogue-1-missions-and-gold-medals-guide/
 *  https://www.reddit.com/r/reddeadredemption/comments/zua4v5/can_you_free_roam_in_epilogue_1_is_it_linear_or/
 *  https://www.scribd.com/document/900214441/Red-Dead-Redemption-2-100-Chronological-Order
 *  https://reddead.fandom.com/wiki/Herbalist_Challenges
 *  https://reddead.fandom.com/wiki/Smoking_and_other_Hobbies
 *  https://reddead.fandom.com/wiki/A_Test_of_Faith
 */
import type { ChapterGuide } from './types';
import type { Spot } from '../places';

// medium confidence: Pronghorn Ranch is not in the gazetteer. Fandom places it
// in Big Valley and a forum answer puts it west of Vetter's Echo, which lies
// south of Hanging Dog Ranch, so the pin is an estimate.
const RANCH: Spot = { place: 'hanging-dog-ranch', nudge: [-300, -300] };

const guide: ChapterGuide = {
  chapter: 'e1',
  intro:
    'A fresh start with almost nothing: John has about $10, few belongings and, at first, no guns between missions. Work through the ranch jobs in order and keep side trips short until your weapons are back. New Austin can be reached, but this route saves it for later, so stay in the north for now.',
  order: [
    {
      type: 'step',
      node: 'e1.the-wheel',
      start: { text: 'Starts on its own when this part begins, with you on a loaded wagon heading for Strawberry.', spot: { place: 'strawberry' } },
      tactics: [
        'Drive steadily to the Strawberry general store and talk to the shopkeeper, then take the wagon on to the ranch.',
        'When the wagon is taken at the ranch, jump on the horse right in front of you, overtake the wagon and stop just ahead of it.',
        'Target the driver and choose Threaten: they hand it back without a fight. Drive it back to the ranch.',
        'Gold: lose none of the cargo on the way (stay on the road) and win the wagon back within one minute.',
      ],
      reward: 'A job at Pronghorn Ranch.',
    },
    {
      type: 'interlude',
      id: 'e1-take-stock',
      title: 'Take stock before you roam',
      why: 'This part starts you with about $10, few items and no guns between missions, so long rides into trouble can wait.',
      steps: [
        'Check your satchel and weapon wheel to see what you still carry.',
        'Spend early money on food and horse care, not on gear you cannot use yet.',
        'Strawberry is the nearest town for supplies and the post office.',
      ],
      spot: { place: 'strawberry' },
    },
    {
      type: 'step',
      node: 'e1.simple-pleasures',
      start: { text: 'Mission marker at Pronghorn Ranch, in Big Valley.', spot: RANCH },
      giver: 'Abe',
      tactics: [
        'Nothing to prepare: follow Abe to the cows.',
        'Milking: press the left and right sticks in alternately, in a steady rhythm, until the bucket is full. You fill two.',
        'Mucking out: take the pitchfork, scoop each marked pile into the wheelbarrow, then put the pitchfork back where you found it.',
        'Finish by talking to Abigail.',
      ],
    },
    {
      type: 'step',
      node: 'e1.farming-for-beginners',
      start: { text: 'Talk to Tom Dickens, the foreman, at Pronghorn Ranch.', spot: RANCH },
      giver: 'Tom Dickens',
      tactics: [
        'Fence: drive in the post, then line each rail up before you nail it. Gold wants the first section finished within 1:30.',
        'Bull: lasso it twice when told, keep your distance and step out of its charges, then calm it and lead it into the barn.',
        'Gold also asks you not to get hit by the bull, so give it plenty of room.',
      ],
    },
    {
      type: 'step',
      node: 'e1.fatherhood-for-beginners',
      start: { text: 'Talk to Mr Geddes at Pronghorn Ranch.', spot: RANCH },
      giver: 'Mr Geddes',
      tactics: [
        'Calm the young horse Jeremiah, then ride him in fast circles north of the ranch until his stamina runs out. Gold: within 45 seconds.',
        'Gold also wants Jeremiah fed a treat after the ride, so carry one in your satchel.',
        'When asked to help in the stable, follow the prompts: rotate the stick and press as shown.',
        'Riding with Jack: stay beside him and match his pace. Push him too fast and his horse throws him.',
        'The race home is your call. Gold needs you to win, and you may ride straight for the marker instead of following the trail.',
      ],
    },
    {
      type: 'step',
      node: 'e1.old-habits',
      start: { text: 'Starts on its own at the ranch once the foreman’s and Mr Geddes’s jobs are both done.', spot: RANCH },
      tactics: [
        'It is a fist fight with the ringleader: block his first swing, then hit back in combinations.',
        'Keep punching when he goes down; the fight ends by itself.',
      ],
    },
    {
      type: 'step',
      node: 'e1.fatherhood-for-idiots',
      start: { text: 'Talk to Abigail at Pronghorn Ranch.', spot: RANCH },
      giver: 'Abigail',
      tactics: [
        'Take the wagon with Jack to the Strawberry post office and collect the package.',
        'On the way back, when John tells Jack to hide, follow the prompt: the talk with the three riders always ends in a gunfight.',
        'There is no cover, so open with Dead Eye and take headshots.',
        // medium confidence: shortcut from one walkthrough.
        'Gold: get the wagon home within 1:30 of setting off; cut left across the hairpin bend to save time.',
      ],
    },
    {
      type: 'interlude',
      id: 'e1-weapon-free-errands',
      title: 'Use the free days for weapon-free errands',
      why: 'You have about ten days before the next job, and plenty on the 100% list needs no gun.',
      steps: [
        'Pick herbs for the Herbalist challenge ranks and study animals with binoculars for the Compendium.',
        'Ride to the Van Horn post office and read the fifth wildlife art poster (see the next step).',
        'Collect any cigarette cards and dinosaur bone sites you passed earlier; both collectors still accept them.',
        'Leave New Austin alone for now; the route goes there later.',
      ],
    },
    {
      type: 'step',
      node: 'e1.a-better-world-a-new-friend',
      // medium confidence: sources disagree on exactly when the fifth poster
      // appears (from early in this part, near its end, or later), and on
      // whether guns are free to carry by then.
      start: { text: 'The fifth Wildlife Art Exhibition poster, at the Van Horn Trading Post post office.', spot: { place: 'van-horn' } },
      giver: 'Ms L. Hobbs (by post)',
      tactics: [
        'Request 5 wants perfect carcasses of a cedar waxwing, a bat, a blue jay, a crow and a beaver, all mailed together from any post office.',
        'Finish any of the first four requests (Valentine, Strawberry, Rhodes, Saint Denis posters) that are still open as well.',
        'Use small game arrows or a varmint rifle for the birds and the bat. Hunt the beaver last: it rides on your saddle and can spoil.',
        'Bats roost in the cave behind the Elysian Pool waterfall; beavers live around Owanjila and its dam.',
        'Look for waxwings along the Dakota River north-east of Wallace Station or around Cumberland Falls; crows gather near farms and towns.',
        'No poster yet, or your guns still packed away? Read it when you can and finish the hunt once you can carry guns again.',
      ],
      near: [
        {
          // medium confidence: position taken from a written description.
          text: 'When the invitation arrives, Ms Hobbs waits at the Taxidermist House east of Strawberry with your reward.',
          spot: { place: 'strawberry', nudge: [450, 50] },
        },
      ],
      // medium confidence: the cash amount comes from a single source.
      reward: 'About $150 by post, then an invitation to the Taxidermist House, where you receive the Squirrel Statue. Keep it.',
    },
    {
      type: 'step',
      node: 'e1.jim-milton-rides-again',
      start: { text: 'Talk to Mr Geddes at Pronghorn Ranch.', spot: RANCH },
      giver: 'Mr Geddes',
      tactics: [
        'Pull the two men off Dickens in the opening brawl; your guns come back when the game takes you to your cabin.',
        'At the gate the talk always turns into a shoot-out: Dead Eye the four guards at once, then take cover behind the rock past the gate.',
        'Deal with the riflemen on the tower and on the barn roof before pushing on.',
        'In the barn the leader tackles you: mash the prompt to break free, then win the fist fight.',
        'Gold: 10 kills while dual-wielding sidearms, 15 headshots, and no health items. Equip two sidearms as soon as you have control.',
      ],
      loot: [
        { item: 'Lockbox with about $110', where: 'Upstairs in the house on the east side of Hanging Dog Ranch, once the fighting is over.' },
        { item: 'Jewellery and a coin purse to sell', where: 'In the cabinet beside the stairs on the ground floor of the same house.' },
      ],
      near: [{ text: 'Hanging Dog Ranch is the raid target; search it before you ride back.', spot: { place: 'hanging-dog-ranch' } }],
    },
    {
      type: 'interlude',
      id: 'e1-sell-the-loot',
      title: 'Turn the raid loot into cash',
      why: 'Money is tight in this part, and jewellery only pays once a fence buys it.',
      steps: [
        'Sell the jewellery and valuables from the ranch house at a fence; Emerald Ranch is the nearest.',
        'Sell pelts and carcasses at a butcher before they spoil.',
        'Keep at least $10 in your pocket; you will want it later in this part.',
      ],
      spot: { place: 'emerald-ranch' },
    },
    {
      type: 'step',
      node: 'e1.motherhood',
      start: { text: 'Starts at Pronghorn Ranch once the earlier jobs are done.', spot: RANCH },
      tactics: [
        'Pick any of the three chore markers: milking is the closest. The rest plays out by itself.',
        'Afterwards, talk to Mr Geddes at the new marker to finish.',
      ],
      // medium confidence: guns between missions per one walkthrough; the
      // outfit unlock per one source.
      reward: 'Your guns stay with you between missions from now on. The shirt you receive unlocks the Rancher Outfit.',
    },
    {
      type: 'interlude',
      id: 'e1-rearm-and-restock',
      title: 'Rearm and restock',
      why: 'With your guns back between missions, sort out ammunition and a hunting set-up before the next job.',
      steps: [
        'Visit the Valentine gunsmith, which is on the way to the next job: buy ammunition and clean your weapons.',
        'Buy small game arrows or a varmint rifle if you have neither; the wildlife request needs them.',
        // medium confidence: single source.
        'With no home of your own just now, rent a hotel room to bathe and change outfits.',
      ],
      spot: { place: 'valentine' },
    },
    {
      type: 'interlude',
      id: 'e1-finish-wildlife-request',
      title: 'Finish the fifth wildlife request',
      why: 'If your guns were packed away when you read the Van Horn poster, this is the moment to hunt for it.',
      steps: [
        'Bag the waxwing, blue jay, crow and bat first and the beaver last, so nothing spoils.',
        'Mail all five carcasses together from any post office.',
        'Visit the Taxidermist House east of Strawberry once the invitation comes.',
      ],
      spot: { place: 'elysian-pool' },
    },
    {
      type: 'step',
      node: 'e1.gainful-employment',
      start: { text: 'Meet Sadie in the Valentine saloon.', spot: { place: 'valentine' } },
      giver: 'Sadie Adler',
      tactics: [
        'Ride with Sadie to Strawberry. Your man is in room 3 of the hotel at the west end of the street; gold wants him found within 30 seconds.',
        'Kick the door. When he runs, drop over the balcony rail to your horse rather than taking the stairs.',
        'Chase him through the old logging land, lasso him from close range, hogtie him and put him on Sadie’s horse.',
        'Gold: hogtie him within 1:15 of mounting up. Shooting his horse is quicker but costs honour and can fail the mission.',
      ],
      reward: 'Bounty hunting is back: new posters appear at sheriff’s offices from now on.',
    },
    {
      type: 'step',
      node: 'e1.the-landowning-classes-home-of-the-gentry',
      start: { text: 'Talk to the banker at the Blackwater bank.', spot: { place: 'blackwater' } },
      giver: 'Ansel Atherton',
      tactics: [
        'Have at least $10 on you before you go.',
        'The bank wants squatters off the land first: ride to the marked plot west of Blackwater and deal with the three of them (choice below).',
        'Back at the bank, sign the papers, then follow the marker to the land. Hurting anyone riding with you, their horse or yours fails the mission.',
        // medium confidence: shortcut from one walkthrough.
        'Gold: the ride back is timed. Head straight for the marker over the fence and up the hill instead of following the road.',
      ],
      choices: [
        {
          id: 'e1-squatters',
          prompt: 'How did you deal with the squatters?',
          options: [
            { id: 'paid', label: 'Paid them $10 to leave', effect: 'Costs $10 and gains honour.' },
            { id: 'shot', label: 'Shot them', effect: 'Saves the money but costs honour.' },
          ],
          best: 'paid',
          why: 'Ten dollars buys honour and a clean start; the mission plays out the same either way.',
        },
      ],
    },
  ],
  companions: [],
  campRequests: [],
};

export default guide;
