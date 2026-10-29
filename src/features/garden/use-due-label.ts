import { useTranslation } from 'react-i18next'

/** "2 days late", "today", "tomorrow" or "in 5 days" for a watering */
export function useDueLabel() {
  const { t } = useTranslation()
  return (days: number) =>
    days < 0
      ? t('garden.late', { count: -days })
      : days === 0
        ? t('garden.today')
        : days === 1
          ? t('garden.tomorrow')
          : t('garden.inDays', { count: days })
}
