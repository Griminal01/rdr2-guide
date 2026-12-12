/**
 * Chapter guide: c3 (Clemens Point).
 *
 * Written in our own words from these sources (cross-checked; anything only
 * one source supports, or that we inferred, carries a medium-confidence
 * comment on the entry):
 *
 * Story missions and gold medals
 *   https://www.rdr2.org/guides/chapter-3-missions-and-gold-medals-guide/
 *   https://www.rdr2.org/guides/chapter-3-missions-and-gold-medals-guide/2/
 *   https://www.rdr2.org/guides/chapter-3-missions-and-gold-medals-guide/3/
 *   https://www.rdr2.org/guides/chapter-3-missions-and-gold-medals-guide/4/
 *   https://www.gamesradar.com/red-dead-redemption-2-guide-walkthrough/4/
 *   https://reddead.fandom.com/wiki/Missions_in_Redemption_2
 *   https://reddead.fandom.com/wiki/The_Course_of_True_Love_I
 *
 * Strangers, bounty and robberies
 *   https://reddead.fandom.com/wiki/He%27s_British,_of_Course
 *   https://www.vg247.com/red-dead-redemption-2-hes-british-of-course-stranger-mission-guide
 *   https://reddeadredemption2.wiki.fextralife.com/He%27s_British,_of_course
 *   https://reddead.fandom.com/wiki/The_Noblest_of_Men,_and_a_Woman
 *   https://reddead.fandom.com/wiki/Granger%27s_Hoggery
 *   https://screenrant.com/red-dead-redemption-2-gunslinger-locations-guide/
 *   https://reddead.fandom.com/wiki/No_Good_Deed
 *   https://reddead.fandom.com/wiki/A_Fisher_of_Fish
 *   https://reddead.fandom.com/wiki/Gill_Landing
 *   https://reddead.fandom.com/wiki/The_Iniquities_of_History
 *   https://reddead.fandom.com/wiki/American_Dreams
 *   https://www.powerpyx.com/red-dead-redemption-2-serial-killer-mystery-guide/
 *   https://www.rdr2.org/guides/serial-killer-mystery/
 *   https://reddead.fandom.com/wiki/Joshua_Brown
 *   https://www.rdr2.org/guides/story-mode/red-dead-redemption-2-bounty-hunting-missions-guide/
 *   https://reddead.fandom.com/wiki/Robbery
 *   https://reddead.fandom.com/wiki/Rhodes_Gunsmith
 *   https://www.gosunoob.com/red-dead-redemption-2/rhodes-gunsmith-basement-prisoner/
 *   https://gamefaqs.gamespot.com/boards/200231-red-dead-redemption-2/77418627
 *   https://reddead.fandom.com/wiki/Aberdeen_Pig_Farm
 *   https://reddead.fandom.com/wiki/Lonnie%27s_Shack
 *   https://reddead.fandom.com/wiki/Catfish_Jacksons
 *   https://www.gosunoob.com/red-dead-redemption-2/catfish-jacksons-homestead-stash-location/
 *
 * Fishing
 *   https://www.shacknews.com/article/108180/legendary-fish-locations-red-dead-redemption-2
 *   https://gamefaqs.gamespot.com/ps4/200231-red-dead-redemption-2/faqs/76594
 *   https://www.reddit.com/r/reddeadredemption/comments/9rxqlj/
 *
 * Camp: companion activities and item requests
 *   https://reddead.fandom.com/wiki/Coach_Robbery_(Bill_Williamson)
 *   https://reddead.fandom.com/wiki/Coach_Robbery_(Sean_MacGuire)
 *   https://reddead.fandom.com/wiki/Fishing_(Kieran_Duffy)
 *   https://reddead.fandom.com/wiki/Fishing_(Javier_Escuella)
 *   https://www.rdr2.org/guides/item-requests-guide/
 *   https://gamerant.com/red-dead-redemption-2-camp-item-requests-guide/
 *   https://gtaforums.com/topic/922237-camp-companions-request-guide/
 */
import type { ChapterGuide } from './types';

const guide: ChapterGuide = {
  chapter: 'c3',
  intro:
    'Clemens Point sits on the shore of Flat Iron Lake, a short ride from Rhodes, and nearly all of this chapter plays out in Scarlett Meadows. Priorities: the two gunslinger duels (each drops a unique revolver), Sean’s and Javier’s robberies while they are on offer, and the camp work that counts towards trophies: item requests, a companion activity and the tithing box. This camp’s activities and requests end with the chapter, so clear them as you go.',
  order: [
    // --- 1 -------------------------------------------------------------------
    {
      type: 'step',
      node: 'c3.the-new-south',
      start: { text: 'Dutch’s marker at Clemens Point camp, a few days after arriving.', spot: { place: 'clemens-point' } },
      giver: 'Dutch, with Hosea',
      tactics: [
        'In the fist fight, hold block and counter: the gold medal wants the knock-out without taking a hit.',
        'Gold: get the prisoner back to the Rhodes jail within 5:30. Ride straight to the sheriff’s office without detours.',
        'Say yes when Dutch and Hosea suggest fishing, and land a fish from the rowboat for the last gold objective.',
        'Rhodes is in lockdown for now: you cannot draw a gun in town, so do your shooting outside it.',
      ],
      near: [
        {
          text: 'Rhodes has a general store, gunsmith, butcher, post office and saloon: stock up on tonics and ammunition before the chapter gets busy.',
          spot: { place: 'rhodes' },
        },
      ],
      reward: 'Opens the chapter’s first jobs and the fishing activities with Javier and Kieran at camp.',
    },
    {
      type: 'interlude',
      id: 'fund-the-camp',
      title: 'Fund the camp and buy upgrades',
      why: 'Money in the tithing box counts towards the Give to the Poor trophy, and ledger upgrades help all chapter.',
      steps: [
        'Put money in the tithing box whenever you are in camp; the Give to the Poor trophy needs $250 donated in all.',
        'Buy upgrades from the camp ledger beside the tithing box: the medicine, ammunition and food supply upgrades are good first buys.',
        'If you skipped them before, buy the Lodging upgrades in order: the second adds a fast-travel map behind Arthur’s tent.',
        'Drop off hunted carcasses and pelts with Pearson to keep the food stock up.',
      ],
      spot: { place: 'clemens-point' },
    },
    // --- 2 -------------------------------------------------------------------
    {
      type: 'step',
      node: 'c3.further-questions-of-female-suffrage',
      start: { text: 'Marker at camp the next day.', spot: { place: 'clemens-point' } },
      giver: 'Sadie Adler, with Pearson',
      tactics: [
        'Drive the supply wagon to Rhodes, post the letter and load up as directed.',
        'Gold: when trouble comes on the road back, drop the attackers in under a minute, with 5 headshots and 85% accuracy.',
        'Gold also bans health items: top up your cores before you set off.',
        'Sadie asks for a harmonica during this mission; it lives at the hog farm south-east of Flatneck Station.',
      ],
      reward: 'Starts Sadie’s harmonica item request.',
    },
    // --- 3 -------------------------------------------------------------------
    {
      type: 'step',
      node: 'c3.hes-british-of-course',
      // medium confidence: start position from Fextralife and VG247; not checked in game.
      start: {
        text: 'An overturned circus caravan on the western edge of Bluewater Marsh, with Margaret sitting beside it.',
        spot: { place: 'bluewater-marsh', nudge: [-450, 0] },
      },
      giver: 'Margaret',
      tactics: [
        'Talk to Margaret and agree to help: three animals escaped from the show and you will be sent after each in turn.',
        'Carry a lasso and a rifle for the whole strand; some animals need leading home, one needs stopping.',
      ],
      reward: 'Opens the zebra hunt straight away.',
    },
    // --- 4 -------------------------------------------------------------------
    {
      type: 'step',
      node: 'c3.hes-british-of-course-zebra',
      start: { text: 'Search area north-west of the caravan, towards Emerald Ranch.', spot: { place: 'emerald-ranch' } },
      giver: 'Margaret',
      tactics: [
        'Scan the search circle with binoculars: the striped animal stands out against the grass.',
        'Lasso it and lead it back to Margaret on your horse; go slowly so the rope does not snap.',
      ],
      reward: 'Margaret moves on to the next animal later in the chapter.',
    },
    // --- 5 -------------------------------------------------------------------
    {
      type: 'step',
      node: 'c3.the-noblest-of-men-and-a-woman-emmet-granger',
      // medium confidence: nudge from "south-east of Flatneck Station" (rdr2.org, Screenrant); exact spot not checked.
      start: {
        text: 'Granger’s Hoggery, a pig farm south-east of Flatneck Station in the Heartlands.',
        spot: { place: 'flatneck-station', nudge: [300, -150] },
      },
      giver: 'Jimmy Brooks’s list of gunslingers',
      tactics: [
        'Granger will not talk until you have done some farm work: shovel the muck as asked.',
        'In the duel, focus first, then paint your shots on him quickly and fire.',
        'Pick up his revolver from the ground straight after the duel, before you mount up.',
        'Search the farmhouse for the harmonica Sadie asked for.',
      ],
      loot: [
        { item: 'Granger’s Revolver (unique)', where: 'Dropped on the ground after the duel.', missable: true },
        { item: 'Harmonica (Sadie’s item request)', where: 'Inside Granger’s house.' },
      ],
      missables: ['Granger’s Revolver: if you leave without picking it up, it is gone.'],
      reward: 'A unique revolver and progress on the gunslinger strand.',
    },
    // --- 6 -------------------------------------------------------------------
    {
      type: 'step',
      node: 'c3.american-distillation',
      start: { text: 'Dutch’s marker at the sheriff’s office in Rhodes.', spot: { place: 'rhodes' } },
      giver: 'Dutch',
      tactics: [
        'Knock out the guards at the moonshine still quietly; you can send Bill to take one of them.',
        'Plant the dynamite when told, then hold your position against the counter-attack.',
        'Gold: 10 headshots, 70% accuracy and no damage taken. Use cover and Dead Eye in the fight.',
        'Gold: win the race back against Dutch. Keep your horse’s stamina up before the start.',
      ],
      // medium confidence: price from rdr2.org only.
      reward: 'Unlocks the Evans Repeater at the Rhodes gunsmith (about $140) and a new stranger mission.',
    },
    {
      type: 'interlude',
      id: 'rhodes-gunsmith-upgrades',
      title: 'Gear up at the Rhodes gunsmith',
      why: 'The Evans Repeater holds far more rounds than the starting repeaters, which helps every gold-medal shoot-out ahead.',
      steps: [
        'Buy the Evans Repeater now that it is in stock.',
        'Add the upgraded holster, gun belt and bandolier if you have the money: more ammunition carried for good.',
        'Clean your guns with gun oil while you are there; dirty guns lose damage and accuracy.',
      ],
      spot: { place: 'rhodes' },
    },
    // --- 7 -------------------------------------------------------------------
    {
      type: 'step',
      node: 'c3.no-good-deed',
      start: { text: 'Dr Alphonse Renaud sitting outside the woollen mill in Rhodes.', spot: { place: 'rhodes' } },
      giver: 'Dr Alphonse Renaud',
      tactics: [
        'Hear the doctor out, then talk to the bystander nearby: he heard the thieves were heading to Macomb’s End.',
        'About six thugs hold the camp there. Clear them, then find the doctor’s wagon by the dock.',
        'Drive the wagon back to Rhodes. Two riders attack on the way: stop and shoot rather than out-run them.',
      ],
      // medium confidence: inferred from Fandom trivia; reward not confirmed elsewhere.
      reward: 'The doctor’s thanks and a health cure recipe pamphlet.',
    },
    // --- 8 -------------------------------------------------------------------
    {
      type: 'step',
      node: 'c3.money-lending-and-other-sins-iv',
      start: { text: 'Strauss at his table in camp.', spot: { place: 'clemens-point' } },
      giver: 'Leopold Strauss',
      tactics: [
        'Two debts this time: Gwyn Hughes, an apprentice undertaker in Rhodes, and Winton Holmes, a hunter north of Strawberry.',
        'Rhodes: clear the churchyard by threatening the couples and asking the lone woman nicely, then turn visitors away at the gate.',
        'At the gate, talk the woman round and fight the two men. Gwyn pays with a brooch.',
        'North of Strawberry: take a lantern into the cave and keep Dead Eye ready. Watch the minimap for a red dot; something big lives there.',
        'Skin what you kill there and sell the pelt to a butcher, then put the money and the brooch in the camp tithing box.',
        'No gold medal for this one, so take it at your own pace.',
      ],
      near: [
        {
          // medium confidence: rdr2.org and Fandom place the mine north-west of Strawberry.
          text: 'A bounty poster in the Strawberry sheriff’s office is worth taking now. The route lists it later, but taking it now saves a long ride back west.',
          spot: { place: 'strawberry' },
        },
        {
          // medium confidence: cabin position from rdr2.org only.
          text: 'Dutch’s pipe and Lenny’s pocket watch (camp requests) sit on a desk in a cabin north of the “W” of West Elizabeth on the map. A grizzly lives in it: bring a rifle or shotgun.',
        },
      ],
      reward: 'Strauss’s cut goes to the camp funds; the strand continues later.',
    },
    // --- 9 -------------------------------------------------------------------
    {
      type: 'step',
      node: 'c3.the-noblest-of-men-and-a-woman-billy-midnight',
      start: { text: 'Rhodes station: ask the clerk about Billy Midnight.', spot: { place: 'rhodes' } },
      giver: 'Jimmy Brooks’s list of gunslingers',
      tactics: [
        'The clerk points you to a train. Board it and find Billy, who is in no state for company.',
        'Follow him forward along the train and up for the duel; keep close so you do not lose him.',
        'Take his pistol straight after the duel, before the train carries you away from it.',
      ],
      loot: [{ item: 'Midnight’s Pistol (unique)', where: 'Where Billy falls at the end of the duel.', missable: true }],
      missables: ['Midnight’s Pistol: pick it up straight after the duel or lose it.'],
      reward: 'A unique pistol and progress on the gunslinger strand.',
    },
    // --- 10 ------------------------------------------------------------------
    {
      type: 'step',
      node: 'c3.the-course-of-true-love-i-ii',
      start: { text: 'Dutch at camp sends you to look over Caliga Hall; Beau Gray’s marker follows.', spot: { place: 'caliga-hall' } },
      giver: 'Dutch, then Beau Gray',
      tactics: [
        'Part I: Beau gives you a letter and a gift for Penelope Braithwaite. Deliver both to her at Braithwaite Manor.',
        'Part II gold: reach Penelope without being spotted and finish within 3:00.',
        'For the timer, cut across the fields between Caliga Hall and Braithwaite Manor, come in from the north-east and stay mounted.',
        'Skip cutscenes to save time, and take the rowboat from the boathouse when told.',
      ],
      choices: [
        {
          id: 'c3-beau-gift',
          prompt: 'Did you deliver Beau’s gift to Penelope, or sell it?',
          options: [
            { id: 'deliver-it', label: 'Deliver it', effect: 'Penelope gets her present; no honour lost.' },
            { id: 'sell-it', label: 'Sell it at a fence', effect: 'About $20, a small honour loss and different lines from Penelope.' },
          ],
          best: 'deliver-it',
          why: 'Twenty dollars is not worth the honour hit, and delivering it keeps the scene as intended.',
        },
      ],
      near: [
        {
          // medium confidence: building position from rdr2.org only.
          text: 'Pearson’s naval compass (camp request) is on a table in a building on the Flat Iron Lake shore, west of Braithwaite Manor.',
          spot: { place: 'braithwaite-manor', nudge: [-400, 0] },
        },
      ],
      reward: 'Opens the next part of Beau’s story.',
    },
    // --- 11 ------------------------------------------------------------------
    {
      type: 'step',
      node: 'c3.rhodes-gunsmith',
      start: {
        text: 'A basement window on the right-hand side of the Rhodes gunsmith. Go during opening hours and talk to the young man behind it.',
        spot: { place: 'rhodes' },
      },
      giver: 'The captive in the gunsmith’s basement',
      tactics: [
        'Talk to him through the window, then go inside and down to the basement.',
        'You can draw a weapon inside this shop even while the rest of Rhodes is in lockdown.',
        'Shoot the chain to free him and let him go.',
        'Take the Lancaster Repeater from the case: it costs no honour. Taking the other basement items does.',
        'Leave the till alone: robbing it can turn the owner hostile.',
      ],
      choices: [
        {
          id: 'c3-gunsmith-captive',
          prompt: 'Did you free the man in the gunsmith’s basement?',
          options: [
            { id: 'free-him', label: 'Free him', effect: 'He escapes and the basement is yours to search.' },
            { id: 'leave-him', label: 'Leave him', effect: 'He does not last: he can be found dead a couple of days later.' },
          ],
          best: 'free-him',
          why: 'Freeing him is the whole point of the job and you keep the Lancaster Repeater either way.',
        },
      ],
      loot: [{ item: 'Lancaster Repeater', where: 'In the gun case in the basement.' }],
      missables: ['Free him on the same visit you first talk to him: he can be found dead a couple of days later.'],
      reward: 'A free Lancaster Repeater and whatever else you choose to take.',
    },
    // --- 12 ------------------------------------------------------------------
    {
      type: 'step',
      node: 'c3.the-course-of-true-love-iii',
      start: { text: 'Beau’s marker near Caliga Hall.', spot: { place: 'caliga-hall' } },
      giver: 'Beau Gray',
      tactics: [
        'Drive the suffragette wagon to the rally at the Rhodes bank and look after the speakers.',
        'Gold: finish within 4:15. Stay on the road and skip cutscenes.',
      ],
      reward: 'Beau pays you at the end.',
    },
    // --- 13 ------------------------------------------------------------------
    {
      type: 'step',
      node: 'c3.a-fisher-of-fish',
      // medium confidence: Gill Landing per Fandom; no gazetteer entry, pinned to the lake.
      start: { text: 'Jeremy Gill at Gill Landing, his jetty and fishing shack on Flat Iron Lake.', spot: { place: 'flat-iron-lake' } },
      giver: 'Jeremy Gill',
      tactics: [
        // medium confidence: posting and reward details from Fandom only.
        'Gill hands you a map of the legendary fish. Each one you catch can be posted to him from a post office.',
        'Once you have met him, buy the Special Lake, River and Swamp Lures at the Lagras bait shop (about $20 each).',
        'He sends rewards by post: a lure after the first fish, then $45 and fish meat at ten.',
        'All thirteen are needed to finish the strand and three cannot be caught yet, so it stays open for a long time.',
      ],
      near: [
        {
          // medium confidence: Fandom only.
          text: 'Gill’s shack has a cigarette card under the sofa and another on the bedroom nightstand.',
          spot: { place: 'flat-iron-lake' },
        },
      ],
      reward: 'The legendary fish map and access to the special lures.',
    },
    {
      type: 'interlude',
      id: 'legendary-bluegill',
      title: 'Catch the Legendary Bluegill',
      why: 'It swims right below camp, so it is the easiest legendary fish in the game to tick off.',
      steps: [
        'Buy a Special Lake Lure at the Lagras bait shop.',
        'Fish the east side of Flat Iron Lake south of camp, between the shore and the barrier islands west of Rhodes.',
        'Rain helps. If it will not show, do Kieran’s fishing trip at camp first: it seems to appear only after that.',
        'While you have the river lure: the Legendary Chain Pickerel is at the bend of the Dakota River north-west of Flatneck Station.',
      ],
      // medium confidence: location from GameFAQs and Shacknews; the Kieran trigger is reported, not certain.
      spot: { place: 'clemens-point', nudge: [-150, -400] },
    },
    // --- 14 ------------------------------------------------------------------
    {
      type: 'step',
      node: 'c3.american-dreams-braithwaite',
      // medium confidence: nudge from "east of Braithwaite Manor, by the S of Meadows on the map".
      start: {
        text: 'Under a large tree east of Braithwaite Manor, near the “S” of “Meadows” on the map.',
        spot: { place: 'braithwaite-manor', nudge: [400, 100] },
      },
      tactics: [
        'Examine the grisly scene under the tree and take the clue left there, a piece of a map.',
        'Nothing else to do here once you have the clue.',
      ],
      reward: 'Another clue towards finding the killer.',
    },
    // --- 15 ------------------------------------------------------------------
    {
      type: 'step',
      node: 'c3.advertising-the-new-american-art-i-ii',
      start: { text: 'Abigail at camp sends you to Hosea and John at the moonshine wagon.', spot: { place: 'clemens-point' } },
      giver: 'Abigail, then Hosea',
      tactics: [
        'Sell the moonshine back to Catherine Braithwaite, then give samples away in the Rhodes saloon.',
        'Follow the bartending prompts as they come up.',
        'Gold: 5 headshots inside the saloon, 90% accuracy and no health items.',
        'Keep an eye on Hosea upstairs, then get out on the wagon.',
      ],
      reward: 'Pays the camp and moves the story on in Rhodes.',
    },
    {
      type: 'interlude',
      id: 'collect-request-items',
      title: 'Collect camp request items on your rides',
      why: 'Five handed-in requests earn the Errand Boy trophy, and several requests can stop being offered if left too long.',
      steps: [
        'Loot every body and camp for a necklace (Tilly) and keep hair pomade (Bill) from a general store in your satchel.',
        'Pick oregano or wild mint for Susan and American ginseng for Hosea whenever you see it.',
        'Collect Pearson’s naval compass west of Braithwaite Manor and Sadie’s harmonica at Granger’s farm.',
        'Talk to everyone in camp between noon and evening: requests trigger in conversation, and you can only hand items over once asked.',
      ],
      spot: { place: 'clemens-point' },
    },
    // --- 16 ------------------------------------------------------------------
    {
      type: 'step',
      node: 'c3.hes-british-of-course-tiger',
      // medium confidence: Fandom places Sally north-east of Rhodes; one other source disagrees.
      start: { text: 'Margaret’s assistant Sally Nash waits at the next marker, north-east of Rhodes.' },
      giver: 'Sally Nash',
      tactics: [
        'Treat the “tiger” like a cougar: it is fast and hits hard. Keep your horse back.',
        'Use the bait as Sally directs and steer the cat into the cage.',
      ],
      reward: 'One animal left after this.',
    },
    // --- 17 ------------------------------------------------------------------
    {
      type: 'step',
      node: 'c3.aberdeen-pig-farm',
      // medium confidence: nudge from "north of Pleasance, north-east of Lonnie’s Shack" (Fandom).
      start: {
        text: 'The Aberdeen farmhouse north of Pleasance, north-east of Lonnie’s Shack, near the Roanoke Ridge border.',
        spot: { place: 'lonnies-shack', nudge: [350, 300] },
      },
      giver: 'Bray and Tammy Aberdeen',
      tactics: [
        'Accept the Aberdeens’ invitation to eat.',
        'Come back to the house afterwards: what you are owed is behind a portrait, and there is a lockbox in the south room.',
        'The house stays empty afterwards, so you can search it at leisure.',
      ],
      loot: [
        { item: 'Your money', where: 'Behind a portrait in the farmhouse.' },
        { item: 'Lockbox', where: 'In the south room of the farmhouse.' },
        { item: 'Dreamcatcher', where: 'In a tree across the road, north-west of the house.' },
      ],
      reward: 'Cash and valuables for the fence.',
    },
    // --- 18 ------------------------------------------------------------------
    {
      type: 'step',
      node: 'c3.magicians-for-sport',
      start: { text: 'Dutch at camp.', spot: { place: 'clemens-point' } },
      giver: 'Dutch',
      tactics: [
        'Ride with Charles to Trelawny’s caravan outside Rhodes and use Eagle Eye on every clue: the sandwich, the bed and the rag in the washtub.',
        'Gold: stay within 30 ft of the trail while tracking. Keep Eagle Eye on and ride at a trot.',
        'Gold: drop the 2 bounty hunters in the cornfield within a minute. Snipe from the hill and watch for birds taking off.',
        'Gold also bans health items.',
      ],
      reward: 'Ends near Rhodes, handy for the next jobs.',
    },
    // --- 19 ------------------------------------------------------------------
    {
      type: 'step',
      node: 'c3.the-fine-joys-of-tobacco',
      start: { text: 'Hosea’s marker at Braithwaite Manor.', spot: { place: 'braithwaite-manor' } },
      giver: 'Hosea, for Catherine Braithwaite',
      tactics: [
        'Hide in the wagon with Sean. When Sean draws a guard’s attention, choke the other from behind: a silent kill is a gold objective.',
        'Gold: douse all seven field areas within 2:20. The timer starts after the first guard goes down, so move at a sprint.',
        'Gold: kill 5 Grays during the escape, without health items.',
      ],
      reward: 'Moves the Braithwaite job on.',
    },
    {
      type: 'interlude',
      id: 'emerald-ranch-fence',
      title: 'Sell your valuables at the Emerald Ranch fence',
      why: 'Robbery loot is only worth money once fenced, and the fence sells moonshine for Charles’s request.',
      steps: [
        'Sell jewellery, watches and other valuables from the farmhouses you have robbed.',
        'Buy a jar of moonshine for Charles if he has asked for one.',
        'Check the fence’s crafting list for talismans and trinkets once you have the parts.',
      ],
      spot: { place: 'emerald-ranch' },
    },
    // --- 20 ------------------------------------------------------------------
    {
      type: 'step',
      node: 'c3.friends-in-very-low-places',
      start: { text: 'Trelawny at camp.', spot: { place: 'clemens-point' } },
      giver: 'Josiah Trelawny',
      tactics: [
        'Meet Alden at Rhodes station and pay him for his information.',
        'At the coach, slip round to the lockbox while Trelawny distracts the driver.',
        'Gold: never be spotted and finish within 8:10. Crouch and move between the coach’s blind spots.',
      ],
      reward: 'Opens coach robberies: tips for six unique coaches and coach jobs with Bill and Sean at camp.',
    },
    {
      type: 'interlude',
      id: 'coach-robberies',
      title: 'Ride out on Bill’s and Sean’s coach robberies',
      why: 'Both count as camp companion activities and pay well, but they are only offered for part of this chapter.',
      steps: [
        'Bill: a banking coach west of Dewberry Creek, with Tilly as the distraction. Bring regular dynamite for the strongbox.',
        'Sean: a coach with Mary-Beth as the distraction; it triggers after noon.',
        'Mask up before the hold-up to keep your bounty down.',
      ],
      spot: { place: 'dewberry-creek', nudge: [-300, 0] },
    },
    // --- 21 ------------------------------------------------------------------
    {
      type: 'step',
      node: 'c3.horse-flesh-for-dinner',
      start: { text: 'Caliga Hall: meet John and Javier, with Tavish Gray at the southern stables.', spot: { place: 'caliga-hall' } },
      giver: 'Tavish Gray, with John and Javier',
      tactics: [
        'Gold: kill the stable hand quietly while he is showing you the horses.',
        'Gold: lasso the stallion within 10 seconds of it bolting. Have the lasso selected beforehand.',
        'Gold: 5 headshots in the fighting that follows.',
        'Sell the horses to the dealers as directed; the money is poor, which is normal.',
      ],
      reward: 'A small cut of the horse money.',
    },
    // --- 22 ------------------------------------------------------------------
    {
      type: 'step',
      node: 'c3.the-iniquities-of-history',
      start: { text: 'Jeremiah Compson on a bench outside Rhodes station.', spot: { place: 'rhodes' } },
      giver: 'Jeremiah Compson',
      tactics: [
        'Fetch his revolver, ledger and pocket watch from Compson’s Stead. The side door is unlocked.',
        'Squatters live there: expect a knife fight. The watch is on the mantel; the ledger is down a trapdoor.',
        'Afterwards he has moved on: find him camping in the field to the south-east and hand the items over.',
      ],
      choices: [
        {
          id: 'c3-compson',
          prompt: 'Did you leave Compson alive?',
          options: [
            { id: 'leave-him', label: 'Hand over his things and leave', effect: 'Honour gain and the mission ends cleanly.' },
            { id: 'kill-him', label: 'Kill him', effect: 'The mission still ends, but it is a needless honour risk.' },
          ],
          best: 'leave-him',
          // medium confidence: honour effect of killing him not confirmed by a second source.
          why: 'Leaving him is the safe honour choice and nothing is gained by killing him.',
        },
      ],
      reward: 'Honour.',
    },
    // --- 23 ------------------------------------------------------------------
    {
      type: 'step',
      node: 'c3.an-honest-mistake',
      start: { text: 'Uncle at camp, after Molly has a word.', spot: { place: 'clemens-point' } },
      giver: 'Uncle',
      tactics: [
        'Ride out with Charles, Bill and Uncle for the payroll wagon and expect heavy resistance.',
        'Gold: help Uncle quickly whenever he is in trouble.',
        'Gold: 20 headshots, 80% accuracy and no health items. Fight from cover and use Dead Eye on groups.',
        'Hole up in the barn when told, then fight your way into the woods.',
      ],
      reward: 'Moves the story on; little money.',
    },
    // --- 24 ------------------------------------------------------------------
    {
      type: 'step',
      node: 'c3.lonnies-shack-with-sean',
      start: { text: 'Sean’s home-robbery offer at camp; the shack is in northern Scarlett Meadows, just north of Pleasance.', spot: { place: 'lonnies-shack' } },
      giver: 'Sean',
      tactics: [
        'Sean walks in as a distraction. Take down everyone inside except one man.',
        'The survivor gives up the stash hidden behind a wall.',
        'Search the bunks and the bedroom before you leave.',
      ],
      choices: [
        {
          id: 'c3-lonnie-survivor',
          prompt: 'Did you spare the last man at Lonnie’s Shack?',
          options: [
            { id: 'spare-him', label: 'Spare him', effect: 'No honour lost; he leaves once he has talked.' },
            { id: 'kill-him', label: 'Kill him', effect: 'Costs honour.' },
          ],
          best: 'spare-him',
          why: 'He has already given you the stash, so killing him only costs honour.',
        },
      ],
      loot: [
        { item: 'Double-Action Revolver', where: 'In a gun case under a bunk bed.' },
        { item: 'Cigarette card', where: 'In the bedroom.' },
        { item: 'Hidden stash', where: 'Behind the wall the survivor points out.' },
      ],
      missables: ['Sean only offers this robbery for a short while. The shack can be robbed alone later, but not with him.'],
      reward: 'Cash, a free Double-Action Revolver and a camp companion activity.',
    },
    // --- 25 ------------------------------------------------------------------
    {
      type: 'step',
      node: 'c3.preaching-forgiveness-as-he-went',
      start: { text: 'Lenny at camp.', spot: { place: 'clemens-point' } },
      giver: 'Lenny',
      tactics: [
        'Follow the explosives wagon at a distance until it reaches the raiders’ ruined plantation hideout.',
        'Scout with your rifle, then choose to open fire or let Lenny cause a distraction near the explosives: both work.',
        'Gold: 10 kills with a long scoped rifle, 70% accuracy, within 11:30 and no health items.',
        'Steal the rifle wagon and be ready for a patrol on the way back.',
      ],
      // medium confidence: price from rdr2.org only.
      reward: 'Unlocks the Bolt-Action Rifle at the Rhodes gunsmith (about $180).',
    },
    {
      type: 'interlude',
      id: 'bolt-action-rifle',
      title: 'Buy the Bolt-Action Rifle',
      why: 'It hits much harder than the Springfield and makes long-range gold objectives easier from here on.',
      steps: [
        'Buy it at the Rhodes gunsmith.',
        'Add a scope and keep a stack of rifle ammunition.',
      ],
      spot: { place: 'rhodes' },
    },
    // --- 26 ------------------------------------------------------------------
    {
      type: 'step',
      node: 'c3.catfish-jacksons',
      // medium confidence: Fandom and gosunoob put it south of Braithwaite Manor on the riverbank; the gazetteer pin elsewhere looks wrong.
      start: {
        text: 'Catfish Jackson’s, a riverside homestead south of Braithwaite Manor on the Lannahechee River.',
        spot: { place: 'braithwaite-manor', nudge: [150, -350] },
      },
      tactics: [
        'Hogtie Algie: punch him with the lasso equipped, then tie him. Do not knock him out or kill him.',
        'Threaten his son Nate until he gives up the money hidden in the chimney.',
        'Take the shotgun from above the fireplace, then reach into the chimney for the money when prompted.',
        'Check the crawlspace chest on the north-west side for rum, chewing tobacco and cash; it refills over time.',
      ],
      choices: [
        {
          id: 'c3-catfish-algie',
          prompt: 'How did you deal with Algie and Nate?',
          options: [
            { id: 'hogtie', label: 'Hogtie and threaten', effect: 'Money taken, nobody harmed.' },
            { id: 'knock-out', label: 'Knock one out', effect: 'Money taken, but a later paid visit to this house is lost.' },
            { id: 'kill', label: 'Kill one of them', effect: 'Honour loss and a later paid visit to this house is lost.' },
          ],
          best: 'hogtie',
          // medium confidence: the later visit is reported on Fandom only.
          why: 'Hurting either of them closes off a later job here, so tie Algie up and talk to Nate.',
        },
      ],
      loot: [
        { item: '$50', where: 'Hidden in the chimney.' },
        { item: 'Double-Barrelled Shotgun', where: 'Above the fireplace.' },
        { item: 'Letter to Nate from his mother', where: 'Inside the house.', missable: true },
        { item: 'Crawlspace chest', where: 'Under the house, north-west side.' },
      ],
      missables: ['Knocking out or killing Algie or Nate loses a later paid visit to this house.'],
      reward: 'About $50 and a free shotgun.',
    },
    // --- 27 ------------------------------------------------------------------
    {
      type: 'step',
      node: 'c3.joshua-brown',
      // medium confidence: nudge from "abandoned mine north-west of Strawberry" (rdr2.org, Fandom).
      start: {
        text: 'Wanted poster in the Strawberry sheriff’s office; he hides at an abandoned mine north-west of town.',
        spot: { place: 'strawberry', nudge: [-450, 350] },
      },
      giver: 'Sheriff Farley of Strawberry',
      tactics: [
        'Look around the campfire at the mine; he will show himself and challenge you to a duel.',
        'He must come back alive, whatever the poster says. In the duel, shoot his hand, arm or leg once, or use Dead Eye and aim manually.',
        'Hogtie him and carry him back to the Strawberry sheriff.',
      ],
      reward: '$40.',
    },
    // --- 28 ------------------------------------------------------------------
    {
      type: 'step',
      node: 'c3.sodom-back-to-gomorrah',
      start: { text: 'Bill and Karen at camp.', spot: { place: 'clemens-point' } },
      giver: 'Bill and Karen',
      tactics: [
        'Karen’s choice of distraction at the bank is only flavour: pick either.',
        'Crack the safes by turning the stick slowly until it vibrates, then switch direction. Gold wants every safe looted.',
        'Gold: headshot 5 mounted lawmen during the escape before the first railway track.',
        'Gold: reach the Downes ranch within 1:55 once told, with 70% accuracy and no health items.',
      ],
      near: [
        {
          // medium confidence: Fandom, PowerPyx and rdr2.org place Lucky’s Cabin south-west of Valentine.
          text: 'Lucky’s Cabin, the end of the killer’s trail, is south-west of Valentine.',
          spot: { place: 'valentine', nudge: [-300, -250] },
        },
      ],
      reward: 'Money for the camp and for Strauss.',
    },
    {
      type: 'interlude',
      id: 'clear-the-camp-list',
      title: 'Clear the Clemens Point to-do list',
      why: 'Several camp offers do not last the chapter, and the camp trophies need work at every camp.',
      steps: [
        'Do at least one companion activity here (Friends With Benefits): dominoes with Tilly, knife game with Micah or fishing.',
        'Finish Sean’s Lonnie’s Shack robbery and both coach robberies if you have not.',
        'Do Javier’s Chez Porter robbery if it is still on your list: it carries a barn stash you cannot get alone.',
        'Hand in every item request you have been asked for and top up the tithing box.',
      ],
      spot: { place: 'clemens-point' },
    },
    // --- 29 ------------------------------------------------------------------
    {
      type: 'step',
      node: 'c3.hes-british-of-course-lion',
      start: { text: 'A barn in the search area around Emerald Ranch.', spot: { place: 'emerald-ranch' } },
      giver: 'Margaret',
      tactics: [
        'This one is a real lion. Have a rifle or shotgun ready before you open the barn.',
        'Use Dead Eye on the charge and shoot until it stays down.',
        'Take the paw from the body before you leave.',
      ],
      loot: [{ item: 'Lion’s Paw', where: 'From the lion’s carcass.', missable: true }],
      missables: ['The Lion’s Paw only comes from this lion: take it now.'],
      reward: 'Margaret is ready to settle up.',
    },
    // --- 30 ------------------------------------------------------------------
    {
      type: 'step',
      node: 'c3.american-dreams-finish',
      start: { text: 'The hatch at Lucky’s Cabin, south-west of Valentine.', spot: { place: 'valentine', nudge: [-300, -250] } },
      tactics: [
        'Go down the hatch with full cores; things go wrong quickly below.',
        'Follow the button prompts to break free, then subdue the man rather than killing him.',
        'Hogtie him and carry him to the Valentine sheriff’s office.',
        'At the office, be ready to act fast to protect the sheriff.',
      ],
      choices: [
        {
          id: 'c3-save-the-sheriff',
          prompt: 'Did you save the Valentine sheriff?',
          options: [
            { id: 'shoot', label: 'Shoot to save him', effect: 'The sheriff lives: honour and a cash reward.' },
            { id: 'hold-fire', label: 'Hold fire', effect: 'No reward.' },
          ],
          best: 'shoot',
          why: 'Acting quickly is the only way to get the honour and the reward.',
        },
      ],
      reward: 'Honour and cash if the sheriff survives.',
    },
    // --- 31 ------------------------------------------------------------------
    {
      type: 'step',
      node: 'c3.hes-british-of-course-finish',
      start: { text: 'Return to Margaret at her marker.' },
      giver: 'Margaret',
      tactics: ['Talk to Margaret to close the strand and take your payment.'],
      near: [{ text: 'Sell the emerald to a fence when you need the money; Emerald Ranch has one.', spot: { place: 'emerald-ranch' } }],
      // medium confidence: value from VG247 only.
      reward: 'A large emerald, worth about $250.',
    },
    // --- 32 ------------------------------------------------------------------
    {
      type: 'step',
      node: 'c3.blessed-are-the-peacemakers',
      start: { text: 'Dutch’s marker at camp.', spot: { place: 'clemens-point' } },
      // medium confidence: sources differ on whether Dutch or Micah gives it.
      giver: 'Dutch, with Micah',
      tactics: [
        'Ride out with Dutch and Micah and take up position where you are told.',
        'Gold needs speed in a timed sequence later on (under a minute), and quiet, careful play after that.',
        'Clear the Clemens Point to-do list first (see the detour above).',
      ],
      missables: [
        'Do Bill’s and Sean’s coach robberies before starting: they are not offered afterwards.',
        'To be safe, finish Sean’s Lonnie’s Shack robbery before starting too.',
      ],
      reward: 'Moves the story on.',
    },
    // --- 33 ------------------------------------------------------------------
    {
      type: 'step',
      node: 'c3.a-short-walk-in-a-pretty-town',
      // medium confidence: giver and start not confirmed by a second source.
      start: { text: 'The gang’s marker in Rhodes.', spot: { place: 'rhodes' } },
      giver: 'Bill',
      tactics: [
        'Gold: use sidearms only for the whole mission. Carry your best revolver or pistol.',
        'Gold: 20 headshots, within 4:30 and no health items.',
        'Gold: take down three enemies in a single Dead Eye while helping Bill.',
      ],
      reward: 'Moves the story on.',
    },
    // --- 34 ------------------------------------------------------------------
    {
      type: 'step',
      node: 'c3.blood-feuds-ancient-and-modern',
      start: { text: 'Dutch at camp; the whole gang rides to Braithwaite Manor.', spot: { place: 'clemens-point' } },
      giver: 'Dutch',
      tactics: [
        'Before starting: hand in item requests, finish camp activities and Javier’s Chez Porter robbery.',
        'Stay with the gang and push from cover to cover; expect heavy fire from the house and grounds.',
        'Gold: headshot both Braithwaite sons when they appear.',
        'Gold: 20 headshots, 85% accuracy and no health items.',
      ],
      missables: [
        'Javier’s Chez Porter robbery, with its barn stash, is only offered until this mission. The house can still be robbed alone later.',
        'Clemens Point camp activities and item requests end with the chapter.',
      ],
      reward: 'Ends the chapter.',
    },
  ],
  companions: [
    {
      id: 'tilly-dominoes',
      companion: 'Tilly',
      title: 'Dominoes',
      when: 'Through the chapter, when she is at the camp table.',
      how: 'Sit down with her when the prompt appears. Playing can also trigger her necklace request.',
      reward: 'Counts as a camp companion activity (Friends With Benefits).',
      spot: { place: 'clemens-point' },
      missable: 'Ends with the chapter.',
    },
    {
      id: 'micah-five-finger-fillet',
      companion: 'Micah',
      title: 'Five Finger Fillet',
      when: 'Through the chapter, at camp.',
      how: 'Join him at his table and follow the button prompts as the pace rises.',
      reward: 'Counts as a camp companion activity.',
      spot: { place: 'clemens-point' },
      missable: 'Ends with the chapter.',
    },
    {
      id: 'javier-fishing',
      companion: 'Javier',
      title: 'Fishing at Ringneck Creek',
      when: 'Partway through the chapter, once he offers it at camp.',
      how: 'Accept his invitation at camp and fish for smallmouth bass; crickets work well as bait.',
      reward: 'Counts as a camp companion activity, plus the fish.',
      missable: 'Ends with the chapter.',
    },
    {
      id: 'kieran-fishing',
      companion: 'Kieran',
      title: 'Fishing on Flat Iron Lake',
      when: 'Partway through the chapter, once he offers it at camp.',
      how: 'Accept his invitation and fish the lake shore with him. On the trip you hear about a legendary bluegill in the lake.',
      // medium confidence: the bluegill link is reported by GameFAQs and Shacknews, not confirmed in game.
      reward: 'Counts as a camp companion activity and seems to open the Legendary Bluegill.',
      missable: 'Ends with the chapter.',
    },
    {
      id: 'sean-lonnies-shack',
      companion: 'Sean',
      title: 'Home robbery at Lonnie’s Shack',
      when: 'Once he offers it at camp.',
      how: 'See the Lonnie’s Shack (with Sean) step.',
      reward: 'Cash, the shack’s stash and a Double-Action Revolver.',
      spot: { place: 'lonnies-shack' },
      missable: 'Only offered for a short while; the shack can be robbed alone later.',
    },
    {
      id: 'bill-coach-robbery',
      companion: 'Bill',
      title: 'Coach robbery near Dewberry Creek',
      when: 'Mid-chapter, once he offers it at camp.',
      how: 'Ride out with Bill to a banking coach west of Dewberry Creek while Tilly plays the distraction. Bring regular dynamite: it is what opens the strongbox.',
      // medium confidence: payout and dynamite detail from Fandom only.
      reward: 'About $82 for Arthur.',
      spot: { place: 'dewberry-creek', nudge: [-300, 0] },
      missable: 'Offered for only part of the chapter: do it as soon as it appears.',
    },
    {
      id: 'sean-coach-robbery',
      companion: 'Sean',
      title: 'Coach robbery with Mary-Beth',
      when: 'Mid-chapter, once Sean offers it at camp; he asks after noon.',
      how: 'Ride out with Sean while Mary-Beth stops the coach, then take the strongbox.',
      // medium confidence: payout from Fandom only.
      reward: 'About $55 for Arthur.',
      missable: 'Offered for only part of the chapter: do it as soon as it appears.',
    },
    {
      id: 'javier-chez-porter',
      companion: 'Javier',
      title: 'Home robbery at Chez Porter',
      when: 'Offered since the last chapter.',
      how: 'Accept it from Javier at camp. With him along you can open the barn stash as well as the house.',
      reward: 'Cash, valuables and the barn stash.',
      missable: 'Only offered until the chapter’s last story missions. The house can be robbed alone later, without the barn stash.',
    },
  ],
  campRequests: [
    {
      id: 'sadie-harmonica',
      who: 'Sadie',
      request: 'A harmonica',
      how: 'She asks during a story mission with her this chapter. It is inside Emmet Granger’s house at the hog farm south-east of Flatneck Station.',
      reward: 'Gun oil and a little honour.',
      missable: 'Ends with the chapter.',
    },
    {
      id: 'tilly-necklace',
      who: 'Tilly',
      request: 'A necklace',
      how: 'Triggered while playing dominoes with her. Necklaces are common loot on bodies and in camps.',
      reward: 'Health cure medicine and a little honour.',
      missable: 'Ends with the chapter.',
    },
    {
      id: 'hosea-ginseng',
      who: 'Hosea',
      request: 'Two American ginseng',
      // medium confidence: where it grows from rdr2.org only.
      how: 'He asks while grinding medicine at the camp table. Look in forested parts of New Hanover.',
      reward: 'A potent health cure and a little honour.',
      missable: 'Ends with the chapter.',
    },
    {
      id: 'molly-mirror',
      who: 'Molly',
      request: 'A pocket mirror',
      // medium confidence: cabin position from rdr2.org only.
      how: 'She finds you in camp to ask. One is in a drawer by the bed in a cabin north of the “V” of New Hanover on the map, near a trapper’s camp.',
      reward: 'A cigar and a little honour.',
      missable: 'Ends with the chapter.',
    },
    {
      id: 'kieran-burdock',
      who: 'Kieran',
      request: 'Two burdock roots',
      // medium confidence: plant area from rdr2.org; trigger time from Fandom.
      how: 'He asks while grooming the horses, between noon and 6 pm. Burdock grows by riverbanks and rocks on the western Great Plains.',
      reward: 'Horse medicine and a little honour.',
      missable: 'Ends with the chapter.',
    },
    {
      id: 'bill-pomade',
      who: 'Bill',
      request: 'Hair pomade',
      how: 'If he has not asked yet, he calls out as you pass. Buy pomade at most general stores or loot it from bodies.',
      reward: 'Repeater ammunition and a little honour.',
      missable: 'Can stop being offered if left too long.',
    },
    {
      id: 'charles-moonshine',
      who: 'Charles',
      request: 'Moonshine',
      how: 'Buy a jar at any fence or take one from an enemy camp.',
      reward: 'Fire arrows and a little honour.',
      missable: 'Can stop being offered if left too long.',
    },
    {
      id: 'charles-oleander',
      who: 'Charles',
      request: 'Oleander sage',
      how: 'Asked after the moonshine. It grows mostly in the swamps around Saint Denis.',
      reward: 'Poison arrows and a little honour.',
      missable: 'Can stop being offered if left too long.',
    },
    {
      id: 'dutch-pipe',
      who: 'Dutch',
      request: 'His pipe',
      // medium confidence: cabin position from rdr2.org only.
      how: 'Talk to him at his tent. The pipe is on a desk in a cabin north of the “W” of West Elizabeth on the map, guarded by a grizzly.',
      reward: 'A unique pair of spurs and a little honour.',
      missable: 'Can stop being offered if left too long.',
    },
    {
      id: 'lenny-watch',
      who: 'Lenny',
      request: 'A pocket watch',
      // medium confidence: trigger hours from Fandom; cabin from rdr2.org.
      how: 'He asks between 8 pm and 3 am. One sits on the desk in the same grizzly cabin as Dutch’s pipe.',
      reward: 'Dynamite and a little honour.',
      missable: 'Can stop being offered if left too long.',
    },
    {
      id: 'hosea-book',
      who: 'Hosea',
      request: 'A copy of The Case of the Shrew in the Fog',
      how: 'Read the book in Hosea’s tent to trigger it. A copy is in a cabin near Saint Denis, below the “O” of Bayou on the map.',
      reward: 'Predator bait and a little honour.',
      missable: 'Can stop being offered if left too long.',
    },
    {
      id: 'susan-herbs',
      who: 'Susan',
      request: 'Two seasoning herbs',
      how: 'Bring two oregano (wild mint or creeping thyme may also do). They grow almost everywhere.',
      reward: 'A potent miracle tonic and a little honour.',
      missable: 'Can stop being offered if left too long.',
    },
    {
      id: 'pearson-compass',
      who: 'Pearson',
      request: 'A naval compass',
      // medium confidence: building position from rdr2.org only.
      how: 'He asks during a game of poker in camp. It lies on a table in a building on the Flat Iron Lake shore, west of Braithwaite Manor.',
      reward: 'A bottle of rum and a little honour.',
      missable: 'Can stop being offered if left too long.',
    },
    {
      id: 'sean-bourbon',
      who: 'Sean',
      request: 'Kentucky bourbon',
      // medium confidence: rdr2.org lists it; the chapter it is offered in is not confirmed.
      how: 'If he asks, buy a bottle at any general store.',
      reward: 'A fire bottle and a little honour.',
      missable: 'Can stop being offered if left too long.',
    },
  ],
};

export default guide;
