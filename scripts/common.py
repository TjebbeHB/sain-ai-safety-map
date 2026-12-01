"""Shared helpers for the SAIN AI-safety map data scripts (Python 3 standard library only)."""
from __future__ import annotations

import re
import unicodedata

PILLAR_KEYS = {
    "Alignment & Interpretability": "Alignment",
    "Trustworthy & Robust AI": "Trustworthy",
    "AI Security & Defence": "Security",
    "AI Security & Defense": "Security",
    "Evaluation, Audit & Standards": "Evaluation",
    "Governance, Policy & Law": "Governance",
    "Regulation & Oversight": "Regulation",
    "Ethics & Society": "Ethics",
    "Compute & Infrastructure": "Compute",
    "Field-building & Education": "FieldBuilding",
    "Field-Building & Education": "FieldBuilding",
    "Advocacy & Existential Risk": "Advocacy",
    "Funding & Programmes": "Funding",
    "Funding & Programs": "Funding",
}
VALID_PILLARS = sorted(set(PILLAR_KEYS.values()))

DOMAINS = [
    "ALIGNMENT", "INTERPRETABILITY", "ROBUSTNESS", "FORMAL_VERIFICATION", "EVALUATIONS", "AI_SECURITY",
    "MULTI_AGENT", "FOUNDATION_MODELS", "HUMAN_AI_INTERACTION", "AI_GOVERNANCE", "AI_ACT",
    "INTERNATIONAL_GOVERNANCE", "MILITARY_AI", "COMPUTE_GOVERNANCE", "STANDARDS_AUDITING",
    "PUBLIC_SECTOR_ALGORITHMS", "PRIVACY_DATA", "AI_ETHICS", "FAIRNESS", "HUMAN_RIGHTS", "DISINFORMATION",
    "EDUCATION", "FIELD_BUILDING", "ADVOCACY", "EXISTENTIAL_RISK", "FUNDING", "COMPUTE_INFRA",
    "SEMICONDUCTORS", "HEALTH_AI", "CYBERSECURITY",
]

DOMAIN_LABELS = {
    "ALIGNMENT": "Alignment", "INTERPRETABILITY": "Interpretability & explainability", "ROBUSTNESS": "Robustness",
    "FORMAL_VERIFICATION": "Formal verification", "EVALUATIONS": "Evaluations & testing", "AI_SECURITY": "AI security",
    "MULTI_AGENT": "Multi-agent systems", "FOUNDATION_MODELS": "Foundation models & LLMs",
    "HUMAN_AI_INTERACTION": "Human–AI interaction", "AI_GOVERNANCE": "AI governance", "AI_ACT": "EU AI Act",
    "INTERNATIONAL_GOVERNANCE": "International governance", "MILITARY_AI": "Military AI",
    "COMPUTE_GOVERNANCE": "Compute governance", "STANDARDS_AUDITING": "Standards & auditing",
    "PUBLIC_SECTOR_ALGORITHMS": "Public-sector algorithms", "PRIVACY_DATA": "Privacy & data protection",
    "AI_ETHICS": "AI ethics", "FAIRNESS": "Fairness & bias", "HUMAN_RIGHTS": "Human rights & democracy",
    "DISINFORMATION": "Disinformation", "EDUCATION": "Education & training", "FIELD_BUILDING": "Field-building & community",
    "ADVOCACY": "Advocacy & public awareness", "EXISTENTIAL_RISK": "Existential & catastrophic risk", "FUNDING": "Funding",
    "COMPUTE_INFRA": "Compute infrastructure", "SEMICONDUCTORS": "Semiconductors", "HEALTH_AI": "AI in health",
    "CYBERSECURITY": "Cybersecurity",
}

DOMAIN_CLUSTERS = {
    **{d: "Technical safety" for d in ["ALIGNMENT", "INTERPRETABILITY", "ROBUSTNESS", "FORMAL_VERIFICATION", "EVALUATIONS",
                                        "AI_SECURITY", "MULTI_AGENT", "FOUNDATION_MODELS", "HUMAN_AI_INTERACTION", "CYBERSECURITY"]},
    **{d: "Governance & policy" for d in ["AI_GOVERNANCE", "AI_ACT", "INTERNATIONAL_GOVERNANCE", "MILITARY_AI",
                                           "COMPUTE_GOVERNANCE", "STANDARDS_AUDITING", "PUBLIC_SECTOR_ALGORITHMS", "PRIVACY_DATA"]},
    **{d: "Society & ethics" for d in ["AI_ETHICS", "FAIRNESS", "HUMAN_RIGHTS", "DISINFORMATION", "HEALTH_AI"]},
    **{d: "Ecosystem & capacity" for d in ["EDUCATION", "FIELD_BUILDING", "ADVOCACY", "EXISTENTIAL_RISK", "FUNDING",
                                            "COMPUTE_INFRA", "SEMICONDUCTORS"]},
}

VALID_TYPES = {"research", "government", "ngo", "corporate", "startup", "scaleup", "cooperative"}
VALID_ACTOR_GROUPS = {"Knowledge", "Government", "Connectors", "Business", "Finance"}
VALID_REL_TYPES = {"collaboration", "subsidy_consortium", "curated_organisation_relation", "spinoff", "shared_board", "co_publication"}

LEGAL_SUFFIXES = re.compile(
    r"\b(b\.?v\.?|n\.?v\.?|stichting|foundation|vereniging|association|inc\.?|ltd\.?|gmbh|s\.?a\.?|the)\b", re.I
)


def strip_accents(text: str) -> str:
    return "".join(c for c in unicodedata.normalize("NFKD", text) if not unicodedata.combining(c))


def norm_name(name: str) -> str:
    """Normalise an organisation name for matching: lowercase, no accents, punctuation or legal suffixes."""
    if not name:
        return ""
    text = strip_accents(name).lower()
    text = text.replace("&", " and ")
    text = re.sub(r"\(([^)]*)\)", r" \1 ", text)
    text = LEGAL_SUFFIXES.sub(" ", text)
    text = re.sub(r"[^a-z0-9]+", " ", text)
    return re.sub(r"\s+", " ", text).strip()


def slugify(name: str) -> str:
    text = strip_accents(name).upper()
    text = re.sub(r"[^A-Z0-9]+", "-", text).strip("-")
    return text[:48] or "ORG"


def domain_of(url: str | None) -> str:
    if not url:
        return ""
    m = re.match(r"^(?:https?://)?(?:www\.)?([^/:?#]+)", url.strip(), re.I)
    return (m.group(1).lower() if m else "").strip()
