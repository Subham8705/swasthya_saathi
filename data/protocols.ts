import type { EmergencyCategory, MockQA, PriorityCase } from '@/types';

export const emergencyCategories: EmergencyCategory[] = [
  {
    id: 'bleeding',
    title: 'Pregnancy Bleeding',
    description: 'Bleeding during pregnancy or heavy bleeding after delivery.',
    action: 'Refer immediately to the nearest facility. Keep the woman lying down with legs raised, do not give anything by mouth if unconscious.',
    signs: ['Any bleeding in pregnancy', 'Heavy bleeding after delivery', 'Severe abdominal pain', 'Pale, dizzy or fainting'],
    destination: 'District Hospital, Bhongir (108 Ambulance)',
    icon: 'droplet',
  },
  {
    id: 'convulsions',
    title: 'Convulsions / Eclampsia',
    description: 'Fits or convulsions in a pregnant woman or new mother.',
    action: 'Turn the woman on her side, protect her from injury, refer immediately. Do not put anything in the mouth.',
    signs: ['Fits or shaking of the body', 'Severe headache with blurred vision', 'Swelling of face and hands', 'BP 160/110 or more'],
    destination: 'District Hospital, Bhongir (108 Ambulance)',
    icon: 'zap',
  },
  {
    id: 'newborn-breathing',
    title: 'Newborn Breathing Difficulty',
    description: 'A baby under 2 months breathing fast, with chest indrawing or blue lips.',
    action: 'Keep the baby warm against the mother\'s chest, clear the nose if needed, refer urgently to a facility with newborn care.',
    signs: ['Breathing 60 or more per minute', 'Chest indrawing', 'Grunting sounds', 'Blue lips or fingertips'],
    destination: 'District Hospital NICU, Bhongir (108 Ambulance)',
    icon: 'wind',
  },
  {
    id: 'unconscious',
    title: 'Unconsciousness',
    description: 'Person not responding when called or gently shaken.',
    action: 'Place in recovery position, check breathing, start referral immediately. Never leave the person alone.',
    signs: ['Does not respond to voice or touch', 'Floppy body', 'Vomiting while unconscious', 'Very slow or no breathing'],
    destination: 'Nearest PHC / District Hospital (108 Ambulance)',
    icon: 'shield-alert',
  },
];

export const priorityCases: PriorityCase[] = [
  {
    id: 'PC-1',
    patientName: 'Lakshmi Reddy',
    village: 'Kondapur',
    reason: 'BP 150/96 at 28 weeks with anaemia (Hb 9.2)',
    priority: 'high',
    age: 24,
  },
  {
    id: 'PC-2',
    patientName: 'Savitri Bai',
    village: 'Rampur',
    reason: 'Previous caesarean, week 34 — delivery plan needed',
    priority: 'high',
    age: 27,
  },
  {
    id: 'PC-3',
    patientName: 'Meena Bai',
    village: 'Rampur',
    reason: 'Weight-for-age below -2 SD (moderate underweight)',
    priority: 'medium',
    age: 2,
  },
  {
    id: 'PC-4',
    patientName: 'Narsimha Goud',
    village: 'Kondapur',
    reason: 'Blood sugar uncontrolled despite tablets',
    priority: 'medium',
    age: 63,
  },
];

export const mockQA: MockQA[] = [
  {
    keywords: ['anc', 'antenatal', 'pregnan', 'checkup'],
    question: 'How many ANC checkups are needed during pregnancy?',
    answer:
      'As per standard national guidance, a pregnant woman should have at least 4 antenatal (ANC) checkups — the first in the first trimester, second in the second trimester, and two in the third trimester. High-risk pregnancies need more frequent reviews at the PHC. Register the pregnancy early, give IFA and calcium tablets, and complete two doses of TT/Td vaccination. This app response is a MOCK demonstration — always confirm with your official protocol handbook before advising a family.',
    citations: [
      { title: 'ANC Care Standard Checklist', section: 'Antenatal visit schedule' },
      { title: 'Maternal Health Protocol Handbook', section: 'High-risk pregnancy follow-up', page: 12 },
    ],
  },
  {
    keywords: ['immun', 'vaccin', 'bcg', 'measles', 'polio'],
    question: 'Which vaccines are due in the first year of a baby?',
    answer:
      'The routine immunisation schedule in the first year includes BCG, OPV/Hepatitis B at birth, OPV and Pentavalent at 6, 10 and 14 weeks, Rotavirus, PCV, MR (Measles-Rubella) at 9 completed months, and Vitamin A according to schedule. Record every dose on the MCP card and in your register. This is a MOCK demonstration answer — verify doses against the national immunisation schedule card before counselling.',
    citations: [
      { title: 'Immunisation Schedule Chart', section: 'Routine schedule 0–12 months' },
      { title: 'ASHA Handbook', section: 'MCP card guidance', page: 24 },
    ],
  },
  {
    keywords: ['newborn', 'breath', 'baby danger', 'infant'],
    question: 'What are the danger signs in a newborn baby?',
    answer:
      'Take any newborn with fast breathing (60 or more breaths per minute), chest indrawing, grunting, blue lips, refusal to feed, fever or cold body, or fewer than 8 feeds a day straight to a facility with newborn care. Keep the baby warm during transport. Newborn danger signs always require in-person referral — never manage at home. This is a MOCK demonstration answer for prototype purposes only.',
    citations: [
      { title: 'Newborn Care Protocol', section: 'Danger signs requiring referral' },
      { title: 'Home Visit Guide', section: 'Postnatal days 1–42', page: 8 },
    ],
  },
  {
    keywords: ['malnutrit', 'weight', 'growth', 'underweight', 'sam'],
    question: 'How do I handle a malnourished child during growth monitoring?',
    answer:
      'Plot the child\'s weight on the growth chart at every session. If weight-for-age is below -2 SD, counsel the family on energy-dense complementary feeding and refer to the Anganwadi for supplementary nutrition. If there is visible severe wasting or swelling of the feet, refer urgently for severe acute malnutrition (SAM) assessment. This is a MOCK demonstration answer — follow your Nutrition Mission handbook for the current referral criteria.',
    citations: [
      { title: 'Child Nutrition Protocol', section: 'Growth monitoring and SAM' },
      { title: 'Anganwadi Referral Guidelines', section: 'Moderate vs severe malnutrition', page: 15 },
    ],
  },
  {
    keywords: ['bp', 'blood pressure', 'hypertension', 'diabet', 'sugar'],
    question: 'What should I do for a patient with high BP reading?',
    answer:
      'Ask the person to rest for 5 minutes and repeat the reading. If BP remains 140/90 or more, record both readings, check whether the patient is already on medicine, and refer to the PHC for confirmation and treatment. For known hypertensive patients with BP 160/110 or more, refer the same day. This is a MOCK demonstration answer — use the NCD protocol card at your PHC for the exact thresholds.',
    citations: [
      { title: 'NCD Screening Protocol', section: 'Hypertension screening and referral' },
      { title: 'Community Health Officer Manual', section: 'BP measurement technique', page: 31 },
    ],
  },
  {
    keywords: ['bleed', 'emergency', 'refer'],
    question: 'A pregnant woman has bleeding — what do I do immediately?',
    answer:
      'Any bleeding during pregnancy is an emergency. Help the woman lie down with legs raised, keep her warm, arrange 108 ambulance transport to the nearest facility immediately, and inform the PHC medical officer. Do not give anything by mouth and do not delay for paperwork. Use the Emergency tab in this app to generate a referral summary. This is a MOCK demonstration — emergencies must follow your live protocol, never AI advice.',
    citations: [
      { title: 'Obstetric Emergency Protocol', section: 'Antepartum haemorrhage' },
      { title: 'ASHA Handbook', section: 'Emergency transport (108/102)', page: 41 },
    ],
  },
];

export const fallbackAnswer =
  'I am a mock demonstration assistant and do not have a verified protocol answer for this question yet. For any clinical question, please consult your ASHA/ANM protocol handbook or call the PHC medical officer. In a real deployment, this answer would come from a verified protocol knowledge base with exact citations.';

export const suggestedQuestions = mockQA.map((qa) => qa.question);
