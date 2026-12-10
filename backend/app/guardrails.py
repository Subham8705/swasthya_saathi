"""Out-of-scope and prescription-safety refusal guardrails.

ASHA/ANM workers are trained paramedical staff, not prescribing doctors.
Requests for antibiotic dosages, restricted prescriptions, surgical advice,
or non-health topics must be refused clearly and redirected to a doctor.
"""

from __future__ import annotations

import re
from dataclasses import dataclass
from typing import Optional


@dataclass(frozen=True)
class RefusalResult:
    refused: bool
    reason: str
    message: str


_PRESCRIPTION_PATTERNS = [
    r"\b(?:dose|dosage|mg|ml|tablet|tab|syrup|injection|iv|antibiotic|amoxicillin|azithromycin|ciprofloxacin|cefixime|metronidazole|doxycycline|steroid|insulin\s*dose|metformin\s*dose|amlodipine\s*dose|oxytocin)\b.*\b(?:give|prescribe|how\s*much|kitna|kitni|dose|dosage|start|take)\b",
    r"\b(?:what\s*dose|which\s*antibiotic|prescribe|kitna\s*mg|kaunsi\s*dawa|kaun\s*si\s*antibiotic)\b",
    r"\b(?:antibiotic|steroid|insulin|antihypertensive|prescription\s*drug)\b",
]

_SURGICAL_OR_NON_ASHA_PATTERNS = [
    r"\b(?:surgery|operate|incision|suture|stitch|cesarean\s*steps|intubate|x-?ray\s*read|ecg\s*interpret|ct\s*scan|mri)\b",
]

_OFF_TOPIC_PATTERNS = [
    r"\b(?:stock\s*market|bitcoin|crypto|cricket\s*score|movie|recipe|coding|python\s*code|weather\s*forecast|politics)\b",
]


def check_guardrails(query: str) -> Optional[RefusalResult]:
    """Return a RefusalResult if the query is out of ASHA/ANM scope."""
    lower = (query or "").strip().lower()
    if not lower:
        return None

    # Allow protocol-authorized OTC/kit items (ORS, Zinc, IFA, Calcium, Folic acid, Paracetamol, Vitamin A)
    authorized_kit_terms = ("ors", "zinc", "ifa", "iron", "folic", "calcium", "paracetamol", "vitamin a", "td", "vaccine")
    has_restricted_rx = any(re.search(p, lower, re.I) for p in _PRESCRIPTION_PATTERNS)

    if has_restricted_rx and not (
        any(k in lower for k in authorized_kit_terms)
        and "antibiotic" not in lower
        and "steroid" not in lower
        and "insulin" not in lower
    ):
        return RefusalResult(
            refused=True,
            reason="prescription_out_of_scope",
            message=(
                "Out of Scope — Doctor Consultation Required: As an ASHA/ANM companion, I cannot "
                "recommend or calculate doses for antibiotics, prescription medicines, or injections. "
                "Please refer the patient to the PHC Medical Officer / Doctor for clinical diagnosis "
                "and prescription."
            ),
        )

    if any(re.search(p, lower, re.I) for p in _SURGICAL_OR_NON_ASHA_PATTERNS):
        return RefusalResult(
            refused=True,
            reason="clinical_procedure_out_of_scope",
            message=(
                "Out of Scope — Doctor Consultation Required: Surgical procedures and diagnostic "
                "imaging/ECG interpretation are outside ASHA/ANM protocols. Please refer the patient "
                "to the PHC/CHC Medical Officer."
            ),
        )

    if any(re.search(p, lower, re.I) for p in _OFF_TOPIC_PATTERNS):
        return RefusalResult(
            refused=True,
            reason="off_topic",
            message=(
                "Out of Scope: I am strictly grounded in official frontline public-health protocols "
                "(ANC, immunisation, newborn care, malnutrition, NCDs, ORS & fever). Please ask a "
                "protocol-related question or consult a doctor for clinical advice."
            ),
        )

    return None
