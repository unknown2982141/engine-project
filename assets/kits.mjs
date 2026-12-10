// kits.mjs — Reusable location kits.
//
// Idea (paraphrased from the other-repos research, bungrahman):
// standing assets as reusable modules — location kits reused
// across episodes, not one-off sets per story. A kit is a place
// the channel returns to: same props, same layout, new angles,
// new story. The town square is kit 1; a story that needs a new
// place starts from a kit, and only adds a prop when the story
// names something the kit does not have (which then joins the kit).
//
// A kit:
//   { id, name, description, sets, props, cameraPresets, stories }
// `props` are placements: { prop, position, rotationY, opts } —
// prop names are builders in assets/props.mjs; nothing here
// invents a prop. `sets` are lighting moods from assets/sets.mjs
// that the kit can wear (a kit is a place; a set is its light).
// `cameraPresets` are the presets from assets/sets.mjs that suit
// this kit. `stories` names the stories that have used the kit,
// so the freshness check (tools/freshness.py) can see reuse.
//
// Rule: a new story reuses a kit unless its first line needs a
// place no kit has. Then it builds ONE new kit, in this file,
// and the next story reuses that.

export const KITS = {
  'town-square': {
    id: 'town-square',
    name: 'Town Square',
    description: 'The square with the red button: pole, bench, sign, clock tower, fountain, houses and trees around the rim. Home of the Red Button and Milo stories.',
    sets: ['town-square-day', 'town-square-night', 'town-square-red-sky'],
    props: [
      { prop: 'red-button-pole', position: [0, 0, 0], rotationY: 0 },
      { prop: 'bench', position: [2.4, 0, 1.4], rotationY: -0.5 },
      { prop: 'sign', position: [-1.8, 0, 1.8], rotationY: 0.6 },
      { prop: 'clock-tower', position: [0, 0, -11], rotationY: 0 },
      { prop: 'fountain', position: [6.5, 0, -4], rotationY: 0 },
      { prop: 'house', position: [-9, 0, -6], rotationY: 0.9, opts: { wallColor: '#f2e6c8', roofColor: '#a83a2e' } },
      { prop: 'house', position: [9, 0, -6], rotationY: -0.9, opts: { wallColor: '#f2d98a', roofColor: '#3a5a8a' } },
      { prop: 'house', position: [-10, 0, 4], rotationY: 1.5, opts: { wallColor: '#e8b8a8', roofColor: '#4a7a4a' } },
      { prop: 'house', position: [10, 0, 4], rotationY: -1.5, opts: { wallColor: '#f2e6c8', roofColor: '#a83a2e' } },
      { prop: 'house', position: [0, 0, 12], rotationY: Math.PI, opts: { wallColor: '#f2d98a', roofColor: '#3a5a8a' } },
      { prop: 'tree', position: [-6, 0, -8], rotationY: 0, opts: { height: 3.4 } },
      { prop: 'tree', position: [7.5, 0, 7], rotationY: 0, opts: { height: 3.0 } },
      { prop: 'tree', position: [-7.5, 0, 7.5], rotationY: 0, opts: { height: 2.8 } },
      { prop: 'street-lamp', position: [-4, 0, -3], rotationY: 0 },
      { prop: 'street-lamp', position: [4, 0, -3], rotationY: 0 },
      { prop: 'street-lamp', position: [-4, 0, 5], rotationY: 0 },
      { prop: 'street-lamp', position: [4, 0, 5], rotationY: 0 },
    ],
    cameraPresets: ['wide', 'wideHigh', 'medium', 'close', 'closeHands', 'low', 'pushIn', 'slowCreep', 'fastPush', 'drift', 'towerClose', 'fountainClose', 'signClose'],
    stories: ['red-button', 'test-story', 'demo'],
  },

  park: {
    id: 'park',
    name: 'Park Corner',
    description: 'The quiet corner of the square: fountain, bench and trees, no button in frame. For wonder beats, wisdom beats and warm buttons that need calm, not the rule.',
    sets: ['town-square-day', 'town-square-night'],
    props: [
      { prop: 'fountain', position: [0, 0, -2], rotationY: 0 },
      { prop: 'bench', position: [2.5, 0, 1.5], rotationY: -0.6 },
      { prop: 'bench', position: [-2.5, 0, 1.5], rotationY: 0.6 },
      { prop: 'tree', position: [-4, 0, -4], rotationY: 0, opts: { height: 3.4 } },
      { prop: 'tree', position: [4, 0, -4], rotationY: 0, opts: { height: 3.0 } },
      { prop: 'tree', position: [0, 0, 5], rotationY: 0, opts: { height: 2.8 } },
      { prop: 'house', position: [-8, 0, -7], rotationY: 0.9, opts: { wallColor: '#f2e6c8', roofColor: '#4a7a4a' } },
      { prop: 'house', position: [8, 0, -7], rotationY: -0.9, opts: { wallColor: '#f2d98a', roofColor: '#a83a2e' } },
    ],
    cameraPresets: ['wide', 'medium', 'close', 'low', 'slowCreep', 'drift', 'fountainClose'],
    stories: [],
  },

  'market-street': {
    id: 'market-street',
    name: 'Market Street',
    description: 'The street along the square: houses, lamps, trees and the rule sign. For gathering beats, crossing beats and any story that needs the town living with a rule.',
    sets: ['town-square-day', 'town-square-night'],
    props: [
      { prop: 'house', position: [-7, 0, -5], rotationY: 0.9, opts: { wallColor: '#f2e6c8', roofColor: '#a83a2e' } },
      { prop: 'house', position: [7, 0, -5], rotationY: -0.9, opts: { wallColor: '#f2d98a', roofColor: '#3a5a8a' } },
      { prop: 'house', position: [-7, 0, 5], rotationY: 1.5, opts: { wallColor: '#e8b8a8', roofColor: '#4a7a4a' } },
      { prop: 'house', position: [7, 0, 5], rotationY: -1.5, opts: { wallColor: '#f2e6c8', roofColor: '#a83a2e' } },
      { prop: 'sign', position: [-1.8, 0, 1.8], rotationY: 0.6 },
      { prop: 'bench', position: [3, 0, -1], rotationY: -0.5 },
      { prop: 'tree', position: [-4, 0, -3], rotationY: 0, opts: { height: 3.2 } },
      { prop: 'tree', position: [4, 0, 3], rotationY: 0, opts: { height: 3.0 } },
      { prop: 'street-lamp', position: [-4, 0, -3], rotationY: 0 },
      { prop: 'street-lamp', position: [4, 0, -3], rotationY: 0 },
      { prop: 'street-lamp', position: [-4, 0, 5], rotationY: 0 },
      { prop: 'street-lamp', position: [4, 0, 5], rotationY: 0 },
    ],
    cameraPresets: ['wide', 'wideHigh', 'medium', 'low', 'drift', 'signClose'],
    stories: [],
  },

  'hat-street': {
    id: 'hat-street',
    name: 'Hat Street (Hat Town template)',
    description: 'The Hat Town template project (examples/hat-town/): the same market street, but the story is the hats — every character wears one (hat, hard-hat, baker\'s hat). Copy examples/hat-town/, change the story, keep the machinery.',
    sets: ['town-square-day'],
    props: [
      { prop: 'house', position: [-7, 0, -5], rotationY: 0.9, opts: { wallColor: '#f2d98a', roofColor: '#a83a2e' } },
      { prop: 'house', position: [7, 0, -5], rotationY: -0.9, opts: { wallColor: '#f2e6c8', roofColor: '#3a5a8a' } },
      { prop: 'bench', position: [0, 0, 2], rotationY: 0 },
      { prop: 'sign', position: [-1.8, 0, 1.8], rotationY: 0.6 },
      { prop: 'tree', position: [-4, 0, -3], rotationY: 0, opts: { height: 3.2 } },
      { prop: 'tree', position: [4, 0, 3], rotationY: 0, opts: { height: 3.0 } },
      { prop: 'street-lamp', position: [-4, 0, -3], rotationY: 0 },
      { prop: 'street-lamp', position: [4, 0, -3], rotationY: 0 },
    ],
    cameraPresets: ['wide', 'medium', 'close', 'low', 'pushIn', 'drift'],
    stories: ['hat-town'],
  },
};

/** Get a kit by id. Unknown ids throw — a wrong kit is a plan bug. */
export function getKit(id) {
  const kit = KITS[id];
  if (!kit) throw new Error(`Unknown kit: ${id}. Known kits: ${Object.keys(KITS).join(', ')}`);
  return kit;
}

export function listKits() {
  return Object.keys(KITS);
}

/** Which kits use a given set (lighting mood)? */
export function kitsForSet(setId) {
  return Object.values(KITS).filter((k) => k.sets.includes(setId)).map((k) => k.id);
}
