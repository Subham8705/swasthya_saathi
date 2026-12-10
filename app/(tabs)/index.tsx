import { Card, PriorityBadge, ScreenHeader, SectionTitle, StatCard, StatusPill, VisitRow } from '@/components/ui';
import { priorityCases } from '@/data/protocols';
import { t } from '@/data/i18n';
import { palette, spacing } from '@/theme';
import { useAppStore } from '@/store/appStore';
import { Link, router } from 'expo-router';
import {
  Baby,
  Bot,
  Calendar,
  ChevronRight,
  ClipboardList,
  CloudUpload,
  Droplet,
  HeartPulse,
  Home,
  MapPin,
  Phone,
  RefreshCw,
  Siren,
  Stethoscope,
  Users,
} from 'lucide-react-native';
import React from 'react';
import { ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';

export default function HomeScreen() {
  const { isOnline, visits, households, referrals, pendingSyncCount, lastSyncTime, language } =
    useAppStore();

  const todayVisits = visits.filter((v) => !v.completed).length;
  const completedToday = visits.filter((v) => v.completed).length;
  const pendingReferrals = referrals.filter((r) => r.status === 'pending').length;
  const totalHouseholds = 500;
  const highRisk = households.filter((h) => h.highRisk).length;

  const quickActions = [
    {
      label: 'AI Assistant',
      icon: <Bot size={22} color="#FFFFFF" strokeWidth={2} />,
      bg: '#14523F',
      href: '/(tabs)/assistant' as const,
    },
    {
      label: 'Add Household',
      icon: <Home size={22} color="#FFFFFF" strokeWidth={2} />,
      bg: '#0F766E',
      href: '/(tabs)/add-household' as const,
    },
    {
      label: 'Emergency',
      icon: <Siren size={22} color="#FFFFFF" strokeWidth={2} />,
      bg: '#DC2626',
      href: '/(tabs)/emergency' as const,
    },
    {
      label: "Today's Visits",
      icon: <ClipboardList size={22} color="#FFFFFF" strokeWidth={2} />,
      bg: '#B45309',
      href: '/(tabs)/visits' as const,
    },
  ];

  const upcoming = [
    {
      id: 'AP-1',
      patientName: 'Lakshmi Reddy',
      type: 'ANC 3rd checkup',
      village: 'Kondapur',
      time: 'Tomorrow 09:00',
      priority: 'high' as const,
    },
    {
      id: 'AP-2',
      patientName: 'Bhoomi Devi',
      type: 'Measles dose 2',
      village: 'Rampur',
      time: 'Tomorrow 11:30',
      priority: 'medium' as const,
    },
    {
      id: 'AP-3',
      patientName: 'Venkata Naidu',
      type: 'BP review at PHC',
      village: 'Bhurban',
      time: 'Fri 10:00',
      priority: 'low' as const,
    },
  ];

  return (
    <ScrollView style={{ flex: 1, backgroundColor: palette.background }} showsVerticalScrollIndicator={false}>
      <ScreenHeader
        title={`${t('greeting', language)}, Sunitha`}
        subtitle="ASHA Worker · Gajwel Block, Telangana"
        icon={<Stethoscope size={22} color="#FFFFFF" strokeWidth={2} />}
      />

      <View style={styles.connectivityRow}>
        <StatusPill online={isOnline} label={isOnline ? t('online', language) : t('offline', language)} />
        <View style={{ flex: 1 }} />
        <TouchableOpacity
          onPress={() => router.push('/(tabs)/profile')}
          style={styles.syncChip}
          activeOpacity={0.8}
        >
          <CloudUpload size={13} color={pendingSyncCount > 0 && !isOnline ? '#B45309' : palette.primary} />
          <Text
            style={[
              styles.syncChipText,
              { color: pendingSyncCount > 0 && !isOnline ? '#B45309' : palette.primary },
            ]}
          >
            {pendingSyncCount > 0 ? `${pendingSyncCount} records to sync` : 'All synced'}
          </Text>
        </TouchableOpacity>
      </View>

      <View style={styles.statsGrid}>
        <StatCard
          value={totalHouseholds}
          label="Households mapped"
          tone="green"
          icon={<Home size={18} color={palette.primary} strokeWidth={2} />}
        />
        <StatCard
          value={`${completedToday}/${visits.length}`}
          label="Visits done today"
          tone="teal"
          icon={<ClipboardList size={18} color="#0F766E" strokeWidth={2} />}
        />
        <StatCard
          value={pendingReferrals}
          label="Pending follow-ups"
          tone="amber"
          icon={<RefreshCw size={18} color="#B45309" strokeWidth={2} />}
        />
        <StatCard
          value={highRisk}
          label="High-risk cases"
          tone="red"
          icon={<HeartPulse size={18} color="#DC2626" strokeWidth={2} />}
        />
      </View>

      <SectionTitle>Quick Actions</SectionTitle>
      <View style={styles.actionsGrid}>
        {quickActions.map((a) => (
          <Link key={a.label} href={a.href} asChild>
            <TouchableOpacity activeOpacity={0.85}>
              <Card style={styles.actionCard}>
                <View style={[styles.actionIcon, { backgroundColor: a.bg }]}>{a.icon}</View>
                <Text style={styles.actionLabel}>{a.label}</Text>
              </Card>
            </TouchableOpacity>
          </Link>
        ))}
      </View>

      <SectionTitle>Priority Cases</SectionTitle>
      {priorityCases.map((c) => (
        <Card key={c.id} style={{ marginBottom: spacing.sm }}>
          <View style={styles.caseRow}>
            <View style={[styles.caseIcon, { backgroundColor: c.priority === 'high' ? '#FEE2E2' : '#FEF3C7' }]}>
              <Baby size={20} color={c.priority === 'high' ? '#DC2626' : '#B45309'} strokeWidth={2} />
            </View>
            <View style={{ flex: 1 }}>
              <View style={styles.caseTitleRow}>
                <Text style={styles.caseName}>
                  {c.patientName} · {c.age}y
                </Text>
                <PriorityBadge priority={c.priority} />
              </View>
              <Text style={styles.caseReason}>{c.reason}</Text>
              <View style={styles.caseVillageRow}>
                <MapPin size={12} color={palette.textTertiary} />
                <Text style={styles.caseVillage}>{c.village}</Text>
              </View>
            </View>
          </View>
        </Card>
      ))}

      <SectionTitle>Upcoming Appointments</SectionTitle>
      {upcoming.map((a) => (
        <VisitRow
          key={a.id}
          icon={<Calendar size={20} color={palette.primary} strokeWidth={2} />}
          title={a.type}
          subtitle={`${a.patientName} · ${a.village} · ${a.time}`}
          priority={a.priority}
        />
      ))}

      <SectionTitle>Offline Sync Status</SectionTitle>
      <Card>
        <View style={styles.syncRow}>
          <View style={styles.syncIconWrap}>
            <CloudUpload size={20} color={isOnline ? palette.primary : '#B45309'} strokeWidth={2} />
          </View>
          <View style={{ flex: 1 }}>
            <Text style={styles.syncTitle}>
              {isOnline ? 'Connected — syncing automatically' : 'Offline — data saved on device'}
            </Text>
            <Text style={styles.syncSubtitle}>
              {pendingSyncCount > 0
                ? `${pendingSyncCount} records waiting to upload`
                : 'All records uploaded to district server'}
            </Text>
            <Text style={styles.syncMeta}>
              {lastSyncTime
                ? `Last sync: ${lastSyncTime.toLocaleTimeString()}`
                : 'Last sync: today 06:00 AM (demo)'}
            </Text>
          </View>
        </View>
        <TouchableOpacity style={styles.emergencyBtn} activeOpacity={0.85} onPress={() => router.push('/(tabs)/emergency')}>
          <Siren size={18} color="#FFFFFF" strokeWidth={2} />
          <Text style={styles.emergencyBtnText}>Emergency Referral</Text>
        </TouchableOpacity>
        <Text style={styles.demoNote}>
          Prototype demo — statistics show sample data for 10 of 500 mapped households.
        </Text>
      </Card>

      <View style={{ height: spacing.xl }} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  connectivityRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: spacing.lg,
    marginTop: -18,
    marginBottom: spacing.md,
    gap: spacing.xs,
  },
  syncChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: palette.surface,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: palette.border,
  },
  syncChipText: { fontSize: 11, fontFamily: 'Inter-SemiBold' },
  statsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
    paddingHorizontal: spacing.lg,
  },
  actionsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
    paddingHorizontal: spacing.lg,
  },
  actionCard: {
    width: 160,
    alignItems: 'center',
    gap: spacing.xs,
    paddingVertical: spacing.md,
  },
  actionIcon: { width: 46, height: 46, borderRadius: 14, alignItems: 'center', justifyContent: 'center' },
  actionLabel: { fontSize: 13, fontFamily: 'Inter-SemiBold', color: palette.textPrimary },
  caseRow: { flexDirection: 'row', gap: spacing.sm },
  caseIcon: { width: 40, height: 40, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
  caseTitleRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.xs },
  caseName: { fontSize: 14, fontFamily: 'Inter-SemiBold', color: palette.textPrimary, flex: 1 },
  caseReason: {
    fontSize: 12,
    fontFamily: 'Inter-Regular',
    color: palette.textSecondary,
    lineHeight: 18,
    marginTop: 2,
  },
  caseVillageRow: { flexDirection: 'row', alignItems: 'center', gap: 4, marginTop: 4 },
  caseVillage: { fontSize: 11, fontFamily: 'Inter-Medium', color: palette.textTertiary },
  syncRow: { flexDirection: 'row', gap: spacing.sm },
  syncIconWrap: {
    width: 40,
    height: 40,
    borderRadius: 12,
    backgroundColor: '#E7F3EC',
    alignItems: 'center',
    justifyContent: 'center',
  },
  syncTitle: { fontSize: 14, fontFamily: 'Inter-SemiBold', color: palette.textPrimary },
  syncSubtitle: { fontSize: 12, fontFamily: 'Inter-Regular', color: palette.textSecondary, marginTop: 2 },
  syncMeta: { fontSize: 11, fontFamily: 'Inter-Medium', color: palette.textTertiary, marginTop: 2 },
  emergencyBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.xs,
    backgroundColor: '#DC2626',
    borderRadius: 12,
    paddingVertical: 13,
    marginTop: spacing.md,
  },
  emergencyBtnText: { color: '#FFFFFF', fontSize: 14, fontFamily: 'Inter-SemiBold' },
  demoNote: {
    fontSize: 11,
    fontFamily: 'Inter-Regular',
    color: palette.textTertiary,
    marginTop: spacing.md,
    lineHeight: 17,
  },
});
