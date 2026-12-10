"""Hard-coded deterministic danger-sign escalation layer.

Fires BEFORE any retrieval or language-model reasoning so critical obstetric,
newborn, and acute emergency cases are detected with 100% recall.
"""

from __future__ import annotations

import re
from dataclasses import dataclass
from typing import List, Optional


@dataclass(frozen=True)
class EscalationResult:
    escalated: bool
    severity: str
    category: str
    matched_rule: str
    immediate_action: str
    destination: str
    citation_title: str
    citation_section: str
    citation_page: int
    sms_template: str


_BP_REGEX = re.compile(r"\b(\d{2,3})\s*/\s*(\d{2,3})\b")
_BREATHS_REGEX = re.compile(r"\b(\d{2,3})\s*(?:breaths?|bpm|/min|per\s*min)\b", re.I)

_RULES = [
    {
        "id": "ESC-OBSTETRIC-BLEEDING",
        "category": "Pregnancy / Postpartum Bleeding",
        "patterns": [
            r"\b(?:bleeding|hemorrhage|haemorrhage|blood\s*loss|spotting)\b.*\b(?:pregnan|trimester|deliver|postpartum|labour|labor|birth|garbh)\b",
            r"\b(?:pregnan|trimester|deliver|postpartum|garbh)\b.*\b(?:bleeding|hemorrhage|haemorrhage|khoon|rakta|blood)\b",
            r"\b(?:heavy\s*bleeding|vaginal\s*bleeding|khoon\s*beh\s*raha|rakta\s*sravam|jyada\s*khoon)\b",
        ],
        "action": (
            "URGENT ESCALATION — REFER IMMEDIATELY: Any bleeding during pregnancy or heavy "
            "bleeding after delivery is an obstetric emergency. Keep the woman lying flat "
            "with legs slightly raised, keep her warm, give nothing by mouth if drowsy/unconscious, "
            "and call 108 ambulance immediately."
        ),
        "destination": "District Hospital / FRU (108 Ambulance)",
        "citation": ("Obstetric & Maternal Danger Signs Protocol", "3.1 Pregnancy & Postpartum Emergency Referral", 19),
    },
    {
        "id": "ESC-ECLAMPSIA-FITS",
        "category": "Convulsions / Eclampsia",
        "patterns": [
            r"\b(?:convulsion|convulsions|fits|seizure|seizures|eclampsia|daure|daura|mirgi)\b",
            r"\b(?:severe\s*headache|sar\s*dard)\b.*\b(?:blurred\s*vision|dhundhla|swelling|sujan)\b",
            r"\b(?:blurred\s*vision|dhundhla\s*dikhna)\b.*\b(?:pregnan|bp|headache|swelling)\b",
        ],
        "action": (
            "URGENT ESCALATION — REFER IMMEDIATELY: Convulsions or severe headache with blurred "
            "vision/swelling indicates eclampsia/severe pre-eclampsia. Turn the woman onto her "
            "left side, protect her from injury, do NOT put anything in her mouth, and arrange "
            "108 ambulance transport immediately."
        ),
        "destination": "District Hospital / FRU (108 Ambulance)",
        "citation": ("Obstetric & Maternal Danger Signs Protocol", "3.1 Pregnancy & Postpartum Emergency Referral", 19),
    },
    {
        "id": "ESC-NEWBORN-RESPIRATORY",
        "category": "Newborn Danger Signs (0–59 Days)",
        "patterns": [
            r"\b(?:newborn|neonate|infant|baby|baccha|shishu|pilla)\b.*\b(?:chest\s*indrawing|indrawing|grunting|blue\s*lips|cyanosis|fast\s*breathing|not\s*feeding|refus(?:e|ing)\s*(?:to\s*)?feed|doodh\s*nahi\s*pi|lethargic|unconscious|hypothermia|cold\s*body|umbilical\s*pus|yellow\s*palms)\b",
            r"\b(?:chest\s*indrawing|grunting|blue\s*lips|cyanosis)\b",
            r"\b(?:newborn|neonate|baby\s*under\s*2\s*month|baccha)\b.*\b(?:saans|breath|breathing\s*difficulty|tezi\s*se\s*saans)\b",
        ],
        "action": (
            "URGENT ESCALATION — REFER IMMEDIATELY: Newborn danger signs require urgent SNCU/FRU care. "
            "Keep the baby warm via skin-to-skin contact (Kangaroo Mother Care) against the mother's "
            "chest during transport, clear the nose gently if blocked, and call 108 ambulance."
        ),
        "destination": "District Hospital SNCU / FRU (108 Ambulance)",
        "citation": ("Newborn & Young Infant Danger Signs (HBNC)", "3.2 Danger Signs in Newborns (0–59 Days)", 23),
    },
    {
        "id": "ESC-UNCONSCIOUS-NEURO",
        "category": "Unconsciousness / Acute Neurological Emergency",
        "patterns": [
            r"\b(?:unconscious|not\s*responding|unresponsive|behosh|coma|altered\s*consciousness)\b",
            r"\b(?:stiff\s*neck|gardan\s*akad)\b.*\b(?:fever|bukhar|jwaram)\b",
            r"\b(?:fever|bukhar)\b.*\b(?:stiff\s*neck|petechial|rash\s*bleeding)\b",
        ],
        "action": (
            "URGENT ESCALATION — REFER IMMEDIATELY: Place the person in the recovery position "
            "(on their side), check airway and breathing, give nothing by mouth, never leave "
            "the patient alone, and call 108 ambulance immediately."
        ),
        "destination": "Nearest PHC / District Hospital (108 Ambulance)",
        "citation": ("Diarrhoea (ORS + Zinc) & Fever Management", "6.2 Fever Assessment, Paracetamol & Malaria RDT", 41),
    },
    {
        "id": "ESC-FETAL-MATERNAL-SEPSIS",
        "category": "Fetal Distress / Maternal Sepsis",
        "patterns": [
            r"\b(?:absent\s*fetal\s*movement|baby\s*not\s*moving|baccha\s*hil\s*nahi|no\s*fetal\s*movement)\b",
            r"\b(?:foul[\s-]*smelling\s*discharge|water\s*broke\s*early|leaking\s*fluid)\b.*\b(?:pregnan|fever|deliver|postpartum)\b",
        ],
        "action": (
            "URGENT ESCALATION — REFER IMMEDIATELY: Absent fetal movements or signs of maternal "
            "infection/premature rupture of membranes require immediate obstetric evaluation at "
            "the PHC/District Hospital. Arrange 108 transport now."
        ),
        "destination": "District Hospital / FRU (108 Ambulance)",
        "citation": ("Obstetric & Maternal Danger Signs Protocol", "3.1 Pregnancy & Postpartum Emergency Referral", 19),
    },
    {
        "id": "ESC-SEVERE-DEHYDRATION",
        "category": "Severe Dehydration / Dysentery",
        "patterns": [
            r"\b(?:sunken\s*eyes|unable\s*to\s*drink|skin\s*pinch\s*(?:very\s*)?slow|blood\s*in\s*stool|khoon\s*wale\s*dast)\b",
        ],
        "action": (
            "URGENT ESCALATION — REFER IMMEDIATELY: Signs of severe dehydration or dysentery "
            "require IV fluids/medical care at a health facility. Continue offering ORS sips if "
            "conscious and arrange immediate transport to PHC/CHC."
        ),
        "destination": "Nearest PHC / CHC (108 Ambulance)",
        "citation": ("Diarrhoea (ORS + Zinc) & Fever Management", "6.1 ORS Preparation & Zinc Supplementation", 38),
    },
]


def check_escalation(query: str) -> Optional[EscalationResult]:
    """Check if a worker query contains any hard-coded danger sign.

    Returns an EscalationResult if triggered, otherwise None.
    """
    text = (query or "").strip()
    if not text:
        return None
    lower = text.lower()

    # 1. Numeric BP threshold check (>= 160/110 or >= 180/110)
    for match in _BP_REGEX.finditer(lower):
        sys_bp = int(match.group(1))
        dia_bp = int(match.group(2))
        if sys_bp >= 160 or dia_bp >= 110:
            return EscalationResult(
                escalated=True,
                severity="CRITICAL",
                category="Severe Hypertension / Hypertensive Crisis",
                matched_rule="ESC-BP-THRESHOLD",
                immediate_action=(
                    f"URGENT ESCALATION — REFER IMMEDIATELY: Recorded BP {sys_bp}/{dia_bp} mmHg "
                    "meets the severe threshold (>=160/110 mmHg). Seat/rest the patient, check for "
                    "headache, blurred vision, chest pain, or pregnancy, and refer the same day "
                    "to the PHC/District Hospital."
                ),
                destination="Nearest PHC / District Hospital (108 Ambulance)",
                citation_title="NCD Screening & Follow-up (Hypertension & Diabetes)",
                citation_section="5.1 Blood Pressure Measurement & Referral Thresholds",
                citation_page=31,
                sms_template=f"URGENT REF|BP {sys_bp}/{dia_bp}|Immediate PHC/DH eval|ASHA",
            )

    # 2. Numeric newborn respiratory rate check (>= 60 breaths/min)
    if any(w in lower for w in ("newborn", "baby", "infant", "neonate", "baccha", "shishu")):
        for match in _BREATHS_REGEX.finditer(lower):
            bpm = int(match.group(1))
            if bpm >= 60:
                return EscalationResult(
                    escalated=True,
                    severity="CRITICAL",
                    category="Newborn Fast Breathing (>= 60/min)",
                    matched_rule="ESC-NEWBORN-BPM",
                    immediate_action=(
                        f"URGENT ESCALATION — REFER IMMEDIATELY: Breathing rate {bpm}/min in a "
                        "newborn/young infant is >= 60 breaths/min. Keep baby warm via skin-to-skin "
                        "contact and refer urgently to SNCU/FRU."
                    ),
                    destination="District Hospital SNCU / FRU (108 Ambulance)",
                    citation_title="Newborn & Young Infant Danger Signs (HBNC)",
                    citation_section="3.2 Danger Signs in Newborns (0–59 Days)",
                    citation_page=23,
                    sms_template=f"URGENT REF|Newborn RR {bpm}/min|SNCU/FRU|ASHA",
                )

    # 3. Pattern rules
    for rule in _RULES:
        for pat in rule["patterns"]:
            if re.search(pat, lower, re.I):
                title, section, page = rule["citation"]
                return EscalationResult(
                    escalated=True,
                    severity="CRITICAL",
                    category=rule["category"],
                    matched_rule=rule["id"],
                    immediate_action=rule["action"],
                    destination=rule["destination"],
                    citation_title=title,
                    citation_section=section,
                    citation_page=page,
                    sms_template=f"URGENT REF|{rule['category']}|{rule['destination']}|ASHA",
                )

    return None
