import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, ActivityIndicator, ScrollView } from 'react-native';
import { doc, getDoc } from 'firebase/firestore';
import { db } from '../lib/firebase';
import { colors, spacing, radius } from '../lib/theme';

export default function UserDetailScreen({ route }) {
  const { userId } = route.params || {};
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      try {
        const snap = await getDoc(doc(db, 'users', userId));
        setData(snap.exists() ? { id: snap.id, ...snap.data() } : null);
      } finally {
        setLoading(false);
      }
    })();
  }, [userId]);

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator color={colors.primary} />
      </View>
    );
  }

  if (!data) {
    return (
      <View style={styles.center}>
        <Text style={{ color: colors.muted }}>Profile not found.</Text>
      </View>
    );
  }

  return (
    <ScrollView contentContainerStyle={styles.container} style={{ backgroundColor: colors.bg }}>
      <View style={styles.avatar}>
        <Text style={styles.avatarText}>{(data.name || '?').slice(0, 1).toUpperCase()}</Text>
      </View>
      <Text style={styles.name}>{data.name}, {data.age}</Text>
      <Text style={styles.city}>📍 {data.city}</Text>
      {!!data.bio && <Text style={styles.bio}>{data.bio}</Text>}
      <View style={styles.tags}>
        {(data.interests || []).map((i) => (
          <View key={i} style={styles.tag}><Text style={styles.tagText}>{i}</Text></View>
        ))}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.bg },
  container: { padding: spacing.lg, alignItems: 'center' },
  avatar: {
    width: 100, height: 100, borderRadius: 50, backgroundColor: colors.primary,
    alignItems: 'center', justifyContent: 'center', marginBottom: spacing.md,
  },
  avatarText: { color: '#fff', fontSize: 40, fontWeight: '800' },
  name: { fontSize: 24, fontWeight: '800', color: colors.text },
  city: { fontSize: 14, color: colors.muted, marginTop: 4 },
  bio: { fontSize: 15, color: colors.text, marginTop: spacing.md, textAlign: 'center', lineHeight: 22 },
  tags: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: spacing.lg, justifyContent: 'center' },
  tag: {
    backgroundColor: '#FFF1EC', borderRadius: radius.pill,
    paddingHorizontal: 12, paddingVertical: 6,
  },
  tagText: { color: colors.primaryDark, fontWeight: '600' },
});
