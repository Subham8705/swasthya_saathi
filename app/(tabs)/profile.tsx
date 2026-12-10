import { Card, PrimaryButton, SectionTitle, StatusPill } from '@/components/ui';
import { languageNames, type LangCode } from '@/data/i18n';
import { palette, radius, spacing } from '@/theme';
import { useAppStore } from '@/store/appStore';
import { router } from 'expo-router';
import {
  Bot,
  ChevronRight,
  Cloud,
  CloudUpload,
  Database,
  Languages,
  MapPin,
  Mic,
  RefreshCw,
  Stethoscope,
  Trash2,
  Wifi,
  WifiOff,
} from 'lucide-react-native';
import React from 'react';
import { ScrollView, StyleSheet, Switch, Text, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

export default function ProfileScreen() {
  const {
    isOnline,
    toggleOnline,
    language,
    setLanguage,
    pendingSyncCount,
    lastSyncTime,
    isSyncing,
    syncNow,
    households,
    visits,
    referrals,
  } = useAppStore();

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: palette.background }} edges={['top']}>
      <ScrollView contentContainerStyle={styles.container} showsVerticalScrollIndicator={false}>
        <View style={styles.profileHeader}>
          <View style={styles.avatar}>
            <Text style={styles.avatarText}>SK</Text>
          </View>
          <Text style={styles.name}>Sunitha K</Text>
          <Text style={styles.role}>ASHA Worker · ID ASH-TS-4471</Text>
          <View style={styles.locationRow}>
            <MapPin size={13} color="rgba(255,255,255,0.85)" strokeWidth={2} />
            <Text style={styles.location}>Gajwel Block, Yadadri District, Telangana</Text>
          </View>
          <View style={styles.statsRow}>
            <View style={styles.stat}>
              <Text style={styles.statNum}>{households.length}</Text>
              <Text style={styles.statLabel}>Households</Text>
            </View>
            <View style={[styles.stat, styles.statDivider]}>
              <Text style={styles.statNum}>{visits.length}</Text>
              <Text style={styles.statLabel}>Visits today</Text>
            </View>
            <View style={styles.stat}>
              <Text style={styles.statNum}>{referrals.length}</Text>
              <Text style={styles.statLabel}>Referrals</Text>
            </View>
          </View>
        </View>

        <SectionTitle>Connectivity</SectionTitle>
        <Card>
          <View style={styles.rowBetween}>
            <View style={styles.rowStart}>
              <View style={[styles.rowIcon, { backgroundColor: isOnline ? '#E7F3EC' : '#FEF3C7' }]}>
                {isOnline ? (
                  <Wifi size={18} color={palette.primary} strokeWidth={2} />
                ) : (
                  <WifiOff size={18} color="#B45309" strokeWidth={2} />
                )}
              </View>
              <View>
                <Text style={styles.rowTitle}>{isOnline ? 'Online (demo)' : 'Offline mode (demo)'}</Text>
                <Text style={styles.rowHint}>Simulates network availability</Text>
              </View>
            </View>
            <Switch
              value={isOnline}
              onValueChange={toggleOnline}
              trackColor={{ false: palette.border, true: palette.primary }}
              thumbColor="#FFFFFF"
            />
          </View>
          <View style={[styles.rowBetween, { marginTop: spacing.md }]}>
            <View style={styles.rowStart}>
              <View style={[styles.rowIcon, { backgroundColor: '#E7F3EC' }]}>
                <CloudUpload size={18} color={palette.primary} strokeWidth={2} />
              </View>
              <View>
                <Text style={styles.rowTitle}>
                  {pendingSyncCount > 0 ? `${pendingSyncCount} records waiting` : 'All data synced'}
                </Text>
                <Text style={styles.rowHint}>
                  {lastSyncTime ? `Last sync ${lastSyncTime.toLocaleTimeString()}` : 'No sync yet this session'}
                </Text>
              </View>
            </View>
          </View>
          <PrimaryButton
            label={isSyncing ? 'Syncing…' : 'Sync Now'}
            icon={<RefreshCw size={16} color="#FFFFFF" strokeWidth={2} />}
            small
            onPress={syncNow}
            style={{ marginTop: spacing.md }}
          />
          {!isOnline && (
            <Text style={styles.syncWarning}>Go online (toggle above) to run the sync.</Text>
          )}
        </Card>

        <SectionTitle>Language</SectionTitle>
        <Card>
          <View style={styles.languageRow}>
            <Languages size={18} color={palette.primary} strokeWidth={2} />
            <Text style={styles.rowTitle}>App language</Text>
          </View>
          <View style={styles.languageOptions}>
            {(Object.keys(languageNames) as LangCode[]).map((code) => (
              <TouchableOpacity
                key={code}
                style={[styles.languageBtn, language === code && styles.languageBtnActive]}
                onPress={() => setLanguage(code)}
                activeOpacity={0.8}
              >
                <Text
                  style={[styles.languageText, language === code && styles.languageTextActive]}
                >
                  {languageNames[code]}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
          <Text style={styles.rowHint}>
            Full translation arrives with the regional language pack; core labels update now.
          </Text>
        </Card>

        <SectionTitle>Voice Assistant</SectionTitle>
        <Card>
          <View style={styles.rowBetween}>
            <View style={styles.rowStart}>
              <View style={[styles.rowIcon, { backgroundColor: '#E7F3EC' }]}>
                <Mic size={18} color={palette.primary} strokeWidth={2} />
              </View>
              <View>
                <Text style={styles.rowTitle}>Voice input for assistant</Text>
                <Text style={styles.rowHint}>Mock — mic button plays a sample question</Text>
              </View>
            </View>
            <Switch value={true} trackColor={{ true: palette.primary }} thumbColor="#FFFFFF" />
          </View>
          <View style={[styles.rowBetween, { marginTop: spacing.md }]}>
            <View style={styles.rowStart}>
              <View style={[styles.rowIcon, { backgroundColor: '#E7F3EC' }]}>
                <Bot size={18} color={palette.primary} strokeWidth={2} />
              </View>
              <View>
                <Text style={styles.rowTitle}>Read answers aloud</Text>
                <Text style={styles.rowHint}>Coming with real protocol RAG</Text>
              </View>
            </View>
            <Switch value={false} trackColor={{ false: palette.border }} thumbColor="#FFFFFF" />
          </View>
        </Card>

        <SectionTitle>Storage & Data</SectionTitle>
        <Card>
          <View style={styles.rowStart}>
            <View style={[styles.rowIcon, { backgroundColor: '#E7F3EC' }]}>
              <Database size={18} color={palette.primary} strokeWidth={2} />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={styles.rowTitle}>On-device storage (SQLite-ready)</Text>
              <Text style={styles.rowHint}>
                {households.length} households · {visits.length} visits · {referrals.length}{' '}
                referrals stored locally. Architecture is prepared for Expo SQLite; this prototype
                keeps records in app state.
              </Text>
            </View>
          </View>
          <View style={[styles.rowStart, { marginTop: spacing.md }]}>
            <View style={[styles.rowIcon, { backgroundColor: '#F0F7F3' }]}>
              <Cloud size={18} color="#0F766E" strokeWidth={2} />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={styles.rowTitle}>District server</Text>
              <Text style={styles.rowHint}>
                Encrypted upload when online. No patient data leaves the device in this demo.
              </Text>
            </View>
          </View>
        </Card>

        <TouchableOpacity
          style={styles.linkRow}
          onPress={() => router.push('/(tabs)/referrals')}
          activeOpacity={0.8}
        >
          <Text style={styles.linkText}>Open Referral Management</Text>
          <ChevronRight size={18} color={palette.textTertiary} strokeWidth={2} />
        </TouchableOpacity>

        <Text style={styles.version}>Swasthya Saathi v0.1.0 · Hackathon prototype · All data is synthetic</Text>
        <View style={{ height: spacing.xl }} />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { paddingBottom: spacing.xl },
  profileHeader: {
    backgroundColor: palette.primary,
    alignItems: 'center',
    paddingTop: spacing.xl,
    paddingBottom: spacing.lg,
    paddingHorizontal: spacing.lg,
    borderBottomLeftRadius: 28,
    borderBottomRightRadius: 28,
  },
  avatar: {
    width: 76,
    height: 76,
    borderRadius: 38,
    backgroundColor: 'rgba(255,255,255,0.2)',
    borderWidth: 2,
    borderColor: 'rgba(255,255,255,0.6)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarText: { fontSize: 26, fontFamily: 'Inter-Bold', color: '#FFFFFF' },
  name: { fontSize: 20, fontFamily: 'Inter-Bold', color: '#FFFFFF', marginTop: spacing.sm },
  role: { fontSize: 13, fontFamily: 'Inter-Medium', color: 'rgba(255,255,255,0.85)', marginTop: 2 },
  locationRow: { flexDirection: 'row', alignItems: 'center', gap: 4, marginTop: 4 },
  location: { fontSize: 12, fontFamily: 'Inter-Regular', color: 'rgba(255,255,255,0.85)' },
  statsRow: {
    flexDirection: 'row',
    backgroundColor: 'rgba(255,255,255,0.14)',
    borderRadius: radius.md,
    marginTop: spacing.md,
    paddingVertical: spacing.sm,
    alignSelf: 'stretch',
  },
  stat: { flex: 1, alignItems: 'center' },
  statDivider: { borderLeftWidth: 1, borderRightWidth: 1, borderColor: 'rgba(255,255,255,0.25)' },
  statNum: { fontSize: 18, fontFamily: 'Inter-Bold', color: '#FFFFFF' },
  statLabel: { fontSize: 11, fontFamily: 'Inter-Medium', color: 'rgba(255,255,255,0.8)', marginTop: 1 },
  rowBetween: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  rowStart: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm, flex: 1 },
  rowIcon: {
    width: 38,
    height: 38,
    borderRadius: 11,
    alignItems: 'center',
    justifyContent: 'center',
  },
  rowTitle: { fontSize: 14, fontFamily: 'Inter-SemiBold', color: palette.textPrimary },
  rowHint: {
    fontSize: 12,
    fontFamily: 'Inter-Regular',
    color: palette.textTertiary,
    lineHeight: 17,
    marginTop: 1,
  },
  syncWarning: {
    fontSize: 12,
    fontFamily: 'Inter-Medium',
    color: '#B45309',
    marginTop: spacing.sm,
    textAlign: 'center',
  },
  languageRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.xs, marginBottom: spacing.sm },
  languageOptions: { flexDirection: 'row', gap: spacing.sm, marginBottom: spacing.sm },
  languageBtn: {
    flex: 1,
    paddingVertical: 11,
    borderRadius: 12,
    borderWidth: 1.5,
    borderColor: palette.border,
    alignItems: 'center',
    backgroundColor: palette.background,
  },
  languageBtnActive: { borderColor: palette.primary, backgroundColor: '#E7F3EC' },
  languageText: { fontSize: 13, fontFamily: 'Inter-SemiBold', color: palette.textSecondary },
  languageTextActive: { color: palette.primary },
  linkRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: palette.surface,
    marginTop: spacing.md,
    marginHorizontal: spacing.lg,
    paddingHorizontal: spacing.md,
    paddingVertical: 14,
    borderRadius: radius.md,
  },
  linkText: { fontSize: 14, fontFamily: 'Inter-SemiBold', color: palette.primary },
  version: {
    fontSize: 11,
    fontFamily: 'Inter-Regular',
    color: palette.textTertiary,
    textAlign: 'center',
    marginTop: spacing.lg,
    paddingHorizontal: spacing.lg,
    lineHeight: 16,
  },
});
