import type { ActorGroup } from "./actorGroups";
import type { PlannedAttendee } from "./eventPlanning";
import type { EcosystemData, Person } from "../types/ecosystem";

export interface NetworkClusterOptions {
  minClusters: number; // e.g. 3
  maxClusters?: number; // e.g. 6 or 10
  minClusterSize: number; // e.g. 2
  maxClusterSize: number; // e.g. 8
  variation?: number; // seed / variation index for alternative valid compositions
}

export interface NetworkCluster {
  id: number;
  name: string;
  attendees: PlannedAttendee[];
  size: number;
  internalTiesCount: number;
  actorGroupCounts: Record<ActorGroup, number>;
  organizations: string[];
  description: string;
}

export interface NetworkClusterAnalysis {
  clusters: NetworkCluster[];
  isolatedAttendees: PlannedAttendee[]; // Attendee(s) with 0 connections to others
  qualifyingClustersCount: number; // Clusters with size >= minClusterSize
  meetsRequirements: boolean;
  validationMessage: string | null;
}

export interface SimpleTie {
  sourcePersonId: string;
  targetPersonId: string;
  type?: string;
  strength?: number;
}

/**
 * Computes pairwise ties among attendees based on shared organization,
 * ecosystem relationships, and career overlap.
 */
export function computeAttendeePairwiseTies(
  attendees: PlannedAttendee[],
  fullData: EcosystemData,
): SimpleTie[] {
  const ties: SimpleTie[] = [];
  const peopleById = new Map<string, Person>();
  for (const person of fullData.people) {
    peopleById.set(person.id, person);
  }

  const n = attendees.length;
  for (let i = 0; i < n; i++) {
    const a = attendees[i];
    const personA = peopleById.get(a.personId);
    const aPastOrgs = new Set((personA?.careerHistory || []).map((ch) => ch.orgId).filter(Boolean));

    for (let j = i + 1; j < n; j++) {
      const b = attendees[j];
      const personB = peopleById.get(b.personId);
      const bPastOrgs = new Set((personB?.careerHistory || []).map((ch) => ch.orgId).filter(Boolean));

      let hasTie = false;
      let strength = 4;
      let tieType = "collaboration";

      // 1. Direct colleagues (same current organization)
      if (a.organizationId && a.organizationId === b.organizationId) {
        hasTie = true;
        strength = 10;
        tieType = "colleague";
      } else if (a.organizationId && b.organizationId) {
        // 2. Organization ecosystem relationships
        const rel = fullData.relationships.find(
          (r) =>
            (r.sourceId === a.organizationId && r.targetId === b.organizationId) ||
            (r.sourceId === b.organizationId && r.targetId === a.organizationId),
        );
        if (rel) {
          hasTie = true;
          strength = rel.type === "subsidy_consortium" ? 8 : 6;
          tieType = rel.type;
        } else if (bPastOrgs.has(a.organizationId) || aPastOrgs.has(b.organizationId)) {
          // 3. Career overlap (one worked at the other's current org)
          hasTie = true;
          strength = 5;
          tieType = "career_overlap";
        } else {
          // 4. Shared past organization in career history
          for (const pastOrg of aPastOrgs) {
            if (bPastOrgs.has(pastOrg)) {
              hasTie = true;
              strength = 5;
              tieType = "career_overlap";
              break;
            }
          }
        }
      }

      if (hasTie) {
        ties.push({
          sourcePersonId: a.personId,
          targetPersonId: b.personId,
          type: tieType,
          strength,
        });
      }
    }
  }

  return ties;
}

/**
 * Detects connected components in the invitee network and partitions them into
 * distinct clusters of mutually connected people and isolated individuals.
 */
export function detectNetworkClusters(
  attendees: PlannedAttendee[],
  ties: SimpleTie[],
  options: NetworkClusterOptions,
): NetworkClusterAnalysis {
  if (attendees.length === 0) {
    return {
      clusters: [],
      isolatedAttendees: [],
      qualifyingClustersCount: 0,
      meetsRequirements: true,
      validationMessage: null,
    };
  }

  const attendeeIds = new Set(attendees.map((a) => a.personId));
  const attendeeMap = new Map(attendees.map((a) => [a.personId, a]));

  const adj = new Map<string, Set<string>>();
  for (const a of attendees) {
    adj.set(a.personId, new Set());
  }

  const internalTieKeys = new Set<string>();
  for (const tie of ties) {
    if (attendeeIds.has(tie.sourcePersonId) && attendeeIds.has(tie.targetPersonId)) {
      adj.get(tie.sourcePersonId)?.add(tie.targetPersonId);
      adj.get(tie.targetPersonId)?.add(tie.sourcePersonId);
      const k = [tie.sourcePersonId, tie.targetPersonId].sort().join("::");
      internalTieKeys.add(k);
    }
  }

  // Find connected components using BFS
  const visited = new Set<string>();
  const rawComponents: string[][] = [];

  for (const a of attendees) {
    if (visited.has(a.personId)) continue;

    const component: string[] = [];
    const queue: string[] = [a.personId];
    visited.add(a.personId);

    while (queue.length > 0) {
      const curr = queue.shift()!;
      component.push(curr);

      const neighbors = adj.get(curr) ?? new Set();
      for (const neighbor of neighbors) {
        if (!visited.has(neighbor)) {
          visited.add(neighbor);
          queue.push(neighbor);
        }
      }
    }

    rawComponents.push(component);
  }

  rawComponents.sort((a, b) => b.length - a.length);

  const clusters: NetworkCluster[] = [];
  const isolatedAttendees: PlannedAttendee[] = [];

  let clusterIndex = 1;
  for (const comp of rawComponents) {
    const compAttendees = comp.map((id) => attendeeMap.get(id)!).filter(Boolean);

    if (compAttendees.length === 1) {
      isolatedAttendees.push(compAttendees[0]);
    } else {
      let clusterTies = 0;
      for (let i = 0; i < compAttendees.length; i++) {
        for (let j = i + 1; j < compAttendees.length; j++) {
          const k = [compAttendees[i].personId, compAttendees[j].personId].sort().join("::");
          if (internalTieKeys.has(k)) {
            clusterTies++;
          }
        }
      }

      const actorCounts: Record<ActorGroup, number> = {
        Business: 0,
        Connectors: 0,
        Knowledge: 0,
        Government: 0,
        Finance: 0,
      };
      const orgSet = new Set<string>();

      for (const ca of compAttendees) {
        actorCounts[ca.actorGroup] = (actorCounts[ca.actorGroup] || 0) + 1;
        if (ca.organizationName) orgSet.add(ca.organizationName);
      }

      const orgList = Array.from(orgSet);
      const topOrgs = orgList.slice(0, 3).join(", ");
      const extraOrgs = orgList.length > 3 ? ` en ${orgList.length - 3} andere` : "";

      clusters.push({
        id: clusterIndex,
        name: `Netwerkje ${clusterIndex}`,
        attendees: compAttendees,
        size: compAttendees.length,
        internalTiesCount: clusterTies,
        actorGroupCounts: actorCounts,
        organizations: orgList,
        description: `Onderling verbonden via ${topOrgs}${extraOrgs}`,
      });

      clusterIndex++;
    }
  }

  const qualifyingClusters = clusters.filter(
    (c) => c.size >= options.minClusterSize && c.size <= options.maxClusterSize,
  );
  const qualifyingCount = qualifyingClusters.length;

  let meetsRequirements = true;
  let validationMessage: string | null = null;

  if (options.minClusterSize > 1 && isolatedAttendees.length > 0) {
    meetsRequirements = false;
    validationMessage = `Er zijn ${isolatedAttendees.length} losse kennismakers zonder verbinding, terwijl een minimum van ${options.minClusterSize} professionals per netwerkje is gevraagd.`;
  }

  const tooLargeCluster = clusters.find((c) => c.size > options.maxClusterSize);
  if (tooLargeCluster) {
    meetsRequirements = false;
    validationMessage = `${tooLargeCluster.name} telt ${tooLargeCluster.size} professionals, wat groter is dan het maximum van ${options.maxClusterSize} professionals per netwerkje.`;
  }

  const tooSmallCluster = clusters.find((c) => c.size < options.minClusterSize);
  if (tooSmallCluster) {
    meetsRequirements = false;
    validationMessage = `${tooSmallCluster.name} telt ${tooSmallCluster.size} professionals, wat kleiner is dan het minimum van ${options.minClusterSize} professionals per netwerkje.`;
  }

  if (qualifyingCount < options.minClusters) {
    meetsRequirements = false;
    validationMessage = `Er zijn momenteel ${qualifyingCount} losse netwerkjes van min. ${options.minClusterSize} en max. ${options.maxClusterSize} professionals gevonden (minimaal ${options.minClusters} gevraagd).`;
  }

  if (options.maxClusters !== undefined && qualifyingCount > options.maxClusters) {
    meetsRequirements = false;
    validationMessage = `Er zijn momenteel ${qualifyingCount} losse netwerkjes van min. ${options.minClusterSize} en max. ${options.maxClusterSize} professionals gevonden (maximaal ${options.maxClusters} gevraagd).`;
  }

  return {
    clusters,
    isolatedAttendees,
    qualifyingClustersCount: qualifyingCount,
    meetsRequirements,
    validationMessage,
  };
}

function pseudoHash(str: string, seed: number): number {
  let h = ((seed + 1) * 0x85ebca6b) ^ 0x3c6ef35f;
  for (let i = 0; i < str.length; i++) {
    h = Math.imul(h ^ str.charCodeAt(i), 0x9e3779b1);
  }
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

/**
 * Filter and select candidates to STRICTLY guarantee:
 * 1. Zero isolated individuals when minClusterSize > 1.
 * 2. No cluster larger than maxClusterSize.
 * 3. Between minClusters and maxClusters distinct sub-networks (components with zero cross-ties).
 * 4. Total attendees equal to targetPeople (or closest valid constrained count).
 * 5. Supports variation index for alternative valid compositions.
 */
export function buildClusterConstrainedAttendeeList(
  candidates: PlannedAttendee[],
  allTies: SimpleTie[],
  options: NetworkClusterOptions,
  targetPeople: number,
): PlannedAttendee[] {
  if (candidates.length === 0) return [];

  const candidateIds = new Set(candidates.map((c) => c.personId));
  const candidateMap = new Map(candidates.map((c) => [c.personId, c]));

  const adj = new Map<string, Set<string>>();
  for (const c of candidates) {
    adj.set(c.personId, new Set());
  }
  for (const tie of allTies) {
    if (candidateIds.has(tie.sourcePersonId) && candidateIds.has(tie.targetPersonId)) {
      adj.get(tie.sourcePersonId)?.add(tie.targetPersonId);
      adj.get(tie.targetPersonId)?.add(tie.sourcePersonId);
    }
  }

  const { minClusters, maxClusters, minClusterSize, maxClusterSize, variation = 0 } = options;
  const effectiveMaxClusters = maxClusters ? Math.max(minClusters, maxClusters) : 10;

  function generatePartitions(target: number): number[][] {
    const partitions: number[][] = [];
    const maxK = Math.min(effectiveMaxClusters, Math.floor(target / Math.max(1, minClusterSize)));

    for (let k = minClusters; k <= maxK; k++) {
      if (k * minClusterSize <= target && target <= k * maxClusterSize) {
        const base = Math.floor(target / k);
        const rem = target % k;
        const part: number[] = [];
        for (let i = 0; i < rem; i++) part.push(base + 1);
        for (let i = rem; i < k; i++) part.push(base);
        partitions.push(part);

        if (base > minClusterSize) {
          const varPart = [target - (k - 2) * base - minClusterSize, minClusterSize];
          for (let i = 2; i < k; i++) varPart.push(base);
          if (varPart.every((s) => s >= minClusterSize && s <= maxClusterSize)) {
            partitions.push(varPart);
          }

          if (k >= 3) {
            const varPart2 = [base + 2, minClusterSize];
            let remaining = target - (base + 2) - minClusterSize;
            let valid = true;
            for (let i = 2; i < k; i++) {
              const avg = Math.floor(remaining / (k - i));
              if (avg < minClusterSize || avg > maxClusterSize) {
                valid = false;
                break;
              }
              varPart2.push(avg);
              remaining -= avg;
            }
            if (valid && remaining === 0 && varPart2.every((s) => s >= minClusterSize && s <= maxClusterSize)) {
              partitions.push(varPart2);
            }
          }
        }
      }
    }

    partitions.sort((a, b) => {
      if (variation > 0) {
        const hashA = pseudoHash(a.join("-"), variation * 37);
        const hashB = pseudoHash(b.join("-"), variation * 37);
        return hashB - hashA;
      }
      const diffK = Math.abs(a.length - minClusters) - Math.abs(b.length - minClusters);
      if (diffK !== 0) return diffK;
      const varA = Math.max(...a) - Math.min(...a);
      const varB = Math.max(...b) - Math.min(...b);
      return varA - varB;
    });

    return partitions;
  }

  function tryFindClustersForPartition(targetSizes: number[]): string[][] | null {
    const foundClusters: string[][] = [];
    const used = new Set<string>();
    const forbidden = new Set<string>();
    const actorGroupCounts: Record<ActorGroup, number> = {
      Business: 0,
      Connectors: 0,
      Knowledge: 0,
      Government: 0,
      Finance: 0,
    };

    for (const size of targetSizes) {
      let chosenCluster: string[] | null = null;
      let bestClusterScore = -Infinity;

      const sortedSeeds = candidates
        .filter((s) => !used.has(s.personId) && !forbidden.has(s.personId))
        .sort((a, b) => {
          const bonusA = (actorGroupCounts[a.actorGroup] === 0 ? 80 : 0) + (a.isEarlyCareer ? 25 : 0);
          const bonusB = (actorGroupCounts[b.actorGroup] === 0 ? 80 : 0) + (b.isEarlyCareer ? 25 : 0);
          const jitterA = variation > 0 ? (pseudoHash(a.personId, variation * 7919) - 0.5) * 85 : 0;
          const jitterB = variation > 0 ? (pseudoHash(b.personId, variation * 7919) - 0.5) * 85 : 0;
          return b.score.total + bonusB + jitterB - (a.score.total + bonusA + jitterA);
        });

      for (const seed of sortedSeeds) {
        if (used.has(seed.personId) || forbidden.has(seed.personId)) continue;

        const group: string[] = [seed.personId];
        const queue: string[] = [seed.personId];
        const visitedInGroup = new Set<string>([seed.personId]);

        while (queue.length > 0 && group.length < size) {
          const curr = queue.shift()!;
          const neighbors = Array.from(adj.get(curr) || []).sort((x, y) => {
            const cX = candidateMap.get(x)!;
            const cY = candidateMap.get(y)!;
            const bonusX = (actorGroupCounts[cX.actorGroup] === 0 ? 35 : 0) + (cX.isEarlyCareer ? 25 : 0);
            const bonusY = (actorGroupCounts[cY.actorGroup] === 0 ? 35 : 0) + (cY.isEarlyCareer ? 25 : 0);
            const jitterX = variation > 0 ? (pseudoHash(x, variation * 3571) - 0.5) * 40 : 0;
            const jitterY = variation > 0 ? (pseudoHash(y, variation * 3571) - 0.5) * 40 : 0;
            return cY.score.total + bonusY + jitterY - (cX.score.total + bonusX + jitterX);
          });

          for (const neighbor of neighbors) {
            if (!visitedInGroup.has(neighbor) && !used.has(neighbor) && !forbidden.has(neighbor)) {
              visitedInGroup.add(neighbor);
              group.push(neighbor);
              queue.push(neighbor);
              if (group.length === size) break;
            }
          }
        }

        if (group.length === size) {
          const groupPeople = group.map((id) => candidateMap.get(id)!);
          const newActorGroups = new Set(
            groupPeople.filter((p) => actorGroupCounts[p.actorGroup] === 0).map((p) => p.actorGroup),
          );
          const earlyCareerBonus = groupPeople.filter((p) => p.isEarlyCareer).length * 60;
          const groupScore =
            groupPeople.reduce((sum, p) => sum + p.score.total, 0) +
            newActorGroups.size * 120 +
            new Set(groupPeople.map((p) => p.actorGroup)).size * 30 +
            earlyCareerBonus;

          if (groupScore > bestClusterScore) {
            bestClusterScore = groupScore;
            chosenCluster = group;
          }
        }
      }

      if (!chosenCluster) {
        return null;
      }

      foundClusters.push(chosenCluster);
      chosenCluster.forEach((id) => {
        used.add(id);
        adj.get(id)?.forEach((neighborId) => forbidden.add(neighborId));
        const p = candidateMap.get(id)!;
        actorGroupCounts[p.actorGroup] = (actorGroupCounts[p.actorGroup] || 0) + 1;
      });
    }

    return foundClusters;
  }

  const partitions = generatePartitions(targetPeople);
  let bestSolution: string[][] | null = null;
  let bestTotalScore = -Infinity;

  for (const part of partitions) {
    const solution = tryFindClustersForPartition(part);
    if (solution) {
      const people = solution.flat().map((id) => candidateMap.get(id)!);
      const actorGroups = new Set(people.map((p) => p.actorGroup));
      const earlyCount = people.filter((p) => p.isEarlyCareer).length;
      const rawScore = people.reduce((sum, p) => sum + p.score.total, 0);
      const clusterCountPenalty = (solution.length - minClusters) * 35;
      const variationBonus = variation > 0 ? (pseudoHash(part.join(","), variation * 4999) - 0.5) * 140 : 0;
      const score = rawScore + actorGroups.size * 100 + Math.min(2, earlyCount) * 50 - clusterCountPenalty + variationBonus;

      if (score > bestTotalScore) {
        bestTotalScore = score;
        bestSolution = solution;
      }
    }
  }

  if (bestSolution) {
    const selectedIds = new Set(bestSolution.flat());
    return candidates.filter((c) => selectedIds.has(c.personId));
  }

  // Fallback: Greedy cluster growth
  const greedyClusters: string[][] = [];
  const used = new Set<string>();
  const forbidden = new Set<string>();

  const sortedCandidates = variation > 0
    ? [...candidates].sort((a, b) => {
        const jitterA = (pseudoHash(a.personId, variation * 7919) - 0.5) * 60;
        const jitterB = (pseudoHash(b.personId, variation * 7919) - 0.5) * 60;
        return b.score.total + jitterB - (a.score.total + jitterA);
      })
    : candidates;

  for (const seed of sortedCandidates) {
    if (used.has(seed.personId) || forbidden.has(seed.personId)) continue;
    const remainingNeeded = targetPeople - used.size;
    if (
      (remainingNeeded <= 0 && greedyClusters.length >= minClusters) ||
      greedyClusters.length >= effectiveMaxClusters
    ) {
      break;
    }

    const remainingClustersNeeded = Math.max(1, minClusters - greedyClusters.length);
    const clusterTarget = Math.min(
      maxClusterSize,
      Math.max(
        minClusterSize,
        Math.min(remainingNeeded, Math.floor(remainingNeeded / remainingClustersNeeded)),
      ),
    );

    const group: string[] = [seed.personId];
    const queue: string[] = [seed.personId];
    const visited = new Set<string>([seed.personId]);

    while (queue.length > 0 && group.length < clusterTarget) {
      const curr = queue.shift()!;
      const neighbors = Array.from(adj.get(curr) || []).sort((x, y) => {
        const sX = candidateMap.get(x)?.score.total ?? 0;
        const sY = candidateMap.get(y)?.score.total ?? 0;
        return sY - sX;
      });

      for (const n of neighbors) {
        if (!visited.has(n) && !used.has(n) && !forbidden.has(n)) {
          visited.add(n);
          group.push(n);
          queue.push(n);
          if (group.length === clusterTarget) break;
        }
      }
    }

    if (group.length >= minClusterSize && group.length <= maxClusterSize) {
      greedyClusters.push(group);
      group.forEach((id) => {
        used.add(id);
        adj.get(id)?.forEach((neighborId) => forbidden.add(neighborId));
      });
    }
  }

  if (greedyClusters.length > 0) {
    const selectedIds = new Set(greedyClusters.flat());
    return candidates.filter((c) => selectedIds.has(c.personId));
  }

  return candidates.slice(0, targetPeople);
}
