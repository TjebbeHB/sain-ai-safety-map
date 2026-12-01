import type {
  EcosystemData,
  Organization,
  OrganizationPhase,
  OrganizationType,
  RelationshipType,
} from "../types/ecosystem";
import {
  getActorGroup,
  type ActorGroup,
  type OrganizationColorMode,
} from "./actorGroups";
import { getOrganizationMetrics, normalizeCityName } from "./domUtils";
import { CHAPTER_REGIONS, getChapterRegion } from "./aiSafety";

export interface InnovationRegion {
  id: string;
  name: string;
  badge: string;
  description: string;
  cities: string[];
}

/**
 * Region filter = SAIN chapter catchment regions (nearest chapter hub within 70 km, see lib/aiSafety.ts).
 * Kept under the historic name so the filter state and sidebar stay unchanged.
 */
export const INNOVATION_REGIONS: InnovationRegion[] = CHAPTER_REGIONS.map((r) => ({
  id: r.key,
  name: r.label.en,
  badge: r.status === "active" ? "Active" : r.status === "planned" ? "New" : "",
  description: r.key === "other" ? "More than 70 km from a chapter city" : `Within 70 km of ${r.label.en}`,
  cities: [],
}));

export interface FilterState {
  query: string;
  pillars: string[];
  actorGroups: ActorGroup[];
  types: OrganizationType[];
  phases: OrganizationPhase[];
  cities: string[];
  regions: string[];
  minFte: number;
  showAllOrganisations?: boolean;

  // Network specific filters
  networkScope: "connected" | "all";
  networkTalentOnly?: boolean; // When true (default): strictly the 57 companies with energy professionals. When false: all 207 companies in the network.
  colorMode: OrganizationColorMode;
  minConnections?: number;
  maxConnections?: number;
  connectionSectorsA: string[];
  connectionActorGroupsA: ActorGroup[];
  connectionSectorsB: string[];
  connectionActorGroupsB: ActorGroup[];
  relationshipTypes?: RelationshipType[];
  minRelationshipStrength?: number;
}

export function createDefaultFilters(_data?: EcosystemData): FilterState {
  return {
    query: "",
    pillars: [],
    actorGroups: [],
    types: [],
    phases: [],
    cities: [],
    regions: [],
    minFte: 0,
    showAllOrganisations: false,
    networkScope: "connected",
    networkTalentOnly: true,
    colorMode: "pillar",
    minConnections: 0,
    maxConnections: undefined,
    connectionSectorsA: [],
    connectionActorGroupsA: [],
    connectionSectorsB: [],
    connectionActorGroupsB: [],
    relationshipTypes: undefined,
    minRelationshipStrength: 1,
  };
}

function areArraysEqual<T>(a?: T[], b?: T[]): boolean {
  if (!a && !b) return true;
  if (!a || !b) return false;
  if (a.length !== b.length) return false;
  const setA = new Set(a);
  return b.every((item) => setA.has(item));
}

export function areFiltersEqual(a: FilterState, b: FilterState): boolean {
  if (a === b) return true;
  if (a.query !== b.query) return false;
  if (a.minFte !== b.minFte) return false;
  if (Boolean(a.showAllOrganisations) !== Boolean(b.showAllOrganisations)) return false;
  if (Boolean(a.networkTalentOnly ?? true) !== Boolean(b.networkTalentOnly ?? true)) return false;
  if (a.networkScope !== b.networkScope) return false;
  // NOTE: colorMode is a visual presentation setting, NOT a data filter!
  if ((a.minConnections ?? 0) !== (b.minConnections ?? 0)) return false;
  if (a.maxConnections !== b.maxConnections) return false;
  if ((a.minRelationshipStrength ?? 1) !== (b.minRelationshipStrength ?? 1)) return false;

  if (!areArraysEqual(a.pillars, b.pillars)) return false;
  if (!areArraysEqual(a.actorGroups, b.actorGroups)) return false;
  if (!areArraysEqual(a.types, b.types)) return false;
  if (!areArraysEqual(a.phases, b.phases)) return false;
  if (!areArraysEqual(a.cities, b.cities)) return false;
  if (!areArraysEqual(a.regions, b.regions)) return false;
  if (!areArraysEqual(a.connectionSectorsA, b.connectionSectorsA)) return false;
  if (!areArraysEqual(a.connectionActorGroupsA, b.connectionActorGroupsA)) return false;
  if (!areArraysEqual(a.connectionSectorsB, b.connectionSectorsB)) return false;
  if (!areArraysEqual(a.connectionActorGroupsB, b.connectionActorGroupsB)) return false;
  if (!areArraysEqual(a.relationshipTypes, b.relationshipTypes)) return false;

  return true;
}

export function isDefaultFilters(filters: FilterState, data?: EcosystemData): boolean {
  const defaults = createDefaultFilters(data);
  return areFiltersEqual(filters, defaults);
}

export function filterEcosystemData(data: EcosystemData, filters: FilterState): EcosystemData {
  // Pre-collect organisations with collaboration connections
  const connectedOrgIds = new Set<string>();
  for (const rel of data.relationships) {
    connectedOrgIds.add(rel.sourceId);
    connectedOrgIds.add(rel.targetId);
  }

  if (isDefaultFilters(filters, data)) {
    const activeOrgs = data.organizations.filter(
      (org) => Boolean(filters.showAllOrganisations || filters.networkTalentOnly === false || org.hasLinkedTalent !== false)
    );
    return {
      organizations: activeOrgs,
      people: data.people,
      relationships: data.relationships,
      metadata: data.metadata,
    };
  }

  const query = filters.query.trim().toLowerCase();

  const connectionsByOrg = new Map<string, number>();
  for (const rel of data.relationships) {
    connectionsByOrg.set(rel.sourceId, (connectionsByOrg.get(rel.sourceId) ?? 0) + 1);
    connectionsByOrg.set(rel.targetId, (connectionsByOrg.get(rel.targetId) ?? 0) + 1);
  }

  const orgMap = new Map(data.organizations.map((o) => [o.id, o]));

  const hasSecA = Boolean(filters.connectionSectorsA && filters.connectionSectorsA.length > 0);
  const hasGrpA = Boolean(filters.connectionActorGroupsA && filters.connectionActorGroupsA.length > 0);
  const hasSecB = Boolean(filters.connectionSectorsB && filters.connectionSectorsB.length > 0);
  const hasGrpB = Boolean(filters.connectionActorGroupsB && filters.connectionActorGroupsB.length > 0);
  const hasSideA = hasSecA || hasGrpA;
  const hasSideB = hasSecB || hasGrpB;
  const hasCrossConnectionFilter = hasSideA || hasSideB;

  const orgMatchesSideA = (org: Organization) => {
    if (!hasSideA) return true;
    const matchesSector = !hasSecA || filters.connectionSectorsA.includes(org.pillar);
    const matchesGroup = !hasGrpA || filters.connectionActorGroupsA.includes(getActorGroup(org));
    return matchesSector && matchesGroup;
  };

  const orgMatchesSideB = (org: Organization) => {
    if (!hasSideB) return true;
    const matchesSector = !hasSecB || filters.connectionSectorsB.includes(org.pillar);
    const matchesGroup = !hasGrpB || filters.connectionActorGroupsB.includes(getActorGroup(org));
    return matchesSector && matchesGroup;
  };

  // Precompute matching relationship endpoints for cross-connection filter
  const matchingRelationshipEndpoints = new Set<string>();
  if (hasCrossConnectionFilter) {
    for (const rel of data.relationships) {
      if (filters.relationshipTypes && filters.relationshipTypes.length > 0 && !filters.relationshipTypes.includes(rel.type)) {
        continue;
      }
      if (filters.minRelationshipStrength && filters.minRelationshipStrength > 1) {
        const count = rel.projectCount ?? 1;
        if (count < filters.minRelationshipStrength) {
          continue;
        }
      }

      const srcOrg = orgMap.get(rel.sourceId);
      const tgtOrg = orgMap.get(rel.targetId);
      if (!srcOrg || !tgtOrg) continue;

      let edgeMatches = false;
      if (hasSideA && hasSideB) {
        edgeMatches =
          (orgMatchesSideA(srcOrg) && orgMatchesSideB(tgtOrg)) ||
          (orgMatchesSideA(tgtOrg) && orgMatchesSideB(srcOrg));
      } else if (hasSideA) {
        edgeMatches = orgMatchesSideA(srcOrg) || orgMatchesSideA(tgtOrg);
      } else if (hasSideB) {
        edgeMatches = orgMatchesSideB(srcOrg) || orgMatchesSideB(tgtOrg);
      }

      if (edgeMatches) {
        matchingRelationshipEndpoints.add(rel.sourceId);
        matchingRelationshipEndpoints.add(rel.targetId);
      }
    }
  }

  const filteredOrgs = data.organizations.filter((org) => {
    // 0. Active organisations check:
    // When showAllOrganisations is true or networkTalentOnly is false (alle organisaties), keep all.
    // When networkTalentOnly is true (met professionals), keep only organisations with linked talent.
    if (!filters.showAllOrganisations && filters.networkTalentOnly !== false && org.hasLinkedTalent === false) {
      return false;
    }

    // 1. Text search (name, city, normalized city, description, canonical name)
    if (query) {
      const matchName = org.name.toLowerCase().includes(query);
      const matchCanon =
        org.canonicalName?.toLowerCase().includes(query) ||
        org.shortName?.toLowerCase().includes(query) ||
        (org.departments || []).some((d) => d.name.toLowerCase().includes(query)) ||
        false;
      const normalizedCityLower = normalizeCityName(org.location?.city).toLowerCase();
      const matchCity =
        (org.location?.city || "").toLowerCase().includes(query) || normalizedCityLower.includes(query);
      const matchDesc = org.description?.toLowerCase().includes(query) || false;
      if (!matchName && !matchCanon && !matchCity && !matchDesc) {
        return false;
      }
    }

    // 2. Cross-connection or facet filters
    if (hasCrossConnectionFilter) {
      const isSideAMatch = hasSideA && orgMatchesSideA(org);
      const isSideBMatch = hasSideB && orgMatchesSideB(org);
      const isConnectedMatch = matchingRelationshipEndpoints.has(org.id);
      if (!isSideAMatch && !isSideBMatch && !isConnectedMatch) {
        return false;
      }
    } else {
      if (filters.pillars.length > 0 && !filters.pillars.includes(org.pillar)) {
        return false;
      }
      if (filters.actorGroups.length > 0 && !filters.actorGroups.includes(getActorGroup(org))) {
        return false;
      }
    }

    // 3. Types
    if (filters.types.length > 0 && !filters.types.includes(org.type)) {
      return false;
    }

    // 4. Phases
    if (filters.phases.length > 0 && !filters.phases.includes(org.phase)) {
      return false;
    }

    // 5. Cities (matched on canonical normalized city name so variants & aliases collapse cleanly)
    const normalizedCity = normalizeCityName(org.location?.city);
    if (filters.cities.length > 0 && !filters.cities.includes(normalizedCity)) {
      return false;
    }

    // 5b. SAIN chapter regions
    if (filters.regions && filters.regions.length > 0) {
      if (!filters.regions.includes(getChapterRegion(org))) {
        return false;
      }
    }

    // 6. Professionals in dataset (FTE)
    const effectiveFte = getOrganizationMetrics(org).networkCount;
    if (filters.minFte > 0 && effectiveFte < filters.minFte) {
      return false;
    }

    // 7. Connections count (degree)
    const count = connectionsByOrg.get(org.id) ?? 0;
    if (filters.minConnections !== undefined && filters.minConnections > 0 && count < filters.minConnections) {
      return false;
    }
    if (filters.maxConnections !== undefined && count > filters.maxConnections) {
      return false;
    }

    return true;
  });

  const matchingOrgIds = new Set(filteredOrgs.map((o) => o.id));

  // Filter affiliated people
  const filteredPeople = data.people.filter((p) => matchingOrgIds.has(p.currentOrgId));

  // Filter relationships
  const filteredRelationships = data.relationships.filter((rel) => {
    if (!matchingOrgIds.has(rel.sourceId) || !matchingOrgIds.has(rel.targetId)) {
      return false;
    }

    if (filters.relationshipTypes && filters.relationshipTypes.length > 0 && !filters.relationshipTypes.includes(rel.type)) {
      return false;
    }

    if (filters.minRelationshipStrength && filters.minRelationshipStrength > 1) {
      const count = rel.projectCount ?? 1;
      if (count < filters.minRelationshipStrength) {
        return false;
      }
    }

    if (hasCrossConnectionFilter) {
      const srcOrg = orgMap.get(rel.sourceId);
      const tgtOrg = orgMap.get(rel.targetId);
      if (!srcOrg || !tgtOrg) return false;

      if (hasSideA && hasSideB) {
        const forward = orgMatchesSideA(srcOrg) && orgMatchesSideB(tgtOrg);
        const reverse = orgMatchesSideA(tgtOrg) && orgMatchesSideB(srcOrg);
        if (!forward && !reverse) return false;
      } else if (hasSideA) {
        if (!orgMatchesSideA(srcOrg) && !orgMatchesSideA(tgtOrg)) return false;
      } else if (hasSideB) {
        if (!orgMatchesSideB(srcOrg) && !orgMatchesSideB(tgtOrg)) return false;
      }
    }

    return true;
  });

  return {
    organizations: filteredOrgs,
    people: filteredPeople,
    relationships: filteredRelationships,
    metadata: data.metadata,
  };
}
