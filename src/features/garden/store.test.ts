import { addDays, dayKey } from './calc'
import { SNOOZE_DAYS, useGardenStore } from './store'

const now = new Date(2026, 9, 29, 9)
const today = dayKey(now)

beforeEach(() => useGardenStore.setState({ plants: [], log: [] }))

const addPothos = () =>
  useGardenStore.getState().add(
    {
      species: 'pothos',
      name: '  Leafy ',
      pot: 'sky',
      waterEvery: 7,
      lastWatered: addDays(today, -9),
      feedEvery: 30,
    },
    now,
  )

describe('garden store', () => {
  it('adds plants with a trimmed name', () => {
    expect(addPothos().name).toBe('Leafy')
  })

  it('waters, snoozes and feeds, logging each', () => {
    const { id } = addPothos()
    const store = useGardenStore.getState()
    store.care(id, 'snooze', now)
    expect(useGardenStore.getState().plants[0]?.snoozedUntil).toBe(addDays(today, SNOOZE_DAYS))
    store.care(id, 'water', now)
    expect(useGardenStore.getState().plants[0]).toMatchObject({
      lastWatered: today,
      snoozedUntil: undefined,
    })
    store.care(id, 'feed', now)
    expect(useGardenStore.getState().plants[0]?.lastFed).toBe(today)
    expect(useGardenStore.getState().log.map((care) => care.kind)).toEqual([
      'snooze',
      'water',
      'feed',
    ])
  })

  it('rolls a plant back when a mistaken watering is removed', () => {
    const { id } = addPothos()
    const store = useGardenStore.getState()
    store.care(id, 'water', new Date(2026, 9, 25, 9))
    store.care(id, 'water', now)
    const latest = useGardenStore.getState().log.at(-1)!
    store.removeCare(latest.id)
    expect(useGardenStore.getState().plants[0]?.lastWatered).toBe('2026-10-25')
  })

  it('removes a plant with its history', () => {
    const { id } = addPothos()
    useGardenStore.getState().care(id, 'water', now)
    useGardenStore.getState().remove(id)
    expect(useGardenStore.getState()).toMatchObject({ plants: [], log: [] })
  })
})
