import { BRAND } from '@/brand'
import { dayKey, dueToday, useGardenStore } from '@/features/garden'
import { i18n } from '@/lib/i18n'
import type { Reminder } from '@/lib/reminders'

/** Names shown in a reminder before the rest are counted */
const NAMES_SHOWN = 3

/** One morning reminder a day for the next week, only on days when a plant needs water */
export const appReminders = (now = new Date()): Reminder[] => {
  const plants = useGardenStore.getState().plants
  const [hours = 8, minutes = 30] = (BRAND.reminderTimes[0] ?? '08:30').split(':').map(Number)
  const reminders: Reminder[] = []
  for (let day = 0; day < 7; day++) {
    const date = new Date(now)
    date.setDate(now.getDate() + day)
    date.setHours(hours, minutes, 0, 0)
    if (date <= now) continue
    const due = dueToday(plants, dayKey(date))
    if (!due.length) continue
    const names = due
      .slice(0, NAMES_SHOWN)
      .map((plant) => plant.name || i18n.t(`species.${plant.species}`))
      .join(', ')
    const more = due.length - NAMES_SHOWN
    reminders.push({
      id: date.toISOString(),
      date,
      title: i18n.t('reminders.title', { count: due.length }),
      body:
        more > 0
          ? i18n.t('reminders.bodyMore', { names, count: more })
          : i18n.t('reminders.body', { names }),
      url: '/',
    })
  }
  return reminders
}
