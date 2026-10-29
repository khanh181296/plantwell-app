import {
  addDays,
  careByDay,
  careStreak,
  daysUntilWater,
  dueToday,
  feedDue,
  gardenMood,
  nextWater,
  type Plant,
  thirst,
  waterLevel,
} from './calc'
import { SPECIES, SPECIES_KEYS } from './species'

const today = '2026-10-29'

const plant = (over: Partial<Plant> = {}): Plant => ({
  id: 'p1',
  species: 'pothos',
  name: '',
  pot: 'clay',
  waterEvery: 7,
  lastWatered: addDays(today, -3),
  feedEvery: 30,
  added: new Date(2026, 8, 1).getTime(),
  ...over,
})

describe('watering schedule', () => {
  it('counts down to the next watering and marks thirst', () => {
    expect(nextWater(plant())).toBe('2026-11-02')
    expect(daysUntilWater(plant(), today)).toBe(4)
    expect(thirst(plant(), today)).toBe('fine')
    expect(thirst(plant({ lastWatered: addDays(today, -6) }), today)).toBe('soon')
    expect(thirst(plant({ lastWatered: addDays(today, -7) }), today)).toBe('today')
    expect(thirst(plant({ lastWatered: addDays(today, -9) }), today)).toBe('overdue')
  })

  it('lets a snooze push a due watering back, never earlier', () => {
    const late = plant({ lastWatered: addDays(today, -8), snoozedUntil: addDays(today, 2) })
    expect(daysUntilWater(late, today)).toBe(2)
    const early = plant({ snoozedUntil: addDays(today, 1) })
    expect(daysUntilWater(early, today)).toBe(4)
  })

  it('fills the gauge after watering and empties it when due', () => {
    expect(waterLevel(plant({ lastWatered: today }), today)).toBe(1)
    expect(waterLevel(plant({ lastWatered: addDays(today, -7) }), today)).toBe(0)
    expect(waterLevel(plant({ lastWatered: addDays(today, -20) }), today)).toBe(0)
  })

  it('lists what needs water today, most overdue first, and sets the mood', () => {
    const plants = [
      plant({ id: 'fine' }),
      plant({ id: 'due', lastWatered: addDays(today, -7) }),
      plant({ id: 'late', lastWatered: addDays(today, -10) }),
    ]
    expect(dueToday(plants, today).map((item) => item.id)).toEqual(['late', 'due'])
    expect(gardenMood(plants, today)).toBe('sad')
    expect(gardenMood([plants[0]!], today)).toBe('happy')
    expect(gardenMood([plants[1]!], today)).toBe('worried')
  })

  it('knows when a plant is due a feed', () => {
    expect(feedDue(plant({ lastFed: addDays(today, -30) }), today)).toBe(true)
    expect(feedDue(plant({ lastFed: addDays(today, -10) }), today)).toBe(false)
    expect(feedDue(plant({ feedEvery: 0 }), today)).toBe(false)
  })
})

describe('care journal', () => {
  const at = (daysAgo: number) => new Date(2026, 9, 29 - daysAgo, 9).getTime()
  const now = new Date(2026, 9, 29, 20)

  it('counts care per day, leaving snoozes out', () => {
    const log = [
      { id: 'a', plant: 'p', kind: 'water' as const, at: at(0) },
      { id: 'b', plant: 'p', kind: 'feed' as const, at: at(0) },
      { id: 'c', plant: 'p', kind: 'snooze' as const, at: at(1) },
    ]
    expect(careByDay(log, 2, now).map((day) => day.count)).toEqual([0, 2])
  })

  it('counts days of care in a row', () => {
    const log = [0, 1, 2, 4].map((d) => ({
      id: String(d),
      plant: 'p',
      kind: 'water' as const,
      at: at(d),
    }))
    expect(careStreak(log, now)).toBe(3)
    expect(careStreak(log.slice(1), now)).toBe(2)
  })
})

describe('species data', () => {
  it('has sane care values for every plant', () => {
    for (const key of SPECIES_KEYS) {
      const info = SPECIES[key]
      expect(info.water).toBeGreaterThanOrEqual(2)
      expect(info.water).toBeLessThanOrEqual(30)
      expect(info.leaf).toMatch(/^#[0-9A-F]{6}$/i)
    }
    expect(SPECIES.cactus.toxic).toBe(false)
    expect(SPECIES.pothos.toxic).toBe(true)
  })
})
