import React, { useEffect, useLayoutEffect, useState, useRef } from 'react';
import {
  View, Text, TextInput, TouchableOpacity, StyleSheet,
  FlatList, KeyboardAvoidingView, Platform,
} from 'react-native';
import {
  collection, addDoc, onSnapshot, orderBy, query, serverTimestamp,
  doc, updateDoc,
} from 'firebase/firestore';
import { db } from '../lib/firebase';
import { useAuth } from '../context/AuthContext';
import { colors, spacing, radius } from '../lib/theme';

export default function ChatScreen({ route, navigation }) {
  const { matchId, otherName } = route.params;
  const { user } = useAuth();
  const [messages, setMessages] = useState([]);
  const [text, setText] = useState('');
  const listRef = useRef(null);

  useLayoutEffect(() => {
    navigation.setOptions({ title: otherName });
  }, [navigation, otherName]);

  useEffect(() => {
    const q = query(
      collection(db, 'matches', matchId, 'messages'),
      orderBy('at', 'asc'),
    );
    const unsub = onSnapshot(q, (snap) => {
      setMessages(snap.docs.map((d) => ({ id: d.id, ...d.data() })));
    });
    return unsub;
  }, [matchId]);

  const send = async () => {
    const body = text.trim();
    if (!body) return;
    setText('');
    try {
      await addDoc(collection(db, 'matches', matchId, 'messages'), {
        text: body,
        from: user.uid,
        at: serverTimestamp(),
      });
      await updateDoc(doc(db, 'matches', matchId), {
        lastMessage: { text: body, at: serverTimestamp(), from: user.uid },
      });
    } catch (e) {
      // restore on failure
      setText(body);
    }
  };

  return (
    <KeyboardAvoidingView
      style={styles.flex}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      keyboardVerticalOffset={Platform.OS === 'ios' ? 90 : 0}
    >
      <FlatList
        ref={listRef}
        data={messages}
        keyExtractor={(m) => m.id}
        contentContainerStyle={styles.list}
        onContentSizeChange={() => listRef.current?.scrollToEnd({ animated: true })}
        ListEmptyComponent={
          <View style={styles.empty}>
            <Text style={styles.emptyText}>Start the conversation 👋</Text>
          </View>
        }
        renderItem={({ item }) => {
          const mine = item.from === user.uid;
          return (
            <View style={[styles.bubbleRow, mine ? styles.right : styles.left]}>
              <View style={[styles.bubble, mine ? styles.mine : styles.theirs]}>
                <Text style={[styles.bubbleText, mine && { color: '#fff' }]}>
                  {item.text}
                </Text>
              </View>
            </View>
          );
        }}
      />
      <View style={styles.inputBar}>
        <TextInput
          style={styles.input}
          value={text}
          onChangeText={setText}
          placeholder="Type a message…"
          placeholderTextColor={colors.muted}
          multiline
        />
        <TouchableOpacity style={styles.sendBtn} onPress={send}>
          <Text style={styles.sendText}>Send</Text>
        </TouchableOpacity>
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1, backgroundColor: colors.bg },
  list: { padding: spacing.md, paddingBottom: spacing.lg },
  empty: { alignItems: 'center', padding: spacing.xl },
  emptyText: { color: colors.muted },
  bubbleRow: { marginVertical: 4, flexDirection: 'row' },
  left: { justifyContent: 'flex-start' },
  right: { justifyContent: 'flex-end' },
  bubble: { maxWidth: '78%', paddingHorizontal: 14, paddingVertical: 10, borderRadius: radius.lg },
  mine: { backgroundColor: colors.primary, borderTopRightRadius: 4 },
  theirs: { backgroundColor: colors.card, borderTopLeftRadius: 4, borderWidth: 1, borderColor: colors.border },
  bubbleText: { color: colors.text, fontSize: 15, lineHeight: 20 },
  inputBar: {
    flexDirection: 'row', alignItems: 'flex-end', gap: spacing.sm,
    padding: spacing.sm, backgroundColor: colors.card,
    borderTopWidth: 1, borderColor: colors.border,
  },
  input: {
    flex: 1, maxHeight: 120, paddingHorizontal: spacing.md, paddingVertical: 10,
    borderRadius: radius.lg, backgroundColor: colors.bg, color: colors.text,
    borderWidth: 1, borderColor: colors.border,
  },
  sendBtn: {
    backgroundColor: colors.primary, paddingHorizontal: 18, paddingVertical: 12,
    borderRadius: radius.pill,
  },
  sendText: { color: '#fff', fontWeight: '700' },
});
