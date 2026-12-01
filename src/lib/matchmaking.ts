import type { EcosystemData, Organization } from "../types/ecosystem";
import { getActorGroup } from "./actorGroups";

export interface OrganizationTie {
  weight: number;
  collaborations: number;
  sharedPeople: number;
  careerMoves: number;
}

export interface MatchmakingGraph {
  data: EcosystemData;
  organizationsById: Map<string, Organization>;
  adjacency: Map<string, Map<string, OrganizationTie>>;
  neighbors: Map<string, Set<string>>;
  weightedDegree: Map<string, number>;
  peopleCountByOrgId: Map<string, number>;
  expertiseByOrgId: Map<string, Set<string>>;
  pairScoreCache: Map<string, PairScore>;
}

export interface PairScore {
  aId: string;
  bId: string;
  score: number;
  alreadyConnected: boolean;
  commonNeighborCount: number;
  reasons: string[];
}

export interface EventMember {
  organizationId: string;
  reason: string;
}

export interface EventSuggestion {
  id: string;
  title: string;
  themePillars: string[];
  organiserId: string;
  organiserReason: string;
  members: EventMember[];
  attendeeEstimate: number;
  internalTies: number;
  newIntroductions: number;
  averageAffinity: number;
}

export interface MatchmakingOptions {
  prioritizeNewIntroductions: boolean;
}

export interface EventOptions extends MatchmakingOptions {
  eventCount: number;
  targetAttendees: number;
  delegatesPerOrganization: number;
}

export const DEFAULT_EVENT_OPTIONS: EventOptions = {
  eventCount: 5,
  targetAttendees: 30,
  delegatesPerOrganization: 2,
  prioritizeNewIntroductions: true,
};

const PILLAR_COMPLEMENTS: Record<string, string[]> = {
  Solar: ["Storage", "Grid", "Installation", "Manufacturing", "Energy Supply"],
  Wind: ["Grid", "Storage", "Logistics", "Installation", "Manufacturing", "Energy Supply"],
  Hydrogen: ["Storage", "Logistics", "Grid", "Fossil", "Manufacturing"],
  Heat: ["Installation", "Grid", "Consulting", "Circular & Biobased", "Energy Supply"],
  Storage: ["Solar", "Wind", "Grid", "Hydrogen", "Tidal", "Energy Supply"],
  Grid: ["Solar", "Wind", "Storage", "Heat", "Hydrogen", "Nuclear", "Tidal", "Energy Supply"],
  Installation: ["Solar", "Heat", "Wind"],
  Manufacturing: ["Wind", "Solar", "Hydrogen", "Grid", "Installation"],
  "Circular & Biobased": ["Heat", "Hydrogen", "Manufacturing", "Logistics"],
  Logistics: ["Wind", "Hydrogen"],
  Fossil: ["Hydrogen", "Grid"],
  Nuclear: ["Grid"],
  Tidal: ["Grid", "Storage"],
  "Energy Supply": ["Grid", "Storage", "Solar", "Wind", "Heat", "Hydrogen"],
};

const GENERALIST_PILLARS = new Set(["Cross-cutting", "Consulting"]);
const CONVENER_ACTOR_GROUPS = new Set(["Connectors", "Knowledge", "Government"]);

const graphCache = new WeakMap<EcosystemData, MatchmakingGraph>();

function pairCacheKey(aId: string, bId: string, prioritizeNewIntroductions: boolean) {
  const [first, second] = aId < bId ? [aId, bId] : [bId, aId];
  return `${first}::${second}::${prioritizeNewIntroductions ? "n" : "e"}`;
}

function addTie(
  adjacency: Map<string, Map<string, OrganizationTie>>,
  aId: string,
  bId: string,
  update: Partial<OrganizationTie> & { weight: number },
) {
  if (aId === bId) {
    return;
  }

  for (const [from, to] of [
    [aId, bId],
    [bId, aId],
  ] as const) {
    const ties = adjacency.get(from) ?? new Map<string, OrganizationTie>();
    const tie = ties.get(to) ?? { weight: 0, collaborations: 0, sharedPeople: 0, careerMoves: 0 };
    tie.weight += update.weight;
    tie.collaborations += update.collaborations ?? 0;
    tie.sharedPeople += update.sharedPeople ?? 0;
    tie.careerMoves += update.careerMoves ?? 0;
    ties.set(to, tie);
    adjacency.set(from, ties);
  }
}

export function getMatchmakingGraph(data: EcosystemData): MatchmakingGraph {
  const cached = graphCache.get(data);
  if (cached) {
    return cached;
  }

  const organizationsById = new Map(data.organizations.map((organization) => [organization.id, organization]));
  const adjacency = new Map<string, Map<string, OrganizationTie>>();
  const peopleCountByOrgId = new Map<string, number>();
  const expertiseByOrgId = new Map<string, Set<string>>();

  for (const relationship of data.relationships) {
    if (!organizationsById.has(relationship.sourceId) || !organizationsById.has(relationship.targetId)) {
      continue;
    }

    addTie(adjacency, relationship.sourceId, relationship.targetId, {
      weight: 1.4 + Math.min(10, Math.max(1, relationship.strength)) * 0.2,
      collaborations: 1,
    });
  }

  for (const person of data.people) {
    const currentOrgIds = new Set<string>();
    if (organizationsById.has(person.currentOrgId)) {
      currentOrgIds.add(person.currentOrgId);
    }

    const previousOrgIds = new Set<string>();
    for (const entry of person.careerHistory) {
      if (!organizationsById.has(entry.orgId)) {
        continue;
      }

      if (entry.toYear === null) {
        currentOrgIds.add(entry.orgId);
      } else {
        previousOrgIds.add(entry.orgId);
      }
    }

    for (const orgId of currentOrgIds) {
      peopleCountByOrgId.set(orgId, (peopleCountByOrgId.get(orgId) ?? 0) + 1);

      if (person.expertise && person.expertise.length > 0) {
        const expertise = expertiseByOrgId.get(orgId) ?? new Set<string>();
        for (const keyword of person.expertise) {
          expertise.add(keyword.toLowerCase());
        }
        expertiseByOrgId.set(orgId, expertise);
      }
    }

    const currentList = Array.from(currentOrgIds);
    for (let index = 0; index < currentList.length; index += 1) {
      for (let nextIndex = index + 1; nextIndex < currentList.length; nextIndex += 1) {
        addTie(adjacency, currentList[index], currentList[nextIndex], { weight: 1.6, sharedPeople: 1 });
      }
    }

    for (const previousOrgId of previousOrgIds) {
      if (currentOrgIds.has(previousOrgId)) {
        continue;
      }

      for (const currentOrgId of currentOrgIds) {
        addTie(adjacency, previousOrgId, currentOrgId, { weight: 0.7, careerMoves: 1 });
      }
    }
  }

  const neighbors = new Map<string, Set<string>>();
  const weightedDegree = new Map<string, number>();
  for (const [orgId, ties] of adjacency) {
    neighbors.set(orgId, new Set(ties.keys()));
    let total = 0;
    for (const tie of ties.values()) {
      total += tie.weight;
    }
    weightedDegree.set(orgId, total);
  }

  const graph: MatchmakingGraph = {
    data,
    organizationsById,
    adjacency,
    neighbors,
    weightedDegree,
    peopleCountByOrgId,
    expertiseByOrgId,
    pairScoreCache: new Map(),
  };

  graphCache.set(data, graph);
  return graph;
}

function pillarAffinity(a: Organization, b: Organization): { score: number; reason: string | null } {
  if (a.pillar === b.pillar) {
    return GENERALIST_PILLARS.has(a.pillar)
      ? { score: 0.6, reason: null }
      : { score: 1.6, reason: `Gelijke sector: ${a.pillar}` };
  }

  if (PILLAR_COMPLEMENTS[a.pillar]?.includes(b.pillar) || PILLAR_COMPLEMENTS[b.pillar]?.includes(a.pillar)) {
    return { score: 3, reason: `Complementaire sectoren: ${a.pillar} + ${b.pillar}` };
  }

  if (GENERALIST_PILLARS.has(a.pillar) || GENERALIST_PILLARS.has(b.pillar)) {
    return { score: 0.8, reason: null };
  }

  return { score: 0, reason: null };
}

function describeTie(tie: OrganizationTie) {
  const parts: string[] = [];
  if (tie.collaborations > 0) {
    parts.push(`${tie.collaborations} samenwerking${tie.collaborations === 1 ? "" : "en"}`);
  }
  if (tie.sharedPeople > 0) {
    parts.push(`${tie.sharedPeople} gedeelde ${tie.sharedPeople === 1 ? "professional" : "professionals"}`);
  }
  if (tie.careerMoves > 0) {
    parts.push(`${tie.careerMoves} carrièrestap${tie.careerMoves === 1 ? "" : "pen"}`);
  }
  return parts.length > 0 ? `Bestaande banden: ${parts.join(", ")}` : null;
}

export function scorePair(
  graph: MatchmakingGraph,
  aId: string,
  bId: string,
  options: MatchmakingOptions,
): PairScore {
  const cacheKey = pairCacheKey(aId, bId, options.prioritizeNewIntroductions);
  const cached = graph.pairScoreCache.get(cacheKey);
  if (cached) {
    return cached;
  }

  const a = graph.organizationsById.get(aId);
  const b = graph.organizationsById.get(bId);
  if (!a || !b) {
    const empty: PairScore = { aId, bId, score: 0, alreadyConnected: false, commonNeighborCount: 0, reasons: [] };
    graph.pairScoreCache.set(cacheKey, empty);
    return empty;
  }

  const reasons: string[] = [];
  let score = 0;

  const tie = graph.adjacency.get(aId)?.get(bId);
  if (tie) {
    score += Math.min(6, tie.weight) * (options.prioritizeNewIntroductions ? 0.4 : 1);
    const tieReason = describeTie(tie);
    if (tieReason) {
      reasons.push(tieReason);
    }
  }

  const neighborsA = graph.neighbors.get(aId);
  const neighborsB = graph.neighbors.get(bId);
  let commonNeighborCount = 0;
  if (neighborsA && neighborsB && neighborsA.size > 0 && neighborsB.size > 0) {
    const [smaller, larger] = neighborsA.size <= neighborsB.size ? [neighborsA, neighborsB] : [neighborsB, neighborsA];
    let adamicAdar = 0;
    for (const sharedId of smaller) {
      if (sharedId === aId || sharedId === bId || !larger.has(sharedId)) {
        continue;
      }

      commonNeighborCount += 1;
      adamicAdar += 1 / Math.log2(3 + (graph.neighbors.get(sharedId)?.size ?? 0));
    }

    if (commonNeighborCount > 0) {
      score += Math.min(6, adamicAdar * 1.9);
      reasons.push(
        `${commonNeighborCount} gedeelde netwerkconnectie${commonNeighborCount === 1 ? "" : "s"}`,
      );
    }
  }

  const pillar = pillarAffinity(a, b);
  score += pillar.score;
  if (pillar.reason) {
    reasons.push(pillar.reason);
  }

  if (a.location?.city && a.location.city === b.location?.city) {
    score += 1.2;
    reasons.push(`Beide gevestigd in ${a.location.city}`);
  }

  const expertiseA = graph.expertiseByOrgId.get(aId);
  const expertiseB = graph.expertiseByOrgId.get(bId);
  if (expertiseA && expertiseB) {
    const shared: string[] = [];
    const [smaller, larger] = expertiseA.size <= expertiseB.size ? [expertiseA, expertiseB] : [expertiseB, expertiseA];
    for (const keyword of smaller) {
      if (larger.has(keyword)) {
        shared.push(keyword);
      }
    }

    if (shared.length > 0) {
      score += Math.min(1.8, shared.length * 0.6);
      reasons.push(`Gedeelde expertise: ${shared.slice(0, 3).join(", ")}`);
    }
  }

  const result: PairScore = {
    aId,
    bId,
    score,
    alreadyConnected: Boolean(tie),
    commonNeighborCount,
    reasons,
  };
  graph.pairScoreCache.set(cacheKey, result);
  return result;
}

function activityScore(graph: MatchmakingGraph, organization: Organization) {
  return (
    (graph.weightedDegree.get(organization.id) ?? 0) * 2 +
    (graph.peopleCountByOrgId.get(organization.id) ?? 0) * 0.4 +
    Math.sqrt(Math.max(0, organization.fteEnergyEstimate || 0)) * 0.25
  );
}

function topActiveOrganizations(graph: MatchmakingGraph, limit: number) {
  return [...graph.data.organizations]
    .filter(
      (organization) =>
        (graph.neighbors.get(organization.id)?.size ?? 0) > 0 ||
        (graph.peopleCountByOrgId.get(organization.id) ?? 0) > 0,
    )
    .sort((first, second) => activityScore(graph, second) - activityScore(graph, first))
    .slice(0, limit);
}

export function computeIntroductionSuggestions(
  graph: MatchmakingGraph,
  options: MatchmakingOptions,
  limit = 20,
): PairScore[] {
  const candidatePairs = new Map<string, [string, string]>();

  const registerPair = (aId: string, bId: string) => {
    if (aId === bId) {
      return;
    }
    const key = aId < bId ? `${aId}::${bId}` : `${bId}::${aId}`;
    if (!candidatePairs.has(key)) {
      candidatePairs.set(key, aId < bId ? [aId, bId] : [bId, aId]);
    }
  };

  // Distance-2 pairs bridged by focused connectors; mega-hubs create weak, noisy pairs.
  for (const [, connectorNeighbors] of graph.neighbors) {
    if (connectorNeighbors.size < 2 || connectorNeighbors.size > 40) {
      continue;
    }

    const list = Array.from(connectorNeighbors);
    for (let index = 0; index < list.length; index += 1) {
      for (let nextIndex = index + 1; nextIndex < list.length; nextIndex += 1) {
        registerPair(list[index], list[nextIndex]);
      }
    }

    if (candidatePairs.size > 80000) {
      break;
    }
  }

  const topOrganizations = topActiveOrganizations(graph, 220);
  for (let index = 0; index < topOrganizations.length; index += 1) {
    for (let nextIndex = index + 1; nextIndex < topOrganizations.length; nextIndex += 1) {
      registerPair(topOrganizations[index].id, topOrganizations[nextIndex].id);
    }
  }

  const scored: PairScore[] = [];
  for (const [aId, bId] of candidatePairs.values()) {
    const pair = scorePair(graph, aId, bId, options);
    if (!pair.alreadyConnected && pair.score >= 2.5) {
      scored.push(pair);
    }
  }

  scored.sort((first, second) => second.score - first.score);

  // Avoid one super-connected organization dominating the list.
  const appearanceCount = new Map<string, number>();
  const selected: PairScore[] = [];
  for (const pair of scored) {
    const aCount = appearanceCount.get(pair.aId) ?? 0;
    const bCount = appearanceCount.get(pair.bId) ?? 0;
    if (aCount >= 3 || bCount >= 3) {
      continue;
    }

    selected.push(pair);
    appearanceCount.set(pair.aId, aCount + 1);
    appearanceCount.set(pair.bId, bCount + 1);
    if (selected.length >= limit) {
      break;
    }
  }

  return selected;
}

export function suggestMatchesForOrganization(
  graph: MatchmakingGraph,
  organizationId: string,
  limit = 6,
): PairScore[] {
  const organization = graph.organizationsById.get(organizationId);
  if (!organization) {
    return [];
  }

  const directNeighbors = graph.neighbors.get(organizationId) ?? new Set<string>();
  const candidates = new Set<string>();

  for (const neighborId of directNeighbors) {
    for (const secondDegreeId of graph.neighbors.get(neighborId) ?? []) {
      if (secondDegreeId !== organizationId && !directNeighbors.has(secondDegreeId)) {
        candidates.add(secondDegreeId);
      }
    }
  }

  for (const candidate of topActiveOrganizations(graph, 300)) {
    if (candidate.id !== organizationId && !directNeighbors.has(candidate.id)) {
      candidates.add(candidate.id);
    }
  }

  const options: MatchmakingOptions = { prioritizeNewIntroductions: true };
  return Array.from(candidates)
    .map((candidateId) => scorePair(graph, organizationId, candidateId, options))
    .filter((pair) => pair.score >= 2.5)
    .sort((first, second) => second.score - first.score)
    .slice(0, limit);
}

function eventTitle(themePillars: string[]) {
  if (themePillars.length === 0) {
    return "Samenwerkingssessie Energietransitie";
  }

  if (themePillars.length === 1) {
    return `Samenwerkingssessie ${themePillars[0]}`;
  }

  return `Samenwerkingssessie ${themePillars.slice(0, 2).join(" × ")}`;
}

export function suggestEvents(graph: MatchmakingGraph, options: EventOptions): EventSuggestion[] {
  const scoreOptions: MatchmakingOptions = { prioritizeNewIntroductions: options.prioritizeNewIntroductions };
  const organizationTarget = Math.max(
    4,
    Math.min(40, Math.round(options.targetAttendees / Math.max(1, options.delegatesPerOrganization))),
  );
  const maxPerPillar = Math.max(2, Math.ceil(organizationTarget * 0.45));

  const pool = topActiveOrganizations(graph, 900);
  const used = new Set<string>();
  const events: EventSuggestion[] = [];

  for (let eventIndex = 0; eventIndex < options.eventCount; eventIndex += 1) {
    const anchor = pool.find((organization) => !used.has(organization.id));
    if (!anchor) {
      break;
    }

    used.add(anchor.id);
    const memberIds = [anchor.id];
    const pillarCounts = new Map<string, number>([[anchor.pillar, 1]]);
    const affinityToGroup = new Map<string, number>();
    const bestPartner = new Map<string, PairScore>();
    let totalAffinity = 0;

    const addCandidatesAround = (memberId: string) => {
      for (const neighborId of graph.neighbors.get(memberId) ?? []) {
        if (!used.has(neighborId) && !affinityToGroup.has(neighborId) && graph.organizationsById.has(neighborId)) {
          affinityToGroup.set(neighborId, 0);
        }
      }
    };

    const refreshCandidateScores = (memberId: string) => {
      for (const candidateId of affinityToGroup.keys()) {
        if (candidateId === memberId) {
          continue;
        }

        const pair = scorePair(graph, candidateId, memberId, scoreOptions);
        affinityToGroup.set(candidateId, (affinityToGroup.get(candidateId) ?? 0) + pair.score);
        const best = bestPartner.get(candidateId);
        if (!best || pair.score > best.score) {
          bestPartner.set(candidateId, pair);
        }
      }
    };

    for (const candidate of pool) {
      if (!used.has(candidate.id) && affinityToGroup.size < 320) {
        affinityToGroup.set(candidate.id, 0);
      }
    }
    addCandidatesAround(anchor.id);
    refreshCandidateScores(anchor.id);

    while (memberIds.length < organizationTarget) {
      let bestCandidateId: string | null = null;
      let bestScore = 0;
      for (const [candidateId, score] of affinityToGroup) {
        const candidate = graph.organizationsById.get(candidateId);
        if (!candidate || used.has(candidateId)) {
          continue;
        }

        if ((pillarCounts.get(candidate.pillar) ?? 0) >= maxPerPillar) {
          continue;
        }

        if (score > bestScore) {
          bestScore = score;
          bestCandidateId = candidateId;
        }
      }

      if (!bestCandidateId || bestScore < 1.2) {
        break;
      }

      used.add(bestCandidateId);
      affinityToGroup.delete(bestCandidateId);
      memberIds.push(bestCandidateId);
      totalAffinity += bestScore;
      const candidate = graph.organizationsById.get(bestCandidateId);
      if (candidate) {
        pillarCounts.set(candidate.pillar, (pillarCounts.get(candidate.pillar) ?? 0) + 1);
      }

      addCandidatesAround(bestCandidateId);
      refreshCandidateScores(bestCandidateId);
    }

    if (memberIds.length < 4) {
      for (const memberId of memberIds) {
        if (memberId !== anchor.id) {
          used.delete(memberId);
        }
      }
      continue;
    }

    let internalTies = 0;
    let newIntroductions = 0;
    const internalTieWeight = new Map<string, number>();
    const internalTieCount = new Map<string, number>();
    for (let index = 0; index < memberIds.length; index += 1) {
      for (let nextIndex = index + 1; nextIndex < memberIds.length; nextIndex += 1) {
        const tie = graph.adjacency.get(memberIds[index])?.get(memberIds[nextIndex]);
        if (tie) {
          internalTies += 1;
          internalTieWeight.set(memberIds[index], (internalTieWeight.get(memberIds[index]) ?? 0) + tie.weight);
          internalTieWeight.set(memberIds[nextIndex], (internalTieWeight.get(memberIds[nextIndex]) ?? 0) + tie.weight);
          internalTieCount.set(memberIds[index], (internalTieCount.get(memberIds[index]) ?? 0) + 1);
          internalTieCount.set(memberIds[nextIndex], (internalTieCount.get(memberIds[nextIndex]) ?? 0) + 1);
        } else {
          newIntroductions += 1;
        }
      }
    }

    let organiserId = memberIds[0];
    let organiserScore = -1;
    for (const memberId of memberIds) {
      const organization = graph.organizationsById.get(memberId);
      if (!organization) {
        continue;
      }

      const convenerBonus = CONVENER_ACTOR_GROUPS.has(getActorGroup(organization)) ? 1.2 : 1;
      const score =
        ((internalTieWeight.get(memberId) ?? 0) * 2 + (graph.weightedDegree.get(memberId) ?? 0) * 0.35) *
        convenerBonus;
      if (score > organiserScore) {
        organiserScore = score;
        organiserId = memberId;
      }
    }

    const organiser = graph.organizationsById.get(organiserId);
    const organiserTies = internalTieCount.get(organiserId) ?? 0;
    const organiserDegree = graph.neighbors.get(organiserId)?.size ?? 0;
    const organiserReason = `Beste netwerkpositie: ${organiserTies} directe relatie${
      organiserTies === 1 ? "" : "s"
    } binnen deze groep en ${organiserDegree} door het hele ecosysteem${
      organiser && CONVENER_ACTOR_GROUPS.has(getActorGroup(organiser))
        ? `; profiel: ${getActorGroup(organiser).toLowerCase()}`
        : ""
    }`;

    const themeCounts = new Map<string, number>();
    for (const memberId of memberIds) {
      const pillar = graph.organizationsById.get(memberId)?.pillar;
      if (pillar && !GENERALIST_PILLARS.has(pillar)) {
        themeCounts.set(pillar, (themeCounts.get(pillar) ?? 0) + 1);
      }
    }
    const themePillars = Array.from(themeCounts.entries())
      .sort((first, second) => second[1] - first[1])
      .slice(0, 3)
      .map(([pillar]) => pillar);

    const members: EventMember[] = memberIds.map((memberId) => {
      if (memberId === anchor.id) {
        return { organizationId: memberId, reason: "Groepsanker: hoogste netwerkactiviteit in dit cluster" };
      }

      const best = bestPartner.get(memberId);
      const partnerName = best ? graph.organizationsById.get(best.aId === memberId ? best.bId : best.aId)?.name : null;
      const reason =
        best && best.reasons.length > 0
          ? `${best.reasons.slice(0, 2).join("; ")}${partnerName ? ` (aansluitend op ${partnerName})` : ""}`
          : "Complementair profiel binnen het groepsthema";
      return { organizationId: memberId, reason };
    });

    const pairCount = (memberIds.length * (memberIds.length - 1)) / 2;
    events.push({
      id: `event-${eventIndex}-${anchor.id}`,
      title: eventTitle(themePillars),
      themePillars,
      organiserId,
      organiserReason,
      members,
      attendeeEstimate: memberIds.length * options.delegatesPerOrganization,
      internalTies,
      newIntroductions,
      averageAffinity: pairCount > 0 ? totalAffinity / Math.max(1, memberIds.length - 1) : 0,
    });
  }

  return events;
}
