export const COLOR_TOKENS = [
  'background',
  'foreground',
  'card',
  'card-foreground',
  'muted',
  'muted-foreground',
  'primary',
  'primary-foreground',
  'secondary',
  'secondary-foreground',
  'destructive',
  'destructive-foreground',
  'success',
  'warning',
  'border',
  'input',
  'ring',
  'overlay',
  'leaf',
  'clay',
  'sky',
  'sun',
  'soil',
  'water',
] as const

export type ColorToken = (typeof COLOR_TOKENS)[number]
export type ColorSchemeName = 'light' | 'dark'

/** RGB channels, mirrored as CSS variables in src/global.css */
export const palette: Record<ColorSchemeName, Record<ColorToken, string>> = {
  light: {
    background: '251 247 239',
    foreground: '42 46 38',
    card: '255 255 255',
    'card-foreground': '42 46 38',
    muted: '242 236 224',
    'muted-foreground': '118 110 96',
    primary: '46 125 82',
    'primary-foreground': '255 255 255',
    secondary: '226 241 228',
    'secondary-foreground': '33 94 60',
    destructive: '214 69 65',
    'destructive-foreground': '255 255 255',
    success: '48 158 98',
    warning: '226 146 30',
    border: '234 226 211',
    input: '224 214 196',
    ring: '46 125 82',
    overlay: '42 46 38',
    leaf: '120 190 120',
    clay: '224 122 79',
    sky: '142 197 232',
    sun: '242 193 78',
    soil: '139 94 60',
    water: '74 156 222',
  },
  dark: {
    background: '22 25 20',
    foreground: '240 236 226',
    card: '33 37 30',
    'card-foreground': '240 236 226',
    muted: '44 48 40',
    'muted-foreground': '170 164 150',
    primary: '110 190 140',
    'primary-foreground': '14 38 24',
    secondary: '38 60 46',
    'secondary-foreground': '200 236 210',
    destructive: '255 112 106',
    'destructive-foreground': '45 10 10',
    success: '96 200 140',
    warning: '245 180 80',
    border: '52 56 46',
    input: '64 68 56',
    ring: '110 190 140',
    overlay: '0 0 0',
    leaf: '140 205 140',
    clay: '236 142 104',
    sky: '120 172 212',
    sun: '240 198 100',
    soil: '176 128 88',
    water: '104 176 236',
  },
}

export function toRgb(channels: string, alpha = 1) {
  const [r, g, b] = channels.split(' ')
  return alpha === 1 ? `rgb(${r}, ${g}, ${b})` : `rgba(${r}, ${g}, ${b}, ${alpha})`
}

export function getColors(scheme: ColorSchemeName) {
  return Object.fromEntries(
    COLOR_TOKENS.map((token) => [token, toRgb(palette[scheme][token])]),
  ) as Record<ColorToken, string>
}
