import { useEffect } from 'react'
import { View } from 'react-native'
import Animated, {
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withTiming,
} from 'react-native-reanimated'
import Svg, { Circle, Ellipse, G, Path, Rect } from 'react-native-svg'

import type { Thirst } from '../calc'
import { type Pot, POT_COLOR, type Shape } from '../species'

const INK = '#4A2E22'
const SOIL = '#6B4A33'
const TRUNK = '#8B5E3C'

type Leaves = { leaf: string; accent?: string }

/** A leaf shape pointing up from its base at (0, 0) */
const LEAF = 'M0 0 C -9 -4 -11 -18 0 -26 C 11 -18 9 -4 0 0 Z'

function Leaf({
  x,
  y,
  angle,
  scale = 1,
  color,
  vein,
}: {
  x: number
  y: number
  angle: number
  scale?: number
  color: string
  vein?: string
}) {
  return (
    <G transform={`translate(${x} ${y}) rotate(${angle}) scale(${scale})`}>
      <Path d={LEAF} fill={color} />
      <Path d="M0 -2 V -22" stroke={vein ?? '#00000022'} strokeWidth={1.4} strokeLinecap="round" />
    </G>
  )
}

function Monstera({ leaf }: Leaves) {
  return (
    <G>
      <Path
        d="M60 90 Q56 70 40 54 M60 90 Q62 64 66 40 M60 90 Q70 72 86 60"
        stroke="#3B6E3F"
        strokeWidth={2.5}
        fill="none"
      />
      {[
        [40, 54, -40, 1.5],
        [66, 40, 5, 1.7],
        [86, 60, 45, 1.45],
      ].map(([x, y, a, s], i) => (
        <G key={i} transform={`translate(${x} ${y}) rotate(${a}) scale(${s})`}>
          <Path d={LEAF} fill={leaf} />
          {/* The splits that give monstera its name */}
          <Path
            d="M0 -6 L-8 -9 M0 -12 L-9 -15 M0 -6 L8 -9 M0 -12 L9 -15 M0 -18 L6 -21"
            stroke="#FFFFFF"
            strokeWidth={1.6}
            strokeLinecap="round"
            opacity={0.85}
          />
        </G>
      ))}
    </G>
  )
}

function Blades({ leaf, accent }: Leaves) {
  const blades = [
    [42, 58, -8],
    [52, 34, -3],
    [62, 26, 1],
    [72, 38, 5],
    [80, 60, 9],
  ]
  return (
    <G>
      {blades.map(([x, top, lean], i) => (
        <Path
          key={i}
          d={`M${x! - 5} 92 Q${x! - 6 + lean!} ${(top! + 92) / 2} ${x! + lean!} ${top} Q${x! + 6 + lean!} ${(top! + 92) / 2} ${x! + 5} 92 Z`}
          fill={leaf}
          stroke={accent ?? 'none'}
          strokeWidth={accent ? 1.6 : 0}
        />
      ))}
    </G>
  )
}

function Rosette({ leaf, accent }: Leaves) {
  return (
    <G transform="translate(60 80)">
      {Array.from({ length: 10 }, (_, i) => (
        <G key={i} transform={`rotate(${i * 36})`}>
          <Ellipse cx={0} cy={-14} rx={6.5} ry={13} fill={leaf} />
          {accent ? <Circle cx={0} cy={-26} r={2} fill={accent} /> : null}
        </G>
      ))}
      {Array.from({ length: 6 }, (_, i) => (
        <Ellipse
          key={i}
          cx={0}
          cy={-7}
          rx={4.5}
          ry={8}
          fill={leaf}
          opacity={0.85}
          transform={`rotate(${i * 60 + 30})`}
        />
      ))}
    </G>
  )
}

function Cactus({ leaf, accent }: Leaves) {
  return (
    <G>
      <Rect x={48} y={34} width={24} height={60} rx={12} fill={leaf} />
      <Path
        d="M48 66 H40 Q34 66 34 58 V50"
        stroke={leaf}
        strokeWidth={10}
        strokeLinecap="round"
        fill="none"
      />
      <Path
        d="M72 58 H80 Q86 58 86 50 V44"
        stroke={leaf}
        strokeWidth={10}
        strokeLinecap="round"
        fill="none"
      />
      {[
        [55, 46],
        [65, 54],
        [55, 64],
        [65, 74],
        [55, 82],
      ].map(([x, y], i) => (
        <Path
          key={i}
          d={`M${x} ${y} l-2 -2 M${x} ${y} l2 -2`}
          stroke="#FFFFFF"
          strokeWidth={1.2}
          strokeLinecap="round"
        />
      ))}
      {accent ? (
        <G transform="translate(60 32)">
          {Array.from({ length: 5 }, (_, i) => (
            <Ellipse
              key={i}
              cx={0}
              cy={-5}
              rx={3}
              ry={5}
              fill={accent}
              transform={`rotate(${i * 72})`}
            />
          ))}
          <Circle r={2.4} fill="#FFD66B" />
        </G>
      ) : null}
    </G>
  )
}

function Trailing({ leaf, accent }: Leaves) {
  const vine = (side: number) =>
    [0, 1, 2, 3, 4].map((k) => (
      <Leaf
        key={`${side}-${k}`}
        x={60 + side * (30 + k * 2)}
        y={84 + k * 10}
        angle={side * (120 + k * 8)}
        scale={0.55}
        color={k % 2 && accent ? accent : leaf}
      />
    ))
  return (
    <G>
      <Path d="M44 88 Q30 100 30 128" stroke="#3B6E3F" strokeWidth={1.6} fill="none" />
      <Path d="M76 88 Q90 100 90 128" stroke="#3B6E3F" strokeWidth={1.6} fill="none" />
      {vine(-1)}
      {vine(1)}
      {[
        [48, 84, -50],
        [56, 80, -15],
        [64, 80, 15],
        [72, 84, 50],
        [60, 76, 0],
      ].map(([x, y, a], i) => (
        <Leaf
          key={i}
          x={x!}
          y={y!}
          angle={a!}
          scale={0.8}
          color={i % 2 && accent ? accent : leaf}
        />
      ))}
    </G>
  )
}

function Fern({ leaf }: Leaves) {
  const fronds = [-60, -35, -12, 12, 35, 60]
  return (
    <G transform="translate(60 90)">
      {fronds.map((angle, i) => (
        <G key={i} transform={`rotate(${angle})`}>
          <Path d="M0 0 Q4 -26 0 -50" stroke={leaf} strokeWidth={2} fill="none" />
          {Array.from({ length: 7 }, (_, k) => (
            <G key={k}>
              <Ellipse
                cx={-5}
                cy={-8 - k * 6}
                rx={5 - k * 0.4}
                ry={2.2}
                fill={leaf}
                transform={`rotate(-25 -5 ${-8 - k * 6})`}
              />
              <Ellipse
                cx={5}
                cy={-8 - k * 6}
                rx={5 - k * 0.4}
                ry={2.2}
                fill={leaf}
                transform={`rotate(25 5 ${-8 - k * 6})`}
              />
            </G>
          ))}
        </G>
      ))}
    </G>
  )
}

function Palm({ leaf, accent }: Leaves) {
  const fronds = [-70, -48, -25, -6, 12, 32, 54, 72]
  return (
    <G transform="translate(60 90)">
      {fronds.map((angle, i) => (
        <G key={i} transform={`rotate(${angle})`}>
          <Path d="M-3 0 Q-8 -30 0 -54 Q8 -30 3 0 Z" fill={leaf} />
          {accent ? (
            <Path d="M0 -4 Q-1 -30 0 -48" stroke={accent} strokeWidth={1.4} fill="none" />
          ) : null}
        </G>
      ))}
    </G>
  )
}

function Flower({ leaf, accent }: Leaves) {
  const bloom = accent ?? '#F3A6B8'
  return (
    <G>
      {[
        [48, 92, -35, 1.2],
        [72, 92, 35, 1.2],
        [56, 92, -12, 1.35],
        [66, 92, 14, 1.3],
      ].map(([x, y, a, s], i) => (
        <Leaf key={i} x={x!} y={y!} angle={a!} scale={s} color={leaf} />
      ))}
      {[
        [44, 40],
        [62, 30],
        [78, 44],
      ].map(([x, y], i) => (
        <G key={i}>
          <Path
            d={`M60 90 Q${(x! + 60) / 2} 60 ${x} ${y! + 6}`}
            stroke="#3B6E3F"
            strokeWidth={1.6}
            fill="none"
          />
          <G transform={`translate(${x} ${y})`}>
            {Array.from({ length: 5 }, (_, k) => (
              <Ellipse
                key={k}
                cx={0}
                cy={-6}
                rx={4.2}
                ry={6.5}
                fill={bloom}
                stroke="#00000014"
                strokeWidth={0.6}
                transform={`rotate(${k * 72})`}
              />
            ))}
            <Circle r={3} fill="#FFD66B" />
          </G>
        </G>
      ))}
    </G>
  )
}

function Herb({ leaf, accent }: Leaves) {
  const spots = [
    [42, 78],
    [52, 66],
    [62, 58],
    [72, 66],
    [80, 78],
    [48, 86],
    [60, 72],
    [70, 84],
    [56, 50],
    [66, 46],
  ]
  return (
    <G>
      {spots.map(([x, y], i) => (
        <G key={i}>
          <Circle cx={x} cy={y} r={9} fill={leaf} />
          {accent ? (
            <Path
              d={`M${x! - 5} ${y} H${x! + 5} M${x} ${y! - 5} V${y! + 5}`}
              stroke={accent}
              strokeWidth={1}
            />
          ) : null}
        </G>
      ))}
    </G>
  )
}

function Tree({ leaf, accent }: Leaves) {
  return (
    <G>
      <Path
        d="M58 92 Q56 70 60 48 M62 92 Q66 72 60 48"
        stroke={TRUNK}
        strokeWidth={4}
        fill="none"
        strokeLinecap="round"
      />
      {[
        [60, 46, 0, 1.3],
        [46, 54, -55, 1.2],
        [74, 54, 55, 1.2],
        [50, 36, -25, 1.15],
        [70, 36, 25, 1.15],
        [60, 66, -100, 1],
        [60, 66, 100, 1],
      ].map(([x, y, a, s], i) => (
        <Leaf
          key={i}
          x={x!}
          y={y!}
          angle={a!}
          scale={s}
          color={i === 0 && accent ? accent : leaf}
        />
      ))}
    </G>
  )
}

function Bamboo({ leaf }: Leaves) {
  const stalks = [
    [48, 30],
    [60, 18],
    [72, 38],
  ]
  return (
    <G>
      {stalks.map(([x, top], i) => (
        <G key={i}>
          <Rect x={x! - 3.5} y={top} width={7} height={92 - top!} rx={3.5} fill={leaf} />
          {[0.3, 0.6].map((f) => (
            <Rect
              key={f}
              x={x! - 4.5}
              y={top! + (92 - top!) * f}
              width={9}
              height={2.4}
              rx={1.2}
              fill="#00000022"
            />
          ))}
          <Leaf x={x! + 2} y={top! + 4} angle={40} scale={0.7} color={leaf} />
          <Leaf x={x! - 2} y={top! + 10} angle={-40} scale={0.6} color={leaf} />
        </G>
      ))}
    </G>
  )
}

const SHAPES: Record<Shape, (props: Leaves) => React.ReactElement> = {
  monstera: Monstera,
  blades: Blades,
  rosette: Rosette,
  cactus: Cactus,
  trailing: Trailing,
  fern: Fern,
  palm: Palm,
  flower: Flower,
  herb: Herb,
  tree: Tree,
  bamboo: Bamboo,
}

function Face({ mood }: { mood: 'happy' | 'worried' | 'sad' }) {
  return (
    <G transform="translate(60 112)">
      <Circle cx={-10} cy={-2} r={3.3} fill={INK} />
      <Circle cx={10} cy={-2} r={3.3} fill={INK} />
      <Circle cx={-8.9} cy={-3.2} r={1.1} fill="#fff" />
      <Circle cx={11.1} cy={-3.2} r={1.1} fill="#fff" />
      <Path
        d={
          mood === 'happy'
            ? 'M-6 5 Q0 11 6 5'
            : mood === 'worried'
              ? 'M-5 7 Q0 5 5 7'
              : 'M-6 9 Q0 3 6 9'
        }
        stroke={INK}
        strokeWidth={2.4}
        fill="none"
        strokeLinecap="round"
      />
      <Circle cx={-17} cy={4} r={3.4} fill="#FFB3A7" />
      <Circle cx={17} cy={4} r={3.4} fill="#FFB3A7" />
      {mood === 'sad' && <Path d="M22 -12 Q25 -6 22 -4 Q19 -6 22 -12 Z" fill="#7CC8F5" />}
    </G>
  )
}

/**
 * A potted plant drawn from its species shape, with a face on the pot. It sways gently,
 * droops and frowns when thirsty, and smiles once watered.
 */
export function PlantArt({
  shape,
  leaf,
  accent,
  pot,
  state = 'fine',
  size = 120,
}: {
  shape: Shape
  leaf: string
  accent?: string
  pot: Pot
  state?: Thirst
  size?: number
}) {
  const sway = useSharedValue(0)
  const thirsty = state === 'overdue'
  useEffect(() => {
    sway.value = withRepeat(
      withTiming(1, { duration: thirsty ? 3600 : 2400, easing: Easing.inOut(Easing.sin) }),
      -1,
      true,
    )
  }, [sway, thirsty])
  const plantStyle = useAnimatedStyle(() => ({
    transform: [
      { rotate: `${(sway.value - 0.5) * (thirsty ? 2 : 5)}deg` },
      { scaleY: thirsty ? 0.9 : 1 },
    ],
  }))
  const Body = SHAPES[shape]
  const colors = POT_COLOR[pot]
  const mood = state === 'overdue' ? 'sad' : state === 'today' ? 'worried' : 'happy'
  const height = size * (140 / 120)

  return (
    <View style={{ width: size, height }}>
      <Animated.View
        style={[
          { position: 'absolute', width: size, height, transformOrigin: 'bottom' },
          plantStyle,
        ]}
      >
        <Svg width={size} height={height} viewBox="0 0 120 140">
          <G opacity={thirsty ? 0.82 : 1}>
            <Body leaf={leaf} accent={accent} />
          </G>
        </Svg>
      </Animated.View>
      <Svg width={size} height={height} viewBox="0 0 120 140" style={{ position: 'absolute' }}>
        <Ellipse cx={60} cy={92} rx={30} ry={5} fill={SOIL} />
        <Path d="M30 92 H90 L84 132 Q83 136 78 136 H42 Q37 136 36 132 Z" fill={colors.body} />
        <Rect x={27} y={88} width={66} height={10} rx={5} fill={colors.rim} />
        <Face mood={mood} />
      </Svg>
    </View>
  )
}
