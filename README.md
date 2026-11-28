# nameless

App móvil de mindfulness con minijuegos calmantes (Expo SDK 54 · React Native 0.81 · TypeScript).

## Desarrollo

```bash
npm install
npm start          # Expo dev server (i = iOS, a = Android)
npm run ios
npm run android
```

Calidad:

```bash
npm run typecheck  # tsc
npm run lint       # expo lint (ESLint flat config)
npm test           # jest-expo (limitado a 2 workers)
npm run check      # los tres
```

Para alinear versiones con el SDK de Expo: `npx expo install --fix` y `npx expo-doctor`.

## Arquitectura

```
App.tsx                     Shell: SafeArea + SettingsProvider + navegación entre Home y el juego activo
src/
├── features/
│   ├── games.ts            Registro de juegos (Home y navegación se generan desde aquí)
│   ├── home/               Pantalla de selección
│   ├── counting/           Tocar en orden (números, letras, pares, impares)
│   │   ├── countingLogic.ts   Funciones puras (layout, labels, rondas) — testeadas
│   │   └── useCountingGame.ts Estado del juego
│   └── connect-dots/       Unir puntos para revelar patrones geométricos
│       ├── patterns/          Generadores y catálogo de patrones — testeados
│       └── useConnectDots.ts  Estado del juego
├── components/             UI compartida (Button, GameHeader, SettingsModal, BreathingInterlude, WaveTransition…)
├── state/settings.tsx      Ajustes globales (Context + AsyncStorage)
├── theme/                  Tokens light/dark, paletas y `useAppTheme()`
├── services/haptics.ts
└── utils/storage.ts        `useAsyncStorageState` (persistencia JSON con merge de defaults)
```

### Convenciones

- **Tema y ajustes**: las pantallas leen `useAppTheme()` (colors, palette, themeKey) y `useSettings()`; no se pasan por props desde `App`.
  Los componentes presentacionales sí reciben `colors`/`palette` por props.
- **Estilos**: `StyleSheet.create` + colores del tema inyectados en línea.
- **Lógica de juego**: funciones puras en un archivo aparte (testeable con Jest) + un hook `useXxxGame` con el estado.
  Los timers se guardan en refs y se limpian al desmontar.
- **Persistencia**: al agregar campos a `Settings`, ponles default en `defaultSettings`; los datos guardados se mezclan con los defaults.
  Si cambias el significado de un campo, sube la versión de la clave en `storageKeys`.

### Agregar un juego nuevo

1. Crea `src/features/<juego>/` con un `<Juego>Screen.tsx` que acepte `GameScreenProps` (`{ onExit }`).
2. Usa `GameHeader` (con `onBack={onExit}`), `SettingsModal` y, si quieres pausas, `BreathingInterlude`.
3. Añade la entrada en `src/features/games.ts`. Aparecerá en Home automáticamente.
4. Pon la lógica pura en un archivo propio y agrega tests en `__tests__/`.
