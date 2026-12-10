import { Card, Chip, EmptyState, HouseholdCard, ScreenHeader, SectionTitle } from '@/components/ui';
import { palette, spacing } from '@/theme';
import { useAppStore } from '@/store/appStore';
import { Link, router } from 'expo-router';
import { ClipboardList, Home, Search } from 'lucide-react-native';
import React, { useMemo, useState } from 'react';
import { FlatList, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

const FILTERS = ['All', 'Pregnant Women', 'Children', 'Chronic Diseases', 'High Risk'] as const;

export default function HouseholdsScreen() {
  const { households } = useAppStore();
  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState<(typeof FILTERS)[number]>('All');

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return households.filter((h) => {
      const matchesQuery =
        !q ||
        h.familyName.toLowerCase().includes(q) ||
        h.village.toLowerCase().includes(q) ||
        h.id.toLowerCase().includes(q) ||
        h.members.some((m) => m.name.toLowerCase().includes(q));
      if (!matchesQuery) return false;
      switch (filter) {
        case 'Pregnant Women':
          return h.members.some((m) => m.isPregnant);
        case 'Children':
          return h.members.some((m) => m.childAgeMonths !== undefined);
        case 'Chronic Diseases':
          return h.members.some((m) => (m.chronicDiseases?.length ?? 0) > 0);
        case 'High Risk':
          return h.highRisk;
        default:
          return true;
      }
    });
  }, [households, query, filter]);

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: palette.background }} edges={['top']}>
      <ScreenHeader
        title="Households"
        subtitle={`${households.length} mapped families in your area`}
        icon={<Home size={22} color="#FFFFFF" strokeWidth={2} />}
      />

      <View style={styles.searchWrap}>
        <View style={styles.searchBar}>
          <Search size={18} color={palette.textTertiary} strokeWidth={2} />
          <TextInput
            style={styles.searchInput}
            placeholder="Search family, village, ID…"
            placeholderTextColor={palette.textTertiary}
            value={query}
            onChangeText={setQuery}
          />
        </View>
      </View>

      <View style={styles.chipsRow}>
        {FILTERS.map((f) => (
          <Chip key={f} label={f} active={filter === f} onPress={() => setFilter(f)} />
        ))}
      </View>

      <FlatList
        data={filtered}
        keyExtractor={(h) => h.id}
        contentContainerStyle={{ padding: spacing.lg, paddingTop: spacing.xs }}
        ListHeaderComponent={
          <Text style={styles.resultCount}>
            {filtered.length} household{filtered.length === 1 ? '' : 's'} found
          </Text>
        }
        renderItem={({ item }) => (
          <HouseholdCard
            h={item}
            onPress={() =>
              router.push({
                pathname: '/(tabs)/household-detail',
                params: { id: item.id },
              })
            }
          />
        )}
        ListEmptyComponent={
          <EmptyState
            title="No households found"
            message="Try a different name, village or filter."
          />
        }
        ListFooterComponent={
          <Link href="/(tabs)/add-household" asChild>
            <TouchableOpacity activeOpacity={0.85}>
              <Card style={styles.addCard}>
                <ClipboardList size={20} color={palette.primary} strokeWidth={2} />
                <Text style={styles.addText}>Add a new household or patient</Text>
              </Card>
            </TouchableOpacity>
          </Link>
        }
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  searchWrap: { paddingHorizontal: spacing.lg, paddingTop: spacing.md },
  searchBar: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    backgroundColor: palette.surface,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: palette.border,
    paddingHorizontal: spacing.md,
  },
  searchInput: {
    flex: 1,
    paddingVertical: 12,
    fontSize: 14,
    fontFamily: 'Inter-Regular',
    color: palette.textPrimary,
  },
  chipsRow: {
    flexDirection: 'row',
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.sm,
    paddingBottom: spacing.xs,
  },
  resultCount: {
    fontSize: 12,
    fontFamily: 'Inter-SemiBold',
    color: palette.textTertiary,
    marginBottom: spacing.sm,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  addCard: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.xs,
    borderWidth: 1.5,
    borderColor: palette.primary,
    borderStyle: 'dashed',
  },
  addText: { fontSize: 14, fontFamily: 'Inter-SemiBold', color: palette.primary },
});
