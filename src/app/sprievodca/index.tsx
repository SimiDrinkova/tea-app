import { Link } from 'expo-router';
import { useMemo, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';

import { Card } from '@/components/ui';
import { useGuide } from '@/lib/guide';
import { C, serif } from '@/lib/theme';

export default function GuideIndex() {
  const { chapters, error } = useGuide();
  const [query, setQuery] = useState('');
  const q = fold(query.trim());

  // Hľadá v názve, zhrnutí aj texte kapitoly; diakritika ani veľké písmená nevadia.
  const results = useMemo(() => {
    if (!chapters) return null;
    return chapters
      .map((ch, i) => ({ ch, num: i + 1, snippet: q ? snippetFor(ch.title, ch.summary, ch.body, q) : null }))
      .filter((r) => !q || r.snippet !== null);
  }, [chapters, q]);

  return (
    <ScrollView contentContainerStyle={s.page}>
      <View style={{ gap: 6 }}>
        <Text style={s.kicker}>Sprievodca</Text>
        <Text style={s.title}>Svet čierneho čaju</Text>
        <Text style={s.lead}>
          Všetko, čo potrebuješ vedieť, keď s čajom začínaš: ako vzniká, čo znamenajú skratky na obale, odkiaľ pochádza
          a ako ho pripraviť.
        </Text>
      </View>

      {!chapters && !error && <Text style={s.soft}>Načítavam…</Text>}
      {!chapters && error && <Text style={s.soft}>Sprievodcu sa nepodarilo načítať. Skús to znova s internetom.</Text>}

      {chapters && (
        <TextInput
          value={query}
          onChangeText={setQuery}
          placeholder="Hľadať v sprievodcovi, napr. FTGFOP, horký, mlieko…"
          placeholderTextColor="#B9A693"
          style={s.search}
          clearButtonMode="while-editing"
        />
      )}

      {results && q && results.length === 0 && <Text style={s.soft}>Nič sa nenašlo.</Text>}
      {results && q && results.length > 0 && (
        <Text style={s.soft}>{results.length === 1
            ? 'Našla sa 1 kapitola'
            : results.length <= 4
              ? `Našli sa ${results.length} kapitoly`
              : `Našlo sa ${results.length} kapitol`}</Text>
      )}

      {results?.map(({ ch, num, snippet }) => (
        <Link key={ch.id} href={{ pathname: '/sprievodca/[id]', params: { id: ch.id } }} asChild>
          <Pressable style={({ pressed }) => pressed && { opacity: 0.85 }}>
            <Card style={s.row}>
              <Text style={s.num}>{num}</Text>
              <View style={{ flex: 1, gap: 3 }}>
                <Text style={s.chTitle}>{ch.title}</Text>
                <Text style={s.soft} numberOfLines={snippet ? 3 : 2}>
                  {snippet ?? ch.summary}
                </Text>
              </View>
            </Card>
          </Pressable>
        </Link>
      ))}
    </ScrollView>
  );
}

// malé písmená bez diakritiky, aby „horky“ našlo aj „horký“
const fold = (t: string) => t.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();

// markdown značky (##, -, |, **) by vo výňatku rušili
const plain = (t: string) =>
  t
    .replace(/\*\*/g, '')
    .split('\n')
    .map((line) => {
      const l = line.trim().replace(/^#+\s*|^-\s+/, '');
      return l.startsWith('|') ? l.split('|').map((c) => c.trim()).filter(Boolean).join(' – ') : l;
    })
    .filter(Boolean)
    .join(' · ');

// Kúsok textu okolo prvého nájdeného miesta; null = kapitola sa nehodí.
// Diakritika sa skladá na rovnaký počet znakov, takže pozícia sedí aj v pôvodnom texte.
function snippetFor(title: string, summary: string, body: string, q: string): string | null {
  if (fold(title).includes(q)) return summary;
  for (const text of [summary, plain(body)]) {
    const at = fold(text).indexOf(q);
    if (at < 0) continue;
    const start = Math.max(0, at - 50);
    const end = Math.min(text.length, at + q.length + 90);
    return (start > 0 ? '… ' : '') + text.slice(start, end).trim() + (end < text.length ? ' …' : '');
  }
  return null;
}

const s = StyleSheet.create({
  search: {
    backgroundColor: C.card,
    borderWidth: 1,
    borderColor: C.border,
    borderRadius: 16,
    paddingHorizontal: 16,
    paddingVertical: 12,
    fontSize: 16,
    color: C.text,
  },
  page: { padding: 18, paddingBottom: 60, gap: 14, maxWidth: 640, width: '100%', alignSelf: 'center' },
  kicker: { color: C.olive, fontSize: 13, fontWeight: '600', letterSpacing: 1.2, textTransform: 'uppercase' },
  title: { fontFamily: serif, fontSize: 32, color: C.text },
  lead: { color: C.textSoft, fontSize: 16, lineHeight: 24, marginBottom: 6 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 14, padding: 14 },
  num: { fontFamily: serif, fontSize: 26, color: C.accent, width: 30, textAlign: 'center' },
  chTitle: { fontFamily: serif, fontSize: 18, color: C.text },
  soft: { color: C.textSoft, fontSize: 14, lineHeight: 20 },
});
