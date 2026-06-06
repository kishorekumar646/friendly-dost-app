import React, { useState } from 'react';
import {
  View, Text, TextInput, TouchableOpacity, StyleSheet,
  ScrollView, Alert, KeyboardAvoidingView, Platform,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { doc, setDoc, serverTimestamp } from 'firebase/firestore';
import { auth, db } from '../lib/firebase';
import { colors, spacing, radius } from '../lib/theme';

const INTERESTS = [
  'Music', 'Movies', 'Gaming', 'Hiking', 'Coffee', 'Photography',
  'Reading', 'Cooking', 'Travel', 'Fitness', 'Tech', 'Art',
  'Cricket', 'Football', 'Yoga', 'Dancing',
];

export default function OnboardingScreen() {
  const [name, setName] = useState('');
  const [age, setAge] = useState('');
  const [city, setCity] = useState('');
  const [bio, setBio] = useState('');
  const [interests, setInterests] = useState([]);
  const [busy, setBusy] = useState(false);

  const toggle = (i) =>
    setInterests((prev) =>
      prev.includes(i) ? prev.filter((x) => x !== i) : [...prev, i],
    );

  const submit = async () => {
    const ageNum = parseInt(age, 10);
    if (!name.trim() || !city.trim() || !ageNum || interests.length === 0) {
      return Alert.alert('Almost there', 'Add name, age, city, and at least one interest.');
    }
    setBusy(true);
    try {
      const u = auth.currentUser;
      await setDoc(doc(db, 'users', u.uid), {
        name: name.trim(),
        age: ageNum,
        city: city.trim(),
        bio: bio.trim(),
        interests,
        email: u.email,
        createdAt: serverTimestamp(),
      });
    } catch (e) {
      Alert.alert('Could not save profile', e.message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <SafeAreaView style={styles.safe}>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        style={styles.flex}
      >
        <ScrollView contentContainerStyle={styles.container}>
          <Text style={styles.title}>Tell us about you</Text>
          <Text style={styles.sub}>This is what other dostis will see.</Text>

          <TextInput style={styles.input} placeholder="Name" value={name} onChangeText={setName} placeholderTextColor={colors.muted} />
          <TextInput style={styles.input} placeholder="Age" keyboardType="number-pad" value={age} onChangeText={setAge} placeholderTextColor={colors.muted} />
          <TextInput style={styles.input} placeholder="City" value={city} onChangeText={setCity} placeholderTextColor={colors.muted} />
          <TextInput
            style={[styles.input, { height: 90, textAlignVertical: 'top' }]}
            placeholder="Short bio (optional)"
            value={bio}
            onChangeText={setBio}
            multiline
            placeholderTextColor={colors.muted}
          />

          <Text style={styles.section}>Interests</Text>
          <View style={styles.chips}>
            {INTERESTS.map((i) => {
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

          <TouchableOpacity style={styles.primary} onPress={submit} disabled={busy}>
            <Text style={styles.primaryText}>{busy ? 'Saving…' : 'Continue'}</Text>
          </TouchableOpacity>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.bg },
  flex: { flex: 1 },
  container: { padding: spacing.lg, paddingBottom: spacing.xl * 2 },
  title: { fontSize: 28, fontWeight: '800', color: colors.text },
  sub: { fontSize: 14, color: colors.muted, marginBottom: spacing.lg },
  input: {
    backgroundColor: colors.card, borderRadius: radius.md, padding: spacing.md,
    borderWidth: 1, borderColor: colors.border, marginBottom: spacing.md, color: colors.text,
  },
  section: { fontSize: 16, fontWeight: '700', color: colors.text, marginTop: spacing.md, marginBottom: spacing.sm },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: spacing.lg },
  chip: {
    paddingHorizontal: 14, paddingVertical: 8,
    borderRadius: radius.pill, borderWidth: 1, borderColor: colors.border, backgroundColor: colors.card,
  },
  chipOn: { backgroundColor: colors.primary, borderColor: colors.primary },
  chipText: { color: colors.text, fontWeight: '500' },
  chipTextOn: { color: '#fff' },
  primary: {
    backgroundColor: colors.primary, borderRadius: radius.pill, paddingVertical: 14,
    alignItems: 'center', marginTop: spacing.md,
  },
  primaryText: { color: '#fff', fontWeight: '700', fontSize: 16 },
});
