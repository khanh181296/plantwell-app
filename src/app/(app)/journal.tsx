import { useTranslation } from 'react-i18next'
import { View } from 'react-native'

import { CountUp } from '@/components/motion'
import { Screen, Text } from '@/components/ui'
import { careByDay, careStreak, fromKey, useGardenNames, useGardenStore } from '@/features/garden'
import { useToday } from '@/lib/utils'

const CARE_EMOJI = { water: '💧', feed: '🌼', mist: '🌫️', snooze: '⏰' } as const

/** Bars shown in the care chart */
const CHART_DAYS = 14

const BAR_COLORS = ['bg-leaf', 'bg-sky', 'bg-sun', 'bg-clay'] as const

export default function JournalScreen() {
  const { t, i18n } = useTranslation()
  const names = useGardenNames()
  useToday()
  const plants = useGardenStore((state) => state.plants)
  const log = useGardenStore((state) => state.log)
  const streak = careStreak(log)
  const chart = careByDay(log, CHART_DAYS)
  const peak = Math.max(3, ...chart.map((day) => day.count))
  const waterings = log.filter((care) => care.kind === 'water').length
  const recent = [...log].reverse().slice(0, 30)
  const label = new Intl.DateTimeFormat(i18n.language, { day: 'numeric' })
  const when = new Intl.DateTimeFormat(i18n.language, {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
  })
  const plantName = (id: string) => {
    const plant = plants.find((item) => item.id === id)
    return plant ? names.plant(plant) : t('journal.removedPlant')
  }

  return (
    <Screen scroll contentClassName="gap-5 pb-8">
      <Text variant="h1">{t('journal.title')}</Text>

      <View className="flex-row gap-3">
        <View className="flex-1 gap-1 rounded-3xl bg-sun/25 p-4">
          <Text className="text-2xl">🔥</Text>
          <CountUp value={streak} className="font-nunito-black text-3xl text-foreground" />
          <Text variant="caption" tone="muted">
            {t('journal.streak', { count: streak })}
          </Text>
        </View>
        <View className="flex-1 gap-1 rounded-3xl bg-water/15 p-4">
          <Text className="text-2xl">💧</Text>
          <CountUp value={waterings} className="font-nunito-black text-3xl text-foreground" />
          <Text variant="caption" tone="muted">
            {t('journal.waterings')}
          </Text>
        </View>
        <View className="flex-1 gap-1 rounded-3xl bg-leaf/20 p-4">
          <Text className="text-2xl">🪴</Text>
          <CountUp value={plants.length} className="font-nunito-black text-3xl text-foreground" />
          <Text variant="caption" tone="muted">
            {t('journal.plants')}
          </Text>
        </View>
      </View>

      <View className="gap-3 rounded-3xl border border-border bg-card p-4">
        <Text variant="h3">{t('journal.chart')}</Text>
        <View className="h-28 flex-row items-end gap-1">
          {chart.map((day, index) => (
            <View key={day.key} className="flex-1 items-center justify-end gap-1">
              <View
                className={`w-full rounded-t-lg ${day.count ? BAR_COLORS[index % BAR_COLORS.length] : 'bg-muted'}`}
                style={{ height: Math.max(4, (day.count / peak) * 88) }}
              />
              <Text variant="caption" tone="muted" className="text-[10px]">
                {label.format(fromKey(day.key))}
              </Text>
            </View>
          ))}
        </View>
      </View>

      <View className="gap-2">
        <Text variant="h3">{t('journal.history')}</Text>
        {recent.length ? (
          recent.map((care) => (
            <View
              key={care.id}
              className="flex-row items-center gap-3 rounded-2xl border border-border bg-card p-3"
            >
              <Text className="text-lg">{CARE_EMOJI[care.kind]}</Text>
              <View className="flex-1">
                <Text variant="label" numberOfLines={1}>
                  {plantName(care.plant)}
                </Text>
                <Text variant="caption" tone="muted">
                  {t(`plant.kinds.${care.kind}`)} · {when.format(care.at)}
                </Text>
              </View>
            </View>
          ))
        ) : (
          <View className="items-center gap-2 rounded-3xl border border-dashed border-border p-8">
            <Text className="text-5xl">📔</Text>
            <Text tone="muted" className="text-center">
              {t('journal.empty')}
            </Text>
          </View>
        )}
      </View>
    </Screen>
  )
}
