// Every coffee on the site comes from this file. Prices are in US cents.
// `stop` is the minute the roast ends, "m:ss". It sets the order on the shelf,
// the bean color, the width of the type on the bag and the slider in the hero.
export const coffees = [
  {
    slug: 'hambela', name: 'Hambela', country: 'Ethiopia', region: 'Guji', stop: '9:50', price: 2100,
    bag: '#F3A765', ink: '#3A1A0C', notes: ['jasmine', 'lemon', 'apricot'], best: ['filter'],
    variety: 'Mixed local varieties', process: 'Washed', altitude: '2,100 m', harvest: 'December 2025',
    guide: 'pour-over',
    about: 'The lightest thing we roast. It smells like jasmine before you pour the water, then drinks more like lemon tea than like most coffee. We stop it less than a minute after first crack, because any longer and the flowers go first.',
    producer: 'Around 300 families grow this on small plots and bring ripe cherry to a shared washing station, where it is fermented under water for two days and dried on raised beds.',
  },
  {
    slug: 'gatura', name: 'Gatura', country: 'Kenya', region: 'Nyeri', stop: '10:05', price: 2300,
    bag: '#54264F', ink: '#FBE3EF', notes: ['blackcurrant', 'grapefruit', 'brown sugar'], best: ['filter'],
    variety: 'SL28, SL34', process: 'Washed', altitude: '1,800 m', harvest: 'January 2026',
    guide: 'pour-over',
    about: 'Sharp, sweet and loud. The blackcurrant is obvious from the first sip and gets stronger as the cup cools, so make a big one and take your time.',
    producer: 'Bought through a farmers’ cooperative. The coffee is fermented, washed, then soaked in clean water overnight, which is where a lot of its clarity comes from.',
  },
  {
    slug: 'el-mirto', name: 'El Mirto', country: 'Colombia', region: 'Huila', stop: '10:15', price: 2000,
    bag: '#DC4A63', ink: '#FFF3EF', notes: ['red apple', 'hibiscus', 'cane sugar'], best: ['filter', 'espresso'],
    variety: 'Pink Bourbon', process: 'Honey', altitude: '1,750 m', harvest: 'July 2026',
    guide: 'aeropress',
    about: 'Crisp like an apple, with enough sugar to hold up as espresso. If you usually find light roasts too sour, start with this one.',
    producer: 'One family, six hectares. They dry the beans with some of the fruit still on, turning them by hand through the day.',
  },
  {
    slug: 'las-penas', name: 'Las Peñas', country: 'Guatemala', region: 'Huehuetenango', stop: '10:35', price: 1800,
    bag: '#E9692C', ink: '#2B0F05', notes: ['orange', 'cocoa', 'almond'], best: ['filter', 'espresso'],
    variety: 'Caturra, Bourbon', process: 'Washed', altitude: '1,650 m', harvest: 'March 2026',
    guide: 'pour-over',
    about: 'Our everyday coffee. Orange and cocoa, nothing strange, good in any brewer you own and forgiving if you don’t weigh anything.',
    producer: 'Grown on steep limestone slopes near the Mexican border, where warm wind keeps frost off the trees and lets coffee grow this high.',
  },
  {
    slug: 'sitio-alto', name: 'Sítio Alto', country: 'Brazil', region: 'Minas Gerais', stop: '10:55', price: 1700,
    bag: '#EBC53F', ink: '#33260A', notes: ['hazelnut', 'milk chocolate', 'dried fig'], best: ['espresso', 'milk'],
    variety: 'Yellow Catuaí', process: 'Natural', altitude: '1,150 m', harvest: 'August 2026',
    guide: 'french-press',
    about: 'Low acidity, heavy body and a lot of hazelnut. It makes a thick, sweet espresso and a very good French press.',
    producer: 'The whole cherries dry in the sun for about three weeks before the fruit comes off, which gives the coffee its weight and its dried-fruit sweetness.',
  },
  {
    slug: 'half-past-six', name: 'Half Past Six', country: 'Colombia', region: 'Cauca', stop: '11:05', price: 1900, decaf: true,
    bag: '#34548C', ink: '#EAF1FF', notes: ['caramel', 'plum', 'malt'], best: ['decaf', 'filter', 'espresso'],
    variety: 'Castillo, Caturra', process: 'Washed, sugarcane decaf', altitude: '1,700 m', harvest: 'June 2026',
    guide: 'pour-over',
    about: 'Decaf for people who still want a coffee after dinner. The caffeine is taken out in Colombia with ethyl acetate made from sugarcane, which leaves the caramel and plum alone.',
    producer: 'Bought from growers in Cauca who sell to the decaffeination plant nearby, so the coffee is processed before it leaves the country.',
  },
  {
    slug: 'night-shift', name: 'Night Shift', country: 'Brazil and Guatemala', region: 'Espresso blend', stop: '11:25', price: 1700,
    bag: '#75172B', ink: '#FFE4DA', notes: ['dark chocolate', 'black cherry', 'molasses'], best: ['espresso', 'milk'],
    variety: 'Blend', process: 'Natural and washed', altitude: '1,150 to 1,650 m', harvest: '2026',
    guide: 'espresso',
    about: 'The espresso we pour at the bar. Dark chocolate on its own, cherry chocolate with milk. We adjust the split through the year so it tastes the same every month.',
    producer: 'About two thirds Sítio Alto and one third Las Peñas. We roast them separately and mix them afterwards.',
  },
  {
    slug: 'gayo', name: 'Gayo', country: 'Indonesia', region: 'Aceh, Sumatra', stop: '11:50', price: 1800,
    bag: '#38563F', ink: '#E6F0D8', notes: ['cedar', 'baker’s chocolate', 'black tea'], best: ['milk', 'filter'],
    variety: 'Tim Tim, Ateng', process: 'Wet hulled', altitude: '1,400 m', harvest: 'May 2026',
    guide: 'french-press',
    about: 'The darkest we go. Cedar, bitter chocolate and almost no acidity, with a finish like strong black tea. Good with milk, very good as cold brew.',
    producer: 'The parchment is stripped from the beans while they are still damp, a method used across Sumatra because the rain rarely stops long enough to dry them first.',
  },
];
export const bySlug = Object.fromEntries(coffees.map((c) => [c.slug, c]));
export const seconds = (s) => { const [m, x] = s.split(':').map(Number); return m * 60 + x; };

export const sizes = { 250: { label: '250 g', times: 1 }, 1000: { label: '1 kg', times: 3.5 } };
export const grinds = { whole: 'Whole bean', filter: 'Ground for filter', press: 'Ground for French press', espresso: 'Ground for espresso' };
export const repeats = { once: 'One time', '2w': 'Every 2 weeks', '4w': 'Every 4 weeks' };
export const REPEAT_DISCOUNT = 0.1;
export const SHIPPING = 600;
export const FREE_SHIPPING_FROM = 4500;
export const MAX_QTY = 20;

export const unitPrice = (c, size, repeat) =>
  Math.round(c.price * sizes[size].times * (repeat === 'once' ? 1 : 1 - REPEAT_DISCOUNT));
export const money = (cents) => '$' + (cents / 100).toFixed(2).replace(/\.00$/, '');

// Bean color at a given number of seconds. public/band.js uses the same stops.
const stops = [[0, 169, 182, 138], [180, 181, 183, 127], [300, 205, 178, 94], [420, 185, 138, 67], [540, 143, 90, 43], [600, 116, 65, 31], [660, 86, 48, 26], [720, 59, 33, 20], [780, 36, 21, 15]];
export function beanColor(t) {
  let i = 1; while (i < stops.length - 1 && stops[i][0] < t) i++;
  const [a, b] = [stops[i - 1], stops[i]]; const f = Math.min(1, (t - a[0]) / (b[0] - a[0]));
  return `rgb(${[1, 2, 3].map((k) => Math.round(a[k] + (b[k] - a[k]) * f)).join(' ')})`;
}
