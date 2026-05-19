export const PALETTES = [
  { name: 'Fire', colors: ['#ff4d00','#ff7700','#ffaa00','#ffe100','#ff2d55','#ff6b35','#e8001d','#ff9500'] },
  { name: 'Ocean', colors: ['#00b8ff','#0077ff','#00e5a0','#00c896','#00d4ff','#0055ff','#00ff88','#00aacc'] },
  { name: 'Grape', colors: ['#c850ff','#9b30ff','#ff3d6e','#ff50a0','#7c3aff','#e040fb','#f048a0','#aa00ff'] },
  { name: 'Earth', colors: ['#8B4513','#D2691E','#CD853F','#DEB887','#A0522D','#BC8A5F','#6B3A2A','#C4A882'] },
  { name: 'Neon', colors: ['#00ff88','#00ffcc','#00e5ff','#ffff00','#ff00aa','#aa00ff','#ff6600','#00ff44'] },
  { name: 'Pastel', colors: ['#ffb3ba','#ffdfba','#ffffba','#baffc9','#bae1ff','#e8baff','#ffd6ff','#ffc8a2'] },
  { name: 'Chrome', colors: ['#ffffff','#dddddd','#bbbbbb','#999999','#777777','#cccccc','#e8e8e8','#aaaaaa'] },
  { name: 'Sunset', colors: ['#ff6b6b','#feca57','#ff9ff3','#54a0ff','#5f27cd','#ff9f43','#ee5a24','#ffd32a'] },
];

export const COMBO_COLORS = ['#ff4d00','#ffe100','#00e5a0','#00b8ff','#c850ff','#ff3d6e'];

export const DEFAULT_WHEELS = [
  { title: 'THE HEAT LEVEL', slices: ['No seasoning','Room temp','A little kick','Medium heat','This is a warning','Call the fire dept'], paletteIdx: 0 },
  { title: 'THE KITCHEN', slices: ["Grandma's Sunday","Street cart 1am","Michelin silence","Backyard cookout","Prison commissary","Tiny apt, no vent"], paletteIdx: 1 },
  { title: 'THE ALLERGY', slices: ['No bass','No snare','No samples','No chords','No melody','No 808','No hi-hats','Vegan'], paletteIdx: 2 },
];

export const DEFAULT_BRAND: { logoMain: string; logoAccent: string; logoSub: string; accentColor: string } = {
  logoMain: 'Chef Vibe',
  logoAccent: '$',
  logoSub: 'The Cook Up',
  accentColor: '#ff4d00',
};
