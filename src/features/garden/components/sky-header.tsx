import { LinearGradient } from 'expo-linear-gradient'
import type { PropsWithChildren } from 'react'
import { View } from 'react-native'
import Svg, { Circle, Path } from 'react-native-svg'

import { useThemeColors } from '@/lib/theme'

type Time = 'morning' | 'day' | 'evening' | 'night'

export const timeOfDay = (hour: number): Time =>
  hour < 5 ? 'night' : hour < 10 ? 'morning' : hour < 17 ? 'day' : hour < 20 ? 'evening' : 'night'

const SKY: Record<Time, { light: [string, string]; dark: [string, string] }> = {
  morning: { light: ['#FFE3B8', '#BFE3F5'], dark: ['#4A3B2E', '#24384A'] },
  day: { light: ['#BFE6FA', '#E9F7EC'], dark: ['#1F3A4D', '#1E3328'] },
  evening: { light: ['#FFC7A0', '#F7D9E6'], dark: ['#4A2E2A', '#2E2438'] },
  night: { light: ['#B9C3F0', '#E6E2F5'], dark: ['#1A1F3A', '#22213A'] },
}

/** A sky that follows the time of day, with the sun or moon in the corner */
export function SkyHeader({ hour, children }: PropsWithChildren<{ hour: number }>) {
  const { scheme } = useThemeColors()
  const time = timeOfDay(hour)
  const night = time === 'night'
  return (
    <LinearGradient
      colors={SKY[time][scheme]}
      start={{ x: 0, y: 0 }}
      end={{ x: 1, y: 1 }}
      style={{ borderRadius: 32, overflow: 'hidden' }}
    >
      <View pointerEvents="none" style={{ position: 'absolute', right: 14, top: 12 }}>
        <Svg width={64} height={64} viewBox="0 0 64 64">
          {night ? (
            <Path d="M40 10 A22 22 0 1 0 54 44 A18 18 0 1 1 40 10 Z" fill="#FFF3C4" />
          ) : (
            <>
              <Circle cx={32} cy={32} r={14} fill="#FFD66B" />
              {Array.from({ length: 8 }, (_, i) => (
                <Path
                  key={i}
                  d="M32 6 V12"
                  stroke="#FFD66B"
                  strokeWidth={3}
                  strokeLinecap="round"
                  transform={`rotate(${i * 45} 32 32)`}
                />
              ))}
            </>
          )}
        </Svg>
      </View>
      <View pointerEvents="none" style={{ position: 'absolute', left: -20, bottom: -8 }}>
        <Svg width={140} height={46} viewBox="0 0 140 46">
          <Path
            d="M10 40 Q14 20 34 24 Q42 6 64 14 Q80 4 92 22 Q112 18 114 40 Z"
            fill="#FFFFFF"
            opacity={night ? 0.12 : 0.55}
          />
        </Svg>
      </View>
      <View className="gap-1 p-5 pr-20">{children}</View>
    </LinearGradient>
  )
}
