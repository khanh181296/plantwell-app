import { View } from 'react-native'

/** A slim water gauge: full and blue just after watering, empty and clay-coloured when due */
export function WaterGauge({ level, height = 8 }: { level: number; height?: number }) {
  const low = level < 0.25
  return (
    <View className="w-full overflow-hidden rounded-full bg-water/15" style={{ height }}>
      <View
        className={low ? 'h-full rounded-full bg-clay' : 'h-full rounded-full bg-water'}
        style={{ width: `${Math.max(6, level * 100)}%` }}
      />
    </View>
  )
}
