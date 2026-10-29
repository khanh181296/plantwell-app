import * as Haptics from 'expo-haptics'
import { router } from 'expo-router'
import { Plus } from 'lucide-react-native'
import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Pressable, ScrollView, View } from 'react-native'

import { toast } from '@/components/feedback'
import { Icon, Screen, Text } from '@/components/ui'
import {
  daysUntilWater,
  dueToday,
  gardenMood,
  look,
  type Plant,
  PlantArt,
  SkyHeader,
  thirst,
  useDueLabel,
  useGardenNames,
  useGardenStore,
  WaterGauge,
  waterLevel,
} from '@/features/garden'
import { analytics } from '@/lib/analytics'
import { playEffect, useScreenMusic } from '@/lib/sound'
import { useToday } from '@/lib/utils'

/** How long a just-watered plant stays in the strip, so its animation can play */
const WATERED_LINGER_MS = 1800

/** Card tints cycled along the shelf, so the garden is never one colour */
const TINTS = ['bg-sun/20', 'bg-sky/25', 'bg-clay/15', 'bg-leaf/20'] as const

export default function ShelfScreen() {
  const { t } = useTranslation()
  const names = useGardenNames()
  const dueLabel = useDueLabel()
  const today = useToday()
  const plants = useGardenStore((state) => state.plants)
  useScreenMusic('greenhouse')
  /** Plants just watered, with the key that plays their watering animation */
  const [watered, setWatered] = useState<Record<string, number>>({})
  const due = dueToday(plants, today)
  // A plant just watered stays in the strip long enough to see it drink
  const strip = [...due, ...plants.filter((plant) => watered[plant.id] && !due.includes(plant))]
  const mood = gardenMood(plants, today)
  const hour = new Date().getHours()
  const greeting = hour < 5 ? 'night' : hour < 12 ? 'morning' : hour < 18 ? 'afternoon' : 'evening'

  const water = (plant: Plant) => {
    useGardenStore.getState().care(plant.id, 'water')
    void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success)
    playEffect('splash')
    setWatered((previous) => ({ ...previous, [plant.id]: (previous[plant.id] ?? 0) + 1 }))
    setTimeout(
      () =>
        setWatered((previous) => {
          const { [plant.id]: _done, ...rest } = previous
          return rest
        }),
      WATERED_LINGER_MS,
    )
    analytics.track({
      name: 'plant_watered',
      species: plant.species,
      late: daysUntilWater(plant, today) < 0,
    })
    toast.success(t('garden.watered', { name: names.plant(plant) }))
  }

  return (
    <View className="flex-1 bg-background">
      <Screen scroll contentClassName="gap-5 pb-28">
        <SkyHeader hour={hour}>
          <Text variant="label" className="text-foreground/70">
            {t(`garden.greeting.${greeting}`)}
          </Text>
          <Text variant="h1">{t('garden.title')}</Text>
          <Text className="text-foreground/80">
            {!plants.length
              ? t('garden.moodEmpty')
              : mood === 'happy'
                ? t('garden.moodHappy')
                : t('garden.moodDue', { count: due.length })}
          </Text>
        </SkyHeader>

        {strip.length > 0 && (
          <View className="gap-3">
            <View className="flex-row items-center justify-between">
              <Text variant="h3">💧 {t('garden.dueTitle')}</Text>
              <Text variant="label" className="text-water">
                {due.length}
              </Text>
            </View>
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              className="grow-0"
              contentContainerClassName="gap-3"
            >
              {strip.map((plant) => {
                const art = look(plant.species, plant.shape)
                const done = Boolean(watered[plant.id])
                return (
                  <View
                    key={plant.id}
                    className="w-36 items-center gap-2 rounded-3xl bg-water/10 p-3"
                  >
                    <PlantArt
                      {...art}
                      pot={plant.pot}
                      state={thirst(plant, today)}
                      size={84}
                      waterKey={watered[plant.id] ?? 0}
                    />
                    <Text variant="label" numberOfLines={1}>
                      {names.plant(plant)}
                    </Text>
                    <Text
                      variant="caption"
                      className={
                        daysUntilWater(plant, today) < 0 ? 'text-clay' : 'text-muted-foreground'
                      }
                    >
                      {dueLabel(daysUntilWater(plant, today))}
                    </Text>
                    <Pressable
                      accessibilityRole="button"
                      accessibilityLabel={t('garden.waterLabel', { name: names.plant(plant) })}
                      accessibilityState={{ disabled: done }}
                      disabled={done}
                      onPress={() => water(plant)}
                      testID={`water-${plant.id}`}
                      className={
                        done
                          ? 'h-10 w-full flex-row items-center justify-center gap-1 rounded-full bg-success/80'
                          : 'h-10 w-full flex-row items-center justify-center gap-1 rounded-full bg-water active:scale-95'
                      }
                    >
                      <Text variant="label" className="text-white">
                        {done ? `✓ ${t('garden.wateredShort')}` : `💧 ${t('garden.water')}`}
                      </Text>
                    </Pressable>
                  </View>
                )
              })}
            </ScrollView>
          </View>
        )}

        <View className="flex-row items-center justify-between">
          <Text variant="h3">🪴 {t('garden.shelf')}</Text>
          <Text variant="label" tone="muted">
            {t('garden.count', { count: plants.length })}
          </Text>
        </View>

        {plants.length ? (
          <View className="flex-row flex-wrap justify-between gap-y-1">
            {plants.map((plant, index) => {
              const art = look(plant.species, plant.shape)
              const left = daysUntilWater(plant, today)
              return (
                <View key={plant.id} className="w-[48.5%]">
                  <Pressable
                    accessibilityRole="button"
                    onPress={() => router.push({ pathname: '/plant', params: { id: plant.id } })}
                    testID={`plant-${plant.id}`}
                    className={`items-center gap-1 rounded-t-3xl px-3 pb-2 pt-3 active:opacity-80 ${TINTS[index % TINTS.length]}`}
                  >
                    <View className="items-center justify-center">
                      <PlantArt
                        {...art}
                        pot={plant.pot}
                        state={thirst(plant, today)}
                        size={110}
                        waterKey={watered[plant.id] ?? 0}
                      />
                    </View>
                    <Text variant="label" numberOfLines={1}>
                      {names.plant(plant)}
                    </Text>
                    <WaterGauge level={waterLevel(plant, today)} />
                    <Text
                      variant="caption"
                      className={left < 0 ? 'text-clay' : 'text-muted-foreground'}
                    >
                      💧 {dueLabel(left)}
                    </Text>
                  </Pressable>
                  {/* The wooden shelf board under each plant */}
                  <View className="h-3 rounded-b-xl bg-soil/80" />
                  <View className="mx-3 h-1.5 rounded-b-lg bg-soil/40" />
                </View>
              )
            })}
          </View>
        ) : (
          <Pressable
            accessibilityRole="button"
            onPress={() => router.push('/library')}
            className="items-center gap-3 rounded-3xl border-2 border-dashed border-leaf/50 bg-leaf/10 p-8 active:opacity-80"
          >
            <PlantArt shape="monstera" leaf="#2F7A45" pot="clay" size={120} />
            <Text variant="h3" className="text-center">
              {t('garden.emptyTitle')}
            </Text>
            <Text tone="muted" className="text-center">
              {t('garden.emptyHint')}
            </Text>
          </Pressable>
        )}
        <Text variant="caption" tone="muted" className="text-center">
          {t('garden.soilTip')}
        </Text>
      </Screen>

      <Pressable
        accessibilityRole="button"
        accessibilityLabel={t('garden.add')}
        onPress={() => router.push('/library')}
        testID="add-plant"
        className="absolute bottom-6 right-5 h-14 flex-row items-center gap-2 rounded-full bg-clay px-5 shadow-lg active:scale-95"
      >
        <Icon as={Plus} size={22} color="primary-foreground" />
        <Text variant="h3" className="text-white">
          {t('garden.add')}
        </Text>
      </Pressable>
    </View>
  )
}
