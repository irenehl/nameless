---
name: Homepage and Connect Dots
overview: Add a welcoming homepage for game selection and create a new "Connect the Dots" game where users draw lines between numbered dots to reveal geometric/sacred patterns (mandalas, stars, tessellations). Both games share the existing theme system and calming aesthetic.
todos:
  - id: install-svg
    content: Install react-native-svg dependency for line rendering
    status: completed
  - id: navigation
    content: Add state-based screen navigation to App.tsx
    status: completed
  - id: homepage
    content: Create HomeScreen with game selection cards
    status: completed
  - id: patterns
    content: Define geometric pattern coordinates (star, mandala, sacred geometry)
    status: completed
  - id: connect-game
    content: Build ConnectDotsScreen with drag-to-draw mechanics
    status: completed
  - id: dot-canvas
    content: Create DotCanvas with SVG lines and interactive dots
    status: completed
  - id: game-logic
    content: Implement useConnectDots hook with levels and progression
    status: completed
  - id: polish
    content: Add animations, haptics, and breathing interludes
    status: completed
---

# Homepage and Connect the Dots Game

## Architecture Overview

```mermaid
flowchart TD
    subgraph app [App Structure]
        AppShell --> Router
        Router --> HomeScreen
        Router --> CountingScreen
        Router --> ConnectDotsScreen
    end
    
    subgraph shared [Shared Systems]
        ThemeProvider
        SettingsProvider
        Haptics
    end
    
    subgraph connectDots [Connect the Dots]
        ConnectDotsScreen --> useConnectDots
        ConnectDotsScreen --> DotCanvas
        ConnectDotsScreen --> PatternLibrary
        DotCanvas --> SVGRenderer
    end
    
    app --> shared
```

## Implementation Plan

### 1. Add Required Dependency

Add `react-native-svg` for rendering smooth, scalable lines between dots:

```bash
npx expo install react-native-svg
```

### 2. Create Simple Navigation System

Rather than adding a full navigation library for just 3 screens, implement state-based routing in [`App.tsx`](App.tsx):

```typescript
type Screen = 'home' | 'counting' | 'connect-dots';
const [currentScreen, setCurrentScreen] = useState<Screen>('home');
```

### 3. Homepage Design

Create `src/features/home/HomeScreen.tsx` with:

- Welcoming header with app title and tagline ("Find your calm")
- Two game selection cards with:
  - Icon/illustration preview
  - Game title and brief description
  - Subtle animation on hover/press
- DecorativeDots background for visual continuity
- Settings button access
- Soft gradient or palette-tinted background

**Visual concept**: Cards arranged vertically with generous spacing, smooth press animations, and a floating decorative dot pattern.

### 4. Connect the Dots Game

#### Core Files Structure

```
src/features/connect-dots/
  ConnectDotsScreen.tsx       # Main screen component
  useConnectDots.ts           # Game logic hook
  components/
    DotCanvas.tsx             # SVG canvas with dots and lines
    Dot.tsx                   # Individual dot component
    PatternPreview.tsx        # Shows completed pattern hint
  patterns/
    index.ts                  # Pattern definitions
    mandala.ts                # Mandala dot coordinates
    star.ts                   # Star patterns
    sacred.ts                 # Sacred geometry (flower of life, etc.)
```

#### Game Mechanics

1. **Pattern System**: Pre-defined dot coordinates that form geometric shapes when connected
2. **Drag Drawing**: User drags finger from dot to dot; line appears as they drag
3. **Validation**: Only allow connecting to the next sequential dot
4. **Progressive Reveal**: As lines complete, the beautiful pattern emerges
5. **Levels**: Start with simple shapes (5-8 dots), progress to complex mandalas (15-25 dots)
6. **Breathing Interludes**: Reuse `BreathingInterlude` component every 3-4 patterns

#### Pattern Examples

- **Star patterns**: 5-point, 6-point, 8-point stars
- **Mandalas**: Circular patterns with radial symmetry
- **Sacred geometry**: Flower of life segments, Metatron's cube simplified
- **Tessellations**: Repeating geometric tiles

#### Touch Handling

Use React Native's built-in `PanResponder` for drag gestures:

- Track drag start from a dot
- Show preview line following finger
- Snap and confirm when reaching correct next dot
- Gentle haptic feedback on successful connections

#### Visual Polish

- Dots: Soft glow effect, numbered with current palette colors
- Lines: Gradient stroke matching palette, subtle pulse on completion
- Background: Palette-tinted with low opacity
- Completion: Gentle celebration animation, pattern "breathes" subtly

### 5. Shared Components Updates

- Update [`src/types.ts`](src/types.ts) to add game-related types
- Create reusable `GameHeader` component for consistent headers across games
- Add "Back to Home" navigation to both game screens

### 6. Files to Create/Modify

| File | Action | Purpose |

|------|--------|---------|

| `App.tsx` | Modify | Add screen router |

| `src/features/home/HomeScreen.tsx` | Create | Homepage with game selection |

| `src/features/home/GameCard.tsx` | Create | Reusable game preview card |

| `src/features/connect-dots/ConnectDotsScreen.tsx` | Create | Main game screen |

| `src/features/connect-dots/useConnectDots.ts` | Create | Game state and logic |

| `src/features/connect-dots/components/DotCanvas.tsx` | Create | SVG canvas component |

| `src/features/connect-dots/components/Dot.tsx` | Create | Interactive dot |

| `src/features/connect-dots/patterns/index.ts` | Create | Pattern definitions |

| `src/types.ts` | Modify | Add ConnectDots types |

| `src/components/GameHeader.tsx` | Create | Shared header component |

## UX Considerations for Anxiety Reduction

- **Slow, intentional pace**: No timers or pressure
- **Forgiving mechanics**: Easy to correct mistakes
- **Satisfying feedback**: Haptics and visual confirmation
- **Breathing breaks**: Regular pauses with breathing exercises
- **Beautiful outcomes**: Every pattern is aesthetically pleasing
- **Progress without pressure**: No scores, just completion