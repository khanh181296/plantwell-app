/** How a plant is drawn */
export type Shape =
  | 'monstera'
  | 'blades'
  | 'rosette'
  | 'cactus'
  | 'trailing'
  | 'fern'
  | 'palm'
  | 'flower'
  | 'herb'
  | 'tree'
  | 'bamboo'

export type Light = 'low' | 'medium' | 'bright' | 'sun'
export type Humidity = 'dry' | 'normal' | 'humid'
export type Difficulty = 'easy' | 'medium' | 'tricky'

type Species = {
  shape: Shape
  /** Leaf colour and a second colour for stripes, veins or flowers */
  leaf: string
  accent?: string
  /** Typical days between waterings indoors; always check the soil first */
  water: number
  light: Light
  humidity: Humidity
  difficulty: Difficulty
  /** Listed as toxic to cats or dogs by the ASPCA */
  toxic: boolean
  /** Days between feeds in spring and summer, 0 for rarely */
  feed: number
}

/**
 * Common houseplants with rough care guides. Watering intervals are starting points for a
 * typical home; light, pot size, season and climate change them, so the soil check wins.
 */
export const SPECIES = {
  snakePlant: {
    shape: 'blades',
    leaf: '#3F7D4E',
    accent: '#D9C76A',
    water: 14,
    light: 'low',
    humidity: 'dry',
    difficulty: 'easy',
    toxic: true,
    feed: 60,
  },
  pothos: {
    shape: 'trailing',
    leaf: '#4E9B4A',
    accent: '#E8D36A',
    water: 7,
    light: 'medium',
    humidity: 'normal',
    difficulty: 'easy',
    toxic: true,
    feed: 30,
  },
  zzPlant: {
    shape: 'fern',
    leaf: '#2F6B3A',
    water: 14,
    light: 'low',
    humidity: 'dry',
    difficulty: 'easy',
    toxic: true,
    feed: 60,
  },
  peaceLily: {
    shape: 'flower',
    leaf: '#2E6E45',
    accent: '#FFFFFF',
    water: 5,
    light: 'low',
    humidity: 'humid',
    difficulty: 'easy',
    toxic: true,
    feed: 45,
  },
  monstera: {
    shape: 'monstera',
    leaf: '#2F7A45',
    water: 7,
    light: 'bright',
    humidity: 'humid',
    difficulty: 'easy',
    toxic: true,
    feed: 30,
  },
  philodendron: {
    shape: 'trailing',
    leaf: '#3A8A4C',
    water: 7,
    light: 'medium',
    humidity: 'normal',
    difficulty: 'easy',
    toxic: true,
    feed: 30,
  },
  moneyPlant: {
    shape: 'trailing',
    leaf: '#5DA94F',
    accent: '#F3F0D8',
    water: 6,
    light: 'medium',
    humidity: 'normal',
    difficulty: 'easy',
    toxic: true,
    feed: 30,
  },
  aglaonema: {
    shape: 'blades',
    leaf: '#4C8C63',
    accent: '#E6A0A8',
    water: 7,
    light: 'low',
    humidity: 'normal',
    difficulty: 'easy',
    toxic: true,
    feed: 45,
  },
  dieffenbachia: {
    shape: 'blades',
    leaf: '#4F9A55',
    accent: '#EDE8B8',
    water: 7,
    light: 'medium',
    humidity: 'humid',
    difficulty: 'medium',
    toxic: true,
    feed: 30,
  },
  dracaena: {
    shape: 'palm',
    leaf: '#3E8A4F',
    accent: '#C9D86A',
    water: 10,
    light: 'medium',
    humidity: 'normal',
    difficulty: 'easy',
    toxic: true,
    feed: 45,
  },
  luckyBamboo: {
    shape: 'bamboo',
    leaf: '#5AAE4E',
    water: 7,
    light: 'medium',
    humidity: 'normal',
    difficulty: 'easy',
    toxic: true,
    feed: 60,
  },
  spiderPlant: {
    shape: 'palm',
    leaf: '#6DBA5A',
    accent: '#F4F1D0',
    water: 7,
    light: 'medium',
    humidity: 'normal',
    difficulty: 'easy',
    toxic: false,
    feed: 30,
  },
  parlorPalm: {
    shape: 'palm',
    leaf: '#3F8F4F',
    water: 7,
    light: 'low',
    humidity: 'humid',
    difficulty: 'easy',
    toxic: false,
    feed: 45,
  },
  arecaPalm: {
    shape: 'palm',
    leaf: '#6AAE58',
    water: 5,
    light: 'bright',
    humidity: 'humid',
    difficulty: 'medium',
    toxic: false,
    feed: 30,
  },
  bostonFern: {
    shape: 'fern',
    leaf: '#5FA846',
    water: 3,
    light: 'medium',
    humidity: 'humid',
    difficulty: 'medium',
    toxic: false,
    feed: 30,
  },
  calathea: {
    shape: 'blades',
    leaf: '#3D7A55',
    accent: '#C68AA8',
    water: 5,
    light: 'medium',
    humidity: 'humid',
    difficulty: 'tricky',
    toxic: false,
    feed: 30,
  },
  fittonia: {
    shape: 'herb',
    leaf: '#3F8A4E',
    accent: '#F09AA8',
    water: 3,
    light: 'medium',
    humidity: 'humid',
    difficulty: 'medium',
    toxic: false,
    feed: 30,
  },
  fiddleLeaf: {
    shape: 'tree',
    leaf: '#3A7D45',
    water: 7,
    light: 'bright',
    humidity: 'normal',
    difficulty: 'tricky',
    toxic: true,
    feed: 30,
  },
  rubberPlant: {
    shape: 'tree',
    leaf: '#2E4F3A',
    accent: '#8C3B4A',
    water: 10,
    light: 'bright',
    humidity: 'normal',
    difficulty: 'easy',
    toxic: true,
    feed: 30,
  },
  moneyTree: {
    shape: 'tree',
    leaf: '#5DA34E',
    water: 7,
    light: 'bright',
    humidity: 'normal',
    difficulty: 'easy',
    toxic: false,
    feed: 30,
  },
  englishIvy: {
    shape: 'trailing',
    leaf: '#3D7A45',
    accent: '#E9EBD2',
    water: 5,
    light: 'medium',
    humidity: 'normal',
    difficulty: 'medium',
    toxic: true,
    feed: 30,
  },
  stringOfPearls: {
    shape: 'trailing',
    leaf: '#7DBB6A',
    water: 12,
    light: 'bright',
    humidity: 'dry',
    difficulty: 'tricky',
    toxic: true,
    feed: 60,
  },
  echeveria: {
    shape: 'rosette',
    leaf: '#8DB8A8',
    accent: '#E7A6B3',
    water: 10,
    light: 'sun',
    humidity: 'dry',
    difficulty: 'easy',
    toxic: false,
    feed: 60,
  },
  haworthia: {
    shape: 'rosette',
    leaf: '#4D8A5C',
    accent: '#F2F2F2',
    water: 14,
    light: 'bright',
    humidity: 'dry',
    difficulty: 'easy',
    toxic: false,
    feed: 60,
  },
  jadePlant: {
    shape: 'rosette',
    leaf: '#5E9E5A',
    accent: '#D97C6A',
    water: 12,
    light: 'sun',
    humidity: 'dry',
    difficulty: 'easy',
    toxic: true,
    feed: 60,
  },
  aloe: {
    shape: 'blades',
    leaf: '#7FB08A',
    accent: '#E8EFE0',
    water: 14,
    light: 'sun',
    humidity: 'dry',
    difficulty: 'easy',
    toxic: true,
    feed: 60,
  },
  cactus: {
    shape: 'cactus',
    leaf: '#5E9F5E',
    accent: '#F28FA8',
    water: 21,
    light: 'sun',
    humidity: 'dry',
    difficulty: 'easy',
    toxic: false,
    feed: 60,
  },
  christmasCactus: {
    shape: 'trailing',
    leaf: '#4F9A55',
    accent: '#E8577A',
    water: 7,
    light: 'medium',
    humidity: 'normal',
    difficulty: 'easy',
    toxic: false,
    feed: 30,
  },
  orchid: {
    shape: 'flower',
    leaf: '#3F7D4E',
    accent: '#D98ACB',
    water: 7,
    light: 'bright',
    humidity: 'humid',
    difficulty: 'medium',
    toxic: false,
    feed: 14,
  },
  miniRose: {
    shape: 'flower',
    leaf: '#3E7F43',
    accent: '#E8546B',
    water: 3,
    light: 'sun',
    humidity: 'normal',
    difficulty: 'tricky',
    toxic: false,
    feed: 14,
  },
  jasmine: {
    shape: 'flower',
    leaf: '#3F8A47',
    accent: '#FFFFFF',
    water: 4,
    light: 'sun',
    humidity: 'normal',
    difficulty: 'medium',
    toxic: false,
    feed: 21,
  },
  basil: {
    shape: 'herb',
    leaf: '#5CB04A',
    water: 2,
    light: 'sun',
    humidity: 'normal',
    difficulty: 'easy',
    toxic: false,
    feed: 21,
  },
  mint: {
    shape: 'herb',
    leaf: '#6CBF5C',
    water: 2,
    light: 'bright',
    humidity: 'normal',
    difficulty: 'easy',
    toxic: true,
    feed: 30,
  },
  rosemary: {
    shape: 'herb',
    leaf: '#6E9C7A',
    accent: '#9FB4E8',
    water: 5,
    light: 'sun',
    humidity: 'dry',
    difficulty: 'medium',
    toxic: false,
    feed: 45,
  },
} as const satisfies Record<string, Species>

export type SpeciesKey = keyof typeof SPECIES

export const SPECIES_KEYS = Object.keys(SPECIES) as SpeciesKey[]

export const species = (key: SpeciesKey): Species => SPECIES[key]

export const LIGHT_EMOJI: Record<Light, string> = {
  low: '🌥️',
  medium: '⛅',
  bright: '🌤️',
  sun: '☀️',
}

export const HUMIDITY_EMOJI: Record<Humidity, string> = { dry: '🏜️', normal: '🌿', humid: '💦' }

/** Pot colours to choose from, as design tokens */
export const POTS = ['clay', 'sky', 'sun', 'cream', 'sage', 'blush'] as const
export type Pot = (typeof POTS)[number]

export const POT_COLOR: Record<Pot, { body: string; rim: string }> = {
  clay: { body: '#E07A4F', rim: '#C9653D' },
  sky: { body: '#8EC5E8', rim: '#6FAED6' },
  sun: { body: '#F2C14E', rim: '#DDA834' },
  cream: { body: '#F4EBDD', rim: '#E2D5C1' },
  sage: { body: '#A9C7A4', rim: '#8EB289' },
  blush: { body: '#F3B7B0', rim: '#E59A92' },
}

/** Choices for the watering interval, in days */
export const WATER_CHOICES = [2, 3, 5, 7, 10, 14, 21, 30] as const
