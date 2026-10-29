import en from '@/translations/en.json'
import es from '@/translations/es.json'
import ja from '@/translations/ja.json'
import ko from '@/translations/ko.json'
import vi from '@/translations/vi.json'
import zh from '@/translations/zh.json'

import { CUSTOM, look, SHAPES, SPECIES_KEYS } from './species'

describe('species', () => {
  it('has a name in every language for every plant, the custom one included', () => {
    for (const translation of [en, vi, es, ko, ja, zh]) {
      const names = translation.species as Record<string, string>
      for (const key of [...SPECIES_KEYS, CUSTOM]) expect(names[key]).toBeTruthy()
      for (const shape of SHAPES)
        expect((translation.shapes as Record<string, string>)[shape]).toBeTruthy()
    }
    expect(SPECIES_KEYS.length).toBeGreaterThanOrEqual(75)
  })

  it('draws a custom plant with the chosen shape and a species with its own', () => {
    expect(look(CUSTOM, 'cactus').shape).toBe('cactus')
    expect(look(CUSTOM).shape).toBe('herb')
    expect(look('monstera').shape).toBe('monstera')
  })
})
