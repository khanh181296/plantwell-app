import { Redirect, Tabs } from 'expo-router'
import { useEffect } from 'react'
import { useTranslation } from 'react-i18next'

import { BRAND } from '@/brand'
import { GardenTabBar } from '@/components/navigation/garden-tab-bar'
import { appReminders, useAppStore } from '@/features/app'
import { useGardenStore } from '@/features/garden'
import { scheduleReminders } from '@/lib/reminders'

/** Keeps the watering reminders in step with the shelf */
function useReminderSync() {
  useEffect(
    () =>
      useGardenStore.subscribe((state, previous) => {
        if (state.plants === previous.plants || !useAppStore.getState().remindersEnabled) return
        void scheduleReminders(appReminders())
      }),
    [],
  )
}

export default function AppLayout() {
  const { t } = useTranslation()
  const onboarded = useAppStore((state) => state.onboarded)
  useReminderSync()

  if (!onboarded) return <Redirect href="/welcome" />

  return (
    <Tabs
      tabBar={(props) => <GardenTabBar {...props} emoji={BRAND.tabEmoji} />}
      screenOptions={{ headerShown: false }}
    >
      <Tabs.Screen
        name="index"
        options={{ title: t('tabs.home'), tabBarButtonTestID: 'tab-home' }}
      />
      <Tabs.Screen name="library" options={{ title: t('tabs.library') }} />
      <Tabs.Screen name="journal" options={{ title: t('tabs.journal') }} />
      <Tabs.Screen name="settings" options={{ title: t('tabs.settings') }} />
    </Tabs>
  )
}
