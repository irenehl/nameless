import * as Haptics from 'expo-haptics';

export async function pulse(enabled: boolean) {
  if (!enabled) return;
  try {
    await Haptics.selectionAsync();
  } catch {
    // noop
  }
}





