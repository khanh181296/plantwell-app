import { useMemo } from 'react'
import { useTranslation } from 'react-i18next'

import type { Plant } from './calc'
import type { SpeciesKey } from './species'

/** Translated species names, and a plant's own name falling back to its species */
export function useGardenNames() {
  const { t } = useTranslation()
  return useMemo(
    () => ({
      species: (key: SpeciesKey) => t(`species.${key}`),
      plant: (plant: Pick<Plant, 'name' | 'species'>) =>
        plant.name || t(`species.${plant.species}`),
    }),
    [t],
  )
}
