// Turkey Run — shared constants: field, physics, stages, palette, scoring.
// The turkey auto-runs right; the world scrolls left. Distance is metres;
// the run is won by reaching ESCAPE_DISTANCE at the forest gate.
export const FIELD = { width: 1280, height: 720, groundY: 600 };

export const PLAYER = {
  x: 380,
  width: 76,
  height: 84,
  duckHeight: 52,
  jumpVelocity: -1000,
  gravity: 1800,
  stumbleSeconds: 0.55,
};

export const FARMER = {
  width: 92,
  height: 128,
  // Gap (px) between the farmer's front and the turkey's back at the start.
  // Small enough that the farmer stays on screen, chasing, at all times.
  startGap: 180,
  // How fast the gap closes when the turkey stumbles, and opens while hidden.
  catchUpPerStumble: 90,
  searchGainPerSecond: 55,
  // The farmer never quite keeps up while the turkey runs clean.
  driftPerSecond: 6,
};

export const ESCAPE_DISTANCE = 1500; // metres to the forest gate
export const METRES_PER_PIXEL = 0.045;

export const STAGES = [
  { name: 'FARMYARD', from: 0, to: 500, speed: 300, sky: '#f7c873', far: '#e8a34c', near: '#c97e2e', ground: '#a8651f' },
  { name: 'BARN', from: 500, to: 1000, speed: 360, sky: '#e89a5b', far: '#b96a35', near: '#8f4f24', ground: '#7c4218' },
  { name: 'KITCHEN', from: 1000, to: 1500, speed: 430, sky: '#d97b4f', far: '#9c4a2c', near: '#6e3018', ground: '#5d2a14' },
];

export const SCORE = { corn: 10, goldenCorn: 50, pie: 25, metre: 1, escapeBonus: 500 };
export const START_LIVES = 3;

// Spawn cadence: seconds between hazard groups, shrinking as the run goes on.
// The gap must stay above one jump's travel (~273 px at farmyard speed,
// ~391 px in the kitchen) or the turkey lands on the next hazard.
export const SPAWN = { firstDelay: 1.1, minGap: 1.3, maxGap: 2.1, gapShrinkPerMetre: 0.00045 };

export const PALETTE = {
  turkeyBody: '#8a5a2b',
  turkeyWing: '#6e4520',
  turkeyHead: '#c98d4b',
  turkeyWattle: '#d23b2e',
  turkeyBeak: '#f2a007',
  tailA: '#b4551f',
  tailB: '#7a3b12',
  tailC: '#e08a2e',
  farmerShirt: '#3e6fb0',
  farmerOveralls: '#2f4d7d',
  farmerHat: '#e8d27a',
  farmerSkin: '#e8b98a',
  farmerBeard: '#f2ede2',
  ovenBody: '#3a3f46',
  ovenDoor: '#ff7a1a',
  knifeBlade: '#dfe6ee',
  knifeHandle: '#4a2c14',
  hay: '#e3b93c',
  fence: '#7a4a22',
  corn: '#ffd23e',
  cornHusk: '#4f9e3a',
  pie: '#e08a4b',
};
