import React, { useEffect, useState } from 'react';
import {
  View, Text, TextInput, TouchableOpacity, StyleSheet,
  ScrollView, Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { doc, updateDoc } from 'firebase/firestore';
import { signOut } from 'firebase/auth';
import { auth, db } from '../lib/firebase';
import { useAuth } from '../context/AuthContext';
import { colors, spacing, radius } from '../lib/theme';

const ALL_INTERESTS = [
  'Music', 'Movies', 'Gaming', 'Hiking', 'Coffee', 'Photography',
  'Reading', 'Cooking', 'Travel', 'Fitness', 'Tech', 'Art',
  'Cricket', 'Football', 'Yoga', 'Dancing',
];

export default function ProfileScreen() {
  const { user, profile } = useAuth();
  const [name, setName] = useState('');
  const [age, setAge] = useState('');
  const [city, setCity] = useState('');
  const [bio, setBio] = useState('');
  const [interests, setInterests] = useState([]);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (profile) {
      setName(profile.name || '');
      setAge(String(profile.age || ''));
      setCity(profile.city || '');
      setBio(profile.bio || '');
      setInterests(profile.interests || []);
    }
  }, [profile]);

  const toggle = (i) =>
    setInterests((prev) =>
      prev.includes(i) ? prev.filter((x) => x !== i) : [...prev, i],
    );

  const save = async () => {
    const ageNum = parseInt(age, 10);
    if (!name.trim() || !city.trim() || !ageNum) {
      return Alert.alert('Check fields', 'Name, age, and city are required.');
    }
    setBusy(true);
    try {
      await updateDoc(doc(db, 'users', user.uid), {
        name: name.trim(),
        age: ageNum,
        city: city.trim(),
        bio: bio.trim(),
        interests,
      });
      Alert.alert('Saved', 'Your profile is updated.');
    } catch (e) {
      Alert.alert('Could not save', e.message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <ScrollView contentContainerStyle={styles.container}>
        <View style={styles.header}>
          <View style={styles.avatar}>
            <Text style={styles.avatarText}>
              {(profile?.name || '?').slice(0, 1).toUpperCase()}
            </Text>
          </View>
          <Text style={styles.email}>{user?.email}</Text>
        </View>

        <Text style={styles.label}>Name</Text>
        <TextInput style={styles.input} value={name} onChangeText={setName} placeholderTextColor={colors.muted} />

        <Text style={styles.label}>Age</Text>
        <TextInput style={styles.input} value={age} onChangeText={setAge} keyboardType="number-pad" placeholderTextColor={colors.muted} />

        <Text style={styles.label}>City</Text>
        <TextInput style={styles.input} value={city} onChangeText={setCity} placeholderTextColor={colors.muted} />

        <Text style={styles.label}>Bio</Text>
        <TextInput
          style={[styles.input, { height: 90, textAlignVertical: 'top' }]}
          value={bio}
          onChangeText={setBio}
          multiline
          placeholderTextColor={colors.muted}
        />

        <Text style={styles.label}>Interests</Text>
        <View style={styles.chips}>
          {ALL_INTERESTS.map((i) => {
            const on = interests.includes(i);
            return (
              <TouchableOpacity
                key={i}
                onPress={() => toggle(i)}
                style={[styles.chip, on && styles.chipOn]}
              >
                <Text style={[styles.chipText, on && styles.chipTextOn]}>{i}</Text>
              </TouchableOpacity>
            );
          })}
        </View>

        <TouchableOpacity style={styles.primary} onPress={save} disabled={busy}>
          <Text style={styles.primaryText}>{busy ? 'Saving…' : 'Save changes'}</Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.signout} onPress={() => signOut(auth)}>
          <Text style={styles.signoutText}>Sign out</Text>
        </TouchableOpacity>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.bg },
  container: { padding: spacing.lg, paddingBottom: spacing.xl * 2 },
  header: { alignItems: 'center', marginBottom: spacing.lg },
  avatar: {
    width: 80, height: 80, borderRadius: 40, backgroundColor: colors.primary,
    alignItems: 'center', justifyContent: 'center', marginBottom: spacing.sm,
  },
  avatarText: { color: '#fff', fontSize: 32, fontWeight: '800' },
  email: { color: colors.muted, fontSize: 14 },
  label: { fontSize: 13, fontWeight: '700', color: colors.text, marginBottom: 6, marginTop: spacing.sm },
  input: {
    backgroundColor: colors.card, borderRadius: radius.md, padding: spacing.md,
    borderWidth: 1, borderColor: colors.border, color: colors.text,
  },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: spacing.md },
  chip: {
    paddingHorizontal: 14, paddingVertical: 8, borderRadius: radius.pill,
    borderWidth: 1, borderColor: colors.border, backgroundColor: colors.card,
  },
  chipOn: { backgroundColor: colors.primary, borderColor: colors.primary },
  chipText: { color: colors.text, fontWeight: '500' },
  chipTextOn: { color: '#fff' },
  primary: {
    backgroundColor: colors.primary, borderRadius: radius.pill, paddingVertical: 14,
    alignItems: 'center', marginTop: spacing.md,
  },
  primaryText: { color: '#fff', fontWeight: '700', fontSize: 16 },
  signout: {
    borderRadius: radius.pill, paddingVertical: 14,
    alignItems: 'center', marginTop: spacing.md, borderWidth: 1, borderColor: colors.danger,
  },
  signoutText: { color: colors.danger, fontWeight: '700', fontSize: 16 },
});
