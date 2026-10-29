import * as Haptics from 'expo-haptics'
import { router, useLocalSearchParams } from 'expo-router'
import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Pressable, View } from 'react-native'
import { useSafeAreaInsets } from 'react-native-safe-area-context'

import { toast } from '@/components/feedback'
import { SubScreen } from '@/components/layout/sub-screen'
import { Button, Chip, Input, Text } from '@/components/ui'
import {
  addDays,
  CareFacts,
  dayKey,
  PlantArt,
  type Pot,
  POT_COLOR,
  POTS,
  SPECIES,
  SPECIES_KEYS,
  type SpeciesKey,
  useGardenNames,
  useGardenStore,
  WATER_CHOICES,
} from '@/features/garden'
import { maybeShowInterstitial } from '@/lib/ads'
import { analytics } from '@/lib/analytics'
import { playEffect } from '@/lib/sound'

const ROOMS = ['living', 'bedroom', 'kitchen', 'balcony', 'office', 'bathroom'] as const

const LAST_WATERED = [0, 2, 5, 7] as const

/** Adds a plant from the library to the shelf */
export default function AddScreen() {
  const { t } = useTranslation()
  const names = useGardenNames()
  const insets = useSafeAreaInsets()
  const params = useLocalSearchParams<{ species?: string }>()
  const key = SPECIES_KEYS.includes(params.species as SpeciesKey)
    ? (params.species as SpeciesKey)
    : 'pothos'
  const info = SPECIES[key]
  const [name, setName] = useState('')
  const [room, setRoom] = useState<(typeof ROOMS)[number] | null>(null)
  const [pot, setPot] = useState<Pot>('clay')
  const [ago, setAgo] = useState<number>(0)
  const [every, setEvery] = useState<number>(info.water)

  const save = () => {
    const today = dayKey(new Date())
    useGardenStore.getState().add({
      species: key,
      name,
      room: room ? t(`rooms.${room}`) : undefined,
      pot,
      waterEvery: every,
      lastWatered: addDays(today, -ago),
      feedEvery: info.feed,
      lastFed: today,
    })
    void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success)
    playEffect('sprout')
    analytics.track({ name: 'plant_added', species: key })
    toast.success(t('add.added', { name: name.trim() || names.species(key) }))
    router.dismissTo('/')
    maybeShowInterstitial()
  }

  return (
    <SubScreen
      title={names.species(key)}
      footer={
        <View className="px-5 pt-2" style={{ paddingBottom: insets.bottom + 12 }}>
          <Button label={t('add.save')} onPress={save} testID="save-plant" />
        </View>
      }
    >
      <View className="items-center rounded-3xl bg-leaf/15 py-4">
        <PlantArt
          shape={info.shape}
          leaf={info.leaf}
          accent={'accent' in info ? info.accent : undefined}
          pot={pot}
          size={150}
        />
      </View>

      <CareFacts speciesKey={key} />

      <Input
        label={t('add.name')}
        placeholder={names.species(key)}
        value={name}
        onChangeText={setName}
        maxLength={24}
        testID="plant-name"
      />

      <Section title={t('add.pot')}>
        {POTS.map((value) => (
          <Pressable
            key={value}
            accessibilityRole="button"
            accessibilityLabel={t(`pots.${value}`)}
            accessibilityState={{ selected: pot === value }}
            onPress={() => {
              void Haptics.selectionAsync()
              playEffect('tap')
              setPot(value)
            }}
            className={
              pot === value
                ? 'size-12 items-center justify-center rounded-full border-4 border-foreground/70'
                : 'size-12 items-center justify-center rounded-full border-4 border-transparent'
            }
          >
            <View
              className="size-9 rounded-full"
              style={{ backgroundColor: POT_COLOR[value].body }}
            />
          </Pressable>
        ))}
      </Section>

      <Section title={t('add.room')}>
        {ROOMS.map((value) => (
          <Chip
            key={value}
            label={t(`rooms.${value}`)}
            selected={room === value}
            onPress={() => setRoom(room === value ? null : value)}
          />
        ))}
      </Section>

      <Section title={t('add.lastWatered')}>
        {LAST_WATERED.map((value) => (
          <Chip
            key={value}
            label={value === 0 ? t('garden.today') : t('add.daysAgo', { count: value })}
            selected={ago === value}
            onPress={() => setAgo(value)}
          />
        ))}
      </Section>

      <Section title={t('add.every')}>
        {WATER_CHOICES.map((value) => (
          <Chip
            key={value}
            label={t('library.every', { count: value })}
            selected={every === value}
            onPress={() => setEvery(value)}
          />
        ))}
      </Section>
      <Text variant="caption" tone="muted">
        {t('garden.soilTip')}
      </Text>
    </SubScreen>
  )
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <View className="gap-2">
      <Text variant="label">{title}</Text>
      <View className="flex-row flex-wrap gap-2">{children}</View>
    </View>
  )
}
