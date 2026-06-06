import React, { useEffect, useState, useCallback } from 'react';
import {
  View, Text, StyleSheet, TouchableOpacity, ActivityIndicator,
  FlatList, RefreshControl, Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import {
  collection, getDocs, doc, setDoc, getDoc, serverTimestamp,
} from 'firebase/firestore';
import { db } from '../lib/firebase';
import { useAuth } from '../context/AuthContext';
import { colors, spacing, radius } from '../lib/theme';
import { matchIdFor } from '../lib/matches';

export default function DiscoverScreen({ navigation }) {
  const { user, profile } = useAuth();
  const [people, setPeople] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const load = useCallback(async () => {
    if (!user) return;
    try {
      const usersSnap = await getDocs(collection(db, 'users'));
      const likesSnap = await getDocs(collection(db, 'likes', user.uid, 'sent'));
      const liked = new Set(likesSnap.docs.map((d) => d.id));
      const list = usersSnap.docs
        .filter((d) => d.id !== user.uid && !liked.has(d.id))
        .map((d) => ({ id: d.id, ...d.data() }));
      setPeople(list);
    } catch (e) {
      Alert.alert('Could not load people', e.message);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [user]);

  useEffect(() => {
    load();
  }, [load]);

  const like = async (other) => {
    try {
      await setDoc(doc(db, 'likes', user.uid, 'sent', other.id), {
        at: serverTimestamp(),
      });
      // Check if they already liked us → create match
      const theirs = await getDoc(doc(db, 'likes', other.id, 'sent', user.uid));
      if (theirs.exists()) {
        const mid = matchIdFor(user.uid, other.id);
        await setDoc(doc(db, 'matches', mid), {
          users: [user.uid, other.id],
          userNames: { [user.uid]: profile?.name || 'You', [other.id]: other.name },
          createdAt: serverTimestamp(),
          lastMessage: null,
        });
        Alert.alert('It\'s a match! 🎉', `You and ${other.name} are now dostis.`);
      }
      setPeople((prev) => prev.filter((p) => p.id !== other.id));
    } catch (e) {
      Alert.alert('Could not like', e.message);
    }
  };

  const skip = (other) => {
    setPeople((prev) => prev.filter((p) => p.id !== other.id));
  };

  if (loading) {
    return (
      <SafeAreaView style={styles.center}>
        <ActivityIndicator color={colors.primary} />
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <View style={styles.header}>
        <Text style={styles.title}>Discover</Text>
        <Text style={styles.sub}>People you might click with</Text>
      </View>
      <FlatList
        data={people}
        keyExtractor={(item) => item.id}
        contentContainerStyle={{ padding: spacing.md, paddingBottom: spacing.xl }}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={() => { setRefreshing(true); load(); }}
            tintColor={colors.primary}
          />
        }
        ListEmptyComponent={
          <View style={styles.empty}>
            <Text style={styles.emptyText}>No one new right now.</Text>
            <Text style={styles.emptySub}>Pull to refresh — Dosti is growing.</Text>
          </View>
        }
        renderItem={({ item }) => (
          <View style={styles.card}>
            <TouchableOpacity
              onPress={() => navigation.navigate('UserDetail', { userId: item.id })}
            >
              <Text style={styles.name}>{item.name}, {item.age}</Text>
              <Text style={styles.city}>📍 {item.city}</Text>
              {!!item.bio && <Text style={styles.bio} numberOfLines={3}>{item.bio}</Text>}
              <View style={styles.tags}>
                {(item.interests || []).slice(0, 5).map((i) => (
                  <View key={i} style={styles.tag}>
                    <Text style={styles.tagText}>{i}</Text>
                  </View>
                ))}
              </View>
            </TouchableOpacity>
            <View style={styles.actions}>
              <TouchableOpacity style={[styles.btn, styles.skip]} onPress={() => skip(item)}>
                <Text style={styles.skipText}>Skip</Text>
              </TouchableOpacity>
              <TouchableOpacity style={[styles.btn, styles.like]} onPress={() => like(item)}>
                <Text style={styles.likeText}>Connect</Text>
              </TouchableOpacity>
            </View>
          </View>
        )}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.bg },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.bg },
  header: { paddingHorizontal: spacing.lg, paddingTop: spacing.md, paddingBottom: spacing.sm },
  title: { fontSize: 28, fontWeight: '800', color: colors.text },
  sub: { fontSize: 14, color: colors.muted },
  card: {
    backgroundColor: colors.card, borderRadius: radius.lg, padding: spacing.lg,
    marginBottom: spacing.md, borderWidth: 1, borderColor: colors.border,
  },
  name: { fontSize: 22, fontWeight: '700', color: colors.text },
  city: { fontSize: 14, color: colors.muted, marginTop: 2 },
  bio: { fontSize: 14, color: colors.text, marginTop: spacing.sm, lineHeight: 20 },
  tags: { flexDirection: 'row', flexWrap: 'wrap', gap: 6, marginTop: spacing.md },
  tag: {
    backgroundColor: '#FFF1EC', borderRadius: radius.pill,
    paddingHorizontal: 10, paddingVertical: 4,
  },
  tagText: { color: colors.primaryDark, fontSize: 12, fontWeight: '600' },
  actions: { flexDirection: 'row', gap: spacing.sm, marginTop: spacing.lg },
  btn: { flex: 1, paddingVertical: 12, borderRadius: radius.pill, alignItems: 'center' },
  skip: { backgroundColor: '#F1F1F1' },
  skipText: { color: colors.muted, fontWeight: '700' },
  like: { backgroundColor: colors.primary },
  likeText: { color: '#fff', fontWeight: '700' },
  empty: { alignItems: 'center', padding: spacing.xl },
  emptyText: { fontSize: 16, fontWeight: '700', color: colors.text },
  emptySub: { fontSize: 14, color: colors.muted, marginTop: spacing.xs },
});
