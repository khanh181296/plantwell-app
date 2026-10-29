import * as Haptics from 'expo-haptics'
import { router, useLocalSearchParams } from 'expo-router'
import { X } from 'lucide-react-native'
import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Pressable, View } from 'react-native'

import { dialog, toast } from '@/components/feedback'
import { SubScreen } from '@/components/layout/sub-screen'
import { Confetti } from '@/components/motion'
import { Button, Chip, Icon, Text } from '@/components/ui'
import {
  CareFacts,
  type CareKind,
  daysUntilWater,
  feedDue,
  PlantArt,
  SNOOZE_DAYS,
  SPECIES,
  thirst,
  useDueLabel,
  useGardenNames,
  useGardenStore,
  WATER_CHOICES,
  WaterGauge,
  waterLevel,
} from '@/features/garden'
import { analytics } from '@/lib/analytics'
import { playEffect } from '@/lib/sound'
import { useToday } from '@/lib/utils'

const CARE_EMOJI: Record<CareKind, string> = { water: '💧', feed: '🌼', mist: '🌫️', snooze: '⏰' }

/** One plant: its mood, watering, feeding, schedule and care history */
export default function PlantScreen() {
  const { t, i18n } = useTranslation()
  const names = useGardenNames()
  const dueLabel = useDueLabel()
  const today = useToday()
  const { id } = useLocalSearchParams<{ id?: string }>()
  const plant = useGardenStore((state) => state.plants.find((item) => item.id === id))
  const log = useGardenStore((state) => state.log)
  const [burst, setBurst] = useState(0)

  if (!plant) {
    return (
      <SubScreen title={t('plant.missing')}>
        <Button label={t('common.back')} onPress={() => router.back()} />
      </SubScreen>
    )
  }

  const info = SPECIES[plant.species]
  const left = daysUntilWater(plant, today)
  const history = log
    .filter((care) => care.plant === plant.id)
    .reverse()
    .slice(0, 20)
  const when = new Intl.DateTimeFormat(i18n.language, {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
  })

  const care = (kind: CareKind) => {
    useGardenStore.getState().care(plant.id, kind)
    analytics.track({ name: 'plant_care', kind })
    if (kind === 'water') {
      void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success)
      playEffect('splash')
      setBurst((value) => value + 1)
      toast.success(t('garden.watered', { name: names.plant(plant) }))
    } else if (kind === 'feed') {
      void Haptics.selectionAsync()
      playEffect('sprout')
      toast.success(t('plant.fed'))
    } else {
      void Haptics.selectionAsync()
      playEffect('tap')
      toast.info(t('plant.snoozed', { count: SNOOZE_DAYS }))
    }
  }

  const remove = async () => {
    const confirmed = await dialog.confirm({
      title: t('plant.removeConfirm', { name: names.plant(plant) }),
      message: t('plant.removeHint'),
      confirmLabel: t('common.delete'),
      destructive: true,
    })
    if (!confirmed) return
    useGardenStore.getState().remove(plant.id)
    router.back()
  }

  return (
    <SubScreen
      title={names.plant(plant)}
      subtitle={[names.species(plant.species), plant.room].filter(Boolean).join(' · ')}
    >
      <View className="items-center overflow-hidden rounded-3xl bg-sky/20 py-4">
        {burst > 0 && <Confetti burstKey={String(burst)} emojis={['💧', '💦', '✨', '🌱']} />}
        <PlantArt
          shape={info.shape}
          leaf={info.leaf}
          accent={'accent' in info ? info.accent : undefined}
          pot={plant.pot}
          state={thirst(plant, today)}
          size={170}
        />
      </View>

      <View className="gap-2 rounded-3xl bg-water/10 p-4">
        <View className="flex-row items-center justify-between">
          <Text variant="h3">💧 {t('plant.nextWater')}</Text>
          <Text variant="label" className={left < 0 ? 'text-clay' : 'text-water'}>
            {dueLabel(left)}
          </Text>
        </View>
        <WaterGauge level={waterLevel(plant, today)} height={12} />
        <View className="flex-row gap-2 pt-1">
          <Pressable
            accessibilityRole="button"
            onPress={() => care('water')}
            testID="water-now"
            className="h-12 flex-1 items-center justify-center rounded-full bg-water active:scale-95"
          >
            <Text variant="h3" className="text-white">
              💧 {t('garden.water')}
            </Text>
          </Pressable>
          {left <= 0 && (
            <Pressable
              accessibilityRole="button"
              onPress={() => care('snooze')}
              testID="snooze"
              className="h-12 items-center justify-center rounded-full bg-muted px-4 active:scale-95"
            >
              <Text variant="label">{t('plant.stillDamp')}</Text>
            </Pressable>
          )}
        </View>
      </View>

      {plant.feedEvery > 0 && (
        <View className="flex-row items-center gap-3 rounded-3xl bg-sun/20 p-4">
          <Text className="text-2xl">🌼</Text>
          <View className="flex-1">
            <Text variant="label">{t('plant.feed')}</Text>
            <Text variant="caption" tone="muted">
              {feedDue(plant, today)
                ? t('plant.feedDue')
                : t('plant.feedEvery', { count: plant.feedEvery })}
            </Text>
          </View>
          <Button
            label={t('plant.feedNow')}
            size="sm"
            variant="secondary"
            onPress={() => care('feed')}
          />
        </View>
      )}

      <View className="gap-2">
        <Text variant="label">{t('add.every')}</Text>
        <View className="flex-row flex-wrap gap-2">
          {WATER_CHOICES.map((value) => (
            <Chip
              key={value}
              label={t('library.every', { count: value })}
              selected={plant.waterEvery === value}
              onPress={() => useGardenStore.getState().update(plant.id, { waterEvery: value })}
            />
          ))}
        </View>
      </View>

      <CareFacts speciesKey={plant.species} />

      {history.length > 0 && (
        <View className="gap-2">
          <Text variant="h3">{t('plant.history')}</Text>
          {history.map((entry) => (
            <View
              key={entry.id}
              className="flex-row items-center gap-3 rounded-2xl border border-border bg-card p-3"
            >
              <Text className="text-lg">{CARE_EMOJI[entry.kind]}</Text>
              <Text className="flex-1">
                {t(`plant.kinds.${entry.kind}`)} · {when.format(entry.at)}
              </Text>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel={t('common.delete')}
                onPress={() => useGardenStore.getState().removeCare(entry.id)}
                hitSlop={6}
                className="size-8 items-center justify-center rounded-full bg-muted active:scale-90"
              >
                <Icon as={X} size={16} color="muted-foreground" />
              </Pressable>
            </View>
          ))}
        </View>
      )}

      <Button label={t('plant.remove')} variant="ghost" onPress={() => void remove()} />
    </SubScreen>
  )
}
