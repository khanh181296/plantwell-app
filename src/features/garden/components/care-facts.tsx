import { useTranslation } from 'react-i18next'
import { View } from 'react-native'

import { Text } from '@/components/ui'

import { HUMIDITY_EMOJI, LIGHT_EMOJI, species, type SpeciesKey } from '../species'

/** Light, humidity, difficulty and pet safety for a species, as coloured tiles */
export function CareFacts({ speciesKey }: { speciesKey: SpeciesKey }) {
  const { t } = useTranslation()
  const info = species(speciesKey)
  const tiles = [
    {
      tint: 'bg-sun/25',
      emoji: LIGHT_EMOJI[info.light],
      title: t('care.light'),
      value: t(`care.lights.${info.light}`),
    },
    {
      tint: 'bg-sky/25',
      emoji: HUMIDITY_EMOJI[info.humidity],
      title: t('care.humidity'),
      value: t(`care.humidities.${info.humidity}`),
    },
    {
      tint: 'bg-leaf/20',
      emoji: '🌱',
      title: t('care.difficulty'),
      value: t(`care.difficulties.${info.difficulty}`),
    },
    {
      tint: 'bg-water/15',
      emoji: '💧',
      title: t('care.water'),
      value: t('library.every', { count: info.water }),
    },
  ]
  return (
    <View className="gap-2">
      <View className="flex-row flex-wrap justify-between gap-y-2">
        {tiles.map((tile) => (
          <View key={tile.title} className={`w-[48.5%] gap-0.5 rounded-2xl p-3 ${tile.tint}`}>
            <Text className="text-xl">{tile.emoji}</Text>
            <Text variant="caption" tone="muted">
              {tile.title}
            </Text>
            <Text variant="label">{tile.value}</Text>
          </View>
        ))}
      </View>
      <View className={info.toxic ? 'rounded-2xl bg-clay/15 p-3' : 'rounded-2xl bg-success/15 p-3'}>
        <Text variant="label">🐾 {info.toxic ? t('care.toxicTitle') : t('care.petSafeTitle')}</Text>
        <Text variant="caption" tone="muted">
          {info.toxic ? t('care.toxicHint') : t('care.petSafeHint')}
        </Text>
      </View>
    </View>
  )
}
