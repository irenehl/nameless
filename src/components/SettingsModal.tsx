import React from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { Settings, ThemeColors } from '../types';
import { ToggleRow } from './ToggleRow';
import { ThemePicker } from './ThemePicker';
import { PalettePicker } from './PalettePicker';
import { Modal } from './Modal';
import { Button } from './Button';

type Props = {
  visible: boolean;
  colors: ThemeColors;
  settings: Settings;
  setSettings: (next: Settings | ((prev: Settings) => Settings)) => void;
  hydrated: boolean;
  onClose: () => void;
};

export function SettingsModal({ visible, colors, settings, setSettings, hydrated, onClose }: Props) {
  return (
    <Modal visible={visible} colors={colors}>
      <View style={styles.header}>
        <Text style={[styles.title, { color: colors.text }]}>Settings</Text>
        <Button title="Close" variant="ghost" onPress={onClose} colors={colors} />
      </View>

      {!hydrated && <Text style={[styles.caption, { color: colors.muted }]}>Loading saved preferences...</Text>}

      <ScrollView style={styles.scroll} contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: colors.text }]}>Theme</Text>
          <ThemePicker value={settings.theme} colors={colors} onChange={(theme) => setSettings((prev) => ({ ...prev, theme }))} />
        </View>

        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: colors.text }]}>Color Palette</Text>
          <PalettePicker
            value={settings.palette}
            colors={colors}
            onChange={(palette) => setSettings((prev) => ({ ...prev, palette }))}
          />
        </View>

        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: colors.text }]}>Accessibility & feedback</Text>
          <ToggleRow
            label="Reduce motion"
            value={settings.reduceMotion}
            colors={colors}
            onToggle={() => setSettings((prev) => ({ ...prev, reduceMotion: !prev.reduceMotion }))}
          />
          <ToggleRow
            label="Haptics"
            value={settings.haptics}
            colors={colors}
            onToggle={() => setSettings((prev) => ({ ...prev, haptics: !prev.haptics }))}
          />
          <ToggleRow
            label="Sound"
            value={settings.sound}
            colors={colors}
            onToggle={() => setSettings((prev) => ({ ...prev, sound: !prev.sound }))}
          />
          <ToggleRow
            label="Mute system sounds"
            value={settings.mute}
            colors={colors}
            onToggle={() => setSettings((prev) => ({ ...prev, mute: !prev.mute }))}
          />
        </View>
      </ScrollView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  title: {
    fontSize: 18,
    fontWeight: '700',
  },
  caption: {
    marginBottom: 8,
  },
  scroll: {
    maxHeight: 420,
  },
  content: {
    gap: 16,
  },
  section: {
    gap: 8,
  },
  sectionTitle: {
    fontWeight: '700',
  },
});


