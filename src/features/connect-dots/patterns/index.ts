import { ConnectDot, ConnectPattern } from '../../../types';

type Point = { x: number; y: number };

// Minimum normalized distance between consecutive dots (roughly DOT_SIZE / typical field width)
// DOT_SIZE is 52px, typical field width ~350px, so 52/350 ≈ 0.15
export const MIN_NORMALIZED_DISTANCE = 0.15;

/**
 * Enforces minimum distance between consecutive dots by redistributing them
 * along the path when they're too close together.
 */
function enforceMinimumDistance(dots: ConnectDot[], minDist: number = MIN_NORMALIZED_DISTANCE): ConnectDot[] {
  if (dots.length < 2) return dots;

  const result: ConnectDot[] = [dots[0]];
  
  for (let i = 1; i < dots.length; i++) {
    const prev = result[result.length - 1];
    const curr = dots[i];
    
    const dx = curr.x - prev.x;
    const dy = curr.y - prev.y;
    const dist = Math.sqrt(dx * dx + dy * dy);
    
    if (dist < minDist && dist > 0.001) {
      // Scale the vector to achieve minimum distance
      const scale = minDist / dist;
      result.push({
        ...curr,
        x: prev.x + dx * scale,
        y: prev.y + dy * scale,
      });
    } else {
      result.push(curr);
    }
  }
  
  // Clamp all coordinates to valid range [0.05, 0.95] to keep dots visible
  return result.map(dot => ({
    ...dot,
    x: Math.max(0.05, Math.min(0.95, dot.x)),
    y: Math.max(0.05, Math.min(0.95, dot.y)),
  }));
}

function polarToPoint(radius: number, angleDeg: number, center: Point = { x: 0.5, y: 0.5 }): Point {
  const angle = (angleDeg * Math.PI) / 180;
  return {
    x: center.x + radius * Math.cos(angle),
    y: center.y + radius * Math.sin(angle),
  };
}

function alternatingRing(count: number, outerRadius: number, innerRadius: number, startAngle = -90): ConnectDot[] {
  return Array.from({ length: count }, (_, idx) => {
    const isOuter = idx % 2 === 0;
    const radius = isOuter ? outerRadius : innerRadius;
    const angle = startAngle + idx * (360 / count);
    const { x, y } = polarToPoint(radius, angle);
    return {
      id: idx + 1,
      x,
      y,
      label: String(idx + 1),
    };
  });
}

function spiral(count: number, startRadius: number, step: number, angleStep: number, startAngle = -90): ConnectDot[] {
  const rawDots = Array.from({ length: count }, (_, idx) => {
    const radius = startRadius + idx * step;
    const angle = startAngle + idx * angleStep;
    const { x, y } = polarToPoint(radius, angle);
    return {
      id: idx + 1,
      x,
      y,
      label: String(idx + 1),
    };
  });
  return enforceMinimumDistance(rawDots);
}

function regularPolygon(sides: number, radius: number, startAngle = -90): ConnectDot[] {
  return Array.from({ length: sides }, (_, idx) => {
    const angle = startAngle + idx * (360 / sides);
    const { x, y } = polarToPoint(radius, angle);
    return {
      id: idx + 1,
      x,
      y,
      label: String(idx + 1),
    };
  });
}

function concentricRings(innerCount: number, outerCount: number, innerRadius: number, outerRadius: number): ConnectDot[] {
  const dots: ConnectDot[] = [];
  let id = 1;
  // Inner ring
  for (let i = 0; i < innerCount; i++) {
    const angle = -90 + i * (360 / innerCount);
    const { x, y } = polarToPoint(innerRadius, angle);
    dots.push({ id: id++, x, y, label: String(id - 1) });
  }
  // Outer ring
  for (let i = 0; i < outerCount; i++) {
    const angle = -90 + i * (360 / outerCount);
    const { x, y } = polarToPoint(outerRadius, angle);
    dots.push({ id: id++, x, y, label: String(id - 1) });
  }
  return enforceMinimumDistance(dots);
}

function wavePattern(count: number, amplitude: number, frequency: number): ConnectDot[] {
  const rawDots = Array.from({ length: count }, (_, idx) => {
    const x = 0.1 + (idx / (count - 1)) * 0.8;
    const y = 0.5 + amplitude * Math.sin((idx / (count - 1)) * Math.PI * frequency);
    return {
      id: idx + 1,
      x,
      y,
      label: String(idx + 1),
    };
  });
  return enforceMinimumDistance(rawDots);
}

function flowerOfLife(petalCount: number, radius: number): ConnectDot[] {
  const dots: ConnectDot[] = [];
  let id = 1;
  // Center
  dots.push({ id: id++, x: 0.5, y: 0.5, label: String(id - 1) });
  // Inner petals - ensure minimum distance from center
  const innerRadius = Math.max(radius * 0.5, MIN_NORMALIZED_DISTANCE * 1.2);
  for (let i = 0; i < petalCount; i++) {
    const angle = -90 + i * (360 / petalCount);
    const { x, y } = polarToPoint(innerRadius, angle);
    dots.push({ id: id++, x, y, label: String(id - 1) });
  }
  // Outer petals
  for (let i = 0; i < petalCount; i++) {
    const angle = -90 + (i + 0.5) * (360 / petalCount);
    const { x, y } = polarToPoint(radius, angle);
    dots.push({ id: id++, x, y, label: String(id - 1) });
  }
  return enforceMinimumDistance(dots);
}

function hexStar(): ConnectDot[] {
  const dots: ConnectDot[] = [];
  const outerRadius = 0.42;
  const innerRadius = 0.24;
  const startAngle = -90;
  for (let i = 0; i < 12; i += 1) {
    const isOuter = i % 2 === 0;
    const radius = isOuter ? outerRadius : innerRadius;
    const angle = startAngle + i * 30;
    const { x, y } = polarToPoint(radius, angle);
    dots.push({ id: i + 1, x, y, label: String(i + 1) });
  }
  return dots;
}

function zigzag(count: number, amplitude: number): ConnectDot[] {
  return Array.from({ length: count }, (_, idx) => {
    const x = 0.1 + (idx / (count - 1)) * 0.8;
    const y = 0.5 + (idx % 2 === 0 ? -amplitude : amplitude);
    return {
      id: idx + 1,
      x,
      y,
      label: String(idx + 1),
    };
  });
}

function heartShape(count: number): ConnectDot[] {
  // Generate more points initially, then sample to ensure good spacing
  const rawDots = Array.from({ length: count }, (_, idx) => {
    const t = (idx / count) * 2 * Math.PI;
    // Parametric heart curve - increased scale for better spacing
    const scale = 0.22; // Increased from 0.15 to make heart larger
    const x = 0.5 + scale * 16 * Math.pow(Math.sin(t), 3) / 16;
    const y = 0.48 - scale * (13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t)) / 16;
    return {
      id: idx + 1,
      x,
      y,
      label: String(idx + 1),
    };
  });
  return enforceMinimumDistance(rawDots);
}

function butterflyWing(count: number): ConnectDot[] {
  const dots: ConnectDot[] = [];
  let id = 1;
  // Left wing arc
  for (let i = 0; i < count / 2; i++) {
    const angle = 120 + i * (120 / (count / 2));
    const { x, y } = polarToPoint(0.35, angle, { x: 0.35, y: 0.5 });
    dots.push({ id: id++, x, y, label: String(id - 1) });
  }
  // Right wing arc
  for (let i = 0; i < count / 2; i++) {
    const angle = 60 - i * (120 / (count / 2));
    const { x, y } = polarToPoint(0.35, angle, { x: 0.65, y: 0.5 });
    dots.push({ id: id++, x, y, label: String(id - 1) });
  }
  return enforceMinimumDistance(dots);
}

function infinityLoop(count: number): ConnectDot[] {
  const rawDots = Array.from({ length: count }, (_, idx) => {
    const t = (idx / count) * 2 * Math.PI;
    const scale = 0.38; // Increased from 0.3 for better spacing
    // Lemniscate of Bernoulli
    const denom = 1 + Math.sin(t) * Math.sin(t);
    const x = 0.5 + scale * Math.cos(t) / denom;
    const y = 0.5 + scale * Math.sin(t) * Math.cos(t) / denom;
    return {
      id: idx + 1,
      x,
      y,
      label: String(idx + 1),
    };
  });
  return enforceMinimumDistance(rawDots);
}


export const connectPatterns: ConnectPattern[] = [
  // Original 4 patterns
  {
    id: 'serene-star',
    name: 'Serene Star',
    description: 'A gentle alternating star path to ease into flow.',
    dots: alternatingRing(12, 0.42, 0.2, -90),
  },
  {
    id: 'mandala-bloom',
    name: 'Mandala Bloom',
    description: 'Petal loops forming a calm mandala.',
    dots: alternatingRing(16, 0.44, 0.28, -75),
  },
  {
    id: 'hex-weave',
    name: 'Hex Weave',
    description: 'Interlaced hexagonal star lines.',
    dots: hexStar(),
  },
  {
    id: 'spiral-rise',
    name: 'Spiral Rise',
    description: 'A slow spiral for focused, mindful tracing.',
    dots: spiral(14, 0.12, 0.018, 26, -110),
  },
  // 16 new patterns
  {
    id: 'gentle-pentagon',
    name: 'Gentle Pentagon',
    description: 'A simple five-sided shape for easy focus.',
    dots: regularPolygon(5, 0.38, -90),
  },
  {
    id: 'calm-hexagon',
    name: 'Calm Hexagon',
    description: 'Six balanced points creating harmony.',
    dots: regularPolygon(6, 0.38, -90),
  },
  {
    id: 'peaceful-octagon',
    name: 'Peaceful Octagon',
    description: 'Eight points of tranquility.',
    dots: regularPolygon(8, 0.38, -90),
  },
  {
    id: 'soft-wave',
    name: 'Soft Wave',
    description: 'A gentle wave to follow with your breath.',
    dots: wavePattern(10, 0.2, 2),
  },
  {
    id: 'ocean-ripple',
    name: 'Ocean Ripple',
    description: 'Flowing curves like water in motion.',
    dots: wavePattern(8, 0.18, 2),  // Reduced dots and frequency for better spacing
  },
  {
    id: 'lotus-flower',
    name: 'Lotus Flower',
    description: 'A sacred bloom of inner peace.',
    dots: flowerOfLife(6, 0.4),
  },
  {
    id: 'sacred-bloom',
    name: 'Sacred Bloom',
    description: 'Petals unfolding in sacred geometry.',
    dots: flowerOfLife(8, 0.38),
  },
  {
    id: 'inner-rings',
    name: 'Inner Rings',
    description: 'Concentric circles of calm.',
    dots: concentricRings(6, 8, 0.18, 0.38),
  },
  {
    id: 'expanding-circles',
    name: 'Expanding Circles',
    description: 'Growing outward like ripples of peace.',
    dots: concentricRings(5, 10, 0.15, 0.4),
  },
  {
    id: 'mountain-path',
    name: 'Mountain Path',
    description: 'A zigzag journey through peaks and valleys.',
    dots: zigzag(8, 0.18),
  },
  {
    id: 'valley-walk',
    name: 'Valley Walk',
    description: 'Gentle ups and downs like breathing.',
    dots: zigzag(10, 0.15),
  },
  {
    id: 'heart-glow',
    name: 'Heart Glow',
    description: 'Trace the shape of compassion.',
    dots: heartShape(10),
  },
  {
    id: 'loving-heart',
    name: 'Loving Heart',
    description: 'A symbol of self-kindness.',
    dots: heartShape(12),
  },
  {
    id: 'butterfly-wings',
    name: 'Butterfly Wings',
    description: 'Light and graceful like transformation.',
    dots: butterflyWing(12),
  },
  {
    id: 'infinity-flow',
    name: 'Infinity Flow',
    description: 'An endless loop of mindful connection.',
    dots: infinityLoop(10),
  },
  {
    id: 'eternal-eight',
    name: 'Eternal Eight',
    description: 'The infinite path of presence.',
    dots: infinityLoop(8),
  },
];

export const PATTERNS_PER_SESSION = 10;

function fisherYatesShuffle<T>(array: T[]): T[] {
  const result = [...array];
  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
}

export function getRandomPatterns(count: number = PATTERNS_PER_SESSION): ConnectPattern[] {
  return fisherYatesShuffle(connectPatterns).slice(0, Math.min(count, connectPatterns.length));
}
