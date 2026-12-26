// Every project on the site. `size` is the real size, in metres, of the thing the project is about: the work page is sorted by it.
// bg / ink colour the project's own page. face picks its typeface (see css/faces.css).
export const PROJECTS = [
  {
    slug: 'gachibowli-stadium', group: 'web', what: 'A website for booking stadium seats', name: 'Gachibowli Stadium', short: 'Stadium', kind: 'Website', year: 2026, size: 240, sizeOf: 'the stadium, end to end',
    bg: '#1c2f8a', ink: '#ffffff', face: 'anek', live: 'https://3d-stadium-xi.vercel.app', code: 'https://github.com/SyedAmeenAli/3d-Stadium', still: 'stadium-1', film: 'stadium', depth: 'full',
    line: 'Sit in your seat before you book it.',
    intro: 'A ticket site for a real stadium in my city. You fly in from above, pick a stand, a block and a seat, then sit down and look around, by day or under floodlights.',
    made: ['Three.js', 'GSAP', 'Photos projected onto the model', 'ChatGPT for the photo plates'], note: 'Concept. Prices, blocks and tickets are samples and nothing can be bought.',
  },
  {
    slug: 'nida', group: 'web', what: 'A website for an architecture studio', name: 'Nīḍa', short: 'Nīḍa', kind: 'Website and identity', year: 2026, size: 30, sizeOf: 'Noon House, wall to wall',
    bg: '#2536d8', ink: '#ffffff', face: 'anybody', live: 'https://nida-architects.vercel.app', code: 'https://github.com/SyedAmeenAli/nida-architects', still: 'nida-2', film: 'nida', depth: 'full',
    line: 'An architecture studio that draws with shade.',
    intro: 'An imagined studio with three buildings, and three different ways to read them. One only makes sense from where you stand, one from what time it is, and one from how deep you go.',
    made: ['Blender', 'Three.js', 'Type in Telugu, Devanagari and Latin', 'ChatGPT for the photo plates'], note: 'The studio and its buildings are proposals, not built work.',
  },
  {
    slug: 'biais', group: 'web', what: 'An online clothing shop', name: 'BIAIS', short: 'Biais', kind: 'Online shop', year: 2026, size: 1.8, sizeOf: 'one person in a long coat',
    bg: '#1d0f09', ink: '#efe6da', face: 'jost', live: 'https://basis-clothing-store.vercel.app', code: 'https://github.com/SyedAmeenAli/Basis-clothing-store-', still: 'biais-1', film: 'biais', depth: 'full',
    line: 'A clothing shop that opens like a night out.',
    intro: 'Most shops open on a grid and a discount. This one opens on a film in five scenes, then walks you down a line-up of the clothes, and only then shows you the shelves.',
    made: ['HTML, CSS and JavaScript', 'ChatGPT for the campaign photos'], note: 'The label is made up. The bag and saved list stay in your browser.',
  },
  {
    slug: 'overripe', group: 'web', what: 'A restaurant website', name: 'OVERRIPE', short: 'Overripe', kind: 'Website', year: 2026, size: 0.28, sizeOf: 'a dinner plate',
    bg: '#c8d983', ink: '#270011', face: 'climate', live: 'https://overripe-food-website.vercel.app', code: 'https://github.com/SyedAmeenAli/overripe-food-website-', still: 'overripe-1', film: 'overripe', depth: 'full',
    line: 'A restaurant that serves everything at its last good minute.',
    intro: 'The kitchen changes its mind four times a day, so the website does too. It ripens as you scroll, from green at breakfast to almost black at midnight, and the lettering melts with it.',
    made: ['GSAP', 'Three.js', 'Climate Crisis, a typeface that melts', 'ChatGPT for the food photos'], note: 'The restaurant is made up. Bookings stay in your browser.',
  },
  {
    slug: 'fixwell', group: 'web', what: 'A website for a phone repair shop', name: 'Fixwell', short: 'Fixwell', kind: 'Website and booking', year: 2026, size: 0.147, sizeOf: 'a phone',
    bg: '#ff7a2b', ink: '#1f0a33', face: 'funnel', live: 'https://fixwell-repair-website.vercel.app', code: 'https://github.com/SyedAmeenAli/fixwell-repair-website', still: 'fixwell-1', film: 'fixwell', depth: 'full',
    line: 'A repair shop that shows the price before you leave home.',
    intro: 'Phone repair shops hide their prices. Fixwell takes the phone apart in front of you and puts a price on every part, for 115 phones, then books you in with five short steps.',
    made: ['Three.js', 'HTML, CSS and JavaScript'], note: 'Sample shop, sample prices. The payment step is a preview and charges nothing.',
  },
  {
    slug: 'motif', group: 'brand', brand: true, what: 'Packaging for a coffee brand', name: 'Motif', short: 'Motif', kind: 'Brand and packaging', year: 2026, size: 0.21, sizeOf: 'a bag of coffee',
    bg: '#d01245', ink: '#fff1e0', face: 'anybody', still: 'motif/row', depth: 'full', heroTone: 'k',
    line: 'One carved block, four coffees.', intro: 'A coffee brand printed with a single block of wood. Turn the block and the pattern changes, change the two inks and you’re in another country.', note: 'Motif is made up. The bags were modelled as real paper in Blender, so they crease where paper creases.', made: ['Blender'],
  },
  {
    slug: 'monas', group: 'brand', brand: true, what: 'Cake boxes for a home bakery', name: 'Mona’s Baking', short: 'Mona’s', kind: 'Brand and packaging', year: 2026, size: 0.305, sizeOf: 'a cake box',
    bg: '#f58fb0', ink: '#3f150c', face: 'special', still: 'monas/tower', depth: 'full', tone: 'k', heroTone: 'k',
    line: 'Every box is a layer of cake.', intro: 'A home bakery whose boxes are the cake. Every box is one layer, the lid is icing that ran over the edge, and a big order arrives as a tower.', note: 'This is the second version. The first was a street of little shopfronts.', made: ['Blender'],
  },
  {
    slug: 'goti', group: 'brand', brand: true, what: 'A marble soda', name: 'Goti', short: 'Goti', kind: 'Brand and packaging', year: 2026, size: 0.24, sizeOf: 'a soda bottle',
    bg: '#0a7d5a', ink: '#ffffff', face: 'special', still: 'goti/row', depth: 'full',
    line: 'Push the marble, drink the soda.', intro: 'The soda you open with your thumb. The marble that seals the bottle is also the o in the name.', note: 'Goti is made up, a practice brand. The bottles are modelled in Blender.', made: ['Blender'],
  },
  {
    slug: 'dheel', group: 'brand', brand: true, what: 'A shop for paper kites', name: 'Dheel', short: 'Dheel', kind: 'Brand', year: 2026, size: 0.9, sizeOf: 'a paper kite',
    bg: '#ff4f9a', ink: '#2a0016', face: 'special', still: 'dheel/sky', depth: 'full', tone: 'k',
    line: 'Let the string go.', intro: 'Paper kites, sold flat and flown once. The letters are folded from the same tissue as the kites, so the name can be cut out and flown too.', note: 'Dheel is made up. The kites are drawn from squares, circles and one diagonal.', made: ['Blender'],
  },
  {
    slug: 'khara', group: 'brand', brand: true, what: 'Sea salt in tins', name: 'Khara', short: 'Khara', kind: 'Brand and packaging', year: 2026, size: 0.0003, sizeOf: 'a grain of salt',
    bg: '#12324a', ink: '#f2fbff', face: 'special', still: 'khara/row', depth: 'full',
    line: 'Salt, square by square.', intro: 'Four sea salts, in tins that look like the salt fields they come from. The name is built the way salt grows, one cube at a time.', note: 'Khara is made up, and so are the flavours.', made: ['Blender'],
  },
  {
    slug: 'tilli', group: 'brand', brand: true, what: 'Matchboxes worth keeping', name: 'Tilli', short: 'Tilli', kind: 'Brand and illustration', year: 2026, size: 0.055, sizeOf: 'a matchbox',
    bg: '#ffd400', ink: '#231400', face: 'special', still: 'tilli/table', depth: 'full', tone: 'k', heroTone: 'k',
    line: 'Five letters, five matches.', intro: 'A set of matchboxes drawn with one shape. The flame on the label is also the peacock’s feathers, the lotus and the sun.', note: 'Tilli is made up. Please don’t play with real ones.', made: ['Blender'],
  },
  {
    slug: 'aqarati', group: 'app', what: 'A property app for Oman', name: 'Aqarati', short: 'Aqarati', kind: 'App', year: 2026, size: 18, sizeOf: 'a family house in Muscat',
    bg: '#825c3f', ink: '#fbf4ea', face: 'special', live: 'https://aqarati-final-ui-ux.vercel.app', code: 'https://github.com/SyedAmeenAli/Aqarati-Final-UI-UX', still: 'aqarati/home', depth: 'full',
    line: 'Buy it, rent it or build it, with people who’ve been checked.', intro: 'An app for finding a home in Oman, and for everyone who helps you get one: brokers, architects, builders, designers and the person who fixes the tap. It works in English and Arabic, by day and by night.',
    made: ['Flutter', 'English and Arabic', 'Light and dark'], note: 'A working front end. The listings, prices and phone numbers in it are samples.',
  },
  {
    slug: 'laundrygo', group: 'app', what: 'An app that collects your laundry', name: 'LaundryGo', short: 'LaundryGo', kind: 'App', year: 2026, size: 0.45, sizeOf: 'a laundry basket',
    bg: '#c62828', ink: '#fbf3e6', face: 'special', still: 'laundrygo-1', depth: 'mid',
    line: 'Laundry, collected and brought back.',
    intro: 'A pickup and delivery app for laundry in Oman, from the first screen to live order tracking.',
    made: ['Flutter'],
  },
  {
    slug: 'atlas', group: 'app', what: 'A design library with its own studios', name: 'Amelio Atlas', short: 'Atlas', kind: 'Web app', year: 2026, size: 0.012, sizeOf: 'a letter on a page',
    bg: '#f7c93b', ink: '#111111', face: 'archivo', live: 'https://amelio-atlas.vercel.app', code: 'https://github.com/SyedAmeenAli/Amelio-Atlas', still: 'atlas/home', film: 'atlas', depth: 'full',
    line: 'Everything I reach for when I design, in one place.',
    intro: 'I made my own design library and put it online for free. You can read whole design books, look up colours and fonts, copy 331 working effects, and make logos, posters and app screens in its studios.',
    made: ['React and TypeScript', 'Three.js for the 3D shapes', 'No account, your work is saved in your browser'], note: 'Public beta. Free to use.',
  },
  // lighter entries: on the work page only, straight to the live site
  { slug: 'veyra', group: 'web', what: 'A website for one house', name: 'Veyra Habitat', kind: 'Website', year: 2026, size: 22, sizeOf: 'a private house', bg: '#2a221c', ink: '#fff', live: 'https://veyra-habitat.vercel.app', still: 'veyra-1', line: 'A house shown the way you would walk through it.' },
  { slug: 'afterhours', group: 'web', what: 'A website for a design studio', name: 'Afterhours', kind: 'Website', year: 2026, size: 0.0008, sizeOf: 'one dot of a halftone', bg: '#0a0a0a', ink: '#fff', live: 'https://afterhours-new.vercel.app', still: 'afterhours-1', line: 'A studio site in the dark. Your cursor is the light switch.' },
];

export const REDESIGNS = [
  { slug: 'spotify', name: 'Spotify', bg: '#1ed760', ink: '#0b0b0b', size: 0.0105, group: 're', what: 'Redesigned, with less scrolling and a timer', line: 'Say how long you have, and the music ends on time.', idea: 'Time' },
  { slug: 'pinterest', name: 'Pinterest', bg: '#e60023', ink: '#ffffff', size: 0.0104, group: 're', what: 'Redesigned, so you can say what you like', line: 'A wall of pictures that goes on in every direction.', idea: 'Likeness' },
  { slug: 'facebook', name: 'Facebook', bg: '#0866ff', ink: '#ffffff', size: 0.0103, group: 're', what: 'Redesigned, with an end to the feed', line: 'A book of faces. When you’ve heard from everyone, it stops.', idea: 'Closeness' },
  { slug: 'youtube', name: 'YouTube', bg: '#d8002b', ink: '#ffffff', size: 0.0102, group: 're', what: 'Redesigned, so nothing plays by itself', line: 'Drag the film itself, and pick how many Shorts you get.', idea: 'Choice' },
  { slug: 'whatsapp', name: 'WhatsApp', bg: '#25d366', ink: '#08170e', size: 0.0101, group: 're', what: 'Redesigned, around who’s waiting for you', line: '143 messages, sorted into the one you have to answer.', idea: 'Answers' },
];

export const fmtSize = (m) => m >= 1 ? `${+m.toFixed(m >= 10 ? 0 : 1)} m` : m >= 0.1 ? `${Math.round(m * 100)} cm` : m >= 0.001 ? `${+(m * 1000).toFixed(m < 0.01 ? 0 : 0)} mm` : `${+(m * 1000).toFixed(1)} mm`;

// the order the projects are shown in
const ALLOW = (k) => PROJECTS.some((p) => p.slug === k) || REDESIGNS.some((r) => r.slug === k);
export const ORDER = ['gachibowli-stadium', 'monas', 'overripe', 'goti', 'motif', 'atlas', 'dheel', 'biais', 'fixwell', 'tilli', 'nida', 'aqarati', 'khara', 'laundrygo', 'spotify', 'pinterest', 'facebook', 'youtube', 'whatsapp', 'afterhours', 'veyra'].filter((k) => ALLOW(k));
