import { Card, EmptyState, PriorityBadge, ScreenHeader, SectionTitle } from '@/components/ui';
import { palette, radius, spacing } from '@/theme';
import { useAppStore } from '@/store/appStore';
import { useLocalSearchParams, router } from 'expo-router';
import {
  AlertCircle,
  ArrowLeft,
  Calendar,
  Droplet,
  HeartPulse,
  MapPin,
  Phone,
  Stethoscope,
  Syringe,
  User,
  Users,
} from 'lucide-react-native';
import React from 'react';
import { ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';

interface MemberRowProps {
  label: string;
  value: string;
  icon: React.ReactNode;
}

function MemberRecordRow({ label, value, icon }: MemberRowProps) {
  return (
    <View style={styles.recordRow}>
      <View style={styles.recordIcon}>{icon}</View>
      <View style={{ flex: 1 }}>
        <Text style={styles.recordLabel}>{label}</Text>
        <Text style={styles.recordValue}>{value}</Text>
      </View>
    </View>
  );
}

export default function HouseholdDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { households, visits } = useAppStore();
  const household = households.find((h) => h.id === id);

  if (!household) {
    return (
      <View style={{ flex: 1, backgroundColor: palette.background }}>
        <ScreenHeader title="Household" icon={<Users size={22} color="#FFFFFF" strokeWidth={2} />} />
        <EmptyState title="Not found" message="This household is not in the demo dataset." />
      </View>
    );
  }

  const relatedVisits = visits.filter((v) => v.householdId === household.id);

  return (
    <View style={{ flex: 1, backgroundColor: palette.background }}>
      <ScrollView showsVerticalScrollIndicator={false}>
        <ScreenHeader
          title={`${household.familyName} Family`}
          subtitle={`${household.houseNumber} · ${household.village}, ${household.block} · ${household.id}`}
          icon={<Users size={22} color="#FFFFFF" strokeWidth={2} />}
        />
        <TouchableOpacity
          style={styles.backBtn}
          onPress={() => router.back()}
          activeOpacity={0.8}
        >
          <ArrowLeft size={20} color={palette.primary} strokeWidth={2} />
          <Text style={styles.backText}>All households</Text>
        </TouchableOpacity>

        {household.highRisk && (
          <View style={styles.riskBanner}>
            <AlertCircle size={18} color="#DC2626" strokeWidth={2} />
            <View style={{ flex: 1 }}>
              <Text style={styles.riskBannerTitle}>High-risk household</Text>
              <Text style={styles.riskBannerText}>
                This family has members flagged for priority follow-up.
              </Text>
            </View>
          </View>
        )}

        {household.pendingActivities.length > 0 && (
          <View style={styles.pendingBanner}>
            <Calendar size={18} color="#B45309" strokeWidth={2} />
            <View style={{ flex: 1 }}>
              <Text style={styles.pendingBannerTitle}>Pending activities</Text>
              {household.pendingActivities.map((p) => (
                <Text key={p} style={styles.pendingBannerText}>
                  • {p}
                </Text>
              ))}
            </View>
          </View>
        )}

        <SectionTitle>Family Members ({household.members.length})</SectionTitle>
        {household.members.map((m) => (
          <Card key={m.id} style={{ marginHorizontal: spacing.lg, marginBottom: spacing.sm }}>
            <View style={styles.memberHeader}>
              <View style={styles.memberAvatar}>
                <User size={20} color="#FFFFFF" strokeWidth={2} />
              </View>
              <View style={{ flex: 1 }}>
                <View style={styles.memberTitleRow}>
                  <Text style={styles.memberName}>{m.name}</Text>
                  {m.highRisk && <PriorityBadge priority="high" />}
                </View>
                <Text style={styles.memberMeta}>
                  {m.age}y · {m.gender} · {m.relation}
                </Text>
                {m.phone && (
                  <View style={styles.phoneRow}>
                    <Phone size={12} color={palette.primary} strokeWidth={2} />
                    <Text style={styles.phoneText}>{m.phone}</Text>
                  </View>
                )}
              </View>
            </View>

            {m.isPregnant && (
              <View style={styles.recordGroup}>
                <Text style={styles.recordGroupTitle}>MATERNAL RECORD</Text>
                <MemberRecordRow
                  label="Pregnancy"
                  value={`Week ${m.pregnancyWeek} · registered at PHC`}
                  icon={<Droplet size={16} color={palette.primary} strokeWidth={2} />}
                />
                {m.riskReason && (
                  <MemberRecordRow
                    label="Risk factors"
                    value={m.riskReason}
                    icon={<AlertCircle size={16} color="#DC2626" strokeWidth={2} />}
                  />
                )}
              </View>
            )}

            {m.childAgeMonths !== undefined && (
              <View style={styles.recordGroup}>
                <Text style={styles.recordGroupTitle}>IMMUNISATION & GROWTH</Text>
                <MemberRecordRow
                  label="Age"
                  value={`${m.childAgeMonths} months`}
                  icon={<Syringe size={16} color="#0F766E" strokeWidth={2} />}
                />
                {m.riskReason && (
                  <MemberRecordRow
                    label="Growth status"
                    value={m.riskReason}
                    icon={<AlertCircle size={16} color="#B45309" strokeWidth={2} />}
                  />
                )}
              </View>
            )}

            {(m.chronicDiseases?.length ?? 0) > 0 && (
              <View style={styles.recordGroup}>
                <Text style={styles.recordGroupTitle}>CHRONIC CONDITIONS</Text>
                <MemberRecordRow
                  label="Diagnosed"
                  value={m.chronicDiseases!.join(', ')}
                  icon={<HeartPulse size={16} color="#DC2626" strokeWidth={2} />}
                />
              </View>
            )}
          </Card>
        ))}

        <SectionTitle>Visit History</SectionTitle>
        {relatedVisits.length === 0 ? (
          <Card style={{ marginHorizontal: spacing.lg }}>
            <Text style={styles.noVisits}>No visits recorded yet for this household.</Text>
          </Card>
        ) : (
          relatedVisits.map((v) => (
            <Card key={v.id} style={{ marginHorizontal: spacing.lg, marginBottom: spacing.sm }}>
              <View style={styles.historyRow}>
                <Stethoscope size={18} color={palette.primary} strokeWidth={2} />
                <View style={{ flex: 1 }}>
                  <Text style={styles.historyTitle}>
                    {v.type} · {v.patientName}
                  </Text>
                  <Text style={styles.historyMeta}>
                    {v.completed ? 'Completed' : 'Scheduled'} · {v.time}
                  </Text>
                </View>
                <PriorityBadge priority={v.priority} />
              </View>
            </Card>
          ))
        )}

        <View style={{ height: spacing.xl }} />
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  backBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.md,
  },
  backText: { fontSize: 13, fontFamily: 'Inter-SemiBold', color: palette.primary },
  riskBanner: {
    flexDirection: 'row',
    gap: spacing.sm,
    backgroundColor: '#FEE2E2',
    marginHorizontal: spacing.lg,
    marginTop: spacing.md,
    padding: spacing.md,
    borderRadius: radius.md,
    borderLeftWidth: 4,
    borderLeftColor: '#DC2626',
  },
  riskBannerTitle: { fontSize: 14, fontFamily: 'Inter-SemiBold', color: '#991B1B' },
  riskBannerText: { fontSize: 12, fontFamily: 'Inter-Regular', color: '#B91C1C', marginTop: 2 },
  pendingBanner: {
    flexDirection: 'row',
    gap: spacing.sm,
    backgroundColor: '#FEF3C7',
    marginHorizontal: spacing.lg,
    marginTop: spacing.sm,
    padding: spacing.md,
    borderRadius: radius.md,
    borderLeftWidth: 4,
    borderLeftColor: '#B45309',
  },
  pendingBannerTitle: { fontSize: 14, fontFamily: 'Inter-SemiBold', color: '#92400E' },
  pendingBannerText: { fontSize: 12, fontFamily: 'Inter-Regular', color: '#B45309', marginTop: 2 },
  memberHeader: { flexDirection: 'row', gap: spacing.sm },
  memberAvatar: {
    width: 42,
    height: 42,
    borderRadius: 21,
    backgroundColor: palette.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  memberTitleRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.xs },
  memberName: { fontSize: 15, fontFamily: 'Inter-SemiBold', color: palette.textPrimary },
  memberMeta: { fontSize: 12, fontFamily: 'Inter-Regular', color: palette.textTertiary, marginTop: 1 },
  phoneRow: { flexDirection: 'row', alignItems: 'center', gap: 4, marginTop: 3 },
  phoneText: { fontSize: 12, fontFamily: 'Inter-Medium', color: palette.primary },
  recordGroup: {
    marginTop: spacing.md,
    backgroundColor: '#F0F7F3',
    borderRadius: radius.sm,
    padding: spacing.sm,
  },
  recordGroupTitle: {
    fontSize: 10,
    fontFamily: 'Inter-Bold',
    color: palette.primary,
    letterSpacing: 0.8,
    marginBottom: spacing.xs,
  },
  recordRow: { flexDirection: 'row', gap: spacing.xs, alignItems: 'flex-start', marginTop: 4 },
  recordIcon: { width: 24, alignItems: 'center', paddingTop: 1 },
  recordLabel: { fontSize: 11, fontFamily: 'Inter-Medium', color: palette.textTertiary },
  recordValue: { fontSize: 13, fontFamily: 'Inter-Regular', color: palette.textPrimary, lineHeight: 18 },
  noVisits: { fontSize: 13, fontFamily: 'Inter-Regular', color: palette.textTertiary },
  historyRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  historyTitle: { fontSize: 13, fontFamily: 'Inter-SemiBold', color: palette.textPrimary },
  historyMeta: { fontSize: 12, fontFamily: 'Inter-Regular', color: palette.textTertiary, marginTop: 1 },
});
