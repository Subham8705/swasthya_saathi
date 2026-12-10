import { Card, Chip, EmptyState, PrimaryButton, PriorityBadge, ScreenHeader } from '@/components/ui';
import { palette, radius, spacing } from '@/theme';
import { useAppStore } from '@/store/appStore';
import {
  Activity,
  Baby,
  Calendar,
  Check,
  ClipboardList,
  Droplet,
  HeartPulse,
  Plus,
  Scale,
  Syringe,
} from 'lucide-react-native';
import React, { useMemo, useState } from 'react';
import {
  Modal,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

const FILTERS = ['All', 'High', 'Medium', 'Low'] as const;

function visitIcon(type: string) {
  if (type.includes('ANC') || type.includes('Newborn'))
    return <Baby size={20} color={palette.primary} strokeWidth={2} />;
  if (type.includes('Immun')) return <Syringe size={20} color="#0F766E" strokeWidth={2} />;
  if (type.includes('BP') || type.includes('Diabetes'))
    return <HeartPulse size={20} color="#DC2626" strokeWidth={2} />;
  if (type.includes('Growth')) return <Scale size={20} color="#B45309" strokeWidth={2} />;
  return <Activity size={20} color={palette.primary} strokeWidth={2} />;
}

export default function VisitsScreen() {
  const { visits, toggleVisitCompleted, addVisit: addVisitToStore, households } = useAppStore();
  const [filter, setFilter] = useState<(typeof FILTERS)[number]>('All');
  const [notesFor, setNotesFor] = useState<string | null>(null);
  const [noteText, setNoteText] = useState('');
  const [showAdd, setShowAdd] = useState(false);

  const completed = visits.filter((v) => v.completed).length;
  const progress = visits.length ? completed / visits.length : 0;

  const filtered = useMemo(() => {
    const list =
      filter === 'All' ? visits : visits.filter((v) => v.priority === filter.toLowerCase());
    const order = { high: 0, medium: 1, low: 2 } as const;
    return [...list].sort(
      (a, b) => order[a.priority] - order[b.priority] || a.time.localeCompare(b.time)
    );
  }, [visits, filter]);

  const openNotes = (id: string, existing?: string) => {
    setNoteText(existing ?? '');
    setNotesFor(id);
  };

  const saveNotes = () => {
    if (notesFor) toggleVisitCompleted(notesFor, noteText.trim() || undefined);
    setNotesFor(null);
  };

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: palette.background }} edges={['top']}>
      <ScreenHeader
        title="Daily Visit Planner"
        subtitle="Prioritised visit list for today"
        icon={<Calendar size={22} color="#FFFFFF" strokeWidth={2} />}
      />

      <View style={styles.progressWrap}>
        <View style={styles.progressHeader}>
          <Text style={styles.progressLabel}>Today's progress</Text>
          <Text style={styles.progressValue}>
            {completed} of {visits.length} completed
          </Text>
        </View>
        <View style={styles.progressTrack}>
          <View style={[styles.progressFill, { width: `${Math.round(progress * 100)}%` }]} />
        </View>
      </View>

      <View style={styles.chipsRow}>
        {FILTERS.map((f) => (
          <Chip key={f} label={f} active={filter === f} onPress={() => setFilter(f)} />
        ))}
        <View style={{ flex: 1 }} />
        <TouchableOpacity style={styles.addBtn} onPress={() => setShowAdd(true)} activeOpacity={0.85}>
          <Plus size={18} color="#FFFFFF" strokeWidth={2.5} />
        </TouchableOpacity>
      </View>

      <ScrollView contentContainerStyle={styles.list} showsVerticalScrollIndicator={false}>
        {filtered.map((v) => (
          <Card key={v.id} style={{ marginBottom: spacing.sm }}>
            <View style={styles.visitRow}>
              <View
                style={[
                  styles.visitIcon,
                  v.completed && { backgroundColor: '#E7F3EC' },
                ]}
              >
                {v.completed ? (
                  <Check size={20} color={palette.primary} strokeWidth={2.5} />
                ) : (
                  visitIcon(v.type)
                )}
              </View>
              <View style={{ flex: 1 }}>
                <View style={styles.titleRow}>
                  <Text
                    style={[
                      styles.visitTitle,
                      v.completed && { textDecorationLine: 'line-through', color: palette.textTertiary },
                    ]}
                  >
                    {v.type}
                  </Text>
                  <PriorityBadge priority={v.priority} />
                </View>
                <Text style={styles.visitMeta}>
                  {v.patientName} · {v.householdName.split(' (')[0]} · {v.village}
                </Text>
                <Text style={styles.visitTime}>{v.time}</Text>
                {v.dangerSigns && v.dangerSigns.length > 0 && !v.completed && (
                  <View style={styles.dangerRow}>
                    {v.dangerSigns.map((d) => (
                      <View key={d} style={styles.dangerChip}>
                        <Text style={styles.dangerChipText}>{d}</Text>
                      </View>
                    ))}
                  </View>
                )}
                {v.notes ? <Text style={styles.notePreview}>“{v.notes}”</Text> : null}
              </View>
            </View>
            <View style={styles.actionRow}>
              <TouchableOpacity
                style={[styles.actionBtn, v.completed && styles.undoBtn]}
                onPress={() => toggleVisitCompleted(v.id)}
                activeOpacity={0.85}
              >
                <Check size={15} color={v.completed ? '#B45309' : '#FFFFFF'} strokeWidth={2.5} />
                <Text
                  style={[
                    styles.actionBtnText,
                    v.completed && { color: '#B45309' },
                  ]}
                >
                  {v.completed ? 'Undo' : 'Mark Done'}
                </Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.actionBtn, styles.notesBtn]}
                onPress={() => openNotes(v.id, v.notes)}
                activeOpacity={0.85}
              >
                <ClipboardList size={15} color={palette.primary} strokeWidth={2} />
                <Text style={[styles.actionBtnText, { color: palette.primary }]}>
                  {v.notes ? 'Edit Notes' : 'Add Notes'}
                </Text>
              </TouchableOpacity>
            </View>
          </Card>
        ))}
        {filtered.length === 0 && (
          <EmptyState
            title="No visits in this filter"
            message="Change the priority filter or add a new visit."
          />
        )}
        <View style={{ height: spacing.xl }} />
      </ScrollView>

      <Modal visible={notesFor !== null} transparent animationType="fade">
        <View style={styles.modalOverlay}>
          <View style={styles.modalCard}>
            <Text style={styles.modalTitle}>Visit Notes</Text>
            <TextInput
              style={styles.noteInput}
              multiline
              placeholder="e.g. BP 130/84, IFA tablets given, next visit Friday…"
              placeholderTextColor={palette.textTertiary}
              value={noteText}
              onChangeText={setNoteText}
            />
            <View style={styles.modalActions}>
              <TouchableOpacity onPress={() => setNotesFor(null)} style={styles.modalCancel}>
                <Text style={styles.modalCancelText}>Cancel</Text>
              </TouchableOpacity>
              <PrimaryButton label="Save Notes" small onPress={saveNotes} />
            </View>
          </View>
        </View>
      </Modal>

      <Modal visible={showAdd} transparent animationType="fade">
        <View style={styles.modalOverlay}>
          <View style={styles.modalCard}>
            <Text style={styles.modalTitle}>Add Visit</Text>
            <Text style={styles.modalSubtitle}>
              In this prototype, visits are pre-scheduled in the demo data. Adding creates a sample
              follow-up visit for the first household.
            </Text>
            <PrimaryButton
              label="Create Sample Visit"
              small
              onPress={() => {
                const h = households[0];
                if (!h) return;
                addVisitToStore({
                  id: `V-${Math.floor(300 + Math.random() * 699)}`,
                  householdId: h.id,
                  householdName: `${h.familyName} (${h.id})`,
                  village: h.village,
                  patientName: h.members[0].name,
                  type: 'General Follow-up',
                  priority: 'low',
                  time: '17:30',
                  completed: false,
                });
                setShowAdd(false);
              }}
            />
            <TouchableOpacity onPress={() => setShowAdd(false)} style={styles.modalCancel}>
              <Text style={styles.modalCancelText}>Cancel</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  progressWrap: {
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.md,
  },
  progressHeader: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 6 },
  progressLabel: { fontSize: 13, fontFamily: 'Inter-SemiBold', color: palette.textPrimary },
  progressValue: { fontSize: 13, fontFamily: 'Inter-Bold', color: palette.primary },
  progressTrack: {
    height: 10,
    borderRadius: 5,
    backgroundColor: '#E5EDE8',
    overflow: 'hidden',
  },
  progressFill: { height: 10, borderRadius: 5, backgroundColor: palette.primary },
  chipsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.md,
    paddingBottom: spacing.xs,
  },
  addBtn: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: palette.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  list: { padding: spacing.lg, paddingTop: spacing.sm },
  visitRow: { flexDirection: 'row', gap: spacing.sm },
  visitIcon: {
    width: 42,
    height: 42,
    borderRadius: 13,
    backgroundColor: '#E7F3EC',
    alignItems: 'center',
    justifyContent: 'center',
  },
  titleRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.xs },
  visitTitle: { fontSize: 15, fontFamily: 'Inter-SemiBold', color: palette.textPrimary, flex: 1 },
  visitMeta: { fontSize: 12, fontFamily: 'Inter-Regular', color: palette.textSecondary, marginTop: 2 },
  visitTime: { fontSize: 11, fontFamily: 'Inter-SemiBold', color: palette.textTertiary, marginTop: 2 },
  dangerRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 4, marginTop: 6 },
  dangerChip: {
    backgroundColor: '#FEE2E2',
    paddingHorizontal: 7,
    paddingVertical: 2,
    borderRadius: 6,
  },
  dangerChipText: { fontSize: 10, fontFamily: 'Inter-SemiBold', color: '#B91C1C' },
  notePreview: {
    fontSize: 12,
    fontFamily: 'Inter-Regular',
    color: palette.textSecondary,
    fontStyle: 'italic',
    marginTop: 6,
  },
  actionRow: { flexDirection: 'row', gap: spacing.sm, marginTop: spacing.md },
  actionBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    backgroundColor: palette.primary,
    borderRadius: 10,
    paddingVertical: 10,
  },
  undoBtn: { backgroundColor: '#FEF3C7' },
  notesBtn: { backgroundColor: '#E7F3EC' },
  actionBtnText: { fontSize: 13, fontFamily: 'Inter-SemiBold', color: '#FFFFFF' },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(20, 40, 32, 0.5)',
    alignItems: 'center',
    justifyContent: 'center',
    padding: spacing.lg,
  },
  modalCard: {
    backgroundColor: palette.surface,
    borderRadius: radius.lg,
    padding: spacing.lg,
    width: '100%',
  },
  modalTitle: { fontSize: 17, fontFamily: 'Inter-SemiBold', color: palette.textPrimary },
  modalSubtitle: {
    fontSize: 13,
    fontFamily: 'Inter-Regular',
    color: palette.textTertiary,
    lineHeight: 19,
    marginTop: spacing.xs,
  },
  noteInput: {
    backgroundColor: palette.background,
    borderWidth: 1,
    borderColor: palette.border,
    borderRadius: 12,
    padding: spacing.md,
    minHeight: 100,
    fontSize: 14,
    fontFamily: 'Inter-Regular',
    color: palette.textPrimary,
    textAlignVertical: 'top',
    marginTop: spacing.md,
  },
  modalActions: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm, marginTop: spacing.md },
  modalCancel: { flex: 1, alignItems: 'center', paddingVertical: 12 },
  modalCancelText: { fontSize: 14, fontFamily: 'Inter-SemiBold', color: palette.textTertiary },
});
