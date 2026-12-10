import { Platform } from 'react-native';
import { fallbackAnswer, mockQA } from '@/data/protocols';
import type { Household, ProtocolRef, Referral, Visit } from '@/types';

const DEFAULT_BASE =
  Platform.OS === 'android' ? 'http://10.0.2.2:8000' : 'http://localhost:8000';

export const API_BASE_URL =
  process.env.EXPO_PUBLIC_API_URL || DEFAULT_BASE;

export interface AskApiResponse {
  answer: string;
  citations: ProtocolRef[];
  escalated: boolean;
  refused: boolean;
  severity?: string | null;
  category?: string | null;
  destination?: string | null;
  smsDraft?: string | null;
  latencyMs: number;
  mode: string;
}

const LOCAL_ESCALATION_PATTERNS: Array<{
  regex: RegExp;
  category: string;
  action: string;
  destination: string;
  citation: ProtocolRef;
}> = [
  {
    regex: /\b(bleeding|khoon|rakta|hemorrhage)\b.*\b(pregnan|trimester|deliver|postpartum|garbh)\b|\b(heavy\s*bleeding|vaginal\s*bleeding)\b/i,
    category: 'Pregnancy / Postpartum Bleeding',
    action:
      'URGENT ESCALATION — REFER IMMEDIATELY: Any bleeding during pregnancy or heavy bleeding after delivery is an emergency. Keep the woman lying down with legs raised, keep her warm, and call 108 ambulance immediately.',
    destination: 'District Hospital / FRU (108 Ambulance)',
    citation: { title: 'Obstetric & Maternal Danger Signs Protocol', section: '3.1 Pregnancy & Postpartum Emergency Referral', page: 19 },
  },
  {
    regex: /\b(convulsion|fits|seizure|eclampsia|daure|mirgi)\b/i,
    category: 'Convulsions / Eclampsia',
    action:
      'URGENT ESCALATION — REFER IMMEDIATELY: Turn the woman on her left side, protect from injury, do not put anything in the mouth, and call 108 ambulance immediately.',
    destination: 'District Hospital / FRU (108 Ambulance)',
    citation: { title: 'Obstetric & Maternal Danger Signs Protocol', section: '3.1 Pregnancy & Postpartum Emergency Referral', page: 19 },
  },
  {
    regex: /\b(chest\s*indrawing|grunting|blue\s*lips|cyanosis)\b|\b(newborn|baby|infant|baccha)\b.*\b(not\s*feeding|fast\s*breathing|lethargic)\b/i,
    category: 'Newborn Danger Signs (0–59 Days)',
    action:
      'URGENT ESCALATION — REFER IMMEDIATELY: Keep the baby warm via skin-to-skin contact (KMC) and refer urgently to SNCU / District Hospital via 108 ambulance.',
    destination: 'District Hospital SNCU / FRU (108 Ambulance)',
    citation: { title: 'Newborn & Young Infant Danger Signs (HBNC)', section: '3.2 Danger Signs in Newborns (0–59 Days)', page: 23 },
  },
  {
    regex: /\b(unconscious|behosh|not\s*responding|unresponsive)\b/i,
    category: 'Unconsciousness',
    action:
      'URGENT ESCALATION — REFER IMMEDIATELY: Place in recovery position, check breathing, give nothing by mouth, and call 108 ambulance immediately.',
    destination: 'Nearest PHC / District Hospital (108 Ambulance)',
    citation: { title: 'Emergency Care Protocol', section: 'Unconsciousness & Airway Management', page: 25 },
  },
];

function localOfflineAsk(question: string): AskApiResponse {
  const t0 = Date.now();
  const q = question.trim();

  for (const rule of LOCAL_ESCALATION_PATTERNS) {
    if (rule.regex.test(q)) {
      return {
        answer: rule.action,
        citations: [rule.citation],
        escalated: true,
        refused: false,
        severity: 'CRITICAL',
        category: rule.category,
        destination: rule.destination,
        smsDraft: `URGENT REF|${rule.category}|${rule.destination}|ASHA`,
        latencyMs: Math.max(1, Date.now() - t0),
        mode: 'on-device-escalation',
      };
    }
  }

  if (/\b(antibiotic|amoxicillin|azithromycin|steroid|insulin\s*dose|what\s*dose|prescribe)\b/i.test(q)) {
    return {
      answer:
        'Out of Scope — Doctor Consultation Required: I cannot recommend or calculate doses for antibiotics or prescription medicines. Please consult the PHC Medical Officer / Doctor.',
      citations: [],
      escalated: false,
      refused: true,
      latencyMs: Math.max(1, Date.now() - t0),
      mode: 'on-device-guardrail',
    };
  }

  const lower = q.toLowerCase();
  const match = mockQA.find((qa) => qa.keywords.some((k) => lower.includes(k)));
  return {
    answer: match?.answer ?? fallbackAnswer,
    citations: match?.citations ?? [],
    escalated: false,
    refused: !match,
    latencyMs: Math.max(1, Date.now() - t0),
    mode: 'on-device-fallback',
  };
}

async function fetchWithTimeout<T>(url: string, options: RequestInit = {}, timeoutMs = 2500): Promise<T> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const res = await fetch(url, { ...options, signal: controller.signal });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    return (await res.json()) as T;
  } finally {
    clearTimeout(timer);
  }
}

export async function askProtocolAssistant(question: string, language: string): Promise<AskApiResponse> {
  try {
    return await fetchWithTimeout<AskApiResponse>(`${API_BASE_URL}/api/ask`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ question, language }),
    });
  } catch {
    return localOfflineAsk(question);
  }
}

export async function fetchDailyVisitsFromBackend(limit = 25): Promise<Visit[] | null> {
  try {
    const data = await fetchWithTimeout<{ visits: Visit[] }>(`${API_BASE_URL}/api/visits/daily?limit=${limit}`);
    return data.visits;
  } catch {
    return null;
  }
}

export async function fetchHouseholdsFromBackend(limit = 50): Promise<Household[] | null> {
  try {
    const data = await fetchWithTimeout<{ households: Household[] }>(`${API_BASE_URL}/api/households?limit=${limit}`);
    return data.households;
  } catch {
    return null;
  }
}

export async function syncReferralToBackend(referral: Referral): Promise<{ smsSummary?: string } | null> {
  try {
    return await fetchWithTimeout<{ smsSummary?: string }>(`${API_BASE_URL}/api/referrals`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(referral),
    });
  } catch {
    return null;
  }
}

export async function flushQueuedReferrals(): Promise<{ flushedCount: number } | null> {
  try {
    return await fetchWithTimeout<{ flushedCount: number }>(`${API_BASE_URL}/api/referrals/sync`, {
      method: 'POST',
    });
  } catch {
    return null;
  }
}
