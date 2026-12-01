import type {
  Organization,
  OrganizationPhase,
  OrganizationType,
} from "../types/ecosystem";
import { getOrganizationMetrics } from "./domUtils";

/**
 * Known alias dictionary mapping formal CORDIS/RVO legal names, abbreviations,
 * and English/Dutch variants to their canonical Organization ID in ecosystem.json.
 */
export const KNOWN_ORG_ALIASES: Record<string, string> = {
  // The SAIN dataset resolves names through each organisation's name and shortName (see buildOrgLookupMaps).
};

/**
 * Twin organization IDs in ecosystem.json that represent the same real-world entity
 * (e.g. one entry holds the CORDIS relationships and another holds the LinkedIn people).
 */
const TWIN_ORG_GROUPS: string[][] = [
  ["ECO-DUTCHMARINEENERGYCENTRE", "ECO-DUTCHMARINEENERGYCENTREDMEC"],
  ["ECO-VSL", "NK-0021"],
  ["ECO-RIJKSDIENSTVOORONDERNEMENDNEDERLAND", "NK-3150"],
  ["ECO-DAMENSHIPYARDS", "ECO-DAMENOFFSHOREENSPECVESSELS", "ECO-DAMENOFFSHOREENSPECIALIZEDVESSELS"],
  ["ECO-ERASMUSUNIVERSITYROTTERDAM", "NK-3142", "NK-0426"],
];

/**
 * Clean trailing count/project annotations such as "TU Delft (50x)" or "TNO (17 pr)".
 */
export function stripPartnerAnnotations(rawName: string): string {
  if (!rawName) return "";
  return rawName
    .replace(/\s*\(\d+[^)]*\)\s*$/g, "")
    .replace(/^\d+\s*pr\)\s*/i, "")
    .trim();
}

/**
 * Normalize an organization name by stripping legal suffixes, punctuation, and noise words.
 */
export function normalizeOrgName(name: string): string {
  if (!name) return "";
  return stripPartnerAnnotations(name)
    .toLowerCase()
    .replace(
      /\b(b\.?v\.?|n\.?v\.?|gmbh|e\.?v\.?|oy|ab|ltd|inc|corp|llc|s\.?p\.?a\.?|s\.?a\.?|stichting|foundation|koninklijke|holding|group|groep|nederland|netherlands|international|europe|benelux)\b/g,
      " "
    )
    .replace(/[^a-z0-9\s]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

export interface OrgLookupMaps {
  byId: Map<string, Organization>;
  byExactLower: Map<string, Organization>;
  byNormalized: Map<string, Organization>;
  all: Organization[];
}

export function buildOrgLookupMaps(organizations: Organization[]): OrgLookupMaps {
  const byId = new Map<string, Organization>();
  const byExactLower = new Map<string, Organization>();
  const byNormalized = new Map<string, Organization>();

  const scoreOrg = (o: Organization) => {
    const { networkCount } = getOrganizationMetrics(o);
    return networkCount * 10 + (o.connectionCount ?? 0) * 10 + (o.degreeCentrality ? o.degreeCentrality * 100 : 0);
  };

  for (const org of organizations) {
    byId.set(org.id, org);

    const low = org.name.toLowerCase().trim();
    const existingExact = byExactLower.get(low);
    if (!existingExact || scoreOrg(org) > scoreOrg(existingExact)) {
      byExactLower.set(low, org);
    }

    for (const alt of [org.canonicalName, org.shortName]) {
      if (!alt) continue;
      const altLow = alt.toLowerCase().trim();
      const existingAlt = byExactLower.get(altLow);
      if (!existingAlt || scoreOrg(org) > scoreOrg(existingAlt)) {
        byExactLower.set(altLow, org);
      }
    }

    const norm = normalizeOrgName(org.name);
    if (norm) {
      const existingNorm = byNormalized.get(norm);
      if (!existingNorm || scoreOrg(org) > scoreOrg(existingNorm)) {
        byNormalized.set(norm, org);
      }
    }
  }

  return { byId, byExactLower, byNormalized, all: organizations };
}

/**
 * Resolve an organization by ID, name, displayName, or partial Organization object
 * against the full ecosystem organizations list.
 */
export function resolveOrganization(
  query: {
    id?: string;
    matchedOrgId?: string;
    name?: string;
    displayName?: string;
  },
  lookup: OrgLookupMaps
): Organization | undefined {
  // 1. Check explicit matchedOrgId or valid ecosystem ID
  if (query.matchedOrgId && lookup.byId.has(query.matchedOrgId)) {
    return lookup.byId.get(query.matchedOrgId);
  }
  if (
    query.id &&
    !query.id.startsWith("ORG-COLLAB-") &&
    !query.id.startsWith("ORG-PARTNER-") &&
    !query.id.startsWith("ORG-MAGNET-") &&
    lookup.byId.has(query.id)
  ) {
    return lookup.byId.get(query.id);
  }

  const candidateNames = [query.name, query.displayName]
    .filter((s): s is string => Boolean(s && s.trim()))
    .map((s) => stripPartnerAnnotations(s));

  // 2. Check known aliases
  for (const raw of candidateNames) {
    const low = raw.toLowerCase().trim();
    const aliasId = KNOWN_ORG_ALIASES[low];
    if (aliasId && lookup.byId.has(aliasId)) {
      return lookup.byId.get(aliasId);
    }
  }

  // 3. Check exact lower-case name match
  for (const raw of candidateNames) {
    const low = raw.toLowerCase().trim();
    const exact = lookup.byExactLower.get(low);
    if (exact) return exact;
  }

  // 4. Check normalized name match (also check alias by normalized name)
  for (const raw of candidateNames) {
    const norm = normalizeOrgName(raw);
    if (!norm) continue;
    const aliasId = KNOWN_ORG_ALIASES[norm];
    if (aliasId && lookup.byId.has(aliasId)) {
      return lookup.byId.get(aliasId);
    }
    const normMatch = lookup.byNormalized.get(norm);
    if (normMatch) return normMatch;
  }

  // 5. Prefix / substring match for unambiguous multi-char names
  for (const raw of candidateNames) {
    const norm = normalizeOrgName(raw);
    if (norm.length < 4) continue;
    let bestMatch: Organization | undefined;
    let bestScore = -1;
    for (const org of lookup.all) {
      const orgNorm = normalizeOrgName(org.name);
      if (!orgNorm) continue;
      if (orgNorm === norm || orgNorm.startsWith(norm + " ") || norm.startsWith(orgNorm + " ")) {
        const score = getOrganizationMetrics(org).networkCount;
        if (score > bestScore) {
          bestScore = score;
          bestMatch = org;
        }
      }
    }
    if (bestMatch) return bestMatch;
  }

  return undefined;
}

/**
 * Return all Organization IDs in ecosystem.json that belong to the same entity
 * (including twin IDs and normalized-name duplicates) so people and relationships
 * are never split across two tiles.
 */
export function getEquivalentOrgIds(
  org: Organization,
  allOrganizations: Organization[]
): Set<string> {
  const ids = new Set<string>([org.id]);

  for (const group of TWIN_ORG_GROUPS) {
    if (group.includes(org.id)) {
      for (const id of group) ids.add(id);
    }
  }

  const targetNorm = normalizeOrgName(org.name);
  if (targetNorm && targetNorm.length >= 3) {
    for (const candidate of allOrganizations) {
      if (normalizeOrgName(candidate.name) === targetNorm) {
        ids.add(candidate.id);
      }
    }
  }

  return ids;
}

export interface CanonicalOrgFallbackMeta {
  type?: OrganizationType;
  pillar?: string;
  phase?: OrganizationPhase;
  city?: string;
  country?: string;
  lat?: number;
  lng?: number;
  fteEnergyEstimate?: number;
  founded?: number;
  description?: string;
  zhPartnerConnections?: Organization["zhPartnerConnections"];
  sourceLabel?: string;
}

/**
 * Single canonical description reader for every company view/drawer/report so the
 * exact same text renders regardless of how the user opened the organization.
 */
export function getCanonicalOrganizationDescription(
  org: Pick<Organization, "description">,
): string {
  return org.description ? org.description.trim() : "";
}

/**
 * Resolves any company reference (map click, search result, leaderboard item,
 * regional drawer item, or external partner) to a single canonical Organization.
 *
 * - Matched entities inside `ecosystem.json` ALWAYS preserve their canonical profile,
 *   name, sector, location, and description (only optional `zhPartnerConnections`
 *   may be attached when viewing leaderboard collaborations).
 * - Entities outside `ecosystem.json` (e.g. EU/international consortium partners)
 *   produce one consistent deterministic profile.
 */
export function resolveCanonicalOrganization(
  query: {
    id?: string;
    matchedOrgId?: string;
    name?: string;
    displayName?: string;
  },
  lookup: OrgLookupMaps,
  fallbackMeta?: CanonicalOrgFallbackMeta,
): Organization {
  const matched = resolveOrganization(query, lookup);
  if (matched) {
    if (fallbackMeta?.zhPartnerConnections && fallbackMeta.zhPartnerConnections.length > 0) {
      return {
        ...matched,
        zhPartnerConnections: fallbackMeta.zhPartnerConnections,
      };
    }
    return matched;
  }

  const displayName = (query.displayName || query.name || query.matchedOrgId || query.id || "Partner").trim();
  const slug = displayName.replace(/[^a-zA-Z0-9]+/g, "-").replace(/^-|-$/g, "").toUpperCase() || "PARTNER";
  const city = fallbackMeta?.city?.trim() || "Nederland";
  const isGermany = fallbackMeta?.country === "Duitsland";
  const lat = fallbackMeta?.lat ?? (isGermany ? 48.1351 : 51.9244);
  const lng = fallbackMeta?.lng ?? (isGermany ? 11.582 : 4.4777);
  const fte = fallbackMeta?.fteEnergyEstimate ?? 0;

  const fallbackDescription =
    fallbackMeta?.description?.trim() ||
    `${displayName} (${city}) is a partner of organisations in the Dutch AI-safety network.`;

  return {
    id: query.matchedOrgId || query.id || `ORG-EXT-${slug}`,
    name: displayName,
    type: fallbackMeta?.type || "corporate",
    pillar: fallbackMeta?.pillar || "Cross-cutting",
    phase: fallbackMeta?.phase || "mature",
    location: {
      city,
      lat,
      lng,
    },
    fteMin: fte,
    ftePrediction: null,
    fteEnergyEstimate: fte,
    totalEmployees: null,
    city,
    founded: fallbackMeta?.founded,
    description: fallbackDescription,
    zhPartnerConnections: fallbackMeta?.zhPartnerConnections,
  };
}
