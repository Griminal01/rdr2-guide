/**
 * Collectible checklists: cigarette cards, dinosaur bones, rock carvings and
 * dreamcatchers.
 *
 * Every location is described in our own words from the written guides below
 * and pinned to the nearest gazetteer place (src/data/places.ts) with a nudge
 * estimated from that description, so pins are approximate: the `detail` text
 * is what to follow on the ground. No map database or coordinates were copied.
 *
 * Unlock policy: 'c2' for anything Chapter II free roam can reach. 'e1' for
 * New Austin, and for Blackwater town, which Arthur can enter but where the
 * law attacks him on sight (Shacknews lists those card sets as needing
 * "access to Blackwater"). One theatre card needs a show that opens in
 * Chapter IV, so it is 'c4'.
 *
 * Card order and set order follow the in-game Compendium, which matches the
 * numbering in Shacknews' per-set guides and Fandom's set tables.
 *
 * Sources:
 *   https://reddead.fandom.com/wiki/Cigarette_Cards
 *   https://reddead.fandom.com/wiki/Smoking_and_other_Hobbies
 *   https://reddead.fandom.com/wiki/Famous_Gunslingers_Card_Set
 *   https://reddead.fandom.com/wiki/Artists,_Writers,_%26_Poets_Card_Set
 *   https://reddead.fandom.com/wiki/Vistas_of_America_Card_Set
 *   https://reddead.fandom.com/wiki/Gems_of_Beauty_Card_Set
 *   https://reddead.fandom.com/wiki/Flora_of_America_Card_Set
 *   https://reddead.fandom.com/wiki/Stars_of_the_Stage_Card_Set
 *   https://reddead.fandom.com/wiki/Fauna_of_America_Card_Set
 *   https://reddead.fandom.com/wiki/Marvels_of_Travel_Card_Set
 *   https://reddead.fandom.com/wiki/World_Champions_Card_Set
 *   https://reddead.fandom.com/wiki/Amazing_Inventions_Card_Set
 *   https://reddead.fandom.com/wiki/Horses_Card_Set
 *   https://reddead.fandom.com/wiki/Prominent_Americans_Card_Set
 *   https://reddead.fandom.com/wiki/100%25_Completion_(RDR2)
 *   https://reddead.fandom.com/wiki/Dinosaur_Bones
 *   https://reddead.fandom.com/wiki/A_Test_of_Faith
 *   https://reddead.fandom.com/wiki/Geology_for_Beginners
 *   https://reddead.fandom.com/wiki/Rock_Carvings
 *   https://reddead.fandom.com/wiki/Dreamcatchers
 *   https://reddead.fandom.com/wiki/Ancient_Arrowhead
 *   https://reddead.fandom.com/wiki/Cattail_Pond
 *   https://reddead.fandom.com/wiki/Clawson%27s_Rest
 *   https://reddead.fandom.com/wiki/The_Loft
 *   https://reddead.fandom.com/wiki/Fairvale_Shanty
 *   https://reddead.fandom.com/wiki/Eris_Field
 *   https://reddead.fandom.com/wiki/Hani%27s_Bethel
 *   https://reddead.fandom.com/wiki/Vetter%27s_Echo
 *   https://reddead.fandom.com/wiki/Pleasance
 *   https://reddead.fandom.com/wiki/Canebreak_Manor
 *   https://reddead.fandom.com/wiki/Gill_Landing
 *   https://reddead.fandom.com/wiki/Firwood_Rise
 *   https://reddead.fandom.com/wiki/Macomb%27s_End
 *   https://reddead.fandom.com/wiki/Old_Trail_Rise
 *   https://www.powerpyx.com/red-dead-redemption-2-all-cigarette-card-locations/
 *   https://www.powerpyx.com/red-dead-redemption-2-all-dinosaur-bones-locations/
 *   https://www.shacknews.com/article/108260/all-cigarette-card-locations-in-red-dead-redemption-2
 *   https://www.shacknews.com/article/108249/all-famous-gunslingers-cigarette-cards-in-red-dead-redemption-2
 *   https://www.shacknews.com/article/108246/all-artists-writers-and-poets-cigarette-card-locations-in-red-dead-redemption-2
 *   https://www.shacknews.com/article/108257/all-vistas-of-america-cigarette-cards-in-red-dead-redemption-2
 *   https://www.shacknews.com/article/108252/all-gems-of-beauty-cigarette-cards-in-red-dead-redemption-2
 *   https://www.shacknews.com/article/108251/all-flora-of-north-america-cigarette-cards-in-red-dead-redemption-2
 *   https://www.shacknews.com/article/108255/all-stars-of-the-stage-cigarette-cards-in-red-dead-redemption-2
 *   https://www.shacknews.com/article/108250/all-fauna-of-north-america-cigarette-cards-in-red-dead-redemption-2
 *   https://www.shacknews.com/article/108253/all-marvels-of-travel-cigarette-cards-in-red-dead-redemption-2
 *   https://www.shacknews.com/article/108258/all-worlds-champions-cigarette-cards-in-red-dead-redemption-2
 *   https://www.shacknews.com/article/108244/all-amazing-inventions-cigarette-card-locations-in-red-dead-redemption-2
 *   https://www.shacknews.com/article/108248/all-breeds-of-horses-cigarette-card-locations-in-red-dead-redemption-2
 *   https://www.shacknews.com/article/108254/all-prominent-americans-cigarette-cards-in-red-dead-redemption-2
 *   https://www.shacknews.com/article/108392/rock-carving-locations-red-dead-redemption-2
 *   https://www.shacknews.com/article/109362/dreamcatcher-locations-ndash-red-dead-redemption-2
 *   https://www.polygon.com/red-dead-redemption-2-guide/2018/11/16/18092384/rdr2-dinosaur-bone-locations-map-a-test-of-faith/
 *   https://www.polygon.com/red-dead-redemption-2-guide/2018/11/1/18051888/rock-carvings-location-map-hints-francis-sinclair-stranger-reward-raven-claw-talisman/
 *   https://www.polygon.com/red-dead-redemption-2-guide/2018/10/31/18044090/dreamcatcher-locations-map-reward-ancient-arrowhead/
 *   https://www.rdr2.org/guides/a-test-of-faith-stranger-mission-dinosaur-bones-locations-guide/
 *   https://www.rdr2.org/guides/dreamcatchers-location-guide/
 *   https://www.rdr2.org/guides/red-dead-redemption-2-all-cigarette-cards-location-guide/
 *   https://www.gtabase.com/red-dead-redemption-2/cigarette-cards/famous-gunslingers-card-set
 *   https://www.ign.com/wikis/red-dead-redemption-2/Cigarette_Card_Locations_and_Card_Sets
 *   https://www.ign.com/wikis/red-dead-redemption-2/Turkoman
 *   https://www.youtube.com/watch?v=HcTJX5nDeCQ (Turkoman card at the O'Creagh's Run homestead)
 *   https://www.youtube.com/watch?v=p3Zm0nBmC9E (100% requirements)
 *   https://www.youtube.com/watch?v=f5ce7BI0yKU (Ancient Arrowhead effect)
 *   https://github.com/femga/rdr3_discoveries (Compendium order of the card sets)
 */
import type { ChecklistSection } from './model';

const SEND_SET = 'Mail the finished set to Phineas T. Ramsbottom from any post office.';
const AFTER_QUEST = "Only appears once you have accepted the card collector's quest.";

const CIGARETTE_CARDS: ChecklistSection = {
  id: 'cigarette-cards',
  title: 'Cigarette Cards',
  summary:
    'Find 144 cards in 12 sets of 12 for Phineas T. Ramsbottom, a stranger you meet outside Flatneck Station; he hands you a card when you meet him. Mail each finished set to him from any post office. Your first set also brings Vintage Civil War Handcuffs, and all twelve sets add a further $200. Cards sit indoors or on porches: tables, shelves, windowsills, barrels and crates. One card in every set only appears after you accept his quest. Track them under Compendium, Cigarette Cards.',
  for100: 'partly',
  for100Note:
    'One complete set of 12 counts towards 100%. The other eleven sets are optional, though each pays a reward and all twelve pay a bonus.',
  unlock: 'c2',
  startedBy: 'c2.smoking-and-other-hobbies',
  groups: [
    {
      id: 'famous-gunslingers',
      // medium confidence: IGN and gtabase call this set "Famous Gunslingers and Outlaws"; Fandom and Shacknews shorten it to "Famous Gunslingers".
      title: 'Famous Gunslingers and Outlaws',
      note: `Completing the set earns Special Snake Oil and $50. ${SEND_SET}`,
      items: [
        {
          id: 'cigarette-cards.famous-gunslingers-frank-heck',
          name: 'Frank Heck',
          detail: 'Valentine cemetery on the hill north-east of town: lying on a grave in front of a tall headstone.',
          spot: { place: 'valentine', nudge: [250, 200] },
          unlock: 'c2',
        },
        {
          id: 'cigarette-cards.famous-gunslingers-otis-miller-boys',
          name: 'Otis Miller Boys',
          detail: 'In the bed of a blue wagon just east of Six Point Cabin in Cumberland Forest, south-west of Fort Wallace.',
          spot: { place: 'six-point-cabin', nudge: [150, 0] },
          unlock: 'c2',
        },
        {
          id: 'cigarette-cards.famous-gunslingers-jack-hall-gang',
          name: 'Jack Hall Gang',
          detail: 'Chez Porter in the Grizzlies West: on the windowsill of the western shack.',
          spot: { place: 'chez-porter' },
          unlock: 'c2',
          tips: ['Bring warm clothes: Chez Porter is up in the snow.'],
        },
        {
          id: 'cigarette-cards.famous-gunslingers-butcher-brothers',
          name: 'Butcher Brothers',
          detail:
            'Butcher Creek: on a red-topped barrel on the porch of the south-easternmost house, the red one with skins hung outside.',
          spot: { place: 'butcher-creek', nudge: [60, -60] },
          unlock: 'c2',
        },
        {
          id: 'cigarette-cards.famous-gunslingers-flaco-hernandez',
          name: 'Flaco Hernandez',
          detail: 'Rhodes: on the edge of the bank roof. Climb the ladder at the back of the building.',
          spot: { place: 'rhodes', nudge: [30, 20] },
          unlock: 'c2',
        },
        {
          id: 'cigarette-cards.famous-gunslingers-slim-grant',
          name: 'Slim Grant',
          detail:
            "On a barrel at Fairvale Shanty, the stone hut in the Grizzlies East well north of O'Creagh's Run (just north of the 'O' of 'Ambarino' on the map).",
          // medium confidence: pin estimated; Fandom places the shanty far north of O'Creagh's Run, Shacknews by the map lettering.
          spot: { place: 'moonstone-pond', nudge: [200, -150] },
          unlock: 'c2',
          synergy: ['A dinosaur bone lies on the grassy hill just south of the shanty.'],
        },
        {
          id: 'cigarette-cards.famous-gunslingers-landon-ricketts',
          name: 'Landon Ricketts',
          detail: 'Armadillo: behind the house facing the undertaker, on a barrel beside a green shelf.',
          spot: { place: 'armadillo', nudge: [30, -40] },
          unlock: 'e1',
        },
        {
          id: 'cigarette-cards.famous-gunslingers-black-belle',
          name: 'Black Belle',
          detail: 'Blackwater: on a barrel on the riverboat company pier.',
          spot: { place: 'blackwater', nudge: [150, 20] },
          unlock: 'e1',
        },
        {
          id: 'cigarette-cards.famous-gunslingers-billy-midnight',
          name: 'Billy Midnight',
          detail: 'Tumbleweed: on the top platform of the windmill on the east side of town.',
          spot: { place: 'tumbleweed', nudge: [120, 0] },
          unlock: 'e1',
        },
        {
          id: 'cigarette-cards.famous-gunslingers-emmet-granger',
          name: 'Emmet Granger',
          detail:
            'Canebreak Manor, the stilted shack in Bluewater Marsh just north of Saint Denis and north-east of Lakay: on the table inside.',
          spot: { place: 'lakay', nudge: [180, 100] },
          unlock: 'c2',
          tips: ['Fandom notes it can also turn up for a while at a lean-to at Fort Wallace; Canebreak Manor is the reliable spot.'],
          synergy: ['Same shack as Oarsman – H.T. Slocum (The World\'s Champions).'],
        },
        {
          id: 'cigarette-cards.famous-gunslingers-jim-boy-calloway',
          name: 'Jim "Boy" Calloway',
          detail:
            'Saint Denis cemetery, north-west quarter: inside the mausoleum with an iron gate, on the windowsill.',
          spot: { place: 'saint-denis', nudge: [-50, 400] },
          unlock: 'c2',
        },
        {
          id: 'cigarette-cards.famous-gunslingers-bart-love',
          name: 'Bart Love',
          detail:
            'Hanging Dog Ranch house: on a wall shelf beside the couch. If the door is shut, climb the crates to an open window.',
          spot: { place: 'hanging-dog-ranch' },
          unlock: 'c2',
          synergy: ['Three more cards are at Hanging Dog Ranch: Geraldine Emerson, Augusta Tremlow and Electrical Execution Apparatus.'],
        },
      ],
    },
    {
      id: 'artists-writers-poets',
      title: 'Artists, Writers & Poets',
      note: `Completing the set earns Ginseng Elixir and $100. ${SEND_SET}`,
      items: [
        {
          id: 'cigarette-cards.artists-writers-poets-edith-corinne',
          name: 'Edith Corinne',
          detail: 'Braithwaite Manor grounds: on the lower shelf of a table beside the clothesline.',
          spot: { place: 'braithwaite-manor', nudge: [-60, 40] },
          unlock: 'c2',
        },
        {
          id: 'cigarette-cards.artists-writers-poets-elise-rose',
          // medium confidence: Shacknews spells the name "Elise Rose", Fandom "Elsie Rose"; the location agrees.
          name: 'Elise Rose',
          detail: 'Strawberry: on a table at the top of the hotel stairs.',
          spot: { place: 'strawberry', nudge: [10, 0] },
          unlock: 'c2',
        },
        {
          id: 'cigarette-cards.artists-writers-poets-wg-hoyt',
          name: 'W.G. Hoyt',
          detail: "Hani's Bethel, the old chapel by a small pond north-east of Heartland Overflow: on the table inside.",
          spot: { place: 'heartland-overflow', nudge: [250, 250] },
          unlock: 'c2',
        },
        {
          id: 'cigarette-cards.artists-writers-poets-aldous-bramley',
          name: 'Aldous Bramley',
          detail: 'Blue-grey house with a white porch on the road south out of Blackwater: on the porch between two chairs.',
          spot: { place: 'blackwater', nudge: [0, -250] },
          unlock: 'e1',
        },
        {
          id: 'cigarette-cards.artists-writers-poets-preston-t-stephenson',
          name: 'Preston T. Stephenson',
          detail: 'Annesburg mining office: on the upper level, up the stairs beside the tracks.',
          spot: { place: 'annesburg-mine' },
          unlock: 'c2',
          tips: ['The mine is private property and the guards shoot trespassers. Go at night, grab it and leave.'],
        },
        {
          id: 'cigarette-cards.artists-writers-poets-evelyn-miller',
          name: 'Evelyn Miller',
          detail: 'Blackwater: on a table beside a clothesline north-west of the warehouse.',
          spot: { place: 'blackwater', nudge: [-60, 60] },
          unlock: 'e1',
        },
        {
          id: 'cigarette-cards.artists-writers-poets-slick-hutton',
          name: 'Slick Hutton',
          detail: 'The ruined mansion just south of Van Horn: on a crate at the north-east end of the balcony.',
          spot: { place: 'van-horn', nudge: [0, -150] },
          unlock: 'c2',
        },
        {
          id: 'cigarette-cards.artists-writers-poets-laurence-carson',
          name: 'Laurence Carson',
          detail:
            'Saint Denis market: in the pig alley opposite the trapper, on a table behind a wooden partition.',
          spot: { place: 'saint-denis', nudge: [50, -30] },
          unlock: 'c2',
        },
        {
          id: 'cigarette-cards.artists-writers-poets-miss-maud-delancey',
          // medium confidence: Shacknews writes "Delancy"; Fandom "Delancey".
          name: 'Miss Maud Delancey',
          detail: "On a table inside the houseboat in Bluewater Marsh, by the 'W' of 'Bluewater' on the map.",
          spot: { place: 'bluewater-marsh', nudge: [-150, 50] },
          unlock: 'c2',
        },
        {
          id: 'cigarette-cards.artists-writers-poets-charles-chatenay',
          name: 'Charles Châtenay',
          detail: 'Chadwick Farm: on the table on the porch.',
          spot: { place: 'chadwick-farm' },
          unlock: 'c2',
        },
        {
          id: 'cigarette-cards.artists-writers-poets-george-dixie',
          name: 'George Dixie',
          detail: 'Guthrie Farm, just south of Heartland Overflow: on a bed beside a guitar in the main house.',
          spot: { place: 'heartland-overflow', nudge: [0, -300] },
          unlock: 'c2',
        },
        {
          id: 'cigarette-cards.artists-writers-poets-richard-mccullough',
          name: 'Richard McCullough',
          detail:
            'North of Saint Denis past the cemetery: find the gazebo on the west side of the road; the card is on a table south-east of it, by a tree with pink flowers.',
          spot: { place: 'saint-denis', nudge: [-50, 650] },
          unlock: 'c2',
          synergy: ['Henrietta Beatrice Woods (Prominent Americans) is on a porch in the same area.'],
        },
      ],
    },
    {
      id: 'vistas-of-america',
      title: 'Vistas of America',
      note: `Completing the set earns a Gold Nugget and $100. ${SEND_SET}`,
      items: [
        {
          id: 'cigarette-cards.vistas-of-america-new-york',
          name: 'New York',
          detail: 'Caliga Hall: on the porch table of the second house from the left in the southern row of buildings.',
          spot: { place: 'caliga-hall', nudge: [-30, -60] },
          unlock: 'c2',
        },
        {
          id: 'cigarette-cards.vistas-of-america-saint-denis',
          name: 'Saint Denis',
          detail: 'Saint Denis station: on a green luggage cart by the benches near the post office.',
          spot: { place: 'saint-denis-station' },
          unlock: 'c2',
        },
        {
          id: 'cigarette-cards.vistas-of-america-blackwater',
          name: 'Blackwater',
          detail: 'Blackwater: on the theatre roof beside the chimney. The ladder is round the back.',
          spot: { place: 'blackwater', nudge: [0, 30] },
          unlock: 'e1',
        },
        {
          id: 'cigarette-cards.vistas-of-america-armadillo',
          name: 'Armadillo',
          detail: 'Armadillo: on a barrel in the pig pen on the west side of town.',
          spot: { place: 'armadillo', nudge: [-120, 0] },
          unlock: 'e1',
        },
        {
          id: 'cigarette-cards.vistas-of-america-rio-bravo',
          name: 'Rio Bravo',
          detail: 'Flatneck Station: at the top of the windmill.',
          spot: { place: 'flatneck-station', nudge: [20, 10] },
          unlock: 'c2',
          synergy: ['Tall Trees is on a barrel at the same station.'],
        },
        {
          id: 'cigarette-cards.vistas-of-america-the-grizzlies',
          name: 'The Grizzlies',
          detail: "Venter's Place, north of Lake Don Julio: on the table inside the shack.",
          // medium confidence: pin estimated from "north of Lake Don Julio"; Fandom puts Venter's Place in New Austin.
          spot: { place: 'lake-don-julio', nudge: [-300, 400] },
          unlock: 'e1',
          tips: [AFTER_QUEST],
        },
        {
          id: 'cigarette-cards.vistas-of-america-san-francisco',
          name: 'San Francisco',
          detail:
            'Fort Brennand, the ruined fort south-west of Van Horn at a bend of the Kamassa River: climb the ladder of the south-east tower; the card is on the windowsill.',
          // medium confidence: both sources put the fort south-west of Van Horn; the gazetteer's fort-brennand sits in West Elizabeth, so the pin uses Van Horn.
          spot: { place: 'van-horn', nudge: [-450, -300] },
          unlock: 'c2',
          synergy: ['Panther (Fauna of North America) is in a hut at the same fort.'],
        },
        {
          id: 'cigarette-cards.vistas-of-america-tall-trees',
          name: 'Tall Trees',
          detail: 'Flatneck Station: on a barrel on the south side of the station, between the firewood and a cotton bale.',
          spot: { place: 'flatneck-station', nudge: [0, -20] },
          unlock: 'c2',
          synergy: ['Rio Bravo is at the top of the windmill here.'],
        },
        {
          id: 'cigarette-cards.vistas-of-america-valentine',
          name: 'Valentine',
          detail: 'Valentine station: on a table inside.',
          spot: { place: 'valentine', nudge: [80, -60] },
          unlock: 'c2',
        },
        {
          id: 'cigarette-cards.vistas-of-america-chicago',
          name: 'Chicago',
          detail: 'Just south of Emerald Ranch: on the platform of the windmill.',
          spot: { place: 'emerald-ranch', nudge: [0, -120] },
          unlock: 'c2',
        },
        {
          id: 'cigarette-cards.vistas-of-america-rhodes',
          name: 'Rhodes',
          detail: "Rhodes churchyard, behind (east of) the church: propped on William Bowles's gravestone beside an open grave.",
          spot: { place: 'rhodes', nudge: [120, 120] },
          unlock: 'c2',
        },
        {
          id: 'cigarette-cards.vistas-of-america-annesburg',
          name: 'Annesburg',
          detail: 'Annesburg: on a barrel on the minecart tracks on the west side of town.',
          spot: { place: 'annesburg', nudge: [-200, 50] },
          unlock: 'c2',
        },
      ],
    },
    {
      id: 'gems-of-beauty',
      title: 'Gems of Beauty',
      note: `Completing the set earns a Platinum Chain Necklace and $100. ${SEND_SET}`,
      items: [
        {
          id: 'cigarette-cards.gems-of-beauty-leila-stetson',
          name: 'Leila Stetson',
          detail:
            'Carmody Dell, north-east of the Heartland Oil Fields across the tracks: on the downstairs windowsill by the fireplace.',
          spot: { place: 'heartland-oil-fields', nudge: [300, 300] },
          unlock: 'c2',
        },
        {
          id: 'cigarette-cards.gems-of-beauty-isabelle-barlow',
          name: 'Isabelle Barlow',
          detail: 'Doverhill: on a wall shelf inside the abandoned trading post.',
          spot: { place: 'doverhill' },
          unlock: 'c2',
          synergy: ['Hattie Langtry is in a house just south-east of here.'],
        },
        {
          id: 'cigarette-cards.gems-of-beauty-hattie-langtry',
          name: 'Hattie Langtry',
          detail: 'Doverhill: on a side table in the house south-east of the trading post (the one with the meteor).',
          spot: { place: 'doverhill', nudge: [100, -100] },
          unlock: 'c2',
        },
        {
          id: 'cigarette-cards.gems-of-beauty-isabelle-standish',
          name: 'Isabelle Standish',
          detail: 'Annesburg coal mine: on a table in the chamber to the left (south) of the entrance.',
          spot: { place: 'annesburg-mine', nudge: [20, -20] },
          unlock: 'c2',
          tips: ['Guards shoot trespassers. Go at night and be quick.'],
          synergy: ['Longleaf Pine (Flora) is in another shaft of the same mine.'],
        },
        {
          id: 'cigarette-cards.gems-of-beauty-maud-engel',
          name: 'Maud Engel',
          detail:
            'Cornwall Kerosene & Tar in the Heartland Oil Fields: on a table in a shack south of the railway, down a small drop.',
          spot: { place: 'heartland-oil-fields', nudge: [0, -120] },
          unlock: 'c2',
        },
        {
          id: 'cigarette-cards.gems-of-beauty-sadie-russell',
          name: 'Sadie Russell',
          detail: 'Blackwater: on a barrel by the chicken coop near the barber.',
          spot: { place: 'blackwater', nudge: [-30, 0] },
          unlock: 'e1',
        },
        {
          id: 'cigarette-cards.gems-of-beauty-geraldine-emerson',
          name: 'Geraldine Emerson',
          detail: "Hanging Dog Ranch: on a crate on the barn's upper floor.",
          spot: { place: 'hanging-dog-ranch', nudge: [40, 20] },
          unlock: 'c2',
        },
        {
          id: 'cigarette-cards.gems-of-beauty-agnes-guyon',
          name: 'Agnes Guyon',
          detail: 'Millesani Claim: on a crate in the shack.',
          spot: { place: 'millesani-claim' },
          unlock: 'c2',
        },
        {
          id: 'cigarette-cards.gems-of-beauty-jennie-willetts',
          name: 'Jennie Willetts',
          detail:
            'Van Horn: on a barrel in the yard behind the "Horse Shoeing" building, across the road west of the post office.',
          spot: { place: 'van-horn', nudge: [-40, 0] },
          unlock: 'c2',
        },
        {
          id: 'cigarette-cards.gems-of-beauty-ilga-ulmer',
          name: 'Ilga Ulmer',
          detail: "Saint Denis: on an old desk in the alley behind the doctor's.",
          spot: { place: 'saint-denis', nudge: [0, 50] },
          unlock: 'c2',
          tips: [AFTER_QUEST],
        },
        {
          id: 'cigarette-cards.gems-of-beauty-fay-delaro',
          name: 'Fay Delaro',
          detail: 'Valentine livestock auction yard: upstairs by a window in the southernmost barn.',
          spot: { place: 'valentine', nudge: [0, -80] },
          unlock: 'c2',
        },
        {
          id: 'cigarette-cards.gems-of-beauty-pauline-henderson',
          name: 'Pauline Henderson',
          detail: 'Bacchus Station: on a crate at the north end.',
          spot: { place: 'bacchus-station', nudge: [0, 40] },
          unlock: 'c2',
        },
      ],
    },
    {
      id: 'flora-of-north-america',
      // medium confidence: IGN and Shacknews use "Flora of North America"; Fandom shortens it to "Flora of America".
      title: 'Flora of North America',
      note: `Completing the set earns Special Miracle Tonic and $50. ${SEND_SET}`,
      items: [
        {
          id: 'cigarette-cards.flora-of-north-america-golden-currant',
          name: 'Golden Currant',
          detail: 'Lakay: on a shelf in the shack at the north end of the village.',
          spot: { place: 'lakay', nudge: [0, 60] },
          unlock: 'c2',
        },
        {
          id: 'cigarette-cards.flora-of-north-america-hummingbird-sage',
          name: 'Hummingbird Sage',
          detail: "On a table in a shack at a three-way junction in the woods, north-west of Van Horn's station.",
          spot: { place: 'van-horn', nudge: [-300, 250] },
          unlock: 'c2',
        },
        {
          id: 'cigarette-cards.flora-of-north-america-oleander-sage',
          name: 'Oleander Sage',
          detail:
            'Central Saint Denis: on an upstairs railing behind a vine-covered lattice. The stairs up are in an alley.',
          spot: { place: 'saint-denis' },
          unlock: 'c2',
        },
        {
          id: 'cigarette-cards.flora-of-north-america-yarrow',
          name: 'Yarrow',
          detail: 'Cabin south-east of Lakay, towards Saint Denis: on the south windowsill.',
          spot: { place: 'lakay', nudge: [250, -200] },
          unlock: 'c2',
          // medium confidence: only Fandom mentions the porch robbery encounter.
          tips: ['If a man on the porch invites you inside, decline: he knocks visitors out and robs them.'],
          synergy: ['Indian Tobacco is on a crate just west of the same cabin.'],
        },
        {
          id: 'cigarette-cards.flora-of-north-america-indian-tobacco',
          name: 'Indian Tobacco',
          detail: 'Cabin south-east of Lakay, towards Saint Denis: on a crate just west of it.',
          spot: { place: 'lakay', nudge: [230, -200] },
          unlock: 'c2',
        },
        {
          id: 'cigarette-cards.flora-of-north-america-black-mangrove',
          name: 'Black Mangrove',
          detail: 'Emerald Station: under a bench.',
          spot: { place: 'emerald-station' },
          unlock: 'c2',
        },
        {
          id: 'cigarette-cards.flora-of-north-america-longleaf-pine',
          name: 'Longleaf Pine',
          detail: 'Annesburg coal mine, south-west shaft: on a crate at the top of the first ladder.',
          spot: { place: 'annesburg-mine', nudge: [-40, -40] },
          unlock: 'c2',
          tips: ['Guards shoot trespassers. Go at night and be quick.'],
        },
        {
          id: 'cigarette-cards.flora-of-north-america-desert-fan-palm',
          name: 'Desert Fan Palm',
          detail: 'Tumbleweed: on the porch table of the mansion on the west side of town.',
          spot: { place: 'tumbleweed', nudge: [-120, 0] },
          unlock: 'e1',
        },
        {
          id: 'cigarette-cards.flora-of-north-america-coastal-redwood',
          name: 'Coastal Redwood',
          detail: 'Strawberry: on a table behind the house on the south-east side of town.',
          spot: { place: 'strawberry', nudge: [60, -60] },
          unlock: 'c2',
          tips: [AFTER_QUEST],
        },
        {
          id: 'cigarette-cards.flora-of-north-america-horse-crippler-cactus',
          name: 'Horse Crippler Cactus',
          detail: 'Caliga Hall: on a workbench in a lean-to beside the north-west pier on the Kamassa.',
          spot: { place: 'caliga-hall', nudge: [-100, 100] },
          unlock: 'c2',
        },
        {
          id: 'cigarette-cards.flora-of-north-america-blazing-star',
          name: 'Blazing Star',
          detail:
            "Vetter's Echo, the cabin south-west of Hanging Dog Ranch across the Little Creek River: on the railing by the front door.",
          spot: { place: 'hanging-dog-ranch', nudge: [-200, -200] },
          unlock: 'c2',
          tips: ['A grizzly bear bursts out of the cabin. Arrive armed and ready to fight or flee.'],
          synergy: ['Black Widow Spider (Fauna) is on the desk inside the same cabin.'],
        },
        {
          id: 'cigarette-cards.flora-of-north-america-carolina-lupine',
          name: 'Carolina Lupine',
          detail: "Tumbleweed: on the sheriff's office roof, behind the sign.",
          spot: { place: 'tumbleweed' },
          unlock: 'e1',
        },
      ],
    },
    {
      id: 'stars-of-the-stage',
      title: 'Stars of the Stage',
      note: `Completing the set earns a Small Jewelry Bag and $50. ${SEND_SET}`,
      items: [
        {
          id: 'cigarette-cards.stars-of-the-stage-laurence-dunn',
          name: 'Laurence Dunn',
          detail: 'Robard Farm in Southfield Flats, north of Rhodes: on the farmhouse mantelpiece.',
          // medium confidence: pin estimated; the farm is not in the gazetteer.
          spot: { place: 'southfield-flats', nudge: [-250, -100] },
          unlock: 'c2',
        },
        {
          id: 'cigarette-cards.stars-of-the-stage-louis-durand',
          name: 'Louis Durand',
          detail: 'On the porch of an abandoned house west of Van Horn, across the railway.',
          spot: { place: 'van-horn', nudge: [-250, 0] },
          unlock: 'c2',
        },
        {
          id: 'cigarette-cards.stars-of-the-stage-jesse-raymond',
          name: 'Jesse Raymond',
          // medium confidence: Fandom says mantelpiece, Shacknews windowsill; both in the burned house.
          detail: 'Tumbleweed: in the burned-out house on the north side of town, on the mantelpiece or the windowsill beside it.',
          spot: { place: 'tumbleweed', nudge: [0, 120] },
          unlock: 'e1',
        },
        {
          id: 'cigarette-cards.stars-of-the-stage-augusta-tremlow',
          name: 'Augusta Tremlow',
          detail: 'Hanging Dog Ranch: on the top platform of the windmill.',
          spot: { place: 'hanging-dog-ranch', nudge: [-40, -30] },
          unlock: 'c2',
        },
        {
          id: 'cigarette-cards.stars-of-the-stage-mabel-potter',
          name: 'Mabel Potter',
          detail: 'Théâtre Râleur, Saint Denis: buy a ticket, turn right inside and it is on a table in the west corridor.',
          spot: { place: 'saint-denis', nudge: [-80, 20] },
          unlock: 'c2',
        },
        {
          id: 'cigarette-cards.stars-of-the-stage-robin-koninsky',
          name: 'Robin Koninsky',
          detail:
            'Théâtre Râleur, Saint Denis: get up on the stage and walk off to the left behind the curtain; the card is on a table there.',
          spot: { place: 'saint-denis', nudge: [-80, 20] },
          unlock: 'c4',
          tips: [
            'It only appears after you have watched all five shows at the theatre. The last show opens partway through Chapter IV.',
          ],
        },
        {
          id: 'cigarette-cards.stars-of-the-stage-isadore-reid',
          name: 'Isadore Reid',
          detail: 'Valentine: in the back of a wagon among the buildings on the west side of town.',
          spot: { place: 'valentine', nudge: [-150, -50] },
          unlock: 'c2',
        },
        {
          id: 'cigarette-cards.stars-of-the-stage-irene-grubb',
          name: 'Irene Grubb',
          detail: "On a bench at the railway station south-west of MacFarlane's Ranch.",
          spot: { place: 'macfarlanes-ranch', nudge: [-200, -150] },
          unlock: 'e1',
        },
        {
          id: 'cigarette-cards.stars-of-the-stage-nettie-palmer',
          name: 'Nettie Palmer',
          detail: 'Valentine: in the travelling show tent on the west side of town, under the seat by the projector.',
          spot: { place: 'valentine', nudge: [-200, 0] },
          unlock: 'c2',
        },
        {
          id: 'cigarette-cards.stars-of-the-stage-jim-cobb',
          name: 'Jim Cobb',
          detail:
            'Eris Field in north-central Scarlett Meadows: on the west bench of the porch of an abandoned house on the north side of the field.',
          // medium confidence: pin estimated from "north-central Scarlett Meadows, north-west of Hill Haven Ranch".
          spot: { place: 'scarlett-meadows', nudge: [-50, 300] },
          unlock: 'c2',
        },
        {
          id: 'cigarette-cards.stars-of-the-stage-mittie-comstock',
          name: 'Mittie Comstock',
          detail: 'Larned Sod: on a barrel by the door of the house.',
          spot: { place: 'larned-sod' },
          unlock: 'c2',
        },
        {
          id: 'cigarette-cards.stars-of-the-stage-robert-elliot-patchen',
          name: 'Robert Elliot Patchen',
          detail: 'Rhodes: on a crate by a yellow hut just east of the fence, at the north end of town.',
          spot: { place: 'rhodes', nudge: [40, 120] },
          unlock: 'c2',
          tips: [AFTER_QUEST],
        },
      ],
    },
    {
      id: 'fauna-of-north-america',
      // medium confidence: IGN and Shacknews use "Fauna of North America"; Fandom shortens it to "Fauna of America".
      title: 'Fauna of North America',
      note: `Completing the set earns a Perfect Rabbit Pelt and $50. ${SEND_SET}`,
      items: [
        {
          id: 'cigarette-cards.fauna-of-north-america-black-widow-spider',
          name: 'Black Widow Spider',
          detail: "Vetter's Echo, the cabin south-west of Hanging Dog Ranch across the Little Creek River: on the desk inside.",
          spot: { place: 'hanging-dog-ranch', nudge: [-200, -200] },
          unlock: 'c2',
          tips: ['A grizzly bear bursts out of the cabin. Arrive armed and ready to fight or flee.'],
          synergy: ['Blazing Star (Flora) is on the railing outside.'],
        },
        {
          id: 'cigarette-cards.fauna-of-north-america-bloodhound',
          name: 'Bloodhound',
          detail: "Bolger Glade: by the fireplace in the ruined house, just north of the 'B' of the name on the map.",
          spot: { place: 'bolger-glade', nudge: [0, 50] },
          unlock: 'c2',
        },
        {
          id: 'cigarette-cards.fauna-of-north-america-bluejay',
          name: 'Bluejay',
          detail:
            'Clingman, beside the railway west of Van Horn and south-west of Elysian Pool: on the tree platform south-east of the tower cabin.',
          // medium confidence: pin estimated; Clingman is not in the gazetteer.
          spot: { place: 'elysian-pool', nudge: [-100, -250] },
          unlock: 'c2',
          synergy: ['Pheasant is on the same tree platform.'],
        },
        {
          id: 'cigarette-cards.fauna-of-north-america-catfish',
          name: 'Catfish',
          detail: 'Saint Denis: on a barrel under a roof at the small docks in the north-west, behind the big riverside mansion.',
          spot: { place: 'saint-denis', nudge: [-350, 250] },
          unlock: 'c2',
        },
        {
          id: 'cigarette-cards.fauna-of-north-america-coral-snake',
          name: 'Coral Snake',
          detail: 'Lakay: in the largest house on the south side, on a bench by the wall mural.',
          spot: { place: 'lakay', nudge: [0, -40] },
          unlock: 'c2',
        },
        {
          id: 'cigarette-cards.fauna-of-north-america-grouper',
          name: 'Grouper',
          detail: 'Lagras: in the back of the fishing boat at the western dock.',
          spot: { place: 'lagras', nudge: [-80, 0] },
          unlock: 'c2',
          tips: [AFTER_QUEST],
        },
        {
          id: 'cigarette-cards.fauna-of-north-america-large-mouth-bass',
          name: 'Large Mouth Bass',
          detail:
            'Gill Landing, the fishing shack on the shore of Flat Iron Lake just north of the nearest large island: under the sofa.',
          // medium confidence: pin estimated; Gill Landing is not in the gazetteer.
          spot: { place: 'flat-iron-lake', nudge: [-100, 600] },
          unlock: 'c2',
        },
        {
          id: 'cigarette-cards.fauna-of-north-america-panther',
          name: 'Panther',
          detail: 'Fort Brennand, the ruined fort south-west of Van Horn at a bend of the Kamassa River: on a crate in the hut.',
          // medium confidence: see San Francisco (Vistas); pinned from Van Horn.
          spot: { place: 'van-horn', nudge: [-450, -310] },
          unlock: 'c2',
        },
        {
          id: 'cigarette-cards.fauna-of-north-america-parrot',
          name: 'Parrot',
          detail: "Macomb's End, on the Kamassa River downstream of Lagras: on a crate on the pier.",
          // medium confidence: pin estimated; Macomb's End is not in the gazetteer.
          spot: { place: 'lagras', nudge: [250, -250] },
          unlock: 'c2',
        },
        {
          id: 'cigarette-cards.fauna-of-north-america-pheasant',
          name: 'Pheasant',
          detail: 'Clingman, beside the railway west of Van Horn: on the same tree platform as Bluejay.',
          spot: { place: 'elysian-pool', nudge: [-100, -250] },
          unlock: 'c2',
        },
        {
          id: 'cigarette-cards.fauna-of-north-america-snapping-turtle',
          name: 'Snapping Turtle',
          detail: 'Firwood Rise homestead in Cumberland Forest: in a small crate under the dresser in the house.',
          // medium confidence: pin is the forest centre; Firwood Rise is not in the gazetteer.
          spot: { place: 'cumberland-forest' },
          unlock: 'c2',
        },
        {
          id: 'cigarette-cards.fauna-of-north-america-turkey',
          name: 'Turkey',
          detail: "Van Horn: upstairs on the mantelpiece of the burned-out sheriff's office.",
          spot: { place: 'van-horn', nudge: [10, 20] },
          unlock: 'c2',
        },
      ],
    },
    {
      id: 'marvels-of-travel',
      title: 'Marvels of Travel',
      note: `Completing the set earns Aged Pirate Rum and $50. ${SEND_SET}`,
      items: [
        {
          id: 'cigarette-cards.marvels-of-travel-packet-ship',
          name: 'Packet Ship',
          detail: 'Annesburg pier: on a crate under the roof.',
          spot: { place: 'annesburg', nudge: [80, -20] },
          unlock: 'c2',
        },
        {
          id: 'cigarette-cards.marvels-of-travel-schooner',
          name: 'Schooner',
          detail: 'Van Horn: aboard the schooner at the pier, under the hammock on the top deck.',
          spot: { place: 'van-horn', nudge: [80, 0] },
          unlock: 'c2',
        },
        {
          id: 'cigarette-cards.marvels-of-travel-camel-caravan',
          name: 'Camel Caravan',
          detail: 'Rhodes: on a table by the clothesline east of the gunsmith, across from the saloon.',
          spot: { place: 'rhodes', nudge: [30, 0] },
          unlock: 'c2',
        },
        {
          id: 'cigarette-cards.marvels-of-travel-elephant-carriage',
          name: 'Elephant Carriage',
          detail: 'Strawberry: at the top of the stairs behind the hotel, by the door.',
          spot: { place: 'strawberry', nudge: [0, 10] },
          unlock: 'c2',
        },
        {
          id: 'cigarette-cards.marvels-of-travel-goat-carriage',
          name: 'Goat Carriage',
          detail: 'Emerald Ranch: on the workbench at the back left of the north-west stables.',
          spot: { place: 'emerald-ranch', nudge: [-40, 40] },
          unlock: 'c2',
        },
        {
          id: 'cigarette-cards.marvels-of-travel-hot-air-balloon',
          name: 'Hot Air Balloon',
          detail: "Saint Denis: on a shelf at the back of Doyle's Tavern, the saloon in the north-east of the city.",
          // medium confidence: sources agree on the tavern; the exact shelf is from one guide.
          spot: { place: 'saint-denis', nudge: [150, 150] },
          unlock: 'c2',
        },
        {
          id: 'cigarette-cards.marvels-of-travel-us-frigate',
          name: 'U.S. Frigate',
          detail: 'Braithwaite Manor boathouse, on the pier west of the manor: on the workbench by an upturned boat.',
          spot: { place: 'braithwaite-manor', nudge: [-200, 0] },
          unlock: 'c2',
        },
        {
          id: 'cigarette-cards.marvels-of-travel-the-showboat',
          name: 'The Showboat',
          detail:
            'Saint Denis: at the end of the southern pier, south of the newspaper seller, on the fish-gutting table on the left.',
          spot: { place: 'saint-denis-docks', nudge: [-100, -200] },
          unlock: 'c2',
          tips: [AFTER_QUEST],
        },
        {
          id: 'cigarette-cards.marvels-of-travel-balener-whaling-vessel',
          name: 'Balener Whaling Vessel',
          detail:
            'Saint Denis south-east docks: on the windowsill of a blue octagonal booth just north of the ship Maria Isabella.',
          spot: { place: 'saint-denis-docks', nudge: [50, -150] },
          unlock: 'c2',
        },
        {
          id: 'cigarette-cards.marvels-of-travel-stagecoach',
          name: 'Stagecoach',
          detail: 'Riggs Station: on the bench on the platform.',
          spot: { place: 'riggs-station' },
          unlock: 'c2',
        },
        {
          id: 'cigarette-cards.marvels-of-travel-steam-locomotive',
          name: 'Steam Locomotive',
          detail: 'In a ruined house north-west of Rhodes, west of Southfield Flats.',
          spot: { place: 'scarlett-meadows', nudge: [-180, 300] },
          unlock: 'c2',
        },
        {
          id: 'cigarette-cards.marvels-of-travel-velocipede',
          name: 'Velocipede',
          detail:
            'Saint Denis: walk north up the main street towards the roundabout; it is on the porch table of the third building on the left.',
          spot: { place: 'saint-denis', nudge: [-50, 200] },
          unlock: 'c2',
        },
      ],
    },
    {
      id: 'worlds-champions',
      title: "The World's Champions",
      note: `Completing the set earns Valerian Root and $50. ${SEND_SET}`,
      items: [
        {
          id: 'cigarette-cards.worlds-champions-percy-wood',
          name: 'Greco Roman Wrestler – Percy Wood',
          detail:
            'Huron Glen, south of a hamlet between Elysian Pool and Van Horn: on the well outside the shack.',
          // medium confidence: pin estimated; Huron Glen is not in the gazetteer.
          spot: { place: 'van-horn', nudge: [-300, 250] },
          unlock: 'c2',
        },
        {
          id: 'cigarette-cards.worlds-champions-edwin-a-rowe',
          name: 'Billiards – Edwin A. Rowe',
          detail:
            "Clawson's Rest, the lone shack north of Valentine across the river, near the railway in the Grizzlies West: on the windowsill.",
          // medium confidence: pin estimated; Clawson's Rest is not in the gazetteer.
          spot: { place: 'valentine', nudge: [-150, 600] },
          unlock: 'c2',
          synergy: ['Hammer Thrower – Capt. Jack Page is on another windowsill of the same shack.'],
        },
        {
          id: 'cigarette-cards.worlds-champions-theobaud-getzin',
          name: 'Pugilist – Theobaud Getzin',
          detail: 'Emerald Ranch: on the shelf on the front porch of the abandoned saloon on the east side of the road.',
          spot: { place: 'emerald-ranch', nudge: [30, 30] },
          unlock: 'c2',
        },
        {
          id: 'cigarette-cards.worlds-champions-ht-slocum',
          name: 'Oarsman – H.T. Slocum',
          detail: 'Canebreak Manor, the stilted shack in Bluewater Marsh north-east of Lakay: on a crate underneath it.',
          spot: { place: 'lakay', nudge: [180, 100] },
          unlock: 'c2',
          synergy: ['Emmet Granger (Famous Gunslingers) is on the table inside.'],
        },
        {
          id: 'cigarette-cards.worlds-champions-rs-harradon',
          name: 'Cyclist – R.S. Harradon',
          detail: 'On a table in a shack on the west bank of the Kamassa River, just north of Bluewater Marsh.',
          // medium confidence: Fandom names the spot "MacLean's House"; Shacknews describes the Kamassa shack. Pin estimated.
          spot: { place: 'bluewater-marsh', nudge: [-150, 450] },
          unlock: 'c2',
        },
        {
          id: 'cigarette-cards.worlds-champions-ed-ewing',
          name: 'Walker – E.D. Ewing',
          detail:
            'Old Trail Rise, a ruined house in northern Scarlett Meadows near Dewberry Creek: on a shelf in the basement, through the hatch in the floor.',
          // medium confidence: pin estimated; Old Trail Rise is not in the gazetteer.
          spot: { place: 'dewberry-creek', nudge: [300, -400] },
          unlock: 'c2',
        },
        {
          id: 'cigarette-cards.worlds-champions-patsey-hill',
          name: 'Lawn Tennis – Patsey Hill',
          detail: 'Saint Denis, Pandella Street north of the saloon: on the back-porch railing of a shanty.',
          // medium confidence: pin estimated within the city.
          spot: { place: 'saint-denis', nudge: [150, 100] },
          unlock: 'c2',
        },
        {
          id: 'cigarette-cards.worlds-champions-william-sleicher',
          name: 'Weightlifter – William Sleicher',
          detail: 'Cornwall Kerosene & Tar: on the porch table of the building just south of the railway.',
          spot: { place: 'heartland-oil-fields', nudge: [0, -80] },
          unlock: 'c2',
        },
        {
          id: 'cigarette-cards.worlds-champions-edwin-singerly',
          name: 'Pigeon Shooting – Edwin Singerly',
          detail: 'Annesburg: on the top floor of the mining tower on the west side of town.',
          spot: { place: 'annesburg', nudge: [-150, 50] },
          unlock: 'c2',
        },
        {
          id: 'cigarette-cards.worlds-champions-felix-hawley',
          name: 'Skater – Felix Hawley',
          detail: 'Barrow Lagoon: on the table in the cabin on the north-west shore.',
          spot: { place: 'barrow-lagoon', nudge: [-150, 100] },
          unlock: 'c2',
          tips: ['Bring warm clothes: the lagoon is high in the snow.'],
        },
        {
          id: 'cigarette-cards.worlds-champions-capt-jack-page',
          name: 'Hammer Thrower – Capt. Jack Page',
          detail: "Clawson's Rest, the lone shack north of Valentine across the river: on a windowsill.",
          spot: { place: 'valentine', nudge: [-150, 600] },
          unlock: 'c2',
        },
        {
          id: 'cigarette-cards.worlds-champions-axel-mccormack',
          name: 'Swinger – Axel McCormack',
          detail: 'Saint Denis: on a crate in the courtyard behind the Bastille Saloon, down some curving steps.',
          spot: { place: 'saint-denis', nudge: [20, 20] },
          unlock: 'c2',
          tips: [AFTER_QUEST],
          synergy: ['Player Piano (Amazing Inventions) is on the piano inside the same saloon.'],
        },
      ],
    },
    {
      id: 'amazing-inventions',
      title: 'Amazing Inventions',
      note: `Completing the set earns Volatile Dynamite and $100. ${SEND_SET}`,
      items: [
        {
          id: 'cigarette-cards.amazing-inventions-steam-locomotive',
          name: 'Steam Locomotive',
          detail: "Abandoned church east of Bolger Glade: in a bird's nest on the upper landing.",
          spot: { place: 'bolger-glade', nudge: [250, 50] },
          unlock: 'c2',
          tips: ['Sprint and jump across to the landing to reach the nest.'],
        },
        {
          id: 'cigarette-cards.amazing-inventions-camera',
          name: 'Camera',
          detail: 'Saint Denis: on the balcony of the building just south of the photography studio.',
          spot: { place: 'saint-denis', nudge: [0, -30] },
          unlock: 'c2',
        },
        {
          id: 'cigarette-cards.amazing-inventions-electrical-execution-apparatus',
          name: 'Electrical Execution Apparatus',
          detail: 'Hanging Dog Ranch house: under the upstairs bunk bed. Climb in through the window.',
          spot: { place: 'hanging-dog-ranch' },
          unlock: 'c2',
        },
        {
          id: 'cigarette-cards.amazing-inventions-typewriter',
          name: 'Typewriter',
          detail: 'Blackwater: on a barrel by the west wall of the big barn west of the post office.',
          spot: { place: 'blackwater', nudge: [-80, 0] },
          unlock: 'e1',
        },
        {
          id: 'cigarette-cards.amazing-inventions-revolver',
          name: 'Revolver',
          detail: 'Annesburg: behind the gunsmith, on a table under a tarp.',
          spot: { place: 'annesburg', nudge: [20, 0] },
          unlock: 'c2',
          tips: [AFTER_QUEST],
        },
        {
          id: 'cigarette-cards.amazing-inventions-telegraph',
          name: 'Telegraph',
          detail: 'On the stagecoach bench by the abandoned station on the railway north-west of Van Horn.',
          spot: { place: 'van-horn', nudge: [-200, 150] },
          unlock: 'c2',
        },
        {
          id: 'cigarette-cards.amazing-inventions-manned-glider',
          name: 'Manned Glider',
          detail: 'Caliga Hall: on a workbench in the central barn.',
          spot: { place: 'caliga-hall', nudge: [0, 20] },
          unlock: 'c2',
        },
        {
          id: 'cigarette-cards.amazing-inventions-dynamite',
          name: 'Dynamite',
          detail: 'The abandoned plantation mansion south-west of Saint Denis: on the back-porch railing.',
          spot: { place: 'hagen-orchards', nudge: [-80, -180] },
          unlock: 'c2',
        },
        {
          id: 'cigarette-cards.amazing-inventions-cylinder-phonograph',
          name: 'Cylinder Phonograph',
          detail: "Valentine, Smithfield's Saloon: on the windowsill facing the street, by the piano.",
          spot: { place: 'valentine', nudge: [0, 20] },
          unlock: 'c2',
        },
        {
          id: 'cigarette-cards.amazing-inventions-player-piano',
          name: 'Player Piano',
          detail: 'Saint Denis, Bastille Saloon: on top of the piano.',
          spot: { place: 'saint-denis', nudge: [20, 20] },
          unlock: 'c2',
        },
        {
          id: 'cigarette-cards.amazing-inventions-electric-light-bulb',
          name: 'Electric Light Bulb',
          detail: 'Doverhill, at the end of the lone road north of Roanoke Valley: on a crate by the back door.',
          spot: { place: 'doverhill', nudge: [50, 50] },
          unlock: 'c2',
        },
        {
          id: 'cigarette-cards.amazing-inventions-fountain-pen',
          name: 'Fountain Pen',
          detail: 'Pleasance, the abandoned settlement near Rhodes: on a desk in the schoolhouse.',
          // medium confidence: pin estimated; Pleasance is not in the gazetteer.
          spot: { place: 'rhodes', nudge: [300, 100] },
          unlock: 'c2',
          synergy: ['Lillian Powell and Senator Thaddeus Waxman (Prominent Americans) are in Pleasance too.'],
        },
      ],
    },
    {
      id: 'breeds-of-horses',
      title: 'Breeds of Horses',
      note: `Completing the set earns Special Horse Medicine and $50. ${SEND_SET}`,
      items: [
        {
          id: 'cigarette-cards.breeds-of-horses-american-paint',
          name: 'American Paint',
          detail: 'Rhodes cotton mill, east of town: on a crate beside the big wheel underneath the mill.',
          spot: { place: 'rhodes', nudge: [250, 0] },
          unlock: 'c2',
          tips: [AFTER_QUEST],
        },
        {
          id: 'cigarette-cards.breeds-of-horses-appaloosa',
          name: 'Appaloosa',
          detail: 'Saint Denis south-central docks: on a barrel behind the large building.',
          spot: { place: 'saint-denis-docks', nudge: [-150, -100] },
          unlock: 'c2',
        },
        {
          id: 'cigarette-cards.breeds-of-horses-andalusian',
          name: 'Andalusian',
          detail: 'Painted Sky: on a shelf in the stable.',
          spot: { place: 'painted-sky' },
          unlock: 'c2',
        },
        {
          id: 'cigarette-cards.breeds-of-horses-american-standardbred',
          name: 'American Standardbred',
          detail: "The riverside house on the Lannahechee River at the map pin: on the table in the boy's bedroom.",
          spot: { place: 'emerald-ranch', nudge: [280, -70] },
          unlock: 'c2',
          synergy: ['Missouri Fox Trotter is on the same table.'],
        },
        {
          id: 'cigarette-cards.breeds-of-horses-nokota',
          name: 'Nokota',
          detail: 'Rhodes: on the workbench in the stable south of the gunsmith, across from the saloon.',
          spot: { place: 'rhodes', nudge: [10, -20] },
          unlock: 'c2',
        },
        {
          id: 'cigarette-cards.breeds-of-horses-ardennes',
          name: 'Ardennes',
          detail: 'Wallace Station: on the middle shelf on the platform.',
          spot: { place: 'wallace-station' },
          unlock: 'c2',
        },
        {
          id: 'cigarette-cards.breeds-of-horses-dutch-warmblood',
          name: 'Dutch Warmblood',
          detail: 'Downes Ranch: on the mantelpiece beside the bunk bed in the cottage.',
          spot: { place: 'downes-ranch' },
          unlock: 'c2',
          synergy: ['Mustang is in the barn at the same ranch.'],
        },
        {
          id: 'cigarette-cards.breeds-of-horses-turkoman',
          name: 'Turkoman',
          detail:
            "Veteran's Homestead, the cabin on the east bank at O'Creagh's Run: on the workbench round the back.",
          spot: { place: 'ocreaghs-run', nudge: [150, 0] },
          unlock: 'c2',
          tips: [
            'Fandom and IGN also list a spot on a crate at the foot of the north-west tower at Fort Wallace, but only for a short window later on. The homestead is the dependable one.',
          ],
        },
        {
          id: 'cigarette-cards.breeds-of-horses-hungarian-half-bred',
          name: 'Hungarian Half-bred',
          detail: "Armadillo blacksmith, at the north end of town: look through the hole in the front door; the card is on the floor.",
          spot: { place: 'armadillo', nudge: [0, 100] },
          unlock: 'e1',
        },
        {
          id: 'cigarette-cards.breeds-of-horses-mustang',
          name: 'Mustang',
          detail: "Downes Ranch: on the hay on the barn's upper floor.",
          spot: { place: 'downes-ranch', nudge: [30, 0] },
          unlock: 'c2',
        },
        {
          id: 'cigarette-cards.breeds-of-horses-thoroughbred',
          name: 'Thoroughbred',
          detail: 'Rhodes: on a wagon beside cotton bales along the tracks, north-west of the post office.',
          spot: { place: 'rhodes', nudge: [-60, 60] },
          unlock: 'c2',
        },
        {
          id: 'cigarette-cards.breeds-of-horses-missouri-fox-trotter',
          name: 'Missouri Fox Trotter',
          detail: "The riverside house on the Lannahechee River at the map pin: on the table in the boy's bedroom.",
          spot: { place: 'emerald-ranch', nudge: [280, -70] },
          unlock: 'c2',
        },
      ],
    },
    {
      id: 'prominent-americans',
      title: 'Prominent Americans',
      note: `Completing the set earns three Eagle Feathers and $50. ${SEND_SET}`,
      items: [
        {
          id: 'cigarette-cards.prominent-americans-president-fisher',
          name: 'President Fisher',
          detail: 'Jansen Mills in Southfield Flats: on a barrel at the top of the loading ramp.',
          // medium confidence: pin estimated; the mill is not in the gazetteer.
          spot: { place: 'southfield-flats', nudge: [100, 50] },
          unlock: 'c2',
        },
        {
          id: 'cigarette-cards.prominent-americans-president-hardin',
          name: 'President Hardin',
          detail:
            'Lagras: on the railing of the shack south-west of the bait and tackle shop, opposite two wagon wheels.',
          spot: { place: 'lagras', nudge: [-40, -40] },
          unlock: 'c2',
        },
        {
          id: 'cigarette-cards.prominent-americans-lillian-powell',
          name: 'Lillian Powell',
          detail:
            'Pleasance, near Rhodes: on a crate in the bushes on the north-east side of the shack north-west of the schoolhouse.',
          // medium confidence: pin estimated; Pleasance is not in the gazetteer.
          spot: { place: 'rhodes', nudge: [270, 140] },
          unlock: 'c2',
        },
        {
          id: 'cigarette-cards.prominent-americans-leviticus-cornwall',
          name: 'Leviticus Cornwall',
          detail: 'Valentine: on an upturned barrel on the porch of the farmhouse at the south-west edge of town.',
          spot: { place: 'valentine', nudge: [-200, -150] },
          unlock: 'c2',
        },
        {
          id: 'cigarette-cards.prominent-americans-jd-mcknight',
          name: 'J.D. McKnight',
          detail: 'Rhodes: on the table in the gazebo east of the saloon, at the south end of town.',
          spot: { place: 'rhodes', nudge: [40, -80] },
          unlock: 'c2',
        },
        {
          id: 'cigarette-cards.prominent-americans-luther-covington',
          name: 'Luther Covington',
          detail: 'Saint Denis south-west docks: on a crate.',
          spot: { place: 'saint-denis-docks', nudge: [-150, -250] },
          unlock: 'c2',
        },
        {
          id: 'cigarette-cards.prominent-americans-harvey-griggs',
          name: 'Harvey Griggs',
          detail:
            'Saint Denis freight hall with "Slow to Stop" painted on the wall: on the workbench left of the entrance, under the stairs.',
          spot: { place: 'saint-denis-docks' },
          unlock: 'c2',
          tips: [AFTER_QUEST],
        },
        {
          id: 'cigarette-cards.prominent-americans-henrietta-beatrice-woods',
          name: 'Henrietta Beatrice Woods',
          detail: 'North of Saint Denis along the road past the cemetery: on the porch table of a red house.',
          spot: { place: 'saint-denis', nudge: [-50, 600] },
          unlock: 'c2',
        },
        {
          id: 'cigarette-cards.prominent-americans-general-quincy-harris',
          name: 'General Quincy Harris',
          detail: 'Cornwall Kerosene & Tar: at the base of the north-east oil derrick.',
          spot: { place: 'heartland-oil-fields', nudge: [80, 80] },
          unlock: 'c2',
        },
        {
          id: 'cigarette-cards.prominent-americans-general-cornelius-palmer',
          name: 'General Cornelius Palmer',
          detail: 'Hill Haven Ranch in Scarlett Meadows, north of Rhodes: on the table in the shed.',
          // medium confidence: Fandom and Shacknews put the ranch in Lemoyne north of Rhodes; the gazetteer's hill-haven-ranch is in West Elizabeth, so the pin uses Scarlett Meadows.
          spot: { place: 'scarlett-meadows', nudge: [150, 150] },
          unlock: 'c2',
        },
        {
          id: 'cigarette-cards.prominent-americans-senator-thaddeus-waxman',
          name: 'Senator Thaddeus Waxman',
          detail: 'Pleasance, near Rhodes: on the mantelpiece of the cabin west of the shack, north-west of the schoolhouse.',
          spot: { place: 'rhodes', nudge: [250, 130] },
          unlock: 'c2',
        },
        {
          id: 'cigarette-cards.prominent-americans-president-alfred-macalister',
          name: 'President Alfred MacAlister',
          detail: "Crawdad Willie's, the shack on the islands south-west of Saint Denis: on the south-east windowsill.",
          // medium confidence: pin estimated; the shack is not in the gazetteer.
          spot: { place: 'saint-denis', nudge: [-450, -350] },
          unlock: 'c2',
        },
      ],
    },
  ],
};

const DINOSAUR_BONES: ChecklistSection = {
  id: 'dinosaur-bones',
  title: 'Dinosaur Bones',
  summary:
    'Deborah MacGuiness, a fossil hunter you find on a hill north-east of Flatneck Station in the Heartlands, asks you to log dinosaur bones for her. Inspect each bone, then mail the locations to her from any post office; replies arrive the next day. One location brings a Quartz Chunk, 15 bring a Skull Statue, and all 30 bring an invitation to her homestead and the Jawbone Knife. Eagle Eye makes bones easier to spot. The last bone will not appear until you have met her. Eight bones are in New Austin, which opens up late in the game.',
  for100: 'required',
  for100Note:
    'Required: 100% asks for all 30 bones and her finished stranger quest, so mail every location to Deborah.',
  unlock: 'c2',
  startedBy: 'c2.a-test-of-faith',
  groups: [
    {
      id: 'heartlands',
      title: 'The Heartlands and the Lemoyne border',
      items: [
        {
          id: 'dinosaur-bones.heartlands-derrick-well',
          name: 'Heartlands derrick well',
          detail: "At the bottom of the dry well under the old oil derrick in the southern Heartlands (below the 'A' and 'R' of 'Heartlands').",
          spot: { place: 'heartlands', nudge: [0, -200] },
          unlock: 'c2',
          tips: ['Climb down the ladder inside the derrick.'],
          synergy: ['Same trip as the dry riverbed bone just to the south-east.'],
        },
        {
          id: 'dinosaur-bones.heartlands-dry-riverbed',
          name: 'Heartlands dry riverbed',
          detail: 'Where the dry riverbed south-east of the old derrick ends: on a stone beside a rock formation.',
          spot: { place: 'heartlands', nudge: [200, -350] },
          unlock: 'c2',
        },
        {
          id: 'dinosaur-bones.flatneck-ribcage',
          name: 'Flatneck ribcage',
          detail: 'A ribcage on a rise beside Flatneck Station, overlooking the railway north of a small rail bridge.',
          // medium confidence: Fandom and Polygon put it east of the station, rdr2.org west.
          spot: { place: 'flatneck-station', nudge: [200, 50] },
          unlock: 'c2',
          synergy: ["Deborah's camp is on the hill just north-east of Flatneck Station."],
        },
        {
          id: 'dinosaur-bones.dewberry-creek-ribcage',
          name: 'Dewberry Creek ribcage',
          detail: "A large ribcage among three boulders on the west side of Dewberry Creek's dry bed, below the grass line.",
          spot: { place: 'dewberry-creek', nudge: [-60, 0] },
          unlock: 'c2',
        },
        {
          id: 'dinosaur-bones.lemoyne-three-boulders',
          name: 'Lemoyne three boulders',
          detail: "In the dry dirt among three boulders south of the 'L' of 'Lemoyne' on the map.",
          // medium confidence: pin estimated from the map lettering.
          spot: { place: 'dewberry-creek', nudge: [300, -450] },
          unlock: 'c2',
        },
      ],
    },
    {
      id: 'roanoke-and-emerald',
      title: 'Roanoke Ridge and Emerald Station',
      items: [
        {
          id: 'dinosaur-bones.emerald-station-hut',
          name: 'Emerald Station hut',
          detail: "Small bones in the grass south-east of a lone hut north of Emerald Station (by the 'O' of 'Hanover').",
          spot: { place: 'emerald-station', nudge: [100, 350] },
          unlock: 'c2',
        },
        {
          id: 'dinosaur-bones.elysian-pool-claw',
          name: 'Kamassa claw',
          detail:
            'A claw on a ledge one level below a hilltop facing the river, on the west side of the Kamassa north of Elysian Pool.',
          spot: { place: 'elysian-pool', nudge: [-150, 300] },
          unlock: 'c2',
          tips: ['Slide down through the gap from the hilltop to reach the ledge.'],
        },
        {
          id: 'dinosaur-bones.van-horn-clearing',
          name: 'Van Horn clearing',
          detail: "A single bone at the edge of a clearing in the woods between Van Horn and the 'R' of 'Hanover' on the map.",
          spot: { place: 'van-horn', nudge: [-350, 150] },
          unlock: 'c2',
        },
        {
          id: 'dinosaur-bones.roanoke-ridge-overlook',
          name: 'Roanoke Ridge overlook',
          detail: 'On the cliff between two roads on Roanoke Ridge, looking down on the path from Annesburg to Brandywine Drop.',
          spot: { place: 'roanoke-ridge', nudge: [-200, 100] },
          unlock: 'c2',
        },
        {
          id: 'dinosaur-bones.roanoke-rail-plateau',
          name: 'Roanoke rail plateau',
          detail: 'On a rocky plateau beside the railway, south of the rail bridge between Roanoke Ridge and the Grizzlies East.',
          // medium confidence: pin estimated.
          spot: { place: 'brandywine-drop', nudge: [100, -300] },
          unlock: 'c2',
        },
      ],
    },
    {
      id: 'ambarino',
      title: 'Ambarino',
      items: [
        {
          id: 'dinosaur-bones.grizzlies-east-peak',
          name: 'Grizzlies East peak',
          detail:
            "On a peak south of the 'S' of 'East' in the Grizzlies East: a grassy patch with a pyramid-shaped rock at the edge.",
          // medium confidence: pin estimated from the map lettering.
          spot: { place: 'grizzlies-east', nudge: [350, -100] },
          unlock: 'c2',
          tips: [
            'Often called the hardest bone. Approach from the north-east and keep the grassy patch on your left.',
            'Wear warm clothes and leave your horse below.',
          ],
        },
        {
          id: 'dinosaur-bones.fairvale-hill',
          name: 'Fairvale hill',
          detail: "On a grassy hill north of the 'O' of 'Ambarino', just south of the road below Fairvale Shanty.",
          // medium confidence: pin estimated.
          spot: { place: 'moonstone-pond', nudge: [200, -350] },
          unlock: 'c2',
          synergy: ['The Slim Grant cigarette card is at Fairvale Shanty, just up the road.'],
        },
        {
          id: 'dinosaur-bones.ambarino-red-rock-claw',
          name: 'Ambarino red rock claw',
          detail: "A claw set in red rock near a hilltop, just west of the 'I' of 'Ambarino' on the map.",
          // medium confidence: pin estimated from the map lettering.
          spot: { place: 'millesani-claim', nudge: [0, 200] },
          unlock: 'c2',
        },
        {
          id: 'dinosaur-bones.cotorra-springs-ledge',
          name: 'Cotorra Springs ledge',
          detail: 'On a ledge just below the clifftop south of Cotorra Springs.',
          spot: { place: 'cotorra-springs', nudge: [0, -250] },
          unlock: 'c2',
          tips: ['Lower yourself down carefully: the drop past the ledge is fatal.'],
          synergy: ['A dreamcatcher hangs by the tracks between Cotorra Springs and Bacchus Bridge.'],
        },
        {
          id: 'dinosaur-bones.dakota-north-bank',
          name: 'Dakota north bank',
          detail: "Against a rock face on the north bank of the Dakota River, above the 'L' of 'Valentine' on the map.",
          // medium confidence: pin estimated from the map lettering.
          spot: { place: 'valentine', nudge: [-100, 400] },
          unlock: 'c2',
        },
      ],
    },
    {
      id: 'valentine-and-cumberland',
      title: 'Valentine and Cumberland Forest',
      items: [
        {
          id: 'dinosaur-bones.valentine-cliff',
          name: 'Valentine cliff',
          detail: 'On a cliff edge north-west of Valentine, above the Dakota River and facing the railway.',
          spot: { place: 'valentine', nudge: [-400, 300] },
          unlock: 'c2',
          tips: ['Come up from the south side.'],
        },
        {
          id: 'dinosaur-bones.cumberland-falls-wall',
          name: 'Cumberland Falls rock wall',
          detail: 'Against a rock wall between two parallel roads south of Cumberland Falls.',
          // medium confidence: only Fandom gives this description; Polygon's pin agrees on the area.
          spot: { place: 'cumberland-falls', nudge: [0, -250] },
          unlock: 'c2',
        },
        {
          id: 'dinosaur-bones.cumberland-clifftop',
          name: 'Cumberland clifftop',
          detail: "On a clifftop south of the 'C' of 'Cumberland Forest' on the map.",
          spot: { place: 'cumberland-forest', nudge: [-250, -150] },
          unlock: 'c2',
        },
        {
          id: 'dinosaur-bones.bacchus-stone-spike',
          name: 'Bacchus stone spike',
          detail: 'Beside a stone spike on the clifftop south-west of Bacchus Station, with Fort Wallace in view.',
          spot: { place: 'bacchus-station', nudge: [-150, -100] },
          unlock: 'c2',
          tips: ['Approach from the south.'],
          synergy: ['The rock carving above the Dakota between Fort Wallace and Bacchus Station is close by.'],
        },
      ],
    },
    {
      id: 'west-elizabeth',
      title: 'West Elizabeth',
      items: [
        {
          id: 'dinosaur-bones.wallace-station-cave',
          name: 'Wallace Station cave',
          detail: 'Inside a cave north-west of Wallace Station, across the tracks. The small entrance is on its south side.',
          spot: { place: 'wallace-station', nudge: [-200, 200] },
          unlock: 'c2',
        },
        {
          id: 'dinosaur-bones.big-valley-trail',
          name: 'Big Valley trail',
          detail: "Lying on the trail in north-west Big Valley, between the 'W' and 'E' of 'West' on the map.",
          spot: { place: 'big-valley', nudge: [-200, 300] },
          unlock: 'c2',
        },
        {
          id: 'dinosaur-bones.mount-shann-path',
          name: 'Mount Shann path',
          detail: 'Halfway up the western path to Mount Shann, at the S-bend.',
          spot: { place: 'mount-shann', nudge: [-200, 0] },
          unlock: 'c2',
          synergy: ['A rock carving sits beside the switchback path on the same mountain.'],
        },
      ],
    },
    {
      id: 'new-austin',
      title: 'New Austin',
      note: 'All eight are in the far south-west of the map.',
      items: [
        {
          id: 'dinosaur-bones.pikes-basin-canyon',
          name: "Pike's Basin canyon",
          detail:
            "In the canyon pocket off the north-west curve of Pike's Basin: on the upper path, at the foot of a rock wall.",
          spot: { place: 'pikes-basin', nudge: [-150, 150] },
          unlock: 'e1',
          tips: ['Stay on the upper level of the canyon, the same height as the rope bridge.'],
        },
        {
          id: 'dinosaur-bones.san-luis-islet',
          name: 'San Luis islet',
          detail: 'In grass and bushes above the north shore of the San Luis River in Hennigan\'s Stead, opposite a small islet.',
          // medium confidence: Fandom puts it on the shore north of the islet, Polygon on the islet itself; check both.
          spot: { place: 'hennigans-stead', nudge: [200, -300] },
          unlock: 'e1',
        },
        {
          id: 'dinosaur-bones.cholla-rock-wall',
          name: 'Cholla Springs rock wall',
          detail: 'Inside a small rock wall at the base of a hill north of Cholla Springs, south of the railway.',
          spot: { place: 'cholla-springs', nudge: [100, 200] },
          unlock: 'e1',
        },
        {
          id: 'dinosaur-bones.jorges-gap-hilltop',
          name: "Jorge's Gap hilltop",
          detail: "At the highest point of a small hill just west of Jorge's Gap, north of Fort Mercer, hidden by bushes.",
          // medium confidence: pin estimated from Fort Mercer; the gazetteer's jorges-gap looks misplaced.
          spot: { place: 'fort-mercer', nudge: [-150, 600] },
          unlock: 'e1',
        },
        {
          id: 'dinosaur-bones.rio-bravo-plateau',
          name: 'Rio Bravo plateau',
          detail: "On the big rock plateau south of the 'B' of 'Rio Bravo', looking down on Fort Mercer from the south-west.",
          spot: { place: 'fort-mercer', nudge: [-300, -250] },
          unlock: 'e1',
        },
        {
          id: 'dinosaur-bones.del-lobo-rock',
          name: 'Del Lobo Rock',
          detail: 'On a small slope near the cliff edge at the eastern tip of Rio Del Lobo Rock, close to the top.',
          // medium confidence: pin estimated; Rio Del Lobo Rock is not in the gazetteer.
          spot: { place: 'rio-bravo', nudge: [0, -100] },
          unlock: 'e1',
        },
        {
          id: 'dinosaur-bones.gaptooth-clifftop',
          name: 'Gaptooth clifftop',
          detail: "On a clifftop north of Tumbleweed overlooking the canyon, just west of the 'G' of 'Ridge' on the map.",
          spot: { place: 'tumbleweed', nudge: [100, 450] },
          unlock: 'e1',
          tips: ['The path up starts on the north side.'],
        },
        {
          id: 'dinosaur-bones.tumbleweed-plateau',
          name: 'Tumbleweed plateau',
          detail: 'At the edge of the plateau just south of Tumbleweed, overlooking the town.',
          spot: { place: 'tumbleweed', nudge: [0, -250] },
          unlock: 'e1',
          tips: ['Climb up from the north side of the plateau.'],
        },
      ],
    },
  ],
};

const ROCK_CARVINGS: ChecklistSection = {
  id: 'rock-carvings',
  title: 'Rock Carvings',
  summary:
    "Francis Sinclair asks you to find ten rock carvings and report them to him. His cabin is north-west of Strawberry, east of Lake Owanjila: take the west road out of Strawberry past the stagecoach, turn first right, and it is on the left. Inspect each carving, then mail its location to him from any post office. One carving brings $10 and Kentucky Bourbon, five bring a Rock Statue, and all ten bring an invitation back to his cabin about two days later. When you go, take the Old Brass Compass from the table: a fence uses it for the Raven Claw Talisman. Nine carvings can be found before you meet him; the tenth appears only afterwards.",
  for100: 'required',
  for100Note: 'Required: 100% asks for all ten carvings and his finished stranger quest, so mail every one to Francis.',
  unlock: 'c2',
  startedBy: 'c2.geology-for-beginners',
  groups: [
    {
      id: 'west-elizabeth',
      title: 'West Elizabeth',
      items: [
        {
          id: 'rock-carvings.owanjila-shore',
          name: 'Lake Owanjila shore',
          detail: 'On a rocky outcrop on the south-west shore of Lake Owanjila, almost opposite the dam.',
          spot: { place: 'owanjila', nudge: [-150, -150] },
          unlock: 'c2',
          synergy: ["Francis's cabin is just to the east, so this is a natural first carving."],
        },
        {
          id: 'rock-carvings.mount-shann-switchback',
          name: 'Mount Shann switchback',
          detail: "Beside the switchback path climbing Mount Shann, north of Strawberry (near the 'T' of 'West' on the map).",
          spot: { place: 'mount-shann', nudge: [0, 100] },
          unlock: 'c2',
          synergy: ['A dinosaur bone lies halfway up the western path of the same mountain.'],
        },
      ],
    },
    {
      id: 'ambarino',
      title: 'Ambarino',
      items: [
        {
          id: 'rock-carvings.mount-hagen-summit',
          name: 'Mount Hagen summit',
          detail: 'Near the top of Mount Hagen, at the end of the snowy road, on the right-hand side.',
          spot: { place: 'mount-hagen' },
          unlock: 'c2',
          tips: ['Wear your warmest coat: the summit is bitterly cold.'],
        },
        {
          id: 'rock-carvings.whinyard-strait',
          name: 'Whinyard Strait',
          detail: "On the west bank of Whinyard Strait north of Window Rock, east of the 'H' of 'Whinyard' on the map.",
          // medium confidence: pin estimated from Window Rock.
          spot: { place: 'window-rock', nudge: [0, 300] },
          unlock: 'c2',
          tips: ['Leave your horse at the bridge and go on foot.'],
        },
        {
          id: 'rock-carvings.moonstone-plateau',
          name: 'Moonstone plateau',
          detail: 'On the north face of a rock outcrop on the plateau just south of Moonstone Pond.',
          spot: { place: 'moonstone-pond', nudge: [0, -250] },
          unlock: 'c2',
          tips: ['One of the easier carvings: ride straight up to it.'],
        },
      ],
    },
    {
      id: 'new-hanover',
      title: 'New Hanover',
      items: [
        {
          id: 'rock-carvings.flatneck-hill',
          name: 'Flatneck hill',
          detail:
            'Near the top of the hill north-west of Flatneck Station, towards the Dakota River: take the second path on the right and follow the cliff edge.',
          spot: { place: 'flatneck-station', nudge: [-250, 200] },
          unlock: 'c2',
          synergy: ['A dreamcatcher hangs on a dead tree on a cliff in the same area.'],
        },
        {
          id: 'rock-carvings.dakota-ledge',
          name: 'Dakota ledge',
          detail:
            'On a cliff ledge above the Dakota River north of Valentine, past Six Point Cabin: take the first left, head north-west to a clearing with a fallen log, then follow the ledge.',
          // medium confidence: Polygon gives the route past Six Point Cabin; Shacknews describes the area differently. Pin estimated.
          spot: { place: 'six-point-cabin', nudge: [-200, 250] },
          unlock: 'c2',
        },
        {
          id: 'rock-carvings.bacchus-clifftop',
          name: 'Bacchus clifftop',
          detail:
            'On a clifftop on the east side of the Dakota between Fort Wallace and Bacchus Station: come from the south-south-west and drop down the saddle towards the river.',
          spot: { place: 'bacchus-station', nudge: [-100, 50] },
          unlock: 'c2',
          tips: ['Leave your horse at the top; one slip here is a long fall.'],
          synergy: ['The stone spike dinosaur bone is just south-west of Bacchus Station.'],
        },
        {
          id: 'rock-carvings.elysian-pool-overhang',
          name: 'Elysian Pool overhang',
          detail: 'Above an overhang on the east side of Elysian Pool, just north of the bridge.',
          spot: { place: 'elysian-pool', nudge: [80, 40] },
          unlock: 'c2',
          synergy: ['The dreamcatcher reward cave is behind the Elysian Pool waterfall.'],
        },
        {
          id: 'rock-carvings.deer-cottage',
          name: 'Deer Cottage',
          detail: 'On the rocks behind Deer Cottage, north-west of Annesburg, on the lower part of the plateau.',
          spot: { place: 'annesburg', nudge: [-350, 250] },
          unlock: 'c2',
          synergy: ['A dreamcatcher hangs on the hillside between Deer Cottage and the Kamassa.'],
        },
      ],
    },
  ],
};

const DREAMCATCHERS: ChecklistSection = {
  id: 'dreamcatchers',
  title: 'Dreamcatchers',
  summary:
    'Twenty dreamcatchers hang from trees across Ambarino, New Hanover and northern Lemoyne; inspect each one and your journal logs it. They are easy to ride past, so look for a tree that stands out, use Eagle Eye (the tree glitters) and feel for the controller rumbling as you get close. With all 20 logged, the journal joins them into a bison whose eye points to the cave behind the Elysian Pool waterfall. Bring a lantern, follow the stream inside, bear right into the big chamber lit from above and climb its right-hand side to the cave paintings. Inspect the eye of the painted bison to take the Ancient Arrowhead, a keepsake that makes your stamina last about twice as long while you use a bow.',
  for100: 'required',
  for100Note: 'Required: 100% asks for all 20 dreamcatchers. The Ancient Arrowhead is a bonus on top.',
  unlock: 'c2',
  groups: [
    {
      id: 'ambarino',
      title: 'Ambarino',
      items: [
        {
          id: 'dreamcatchers.cattail-pond-hill',
          name: 'Cattail Pond hill',
          detail: "On the hill north-east of Cattail Pond in the Grizzlies West, south of the 'S' of 'West' on the map.",
          // medium confidence: pin estimated; the gazetteer's cattail-pond sits in West Elizabeth, but the pond is in Ambarino near Clawson's Rest.
          spot: { place: 'valentine', nudge: [-250, 700] },
          unlock: 'c2',
          synergy: ["Clawson's Rest, with two cigarette cards, is also north-east of Cattail Pond."],
        },
        {
          id: 'dreamcatchers.window-rock-road',
          name: 'Window Rock road',
          detail:
            "Just north of the road beside the tracks south-west of Window Rock, about halfway to the junction (due north of the 't' of 'Dakota River').",
          // medium confidence: pin estimated from Window Rock.
          spot: { place: 'window-rock', nudge: [-500, -250] },
          unlock: 'c2',
        },
        {
          id: 'dreamcatchers.cotorra-springs-tracks',
          name: 'Cotorra Springs tracks',
          detail:
            'North of the railway between Cotorra Springs and Bacchus Bridge, at the foot of a small hill below the ridge.',
          spot: { place: 'cotorra-springs', nudge: [100, -300] },
          unlock: 'c2',
          synergy: ['The Cotorra Springs ledge dinosaur bone is just to the north.'],
        },
        {
          id: 'dreamcatchers.the-loft',
          name: 'The Loft',
          detail:
            'Just south of the small road below The Loft, the watchtower outpost in the Grizzlies East north-west of Annesburg.',
          // medium confidence: pin estimated; The Loft is not in the gazetteer.
          spot: { place: 'doverhill', nudge: [-250, -100] },
          unlock: 'c2',
        },
      ],
    },
    {
      id: 'valentine-and-heartlands',
      title: 'Valentine and the Heartlands',
      items: [
        {
          id: 'dreamcatchers.luckys-cabin',
          name: "Lucky's Cabin",
          detail:
            "On the path south-west of Valentine near Lucky's Cabin, below the first 'E' of 'Valentine' on the map: on the right as you head away from town.",
          spot: { place: 'valentine', nudge: [-100, -250] },
          unlock: 'c2',
        },
        {
          id: 'dreamcatchers.calibans-seat-west',
          name: "West of Caliban's Seat",
          detail: "West of the junction at Caliban's Seat, on the north side of the road that runs along the river.",
          // estimated: kept on the Heartlands bank, between the Seat and the river.
          spot: { place: 'calibans-seat', nudge: [-150, 60] },
          unlock: 'c2',
        },
        {
          id: 'dreamcatchers.flatneck-cliff',
          name: 'Flatneck cliff',
          detail:
            'On a dead tree on a cliff north-west of Flatneck Station, near the road junction, between the station and the Dakota River.',
          spot: { place: 'flatneck-station', nudge: [-200, 150] },
          unlock: 'c2',
        },
        {
          id: 'dreamcatchers.citadel-rock-north',
          name: 'North of Citadel Rock',
          detail: 'East of Valentine, north of Citadel Rock: on the bank just above the bridge over the railway.',
          // medium confidence: pin estimated; Citadel Rock is not in the gazetteer.
          spot: { place: 'valentine', nudge: [300, 0] },
          unlock: 'c2',
        },
        {
          id: 'dreamcatchers.horseshoe-overlook-east',
          name: 'East of Horseshoe Overlook',
          detail:
            "North-east of Horseshoe Overlook, between the 'N' and 'E' of 'New Hanover': on the west side of the road that crosses the tracks.",
          spot: { place: 'horseshoe-overlook', nudge: [150, 100] },
          unlock: 'c2',
          tips: ['Several trees stand together here; Eagle Eye shows which one.'],
        },
        {
          id: 'dreamcatchers.heartlands-lone-tree',
          name: 'Heartlands lone tree',
          detail: "On a lone, half-dead tree in a clearing by the 'N' of 'The Heartlands' on the map.",
          spot: { place: 'heartlands', nudge: [150, 50] },
          unlock: 'c2',
        },
      ],
    },
    {
      id: 'emerald-and-lemoyne',
      title: 'Emerald Ranch and the Lemoyne border',
      items: [
        {
          id: 'dreamcatchers.heartland-overflow-south',
          name: 'Heartland Overflow',
          detail: 'Close to the bank at the south end of Heartland Overflow, north of Guthrie Farm.',
          spot: { place: 'heartland-overflow', nudge: [0, -150] },
          unlock: 'c2',
        },
        {
          id: 'dreamcatchers.hanover-o-woods',
          name: 'Hanover woods',
          detail: "In dense woods inside the 'O' of 'Hanover' on the map, north-east of Emerald Ranch, near the eastern edge of the letter.",
          spot: { place: 'emerald-ranch', nudge: [250, 300] },
          unlock: 'c2',
          tips: ['The trees are thick here; use Eagle Eye.'],
        },
        {
          id: 'dreamcatchers.bluewater-junction',
          name: 'Bluewater junction',
          detail:
            "On the New Hanover side of the border north of the 'B' of 'Bluewater Marsh': by the road junction just past the railway.",
          spot: { place: 'bluewater-marsh', nudge: [-200, 200] },
          unlock: 'c2',
        },
        {
          id: 'dreamcatchers.emerald-station-south',
          name: 'South of Emerald Station',
          detail:
            'On a grassy hill just inside Lemoyne, west of the pig farm south of Emerald Station, past the level crossing.',
          // medium confidence: pin estimated; the pig farm is not in the gazetteer.
          spot: { place: 'emerald-station', nudge: [0, -500] },
          unlock: 'c2',
        },
        {
          id: 'dreamcatchers.lonnies-shack-north',
          name: "Lonnie's Shack",
          detail: "Just across the road north of Lonnie's Shack, north-west of the name on the map.",
          spot: { place: 'lonnies-shack', nudge: [-50, 150] },
          unlock: 'c2',
        },
      ],
    },
    {
      id: 'roanoke-and-annesburg',
      title: 'Roanoke Ridge and Annesburg',
      items: [
        {
          id: 'dreamcatchers.elysian-pool-south',
          name: 'Elysian Pool',
          detail: "Overlooking Elysian Pool from the south, east of the 'E' of 'Hanover' on the map, among thick undergrowth.",
          spot: { place: 'elysian-pool', nudge: [0, -150] },
          unlock: 'c2',
          tips: ['Finish here: the Ancient Arrowhead cave is behind the waterfall below.'],
          synergy: ['The Elysian Pool rock carving is above an overhang on the east side of the pool.'],
        },
        {
          id: 'dreamcatchers.annesburg-south-west-hill',
          name: 'Annesburg south-west hill',
          detail:
            "On the hilltop south-west of Annesburg, beside the road south of the 'S' of 'Annesburg': on the right as you ride north.",
          spot: { place: 'annesburg', nudge: [-200, -350] },
          unlock: 'c2',
        },
        {
          id: 'dreamcatchers.annesburg-ridge',
          name: 'Annesburg ridge',
          detail: "On a ridge south of the 'U' of 'Annesburg', just west of a sharp bend in the path.",
          spot: { place: 'annesburg', nudge: [-100, -200] },
          unlock: 'c2',
          tips: ['Climb the ridge if you cannot see it from the road.'],
        },
        {
          id: 'dreamcatchers.annesburg-junction',
          name: 'Annesburg junction',
          detail: "A lone tree by the road junction just above the second 'N' and the 'E' of 'Annesburg' on the map.",
          spot: { place: 'annesburg', nudge: [50, 150] },
          unlock: 'c2',
        },
        {
          id: 'dreamcatchers.deer-cottage-hillside',
          name: 'Deer Cottage hillside',
          detail: 'On the wooded hillside between the Kamassa River and Deer Cottage, north of Annesburg near a road junction.',
          spot: { place: 'annesburg', nudge: [-200, 400] },
          unlock: 'c2',
          synergy: ['The Deer Cottage rock carving is on the rocks behind the cottage.'],
        },
      ],
    },
  ],
};

export const COLLECTIBLE_SECTIONS: readonly ChecklistSection[] = [
  CIGARETTE_CARDS,
  DINOSAUR_BONES,
  ROCK_CARVINGS,
  DREAMCATCHERS,
];
