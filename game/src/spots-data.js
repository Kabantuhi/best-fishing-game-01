// The twelve fishing spots of the reef chart. Each has a habitat type
// (which species live there), a depth band, map coordinates, a travel
// fee and a one-line character note shown on the chart.

export const SPOTS = [
  { id: 'dawn-pier', name: 'Dawn Pier', type: 'pier', depth: 0.25, x: 0.14, y: 0.72,
    fee: 0, note: 'Market jetty. Easy bites, small fish, always open.' },
  { id: 'coral-garden', name: 'Coral Garden', type: 'reef', depth: 0.4, x: 0.3, y: 0.52,
    fee: 20, note: 'Parrotfish and angelfish drift over bright coral heads.' },
  { id: 'mangrove-maze', name: 'Mangrove Maze', type: 'mangrove', depth: 0.5, x: 0.12, y: 0.3,
    fee: 30, note: 'Catfish and eels hide between the roots at low tide.' },
  { id: 'glass-lagoon', name: 'Lagoon of Glass', type: 'lagoon', depth: 0.35, x: 0.45, y: 0.66,
    fee: 40, note: 'Still clear water — you can read every shadow.' },
  { id: 'turtle-bay', name: 'Turtle Bay', type: 'shoal', depth: 0.45, x: 0.58, y: 0.44,
    fee: 50, note: 'Trevally schools circle the sand shoals.' },
  { id: 'river-mouth', name: 'River Mouth', type: 'river', depth: 0.5, x: 0.28, y: 0.14,
    fee: 60, note: 'Arowana rise where the river meets the sea at dawn.' },
  { id: 'sunken-temple', name: 'Sunken Temple', type: 'temple', depth: 0.75, x: 0.66, y: 0.68,
    fee: 90, note: 'Grouper guard the drowned stone gates.' },
  { id: 'kelp-forest', name: 'Kelp Forest', type: 'reef', depth: 0.6, x: 0.5, y: 0.26,
    fee: 80, note: 'Tall kelp, deep shade, patient fish.' },
  { id: 'pearl-shoal', name: 'Pearl Shoal', type: 'shoal', depth: 0.55, x: 0.76, y: 0.3,
    fee: 110, note: 'Rays glide over the pearl beds on a rising tide.' },
  { id: 'deep-drop', name: 'The Deep Drop', type: 'deep', depth: 0.95, x: 0.88, y: 0.58,
    fee: 150, note: 'The reef falls away. Tuna run the blue edge.' },
  { id: 'volcano-vent', name: 'Volcano Vent', type: 'deep', depth: 0.85, x: 0.7, y: 0.12,
    fee: 140, note: 'Warm upwelling pulls big hunters from the dark.' },
  { id: 'moonlit-channel', name: 'Moonlit Channel', type: 'channel', depth: 0.65, x: 0.9, y: 0.86,
    fee: 120, note: 'Barracuda and mackerel race the night current.' },
];

export const SPOT_BY_ID = new Map(SPOTS.map((s) => [s.id, s]));
