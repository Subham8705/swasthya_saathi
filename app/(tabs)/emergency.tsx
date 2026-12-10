import { Card, EmergencyIcon, PrimaryButton, ScreenHeader } from '@/components/ui';
import { emergencyCategories } from '@/data/protocols';
import { palette, radius, spacing } from '@/theme';
import { useAppStore } from '@/store/appStore';
import { router } from 'expo-router';
import { AlertTriangle, ArrowRight, PhoneCall, ShieldCheck, Siren } from 'lucide-react-native';
import React, { useState } from 'react';
import { ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

export default function EmergencyScreen() {
  const { addReferral } = useAppStore();
  const [selected, setSelected] = useState<string | null>(null);
  const [patientName, setPatientName] = useState('');
  const [created, setCreated] = useState(false);

  const category = emergencyCategories.find((c) => c.id === selected);

  const createReferral = () => {
    if (!category || !patientName.trim()) return;
    addReferral({
      id: `REF-${Math.floor(400 + Math.random() * 599)}`,
      patientName: patientName.trim(),
      age: 0,
      village: 'Current area',
      reason: `${category.title}: ${category.signs[0]} observed during emergency assessment`,
      category: 'Emergency',
      priority: 'high',
      status: 'pending',
      destination: category.destination,
      createdAt: new Date().toISOString().slice(0, 10),
      notes: 'Created from Emergency screen — immediate referral indicated.',
    });
    setCreated(true);
    setSelected(null);
    setPatientName('');
    setTimeout(() => setCreated(false), 4000);
  };

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: '#FEF2F2' }} edges={['top']}>
      <ScreenHeader
        title="Emergency Alerts"
        subtitle="Immediate referral — never delay transport"
        icon={<Siren size={22} color="#FFFFFF" strokeWidth={2} />}
        danger
      />

      <View style={styles.warningBanner}>
        <AlertTriangle size={18} color="#B91C1C" strokeWidth={2} />
        <Text style={styles.warningText}>
          In the final system, emergency escalation is decided by fixed protocol rules — never by
          AI. This screen follows those rules directly.
        </Text>
      </View>

      <ScrollView contentContainerStyle={styles.list} showsVerticalScrollIndicator={false}>
        <Text style={styles.sectionLabel}>DANGER-SIGN CATEGORIES</Text>
        {emergencyCategories.map((c) => {
          const active = selected === c.id;
          return (
            <Card
              key={c.id}
              style={[styles.categoryCard, active && { borderColor: '#DC2626', borderWidth: 2 }]}
            >
              <View style={styles.categoryRow}>
                <View style={styles.categoryIcon}>
                  <EmergencyGlyph name={c.icon} />
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={styles.categoryTitle}>{c.title}</Text>
                  <Text style={styles.categoryDesc}>{c.description}</Text>
                </View>
              </View>
              <View style={styles.signsWrap}>
                {c.signs.map((s) => (
                  <View key={s} style={styles.signChip}>
                    <Text style={styles.signChipText}>{s}</Text>
                  </View>
                ))}
              </View>
              <View style={styles.actionBox}>
                <ShieldCheck size={15} color="#B91C1C" strokeWidth={2} />
                <Text style={styles.actionText}>{c.action}</Text>
              </View>
              <View style={styles.destinationRow}>
                <PhoneCall size={15} color="#DC2626" strokeWidth={2} />
                <Text style={styles.destinationText}>{c.destination}</Text>
              </View>

              {active && (
                <View style={styles.referralForm}>
                  <Text style={styles.formLabel}>Patient name for referral summary</Text>
                  <TextInput
                    style={styles.input}
                    placeholder="e.g. Lakshmi"
                    placeholderTextColor={palette.textTertiary}
                    value={patientName}
                    onChangeText={setPatientName}
                  />
                  <PrimaryButton label="Generate Referral Summary" small danger onPress={createReferral} />
                </View>
              )}

              <View style={styles.cardActions}>
                <TouchableOpacity
                  style={styles.secondaryBtn}
                  activeOpacity={0.85}
                  onPress={() => setSelected(active ? null : c.id)}
                >
                  <Text style={styles.secondaryBtnText}>
                    {active ? 'Close' : 'Immediate Referral →'}
                  </Text>
                  {!active && <ArrowRight size={15} color="#B91C1C" strokeWidth={2} />}
                </TouchableOpacity>
              </View>
            </Card>
          );
        })}

        {created && (
          <View style={styles.createdBanner}>
            <ShieldCheck size={16} color="#FFFFFF" strokeWidth={2} />
            <Text style={styles.createdText}>
              Referral created and queued for sync. Open Referral Management for the summary.
            </Text>
          </View>
        )}

        <Card style={styles.ambulanceCard}>
          <PhoneCall size={20} color="#DC2626" strokeWidth={2} />
          <View style={{ flex: 1 }}>
            <Text style={styles.ambulanceTitle}>108 Ambulance / 102 Maternity Van</Text>
            <Text style={styles.ambulanceText}>
              Call first, then generate the referral summary so the driver and PHC get the same
              information.
            </Text>
          </View>
        </Card>

        <View style={{ height: spacing.xl }} />
      </ScrollView>
    </SafeAreaView>
  );
}

function EmergencyGlyph({ name }: { name: string }) {
  return <EmergencyIcon name={name} color="#DC2626" size={20} />;
}

const styles = StyleSheet.create({
  warningBanner: {
    flexDirection: 'row',
    gap: spacing.sm,
    backgroundColor: '#FEE2E2',
    marginHorizontal: spacing.lg,
    marginTop: spacing.md,
    padding: spacing.md,
    borderRadius: radius.md,
    borderLeftWidth: 4,
    borderLeftColor: '#DC2626',
    alignItems: 'flex-start',
  },
  warningText: {
    flex: 1,
    fontSize: 12,
    fontFamily: 'Inter-Medium',
    color: '#991B1B',
    lineHeight: 18,
  },
  list: { padding: spacing.lg, paddingTop: spacing.sm },
  sectionLabel: {
    fontSize: 11,
    fontFamily: 'Inter-Bold',
    color: '#B91C1C',
    letterSpacing: 0.8,
    marginBottom: spacing.sm,
  },
  categoryCard: { marginBottom: spacing.md },
  categoryRow: { flexDirection: 'row', gap: spacing.sm },
  categoryIcon: {
    width: 42,
    height: 42,
    borderRadius: 13,
    backgroundColor: '#FEE2E2',
    alignItems: 'center',
    justifyContent: 'center',
  },
  categoryTitle: { fontSize: 15, fontFamily: 'Inter-SemiBold', color: '#991B1B' },
  categoryDesc: {
    fontSize: 12,
    fontFamily: 'Inter-Regular',
    color: palette.textSecondary,
    marginTop: 2,
    lineHeight: 17,
  },
  signsWrap: { flexDirection: 'row', flexWrap: 'wrap', gap: 5, marginTop: spacing.sm },
  signChip: { backgroundColor: '#FEE2E2', paddingHorizontal: 8, paddingVertical: 3, borderRadius: 6 },
  signChipText: { fontSize: 11, fontFamily: 'Inter-Medium', color: '#B91C1C' },
  actionBox: {
    flexDirection: 'row',
    gap: spacing.xs,
    backgroundColor: '#FEF2F2',
    borderRadius: radius.sm,
    padding: spacing.sm,
    marginTop: spacing.sm,
    alignItems: 'flex-start',
  },
  actionText: {
    flex: 1,
    fontSize: 12,
    fontFamily: 'Inter-Regular',
    color: '#7F1D1D',
    lineHeight: 18,
  },
  destinationRow: { flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: spacing.sm },
  destinationText: { fontSize: 12, fontFamily: 'Inter-SemiBold', color: '#DC2626', flex: 1 },
  referralForm: {
    marginTop: spacing.md,
    backgroundColor: '#F0F7F3',
    borderRadius: radius.sm,
    padding: spacing.sm,
    gap: spacing.sm,
  },
  formLabel: { fontSize: 12, fontFamily: 'Inter-SemiBold', color: palette.textPrimary },
  input: {
    backgroundColor: palette.surface,
    borderWidth: 1,
    borderColor: palette.border,
    borderRadius: 10,
    paddingHorizontal: spacing.md,
    paddingVertical: 10,
    fontSize: 14,
    fontFamily: 'Inter-Regular',
    color: palette.textPrimary,
  },
  cardActions: { marginTop: spacing.sm },
  secondaryBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 5,
    borderWidth: 1.5,
    borderColor: '#DC2626',
    borderRadius: 10,
    paddingVertical: 10,
  },
  secondaryBtnText: { fontSize: 13, fontFamily: 'Inter-SemiBold', color: '#B91C1C' },
  createdBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    backgroundColor: palette.primary,
    padding: spacing.md,
    borderRadius: radius.md,
    marginBottom: spacing.md,
  },
  createdText: { color: '#FFFFFF', fontSize: 12, fontFamily: 'Inter-SemiBold', flex: 1 },
  ambulanceCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    borderWidth: 1.5,
    borderColor: '#DC2626',
  },
  ambulanceTitle: { fontSize: 14, fontFamily: 'Inter-SemiBold', color: '#991B1B' },
  ambulanceText: {
    fontSize: 12,
    fontFamily: 'Inter-Regular',
    color: palette.textSecondary,
    lineHeight: 17,
    marginTop: 2,
  },
});
