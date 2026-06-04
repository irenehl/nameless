# AGENTS.md

## Cursor Cloud specific instructions

### Product

**Nameless** is a single Expo (React Native) mindfulness app with a home hub and two mini-games (Counting Calm, Connect the Dots). There is no backend, database, or `.env` configuration. Settings persist locally via AsyncStorage.

### Install and refresh dependencies

Standard commands are in `package.json` and `SETUP_NOTES.md`. The VM update script runs `npm install` only.

### Web development on Linux cloud VMs

`npm run web` is the practical way to run and manually test the app in Cursor Cloud (no iOS Simulator or Android emulator by default).

After `npm install`, install web peers once if they are missing from `package.json`:

```bash
npx expo install react-dom react-native-web @expo/metro-runtime
npm install @lottiefiles/dotlottie-react
```

Without `@lottiefiles/dotlottie-react`, Metro fails to bundle `lottie-react-native` on web (used by Counting Calm breathing interludes).

Start the dev server (prefer tmux for long-running processes):

```bash
npx expo start --web --port 8081
```

Open `http://localhost:8081`. Metro listens on **8081**.

**CI mode:** Cloud shells may set `CI=true`, which disables Metro watch/hot reload. Unset `CI` locally if you need live reload: `unset CI && npx expo start --web`.

Console `ERR_CONNECTION_REFUSED` to `127.0.0.1:17243/logs` is Expo dev logging tooling and does not block the app.

### Native (iOS / Android)

Use `npm start`, then `i` / `a`, or `npm run ios` / `npm run android`. Android requires `ANDROID_HOME` and an AVD (see `SETUP_NOTES.md`). iOS requires macOS and Xcode.

### Lint, test, build

| Task | Command | Notes |
|------|---------|--------|
| Typecheck | `npm run typecheck` | `tsc --noEmit` |
| Lint | — | No ESLint script in repo |
| Unit tests | — | No test runner configured |
| Dev | `npm start` | `expo start` |
| Web dev | `npm run web` | See web section above |

As of repo state, `npm run typecheck` reports a pre-existing error in `src/components/WaveTransition.tsx` (`ThemeColors.primary`). It does not prevent Metro from bundling for web.

### Hello-world manual test

1. Home shows **Find your calm** with **Counting Calm** and **Connect the Dots**.
2. Play Counting Calm (tap sequence; breathing interlude between rounds).
3. Use **Home**, open Connect the Dots, **Start**, connect dots in order.
4. **Open settings** on home, then close.
