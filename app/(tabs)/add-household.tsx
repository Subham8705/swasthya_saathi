import { PrimaryButton, ScreenHeader, SectionTitle } from '@/components/ui';
import { palette, radius, spacing } from '@/theme';
import { useAppStore } from '@/store/appStore';
import { router } from 'expo-router';
import { Check, ChevronLeft, UserPlus, Users } from 'lucide-react-native';
import React, { useState } from 'react';
import { ScrollView, StyleSheet, Switch, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

function Field({
  label,
  value,
  onChange,
  placeholder,
  keyboardType,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  placeholder: string;
  keyboardType?: 'default' | 'numeric' | 'phone-pad';
}) {
  return (
    <View style={styles.field}>
      <Text style={styles.fieldLabel}>{label}</Text>
      <TextInput
        style={styles.input}
        value={value}
        onChangeText={onChange}
        placeholder={placeholder}
        placeholderTextColor={palette.textTertiary}
        keyboardType={keyboardType}
      />
    </View>
  );
}

export default function AddHouseholdScreen() {
  const { addHousehold } = useAppStore();
  const [familyName, setFamilyName] = useState('');
  const [village, setVillage] = useState('');
  const [houseNumber, setHouseNumber] = useState('');
  const [memberName, setMemberName] = useState('');
  const [memberAge, setMemberAge] = useState('');
  const [isPregnant, setIsPregnant] = useState(false);
  const [hasChronic, setHasChronic] = useState(false);
  const [saved, setSaved] = useState(false);

  const valid = familyName.trim() && village.trim() && memberName.trim() && memberAge.trim();

  const save = () => {
    if (!valid) return;
    const id = `HH-${Math.floor(2000 + Math.random() * 7999)}`;
    const diseases = hasChronic ? ['Hypertension'] : [];
    addHousehold({
      id,
      familyName: familyName.trim(),
      village: village.trim(),
      block: 'Gajwel',
      houseNumber: houseNumber.trim() || '—',
      highRisk: isPregnant,
      pendingActivities: [],
      members: [
        {
          id: `${id}-1`,
          name: memberName.trim(),
          age: Number(memberAge) || 0,
          gender: 'Female',
          relation: 'Head of family',
          isPregnant: isPregnant || undefined,
          pregnancyWeek: isPregnant ? 8 : undefined,
          chronicDiseases: diseases.length ? diseases : undefined,
          highRisk: isPregnant || undefined,
        },
      ],
    });
    setSaved(true);
    setTimeout(() => router.back(), 900);
  };

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: palette.background }} edges={['top']}>
      <ScreenHeader
        title="Add Household"
        subtitle="Saved on device — syncs when online"
        icon={<UserPlus size={22} color="#FFFFFF" strokeWidth={2} />}
      />
      <TouchableOpacity style={styles.backBtn} onPress={() => router.back()} activeOpacity={0.8}>
        <ChevronLeft size={20} color={palette.primary} strokeWidth={2} />
        <Text style={styles.backText}>Back</Text>
      </TouchableOpacity>

      <ScrollView contentContainerStyle={styles.form} keyboardShouldPersistTaps="handled">
        <SectionTitle>Household Details</SectionTitle>
        <Card>
          <Field label="Family name" value={familyName} onChange={setFamilyName} placeholder="e.g. Reddy" />
          <Field label="Village" value={village} onChange={setVillage} placeholder="e.g. Kondapur" />
          <Field label="House number" value={houseNumber} onChange={setHouseNumber} placeholder="e.g. 12/A" />
        </Card>

        <SectionTitle>First Member (Head of Family)</SectionTitle>
        <Card>
          <Field label="Full name" value={memberName} onChange={setMemberName} placeholder="e.g. Lakshmi" />
          <Field
            label="Age"
            value={memberAge}
            onChange={setMemberAge}
            placeholder="e.g. 28"
            keyboardType="numeric"
          />
          <View style={styles.switchRow}>
            <View style={{ flex: 1 }}>
              <Text style={styles.switchLabel}>Currently pregnant</Text>
              <Text style={styles.switchHint}>Flags the household as high risk</Text>
            </View>
            <Switch
              value={isPregnant}
              onValueChange={setIsPregnant}
              trackColor={{ false: palette.border, true: palette.primary }}
              thumbColor="#FFFFFF"
            />
          </View>
          <View style={styles.switchRow}>
            <View style={{ flex: 1 }}>
              <Text style={styles.switchLabel}>Chronic condition</Text>
              <Text style={styles.switchHint}>e.g. hypertension or diabetes</Text>
            </View>
            <Switch
              value={hasChronic}
              onValueChange={setHasChronic}
              trackColor={{ false: palette.border, true: palette.primary }}
              thumbColor="#FFFFFF"
            />
          </View>
        </Card>

        {saved && (
          <View style={styles.savedBanner}>
            <Check size={16} color={palette.primary} strokeWidth={2.5} />
            <Text style={styles.savedText}>Household saved to device. Syncing when online.</Text>
          </View>
        )}

        <PrimaryButton
          label={saved ? 'Saved!' : 'Save Household'}
          onPress={save}
          style={{ marginTop: spacing.lg }}
        />
        <Text style={styles.note}>
          Prototype form — in the full app this adds all family members with maternal, immunisation
          and chronic disease records, and stores them in the on-device database.
        </Text>
        <View style={{ height: spacing.xl }} />
      </ScrollView>
    </SafeAreaView>
  );
}

function Card({ children }: { children: React.ReactNode }) {
  return <View style={styles.card}>{children}</View>;
}

const styles = StyleSheet.create({
  backBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.md,
  },
  backText: { fontSize: 13, fontFamily: 'Inter-SemiBold', color: palette.primary },
  form: { padding: spacing.lg, paddingTop: spacing.xs },
  card: {
    backgroundColor: palette.surface,
    borderRadius: radius.md,
    padding: spacing.md,
    gap: spacing.sm,
  },
  field: { gap: 4 },
  fieldLabel: { fontSize: 12, fontFamily: 'Inter-SemiBold', color: palette.textSecondary },
  input: {
    backgroundColor: palette.background,
    borderWidth: 1,
    borderColor: palette.border,
    borderRadius: 12,
    paddingHorizontal: spacing.md,
    paddingVertical: 11,
    fontSize: 14,
    fontFamily: 'Inter-Regular',
    color: palette.textPrimary,
  },
  switchRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingTop: spacing.xs,
  },
  switchLabel: { fontSize: 14, fontFamily: 'Inter-SemiBold', color: palette.textPrimary },
  switchHint: { fontSize: 12, fontFamily: 'Inter-Regular', color: palette.textTertiary, marginTop: 1 },
  savedBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: '#E7F3EC',
    padding: spacing.sm,
    borderRadius: radius.sm,
    marginTop: spacing.md,
  },
  savedText: { fontSize: 12, fontFamily: 'Inter-SemiBold', color: palette.primary, flex: 1 },
  note: {
    fontSize: 12,
    fontFamily: 'Inter-Regular',
    color: palette.textTertiary,
    lineHeight: 18,
    marginTop: spacing.md,
    textAlign: 'center',
  },
});
