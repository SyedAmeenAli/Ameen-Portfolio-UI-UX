// The brands: what each page says and shows. kind of block, then its words and pictures.
// idea = pencil drawing of where the mark came from, lines = construction lines. Same units as the mark in marks.mjs.
const P = (...d) => d.map((q) => `<path d="${q}"/>`).join(''), C = (...c) => c.map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}"/>`).join(''), L = (...l) => l.map(([a, b, c, d]) => `<line x1="${a}" y1="${b}" x2="${c}" y2="${d}"/>`).join('');
const range = (n, f) => Array.from({ length: n }, (_, i) => f(i));
export const SKETCH = {
  goti: { idea: P('M170 -34V-8C170 14 140 34 140 86C140 134 168 152 166 190V250', 'M242 -34V-8C242 14 272 34 272 86C272 134 244 152 246 190V250', 'M160 -34H252', 'M160 -20H252', 'M150 60C170 74 242 74 262 60', 'M166 190C120 214 104 232 102 252M246 190C292 214 308 232 310 252', 'M176 -8C190 -2 222 -2 236 -8') + C([206, 104, 44]), lines: C([74, 86, 60], [206, 86, 60]) + L([-20, 26, 460, 26], [-20, 146, 460, 146], [-20, 206, 460, 206], [118, -40, 118, 250], [310, -40, 310, 250], [412, -40, 412, 250], [74, -30, 74, 240], [206, -30, 206, 240]) },
  dheel: { idea: P('M310 -34L454 106L310 246L166 106Z', 'M310 -34V246', 'M166 106C230 10 390 10 454 106', 'M310 246L290 280M310 246L332 280', 'M310 120C380 190 470 210 640 236', 'M288 96L310 120L332 96'), lines: L(...range(9, (i) => [-60 + i * 80, 230, 190 + i * 80, -20]), ...range(9, (i) => [-60 + i * 80, -20, 190 + i * 80, 230]), [-20, 80, 640, 80], [-20, 180, 640, 180], [-20, 130, 640, 130]) },
  khara: { idea: P('M-2 9C4 8.2 9 9.4 14 8.6S22 9 27 8.4', 'M-2 -2.4C5 -3 12 -2 27 -2.8', ...range(8, (i) => `M${-1 + i * 3.7} ${-2.6 + (i % 2) * .2}C${-.8 + i * 3.7} 1 ${-1.3 + i * 3.7} 5 ${-.9 + i * 3.7} 8.8`), 'M-2 1.2C6 .8 14 1.6 27 .9', 'M-2 5C6 5.5 15 4.6 27 5.2', 'M9 -1.8L6 7.6M5.2 7.2L7 8', 'M10.2 -2.2A.5 .5 0 1 0 10.2 -2.3'), lines: L(...range(25, (i) => [i, -1, i, 8]), ...range(8, (i) => [-1, i, 25, i])) },
  tilli: { idea: P('M36 60L196 26L330 74L330 160L168 204L36 146Z', 'M36 60L168 108L330 74M168 108V204', 'M60 70L64 60M84 78L88 68M108 86L112 76M132 94L136 84', 'M196 150L352 40', 'M352 40C334 34 338 8 356 -14C362 4 386 10 376 30C370 40 360 42 352 40'), lines: L([-20, -10, 360, -10], [-20, 72, 360, 72], [-20, 100, 360, 100], [-20, 210, 360, 210], [48, -40, 48, 230], [138, -40, 138, 230], [200, -40, 200, 230], [254, -40, 254, 230], [312, -40, 312, 230]) },
  monas: { idea: P('M-40 -60C10 -120 120 -130 190 -104L18 0L6 14Z', 'M18 0L-4 -8M30 -34L58 -6', 'M190 -104C214 -120 236 -96 214 -80C196 -70 180 -80 190 -104', 'M60 -112C70 -84 60 -52 40 -14M120 -122C124 -90 100 -58 58 -24', 'M-10 160C100 190 420 190 560 150', 'M-10 160C-30 130 -20 120 4 124M560 150C584 128 570 112 548 118'), lines: L([-90, 100, 600, 100], [-90, 4, 600, 4], ...range(8, (i) => [-40 + i * 84, 150, 10 + i * 84, -70])) + C([208, 54, 52], [416, 48, 52]) },
  motif: { idea: P('M12 12C40 -10 96 -2 104 44S72 116 34 96S-14 40 12 12Z', 'M14 18C46 34 30 66 58 74S90 86 92 88', 'M-22 -22H122V122H-22Z', 'M122 -22L140 -8V134L122 122M-22 122L-4 136H140') , lines: L([-20, -20, 120, 120], [0, -26, 0, 126], [100, -26, 100, 126], [-26, 0, 126, 0], [-26, 100, 126, 100]) + C([0, 100, 100], [100, 0, 100], [100, 0, 24], [0, 100, 24]) },
};
export const BRANDS = {
  goti: { edge: 'fizz', blocks: [
    ['full', 'goti/row', 'Four flavours, one white ink, printed straight onto the glass.'],
    ['say', 'You open it by pushing the glass in', 'Marble soda has no cap. The fizz itself holds a marble against the neck, and you push it down with your thumb to drink. Goti is the word for that marble, so I didn’t need to look for a logo. It was already stuck in the bottle.'],
    ['sketch', 'goti', 'The o is the marble', 'Every curve comes from one circle. The g and the t are bent from the same glass as the neck, and the dot on the i is the marble once it has dropped.'],
    ['split', 'goti/cold', 'Cold, wet and readable', 'White on coloured glass is the hardest thing to read when the bottle is sweating. So the letters are as thick as a finger, the flavour is said once, and there’s nothing else on the front.', [['Kala khatta', '#4a0d4f'], ['Nimbu', '#3f7d00'], ['Santra', '#d23c00'], ['Gulab', '#c40d45']]],
  ] },
  dheel: { edge: 'fold', blocks: [
    ['full', 'dheel/sky', 'Every kite is made from two sheets of tissue and one cut.'],
    ['say', 'Dheel means let the string go', 'It’s what you shout when somebody should stop pulling and give the kite some slack. The brand does the same. There’s no fixed logo colour and no fixed kite. There’s one square, one fold, and whatever paper is on the table.'],
    ['sketch', 'dheel', 'Folded, not drawn', 'Each letter is a strip of kite paper folded at 45 degrees. Where the paper overlaps it gets darker, the way tissue does when you hold it up to the sun.'],
    ['kites', 'Nine kites to start with', 'Point at one to pull it down, or tap it.'],
    ['full', 'dheel/wall', 'How they hang in the shop, edge to edge, so nothing tears.'],
  ] },
  khara: { edge: 'steps', blocks: [
    ['full', 'khara/row', 'Four tins. The colours are salt pans seen from a plane.'],
    ['say', 'Salt dries in squares', 'From above, a salt field looks like a page of colour swatches: green where the water is young, pink where it’s strong, white where it’s done. Zoom in and one grain of salt is a cube. The big picture and the small one are the same shape.'],
    ['sketch', 'khara', 'One crystal at a time', 'The word is built from a single square, twenty-four across and seven down. That means it can be printed, stitched, tiled on a floor or poured.'],
    ['tins', 'Four salts', 'The tin tells you the taste before you read it.', [['plain', 'Plain', 'Sun dried'], ['mirchi', 'Mirchi', 'With red chilli'], ['smoke', 'Smoke', 'Smoked over coconut'], ['nimbu', 'Nimbu', 'With dried lime']]],
    ['split', 'khara/tin', 'White where it matters', 'Busy patterns eat words. The band and the foot of the tin stay plain white, so the name and the flavour never have to fight the squares.', [['Deep water', '#0f5c73'], ['Young water', '#7cc4c4'], ['Chilli', '#e0304a'], ['Dried lime', '#b9d236']]],
  ] },
  tilli: { edge: 'saw', blocks: [
    ['full', 'tilli/table', 'Forty matches in each, and one label for every mood.'],
    ['say', 'The smallest poster in the house', 'A matchbox label gets five centimetres to make you pick it up. Everybody has one in the kitchen and nobody looks at it. Tilli is a set you’d keep after the matches are gone.'],
    ['sketch', 'tilli', 'Five letters, five matches', 'T, i, l, l, i. Every letter in the word is already a stick, so all it needed was the heads.'],
    ['labels', 'One flame, four pictures', 'The peacock’s tail, the lotus petals, the rooster’s feathers and the sun’s rays are all the same flame, turned round.', [['mor', 'Peacock'], ['kamal', 'Lotus'], ['murga', 'Rooster'], ['suraj', 'Sun']]],
    ['split', 'tilli/open', 'It says how many', 'A box, a drawing, a name, and the number of matches inside. The heads change colour with the label, so an open box still looks like itself.', [['Peacock', '#0a4fd6'], ['Lotus', '#ff5f8f'], ['Rooster', '#ffc400'], ['Sun', '#e2231a']]],
  ] },
  monas: { edge: 'drip', blocks: [
    ['say', 'What if the box was the cake?', 'Cake boxes hide the best thing in the shop. So each of Mona’s boxes is one layer of cake: a sponge base, a line of cream, and a lid cut like icing that ran over the edge. Order four and they stack into a celebration.'],
    ['toy', 'toy', 'Stack your own', 'Add boxes, then give the tower a shove. It holds eight.'],
    ['sketch', 'monas', 'Piped, not typed', 'The name is drawn like icing, the way you’d write it with a piping bag. On the lid it’s raised, so you can feel it.'],
    ['duo', 'monas/drip', 'monas/bag', 'The lid drips by a different amount all the way round. The bag is the same cake, taller.'],
    ['full', 'monas/slices', 'One slice each. Eight different slices close up into one round cake.'],
    ['split', 'monas/cupcakes', 'Seven to a box', 'The cupcake box is a lower layer with a wider lid. The message on the cream line changes with the order: how many it feeds, or who it’s for.', [['Cream', '#fff3ea'], ['Chocolate', '#3f150c'], ['Cherry', '#cf0f28'], ['Pistachio', '#8fb84e']]],
    ['say', 'Before it’s printed', 'These are drawn in 3D to real sizes, from 13 to 30 cm across. Round boxes cost more than folded ones, so the first job is to sit with a box maker, get a price, and see which layers are worth it.'],
  ] },
  motif: { edge: 'print', blocks: [
    ['say', 'One block of wood, four coffees', 'Block printers in India get a whole wall of patterns out of one piece of carved wood, just by turning it. I drew one coffee bean into a square block and did the same. Two inks go down, and where they cross you get a third colour for free.'],
    ['toy', 'toy', 'Print your own', 'Tap a square to turn the block. The bag prints as you go, and you can drag it round.'],
    ['full', 'motif/block', 'The block for the bean, the block for the rings, and one printed sheet.'],
    ['sketch', 'motif', 'A bean that fits a corner', 'The two outer curves are quarter circles, so the shape always meets its neighbour. The small corner pieces join up into dots wherever four blocks meet.'],
    ['duo', 'motif/huila', 'motif/cups', 'The label is one plain sticker, so every bag can be printed first and named later. The cups use the same sheets.'],
    ['full', 'motif/line', 'Sidama, Coorg, Huila and Night. Same block, turned four different ways.'],
    ['say', 'Why the prints aren’t perfect', 'Each press is a hair off, and the ink misses in places. I kept that. A pattern this regular looks like wallpaper when it’s exact, and like somebody made it when it isn’t.'],
  ] },
};
