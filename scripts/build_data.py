#!/usr/bin/env python3
"""Compile data/organizations.json into the app's data files in public/data/.

Steps
  1. geocode each organisation: explicit coordinates > street address > city, using the PDOK Locatieserver
     (Dutch government geocoder, no API key); results are cached in data/geocode_cache.json
  2. assign each organisation to its SAIN chapter region (nearest chapter hub within 70 km)
  3. compute network metrics from the relationships (connections, degree and betweenness centrality)
  4. score strategic-partner tiers per chapter region; manual overrides in data/curation.json win
  5. write ecosystem.json, org_intelligence.json, semantic_index.json and statistics_summary.json

Usage: python3 scripts/build_data.py [--offline]   (--offline: use only cached coordinates)
"""
from __future__ import annotations

import argparse
import json
import math
import os
import sys
import time
import urllib.parse
import urllib.request
from collections import deque
from datetime import datetime, timezone

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from common import DOMAIN_CLUSTERS, DOMAIN_LABELS, DOMAINS, norm_name  # noqa: E402

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
DATA = os.path.join(ROOT, "data")
OUT = os.path.join(ROOT, "public", "data")
PDOK = "https://api.pdok.nl/bzk/locatieserver/search/v3_1/free"
USER_AGENT = "sain-ai-safety-map-builder/1.0"

# Keep in sync with src/lib/aiSafety.ts
CHAPTER_HUBS = {
    "denhaag-delft": [(4.3007, 52.0705), (4.3571, 52.0116)],
    "eindhoven": [(5.4697, 51.4416)],
    "amsterdam": [(4.9041, 52.3676)],
    "utrecht": [(5.1214, 52.0907)],
    "groningen": [(6.5665, 53.2194)],
}
CHAPTER_RADIUS_KM = 70
NATIONWIDE_CITIES = {"nationwide", "landelijk", "online", "national", "netherlands", "nederland"}
NATIONWIDE_POINT = (3.5, 52.02)  # the bubble at sea (see SEA_SPHERE_COORDS in MapView.tsx)
REGION_LABELS = {
    "denhaag-delft": "The Hague & Delft", "eindhoven": "Eindhoven", "amsterdam": "Amsterdam",
    "utrecht": "Utrecht", "groningen": "Groningen", "other": "Elsewhere in NL",
}

SUBTYPE_WEIGHT = {
    "research_university": 3.0, "university_of_applied_sciences": 3.0, "ellis_unit": 3.0, "research_centre": 2.6,
    "student_group": 3.0, "community": 2.6, "research_institute": 2.0, "think_tank": 2.2, "ngo": 1.6,
    "network": 1.6, "funder": 1.6, "programme": 1.2, "ministry": 1.6, "regulator": 1.6, "agency": 1.1,
    "advisory_council": 1.5, "international_org": 1.1, "parliament": 1.0, "company": 1.1, "startup": 1.2,
}
RELEVANCE_WEIGHT = {"high": 3.0, "medium": 2.0, "low": 1.0}
REGION_PILLAR_BONUS = {
    # The Hague is the policy capital; Eindhoven is the semiconductor / compute hub.
    "denhaag-delft": {"Governance": 0.8, "Regulation": 0.6, "Security": 0.6},
    "eindhoven": {"Compute": 0.8, "Trustworthy": 0.3},
}


# --------------------------------------------------------------------------------------------------------------
# Geocoding
# --------------------------------------------------------------------------------------------------------------

def osm_city_centre(city: str) -> dict | None:
    """City-centre point (the OSM place node) from Nominatim; PDOK only has municipality-area centroids."""
    params = {"q": f"{city}, Netherlands", "format": "jsonv2", "limit": "1", "featureType": "settlement"}
    url = f"https://nominatim.openstreetmap.org/search?{urllib.parse.urlencode(params)}"
    req = urllib.request.Request(url, headers={"User-Agent": USER_AGENT})
    with urllib.request.urlopen(req, timeout=20) as resp:
        docs = json.load(resp)
    if not docs:
        return None
    time.sleep(1.1)  # Nominatim usage policy: at most one request per second
    return {"lng": round(float(docs[0]["lon"]), 6), "lat": round(float(docs[0]["lat"]), 6),
            "match": docs[0].get("display_name"), "kind": "city"}


def pdok_lookup(query: str, kind: str) -> dict | None:
    if kind == "city":
        return osm_city_centre(query)
    fq = "type:adres" if kind == "address" else "type:woonplaats"
    params = {"q": query, "rows": "1", "fl": "centroide_ll,weergavenaam,type,score", "fq": fq}
    url = f"{PDOK}?{urllib.parse.urlencode(params)}"
    req = urllib.request.Request(url, headers={"User-Agent": USER_AGENT, "Accept": "application/json"})
    with urllib.request.urlopen(req, timeout=20) as resp:
        payload = json.load(resp)
    docs = payload.get("response", {}).get("docs", [])
    if not docs:
        return None
    doc = docs[0]
    point = doc.get("centroide_ll", "")
    if not point.startswith("POINT("):
        return None
    lng, lat = (float(x) for x in point[6:-1].split())
    return {"lng": round(lng, 6), "lat": round(lat, 6), "match": doc.get("weergavenaam"), "kind": kind}


CITY_QUERY_FIXES = {"the hague": "'s-Gravenhage", "den haag": "'s-Gravenhage", "the hague (den haag)": "'s-Gravenhage"}


def geocode(org: dict, cache: dict, offline: bool) -> dict | None:
    city = (org.get("city") or "").strip()
    address = (org.get("address") or "").strip()
    candidates = []
    if address:
        candidates.append(("address", address))
    if city:
        candidates.append(("city", CITY_QUERY_FIXES.get(city.lower(), city)))
    for kind, query in candidates:
        key = f"{kind}|{query}" if kind == "address" else f"citycentre|{query}"
        if key in cache:
            hit = cache[key]
        elif offline:
            continue
        else:
            try:
                hit = pdok_lookup(query, kind)
            except Exception as exc:  # network trouble: try the next candidate
                print(f"  ! geocode failed for {query!r}: {exc}")
                continue
            cache[key] = hit
            time.sleep(0.12)
        if hit:
            # sanity check: an address hit should mention the city (PDOK spells The Hague as 's-Gravenhage)
            if kind == "address" and city:
                wanted = norm_name(CITY_QUERY_FIXES.get(city.lower(), city))
                got = norm_name(hit.get("match") or "")
                if wanted and wanted.split()[0] not in got:
                    continue
            return hit
    return None


# --------------------------------------------------------------------------------------------------------------
# Geography & network
# --------------------------------------------------------------------------------------------------------------

def haversine_km(a: tuple, b: tuple) -> float:
    (lng1, lat1), (lng2, lat2) = a, b
    p1, p2 = math.radians(lat1), math.radians(lat2)
    dphi, dl = math.radians(lat2 - lat1), math.radians(lng2 - lng1)
    h = math.sin(dphi / 2) ** 2 + math.cos(p1) * math.cos(p2) * math.sin(dl / 2) ** 2
    return 2 * 6371 * math.asin(math.sqrt(h))


def chapter_region(lng: float, lat: float) -> str:
    best, best_d = "other", float("inf")
    for key, hubs in CHAPTER_HUBS.items():
        for hub in hubs:
            d = haversine_km((lng, lat), hub)
            if d < best_d:
                best, best_d = key, d
    return best if best_d <= CHAPTER_RADIUS_KM else "other"


def betweenness(nodes: list[str], adj: dict[str, set[str]]) -> dict[str, float]:
    """Brandes' algorithm for unweighted, undirected graphs; normalised to [0, 1]."""
    bc = dict.fromkeys(nodes, 0.0)
    for s in nodes:
        stack, pred = [], {v: [] for v in nodes}
        sigma, dist = dict.fromkeys(nodes, 0.0), dict.fromkeys(nodes, -1)
        sigma[s], dist[s] = 1.0, 0
        queue = deque([s])
        while queue:
            v = queue.popleft()
            stack.append(v)
            for w in adj[v]:
                if dist[w] < 0:
                    dist[w] = dist[v] + 1
                    queue.append(w)
                if dist[w] == dist[v] + 1:
                    sigma[w] += sigma[v]
                    pred[w].append(v)
        delta = dict.fromkeys(nodes, 0.0)
        while stack:
            w = stack.pop()
            for v in pred[w]:
                delta[v] += sigma[v] / sigma[w] * (1 + delta[w])
            if w != s:
                bc[w] += delta[w]
    n = len(nodes)
    scale = 1.0 / ((n - 1) * (n - 2)) if n > 2 else 1.0  # undirected: each pair counted twice
    return {v: round(bc[v] * scale, 6) for v in nodes}


def phase_of(org: dict) -> str:
    founded = org.get("founded") or 0
    if org.get("actorGroup") == "Government" or org.get("subtype") in (
        "research_university", "university_of_applied_sciences", "research_institute", "international_org"):
        return "public"
    if founded >= 2020:
        return "early"
    if founded >= 2010:
        return "growth"
    return "mature" if founded else "growth"


def archetype_of(org: dict) -> str:
    group, subtype = org.get("actorGroup"), org.get("subtype") or ""
    if group == "Knowledge":
        return "kennis_anker"
    if group == "Government":
        return "publieke_regisseur"
    if group == "Finance":
        return "financier_verbinder"
    if subtype in ("startup", "student_group", "community") or (org.get("founded") or 0) >= 2020:
        return "opkomende_scaleup"
    return "systeem_leider"


# --------------------------------------------------------------------------------------------------------------
# Main
# --------------------------------------------------------------------------------------------------------------

def main() -> None:
    parser = argparse.ArgumentParser()
    parser.add_argument("--offline", action="store_true", help="only use cached coordinates")
    args = parser.parse_args()

    master = json.load(open(os.path.join(DATA, "organizations.json"), encoding="utf-8"))
    curation_path = os.path.join(DATA, "curation.json")
    curation = json.load(open(curation_path, encoding="utf-8")) if os.path.exists(curation_path) else {}
    cache_path = os.path.join(DATA, "geocode_cache.json")
    cache = json.load(open(cache_path, encoding="utf-8")) if os.path.exists(cache_path) else {}

    excluded = set(curation.get("exclude", []))
    orgs = [o for o in master["organizations"] if o["id"] not in excluded]
    by_id = {o["id"]: o for o in orgs}
    for oid, fields in (curation.get("overrides") or {}).items():
        if oid in by_id:
            by_id[oid].update(fields)
        else:
            print(f"  ! override for unknown organisation {oid}")

    # 1. coordinates
    missing = []
    for org in orgs:
        override = (curation.get("coordinates") or {}).get(org["id"])
        if override:
            org["_lng"], org["_lat"], org["_geo"] = override[0], override[1], "manual"
            continue
        if isinstance(org.get("lat"), (int, float)) and isinstance(org.get("lng"), (int, float)):
            org["_lng"], org["_lat"], org["_geo"] = org["lng"], org["lat"], "manual"
            continue
        city_value = (org.get("city") or "").strip()
        if not city_value or city_value.lower() in NATIONWIDE_CITIES:
            # no fixed location: shown in the "nationwide" bubble at sea, not on the map
            org["city"] = "Nationwide"
            org["_lng"], org["_lat"], org["_geo"] = NATIONWIDE_POINT[0], NATIONWIDE_POINT[1], "nationwide"
            continue
        hit = geocode(org, cache, args.offline)
        if hit:
            org["_lng"], org["_lat"], org["_geo"] = hit["lng"], hit["lat"], hit["kind"]
        else:
            missing.append(org)
    # Organisations known only at city level share the city centroid; spread them on a small golden-angle
    # spiral (about 250 m steps, at most ~1.5 km) so they can be told apart, and mark them approximate.
    by_point: dict[tuple, list[dict]] = {}
    for org in orgs:
        if org.get("_geo") == "city":
            by_point.setdefault((org["_lng"], org["_lat"]), []).append(org)
    for (lng0, lat0), group in by_point.items():
        group.sort(key=lambda o: o["id"])
        for i, org in enumerate(group):
            if len(group) == 1:
                break
            r_km = 0.25 * math.sqrt(i + 1)
            angle = i * 2.399963  # golden angle
            org["_lat"] = round(lat0 + (r_km / 111.32) * math.cos(angle), 6)
            org["_lng"] = round(lng0 + (r_km / (111.32 * math.cos(math.radians(lat0)))) * math.sin(angle), 6)
    with open(cache_path, "w", encoding="utf-8") as fh:
        json.dump(cache, fh, ensure_ascii=False, indent=1, sort_keys=True)
    if missing:
        print(f"Dropped {len(missing)} organisations without coordinates:")
        for org in missing:
            print(f"  - {org['id']} ({org.get('city')!r}, {org.get('address')!r})")
        for org in missing:
            by_id.pop(org["id"], None)
        orgs = [o for o in orgs if o["id"] in by_id]

    # 2. relationships (internal) + network metrics
    rels = [r for r in master.get("relationships", []) if r["source"] in by_id and r["target"] in by_id]
    rels += [r for r in curation.get("extraRelationships", []) if r["source"] in by_id and r["target"] in by_id]
    adj: dict[str, set[str]] = {o["id"]: set() for o in orgs}
    for r in rels:
        adj[r["source"]].add(r["target"])
        adj[r["target"]].add(r["source"])
    bc = betweenness(list(adj), adj)
    n = max(len(orgs) - 1, 1)

    intl_by_org: dict[str, list[dict]] = {}
    for partner in master.get("internationalPartners", []):
        for link in partner["links"]:
            if link["orgId"] in by_id:
                intl_by_org.setdefault(link["orgId"], []).append({**link, "partner": partner["name"], "country": partner["country"]})

    # 3. regions + tier scores
    tier_overrides = curation.get("tiers", {})
    note_overrides = curation.get("chapterNotes", {})
    for org in orgs:
        org["_region"] = "other" if org.get("_geo") == "nationwide" else chapter_region(org["_lng"], org["_lat"])
        degree = len(adj[org["id"]])
        score = RELEVANCE_WEIGHT.get(org.get("aiSafetyRelevance") or "medium", 2.0) * 2
        score += SUBTYPE_WEIGHT.get(org.get("subtype") or "", 1.0)
        score += 1.5 if (note_overrides.get(org["id"]) or org.get("chapterNote")) else 0
        score += min(degree, 8) * 0.25
        score += REGION_PILLAR_BONUS.get(org["_region"], {}).get(org.get("pillar"), 0)
        if org.get("parentOrganization"):
            score -= 0.4  # the host institution usually carries the relationship
        org["_score"] = round(score, 3)

    for region in CHAPTER_HUBS:
        members = sorted((o for o in orgs if o["_region"] == region), key=lambda o: -o["_score"])
        n1 = min(10, max(3, round(0.2 * len(members))))
        n2 = min(15, max(3, round(0.3 * len(members))))
        for rank, org in enumerate(members):
            org["_tier"] = 1 if rank < n1 else 2 if rank < n1 + n2 else 3
    # Regions curated by hand: tiers come only from data/curation.json, everything else there is tier 3.
    curated_regions = set(curation.get("curatedRegions", []))
    for org in orgs:
        if org["_region"] in curated_regions:
            org["_tier"] = 3
        if org["id"] in tier_overrides:
            org["_tier"] = tier_overrides[org["id"]]
        if org.get("subtype") == "community" and org["id"].startswith("SAIN-SAIN"):
            org["_tier"] = None  # SAIN itself and its chapters are not partners of a chapter
        org.setdefault("_tier", None)

    # 4. ecosystem.json
    out_orgs = []
    for org in sorted(orgs, key=lambda o: o["name"]):
        oid = org["id"]
        degree = len(adj[oid])
        out_orgs.append({
            "id": oid,
            "name": org["name"],
            "shortName": org.get("shortName"),
            "type": org["type"],
            "subtype": org.get("subtype"),
            "pillar": org["pillar"],
            "actorGroup": org["actorGroup"],
            "phase": phase_of(org),
            "parentOrganization": org.get("parentOrganization"),
            "domains": org.get("domains", []),
            "aiSafetyRelevance": org.get("aiSafetyRelevance"),
            "location": {"lat": org["_lat"], "lng": org["_lng"], "city": org.get("city") or "", "address": org.get("address"),
                         "approximate": org.get("_geo") in ("city", "nationwide")},
            "city": org.get("city") or "",
            "website": org.get("website"),
            "description": org.get("description"),
            "founded": org.get("founded"),
            "sizeBand": org.get("sizeBand") or "unknown",
            "departments": org.get("departments", []),
            "flagshipProjects": org.get("flagshipProjects", []),
            "chapterRegion": org["_region"],
            "chapterTier": org["_tier"],
            "chapterNote": note_overrides.get(oid) or org.get("chapterNote"),
            "sources": org.get("sources", []),
            "connectionCount": degree,
            "degreeCentrality": round(degree / n, 6),
            "betweennessCentrality": bc.get(oid, 0.0),
            "isEmergingActor": (org.get("founded") or 0) >= 2021,
            "fteMin": 0,
            "ftePrediction": None,
            "fteEnergyEstimate": 0,
            "totalEmployees": None,
        })

    out_rels = []
    for idx, r in enumerate(sorted(rels, key=lambda r: (r["source"], r["target"], r["type"])), start=1):
        descs = [d for d in r.get("descriptions", []) if d] or ([r["description"]] if r.get("description") else [])
        out_rels.append({
            "id": f"REL-{idx:04d}",
            "sourceId": r["source"],
            "targetId": r["target"],
            "type": r["type"],
            "strength": float(max(1, len(descs))),
            "projectCount": max(1, len(descs)),
            "isIntraZH": True,
            "sourceSet": "SAIN research (public sources, 2026)",
            "description": " | ".join(descs),
            "sharedProjectsList": descs,
            "sources": r.get("sources", []),
        })

    now = datetime.now(timezone.utc).isoformat(timespec="seconds")
    ecosystem = {
        "organizations": out_orgs,
        "people": [],
        "relationships": out_rels,
        "metadata": {
            "generatedAt": now,
            "sourceVersion": "sain-ai-safety-map-1.0",
            "currentOrganizationCount": len(out_orgs),
            "currentPeopleCount": 0,
            "currentRelationshipCount": len(out_rels),
            "notes": "AI-safety-related organisations in the Netherlands, compiled by SAIN from public sources. No personal data.",
            "publicEdition": True,
        },
    }

    # 5. org_intelligence.json (facts used by dossiers / reports)
    intelligence = {"generatedAt": now, "sourceVersion": "sain-ai-safety-map-1.0", "orgCount": len(out_orgs), "orgs": {}}
    for o in out_orgs:
        facts = [{"label": "SAIN chapter region", "value": REGION_LABELS[o["chapterRegion"]]}]
        if o["domains"]:
            facts.append({"label": "AI-safety domains", "value": ", ".join(DOMAIN_LABELS.get(d, d) for d in o["domains"])})
        if o.get("parentOrganization"):
            facts.append({"label": "Part of", "value": o["parentOrganization"]})
        intelligence["orgs"][o["id"]] = {
            "sizeBand": o["sizeBand"],
            "addressZh": o["location"].get("address") or None,
            "statusInEcosystem": f"{REGION_LABELS[o['chapterRegion']]} region",
            "extraFacts": facts,
        }

    # 6. semantic_index.json (matchmaking)
    profiles = {}
    for o in out_orgs:
        top = [[d, max(40, 100 - 15 * i)] for i, d in enumerate(o["domains"])]
        dept_names = [d.get("name") for d in o["departments"] if d.get("name")]
        projects = o["flagshipProjects"]
        profiles[o["id"]] = {
            "topDomains": top,
            "actorGroup": o["actorGroup"],
            "archetype": archetype_of(o),
            "isEmergingActor": o["isEmergingActor"],
            "hasRichEvidence": bool(dept_names or projects),
            "bestDepartmentByDomain": {d: dept_names[i % len(dept_names)] for i, d in enumerate(o["domains"])} if dept_names else {},
            "bestProjectByDomain": {d: projects[i % len(projects)] for i, d in enumerate(o["domains"])} if projects else {},
        }
    semantic = {
        "version": "sain-1.0",
        "domains": DOMAINS,
        "domainLabels": DOMAIN_LABELS,
        "domainClusters": DOMAIN_CLUSTERS,
        "orgProfiles": profiles,
        "profiles": profiles,
    }

    # 7. statistics_summary.json
    org_by_id = {o["id"]: o for o in out_orgs}
    edge_count: dict[str, list[tuple[str, int, str]]] = {o["id"]: [] for o in out_orgs}
    for r in out_rels:
        edge_count[r["sourceId"]].append((r["targetId"], r["projectCount"], r["description"]))
        edge_count[r["targetId"]].append((r["sourceId"], r["projectCount"], r["description"]))
    total_collabs = sum(r["projectCount"] for r in out_rels) + sum(len(v) for v in intl_by_org.values())
    items = []
    for o in out_orgs:
        nl_edges = edge_count[o["id"]]
        intl = intl_by_org.get(o["id"], [])
        total = sum(c for _, c, _ in nl_edges) + len(intl)
        if total == 0:
            continue
        partners = sorted(nl_edges, key=lambda e: -e[1])
        items.append({
            "name": o["name"],
            "displayName": o.get("shortName") or o["name"],
            "location": o["city"],
            "type": o.get("subtype") or o["type"],
            "pillar": o["pillar"],
            "country": "Netherlands",
            "countryFlag": "🇳🇱",
            "totalCollaborations": total,
            "networkShare": round(total / max(total_collabs, 1), 4),
            "uniqueEdges": len(nl_edges) + len({l["partner"] for l in intl}),
            "strongCollaborations": sum(1 for _, c, _ in nl_edges if c >= 2),
            "collaborationsInsideZh": sum(c for _, c, _ in nl_edges),
            "collaborationsOutsideZh": len(intl),
            "insideZhPercentage": round(100 * sum(c for _, c, _ in nl_edges) / total, 1),
            "outsideZhPercentage": round(100 * len(intl) / total, 1),
            "isExternalPartner": False,
            "focus": o.get("description"),
            "zhPartners": ", ".join(org_by_id[p]["name"] for p, _, _ in partners[:6]),
            "intlPartners": ", ".join(sorted({l["partner"] for l in intl})[:6]),
            "projects": "; ".join(o["flagshipProjects"][:2]),
            "matchedOrgId": o["id"],
            "zhPartnerConnections": [
                {"partnerOrgId": p, "partnerName": org_by_id[p]["name"], "projectCount": c, "projectTitles": d}
                for p, c, d in partners
            ],
        })
    items.sort(key=lambda it: (-it["totalCollaborations"], -it["uniqueEdges"], it["name"]))
    for rank, it in enumerate(items, start=1):
        it["rank"] = rank

    flags = {"BE": "🇧🇪", "DE": "🇩🇪", "FR": "🇫🇷", "GB": "🇬🇧", "UK": "🇬🇧", "US": "🇺🇸", "EU": "🇪🇺", "CH": "🇨🇭",
             "SE": "🇸🇪", "DK": "🇩🇰", "IT": "🇮🇹", "ES": "🇪🇸", "AT": "🇦🇹", "IE": "🇮🇪", "FI": "🇫🇮", "NO": "🇳🇴",
             "PL": "🇵🇱", "PT": "🇵🇹", "CA": "🇨🇦", "INT": "🌐"}
    partners_out = []
    for p in master.get("internationalPartners", []):
        links = [l for l in p["links"] if l["orgId"] in org_by_id]
        if not links:
            continue
        nl_orgs = {}
        for l in links:
            nl_orgs[l["orgId"]] = nl_orgs.get(l["orgId"], 0) + 1
        name_l = p["name"].lower()
        category = "research" if any(k in name_l for k in ("univers", "institut", "ellis", "lab", "college", "academy")) else \
            "public" if any(k in name_l for k in ("commission", "office", "council", "ministry", "agency", "un ", "united nations", "oecd", "nato", "parliament")) else "industry"
        count = len(nl_orgs)
        partners_out.append({
            "id": "INT-" + norm_name(p["name"]).replace(" ", "-")[:40],
            "name": p["name"],
            "displayName": p["name"],
            "city": "",
            "country": p["country"],
            "countryFlag": flags.get(p["country"], "🌐"),
            "category": category,
            "zhConnectionsCount": count,
            "totalProjectsCount": len(links),
            "relationshipStrength": "zeer_sterk" if count >= 4 else "sterk" if count >= 2 else "actief",
            "topZhPartners": [{"name": org_by_id[oid]["name"], "projectCount": c, "orgId": oid, "matchedOrgId": oid}
                              for oid, c in sorted(nl_orgs.items(), key=lambda kv: -kv[1])[:6]],
            "sampleTitles": [l["description"] for l in links if l.get("description")][:3],
            "sources": sorted({l["source"] for l in links if l.get("source")})[:5],
        })
    statistics = {
        "meta": {"totalOrganisations": len(out_orgs), "referenceYear": 2026, "generatedAt": now},
        "topCollaborations": {
            "tableTitle": "Top collaborations",
            "totalNetworkCollaborations": total_collabs,
            "totalNetworkEdges": len(out_rels),
            "items": items[:150],
        },
        "internationalPartners": {
            "totalUniquePartners": len(partners_out),
            "totalCollaborativeEdges": sum(p["totalProjectsCount"] for p in partners_out),
            "totalSharedProjects": sum(p["totalProjectsCount"] for p in partners_out),
            "partners": partners_out,
        },
    }

    os.makedirs(OUT, exist_ok=True)
    for name, payload in (("ecosystem.json", ecosystem), ("org_intelligence.json", intelligence),
                          ("semantic_index.json", semantic), ("statistics_summary.json", statistics)):
        with open(os.path.join(OUT, name), "w", encoding="utf-8") as fh:
            json.dump(payload, fh, ensure_ascii=False, separators=(",", ":"))
    print(f"Wrote {len(out_orgs)} organisations, {len(out_rels)} relationships, "
          f"{len(partners_out)} international partners to {OUT}")
    for region in list(CHAPTER_HUBS) + ["other"]:
        members = [o for o in out_orgs if o["chapterRegion"] == region]
        t1 = sum(1 for o in members if o["chapterTier"] == 1)
        print(f"  {REGION_LABELS[region]:<18} {len(members):>4} organisations, {t1} core partners")


if __name__ == "__main__":
    main()
