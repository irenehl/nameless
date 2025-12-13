import React from 'react';
import Svg, { Line, Circle, Defs, LinearGradient, Stop } from 'react-native-svg';
import { ConnectPattern, ThemeColors } from '../../../types';

type Props = {
  pattern: ConnectPattern;
  size?: number;
  colors: ThemeColors;
  palette: readonly string[];
};

export function PatternPreview({ pattern, size = 110, colors, palette }: Props) {
  const strokeA = palette[0] ?? colors.accent;
  const strokeB = palette[1] ?? colors.text;

  return (
    <Svg width={size} height={size}>
      <Defs>
        <LinearGradient id="previewGradient" x1="0%" y1="0%" x2="100%" y2="100%">
          <Stop offset="0%" stopColor={strokeA} stopOpacity="0.9" />
          <Stop offset="100%" stopColor={strokeB} stopOpacity="0.85" />
        </LinearGradient>
      </Defs>

      {pattern.dots.slice(0, -1).map((dot, idx) => {
        const next = pattern.dots[idx + 1];
        const x1 = dot.x * size;
        const y1 = dot.y * size;
        const x2 = next.x * size;
        const y2 = next.y * size;
        return (
          <Line
            key={`${dot.id}-${next.id}`}
            x1={x1}
            y1={y1}
            x2={x2}
            y2={y2}
            stroke="url(#previewGradient)"
            strokeWidth={4}
            strokeLinecap="round"
            opacity={0.8}
          />
        );
      })}

      {pattern.dots.map((dot) => (
        <Circle
          key={dot.id}
          cx={dot.x * size}
          cy={dot.y * size}
          r={4}
          fill={colors.card}
          stroke={colors.text}
          strokeWidth={1}
        />
      ))}
    </Svg>
  );
}

