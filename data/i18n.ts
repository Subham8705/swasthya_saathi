export type LangCode = 'en' | 'te' | 'hi';

export const languageNames: Record<LangCode, string> = {
  en: 'English',
  te: 'తెలుగు',
  hi: 'हिन्दी',
};

export const strings: Record<string, Record<LangCode, string>> = {
  greeting: {
    en: 'Namaste',
    te: 'నమస్తే',
    hi: 'नमस्ते',
  },
  home: { en: 'Home', te: 'హోమ్', hi: 'होम' },
  assistant: { en: 'Assistant', te: 'సహాయకుడు', hi: 'सहायक' },
  households: { en: 'Households', te: 'కుటుంబాలు', hi: 'परिवार' },
  visits: { en: 'Visits', te: 'సందర్శనలు', hi: 'भ्रमण' },
  profile: { en: 'Profile', te: 'ప్రొఫైల్', hi: 'प्रोफ़ाइल' },
  emergencies: { en: 'Emergencies', te: 'అత్యవసరం', hi: 'आपातकाल' },
  referrals: { en: 'Referrals', te: 'రిఫరల్స్', hi: 'रेफरल' },
  syncNow: { en: 'Sync Now', te: 'ఇప్పుడే సింక్', hi: 'अब सिंक करें' },
  online: { en: 'Online', te: 'ఆన్‌లైన్', hi: 'ऑनलाइन' },
  offline: { en: 'Offline', te: 'ఆఫ్‌లైన్', hi: 'ऑफ़लाइन' },
};

export function t(key: string, lang: LangCode): string {
  const entry = strings[key];
  return entry ? entry[lang] : key;
}
