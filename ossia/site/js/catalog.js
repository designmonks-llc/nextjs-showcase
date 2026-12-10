// OSSIA — one catalogue for the landing page and the piece pages (piece.html?id=…)

// Hero bundle: one product per bracelet, keyed as the deck names them (type-finish, or type alone)
export const HERO = {
  stazione: { name: 'Stazione cable', mat: 'Sterling · Sky enamel · Topaz', desc: 'A fine cable of sky enamel and sterling, with one oval topaz in a pavé halo.', price: '€ 1,180' },
  'eternita-single': { name: 'Eternità bangle', mat: 'Sterling · White sapphire', desc: 'A fine sterling bangle set all the way round with ninety-six white sapphires.', price: '€ 960' },
  'eternita-double': { name: 'Eternità doppia', mat: 'Sterling · White sapphire', desc: 'Two rows of pavé on one bangle, so the light never runs out.', price: '€ 1,420' },
  'corda-pearl': { name: 'Corda perla', mat: 'Pearl lacquer', desc: 'Three strands of white pearl lacquer, twisted into one soft rope.', price: '€ 640' },
  'corda-sterling': { name: 'Corda argento', mat: '925 sterling', desc: 'The same three-strand rope, cast whole in polished sterling.', price: '€ 720' },
  'liscio-sterling': { name: 'Liscio bangle', mat: '925 sterling', desc: 'A plain, high-polish bangle — the one every stack begins with.', price: '€ 380' },
  'liscio-narrow': { name: 'Liscio sottile', mat: '925 sterling', desc: 'The plain bangle in half the width, made to sit between others.', price: '€ 290' },
  'perla-pearl': { name: 'Perla strand', mat: 'Freshwater pearls · Sterling', desc: 'Forty white freshwater pearls on a fine sterling wire.', price: '€ 560' },
  'perla-seed': { name: 'Perla seme', mat: 'Seed pearls · Sterling', desc: 'Sixty seed pearls strung close, for a finer, quieter line.', price: '€ 460' },
  'cavo-sky': { name: 'Cavo cielo', mat: 'Sterling · Sky enamel', desc: 'Sky-blue enamel twisted with sterling into a two-colour cable.', price: '€ 740' },
  'cavo-fine': { name: 'Cavo sottile', mat: 'Sterling · Sky enamel', desc: 'The two-colour cable drawn finer, for wearing three at a time.', price: '€ 520' },
  'sfere-argento': { name: 'Sfere argento', mat: '925 sterling', desc: 'Polished sterling beads strung close, so it moves like a single line.', price: '€ 420' },
  arlecchino: { name: 'Arlecchino band', mat: '925 sterling', desc: 'A wide band cut by hand into harlequin facets that turn the light.', price: '€ 890' },
  molla: { name: 'Molla bangle', mat: '925 sterling', desc: 'A fine sterling wire coiled close round a core, supple as a spring.', price: '€ 680' },
  'fascia-cielo': { name: 'Fascia cielo', mat: 'Sky enamel · Sterling · Pavé', desc: 'Sky enamel between sterling rails, a pavé line along one edge and a box clasp.', price: '€ 1,060' },
  incisa: { name: 'Incisa bangle', mat: '925 sterling', desc: 'Sterling chased by hand with acanthus scrolls, finished with beaded edges.', price: '€ 690' },
};

// Story chapters: each close-up belongs to one piece
export const CHAPTERS = [
  { id: 'catena', model: ['catena', 'sterling'], title: 'Catena — Links cast whole', desc: 'Silver curb links, each cast in one piece and polished inside and out, so the chain lies flat against the wrist.', cat: 'Collection', date: 'Bracelets',
    name: 'Catena bracelet', mat: '925 sterling', price: '€ 780', img: 'assets/img/story/01-curb-wrist.jpg', pos: '50% 34%',
    long: 'Three rows of curb links, cast whole rather than soldered, then tumbled for two days and polished by hand. The chain is heavy enough to stay where it falls and flat enough to sit under a cuff.',
    specs: [['Metal', 'Recycled 925 sterling'], ['Width', '18 mm'], ['Length', '17, 18 or 19 cm'], ['Clasp', 'Hidden box clasp'], ['Made in', 'Milano']] },
  { id: 'solitario', model: ['solitario', 'white'], title: 'Solitario — A single stone', desc: 'One brilliant, held by a bezel cut from solid white gold — nothing between the stone and the light.', cat: 'Limited edition', date: '30 pieces',
    name: 'Solitario ring', mat: '18k white gold · Diamond', price: '€ 4,200', img: 'assets/img/story/02-solitaire.jpg', pos: '50% 50%',
    long: 'A single round brilliant of 0.7 ct, held in a bezel turned from solid white gold so that no claw crosses the stone. Thirty are made, each numbered inside the band.',
    specs: [['Metal', '18k white gold'], ['Stone', '0.7 ct round brilliant, F/VS1'], ['Band', '2.4 mm'], ['Edition', '30 numbered pieces'], ['Made in', 'Milano']] },
  { id: 'sera', model: ['sigillo', 'silver'], title: 'Sera — An evening of hands', desc: 'For one night in Brera, rings are shown the way they are worn: on hands, in the dark, by a single lamp.', cat: 'Event · Milano', date: '14 — 16 Nov',
    name: 'Sera signet', mat: 'Oxidised sterling · Onyx', price: '€ 960', img: 'assets/img/story/03-hand-rings.jpg', pos: '50% 70%',
    long: 'The ring from the evening in Brera: a heavy signet in oxidised sterling, set with a flat-cut onyx that reads almost black until it meets the lamp.',
    specs: [['Metal', 'Oxidised 925 sterling'], ['Stone', 'Flat-cut black onyx'], ['Face', '14 × 12 mm'], ['Sizes', 'IT 10 — 24'], ['Made in', 'Milano']] },
  { id: 'pietra', model: ['studs', 'white'], title: 'Pietra — Stones on coal', desc: 'Princess-cut diamonds, photographed where all carbon begins: on raw coal, in the last of the light.', cat: 'Campaign', date: 'Atelier, 2026',
    name: 'Pietra studs', mat: '18k white gold · Diamonds', price: '€ 3,600', img: 'assets/img/story/04-stones-coal.jpg', pos: '50% 50%',
    long: 'A pair of princess-cut diamonds in four-claw settings, low enough to sit close to the ear. Sold as a pair, with a certificate for each stone.',
    specs: [['Metal', '18k white gold'], ['Stones', '2 × 0.5 ct princess cut'], ['Setting', 'Four claws'], ['Back', 'Screw back'], ['Made in', 'Milano']] },
  { id: 'foglia', model: ['foglia', 'sterling'], title: 'Foglia — The everyday bangle', desc: 'A plain band worn every day, beside the rings it was made to sit with.', cat: 'Collection', date: 'Everyday',
    name: 'Foglia bangle', mat: '925 sterling', price: '€ 420', img: 'assets/img/story/05-bangle-leaf.jpg', pos: '50% 80%',
    long: 'A plain, rounded bangle with a slight twist in its line, so it sits flat against the wrist bone. Made to be worn every day and never taken off.',
    specs: [['Metal', 'Recycled 925 sterling'], ['Profile', 'Rounded, 6 mm'], ['Inner diameter', '58, 62 or 65 mm'], ['Finish', 'High polish'], ['Made in', 'Milano']] },
  { id: 'riflesso', model: ['riflesso', 'rose'], title: 'Riflesso — Rose gold and pavé', desc: 'One diamond in a square, mirror-cut setting, on a double band of rose gold with a single line of pavé.', cat: 'Limited edition', date: '12 pieces',
    name: 'Riflesso ring', mat: '18k rose gold · Diamonds', price: '€ 2,450', img: 'assets/img/story/06-rose-ring.jpg', pos: '50% 50%',
    long: 'A double band in rose gold: one plain, one set with a single line of pavé, meeting at a square, mirror-cut setting that makes one diamond read as four.',
    specs: [['Metal', '18k rose gold'], ['Stones', '0.25 ct centre, 0.12 ct pavé'], ['Band', '2 × 1.6 mm'], ['Edition', '12 numbered pieces'], ['Made in', 'Milano']] },
];

// Everyday: pieces hung on the three cords
export const EVERYDAY = [
  { id: 'costa', type: 'costa', finish: 'gold', name: 'Costa bangle', mat: '18k vermeil', price: '€ 820', cord: 0, desc: 'Rolled gold ribs that catch the light at every turn of the wrist.' },
  { id: 'lacrima', type: 'lacrima', finish: 'gold', name: 'Lacrima ring', mat: 'Gold vermeil', price: '€ 290', cord: 0, desc: 'A bypass wrap that ends in two teardrops, one resting on the other.' },
  { id: 'perle', type: 'perle', finish: 'gold', name: 'Perle strand', mat: 'Pearls · gold', price: '€ 560', cord: 0, desc: 'Forty-four freshwater pearls on a fine gold cord.' },
  { id: 'doppio', type: 'doppio', finish: 'silver', name: 'Doppio argento', mat: '925 sterling', price: '€ 420', cord: 0, desc: 'One polished wire that circles the wrist twice and closes on itself.' },
  { id: 'fascia', type: 'band', finish: 'ivory', name: 'Fascia ring', mat: 'Ivory lacquer', price: '€ 380', cord: 1, desc: 'A flat band in glossy ivory lacquer over a sterling core.' },
  { id: 'sfere', type: 'sfere', finish: 'gold', name: 'Sfere bracelet', mat: '18k vermeil', price: '€ 520', cord: 1, desc: 'Polished gold beads strung close, so it moves like a single line.' },
  { id: 'incisa', type: 'incisa', finish: 'silver', name: 'Incisa bangle', mat: '925 sterling', price: '€ 690', cord: 1, desc: 'Sterling chased by hand with acanthus scrolls, finished with beaded edges.' },
  { id: 'marea', type: 'marea', finish: 'gold', name: 'Marea bangle', mat: '18k vermeil', price: '€ 640', cord: 1, desc: 'A molten bangle that swells into a single smooth dome.' },
  { id: 'treccia', type: 'treccia', finish: 'silver', name: 'Treccia cuff', mat: '925 sterling', price: '€ 520', cord: 2, desc: 'Herringbone plates woven flat into a supple cuff.' },
  { id: 'cupola', type: 'dome', finish: 'gold', name: 'Cupola bangle', mat: '18k vermeil', price: '€ 560', cord: 2, desc: 'A chunky domed bangle, heavy in the hand and soft at the edges.' },
  { id: 'arlecchino', type: 'arlecchino', finish: 'sterling', name: 'Arlecchino band', mat: '925 sterling', price: '€ 890', cord: 2, desc: 'A wide band cut by hand into harlequin facets that turn the light.' },
  { id: 'fascia-cielo', type: 'fascia-cielo', finish: 'sky', name: 'Fascia cielo', mat: 'Sky enamel · pavé', price: '€ 1,060', cord: 2, desc: 'Sky enamel between sterling rails, a pavé line along one edge and a box clasp.' },
];

const everydaySpecs = (p) => [
  ['Material', p.mat], ['Inner diameter', '58, 62 or 65 mm'], ['Finish', 'Hand polished'], ['Care', 'Polished free, for life'], ['Made in', 'Milano'],
];

// extra camera angles generated from each photograph (assets/img/products/angles/<id>-<n>.jpg)
const ANGLES = { arlecchino: 3, catena: 1, 'cavo-fine': 3, 'cavo-sky': 1, 'corda-pearl': 2, 'corda-sterling': 3, 'eternita-double': 3, 'eternita-single': 3, 'fascia-cielo': 3, incisa: 3, 'liscio-narrow': 3, 'liscio-sterling': 3, molla: 3, 'perla-pearl': 2, 'perla-seed': 3, 'sfere-argento': 3, solitario: 2, stazione: 3 };

// the photographs a piece page shows: the main shot, its other angles, then a close detail of the main shot
function gallery(id, img, pos) {
  const views = [{ src: img, pos, label: 'Front' }];
  for (let n = 1; n <= (ANGLES[id] || 0); n++) views.push({ src: `assets/img/products/angles/${id}-${n}.jpg`, label: `Angle ${n}` });
  views.push({ src: img, pos, zoom: 1.9, label: 'Detail' });
  if (!ANGLES[id]) views.push({ src: img, pos, zoom: 2.6, focus: '62% 42%', label: 'Close' });
  return views;
}

export const pieceUrl = (id) => `piece.html?id=${encodeURIComponent(id)}`;

// the 3D model behind each collection piece, as the hero deck builds it
const HERO_MODEL = {
  stazione: ['stazione', 'sterling'], 'eternita-single': ['eternita', 'single'], 'eternita-double': ['eternita', 'double'],
  'corda-pearl': ['corda', 'pearl'], 'corda-sterling': ['corda', 'sterling'], 'liscio-sterling': ['liscio', 'sterling'], 'liscio-narrow': ['liscio', 'narrow'],
  'perla-pearl': ['perla', 'pearl'], 'perla-seed': ['perla', 'seed'], 'cavo-sky': ['cavo', 'sky'], 'cavo-fine': ['cavo', 'fine'],
  'sfere-argento': ['sfere-argento', 'sterling'], arlecchino: ['arlecchino', 'sterling'], molla: ['molla', 'sterling'],
  'fascia-cielo': ['fascia-cielo', 'sky'], incisa: ['incisa', 'sterling'],
};

/* sizes: every piece comes in up to three, and only the ones in stock are shown */
const SIZES = {
  bangle: [['S', 'Small', '58 mm', 0.94], ['M', 'Medium', '62 mm', 1], ['L', 'Large', '65 mm', 1.05]],
  chain: [['S', 'Small', '17 cm', 0.95], ['M', 'Medium', '18 cm', 1], ['L', 'Large', '19 cm', 1.05]],
  ring: [['S', 'Small', 'IT 10', 0.93], ['M', 'Medium', 'IT 14', 1], ['L', 'Large', 'IT 18', 1.07]],
  studs: [['O', 'One size', '6 mm', 1]],
};
const RINGS = ['solitario', 'sigillo', 'riflesso', 'lacrima', 'band'];
const SOLD_OUT = { solitario: ['L'], riflesso: ['S'], stazione: ['L'], 'eternita-double': ['L'], lacrima: ['L'], 'fascia-cielo': ['S'], catena: ['L'] };

/* finishes: three or four colours of the same piece, by what it is made of */
const PALETTES = {
  silver: { title: 'Metal', options: [['sterling', 'Sterling silver', '#c9cdd3', 0, 'Silver'], ['yellow', 'Yellow gold vermeil', '#d8a64f', 160, 'Yellow'], ['rose', 'Rose gold vermeil', '#d19781', 160, 'Rose'], ['black', 'Black rhodium', '#34353a', 90, 'Black']] },
  gold: { title: 'Metal', options: [['white', '18k white gold', '#dcdcd6', 0, 'White'], ['yellow', '18k yellow gold', '#d8a64f', 0, 'Yellow'], ['rose', '18k rose gold', '#d19781', 0, 'Rose']] },
  pearl: { title: 'Pearl', options: [['pearl-white', 'White', '#ebe6dc', 0], ['pearl-champagne', 'Champagne', '#e2c79c', 60], ['pearl-grey', 'Tahitian grey', '#7d8089', 140, 'Grey'], ['pearl-blush', 'Blush', '#f0cdc8', 60]] },
  enamel: { title: 'Enamel', options: [['sky', 'Cielo', '#3f7cc8', 0], ['onyx', 'Notte', '#0e0e10', 0], ['ivory', 'Avorio', '#eee4d2', 0], ['salvia', 'Salvia', '#8cc4a8', 0]] },
};
const PEARLS = ['corda-pearl', 'perla-pearl', 'perla-seed', 'perle'];
const ENAMELS = ['stazione', 'cavo-sky', 'cavo-fine', 'fascia-cielo', 'fascia'];

function look(id, mat, finish) {
  if (PEARLS.includes(id)) return { family: 'pearl', palette: PALETTES.pearl, colour: 'pearl-white' };
  if (ENAMELS.includes(id)) return { family: 'enamel', palette: PALETTES.enamel, colour: finish === 'ivory' ? 'ivory' : 'sky' };
  if (/18k (white|rose)/i.test(mat)) return { family: 'metal', palette: PALETTES.gold, colour: /rose/i.test(mat) ? 'rose' : 'white' };
  const colour = /vermeil/i.test(mat) || finish === 'gold' ? 'yellow' : /oxidised/i.test(mat) ? 'black' : 'sterling';
  return { family: 'metal', palette: PALETTES.silver, colour };
}

function fit(id, type) {
  const set = type === 'studs' ? SIZES.studs : type === 'catena' ? SIZES.chain : RINGS.includes(type) ? SIZES.ring : SIZES.bangle;
  const out = SOLD_OUT[id] || [];
  const all = set.map(([key, label, dim, ratio]) => ({ key, label, dim, ratio }));
  return { sizes: all.filter((z) => !out.includes(z.key)), soldOut: all.filter((z) => out.includes(z.key)) };
}

export const euro = (n) => `€ ${n.toLocaleString('en-US')}`;
const amount = (price) => Number(price.replace(/[^\d]/g, ''));

// everything a piece page needs, whichever section the piece came from
export function findPiece(id) {
  let p = null;
  if (HERO[id]) {
    const keys = Object.keys(HERO), h = HERO[id];
    const img = `assets/img/products/${id}.jpg`;
    p = { ...h, id, from: 'Collection', n: keys.indexOf(id) + 1, of: keys.length, img, views: gallery(id, img), model: HERO_MODEL[id],
      long: `Made by hand in our Milano atelier, in one inner diameter so it stacks with every other piece in the bundle.`,
      specs: [['Material', h.mat], ['Inner diameter', '58, 62 or 65 mm'], ['Finish', 'Hand polished'], ['Care', 'Polished free, for life'], ['Made in', 'Milano']] };
  }
  const i = CHAPTERS.findIndex((c) => c.id === id);
  if (!p && i >= 0) { const c = CHAPTERS[i]; p = { ...c, from: 'Stories', n: i + 1, of: CHAPTERS.length, views: gallery(c.id, c.img, c.pos) }; }
  const j = EVERYDAY.findIndex((e) => e.id === id);
  if (!p && j >= 0) {
    const e = EVERYDAY[j];
    p = { ...e, from: 'Everyday', n: j + 1, of: EVERYDAY.length, views: [], model: [e.type, e.finish], long: 'Cast and finished by hand in our Milano atelier, in one inner diameter so it stacks with every other Ossia piece.', specs: everydaySpecs(e) };
  }
  if (!p) return null;
  const [type, finish] = p.model;
  return { ...p, type, finish, base: amount(p.price), views: p.views.filter((v) => !v.zoom), ...look(id, p.mat, finish), ...fit(id, type) };
}

// a few other pieces to suggest at the foot of a page
export function related(id, count = 3) {
  const all = [...Object.entries(HERO).map(([k, h]) => ({ ...h, id: k, kind: 'photo', img: `assets/img/products/${k}.jpg` })), ...CHAPTERS.map((c) => ({ ...c, kind: 'photo' })), ...EVERYDAY.map((p) => ({ ...p, kind: '3d' }))].filter((p) => p.id !== id);
  const start = Math.abs([...id].reduce((h, ch) => h * 31 + ch.charCodeAt(0), 7)) % all.length;
  return Array.from({ length: count }, (_, k) => all[(start + k * 5) % all.length]);
}
