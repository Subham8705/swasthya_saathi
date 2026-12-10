import { suggestedQuestions } from '@/data/protocols';
import { askProtocolAssistant } from '@/services/api';
import { palette, radius, spacing, shadow } from '@/theme';
import { useAppStore } from '@/store/appStore';
import { AlertTriangle, Bot, BookOpen, Mic, Send, ShieldAlert, Sparkles, Trash2, User } from 'lucide-react-native';
import React, { useState } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

export default function AssistantScreen() {
  const { chatMessages, addChatMessage, clearChat, language, isOnline } = useAppStore();
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const send = async (text: string) => {
    const trimmed = text.trim();
    if (!trimmed || isLoading) return;
    setInput('');
    addChatMessage({
      id: `m-${Date.now()}-u`,
      role: 'user',
      text: trimmed,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    });
    setIsLoading(true);
    try {
      const res = await askProtocolAssistant(trimmed, language);
      addChatMessage({
        id: `m-${Date.now()}-a`,
        role: 'assistant',
        text: res.answer,
        citations: res.citations,
        escalated: res.escalated,
        refused: res.refused,
        destination: res.destination ?? undefined,
        smsDraft: res.smsDraft ?? undefined,
        latencyMs: res.latencyMs,
        mode: res.mode,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: palette.background }} edges={['top']}>
      <View style={styles.header}>
        <View style={styles.headerIcon}>
          <Bot size={22} color="#FFFFFF" strokeWidth={2} />
        </View>
        <View style={{ flex: 1 }}>
          <Text style={styles.headerTitle}>Protocol Assistant</Text>
          <Text style={[styles.headerSubtitle, { color: palette.primary }]}>
            {isOnline ? 'Offline-First Protocol RAG + Safety Rules' : 'On-Device Offline Mode Active'}
          </Text>
        </View>
        <TouchableOpacity onPress={clearChat} style={styles.clearBtn} activeOpacity={0.8}>
          <Trash2 size={18} color={palette.textTertiary} strokeWidth={2} />
        </TouchableOpacity>
      </View>

      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        keyboardVerticalOffset={Platform.OS === 'ios' ? 0 : 0}
      >
        <ScrollView
          style={{ flex: 1 }}
          contentContainerStyle={styles.chatArea}
          showsVerticalScrollIndicator={false}
        >
          {chatMessages.length === 0 && (
            <View style={styles.welcome}>
              <View style={styles.welcomeIcon}>
                <Sparkles size={26} color={palette.primary} strokeWidth={2} />
              </View>
              <Text style={styles.welcomeTitle}>Ask about health protocols</Text>
              <Text style={styles.welcomeText}>
                Sample questions for the demonstration. Tap one to see a mock answer with protocol
                citations.
              </Text>
            </View>
          )}

          {chatMessages.map((m) =>
            m.role === 'user' ? (
              <View key={m.id} style={styles.userRow}>
                <View style={styles.userBubble}>
                  <Text style={styles.userText}>{m.text}</Text>
                </View>
                <View style={styles.avatarUser}>
                  <User size={16} color="#FFFFFF" strokeWidth={2} />
                </View>
              </View>
            ) : (
              <View key={m.id} style={styles.botRow}>
                <View style={styles.avatarBot}>
                  <Bot size={16} color="#FFFFFF" strokeWidth={2} />
                </View>
                <View
                  style={[
                    styles.botBubble,
                    m.escalated && { borderColor: '#DC2626', borderWidth: 1.5, backgroundColor: '#FEF2F2' },
                    m.refused && !m.escalated && { borderColor: '#D97706', borderWidth: 1.5, backgroundColor: '#FFFBEB' },
                  ]}
                >
                  {m.escalated && (
                    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6, marginBottom: 6 }}>
                      <ShieldAlert size={15} color="#DC2626" strokeWidth={2.5} />
                      <Text style={{ fontSize: 12, fontFamily: 'Inter-Bold', color: '#DC2626' }}>
                        DANGER SIGN ESCALATION — {m.destination || 'REFER IMMEDIATELY'}
                      </Text>
                    </View>
                  )}
                  {m.refused && !m.escalated && (
                    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6, marginBottom: 6 }}>
                      <AlertTriangle size={15} color="#B45309" strokeWidth={2.5} />
                      <Text style={{ fontSize: 12, fontFamily: 'Inter-Bold', color: '#B45309' }}>
                        OUT OF SCOPE — DOCTOR CONSULTATION REQUIRED
                      </Text>
                    </View>
                  )}
                  <Text style={styles.botText}>{m.text}</Text>
                  {m.smsDraft && (
                    <View style={{ marginTop: 8, padding: 8, borderRadius: 8, backgroundColor: '#FEE2E2' }}>
                      <Text style={{ fontSize: 11, fontFamily: 'Inter-SemiBold', color: '#991B1B' }}>
                        QUEUED SMS REFERRAL DRAFT: {m.smsDraft}
                      </Text>
                    </View>
                  )}
                  {m.citations && m.citations.length > 0 && (
                    <View style={styles.citations}>
                      <View style={styles.citationsHeader}>
                        <BookOpen size={13} color={palette.primary} strokeWidth={2} />
                        <Text style={styles.citationsTitle}>Protocol references</Text>
                      </View>
                      {m.citations.map((c, i) => (
                        <View key={i} style={styles.citationCard}>
                          <Text style={styles.citationTitle}>{c.title}</Text>
                          <Text style={styles.citationMeta}>
                            {c.section}
                            {c.page ? ` · page ${c.page}` : ''}
                          </Text>
                        </View>
                      ))}
                    </View>
                  )}
                  <Text style={styles.timestamp}>
                    {m.timestamp}
                    {m.latencyMs !== undefined ? ` · ${m.latencyMs} ms (${m.mode ?? 'offline'})` : ''}
                  </Text>
                </View>
              </View>
            )
          )}
        </ScrollView>

        {chatMessages.length === 0 && (
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.suggestions}
          >
            {suggestedQuestions.map((q) => (
              <TouchableOpacity key={q} style={styles.suggestionChip} onPress={() => send(q)} activeOpacity={0.8}>
                <Text style={styles.suggestionText}>{q}</Text>
              </TouchableOpacity>
            ))}
          </ScrollView>
        )}

        <View style={styles.inputRow}>
          <TextInput
            style={styles.input}
            placeholder="Ask a health protocol question…"
            placeholderTextColor={palette.textTertiary}
            value={input}
            onChangeText={setInput}
            onSubmitEditing={() => send(input)}
            returnKeyType="send"
            multiline
          />
          <TouchableOpacity
            style={styles.micBtn}
            activeOpacity={0.8}
            onPress={() =>
              send(suggestedQuestions[Math.floor(Math.random() * suggestedQuestions.length)])
            }
          >
            <Mic size={20} color="#FFFFFF" strokeWidth={2} />
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.sendBtn, !input.trim() && { opacity: 0.5 }]}
            onPress={() => send(input)}
            disabled={!input.trim()}
            activeOpacity={0.8}
          >
            <Send size={20} color="#FFFFFF" strokeWidth={2} />
          </TouchableOpacity>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
    backgroundColor: palette.surface,
    borderBottomWidth: 1,
    borderBottomColor: palette.border,
  },
  headerIcon: {
    width: 42,
    height: 42,
    borderRadius: 13,
    backgroundColor: palette.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerTitle: { fontSize: 17, fontFamily: 'Inter-SemiBold', color: palette.textPrimary },
  headerSubtitle: { fontSize: 11, fontFamily: 'Inter-SemiBold', color: '#B45309', marginTop: 1 },
  clearBtn: {
    width: 38,
    height: 38,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: palette.background,
  },
  chatArea: { padding: spacing.lg, gap: spacing.md },
  welcome: { alignItems: 'center', paddingVertical: spacing.lg, gap: spacing.xs },
  welcomeIcon: {
    width: 56,
    height: 56,
    borderRadius: 18,
    backgroundColor: '#E7F3EC',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.xs,
  },
  welcomeTitle: { fontSize: 17, fontFamily: 'Inter-SemiBold', color: palette.textPrimary },
  welcomeText: {
    fontSize: 13,
    fontFamily: 'Inter-Regular',
    color: palette.textTertiary,
    textAlign: 'center',
    lineHeight: 20,
    paddingHorizontal: spacing.lg,
  },
  userRow: { flexDirection: 'row', justifyContent: 'flex-end', gap: spacing.xs },
  userBubble: {
    backgroundColor: palette.primary,
    borderRadius: radius.md,
    borderBottomRightRadius: 4,
    paddingHorizontal: spacing.md,
    paddingVertical: 10,
    maxWidth: 260,
  },
  userText: { color: '#FFFFFF', fontSize: 14, fontFamily: 'Inter-Regular', lineHeight: 20 },
  avatarUser: {
    width: 30,
    height: 30,
    borderRadius: 15,
    backgroundColor: '#B45309',
    alignItems: 'center',
    justifyContent: 'center',
  },
  botRow: { flexDirection: 'row', gap: spacing.xs, alignItems: 'flex-start' },
  avatarBot: {
    width: 30,
    height: 30,
    borderRadius: 15,
    backgroundColor: palette.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  botBubble: {
    backgroundColor: palette.surface,
    borderRadius: radius.md,
    borderBottomLeftRadius: 4,
    paddingHorizontal: spacing.md,
    paddingVertical: 10,
    flex: 1,
    ...shadow.card,
  },
  botText: { color: palette.textPrimary, fontSize: 14, fontFamily: 'Inter-Regular', lineHeight: 21 },
  citations: {
    marginTop: spacing.sm,
    backgroundColor: '#F0F7F3',
    borderRadius: radius.sm,
    padding: spacing.sm,
    gap: spacing.xs,
  },
  citationsHeader: { flexDirection: 'row', alignItems: 'center', gap: 5 },
  citationsTitle: {
    fontSize: 11,
    fontFamily: 'Inter-Bold',
    color: palette.primary,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  citationCard: {
    backgroundColor: palette.surface,
    borderRadius: 8,
    paddingHorizontal: 10,
    paddingVertical: 8,
    borderWidth: 1,
    borderColor: palette.border,
  },
  citationTitle: { fontSize: 12, fontFamily: 'Inter-SemiBold', color: palette.textPrimary },
  citationMeta: { fontSize: 11, fontFamily: 'Inter-Regular', color: palette.textTertiary, marginTop: 1 },
  timestamp: {
    fontSize: 10,
    fontFamily: 'Inter-Regular',
    color: palette.textTertiary,
    marginTop: spacing.xs,
    alignSelf: 'flex-end',
  },
  suggestions: {
    paddingHorizontal: spacing.lg,
    paddingBottom: spacing.xs,
    gap: spacing.xs,
    alignItems: 'flex-start',
  },
  suggestionChip: {
    backgroundColor: '#E7F3EC',
    borderRadius: 999,
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderWidth: 1,
    borderColor: '#C6E3D6',
  },
  suggestionText: { fontSize: 12, fontFamily: 'Inter-Medium', color: palette.primary },
  inputRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.sm,
    backgroundColor: palette.surface,
    borderTopWidth: 1,
    borderTopColor: palette.border,
  },
  input: {
    flex: 1,
    backgroundColor: palette.background,
    borderRadius: 22,
    borderWidth: 1,
    borderColor: palette.border,
    paddingHorizontal: 16,
    paddingVertical: Platform.OS === 'android' ? 10 : 12,
    fontSize: 14,
    fontFamily: 'Inter-Regular',
    color: palette.textPrimary,
    maxHeight: 100,
  },
  micBtn: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: '#B45309',
    alignItems: 'center',
    justifyContent: 'center',
  },
  sendBtn: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: palette.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
