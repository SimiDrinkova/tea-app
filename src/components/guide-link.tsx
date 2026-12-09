import { router } from 'expo-router';
import { Pressable, StyleSheet, Text } from 'react-native';

import { C } from '@/lib/theme';

// Odkaz z karty čaju na kapitolu sprievodcu, ktorá daný údaj vysvetľuje.
export function GuideLink({ chapter, label = '📖 Čo to znamená?' }: { chapter: string; label?: string }) {
  return (
    <Pressable
      onPress={() => router.push({ pathname: '/sprievodca/[id]', params: { id: chapter } })}
      hitSlop={8}
      accessibilityRole="link"
      style={({ pressed }) => [s.link, pressed && { opacity: 0.6 }]}>
      <Text style={s.text}>{label}</Text>
    </Pressable>
  );
}

const s = StyleSheet.create({
  link: { alignSelf: 'flex-start' },
  text: { color: C.accent, fontSize: 13, fontWeight: '600' },
});
