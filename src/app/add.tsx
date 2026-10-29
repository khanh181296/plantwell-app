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
  CUSTOM,
  dayKey,
  look,
  PlantArt,
  type PlantKind,
  type Pot,
  POT_COLOR,
  POTS,
  type Shape,
  SHAPES,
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

/** Defaults for a plant the library does not know */
const CUSTOM_WATER = 7
const CUSTOM_FEED = 30

/**
 * Adds a plant to the shelf (`?species=` from the library, or `custom`) or edits one
 * already there (`?id=`).
 */
export default function AddScreen() {
  const { t } = useTranslation()
  const names = useGardenNames()
  const insets = useSafeAreaInsets()
  const params = useLocalSearchParams<{ species?: string; id?: string }>()
  const existing = useGardenStore((state) => state.plants.find((plant) => plant.id === params.id))
  const kind: PlantKind =
    existing?.species ??
    (params.species === CUSTOM
      ? CUSTOM
      : SPECIES_KEYS.includes(params.species as SpeciesKey)
        ? (params.species as SpeciesKey)
        : 'pothos')
  const custom = kind === CUSTOM
  const info = custom ? undefined : SPECIES[kind]
  const roomKey = ROOMS.find((value) => t(`rooms.${value}`) === existing?.room) ?? null
  const [name, setName] = useState(existing?.name ?? '')
  const [shape, setShape] = useState<Shape>(existing?.shape ?? 'herb')
  const [room, setRoom] = useState<(typeof ROOMS)[number] | null>(roomKey)
  const [pot, setPot] = useState<Pot>(existing?.pot ?? 'clay')
  const [ago, setAgo] = useState<number>(0)
  const [every, setEvery] = useState<number>(existing?.waterEvery ?? info?.water ?? CUSTOM_WATER)

  const save = () => {
    const trimmed = name.trim()
    if (custom && !trimmed) {
      toast.error(t('add.nameRequired'))
      return
    }
    const store = useGardenStore.getState()
    const values = {
      name: trimmed,
      room: room ? t(`rooms.${room}`) : undefined,
      pot,
      waterEvery: every,
      ...(custom ? { shape } : {}),
    }
    if (existing) {
      store.update(existing.id, values)
      toast.success(t('add.saved'))
      router.back()
      return
    }
    const today = dayKey(new Date())
    store.add({
      ...values,
      species: kind,
      lastWatered: addDays(today, -ago),
      feedEvery: info?.feed ?? CUSTOM_FEED,
      lastFed: today,
    })
    void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success)
    playEffect('sprout')
    analytics.track({ name: 'plant_added', species: kind })
    toast.success(t('add.added', { name: trimmed || names.species(kind) }))
    router.dismissTo('/')
    maybeShowInterstitial()
  }

  const pick = () => {
    void Haptics.selectionAsync()
    playEffect('tap')
  }

  return (
    <SubScreen
      title={existing ? t('add.titleEdit') : names.species(kind)}
      footer={
        <View className="px-5 pt-2" style={{ paddingBottom: insets.bottom + 12 }}>
          <Button
            label={existing ? t('add.saveEdit') : t('add.save')}
            onPress={save}
            testID="save-plant"
          />
        </View>
      }
    >
      <View className="items-center rounded-3xl bg-leaf/15 py-4">
        <PlantArt {...look(kind, shape)} pot={pot} size={150} />
      </View>

      {info && !existing && <CareFacts speciesKey={kind as SpeciesKey} />}

      <Input
        label={custom ? t('add.nameCustom') : t('add.name')}
        placeholder={custom ? t('add.nameCustomPlaceholder') : names.species(kind)}
        value={name}
        onChangeText={setName}
        maxLength={24}
        testID="plant-name"
      />

      {custom && (
        <Section title={t('add.shape')}>
          {SHAPES.map((value) => (
            <Pressable
              key={value}
              accessibilityRole="button"
              accessibilityLabel={t(`shapes.${value}`)}
              accessibilityState={{ selected: shape === value }}
              onPress={() => {
                pick()
                setShape(value)
              }}
              className={
                shape === value
                  ? 'items-center rounded-2xl border-2 border-primary bg-leaf/15 px-1'
                  : 'items-center rounded-2xl border-2 border-transparent bg-muted px-1'
              }
            >
              <PlantArt {...look(CUSTOM, value)} pot={pot} size={54} still />
            </Pressable>
          ))}
        </Section>
      )}

      <Section title={t('add.pot')}>
        {POTS.map((value) => (
          <Pressable
            key={value}
            accessibilityRole="button"
            accessibilityLabel={t(`pots.${value}`)}
            accessibilityState={{ selected: pot === value }}
            onPress={() => {
              pick()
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

      {!existing && (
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
      )}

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
