import { router } from 'expo-router'
import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Pressable, ScrollView, View } from 'react-native'

import { Chip, Input, Screen, Text } from '@/components/ui'
import {
  CUSTOM,
  LIGHT_EMOJI,
  look,
  PlantArt,
  SPECIES,
  SPECIES_KEYS,
  type SpeciesKey,
  useGardenNames,
} from '@/features/garden'

type Filter = 'all' | 'easy' | 'petSafe' | 'lowLight' | 'herbs'

const FILTERS: readonly Filter[] = ['all', 'easy', 'petSafe', 'lowLight', 'herbs']

const TINTS = ['bg-leaf/15', 'bg-sky/20', 'bg-sun/20', 'bg-clay/15'] as const

const matches = (key: SpeciesKey, filter: Filter) => {
  const info = SPECIES[key]
  if (filter === 'easy') return info.difficulty === 'easy'
  if (filter === 'petSafe') return !info.toxic
  if (filter === 'lowLight') return info.light === 'low' || info.light === 'medium'
  if (filter === 'herbs') return info.shape === 'herb' && key !== 'fittonia'
  return true
}

/** Every plant the app knows, to read about and add to the shelf */
export default function LibraryScreen() {
  const { t } = useTranslation()
  const names = useGardenNames()
  const [filter, setFilter] = useState<Filter>('all')
  const [search, setSearch] = useState('')
  const query = search.trim().toLowerCase()
  const shown = SPECIES_KEYS.filter((key) =>
    query ? names.species(key).toLowerCase().includes(query) : matches(key, filter),
  )

  return (
    <Screen scroll contentClassName="gap-4 pb-8">
      <Text variant="h1">{t('library.title')}</Text>
      <Text tone="muted">{t('library.hint')}</Text>
      <Input
        placeholder={t('library.search')}
        value={search}
        onChangeText={setSearch}
        returnKeyType="search"
        testID="species-search"
      />
      {!query && (
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          className="grow-0"
          contentContainerClassName="gap-2"
        >
          {FILTERS.map((value) => (
            <Chip
              key={value}
              label={t(`library.filters.${value}`)}
              selected={filter === value}
              onPress={() => setFilter(value)}
            />
          ))}
        </ScrollView>
      )}
      <Pressable
        accessibilityRole="button"
        onPress={() => router.push({ pathname: '/add', params: { species: CUSTOM } })}
        testID="species-custom"
        className="flex-row items-center gap-3 rounded-3xl border-2 border-dashed border-clay/60 bg-clay/10 p-3 active:opacity-80"
      >
        <PlantArt {...look(CUSTOM, 'herb')} pot="cream" size={64} still />
        <View className="flex-1">
          <Text variant="label">➕ {t('library.customTitle')}</Text>
          <Text variant="caption" tone="muted">
            {t('library.customHint')}
          </Text>
        </View>
      </Pressable>
      <Text variant="caption" tone="muted">
        {t('library.count', { count: shown.length })}
      </Text>
      <View className="flex-row flex-wrap justify-between gap-y-3">
        {shown.map((key, index) => {
          const info = SPECIES[key]
          return (
            <Pressable
              key={key}
              accessibilityRole="button"
              onPress={() => router.push({ pathname: '/add', params: { species: key } })}
              testID={`species-${key}`}
              className={`w-[48.5%] items-center gap-1 rounded-3xl p-3 active:opacity-80 ${TINTS[index % TINTS.length]}`}
            >
              <PlantArt
                shape={info.shape}
                leaf={info.leaf}
                accent={'accent' in info ? info.accent : undefined}
                pot={(['clay', 'cream', 'sky', 'sun', 'sage', 'blush'] as const)[index % 6]!}
                size={90}
                still
              />
              <Text variant="label" className="text-center" numberOfLines={2}>
                {names.species(key)}
              </Text>
              <View className="flex-row gap-1.5">
                <Text variant="caption">{LIGHT_EMOJI[info.light]}</Text>
                <Text variant="caption" tone="muted">
                  💧 {t('library.every', { count: info.water })}
                </Text>
              </View>
              {info.toxic ? (
                <Text variant="caption" className="text-clay">
                  🐾 {t('library.toxicShort')}
                </Text>
              ) : (
                <Text variant="caption" className="text-success">
                  🐾 {t('library.petSafeShort')}
                </Text>
              )}
            </Pressable>
          )
        })}
        {!shown.length && (
          <Text tone="muted" className="w-full py-8 text-center">
            {t('library.empty')}
          </Text>
        )}
      </View>
    </Screen>
  )
}
