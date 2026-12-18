// Sizes and distances are artistically scaled (not to real proportions).
// period = orbital period in Earth days, spin = rotation period in hours (negative = retrograde)
export const PLANETS = [
  { name: 'Mercury', radius: 0.8, dist: 14, period: 88, spin: 1407, tilt: 0.03, hue: [150, 140, 130], type: 'rocky',
    info: { diameter: '4,879 km', day: '58.6 Earth days', year: '88 days', moons: 0, temp: '-173 to 427 °C', fact: 'The smallest planet and the closest to the Sun.' } },
  { name: 'Venus', radius: 1.4, dist: 20, period: 225, spin: -5832, tilt: 3.09, hue: [220, 180, 110], type: 'cloud',
    info: { diameter: '12,104 km', day: '243 Earth days', year: '225 days', moons: 0, temp: '464 °C', fact: 'Hottest planet, and it spins backwards.' } },
  { name: 'Earth', radius: 1.5, dist: 27, period: 365, spin: 24, tilt: 0.41, hue: [40, 100, 190], type: 'earth',
    info: { diameter: '12,742 km', day: '24 hours', year: '365.25 days', moons: 1, temp: '-89 to 57 °C', fact: 'The only known world with life.' },
    moons: [{ name: 'Moon', radius: 0.4, dist: 2.8, period: 27 }] },
  { name: 'Mars', radius: 1.1, dist: 34, period: 687, spin: 24.6, tilt: 0.44, hue: [190, 90, 55], type: 'rocky',
    info: { diameter: '6,779 km', day: '24.6 hours', year: '687 days', moons: 2, temp: '-153 to 20 °C', fact: 'Home to Olympus Mons, the tallest volcano known.' } },
  { name: 'Jupiter', radius: 4.2, dist: 52, period: 4333, spin: 9.9, tilt: 0.05, hue: [200, 160, 120], type: 'gas',
    info: { diameter: '139,820 km', day: '9.9 hours', year: '11.9 years', moons: 95, temp: '-110 °C', fact: 'Its Great Red Spot is a storm larger than Earth.' } },
  { name: 'Saturn', radius: 3.6, dist: 72, period: 10759, spin: 10.7, tilt: 0.47, hue: [215, 190, 140], type: 'gas', rings: [4.8, 8.2],
    info: { diameter: '116,460 km', day: '10.7 hours', year: '29.4 years', moons: 146, temp: '-140 °C', fact: 'Its rings are made mostly of ice and are only ~10 m thick.' } },
  { name: 'Uranus', radius: 2.4, dist: 90, period: 30687, spin: -17.2, tilt: 1.71, hue: [140, 205, 215], type: 'ice', rings: [3.2, 4.2],
    info: { diameter: '50,724 km', day: '17.2 hours', year: '84 years', moons: 28, temp: '-195 °C', fact: 'Rotates on its side, tilted about 98°.' } },
  { name: 'Neptune', radius: 2.3, dist: 106, period: 60190, spin: 16.1, tilt: 0.49, hue: [60, 100, 220], type: 'ice',
    info: { diameter: '49,244 km', day: '16.1 hours', year: '164.8 years', moons: 16, temp: '-201 °C', fact: 'Winds reach over 2,000 km/h, the fastest in the Solar System.' } },
];

export const SUN_INFO = { diameter: '1,392,700 km', day: '~25 Earth days', year: '—', moons: '—', temp: '5,500 °C surface', fact: 'Contains 99.86% of the mass of the Solar System.' };
