import React, { useMemo } from 'react';
import Svg, { Defs, LinearGradient, Line, Stop } from 'react-native-svg';
import { ThemeColors } from '../../../types';
import { Connection } from '../useConnectDots';

type PositionedDot = {
  id: number;
  x: number;
  y: number;
};

type Props = {
  width: number;
  height: number;
  dots: PositionedDot[];
  connections: Connection[];
  activeLine?: { from: { x: number; y: number }; to: { x: number; y: number } } | null;
  colors: ThemeColors;
  palette: readonly string[];
};

export function DotCanvas({ width, height, dots, connections, activeLine, colors, palette }: Props) {
  const dotLookup = useMemo(() => {
    const map = new Map<number, PositionedDot>();
    dots.forEach((dot) => map.set(dot.id, dot));
    return map;
  }, [dots]);

  const strokeA = palette[0] ?? colors.accent;
  const strokeB = palette[1] ?? colors.text;

  return (
    <Svg width={width} height={height} style={{ position: 'absolute', top: 0, left: 0 }}>
      <Defs>
        <LinearGradient id="lineGradient" x1="0%" y1="0%" x2="100%" y2="100%">
          <Stop offset="0%" stopColor={strokeA} stopOpacity="0.9" />
          <Stop offset="100%" stopColor={strokeB} stopOpacity="0.85" />
        </LinearGradient>
      </Defs>

      {connections.map((segment) => {
        const from = dotLookup.get(segment.from);
        const to = dotLookup.get(segment.to);
        if (!from || !to) return null;
        return (
          <Line
            key={`${segment.from}-${segment.to}`}
            x1={from.x}
            y1={from.y}
            x2={to.x}
            y2={to.y}
            stroke="url(#lineGradient)"
            strokeWidth={6}
            strokeLinecap="round"
            strokeLinejoin="round"
            opacity={0.95}
          />
        );
      })}

      {activeLine && (
        <Line
          x1={activeLine.from.x}
          y1={activeLine.from.y}
          x2={activeLine.to.x}
          y2={activeLine.to.y}
          stroke="url(#lineGradient)"
          strokeWidth={5}
          strokeLinecap="round"
          strokeLinejoin="round"
          opacity={0.55}
        />
      )}
    </Svg>
  );
}

