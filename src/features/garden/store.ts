import { create } from 'zustand'
import { createJSONStorage, persist } from 'zustand/middleware'

import { zustandStorage } from '@/lib/storage'

import { addDays, type Care, type CareKind, dayKey, type Plant } from './calc'

/** Care entries kept; older ones are dropped */
const MAX_LOG = 3000

/** Days a watering is put off when the soil is still damp */
export const SNOOZE_DAYS = 2

type NewPlant = Omit<Plant, 'id' | 'added'>

type GardenState = {
  plants: Plant[]
  log: Care[]
  add: (plant: NewPlant, now?: Date) => Plant
  update: (id: string, patch: Partial<NewPlant>) => void
  remove: (id: string) => void
  /** Records care for a plant and moves its schedule on */
  care: (id: string, kind: CareKind, now?: Date) => void
  removeCare: (id: string) => void
}

const newId = (now: number) => `${now}-${Math.random().toString(36).slice(2, 8)}`

export const useGardenStore = create<GardenState>()(
  persist(
    (set, get) => ({
      plants: [],
      log: [],
      add: (plant, now = new Date()) => {
        const created: Plant = {
          ...plant,
          name: plant.name.trim(),
          id: newId(now.getTime()),
          added: now.getTime(),
        }
        set({ plants: [...get().plants, created] })
        return created
      },
      update: (id, patch) =>
        set({
          plants: get().plants.map((plant) =>
            plant.id === id
              ? {
                  ...plant,
                  ...patch,
                  ...(patch.name !== undefined ? { name: patch.name.trim() } : {}),
                }
              : plant,
          ),
        }),
      remove: (id) =>
        set({
          plants: get().plants.filter((plant) => plant.id !== id),
          log: get().log.filter((care) => care.plant !== id),
        }),
      care: (id, kind, now = new Date()) => {
        const today = dayKey(now)
        set({
          plants: get().plants.map((plant) => {
            if (plant.id !== id) return plant
            if (kind === 'water') return { ...plant, lastWatered: today, snoozedUntil: undefined }
            if (kind === 'feed') return { ...plant, lastFed: today }
            if (kind === 'snooze') return { ...plant, snoozedUntil: addDays(today, SNOOZE_DAYS) }
            return plant
          }),
          log: [
            ...get().log,
            { id: newId(now.getTime()), plant: id, kind, at: now.getTime() },
          ].slice(-MAX_LOG),
        })
      },
      removeCare: (id) => {
        const removed = get().log.find((care) => care.id === id)
        const log = get().log.filter((care) => care.id !== id)
        if (!removed || removed.kind === 'mist') return set({ log })
        // Undoing a watering, feed or snooze rolls the plant back to the one before it
        const previous = log
          .filter((care) => care.plant === removed.plant && care.kind === removed.kind)
          .at(-1)
        set({
          log,
          plants: get().plants.map((plant) => {
            if (plant.id !== removed.plant) return plant
            if (removed.kind === 'snooze') return { ...plant, snoozedUntil: undefined }
            if (!previous) return plant
            const day = dayKey(previous.at)
            return removed.kind === 'water'
              ? { ...plant, lastWatered: day }
              : { ...plant, lastFed: day }
          }),
        })
      },
    }),
    { name: 'garden', storage: createJSONStorage(() => zustandStorage) },
  ),
)
