import { localDateKey } from '@/lib/utils'

import type { PlantKind, Pot, Shape } from './species'

export type Plant = {
  id: string
  species: PlantKind
  /** The look picked for a plant the library does not know */
  shape?: Shape
  name: string
  room?: string
  pot: Pot
  /** Days between waterings */
  waterEvery: number
  /** YYYY-MM-DD of the last watering */
  lastWatered: string
  /** Days between feeds, 0 for none */
  feedEvery: number
  lastFed?: string
  /** Watering put off until this day because the soil was still damp */
  snoozedUntil?: string
  added: number
}

export type CareKind = 'water' | 'feed' | 'mist' | 'snooze'

export type Care = { id: string; plant: string; kind: CareKind; at: number }

export type Thirst = 'overdue' | 'today' | 'soon' | 'fine'

const DAY = 86_400_000

export const dayKey = (date: Date | number) => localDateKey(new Date(date))

export const fromKey = (key: string) => {
  const [year, month, day] = key.split('-').map(Number)
  return new Date(year!, month! - 1, day!)
}

export const addDays = (key: string, days: number) => {
  const date = fromKey(key)
  date.setDate(date.getDate() + days)
  return dayKey(date)
}

/** Whole days from `from` to `to`, both YYYY-MM-DD */
export const daysBetween = (from: string, to: string) =>
  Math.round((fromKey(to).getTime() - fromKey(from).getTime()) / DAY)

/** The day a plant next needs water, taking a snooze into account */
export function nextWater(plant: Plant) {
  const due = addDays(plant.lastWatered, plant.waterEvery)
  return plant.snoozedUntil && plant.snoozedUntil > due ? plant.snoozedUntil : due
}

/** Days until the next watering: negative when overdue */
export const daysUntilWater = (plant: Plant, today = dayKey(new Date())) =>
  daysBetween(today, nextWater(plant))

export function thirst(plant: Plant, today = dayKey(new Date())): Thirst {
  const left = daysUntilWater(plant, today)
  if (left < 0) return 'overdue'
  if (left === 0) return 'today'
  if (left === 1) return 'soon'
  return 'fine'
}

/** How full the plant's water gauge is, from 1 just watered to 0 when due */
export function waterLevel(plant: Plant, today = dayKey(new Date())) {
  const span = Math.max(1, daysBetween(plant.lastWatered, nextWater(plant)))
  return Math.min(1, Math.max(0, daysUntilWater(plant, today) / span))
}

/** Plants that need water today or are late, most overdue first */
export function dueToday(plants: readonly Plant[], today = dayKey(new Date())) {
  return plants
    .filter((plant) => daysUntilWater(plant, today) <= 0)
    .sort((a, b) => daysUntilWater(a, today) - daysUntilWater(b, today))
}

export function feedDue(plant: Plant, today = dayKey(new Date())) {
  if (!plant.feedEvery) return false
  return daysBetween(plant.lastFed ?? dayKey(plant.added), today) >= plant.feedEvery
}

/** The garden's mood: happy when nobody is late, worried when something is due, sad when late */
export function gardenMood(plants: readonly Plant[], today = dayKey(new Date())) {
  const states = plants.map((plant) => thirst(plant, today))
  if (states.includes('overdue')) return 'sad' as const
  if (states.includes('today')) return 'worried' as const
  return 'happy' as const
}

/** Care actions per day for the last `days` days, oldest first */
export function careByDay(log: readonly Care[], days: number, now = new Date()) {
  const counts = new Map<string, number>()
  for (const care of log) {
    if (care.kind === 'snooze') continue
    const key = dayKey(care.at)
    counts.set(key, (counts.get(key) ?? 0) + 1)
  }
  const today = dayKey(now)
  return Array.from({ length: days }, (_, i) => {
    const key = addDays(today, i - days + 1)
    return { key, count: counts.get(key) ?? 0 }
  })
}

/** Days in a row, up to today, with some care given (yesterday counts while today is open) */
export function careStreak(log: readonly Care[], now = new Date()) {
  const days = new Set(log.filter((care) => care.kind !== 'snooze').map((care) => dayKey(care.at)))
  let key = dayKey(now)
  if (!days.has(key)) key = addDays(key, -1)
  let count = 0
  while (days.has(key)) {
    count++
    key = addDays(key, -1)
  }
  return count
}
