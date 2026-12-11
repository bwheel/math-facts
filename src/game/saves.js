// Save files: the preset player names (each with an avatar drawn in
// src/ui/avatars.js). Players never type a name, so a save holds no personal
// information. The guide still calls every player "adventurer".
// No DOM access here.

/** The preset names, in the order the New Game name grid shows them. */
export const PRESETS = [
  { id: 'comet', name: 'Captain Comet' },
  { id: 'bear', name: 'Brave Bear' },
  { id: 'fox', name: 'Rocket Fox' },
  { id: 'owl', name: 'Sunny Owl' },
  { id: 'cat', name: 'Bubble Cat' },
  { id: 'pup', name: 'Thunder Pup' },
  { id: 'penguin', name: 'Pebble Penguin' },
  { id: 'zebra', name: 'Ziggy Zebra' },
  { id: 'moose', name: 'Maple Moose' },
  { id: 'crab', name: 'Coral Crab' },
  { id: 'sprout', name: 'Super Sprout' },
  { id: 'snail', name: 'Speedy Snail' },
];

export const SLOT_COUNT = 4;

export function getPreset(id) {
  return PRESETS.find((p) => p.id === id) ?? null;
}

/**
 * The presets other saves already use (by avatar id), so New Game can show
 * them as taken. The slot being replaced doesn't count.
 * @param {Array<{ avatar: string } | null>} slots
 * @param {number} [except] the slot index being filled
 */
export function takenPresets(slots, except = -1) {
  return new Set(slots.filter((s, i) => s && i !== except).map((s) => s.avatar));
}
