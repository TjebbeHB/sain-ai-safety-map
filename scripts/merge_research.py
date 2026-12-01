#!/usr/bin/env python3
"""Merge raw research files (data/research/*.json) into the curated master file data/organizations.json.

Run once after new research arrives; afterwards edit data/organizations.json by hand and run build_data.py.
Duplicates across research files are merged (lists are unioned, scalars come from the file whose scope fits
the organisation best), partner names in relationships are resolved to organisation IDs, and partners outside
the Netherlands are kept as international links.

Usage: python3 scripts/merge_research.py [--out data/organizations.json]
"""
from __future__ import annotations

import argparse
import re
import glob
import json
import os
import sys
from datetime import datetime, timezone

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from common import (  # noqa: E402
    DOMAINS, PILLAR_KEYS, VALID_ACTOR_GROUPS, VALID_PILLARS, VALID_REL_TYPES, VALID_TYPES,
    domain_of, norm_name, slugify,
)

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))

SCOPE_OF_SUBTYPE = {
    "research_university": "universities", "research_institute": "universities", "research_centre": "universities",
    "ellis_unit": "universities", "university_of_applied_sciences": "hogescholen",
    "ministry": "government", "regulator": "government", "agency": "government", "advisory_council": "government",
    "parliament": "government", "international_org": "government", "funder": "government", "programme": "government",
    "think_tank": "civil_society", "ngo": "civil_society", "community": "civil_society", "student_group": "civil_society",
    "network": "civil_society", "company": "industry", "startup": "industry",
}

# Common short names and alternative spellings, so relationships written in different ways resolve to one node.
EXTRA_ALIASES = {
    "delft university of technology": ["tu delft", "tudelft", "technische universiteit delft"],
    "eindhoven university of technology": ["tu eindhoven", "tu e", "tue", "technische universiteit eindhoven"],
    "university of amsterdam": ["uva", "universiteit van amsterdam"],
    "vu amsterdam": ["vu", "vrije universiteit amsterdam", "vrije universiteit"],
    "utrecht university": ["uu", "universiteit utrecht"],
    "university of groningen": ["rug", "rijksuniversiteit groningen"],
    "leiden university": ["universiteit leiden", "leiden"],
    "erasmus university rotterdam": ["eur", "erasmus universiteit rotterdam", "erasmus university"],
    "radboud university": ["radboud universiteit", "radboud university nijmegen", "ru"],
    "university of twente": ["universiteit twente", "ut"],
    "tilburg university": ["universiteit van tilburg"],
    "maastricht university": ["universiteit maastricht", "um"],
    "wageningen university and research": ["wur", "wageningen university", "wageningen university research"],
    "open universiteit": ["open university of the netherlands", "ou"],
    "tno": ["netherlands organisation for applied scientific research", "nederlandse organisatie voor toegepast natuurwetenschappelijk onderzoek", "tno netherlands organisation for applied scientific research"],
    "cwi": ["centrum wiskunde and informatica", "centrum wiskunde informatica"],
    "dutch research council": ["nwo", "nederlandse organisatie voor wetenschappelijk onderzoek", "dutch research council nwo"],
    "autoriteit persoonsgegevens": ["ap", "dutch data protection authority", "dutch dpa"],
    "rijksinspectie digitale infrastructuur": ["rdi", "dutch authority for digital infrastructure"],
    "the hague university of applied sciences": ["de haagse hogeschool", "hhs", "haagse hogeschool"],
    "amsterdam university of applied sciences": ["hogeschool van amsterdam", "hva"],
    "hu university of applied sciences utrecht": ["hogeschool utrecht", "hu"],
    "rotterdam university of applied sciences": ["hogeschool rotterdam"],
    "fontys university of applied sciences": ["fontys", "fontys hogescholen"],
    "hague centre for strategic studies": ["hcss", "the hague centre for strategic studies"],
    "clingendael": ["netherlands institute of international relations clingendael", "clingendael institute"],
    "t m c asser instituut": ["asser institute", "tmc asser instituut", "t m c asser institute", "asser instituut"],
    "rathenau instituut": ["rathenau institute"],
    "safe ai netherlands": ["sain", "stichting safe ai netherlands"],
    "security delta": ["the hague security delta", "hsd", "security delta hsd"],
    "ai coalitie voor nederland": ["nl aic", "nlaic", "dutch ai coalition", "aic4nl", "ai coalition for the netherlands", "nederlandse ai coalitie", "ai coalitie 4 nl", "netherlands ai coalition", "ai coalition 4 nl"],
    "confederation of laboratories for artificial intelligence research in europe": ["claire", "cairne", "claire ai"],
    "jheronimus academy of data science": ["jads"],
    "netherlands forensic institute": ["nfi", "nederlands forensisch instituut"],
    "high tech campus eindhoven": ["high tech campus", "htce"],
    "ellis unit amsterdam": ["ellis amsterdam"],
    "ellis unit delft": ["ellis delft", "ellis unit tu delft"],
    "existential risk observatory": ["ero"],
    "pauseai netherlands": ["pauseai nl", "pause ai netherlands", "pauseai nederland"],
    "effective altruism netherlands": ["ea netherlands", "ea nl", "effectief altruisme nederland"],
    "royal netherlands standardization institute": ["nen", "nederlands normalisatie instituut", "stichting koninklijk nederlands normalisatie instituut"],
    "global commission on responsible artificial intelligence in the military domain": ["gc reaim", "global commission on reaim"],
    "ministry of economic affairs and climate policy": ["ministry of economic affairs", "ministerie van economische zaken", "ministerie van economische zaken en klimaat"],
    "sidn fonds": ["sidn fund", "sidnfonds"],
    "province of north brabant": ["province of noord brabant", "noord brabant"],
    "platform praktijkgericht ict onderzoek": ["prio lectorenplatform"],
    "nato diana accelerator gate brainport": ["the gate", "the gate brainport", "diana the gate", "gate"],
}


# International partners written in several ways: normalised-name prefix -> (display name, country)
INTERNATIONAL_CANONICAL = {
    "cen cenelec": ("CEN-CENELEC JTC 21 'Artificial Intelligence'", "EU"),
    "iso iec jtc 1 sc 42": ("ISO/IEC JTC 1/SC 42 Artificial Intelligence", "CH"),
    "european commission": ("European Commission", "EU"),
    "eu ai office": ("European AI Office", "EU"),
    "european ai office": ("European AI Office", "EU"),
}


def name_variants(name: str) -> list[str]:
    """The name itself, the name without a parenthetical part, and the parenthetical part (often an acronym)."""
    import re
    variants = [name]
    inner = re.findall(r"\(([^)]*)\)", name)
    outer = re.sub(r"\s*\([^)]*\)", "", name).strip()
    if outer and outer != name:
        variants.append(outer)
    variants += [i.strip() for i in inner if i.strip()]
    for sep in (" – ", " — ", " - ", ": "):
        if sep in name:
            variants += [part.strip() for part in name.split(sep) if len(part.strip()) > 2]
    return variants


def load_research(paths: list[str]) -> list[dict]:
    records = []
    for path in paths:
        with open(path, encoding="utf-8") as fh:
            data = json.load(fh)
        agent = data.get("agent") or os.path.splitext(os.path.basename(path))[0]
        for org in data.get("organizations", []):
            org["_agent"] = agent
            records.append(org)
        print(f"  {os.path.basename(path)}: {len(data.get('organizations', []))} organisations")
    return records


def clean_record(org: dict) -> dict:
    pillar = org.get("pillar") or ""
    pillar = PILLAR_KEYS.get(pillar, pillar)
    if pillar not in VALID_PILLARS:
        print(f"  ! unknown pillar {org.get('pillar')!r} for {org.get('name')}; using FieldBuilding")
        pillar = "FieldBuilding"
    org["pillar"] = pillar
    if org.get("actorGroup") not in VALID_ACTOR_GROUPS:
        print(f"  ! unknown actorGroup {org.get('actorGroup')!r} for {org.get('name')}")
        org["actorGroup"] = "Connectors"
    if org.get("type") not in VALID_TYPES:
        org["type"] = {"Knowledge": "research", "Government": "government", "Business": "corporate"}.get(org["actorGroup"], "ngo")
    org["domains"] = [d for d in (org.get("domains") or []) if d in DOMAINS]
    for key in ("departments", "flagshipProjects", "relationships", "sources"):
        org[key] = org.get(key) or []
    return org


def scope_rank(org: dict) -> int:
    """0 when the research file that produced this record is the one whose scope covers the organisation."""
    return 0 if SCOPE_OF_SUBTYPE.get(org.get("subtype") or "") == org.get("_agent") else 1


def richness(org: dict) -> int:
    return sum(1 for k, v in org.items() if v not in (None, "", [], {})) + len(org.get("relationships", []))


def merge_group(group: list[dict]) -> dict:
    group = sorted(group, key=lambda o: (scope_rank(o), -richness(o)))
    base = dict(group[0])
    for other in group[1:]:
        for key, value in other.items():
            if key.startswith("_"):
                continue
            if base.get(key) in (None, "", [], {}) and value not in (None, "", [], {}):
                base[key] = value
        # union lists
        for key, ident in (("departments", lambda d: norm_name(d.get("name", ""))),
                           ("flagshipProjects", lambda p: norm_name(p)),
                           ("sources", lambda u: u.rstrip("/")),
                           ("domains", lambda d: d)):
            seen = {ident(x) for x in base.get(key, [])}
            for item in other.get(key, []) or []:
                if ident(item) not in seen:
                    base.setdefault(key, []).append(item)
                    seen.add(ident(item))
        base["relationships"] = (base.get("relationships") or []) + (other.get("relationships") or [])
        if not base.get("chapterNote") and other.get("chapterNote"):
            base["chapterNote"] = other["chapterNote"]
    base["_mergedFrom"] = sorted({o["_agent"] for o in group})
    return base


def main() -> None:
    parser = argparse.ArgumentParser()
    parser.add_argument("--research", default=os.path.join(ROOT, "data", "research"))
    parser.add_argument("--out", default=os.path.join(ROOT, "data", "organizations.json"))
    args = parser.parse_args()

    paths = sorted(glob.glob(os.path.join(args.research, "*.json")))
    if not paths:
        sys.exit(f"No research files in {args.research}")
    print("Loading research files:")
    records = [clean_record(o) for o in load_research(paths)]

    # --- group duplicates (same normalised name/short name, or same specific web page) ---
    parent = list(range(len(records)))

    def find(i: int) -> int:
        while parent[i] != i:
            parent[i] = parent[parent[i]]
            i = parent[i]
        return i

    def union(i: int, j: int) -> None:
        parent[find(i)] = find(j)

    # Duplicates are found by name only (full name, short name, name without parenthetical part, and an
    # acronym in parentheses of 3+ letters). Web addresses are not used: chapters and units share pages.
    key_owner: dict[str, int] = {}
    for idx, org in enumerate(records):
        keys = set()
        for raw in [org.get("name", ""), org.get("shortName") or ""]:
            for variant in (raw, re.sub(r"\s*\([^)]*\)", "", raw).strip()):
                key = norm_name(variant)
                if key:
                    keys.add(key)
        for key in keys:
            if key in key_owner:
                union(idx, key_owner[key])
            else:
                key_owner[key] = idx

    groups: dict[int, list[dict]] = {}
    for idx, org in enumerate(records):
        groups.setdefault(find(idx), []).append(org)
    merged = [merge_group(g) for g in groups.values()]
    print(f"Merged {len(records)} records into {len(merged)} organisations")

    # --- stable IDs ---
    used: set[str] = set()
    for org in sorted(merged, key=lambda o: o["name"]):
        label = re.sub(r"\s*\([^)]*\)", "", org.get("shortName") or "").strip() or re.sub(r"\s*\([^)]*\)", "", org["name"]).strip()
        base = "SAIN-" + slugify(label)
        oid, n = base, 2
        while oid in used:
            oid, n = f"{base}-{n}", n + 1
        used.add(oid)
        org["id"] = oid

    # --- alias index for resolving partner names ---
    alias: dict[str, str] = {}

    def add_alias(name: str, oid: str) -> None:
        for variant in name_variants(name):
            key = norm_name(variant)
            if key and len(key) >= 2 and key not in alias:
                alias[key] = oid

    for org in merged:
        add_alias(org["name"], org["id"])
        if org.get("shortName"):
            add_alias(org["shortName"], org["id"])
    for canonical, extras in EXTRA_ALIASES.items():
        target = alias.get(canonical)
        if not target:
            continue
        for extra in extras:
            add_alias(extra, target)

    def resolve(name: str) -> str | None:
        for variant in name_variants(name):
            key = norm_name(variant)
            if key in alias:
                return alias[key]
            for alt in (key.replace("the ", "", 1), key.removesuffix(" netherlands"), key.removesuffix(" nl")):
                if alt in alias:
                    return alias[alt]
        return None

    # --- relationships ---
    edges: dict[tuple, dict] = {}
    international: dict[str, dict] = {}
    unresolved: dict[str, int] = {}

    def add_edge(a: str, b: str, rtype: str, description: str, source: str | None) -> None:
        if a == b:
            return
        key = (min(a, b), max(a, b), rtype)
        edge = edges.get(key)
        if edge is None:
            edges[key] = {"source": a, "target": b, "type": rtype, "descriptions": [description] if description else [],
                          "sources": [source] if source else []}
        else:
            if description and description not in edge["descriptions"]:
                edge["descriptions"].append(description)
            if source and source not in edge["sources"]:
                edge["sources"].append(source)

    for org in merged:
        for rel in org.get("relationships", []):
            rtype = rel.get("type") if rel.get("type") in VALID_REL_TYPES else "collaboration"
            partner = (rel.get("partner") or "").strip()
            if not partner:
                continue
            target = resolve(partner)
            country = (rel.get("partnerCountry") or "NL").upper()
            if target:
                add_edge(org["id"], target, rtype, rel.get("description") or "", rel.get("source"))
            elif country != "NL":
                ikey = norm_name(partner)
                for prefix, canonical in INTERNATIONAL_CANONICAL.items():
                    if ikey.startswith(prefix):
                        ikey, partner = prefix, canonical[0]
                        country = canonical[1]
                        break
                rec = international.setdefault(ikey, {"name": partner, "country": country, "links": []})
                rec["links"].append({"orgId": org["id"], "type": rtype, "description": rel.get("description") or "",
                                     "source": rel.get("source")})
            else:
                unresolved[partner] = unresolved.get(partner, 0) + 1
        parent_name = org.get("parentOrganization")
        if parent_name:
            target = resolve(parent_name)
            if target and target != org["id"]:
                add_edge(org["id"], target, "curated_organisation_relation", f"Part of {parent_name}", None)

    organizations = []
    for org in sorted(merged, key=lambda o: o["id"]):
        clean = {k: v for k, v in org.items() if not k.startswith("_") and k != "relationships"}
        clean["researchScopes"] = org["_mergedFrom"]
        organizations.append(clean)

    out = {
        "generatedAt": datetime.now(timezone.utc).isoformat(timespec="seconds"),
        "description": "Curated master list of AI-safety-related organisations in the Netherlands. Edit by hand, then run scripts/build_data.py.",
        "organizations": organizations,
        "relationships": sorted(edges.values(), key=lambda e: (e["source"], e["target"], e["type"])),
        "internationalPartners": sorted(international.values(), key=lambda p: (-len(p["links"]), p["name"])),
    }
    os.makedirs(os.path.dirname(args.out), exist_ok=True)
    with open(args.out, "w", encoding="utf-8") as fh:
        json.dump(out, fh, ensure_ascii=False, indent=1)
    print(f"Wrote {args.out}: {len(organizations)} organisations, {len(edges)} relationships, "
          f"{len(international)} international partners")
    if unresolved:
        print(f"Unresolved Dutch partner names ({len(unresolved)}), not linked:")
        for name, count in sorted(unresolved.items(), key=lambda kv: -kv[1]):
            print(f"  {count}x {name}")


if __name__ == "__main__":
    main()
