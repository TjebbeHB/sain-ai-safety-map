#!/usr/bin/env python3
"""Write docs/strategic-collaborators.md: ranked collaborators per SAIN chapter region.

Reads the compiled public/data/ecosystem.json (run build_data.py first). The two new chapters (The Hague & Delft,
Eindhoven) are listed in full; the active chapters get their core partners only.

Usage: python3 scripts/export_partners.py
"""
from __future__ import annotations

import json
import os
from datetime import date

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
ECOSYSTEM = os.path.join(ROOT, "public", "data", "ecosystem.json")
OUT = os.path.join(ROOT, "docs", "strategic-collaborators.md")

REGIONS = [
    ("denhaag-delft", "The Hague & Delft", True),
    ("eindhoven", "Eindhoven", True),
    ("amsterdam", "Amsterdam", False),
    ("utrecht", "Utrecht", False),
    ("groningen", "Groningen", False),
]
TIER_LABEL = {1: "Core partner", 2: "Strong partner", 3: "Relevant contact"}
SUBTYPE_LABEL = {
    "research_university": "Research university", "university_of_applied_sciences": "University of applied sciences (hogeschool)",
    "research_institute": "Research institute", "research_centre": "Research centre / lab", "ellis_unit": "ELLIS unit",
    "ministry": "Ministry", "regulator": "Regulator", "agency": "Government agency", "advisory_council": "Advisory council",
    "parliament": "Parliament", "international_org": "International organisation", "think_tank": "Think tank",
    "ngo": "Non-profit", "community": "Community", "student_group": "Student group", "network": "Network",
    "company": "Company", "startup": "Startup", "funder": "Funder", "programme": "Programme",
}
PILLAR_LABEL = {
    "Alignment": "Alignment & Interpretability", "Trustworthy": "Trustworthy & Robust AI", "Security": "AI Security & Defence",
    "Evaluation": "Evaluation, Audit & Standards", "Governance": "Governance, Policy & Law", "Regulation": "Regulation & Oversight",
    "Ethics": "Ethics & Society", "Compute": "Compute & Infrastructure", "FieldBuilding": "Field-building & Education",
    "Advocacy": "Advocacy & Existential Risk", "Funding": "Funding & Programmes",
}


# Short, hand-written starting points for the two new chapters (based on the ranked lists below).
WHERE_TO_START = {
    "denhaag-delft": [
        "**ELLIS Unit Delft**: propose the model SAIN Amsterdam already has with ELLIS Unit Amsterdam (seminar access, "
        "course support, PhD-level supervisors for Project Hub research).",
        "**Students and rooms**: TU Delft (with its Centre for Meaningful Human Control and Digital Ethics Centre) for the "
        "technical track; The Hague University of Applied Sciences (campuses in The Hague and Delft) and Leiden University's "
        "Campus The Hague for the governance track.",
        "**People who are already there**: the Delft AI Safety Initiative (revive or absorb rather than duplicate), EA Delft "
        "and The Hague Effective Altruism (SAIN was a listed partner of its October 2026 Hague Policy Hackathon).",
        "**Governance track**: HCSS, the Ministry of Economic Affairs (AI policy, the AI safety institute exploration) and the "
        "Dutch Data Protection Authority (AI Act supervision) for speakers; TNO for evaluation and GPT-NL.",
    ],
    "eindhoven": [
        "**TU/e Center for Safe AI** (safeai.nl, set up in 2026): the closest technical AI-safety partner in Eindhoven; propose "
        "the ELLIS model (seminars, course support, supervisors for Project Hub research).",
        "**Students and rooms**: TU Eindhoven (with ECPAI for the ethics/governance side) and Fontys ICT and its Centre of "
        "Expertise AI for Society for the hogeschool side.",
        "**People who are already there**: EA Eindhoven (active, with an EA and AI-safety social on 1 December 2026) and "
        "the Eindhoven AI Safety Team (check whether it is still active).",
        "**Eindhoven's own angle**: compute governance and AI hardware with ASML, NXP and the AI Innovation Center on "
        "High Tech Campus.",
        "**Brabant**: the Tilburg AI Safety Initiative, Tilburg University (TILT) and JADS for a shared governance track.",
    ],
}


def md_escape(text: str) -> str:
    return (text or "").replace("|", "\\|").replace("\n", " ").strip()


def main() -> None:
    data = json.load(open(ECOSYSTEM, encoding="utf-8"))
    orgs = data["organizations"]
    lines = [
        "# Strategic collaborators per SAIN chapter",
        "",
        f"_Generated {date.today().isoformat()} from the AI Safety Map dataset ({len(orgs)} organisations, "
        f"{len(data['relationships'])} recorded ties). Public sources only; organisation level, no personal data._",
        "",
        "**How to read this.** Every organisation belongs to the region of the nearest SAIN chapter city within 70 km "
        "(The Hague and Delft count as one region). Within a region, organisations are ranked into three tiers: "
        "**core partners** (start here), **strong partners** and **relevant contacts**. The ranking combines AI-safety "
        "relevance, the kind of organisation (universities, universities of applied sciences, ELLIS units and student groups "
        "weigh most for a chapter), concrete collaboration ideas and network position, and was then reviewed by hand "
        "(overrides live in `data/curation.json`). The same ranking is in the app under *Statistics → Strategic partners*.",
        "",
    ]
    for key, label, full in REGIONS:
        members = [o for o in orgs if o.get("chapterRegion") == key]
        members.sort(key=lambda o: (o.get("chapterTier") or 4, -(o.get("connectionCount") or 0), o["name"]))
        if not members:
            continue
        lines += [f"## {label}", ""]
        uas = [o for o in members if o.get("subtype") == "university_of_applied_sciences"]
        unis = [o for o in members if o.get("subtype") == "research_university"]
        lines.append(f"{len(members)} organisations in this region, of which {len(unis)} research universities and "
                     f"{len(uas)} universities of applied sciences.")
        lines.append("")
        if full:
            lines.append("- **Research universities:** " + ", ".join(o["name"] for o in unis))
            lines.append("- **Universities of applied sciences (hogescholen):** " + ", ".join(o["name"] for o in uas))
            lines.append("")
            if key in WHERE_TO_START:
                lines += ["**Where to start**", ""] + [f"- {item}" for item in WHERE_TO_START[key]] + [""]
        tiers = (1, 2, 3) if full else (1,)
        for tier in tiers:
            group = [o for o in members if (o.get("chapterTier") or 3) == tier]
            if not group:
                continue
            lines += [f"### {TIER_LABEL[tier]}s ({len(group)})", ""]
            lines.append("| Organisation | Type | City | Pillar | Why / how to work together |")
            lines.append("|---|---|---|---|---|")
            for o in group:
                short = o.get("shortName") or ""
                show_full = bool(short) and short.lower() not in o["name"].lower()
                name = short if show_full else o["name"]
                link = f"[{md_escape(name)}]({o['website']})" if o.get("website") else md_escape(name)
                if show_full:
                    link += f" ({md_escape(o['name'])})"
                why = o.get("chapterNote") or o.get("description") or ""
                lines.append(
                    f"| {link} | {SUBTYPE_LABEL.get(o.get('subtype') or '', o.get('type', ''))} | {md_escape(o.get('city', ''))} | "
                    f"{PILLAR_LABEL.get(o['pillar'], o['pillar'])} | {md_escape(why)} |"
                )
            lines.append("")
    os.makedirs(os.path.dirname(OUT), exist_ok=True)
    with open(OUT, "w", encoding="utf-8") as fh:
        fh.write("\n".join(lines))
    print(f"Wrote {OUT}")


if __name__ == "__main__":
    main()
