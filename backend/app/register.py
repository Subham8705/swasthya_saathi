"""Synthetic 500-family household register & prioritised daily visit generator."""

from __future__ import annotations

import json
import random
from datetime import date, timedelta
from pathlib import Path
from typing import Any, Dict, List, Optional


VILLAGES = ["Kondapur", "Rampur", "Bhurban", "Malkapur", "Narsapur", "Shamirpet"]
FIRST_NAMES_F = [
    "Lakshmi", "Savitri", "Anita", "Meena", "Padma", "Kavitha", "Sunita", "Radha",
    "Geeta", "Sujatha", "Swapna", "Jyothi", "Vijaya", "Anjali", "Deepa", "Mamatha",
]
FIRST_NAMES_M = [
    "Srinivas", "Ramesh", "Narsimha", "Venkatesh", "Suresh", "Mahesh", "Rajesh",
    "Prakash", "Raju", "Kiran", "Santosh", "Mohan", "Aarav", "Karthik", "Vamsi",
]
LAST_NAMES = [
    "Reddy", "Sharma", "Bai", "Naidu", "Goud", "Rao", "Patel", "Yadav", "Verma", "Devi",
]


def generate_500_households(output_path: Optional[Path] = None, seed: int = 42) -> List[Dict[str, Any]]:
    """Generate a deterministic 500-family synthetic household register."""
    rng = random.Random(seed)
    today = date.today()
    households: List[Dict[str, Any]] = []

    for idx in range(1, 501):
        hh_id = f"HH-{1000 + idx}"
        family_name = rng.choice(LAST_NAMES)
        village = VILLAGES[(idx - 1) % len(VILLAGES)]
        block = "Gajwel" if village in ("Kondapur", "Rampur", "Malkapur") else "Yadagirigutta"
        house_num = f"{rng.randint(1, 95)}/{rng.choice(['A', 'B', 'C', ''])}" .rstrip("/")
        days_since_visit = rng.randint(1, 45)
        last_visit = (today - timedelta(days=days_since_visit)).isoformat()

        members: List[Dict[str, Any]] = []
        pending_activities: List[str] = []
        hh_high_risk = False

        # Head / primary adult female
        f_age = rng.randint(20, 55)
        is_pregnant = idx % 7 == 0  # ~71 pregnant women across 500 families
        preg_week = rng.randint(8, 39) if is_pregnant else None
        f_high_risk = False
        f_risk_reason = None

        if is_pregnant:
            if idx % 21 == 0:
                f_high_risk = True
                f_risk_reason = f"BP 150/96 at week {preg_week}; anaemia (Hb 9.0)"
                pending_activities.append("High-risk ANC checkup due")
            elif preg_week and preg_week >= 34 and idx % 14 == 0:
                f_high_risk = True
                f_risk_reason = f"Previous caesarean; week {preg_week} delivery plan needed"
                pending_activities.append("Birth preparedness & PHC review due")
            else:
                pending_activities.append(f"ANC checkup due (week {preg_week})")

        f_chronic: List[str] = []
        if not is_pregnant and f_age >= 35 and idx % 5 == 0:
            f_chronic.append("Hypertension")
            if days_since_visit > 20:
                pending_activities.append("Monthly BP check due")

        members.append({
            "id": f"P-{1000 + idx}-1",
            "name": f"{rng.choice(FIRST_NAMES_F)} {family_name}",
            "age": f_age,
            "gender": "Female",
            "relation": "Head of family",
            "isPregnant": is_pregnant,
            "pregnancyWeek": preg_week,
            "chronicDiseases": f_chronic or None,
            "highRisk": f_high_risk,
            "riskReason": f_risk_reason,
            "lastVisit": last_visit,
        })
        if f_high_risk:
            hh_high_risk = True

        # Adult male / elder
        m_age = f_age + rng.randint(2, 12)
        m_chronic: List[str] = []
        if idx % 6 == 0:
            m_chronic.append("Diabetes")
            if days_since_visit > 21:
                pending_activities.append("Diabetes blood sugar follow-up due")
        elif idx % 9 == 0:
            m_chronic.append("Hypertension")
            if days_since_visit > 21:
                pending_activities.append("BP check for elder due")

        members.append({
            "id": f"P-{1000 + idx}-2",
            "name": f"{rng.choice(FIRST_NAMES_M)} {family_name}",
            "age": m_age,
            "gender": "Male",
            "relation": "Spouse",
            "chronicDiseases": m_chronic or None,
            "lastVisit": last_visit,
        })

        # Child / newborn in ~45% of households
        if idx % 2 == 0 or idx % 5 == 0:
            child_months = rng.choice([0, 1, 2, 3, 6, 9, 14, 18, 26, 36])
            c_high_risk = child_months <= 1 or (idx % 18 == 0)
            c_risk_reason = None
            if child_months <= 1:
                c_risk_reason = f"Newborn ({child_months * 30 + 5} days) — HBNC visit due"
                pending_activities.append("Newborn HBNC check due")
            elif idx % 18 == 0:
                c_risk_reason = "Weight-for-age below -2 SD (moderate underweight)"
                pending_activities.append("Growth monitoring overdue")
            elif child_months in (2, 3, 9, 14, 18):
                pending_activities.append(f"Immunisation due ({child_months}m schedule)")

            if c_high_risk:
                hh_high_risk = True

            members.append({
                "id": f"P-{1000 + idx}-3",
                "name": f"{rng.choice(FIRST_NAMES_M if idx % 2 == 0 else FIRST_NAMES_F)} {family_name}",
                "age": max(1, child_months // 12),
                "gender": "Male" if idx % 2 == 0 else "Female",
                "relation": "Child",
                "childAgeMonths": child_months,
                "highRisk": c_high_risk,
                "riskReason": c_risk_reason,
                "lastVisit": last_visit,
            })

        households.append({
            "id": hh_id,
            "familyName": family_name,
            "village": village,
            "block": block,
            "houseNumber": house_num,
            "highRisk": hh_high_risk,
            "lastVisit": last_visit,
            "pendingActivities": pending_activities,
            "members": members,
        })

    if output_path is not None:
        output_path.parent.mkdir(parents=True, exist_ok=True)
        output_path.write_text(json.dumps(households, indent=2), encoding="utf-8")

    return households


def load_or_create_register(data_dir: Optional[Path] = None) -> List[Dict[str, Any]]:
    if data_dir is None:
        data_dir = Path(__file__).resolve().parent.parent / "data"
    reg_path = data_dir / "households_500.json"
    if reg_path.exists():
        return json.loads(reg_path.read_text(encoding="utf-8"))
    return generate_500_households(reg_path)


def generate_daily_visits(households: List[Dict[str, Any]], limit: int = 20) -> List[Dict[str, Any]]:
    """Generate a prioritised daily visit list from the 500-family register."""
    visits: List[Dict[str, Any]] = []
    priority_rank = {"high": 0, "medium": 1, "low": 2}
    slots = ["08:30 AM", "09:15 AM", "10:00 AM", "10:45 AM", "11:30 AM", "12:15 PM", "02:00 PM", "03:00 PM", "04:00 PM"]

    for hh in households:
        for member in hh.get("members", []):
            visit_type = None
            priority = "low"
            notes = ""

            if member.get("isPregnant"):
                visit_type = "ANC Checkup"
                if member.get("highRisk") or (member.get("pregnancyWeek") or 0) >= 34:
                    priority = "high"
                    notes = member.get("riskReason") or f"Week {member.get('pregnancyWeek')} ANC review"
                else:
                    priority = "medium"
                    notes = f"Routine ANC week {member.get('pregnancyWeek')}"
            elif member.get("childAgeMonths") is not None:
                m = member["childAgeMonths"]
                if m <= 1:
                    visit_type = "Newborn Check"
                    priority = "high"
                    notes = member.get("riskReason") or "HBNC postnatal check"
                elif member.get("highRisk"):
                    visit_type = "Growth Monitoring"
                    priority = "high"
                    notes = member.get("riskReason") or "Malnutrition follow-up"
                elif m in (2, 3, 9, 14, 18):
                    visit_type = "Immunisation"
                    priority = "medium"
                    notes = f"Due for {m}-month immunisation"
            elif member.get("chronicDiseases"):
                diseases = member["chronicDiseases"]
                visit_type = "Diabetes Follow-up" if "Diabetes" in diseases else "BP Check"
                priority = "medium"
                notes = f"Monthly {', '.join(diseases)} follow-up"

            if visit_type:
                visits.append({
                    "id": f"V-{member['id']}",
                    "householdId": hh["id"],
                    "householdName": hh["familyName"],
                    "village": hh["village"],
                    "patientName": member["name"],
                    "type": visit_type,
                    "priority": priority,
                    "time": slots[len(visits) % len(slots)],
                    "completed": False,
                    "notes": notes,
                })

    visits.sort(key=lambda v: (priority_rank[v["priority"]], v["village"], v["patientName"]))
    return visits[:limit]
