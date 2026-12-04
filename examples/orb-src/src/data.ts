// Halden and Orb One are fictional. Specifications are sample values for this demo.
export type VariantId = 'sand' | 'graphite' | 'sage' | 'clay'

export interface Variant {
  id: VariantId
  name: string
  fabric: string
  sheen: string
  cap: string
  light: string
  stage: string
  icon: string
}

export const variants: Variant[] = [
  { id: 'sand', name: 'Sand', fabric: '#D8C4A6', sheen: '#EEDFC8', cap: '#E6E1D9', light: '#FFB86B', stage: '#F3EFE9', icon: '#7A7366' },
  { id: 'graphite', name: 'Graphite', fabric: '#3A3B3F', sheen: '#8C8E96', cap: '#4A4B50', light: '#7FB6FF', stage: '#ECEDF0', icon: '#A6A8AE' },
  { id: 'sage', name: 'Sage', fabric: '#A9B5A2', sheen: '#E3EADF', cap: '#D4D9D1', light: '#B9F28A', stage: '#EEF1EC', icon: '#7F877B' },
  { id: 'clay', name: 'Clay', fabric: '#C98F74', sheen: '#F3D6C8', cap: '#E9D6CB', light: '#FF8F6B', stage: '#F6EEEA', icon: '#9A8073' },
]

export const PRICE = 249

export const parts = [
  { id: 'cap', name: 'Aluminium top', note: 'Touch controls for volume and pairing, machined from one piece.' },
  { id: 'ring', name: 'Light ring', note: '64 LEDs under a frosted lens. Glows with the music or stays still.' },
  { id: 'tweeters', name: 'Five tweeters', note: 'Silk-and-titanium domes spaced 72° apart around the waist, each in its own waveguide.' },
  { id: 'board', name: 'Main board', note: 'A four-core audio chip listens through two microphones and tunes the sound to the room.' },
  { id: 'battery', name: 'Battery', note: 'Up to 28 hours of play. Three hours to full over USB-C.' },
  { id: 'woofer', name: '70 mm woofer', note: 'Fires down into the base, which spreads the bass evenly across the floor.' },
  { id: 'base', name: 'Weighted base', note: 'A silicone foot and an aluminium ring with the USB-C port. Stays still on glass, wood or stone.' },
] as const

export type PartId = (typeof parts)[number]['id']

export const specs = [
  { to: 28, unit: 'h', label: 'Battery life at medium volume' },
  { to: 360, unit: '°', label: 'Sound in every direction' },
  { to: 67, unit: '', prefix: 'IP', label: 'Dust and water resistant' },
  { to: 820, unit: 'g', label: 'Light enough to carry outside' },
]
