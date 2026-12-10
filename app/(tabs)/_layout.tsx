import { palette } from '@/theme';
import { t } from '@/data/i18n';
import { useAppStore } from '@/store/appStore';
import {
  Bot,
  ClipboardList,
  House,
  MessageCircle,
  Siren,
  User,
} from 'lucide-react-native';
import { Tabs } from 'expo-router';

export default function TabLayout() {
  const { language } = useAppStore();

  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: palette.primary,
        tabBarInactiveTintColor: palette.textTertiary,
        tabBarStyle: {
          backgroundColor: palette.surface,
          borderTopColor: palette.border,
          height: 64,
          paddingTop: 6,
          paddingBottom: 8,
        },
        tabBarLabelStyle: { fontSize: 11, fontFamily: 'Inter-SemiBold' },
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          title: t('home', language),
          tabBarIcon: ({ color, size }) => <House size={size} color={color} strokeWidth={2} />,
        }}
      />
      <Tabs.Screen
        name="assistant"
        options={{
          title: t('assistant', language),
          tabBarIcon: ({ color, size }) => <Bot size={size} color={color} strokeWidth={2} />,
        }}
      />
      <Tabs.Screen
        name="households"
        options={{
          title: t('households', language),
          tabBarIcon: ({ color, size }) => <ClipboardList size={size} color={color} strokeWidth={2} />,
        }}
      />
      <Tabs.Screen
        name="visits"
        options={{
          title: t('visits', language),
          tabBarIcon: ({ color, size }) => (
            <MessageCircle size={size} color={color} strokeWidth={2} />
          ),
        }}
      />
      <Tabs.Screen
        name="profile"
        options={{
          title: t('profile', language),
          tabBarIcon: ({ color, size }) => <User size={size} color={color} strokeWidth={2} />,
        }}
      />
      <Tabs.Screen name="emergency" options={{ href: null }} />
      <Tabs.Screen name="referrals" options={{ href: null }} />
      <Tabs.Screen name="household-detail" options={{ href: null }} />
      <Tabs.Screen name="add-household" options={{ href: null }} />
      <Tabs.Screen name="add-visit" options={{ href: null }} />
    </Tabs>
  );
}
