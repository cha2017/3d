// Sizes and distances are artistically scaled (not to real proportions).
// `name` is the internal key; `lo` is the Lao display name.
// period = orbital period in Earth days, spin = rotation period in hours (negative = retrograde)
export const PLANETS = [
  { name: 'Mercury', lo: 'ດາວພຸດ', radius: 0.8, dist: 14, period: 88, spin: 1407, tilt: 0.03, hue: [150, 140, 130], type: 'rocky',
    info: { diameter: '4,879 ກມ', day: '58.6 ມື້ຂອງໂລກ', year: '88 ມື້', moons: '0', temp: '-173 ຫາ 427 °C', fact: 'ດາວເຄາະທີ່ນ້ອຍທີ່ສຸດ ແລະ ຢູ່ໃກ້ດວງອາທິດທີ່ສຸດ.' } },
  { name: 'Venus', lo: 'ດາວສຸກ', radius: 1.4, dist: 20, period: 225, spin: -5832, tilt: 3.09, hue: [220, 180, 110], type: 'cloud',
    info: { diameter: '12,104 ກມ', day: '243 ມື້ຂອງໂລກ', year: '225 ມື້', moons: '0', temp: '464 °C', fact: 'ດາວເຄາະທີ່ຮ້ອນທີ່ສຸດ ແລະ ໝູນຮອບຕົວເອງໃນທິດທາງກົງກັນຂ້າມ.' } },
  { name: 'Earth', lo: 'ໂລກ', radius: 1.5, dist: 27, period: 365, spin: 24, tilt: 0.41, hue: [40, 100, 190], type: 'earth',
    info: { diameter: '12,742 ກມ', day: '24 ຊົ່ວໂມງ', year: '365.25 ມື້', moons: '1', temp: '-89 ຫາ 57 °C', fact: 'ດາວເຄາະດວງດຽວທີ່ຮູ້ວ່າມີສິ່ງມີຊີວິດ.' },
    moons: [{ name: 'Moon', lo: 'ດວງຈັນ', radius: 0.4, dist: 2.8, period: 27 }] },
  { name: 'Mars', lo: 'ດາວອັງຄານ', radius: 1.1, dist: 34, period: 687, spin: 24.6, tilt: 0.44, hue: [190, 90, 55], type: 'rocky',
    info: { diameter: '6,779 ກມ', day: '24.6 ຊົ່ວໂມງ', year: '687 ມື້', moons: '2', temp: '-153 ຫາ 20 °C', fact: 'ເປັນທີ່ຕັ້ງຂອງພູເຂົາໄຟ Olympus Mons ທີ່ສູງທີ່ສຸດເທົ່າທີ່ຮູ້ຈັກ.' } },
  { name: 'Jupiter', lo: 'ດາວພະຫັດ', radius: 4.2, dist: 52, period: 4333, spin: 9.9, tilt: 0.05, hue: [200, 160, 120], type: 'gas',
    info: { diameter: '139,820 ກມ', day: '9.9 ຊົ່ວໂມງ', year: '11.9 ປີ', moons: '95', temp: '-110 °C', fact: 'ຈຸດແດງໃຫຍ່ຄືພາຍຸທີ່ໃຫຍ່ກວ່າໂລກທັງດວງ.' } },
  { name: 'Saturn', lo: 'ດາວເສົາ', radius: 3.6, dist: 72, period: 10759, spin: 10.7, tilt: 0.47, hue: [215, 190, 140], type: 'gas', rings: [4.8, 8.2],
    info: { diameter: '116,460 ກມ', day: '10.7 ຊົ່ວໂມງ', year: '29.4 ປີ', moons: '146', temp: '-140 °C', fact: 'ວົງແຫວນສ່ວນໃຫຍ່ເປັນນ້ຳກ້ອນ ແລະ ໜາພຽງປະມານ 10 ແມັດ.' } },
  { name: 'Uranus', lo: 'ດາວຢູເຣນັດ', radius: 2.4, dist: 90, period: 30687, spin: -17.2, tilt: 1.71, hue: [140, 205, 215], type: 'ice', rings: [3.2, 4.2],
    info: { diameter: '50,724 ກມ', day: '17.2 ຊົ່ວໂມງ', year: '84 ປີ', moons: '28', temp: '-195 °C', fact: 'ໝູນຮອບຕົວເອງໃນທ່າທາງເອນຂ້າງ ໂດຍມີແກນເອນປະມານ 98 ອົງສາ.' } },
  { name: 'Neptune', lo: 'ດາວເນບທູນ', radius: 2.3, dist: 106, period: 60190, spin: 16.1, tilt: 0.49, hue: [60, 100, 220], type: 'ice',
    info: { diameter: '49,244 ກມ', day: '16.1 ຊົ່ວໂມງ', year: '164.8 ປີ', moons: '16', temp: '-201 °C', fact: 'ມີລົມແຮງເກີນ 2,000 ກມ/ຊົ່ວໂມງ ເຊິ່ງໄວທີ່ສຸດໃນລະບົບສຸລິຍະ.' } },
];

export const SUN_LO = 'ດວງອາທິດ';
export const SUN_INFO = { diameter: '1,392,700 ກມ', day: 'ປະມານ 25 ມື້ຂອງໂລກ', year: '—', moons: '—', temp: '5,500 °C (ພື້ນຜິວ)', fact: 'ມີມວນສານເທົ່າກັບ 99.86% ຂອງມວນທັງໝົດໃນລະບົບສຸລິຍະ.' };
