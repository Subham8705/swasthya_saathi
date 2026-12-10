import AsyncStorage from '@react-native-async-storage/async-storage';
import { createContext, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { useFrameworkReady } from '@/hooks/useFrameworkReady';
import type { ChatMessage, Household, LangCode, Referral, Visit } from '@/types';
import { households as seedHouseholds } from '@/data/households';
import { initialReferrals } from '@/data/referrals';
import { initialVisits } from '@/data/visits';
import {
  fetchDailyVisitsFromBackend,
  fetchHouseholdsFromBackend,
  flushQueuedReferrals,
  syncReferralToBackend,
} from '@/services/api';
import { languageNames } from '@/data/i18n';

interface AppStore {
  isOnline: boolean;
  toggleOnline: () => void;
  isSyncing: boolean;
  lastSyncTime: Date | null;
  pendingSyncCount: number;
  syncNow: () => void;
  language: LangCode;
  setLanguage: (lang: LangCode) => void;
  households: Household[];
  addHousehold: (h: Household) => void;
  visits: Visit[];
  toggleVisitCompleted: (id: string, notes?: string) => void;
  addVisit: (v: Visit) => void;
  referrals: Referral[];
  addReferral: (r: Referral) => void;
  completeReferral: (id: string) => void;
  queueReferral: (id: string) => void;
  chatMessages: ChatMessage[];
  addChatMessage: (m: ChatMessage) => void;
  clearChat: () => void;
}

const AppStoreContext = createContext<AppStore | null>(null);

export function AppStoreProvider({ children }: { children: React.ReactNode }) {
  useFrameworkReady();
  const [isOnline, setIsOnline] = useState(true);
  const [isSyncing, setIsSyncing] = useState(false);
  const [lastSyncTime, setLastSyncTime] = useState<Date | null>(null);
  const [language, setLanguage] = useState<LangCode>('en');
  const [households, setHouseholds] = useState<Household[]>(seedHouseholds);
  const [visits, setVisits] = useState<Visit[]>(initialVisits);
  const [referrals, setReferrals] = useState<Referral[]>(initialReferrals);
  const [chatMessages, setChatMessages] = useState<ChatMessage[]>([]);
  const [dirtyCount, setDirtyCount] = useState(7);
  const [loaded, setLoaded] = useState(false);
  const storageKey = 'swasthya-saathi-store-v1';
  const hydratedRef = useRef(false);

  useEffect(() => {
    AsyncStorage.getItem(storageKey)
      .then((raw) => {
        if (raw) {
          const saved = JSON.parse(raw);
          if (saved.households?.length) setHouseholds(saved.households);
          if (saved.visits?.length) setVisits(saved.visits);
          if (saved.referrals?.length) setReferrals(saved.referrals);
          if (saved.chatMessages) setChatMessages(saved.chatMessages);
          if (typeof saved.dirtyCount === 'number') setDirtyCount(saved.dirtyCount);
          if (saved.language) setLanguage(saved.language);
        }
      })
      .catch(() => {})
      .finally(() => {
        hydratedRef.current = true;
        setLoaded(true);
        // Hydrate from local backend if running (non-blocking, falls back to local seed)
        fetchDailyVisitsFromBackend(25).then((backendVisits) => {
          if (backendVisits?.length) setVisits(backendVisits);
        });
        fetchHouseholdsFromBackend(50).then((backendHouseholds) => {
          if (backendHouseholds?.length) setHouseholds(backendHouseholds);
        });
      });
  }, []);

  useEffect(() => {
    if (!loaded) return;
    AsyncStorage.setItem(
      storageKey,
      JSON.stringify({ households, visits, referrals, chatMessages, dirtyCount, language })
    ).catch(() => {});
  }, [households, visits, referrals, chatMessages, dirtyCount, language, loaded]);

  const syncNow = () => {
    if (!isOnline) return;
    setIsSyncing(true);
    flushQueuedReferrals().finally(() => {
      setReferrals((prev) =>
        prev.map((r) => (r.status === 'queued' ? { ...r, status: 'pending' } : r))
      );
      setDirtyCount(0);
      setLastSyncTime(new Date());
      setIsSyncing(false);
    });
  };

  const value = useMemo<AppStore>(
    () => ({
      isOnline,
      toggleOnline: () => setIsOnline((v) => !v),
      isSyncing,
      lastSyncTime,
      pendingSyncCount: dirtyCount,
      syncNow,
      language,
      setLanguage,
      households,
      addHousehold: (h) => {
        setHouseholds((prev) => [h, ...prev]);
        setDirtyCount((c) => c + 1);
      },
      visits,
      toggleVisitCompleted: (id, notes) => {
        setVisits((prev) =>
          prev.map((v) =>
            v.id === id
              ? { ...v, completed: !v.completed, notes: notes !== undefined ? notes : v.notes }
              : v
          )
        );
        setDirtyCount((c) => c + 1);
      },
      addVisit: (v) => {
        setVisits((prev) => [v, ...prev]);
        setDirtyCount((c) => c + 1);
      },
      referrals,
      addReferral: (r) => {
        setReferrals((prev) => [r, ...prev]);
        setDirtyCount((c) => c + 1);
        syncReferralToBackend(r);
      },
      completeReferral: (id) => {
        setReferrals((prev) =>
          prev.map((r) => (r.id === id ? { ...r, status: 'completed' } : r))
        );
        setDirtyCount((c) => c + 1);
      },
      queueReferral: (id) => {
        setReferrals((prev) =>
          prev.map((r) => (r.id === id ? { ...r, status: 'queued' } : r))
        );
        setDirtyCount((c) => c + 1);
      },
      chatMessages,
      addChatMessage: (m) => setChatMessages((prev) => [...prev, m]),
      clearChat: () => setChatMessages([]),
    }),
    [isOnline, isSyncing, lastSyncTime, language, households, visits, referrals, chatMessages, dirtyCount]
  );

  return <AppStoreContext.Provider value={value}>{children}</AppStoreContext.Provider>;
}

export function useAppStore(): AppStore {
  const ctx = useContext(AppStoreContext);
  if (!ctx) throw new Error('useAppStore must be used within AppStoreProvider');
  return ctx;
}
