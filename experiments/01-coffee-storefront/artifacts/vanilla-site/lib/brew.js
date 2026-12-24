// `water` is the share of the total poured by the end of the step.
export const methods = {
  'pour-over': {
    name: 'Pour-over', unit: ['cup', 'cups'], water: 250, ratio: 16.5, temp: '205°F', grind: 'Medium, like table salt', total: '3:00', coffee: 'hambela',
    intro: 'The clearest way to taste a light roast. Works with any cone and a paper filter.',
    steps: [
      { at: 0, title: 'Wet the grounds', text: 'Rinse the filter first and throw that water out. Pour just enough to soak all the coffee, then swirl once.', water: 0.15 },
      { at: 45, title: 'First pour', text: 'Pour in slow circles from the center outward.', water: 0.6 },
      { at: 90, title: 'Second pour', text: 'Pour the rest, keeping the water level steady.', water: 1 },
      { at: 180, title: 'Finished', text: 'The bed should be flat and just drained. If it drained much sooner, grind finer next time. If it is still dripping at 3:45, grind coarser.' },
    ],
  },
  'french-press': {
    name: 'French press', unit: ['cup', 'cups'], water: 250, ratio: 15, temp: '203°F', grind: 'Medium-coarse, like coarse sand', total: '8:00', coffee: 'sitio-alto',
    intro: 'Heavy, sweet and hard to get wrong. The wait at the end keeps grit out of your cup.',
    steps: [
      { at: 0, title: 'Pour all the water', text: 'Pour quickly so every ground gets wet. Leave the lid off.', water: 1 },
      { at: 240, title: 'Break the crust', text: 'Stir the top gently, then skim off the foam with two spoons.' },
      { at: 480, title: 'Finished', text: 'Rest the plunger on the surface without pressing it down, and pour slowly.' },
    ],
  },
  aeropress: {
    name: 'AeroPress', unit: ['cup', 'cups'], water: 220, ratio: 15, temp: '200°F', grind: 'Medium-fine', total: '2:00', coffee: 'el-mirto', max: 1,
    intro: 'Fast, small and good for travel. One cup at a time.',
    steps: [
      { at: 0, title: 'Pour all the water', text: 'Use a rinsed paper filter. Pour, stir three times, then set the plunger in the top to stop it dripping.', water: 1 },
      { at: 90, title: 'Press', text: 'Swirl once, then press gently for about 30 seconds.' },
      { at: 120, title: 'Finished', text: 'Stop when you hear a hiss.' },
    ],
  },
  espresso: {
    name: 'Espresso', unit: ['double shot', 'double shots'], water: 36, ratio: 2, temp: '200°F', grind: 'Fine, adjusted to hit the time', total: '0:28', coffee: 'night-shift', yields: true,
    intro: 'Use this as a starting point, then change only the grind until it tastes right.',
    steps: [
      { at: 0, title: 'Start the shot', text: 'Level and tamp the coffee, then start the pump and the timer together.' },
      { at: 7, title: 'First drops', text: 'If coffee appears much earlier than this, grind finer.' },
      { at: 28, title: 'Finished', text: 'Stop when you reach the weight above. Sour means grind finer, bitter means grind coarser.' },
    ],
  },
  'cold-brew': {
    name: 'Cold brew', unit: ['glass', 'glasses'], water: 200, ratio: 10, temp: 'Cold tap', grind: 'Coarse', total: '16 hours', coffee: 'gayo', noTimer: true,
    intro: 'Make it before bed. Keeps in the fridge for five days.',
    steps: [
      { title: 'Mix', text: 'Stir the coffee and all the water together in a jar until no dry patches are left.', water: 1 },
      { title: 'Wait 16 hours', text: 'Cover it and leave it in the fridge.' },
      { title: 'Strain', text: 'Pour it through a paper filter. Serve over ice, with a splash of water if it is too strong.' },
    ],
  },
};
