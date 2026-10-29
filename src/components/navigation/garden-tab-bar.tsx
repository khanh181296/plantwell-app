import * as Haptics from 'expo-haptics'
import { useEffect } from 'react'
import { Pressable, View } from 'react-native'
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withSequence,
  withSpring,
  withTiming,
} from 'react-native-reanimated'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import Svg, { Path } from 'react-native-svg'

import { Text } from '@/components/ui'
import { playEffect } from '@/lib/sound'
import { useThemeColors } from '@/lib/theme'

import type { TabBarProps } from './fun-tab-bar'

type Tone = 'leaf' | 'sky' | 'sun' | 'clay'

/** Each tab keeps its own colour, so the bar reads like a row of different pots */
const TONE: Record<Tone, { bubble: string; label: string; leaf: string }> = {
  leaf: { bubble: 'bg-leaf/35', label: 'text-primary', leaf: '#5FA846' },
  sky: { bubble: 'bg-sky/40', label: 'text-water', leaf: '#4A9CDE' },
  sun: { bubble: 'bg-sun/45', label: 'text-warning', leaf: '#E2921E' },
  clay: { bubble: 'bg-clay/30', label: 'text-clay', leaf: '#E07A4F' },
}

const ORDER: readonly Tone[] = ['leaf', 'sky', 'sun', 'clay']

const SPRING = { damping: 12, stiffness: 200 }

/**
 * Plantwell's tab bar: a planter-box strip where the chosen tab sprouts a coloured
 * bubble and a little leaf, each tab in its own colour.
 */
export function GardenTabBar({
  state,
  descriptors,
  navigation,
  emoji,
}: TabBarProps & { emoji: Record<string, string> }) {
  const insets = useSafeAreaInsets()
  const { colors } = useThemeColors()
  return (
    <View
      style={{ paddingBottom: Math.max(insets.bottom, 10), backgroundColor: colors.background }}
      className="px-3 pt-1.5"
    >
      <View
        className="flex-row rounded-[28px] border-b-4 border-soil/60 bg-card px-1.5 pb-1 pt-2"
        style={{
          shadowColor: colors.foreground,
          shadowOpacity: 0.1,
          shadowRadius: 12,
          shadowOffset: { width: 0, height: 5 },
          elevation: 7,
        }}
      >
        {state.routes.map((route, index) => {
          const focused = state.index === index
          const options = descriptors[route.key]!.options
          const label = typeof options.title === 'string' ? options.title : route.name
          const onPress = () => {
            const event = navigation.emit({
              type: 'tabPress',
              target: route.key,
              canPreventDefault: true,
            })
            if (!focused && !event.defaultPrevented) {
              void Haptics.selectionAsync()
              playEffect('tap')
              navigation.navigate(route.name, route.params)
            }
          }
          return (
            <GardenTab
              key={route.key}
              tone={ORDER[index % ORDER.length]!}
              emoji={emoji[route.name] ?? '•'}
              label={label}
              focused={focused}
              onPress={onPress}
              testID={options.tabBarButtonTestID}
            />
          )
        })}
      </View>
    </View>
  )
}

function GardenTab({
  tone,
  emoji,
  label,
  focused,
  onPress,
  testID,
}: {
  tone: Tone
  emoji: string
  label: string
  focused: boolean
  onPress: () => void
  testID?: string
}) {
  const grow = useSharedValue(focused ? 1 : 0)
  const hop = useSharedValue(0)
  useEffect(() => {
    grow.value = withSpring(focused ? 1 : 0, SPRING)
    if (focused)
      hop.value = withSequence(
        withTiming(-8, { duration: 140 }),
        withSpring(0, { damping: 5, stiffness: 240 }),
      )
  }, [focused, grow, hop])

  const bubble = useAnimatedStyle(() => ({
    opacity: grow.value,
    transform: [{ scale: 0.4 + 0.6 * grow.value }],
  }))
  const sprout = useAnimatedStyle(() => ({
    opacity: grow.value,
    transform: [{ scale: grow.value }, { rotate: `${(1 - grow.value) * -40}deg` }],
  }))
  const icon = useAnimatedStyle(() => ({ transform: [{ translateY: hop.value }] }))
  const colors = TONE[tone]

  return (
    <Pressable
      accessibilityRole="tab"
      accessibilityState={{ selected: focused }}
      accessibilityLabel={label}
      testID={testID}
      onPress={onPress}
      className="flex-1 items-center gap-0.5"
    >
      <View className="h-11 w-14 items-center justify-center">
        <Animated.View
          style={[{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0 }, bubble]}
        >
          <View className={`flex-1 rounded-full ${colors.bubble}`} />
        </Animated.View>
        <Animated.View style={[{ position: 'absolute', right: 2, top: -6 }, sprout]}>
          <Svg width={16} height={16} viewBox="0 0 16 16">
            <Path d="M2 14 C2 6 8 2 14 2 C14 8 10 14 2 14 Z" fill={colors.leaf} />
          </Svg>
        </Animated.View>
        <Animated.Text style={[{ fontSize: 22, opacity: focused ? 1 : 0.6 }, icon]}>
          {emoji}
        </Animated.Text>
      </View>
      <Text
        variant="caption"
        numberOfLines={1}
        adjustsFontSizeToFit
        minimumFontScale={0.8}
        className={
          focused
            ? `font-nunito-black text-[11px] ${colors.label}`
            : 'text-[11px] text-muted-foreground'
        }
      >
        {label}
      </Text>
    </Pressable>
  )
}
