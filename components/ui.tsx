import { palette, radius, shadow, spacing } from '@/theme';
import type { Household } from '@/types';
import { LinearGradient } from 'expo-linear-gradient';
import {
  AlertCircle,
  ChevronRight,
  ClipboardList,
  Droplet,
  HeartPulse,
  House,
  MapPin,
  Phone,
  Siren,
  Stethoscope,
  Timer,
  Wind,
  Zap,
} from 'lucide-react-native';
import React from 'react';
import { Platform, StyleSheet, Text, TouchableOpacity, View } from 'react-native';

const priorityColors: Record<string, string> = {
  high: '#DC2626',
  medium: '#B45309',
  low: '#0F766E',
};

const priorityBg: Record<string, string> = {
  high: '#FEE2E2',
  medium: '#FEF3C7',
  low: '#CCFBF1',
};

export function PriorityBadge({ priority }: { priority: string }) {
  return (
    <View style={[styles.badge, { backgroundColor: priorityBg[priority] ?? priorityBg.low }]}>
      <Text style={[styles.badgeText, { color: priorityColors[priority] ?? priorityColors.low }]}>
        {priority.toUpperCase()}
      </Text>
    </View>
  );
}

export function Card({ children, style }: { children: React.ReactNode; style?: object }) {
  return <View style={[styles.card, style]}>{children}</View>;
}

export function SectionTitle({ children }: { children: React.ReactNode }) {
  return <Text style={styles.sectionTitle}>{children}</Text>;
}

export function Chip({
  label,
  active,
  onPress,
  tone = 'green',
}: {
  label: string;
  active?: boolean;
  onPress?: () => void;
  tone?: 'green' | 'red';
}) {
  return (
    <TouchableOpacity
      onPress={onPress}
      style={[
        styles.chip,
        active
          ? { backgroundColor: tone === 'red' ? palette.error : palette.primary }
          : { backgroundColor: palette.surface },
      ]}
      activeOpacity={0.8}
    >
      <Text style={[styles.chipText, active && { color: '#FFFFFF' }]}>{label}</Text>
    </TouchableOpacity>
  );
}

export function PrimaryButton({
  label,
  icon,
  onPress,
  danger,
  small,
  style,
}: {
  label: string;
  icon?: React.ReactNode;
  onPress?: () => void;
  danger?: boolean;
  small?: boolean;
  style?: object;
}) {
  return (
    <TouchableOpacity onPress={onPress} activeOpacity={0.85} style={[style]} disabled={!onPress}>
      <LinearGradient
        colors={danger ? ['#DC2626', '#B91C1C'] : ['#1E7F66', '#14523F']}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={small ? styles.btnSmall : styles.btn}
      >
        {icon}
        <Text style={small ? styles.btnSmallText : styles.btnText}>{label}</Text>
      </LinearGradient>
    </TouchableOpacity>
  );
}

export function EmptyState({ title, message }: { title: string; message: string }) {
  return (
    <View style={styles.empty}>
      <ClipboardList size={34} color={palette.textTertiary} />
      <Text style={styles.emptyTitle}>{title}</Text>
      <Text style={styles.emptyText}>{message}</Text>
    </View>
  );
}

export function StatCard({
  value,
  label,
  icon,
  tone,
}: {
  value: string | number;
  label: string;
  icon: React.ReactNode;
  tone: 'green' | 'red' | 'amber' | 'teal';
}) {
  const bg = {
    green: '#E7F3EC',
    red: '#FEE2E2',
    amber: '#FEF3C7',
    teal: '#CCFBF1',
  }[tone];
  const fg = {
    green: palette.primary,
    red: '#DC2626',
    amber: '#B45309',
    teal: '#0F766E',
  }[tone];
  return (
    <View style={[styles.statCard, { backgroundColor: bg }]}>
      <View style={styles.statIcon}>{icon}</View>
      <Text style={[styles.statValue, { color: fg }]}>{value}</Text>
      <Text style={styles.statLabel}>{label}</Text>
    </View>
  );
}

export function HouseholdCard({ h, onPress }: { h: Household; onPress: () => void }) {
  return (
    <TouchableOpacity onPress={onPress} activeOpacity={0.85}>
      <Card style={styles.householdCard}>
        <View style={styles.householdRow}>
          <View style={styles.householdIcon}>
            <House size={20} color={palette.primary} />
          </View>
          <View style={{ flex: 1 }}>
            <View style={styles.householdTitleRow}>
              <Text style={styles.householdName}>
                {h.familyName} Family · {h.houseNumber}
              </Text>
              {h.highRisk && (
                <View style={styles.riskBadge}>
                  <AlertCircle size={11} color={palette.error} />
                  <Text style={styles.riskBadgeText}>HIGH RISK</Text>
                </View>
              )}
            </View>
            <View style={styles.householdMetaRow}>
              <MapPin size={13} color={palette.textTertiary} />
              <Text style={styles.householdMeta}>
                {h.village}, {h.block} · {h.id}
              </Text>
            </View>
            <View style={styles.householdMetaRow}>
              <HeartPulse size={13} color={palette.textTertiary} />
              <Text style={styles.householdMeta}>{h.members.length} members</Text>
            </View>
            {h.pendingActivities.length > 0 && (
              <View style={styles.pendingRow}>
                <Timer size={13} color="#B45309" />
                <Text style={styles.pendingText}>{h.pendingActivities[0]}</Text>
              </View>
            )}
          </View>
          <ChevronRight size={18} color={palette.textTertiary} />
        </View>
      </Card>
    </TouchableOpacity>
  );
}

export function VisitRow({
  icon,
  title,
  subtitle,
  right,
  priority,
  style,
  onPress,
}: {
  icon: React.ReactNode;
  title: string;
  subtitle: string;
  right?: React.ReactNode;
  priority?: string;
  style?: object;
  onPress?: () => void;
}) {
  return (
    <TouchableOpacity onPress={onPress} activeOpacity={onPress ? 0.85 : 1}>
      <View style={[styles.visitRow, style]}>
        <View style={styles.visitIcon}>{icon}</View>
        <View style={{ flex: 1 }}>
          <View style={styles.visitTitleRow}>
            <Text style={styles.visitTitle} numberOfLines={1}>
              {title}
            </Text>
            {priority && <PriorityBadge priority={priority} />}
          </View>
          <Text style={styles.visitSubtitle} numberOfLines={2}>
            {subtitle}
          </Text>
        </View>
        {right}
      </View>
    </TouchableOpacity>
  );
}

export function ScreenHeader({
  title,
  subtitle,
  icon,
  danger,
}: {
  title: string;
  subtitle?: string;
  icon?: React.ReactNode;
  danger?: boolean;
}) {
  return (
    <LinearGradient
      colors={danger ? ['#DC2626', '#991B1B'] : ['#1E7F66', '#14523F']}
      start={{ x: 0, y: 0 }}
      end={{ x: 1, y: 1 }}
      style={styles.header}
    >
      <View style={styles.headerRow}>
        <View style={styles.headerIcon}>{icon}</View>
        <View style={{ flex: 1 }}>
          <Text style={styles.headerTitle}>{title}</Text>
          {subtitle ? <Text style={styles.headerSubtitle}>{subtitle}</Text> : null}
        </View>
      </View>
    </LinearGradient>
  );
}

export function MockBanner({ label = 'MOCK DATA' }: { label?: string }) {
  return (
    <View style={styles.mockBanner}>
      <Text style={styles.mockBannerText}>{label}</Text>
    </View>
  );
}

export function StatusPill({ online, label }: { online: boolean; label: string }) {
  return (
    <View style={[styles.pill, { backgroundColor: online ? '#E7F3EC' : '#FEF3C7' }]}>
      <View style={[styles.dot, { backgroundColor: online ? palette.primary : '#B45309' }]} />
      <Text style={[styles.pillText, { color: online ? palette.primary : '#B45309' }]}>{label}</Text>
    </View>
  );
}

export function EmergencyIcon({ name, color, size }: { name: string; color: string; size: number }) {
  switch (name) {
    case 'droplet':
      return <Droplet size={size} color={color} strokeWidth={2} />;
    case 'zap':
      return <Zap size={size} color={color} strokeWidth={2} />;
    case 'wind':
      return <Wind size={size} color={color} strokeWidth={2} />;
    default:
      return <Siren size={size} color={color} strokeWidth={2} />;
  }
}

export { Phone };

const styles = StyleSheet.create({
  card: {
    backgroundColor: palette.surface,
    borderRadius: radius.md,
    padding: spacing.md,
    ...shadow.card,
  },
  sectionTitle: {
    fontSize: 16,
    fontFamily: 'Inter-SemiBold',
    color: palette.textPrimary,
    marginTop: spacing.lg,
    marginBottom: spacing.sm,
  },
  badge: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 999,
  },
  badgeText: { fontSize: 10, fontFamily: 'Inter-Bold', letterSpacing: 0.5 },
  chip: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: palette.border,
    marginRight: spacing.sm,
  },
  chipText: { fontSize: 13, fontFamily: 'Inter-Medium', color: palette.textSecondary },
  btn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.xs,
    paddingVertical: 16,
    borderRadius: radius.md,
  },
  btnSmall: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingVertical: 10,
    paddingHorizontal: 14,
    borderRadius: radius.sm,
  },
  btnText: { color: '#FFFFFF', fontSize: 15, fontFamily: 'Inter-SemiBold' },
  btnSmallText: { color: '#FFFFFF', fontSize: 13, fontFamily: 'Inter-SemiBold' },
  empty: { alignItems: 'center', padding: spacing.xl, gap: spacing.xs },
  emptyTitle: { fontSize: 15, fontFamily: 'Inter-SemiBold', color: palette.textSecondary },
  emptyText: {
    fontSize: 13,
    fontFamily: 'Inter-Regular',
    color: palette.textTertiary,
    textAlign: 'center',
    lineHeight: 20,
  },
  statCard: { flex: 1, borderRadius: radius.md, padding: spacing.md, gap: 2 },
  statIcon: { marginBottom: 4 },
  statValue: { fontSize: 22, fontFamily: 'Inter-Bold' },
  statLabel: {
    fontSize: 11,
    fontFamily: 'Inter-Medium',
    color: palette.textSecondary,
    lineHeight: 15,
  },
  householdCard: { marginBottom: spacing.sm },
  householdRow: { flexDirection: 'row', alignItems: 'flex-start', gap: spacing.sm },
  householdIcon: {
    width: 40,
    height: 40,
    borderRadius: 12,
    backgroundColor: '#E7F3EC',
    alignItems: 'center',
    justifyContent: 'center',
  },
  householdTitleRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.xs },
  householdName: { fontSize: 15, fontFamily: 'Inter-SemiBold', color: palette.textPrimary, flex: 1 },
  riskBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
    backgroundColor: '#FEE2E2',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 6,
  },
  riskBadgeText: { fontSize: 9, fontFamily: 'Inter-Bold', color: palette.error },
  householdMetaRow: { flexDirection: 'row', alignItems: 'center', gap: 5, marginTop: 3 },
  householdMeta: { fontSize: 12, fontFamily: 'Inter-Regular', color: palette.textTertiary },
  pendingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    marginTop: 6,
    backgroundColor: '#FEF3C7',
    alignSelf: 'flex-start',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
  },
  pendingText: { fontSize: 11, fontFamily: 'Inter-Medium', color: '#B45309' },
  visitRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    backgroundColor: palette.surface,
    borderRadius: radius.md,
    padding: spacing.md,
    marginBottom: spacing.sm,
    ...shadow.card,
  },
  visitIcon: {
    width: 40,
    height: 40,
    borderRadius: 12,
    backgroundColor: '#E7F3EC',
    alignItems: 'center',
    justifyContent: 'center',
  },
  visitTitleRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.xs, marginBottom: 2 },
  visitTitle: { fontSize: 14, fontFamily: 'Inter-SemiBold', color: palette.textPrimary, flex: 1 },
  visitSubtitle: { fontSize: 12, fontFamily: 'Inter-Regular', color: palette.textTertiary },
  header: {
    padding: spacing.lg,
    paddingTop: Platform.OS === 'android' ? spacing.lg : spacing.xl,
    borderBottomLeftRadius: 24,
    borderBottomRightRadius: 24,
  },
  headerRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  headerIcon: {
    width: 44,
    height: 44,
    borderRadius: 14,
    backgroundColor: 'rgba(255,255,255,0.18)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerTitle: { fontSize: 20, fontFamily: 'Inter-Bold', color: '#FFFFFF' },
  headerSubtitle: {
    fontSize: 13,
    fontFamily: 'Inter-Regular',
    color: 'rgba(255,255,255,0.85)',
    marginTop: 2,
  },
  mockBanner: {
    backgroundColor: '#FEF3C7',
    borderLeftWidth: 3,
    borderLeftColor: '#B45309',
    paddingVertical: 6,
    paddingHorizontal: spacing.md,
  },
  mockBannerText: { fontSize: 11, fontFamily: 'Inter-SemiBold', color: '#B45309' },
  pill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 999,
  },
  dot: { width: 7, height: 7, borderRadius: 4 },
  pillText: { fontSize: 12, fontFamily: 'Inter-SemiBold' },
});
