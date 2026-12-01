import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  forceSimulation,
  forceLink,
  forceManyBody,
  forceCollide,
  forceX,
  forceY,
  type Simulation,
  type SimulationNodeDatum,
  type SimulationLinkDatum,
} from "d3-force";
import { zoom, zoomIdentity, type ZoomBehavior, type ZoomTransform } from "d3-zoom";
import { select } from "d3-selection";
import "d3-transition";
import { NetworkBlueprintGrid } from "../components/common/NetworkBlueprintGrid";
import { NetworkViewportControls } from "../components/common/NetworkViewportControls";
import { useContainerSize } from "../hooks/useContainerSize";
import {
  applyWorldGridTransform,
  computeDeterministicCurveSign,
  computeFitTransform,
  computeOrganicHull,
  drawCanvasOrganicHull,
  type OrganicHullGeometry,
} from "../lib/networkGraphCore";
import type { EcosystemData, Organization, Relationship, RelationshipType, Person } from "../types/ecosystem";
import { ExplorerTopBar } from "../components/layout/ExplorerTopBar";
import { Legend } from "../components/layout/Legend";
import { FilterSidebar } from "../components/layout/FilterSidebar";
import { IsolatedOrganizationsDrawer } from "../components/features/IsolatedOrganizationsDrawer";
import {
  colorForPillar,
  RELATIONSHIP_COLORS,
  colorForOrganizationKey,
  withOpacity,
} from "../lib/colors";
import {
  type ActorGroup,
  type OrganizationColorMode,
  getActorGroup,
} from "../lib/actorGroups";
import {
  useTranslation,
  translatePillar,
  translateActorGroup,
  translateRelationshipType,
} from "../lib/i18n";
import type { FilterState } from "../lib/filters";

export interface NetworkViewProps {
  activeView?: string;
  isVisible?: boolean;
  data: EcosystemData;
  fullData: EcosystemData;
  selectedOrganization?: Organization | null;
  onSelectOrganization?: (org: Organization | null) => void;
  theme?: "light" | "dark";
  filters?: FilterState;
  onFiltersChange?: (next: FilterState) => void;
  onResetFilters?: () => void;
  onStepBack?: () => void;
  canStepBack?: boolean;
  canResetFilters?: boolean;
  onToggleFilters?: () => void;
  onViewModeChange?: (mode: "map" | "network") => void;
  people?: Person[];
  totalPeopleCount?: number;
  onSelectPerson?: (person: Person, org: Organization) => void;

  // Lifted 4 pill states
  isLegendOpen: boolean;
  setIsLegendOpen: React.Dispatch<React.SetStateAction<boolean>> | ((open: boolean) => void);
  isOrgsOpen: boolean;
  setIsOrgsOpen: React.Dispatch<React.SetStateAction<boolean>> | ((open: boolean) => void);
  isProsOpen: boolean;
  setIsProsOpen: React.Dispatch<React.SetStateAction<boolean>> | ((open: boolean) => void);
  isFilterOpen: boolean;
  setIsFilterOpen: React.Dispatch<React.SetStateAction<boolean>> | ((open: boolean) => void);
}

export interface NetworkNode extends SimulationNodeDatum {
  id: string;
  name: string;
  pillar: string;
  city: string;
  fte: number;
  degree: number;
  isConnected: boolean;
  rawOrg: Organization;
  radius: number;
  communityId: number;
  communityCenter: { x: number; y: number };
  isTopInCommunity?: boolean;
  targetX?: number;
  targetY?: number;
  isAnchor?: boolean;
  isMultiHub?: boolean;
  isSingleHub?: boolean;
  isLeaf?: boolean;
  isOutside?: boolean;
}

export interface NetworkLink extends SimulationLinkDatum<NetworkNode> {
  source: string | NetworkNode;
  target: string | NetworkNode;
  type: RelationshipType;
  strength: number;
  label: string;
  rawRel: Relationship;
  isBridge: boolean;
  sharedNeighbors: number;
  curveSign: number;
}

export interface SubCommunity {
  id: number;
  name: string;
  nodes: NetworkNode[];
  totalDegree: number;
  center: { x: number; y: number };
  radius: number;
  topNode: NetworkNode;
  isStrongCollaboration: boolean;
  internalEdges: number;
  density: number;
}

function getNodeId(value: string | number | NetworkNode | undefined): string {
  if (typeof value === "object" && value !== null) {
    return String(value.id);
  }
  return String(value ?? "");
}

function formatCommunityName(topNode: Organization, count: number, t: (k: string, p?: Record<string, string | number>) => string): string {
  // Communities are named after their best-connected organisation (short name when available).
  const name = topNode.shortName || topNode.name;
  const cleanName = name.length > 24 ? `${name.slice(0, 22)}…` : name;
  return t("community_default", { name: cleanName, count });
}

// Determines dominant sector colors for organic community blob auras directly from PILLAR_CONFIG
function getCommunitySectorColor(
  nodes: NetworkNode[],
  isDark: boolean,
  t?: (k: string) => string
): { fill: string; stroke: string; label: string } {
  const counts: Record<string, number> = {};
  for (const n of nodes) {
    if (n.pillar) {
      counts[n.pillar] = (counts[n.pillar] || 0) + 1;
    }
  }
  let dominant = "Cross-cutting";
  let maxCount = 0;
  for (const [pillar, count] of Object.entries(counts)) {
    if (count > maxCount) {
      maxCount = count;
      dominant = pillar;
    }
  }

  const baseColor = colorForPillar(dominant, isDark ? "dark" : "light");
  return {
    fill: withOpacity(baseColor, 0.03),
    stroke: withOpacity(baseColor, 0.2),
    label: translatePillar(dominant, t),
  };
}

// Dynamic positioning and sizing for the isolated organizations sphere:
// Scales up to radius 125 for the complete 4,418 companies pool
function getIsolatedBallConfig(count: number) {
  const isLarge = count > 2000;
  return {
    x: isLarge ? 1380 : 1300,
    y: 0,
    radius: isLarge ? 125 : 92,
    isLarge,
  };
}

export const NetworkView: React.FC<NetworkViewProps> = React.memo(({
  activeView,
  isVisible = true,
  data,
  fullData,
  selectedOrganization,
  onSelectOrganization,
  theme = "light",
  filters,
  onFiltersChange,
  onResetFilters,
  onStepBack,
  canStepBack = false,
  canResetFilters = false,
  onToggleFilters: _onToggleFilters,
  onViewModeChange,
  people,
  totalPeopleCount,
  onSelectPerson,
  isLegendOpen,
  setIsLegendOpen,
  isOrgsOpen,
  setIsOrgsOpen,
  isProsOpen,
  setIsProsOpen,
  isFilterOpen,
  setIsFilterOpen,
}) => {
  const { t } = useTranslation();
  const [containerRef, size] = useContainerSize<HTMLDivElement>();
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const gridRef = useRef<HTMLDivElement | null>(null);

  // Local filter states (synchronized with props if provided)
  const [scope, _setScope] = useState<"connected" | "all">("connected");
  const [hoveredNode, setHoveredNode] = useState<NetworkNode | null>(null);
  const [activeCommunityFilter, _setActiveCommunityFilter] = useState<number | null>(null);
  const [activePillarFilter, setActivePillarFilter] = useState<string | null>(null);
  const [activeRelTypeFilter, setActiveRelTypeFilter] = useState<RelationshipType | null>(null);

  const effectiveScope = filters?.networkScope ?? scope;
  const colorMode: OrganizationColorMode = filters?.colorMode ?? "pillar";

  const activeFilterCount = useMemo(() => {
    if (!filters) return 0;
    let count = 0;
    if (filters.pillars.length > 0) count++;
    if (filters.actorGroups.length > 0) count++;
    if (filters.types.length > 0) count++;
    if (filters.phases.length > 0) count++;
    if (filters.cities.length > 0) count++;
    if (filters.minFte > 0) count++;
    if ((filters.minConnections ?? 0) > 0 || filters.maxConnections !== undefined) count++;
    if ((filters.minRelationshipStrength ?? 1) > 1) count++;
    if (filters.relationshipTypes !== undefined && filters.relationshipTypes.length > 0) count++;
    if (
      (filters.connectionSectorsA?.length ?? 0) > 0 ||
      (filters.connectionActorGroupsA?.length ?? 0) > 0 ||
      (filters.connectionSectorsB?.length ?? 0) > 0 ||
      (filters.connectionActorGroupsB?.length ?? 0) > 0
    ) {
      count++;
    }
    return count;
  }, [filters]);

  // Mutable refs for physics simulation & rendering
  const nodesRef = useRef<NetworkNode[]>([]);
  const nodeMapRef = useRef<Map<string, NetworkNode>>(new Map());
  const linksRef = useRef<NetworkLink[]>([]);
  const communitiesRef = useRef<SubCommunity[]>([]);
  const simulationRef = useRef<Simulation<NetworkNode, NetworkLink> | null>(null);
  const zoomBehaviorRef = useRef<ZoomBehavior<HTMLCanvasElement, unknown> | null>(null);
  const currentTransformRef = useRef<ZoomTransform>(zoomIdentity);
  const isRenderRequestedRef = useRef(false);
  const renderRafIdRef = useRef<number | null>(null);
  const hasInitiallyFittedRef = useRef(false);

  // Hover refs to completely decouple mouse movements from component re-renders
  const hoveredNodeRef = useRef<NetworkNode | null>(null);
  const lastHoveredIdRef = useRef<string | null>(null);

  // Drag state refs
  const dragNodeRef = useRef<NetworkNode | null>(null);
  const dragStartPosRef = useRef<{ x: number; y: number }>({ x: 0, y: 0 });
  const isDraggingRef = useRef(false);
  const bgPointerDownPosRef = useRef<{ x: number; y: number } | null>(null);

  // Grotere Bal state and refs for isolated organizations without connections
  const [isIsolatedModalOpen, setIsIsolatedModalOpen] = useState(false);
  const isHoveringBallRef = useRef(false);
  const ballOverlayRef = useRef<HTMLDivElement | null>(null);
  const nodePositionCacheRef = useRef<Map<string, { x: number; y: number; vx?: number; vy?: number }>>(new Map());
  const miniNetworkComponentsRef = useRef<Organization[][]>([]);
  const isolatedOrgsRef = useRef<Organization[]>([]);

  // Cached DOM rect & precomputed hull geometry for 120Hz zero-layout-thrash frames
  const canvasRectRef = useRef<DOMRect | null>(null);
  const getCanvasRect = useCallback((): DOMRect | null => {
    if (canvasRectRef.current) return canvasRectRef.current;
    const canvas = canvasRef.current;
    if (!canvas) return null;
    const rect = canvas.getBoundingClientRect();
    canvasRectRef.current = rect;
    return rect;
  }, []);

  const updateBallOverlayPosition = useCallback(() => {
    const el = ballOverlayRef.current;
    if (!el || isolatedOrgsRef.current.length === 0) return;
    const count = isolatedOrgsRef.current.length;
    const ball = getIsolatedBallConfig(count);
    const t = currentTransformRef.current;
    const screenX = t.x + ball.x * t.k;
    const screenY = t.y + ball.y * t.k;
    const r = (isHoveringBallRef.current ? ball.radius + 3 : ball.radius) * t.k;
    el.style.left = `${screenX - r}px`;
    el.style.top = `${screenY - r}px`;
    el.style.width = `${r * 2}px`;
    el.style.height = `${r * 2}px`;
    el.title = `${count.toLocaleString()} organisaties buiten het netwerk (klik om te bekijken)`;
  }, []);

  useEffect(() => {
    const syncRect = () => {
      if (canvasRef.current) {
        canvasRectRef.current = canvasRef.current.getBoundingClientRect();
      }
    };
    syncRect();
    window.addEventListener("resize", syncRect, { passive: true });
    window.addEventListener("scroll", syncRect, { passive: true, capture: true });
    return () => {
      window.removeEventListener("resize", syncRect);
      window.removeEventListener("scroll", syncRect, true);
    };
  }, [size.width, size.height, isVisible]);

  interface CachedCommunityHull {
    nodes: NetworkNode[];
    geometry: OrganicHullGeometry;
  }
  const communityHullsRef = useRef<CachedCommunityHull[]>([]);

  const recomputeCommunityHulls = useCallback(() => {
    const nextHulls: CachedCommunityHull[] = [];
    for (const comp of communitiesRef.current) {
      if (!comp.isStrongCollaboration || comp.nodes.length < 3) continue;

      const validPoints: { x: number; y: number; r: number }[] = [];
      for (const n of comp.nodes) {
        if (typeof n.x === "number" && typeof n.y === "number") {
          validPoints.push({ x: n.x, y: n.y, r: n.radius });
        }
      }
      if (validPoints.length < 3) continue;

      const geometry = computeOrganicHull(validPoints, 35, 16);
      if (geometry) {
        nextHulls.push({ nodes: comp.nodes, geometry });
      }
    }
    communityHullsRef.current = nextHulls;
  }, []);

  // 1. Community Detection (LPA) & Jaccard Bridge Detection
  const { graphData, communities, isolatedOrgs } = useMemo(() => {
    const orgMap = new Map(fullData.organizations.map((o) => [o.id, o]));

    // Preserve existing node positions across layout recalculations
    const existingPos = new Map<string, { x: number; y: number; vx?: number; vy?: number }>();
    for (const node of nodesRef.current) {
      if (node.x !== undefined && node.y !== undefined) {
        existingPos.set(node.id, { x: node.x, y: node.y, vx: node.vx, vy: node.vy });
      }
    }

    const isTalentOnly = filters?.networkTalentOnly !== false;

    // Base organizations & relationships respect sidebar filters (data) plus legend quick filters
    let filteredBaseOrgs = data.organizations;
    if (activePillarFilter) {
      filteredBaseOrgs = filteredBaseOrgs.filter((o) => o.pillar === activePillarFilter);
    }
    const filteredBaseOrgIds = new Set(filteredBaseOrgs.map((o) => o.id));

    const allIntraRels = fullData.relationships.length > 0 ? fullData.relationships : data.relationships;

    // Full degree map across all intra-ZH relationships (identifies network vs isolated organisations)
    const fullDegreeMap = new Map<string, number>();
    for (const rel of allIntraRels) {
      fullDegreeMap.set(rel.sourceId, (fullDegreeMap.get(rel.sourceId) ?? 0) + 1);
      fullDegreeMap.set(rel.targetId, (fullDegreeMap.get(rel.targetId) ?? 0) + 1);
    }

    const hasRelFilter =
      Boolean(activeRelTypeFilter) ||
      (filters?.relationshipTypes !== undefined && filters.relationshipTypes.length > 0) ||
      (filters?.minRelationshipStrength !== undefined && filters.minRelationshipStrength > 1);

    const activeRelPool = data.relationships.filter((rel) => {
      if (activeRelTypeFilter && rel.type !== activeRelTypeFilter) return false;
      return true;
    });

    const filteredRelDegreeMap = new Map<string, number>();
    for (const rel of activeRelPool) {
      filteredRelDegreeMap.set(rel.sourceId, (filteredRelDegreeMap.get(rel.sourceId) ?? 0) + 1);
      filteredRelDegreeMap.set(rel.targetId, (filteredRelDegreeMap.get(rel.targetId) ?? 0) + 1);
    }

    // Connected organisations within the filtered dataset
    const allConnectedOrgs = filteredBaseOrgs.filter((o: Organization) =>
      hasRelFilter ? (filteredRelDegreeMap.get(o.id) ?? 0) > 0 : (fullDegreeMap.get(o.id) ?? 0) > 0
    );

    const targetNetworkOrgs = isTalentOnly
      ? allConnectedOrgs.filter((o) => o.hasLinkedTalent !== false)
      : allConnectedOrgs;
    const targetNetworkOrgIds = new Set(targetNetworkOrgs.map((o) => o.id));

    // Isolated organizations pool (degree 0 in full network, respecting active sidebar/legend filters)
    const isolatedPool = filteredBaseOrgs.filter(
      (o) => (fullDegreeMap.get(o.id) ?? 0) === 0 && filteredBaseOrgIds.has(o.id)
    );
    isolatedOrgsRef.current = isolatedPool;
    const isolatedActiveOrgs = isolatedPool;

    // Active relationships in this view (respecting sidebar relationship filters + legend filters):
    const candidateRels = activeRelPool.filter((rel) => {
      if (!targetNetworkOrgIds.has(rel.sourceId) || !targetNetworkOrgIds.has(rel.targetId)) {
        return false;
      }
      if (activePillarFilter) {
        const srcP = orgMap.get(rel.sourceId)?.pillar;
        const tgtP = orgMap.get(rel.targetId)?.pillar;
        if (srcP !== activePillarFilter && tgtP !== activePillarFilter) return false;
      }
      return true;
    });

    // Degree centrality map for candidate relationships
    const degreeMap = new Map<string, number>();
    for (const rel of candidateRels) {
      degreeMap.set(rel.sourceId, (degreeMap.get(rel.sourceId) ?? 0) + 1);
      degreeMap.set(rel.targetId, (degreeMap.get(rel.targetId) ?? 0) + 1);
    }

    // Active organisations in this view:
    let activeOrgs = targetNetworkOrgs;
    if (activePillarFilter) {
      activeOrgs = activeOrgs.filter((o) => o.pillar === activePillarFilter);
    }
    const activeOrgIds = new Set(activeOrgs.map((o: Organization) => o.id));

    // Build adjacency set for Jaccard and LPA
    const adj = new Map<string, Set<string>>();
    const edgeWeights = new Map<string, number>();
    for (const id of activeOrgIds) {
      adj.set(id, new Set());
    }

    for (const rel of candidateRels) {
      if (activeOrgIds.has(rel.sourceId) && activeOrgIds.has(rel.targetId)) {
        adj.get(rel.sourceId)!.add(rel.targetId);
        adj.get(rel.targetId)!.add(rel.sourceId);
        const pairKey = [rel.sourceId, rel.targetId].sort().join("--");
        edgeWeights.set(pairKey, rel.strength || 3);
      }
    }

    // Helper: Shared neighbors count
    const getSharedNeighbors = (u: string, v: string): number => {
      const setA = adj.get(u);
      const setB = adj.get(v);
      if (!setA || !setB) return 0;
      let count = 0;
      for (const x of setA) {
        if (setB.has(x)) count++;
      }
      return count;
    };

    // High-Resolution Hub-Centered Community Detection
    const connectedActiveOrgs = activeOrgs.filter((o: Organization) => (adj.get(o.id)?.size ?? 0) > 0);
    const outsideOrgsWithZeroLocalRel = activeOrgs.filter((o: Organization) => (adj.get(o.id)?.size ?? 0) === 0);

    const connectedCount = connectedActiveOrgs.length;
    const targetK = connectedCount < 6
      ? Math.max(1, connectedCount)
      : Math.min(5, Math.max(2, connectedCount >= 100 ? 5 : connectedCount >= 35 ? 3 : 2));

    // Sort connected organizations by collaboration degree descending
    const sortedOrgs = [...connectedActiveOrgs].sort(
      (a, b) => (degreeMap.get(b.id) ?? 0) - (degreeMap.get(a.id) ?? 0)
    );

    // Select diverse anchor hubs: avoid redundant anchors that heavily overlap
    const anchors: Organization[] = [];
    for (const cand of sortedOrgs) {
      if (anchors.length >= targetK) break;
      const candNeighbors = adj.get(cand.id) || new Set<string>();
      let isTooClose = false;
      for (const existingAnchor of anchors) {
        if (candNeighbors.has(existingAnchor.id)) {
          const shared = getSharedNeighbors(cand.id, existingAnchor.id);
          const union = new Set([...candNeighbors, ...(adj.get(existingAnchor.id) || [])]).size;
          if (union > 0 && shared / union > 0.55) {
            isTooClose = true;
            break;
          }
        }
      }
      if (!isTooClose || anchors.length === 0) {
        anchors.push(cand);
      }
    }
    if (anchors.length < targetK) {
      for (const cand of sortedOrgs) {
        if (anchors.length >= targetK) break;
        if (!anchors.some((a) => a.id === cand.id)) {
          anchors.push(cand);
        }
      }
    }

    // Identify the Central Connected Network: all nodes reachable from ANY anchor
    const centralOrgIds = new Set<string>();
    const queue: string[] = [];

    for (const a of anchors) {
      centralOrgIds.add(a.id);
      queue.push(a.id);
    }

    while (queue.length > 0) {
      const curr = queue.shift()!;
      const neighborsOfCurr = adj.get(curr);
      if (neighborsOfCurr) {
        for (const nbr of neighborsOfCurr) {
          if (!centralOrgIds.has(nbr) && activeOrgIds.has(nbr)) {
            centralOrgIds.add(nbr);
            queue.push(nbr);
          }
        }
      }
    }

    // Split connected organizations into central network vs outside organizations
    const centralConnectedOrgs = connectedActiveOrgs.filter((o) => centralOrgIds.has(o.id));
    const outsideConnectedOrgs = connectedActiveOrgs.filter((o) => !centralOrgIds.has(o.id));

    // Assign each central connected node to its strongest anchor cluster via Multi-Hop Scoring + Label Propagation:
    const anchorIdSet = new Set(anchors.map((a) => a.id));
    const commAssignment = new Map<string, number>();
    for (let i = 0; i < anchors.length; i++) {
      commAssignment.set(anchors[i].id, i);
    }

    // Step 1: Direct and 2-hop anchor affinity scoring
    for (const node of centralConnectedOrgs) {
      if (anchorIdSet.has(node.id)) continue;

      let bestComm = -1;
      let maxScore = -1;

      for (let i = 0; i < anchors.length; i++) {
        const anchor = anchors[i];
        const ancDeg = degreeMap.get(anchor.id) || 1;
        let score = 0;

        if (adj.get(node.id)?.has(anchor.id)) {
          const pairKey = [node.id, anchor.id].sort().join("--");
          const w = edgeWeights.get(pairKey) || 3;
          // Degree-normalized link score
          score += (w * 8) / Math.pow(ancDeg, 0.52);
        }

        for (const n of adj.get(node.id) || []) {
          if (adj.get(n)?.has(anchor.id)) {
            score += 2.2 / Math.pow(ancDeg, 0.4);
          }
        }

        if (score > maxScore) {
          maxScore = score;
          bestComm = i;
        }
      }

      commAssignment.set(node.id, maxScore > 0 ? bestComm : -1);
    }

    // Step 2: Label Propagation (Neighbor Consensus):
    // Propagates community membership along connected paths so nodes like HyER Power
    // that are 2-3 hops away seamlessly join their actual partners' community!
    for (let iter = 0; iter < 4; iter++) {
      for (const node of centralConnectedOrgs) {
        if (anchorIdSet.has(node.id)) continue;
        const nbrs = adj.get(node.id);
        if (!nbrs || nbrs.size === 0) continue;

        const votes = new Map<number, number>();
        for (const nbrId of nbrs) {
          const c = commAssignment.get(nbrId);
          if (c !== undefined && c >= 0) {
            const pairKey = [node.id, nbrId].sort().join("--");
            const w = edgeWeights.get(pairKey) || 3;
            votes.set(c, (votes.get(c) || 0) + w);
          }
        }

        let topC = commAssignment.get(node.id);
        let topScore = -1;
        for (const [c, score] of votes.entries()) {
          if (score > topScore) {
            topScore = score;
            topC = c;
          }
        }
        if (topC !== undefined && topC >= 0) {
          commAssignment.set(node.id, topC);
        }
      }
    }

    // Step 3: Fallback for any remaining unassigned nodes
    for (const node of centralConnectedOrgs) {
      const c = commAssignment.get(node.id);
      if (c === undefined || c < 0) {
        const matchIdx = anchors.findIndex((a) => a.pillar === node.pillar);
        commAssignment.set(node.id, matchIdx !== -1 ? matchIdx : 0);
      }
    }

    // Group central organizations by cluster index (0 to targetK - 1)
    const distinctGroups: Organization[][] = Array.from({ length: anchors.length }, () => []);
    for (const o of centralConnectedOrgs) {
      const cIdx = commAssignment.get(o.id) ?? 0;
      distinctGroups[cIdx].push(o);
    }

    // Position the 2-5 cluster centers spaciously on canvas, shifted slightly left of center (X = -180 for 207 network)
    // to leave the right flank completely clear for mini-networks (X = 740-950) and the large isolated ball (X = 1320)
    const communityCenterMap = new Map<number, { x: number; y: number }>();
    const nodeCommunityIdMap = new Map<string, number>();

    const isExpandedNetwork = connectedCount > 80;
    const centralCenterX = isExpandedNetwork ? -180 : -120;
    const centralCenterY = 0;
    const clusterCenters: { x: number; y: number }[] = [];
    if (targetK === 1) {
      clusterCenters.push({ x: centralCenterX, y: centralCenterY });
    } else if (targetK === 2) {
      clusterCenters.push({ x: centralCenterX - (isExpandedNetwork ? 310 : 240), y: centralCenterY });
      clusterCenters.push({ x: centralCenterX + (isExpandedNetwork ? 310 : 240), y: centralCenterY });
    } else if (targetK === 3) {
      clusterCenters.push({ x: centralCenterX, y: centralCenterY - (isExpandedNetwork ? 300 : 240) });
      clusterCenters.push({ x: centralCenterX - (isExpandedNetwork ? 310 : 250), y: centralCenterY + (isExpandedNetwork ? 200 : 160) });
      clusterCenters.push({ x: centralCenterX + (isExpandedNetwork ? 310 : 250), y: centralCenterY + (isExpandedNetwork ? 200 : 160) });
    } else if (targetK === 4) {
      clusterCenters.push({ x: centralCenterX - (isExpandedNetwork ? 300 : 240), y: centralCenterY - (isExpandedNetwork ? 240 : 200) });
      clusterCenters.push({ x: centralCenterX + (isExpandedNetwork ? 300 : 240), y: centralCenterY - (isExpandedNetwork ? 240 : 200) });
      clusterCenters.push({ x: centralCenterX - (isExpandedNetwork ? 300 : 240), y: centralCenterY + (isExpandedNetwork ? 260 : 220) });
      clusterCenters.push({ x: centralCenterX + (isExpandedNetwork ? 300 : 240), y: centralCenterY + (isExpandedNetwork ? 260 : 220) });
    } else {
      const radius5 = isExpandedNetwork ? 540 : 380;
      for (let i = 0; i < targetK; i++) {
        const angle = i * ((2 * Math.PI) / targetK) - Math.PI / 2;
        clusterCenters.push({
          x: Math.round(centralCenterX + Math.cos(angle) * radius5),
          y: Math.round(centralCenterY + Math.sin(angle) * radius5),
        });
      }
    }

    distinctGroups.forEach((group, idx) => {
      const center = clusterCenters[idx] || { x: 0, y: 0 };
      communityCenterMap.set(idx, center);
      for (const org of group) {
        nodeCommunityIdMap.set(org.id, idx);
      }
    });

    // Big players in the network: anchors + prominent hubs with degree >= 5
    const bigPlayerIds = new Set<string>(anchors.map((a) => a.id));
    for (const org of centralConnectedOrgs) {
      if ((degreeMap.get(org.id) ?? 0) >= 5) {
        bigPlayerIds.add(org.id);
      }
    }

    // Target positions and role metadata for central nodes:
    // - Anchor: placed dead-center in the cluster
    // - Single-hub (working with only 1 big player, degree >= 2): placed on the OUTSIDE of that cluster
    // - Multi-hub (working with multiple big players, degree >= 2): placed on the INSIDE of the network
    // - Leaf: degree === 1 (exactly 1 connection): placed tightly adjacent to its sole partner!
    const nodeTargetPosMap = new Map<string, { x: number; y: number }>();
    const nodeRoleMap = new Map<string, "anchor" | "multiHub" | "singleHub" | "leaf">();

    distinctGroups.forEach((group, cIdx) => {
      const cCenter = clusterCenters[cIdx] || { x: 0, y: 0 };
      const clusterAngle = Math.atan2(cCenter.y, cCenter.x); // outward angle from (0, 0)
      const anchorOrg = anchors[cIdx];

      const multiHubs: Organization[] = [];
      const singleHubs: Organization[] = [];
      const leafNodes: Organization[] = [];
      const pairNodes: Organization[] = [];

      for (const org of group) {
        if (org.id === anchorOrg?.id) {
          nodeRoleMap.set(org.id, "anchor");
          nodeTargetPosMap.set(org.id, { x: cCenter.x, y: cCenter.y });
          continue;
        }

        const orgNeighbors = adj.get(org.id) || new Set<string>();

        // Degree-1 nodes: strictly single connection
        if (orgNeighbors.size === 1) {
          nodeRoleMap.set(org.id, "leaf");
          leafNodes.push(org);
          continue;
        }

        // Degree-2 nodes: check if both connections belong to this same cluster
        if (orgNeighbors.size === 2) {
          const nbrList = Array.from(orgNeighbors);
          const bothInCluster = nbrList.every((id) => (commAssignment.get(id) ?? cIdx) === cIdx);
          if (bothInCluster) {
            nodeRoleMap.set(org.id, "leaf");
            pairNodes.push(org);
            continue;
          }
        }

        let bigPlayerConnections = 0;
        for (const nbrId of orgNeighbors) {
          if (bigPlayerIds.has(nbrId)) bigPlayerConnections++;
        }

        const touchedClusters = new Set<number>();
        touchedClusters.add(cIdx);
        for (const nbrId of orgNeighbors) {
          if (commAssignment.has(nbrId)) {
            touchedClusters.add(commAssignment.get(nbrId)!);
          }
        }

        if (bigPlayerConnections >= 2 || touchedClusters.size >= 2) {
          nodeRoleMap.set(org.id, "multiHub");
          multiHubs.push(org);
        } else {
          nodeRoleMap.set(org.id, "singleHub");
          singleHubs.push(org);
        }
      }

      // 1. Single-hub partners (degree >= 2): BUITENKANT van het cluster (concentric rings fanning outward)
      const numSingle = singleHubs.length;
      if (numSingle > 0) {
        const rings: Organization[][] = [];
        let currentRing: Organization[] = [];
        let ringCap = Math.max(5, Math.min(8, Math.ceil(numSingle / 2)));
        for (const org of singleHubs) {
          currentRing.push(org);
          if (currentRing.length >= ringCap) {
            rings.push(currentRing);
            currentRing = [];
            ringCap = Math.min(12, ringCap + 3);
          }
        }
        if (currentRing.length > 0) {
          rings.push(currentRing);
        }

        rings.forEach((ringOrgs, rIdx) => {
          const rDist = (isExpandedNetwork ? 148 : 115) + rIdx * (isExpandedNetwork ? 68 : 54);
          const m = ringOrgs.length;
          const spread = Math.min(Math.PI * 1.4, 0.85 + m * 0.16);
          const stagger = (rIdx % 2) * 0.14;
          ringOrgs.forEach((org, i) => {
            const frac = m > 1 ? i / (m - 1) - 0.5 : 0;
            const arcAngle = clusterAngle + frac * spread + stagger;
            nodeTargetPosMap.set(org.id, {
              x: Math.round(cCenter.x + Math.cos(arcAngle) * rDist),
              y: Math.round(cCenter.y + Math.sin(arcAngle) * rDist),
            });
          });
        });
      }

      // 2. Multi-hub partners (degree >= 2): BINNENKANT van het netwerk (facing 0, 0 and other connected clusters)
      const numMulti = multiHubs.length;
      multiHubs.forEach((org, i) => {
        const orgNeighbors = adj.get(org.id) || new Set<string>();
        let targetOtherX = 0;
        let targetOtherY = 0;
        let countOthers = 0;

        for (const nbrId of orgNeighbors) {
          const otherCIdx = commAssignment.get(nbrId);
          if (otherCIdx !== undefined && otherCIdx !== cIdx) {
            const otherCenter = clusterCenters[otherCIdx];
            if (otherCenter) {
              targetOtherX += otherCenter.x;
              targetOtherY += otherCenter.y;
              countOthers++;
            }
          }
        }

        let inAngle: number;
        if (countOthers > 0) {
          inAngle = Math.atan2((targetOtherY / countOthers) - cCenter.y, (targetOtherX / countOthers) - cCenter.x);
        } else {
          inAngle = clusterAngle + Math.PI;
        }

        const multiFrac = numMulti > 1 ? (i / (numMulti - 1)) - 0.5 : 0;
        const finalInAngle = inAngle + multiFrac * 0.55;
        const inDist = (isExpandedNetwork ? 102 : 78) + Math.floor(i / 5) * (isExpandedNetwork ? 54 : 45);

        nodeTargetPosMap.set(org.id, {
          x: Math.round(cCenter.x + Math.cos(finalInAngle) * inDist),
          y: Math.round(cCenter.y + Math.sin(finalInAngle) * inDist),
        });
      });

      // 3. Degree-1 Satellites: Placed tightly adjacent to their sole connection!
      // Group leaf nodes by their sole partner
      const leavesByPartner = new Map<string, Organization[]>();
      for (const leaf of leafNodes) {
        const nbrs = adj.get(leaf.id);
        const solePartnerId = nbrs && nbrs.size > 0 ? Array.from(nbrs)[0] : undefined;
        if (solePartnerId) {
          if (!leavesByPartner.has(solePartnerId)) {
            leavesByPartner.set(solePartnerId, []);
          }
          leavesByPartner.get(solePartnerId)!.push(leaf);
        } else {
          nodeTargetPosMap.set(leaf.id, { x: cCenter.x + 60, y: cCenter.y });
        }
      }

      leavesByPartner.forEach((satellites, partnerId) => {
        const pPos = nodeTargetPosMap.get(partnerId) || cCenter;
        const isPartnerAnchor = partnerId === anchorOrg?.id;

        // Base outward direction from cluster center through partner position
        let outAngle: number;
        if (isPartnerAnchor) {
          outAngle = Math.hypot(cCenter.x, cCenter.y) > 20
            ? Math.atan2(cCenter.y, cCenter.x)
            : clusterAngle;
        } else {
          const ddx = pPos.x - cCenter.x;
          const ddy = pPos.y - cCenter.y;
          outAngle = Math.hypot(ddx, ddy) > 15
            ? Math.atan2(ddy, ddx)
            : clusterAngle;
        }

        const count = satellites.length;
        if (count > 8) {
          // Many satellites (e.g. TU Delft with ~29 leaf partners):
          // Pack in 2 to 3 compact concentric satellite rings fanning outward!
          const rings: Organization[][] = [];
          let cur: Organization[] = [];
          let cap = 9;
          for (const sat of satellites) {
            cur.push(sat);
            if (cur.length >= cap) {
              rings.push(cur);
              cur = [];
              cap = 13;
            }
          }
          if (cur.length > 0) rings.push(cur);

          rings.forEach((ringSats, rIdx) => {
            const rDist = (isPartnerAnchor ? (isExpandedNetwork ? 82 : 74) : (isExpandedNetwork ? 64 : 58)) + rIdx * (isExpandedNetwork ? 42 : 38);
            const m = ringSats.length;
            const spread = Math.min(Math.PI * 1.5, 0.9 + m * 0.16);
            const stagger = (rIdx % 2) * 0.14;
            ringSats.forEach((sat, sIdx) => {
              const frac = m > 1 ? sIdx / (m - 1) - 0.5 : 0;
              const arcAngle = outAngle + frac * spread + stagger;
              nodeTargetPosMap.set(sat.id, {
                x: Math.round(pPos.x + Math.cos(arcAngle) * rDist),
                y: Math.round(pPos.y + Math.sin(arcAngle) * rDist),
              });
            });
          });
        } else {
          // Small number of satellites (1 to 8): single compact orbit snug against the partner
          const baseDist = isPartnerAnchor ? (isExpandedNetwork ? 80 : 72) : (isExpandedNetwork ? 60 : 54);
          const spread = count <= 1 ? 0 : Math.min(Math.PI * 1.35, 0.55 + count * 0.22);
          satellites.forEach((sat, sIdx) => {
            const frac = count > 1 ? sIdx / (count - 1) - 0.5 : 0;
            const arcAngle = outAngle + frac * spread;
            nodeTargetPosMap.set(sat.id, {
              x: Math.round(pPos.x + Math.cos(arcAngle) * baseDist),
              y: Math.round(pPos.y + Math.sin(arcAngle) * baseDist),
            });
          });
        }
      });

      // 4. Degree-2 Pairs (e.g. HyER Power connected to FME and AMELA): Placed right at their partners!
      for (const pairOrg of pairNodes) {
        const nbrs = Array.from(adj.get(pairOrg.id) || []);
        const p1Pos = nodeTargetPosMap.get(nbrs[0]) || cCenter;
        const p2Pos = nodeTargetPosMap.get(nbrs[1]) || p1Pos;
        const midX = (p1Pos.x + p2Pos.x) / 2;
        const midY = (p1Pos.y + p2Pos.y) / 2;
        const ddx = midX - cCenter.x;
        const ddy = midY - cCenter.y;
        const angle = Math.hypot(ddx, ddy) > 10 ? Math.atan2(ddy, ddx) : clusterAngle;
        nodeTargetPosMap.set(pairOrg.id, {
          x: Math.round(midX + Math.cos(angle) * 38),
          y: Math.round(midY + Math.sin(angle) * 38),
        });
      }
    });

    // 3. Mini-Networks (small connected components of 2-3 companies) on the side flank
    // Positioned in 2 neat vertical columns at X = 640 and X = 820
    const miniNetPosMap = new Map<string, { x: number; y: number }>();

    // Group outside connected organizations by their small components
    const outsideVisited = new Set<string>();
    const miniNetworkComponents: Organization[][] = [];

    for (const org of outsideConnectedOrgs) {
      if (outsideVisited.has(org.id)) continue;
      const comp: Organization[] = [];
      const q = [org.id];
      outsideVisited.add(org.id);

      while (q.length > 0) {
        const currId = q.shift()!;
        const currOrg = orgMap.get(currId);
        if (currOrg) comp.push(currOrg);
        for (const nbrId of adj.get(currId) || []) {
          if (!outsideVisited.has(nbrId) && activeOrgIds.has(nbrId)) {
            outsideVisited.add(nbrId);
            q.push(nbrId);
          }
        }
      }
      if (comp.length > 0) {
        miniNetworkComponents.push(comp);
      }
    }

    // Include any outside organizations with zero local relations in current view
    for (const org of outsideOrgsWithZeroLocalRel) {
      if (!outsideVisited.has(org.id)) {
        outsideVisited.add(org.id);
        miniNetworkComponents.push([org]);
      }
    }

    miniNetworkComponents.sort((a, b) => b.length - a.length);
    miniNetworkComponentsRef.current = miniNetworkComponents;

    // Arrange mini-networks in 2 clean vertical columns on the side flank
    const colX = isExpandedNetwork ? [740, 950] : [640, 820];
    const rowSpacing = isExpandedNetwork ? 114 : 95;
    const numRows = Math.ceil(miniNetworkComponents.length / 2);
    const startY = numRows > 1 ? -((numRows - 1) * rowSpacing) / 2 : 0;

    miniNetworkComponents.forEach((comp, idx) => {
      const col = idx % 2;
      const row = Math.floor(idx / 2);
      const cx = colX[col];
      const cy = startY + row * rowSpacing;

      if (comp.length === 1) {
        miniNetPosMap.set(comp[0].id, { x: cx, y: cy });
      } else if (comp.length === 2) {
        miniNetPosMap.set(comp[0].id, { x: cx, y: cy - 22 });
        miniNetPosMap.set(comp[1].id, { x: cx, y: cy + 22 });
      } else if (comp.length === 3) {
        miniNetPosMap.set(comp[0].id, { x: cx - 20, y: cy + 18 });
        miniNetPosMap.set(comp[1].id, { x: cx + 20, y: cy + 18 });
        miniNetPosMap.set(comp[2].id, { x: cx, y: cy - 22 });
      } else {
        const rK = 28;
        comp.forEach((org, kIdx) => {
          const a = (kIdx * 2 * Math.PI) / comp.length - Math.PI / 2;
          miniNetPosMap.set(org.id, {
            x: Math.round(cx + Math.cos(a) * rK),
            y: Math.round(cy + Math.sin(a) * rK),
          });
        });
      }
    });

    // Register outside organizations in nodeCommunityIdMap with id -1
    for (const org of outsideConnectedOrgs) {
      nodeCommunityIdMap.set(org.id, -1);
    }
    for (const org of outsideOrgsWithZeroLocalRel) {
      nodeCommunityIdMap.set(org.id, -1);
    }

    // Active organisations to render: Central clusters + Mini-networks
    // Isolated organizations are aggregated in the Grotere Bal at (1180, 0)
    const activeOrgsToRender = [...centralConnectedOrgs, ...outsideConnectedOrgs, ...outsideOrgsWithZeroLocalRel];

    // Build final nodes with prominent central anchors, inside/outside target positions, and well-proportioned radii
    const finalNodes: NetworkNode[] = [];
    const nodesByCommId = new Map<number, NetworkNode[]>();

    for (const org of activeOrgsToRender) {
      const degree = degreeMap.get(org.id) ?? fullDegreeMap.get(org.id) ?? 0;
      const orgFte = org.fteMin ?? 0;
      const radius = Math.max(
        16,
        Math.min(54, 13 + Math.sqrt(degree) * 4.2 + Math.min(6, Math.sqrt(orgFte) * 0.25))
      );

      const isCentral = centralOrgIds.has(org.id);
      const cId = isCentral ? (nodeCommunityIdMap.get(org.id) ?? 0) : -1;
      const defaultMiniX = isExpandedNetwork ? 845 : 730;
      const cCenter = isCentral ? (communityCenterMap.get(cId) || { x: centralCenterX, y: centralCenterY }) : { x: defaultMiniX, y: 0 };
      const role = nodeRoleMap.get(org.id);
      const isAnchor = role === "anchor";
      const isMultiHub = role === "multiHub";
      const isSingleHub = role === "singleHub";
      const isLeaf = role === "leaf" || degree === 1;
      const isOutside = !isCentral;

      const targetPos = isCentral
        ? (nodeTargetPosMap.get(org.id) || cCenter)
        : (miniNetPosMap.get(org.id) || { x: defaultMiniX, y: 0 });

      // Persistent position from nodePositionCacheRef:
      const cached = nodePositionCacheRef.current.get(org.id);
      const initX = cached?.x ?? targetPos.x;
      const initY = cached?.y ?? targetPos.y;

      const node: NetworkNode = {
        id: org.id,
        name: org.name,
        pillar: org.pillar,
        city: org.location?.city || "",
        fte: org.fteMin ?? 0,
        degree,
        isConnected: degree > 0,
        rawOrg: org,
        radius,
        communityId: cId,
        communityCenter: cCenter,
        targetX: targetPos.x,
        targetY: targetPos.y,
        isAnchor,
        isMultiHub,
        isSingleHub,
        isLeaf,
        isOutside,
        x: initX,
        y: initY,
        vx: cached?.vx ?? 0,
        vy: cached?.vy ?? 0,
        fx: isAnchor ? cCenter.x : undefined,
        fy: isAnchor ? cCenter.y : undefined,
      };

      finalNodes.push(node);

      if (cId >= 0) {
        const list = nodesByCommId.get(cId) || [];
        list.push(node);
        nodesByCommId.set(cId, list);
      }
    }

    // Build SubCommunity metadata for the 2 to 5 clusters
    const calculatedCommunities: SubCommunity[] = [];
    distinctGroups.forEach((_group, idx) => {
      const commNodes = nodesByCommId.get(idx) || [];
      if (commNodes.length === 0) return;

      commNodes.sort((a, b) => b.degree - a.degree || b.fte - a.fte);
      const topNode = commNodes[0];
      topNode.isTopInCommunity = true;

      const commCenter = communityCenterMap.get(idx) || { x: 0, y: 0 };
      const commName = formatCommunityName(topNode.rawOrg, commNodes.length, t);

      // Evaluate internal collaboration strength and edge density:
      const memberSet = new Set(commNodes.map((n) => n.id));
      let internalEdges = 0;
      for (const rel of candidateRels) {
        if (memberSet.has(rel.sourceId) && memberSet.has(rel.targetId)) {
          internalEdges++;
        }
      }
      const maxPossibleEdges = (commNodes.length * (commNodes.length - 1)) / 2;
      const density = maxPossibleEdges > 0 ? internalEdges / maxPossibleEdges : 0;

      // Each of the 2-5 major clusters is a true collaborative territory
      const isStrongCollaboration = commNodes.length >= 3 && internalEdges >= 3;

      calculatedCommunities.push({
        id: idx,
        name: commName,
        nodes: commNodes,
        totalDegree: commNodes.reduce((sum, n) => sum + n.degree, 0),
        center: commCenter,
        radius: Math.max(50, Math.sqrt(commNodes.length) * 36),
        topNode,
        isStrongCollaboration,
        internalEdges,
        density,
      });
    });

    // Filter nodes if active community filter is selected
    const filteredNodes =
      activeCommunityFilter !== null
        ? finalNodes.filter((n) => n.communityId === activeCommunityFilter)
        : finalNodes;
    const filteredNodeIds = new Set(filteredNodes.map((n) => n.id));

    // Construct links with Jaccard Bridge Detection
    const validLinks: NetworkLink[] = [];
    for (const rel of candidateRels) {
      if (filteredNodeIds.has(rel.sourceId) && filteredNodeIds.has(rel.targetId)) {
        const srcOrg = orgMap.get(rel.sourceId);
        const tgtOrg = orgMap.get(rel.targetId);
        const typeLabel = translateRelationshipType(rel.type, t);
        const label = `${typeLabel}: ${srcOrg?.name ?? rel.sourceId} & ${tgtOrg?.name ?? rel.targetId}${
          rel.description ? ` (${rel.description})` : ""
        }`;

        const c1 = nodeCommunityIdMap.get(rel.sourceId);
        const c2 = nodeCommunityIdMap.get(rel.targetId);
        const shared = getSharedNeighbors(rel.sourceId, rel.targetId);

        // Bridge Link: connects two different central communities
        const isBridge = c1 !== c2 && c1 !== undefined && c2 !== undefined && c1 >= 0 && c2 >= 0;
        const curveSign = computeDeterministicCurveSign(rel.sourceId, rel.targetId, validLinks.length);

        validLinks.push({
          source: rel.sourceId,
          target: rel.targetId,
          type: rel.type,
          strength: rel.strength || 3,
          label,
          rawRel: rel,
          isBridge,
          sharedNeighbors: shared,
          curveSign,
        });
      }
    }

    return {
      graphData: { nodes: filteredNodes, links: validLinks },
      communities: calculatedCommunities,
      isolatedOrgs: isolatedActiveOrgs,
    };
  }, [
    data.organizations,
    data.relationships,
    fullData.organizations,
    fullData.relationships,
    effectiveScope,
    filters?.showAllOrganisations,
    filters?.networkTalentOnly,
    filters?.relationshipTypes,
    filters?.minRelationshipStrength,
    activeCommunityFilter,
    activePillarFilter,
    activeRelTypeFilter,
    t,
  ]);

  // Neighborhood map for fast focus highlighting
  const neighbors = useMemo(() => {
    const map = new Map<string, Set<string>>();
    for (const link of graphData.links) {
      const src = getNodeId(link.source);
      const tgt = getNodeId(link.target);
      if (!map.has(src)) map.set(src, new Set());
      if (!map.has(tgt)) map.set(tgt, new Set());
      map.get(src)!.add(tgt);
      map.get(tgt)!.add(src);
    }
    return map;
  }, [graphData.links]);

  // Cached perimeter slices for the isolated companies sphere (eliminates 1,200+ item loop per frame)
  const isolatedRingEntries = useMemo(() => {
    const counts = new Map<string, number>();
    for (const org of isolatedOrgs) {
      const k = colorMode === "actorGroup" ? getActorGroup(org) : (org.pillar || "Overig");
      counts.set(k, (counts.get(k) ?? 0) + 1);
    }
    return Array.from(counts.entries());
  }, [isolatedOrgs, colorMode]);

  // Refs decoupling renderCanvas & forceSimulation from UI/selection/theme state
  const themeRef = useRef<"light" | "dark">(theme);
  themeRef.current = theme;
  const colorModeRef = useRef<OrganizationColorMode>(colorMode);
  colorModeRef.current = colorMode;
  const selectedOrgIdRef = useRef<string | null>(selectedOrganization?.id ?? null);
  selectedOrgIdRef.current = selectedOrganization?.id ?? null;
  const neighborsRef = useRef(neighbors);
  neighborsRef.current = neighbors;
  const isLegendOpenRef = useRef(isLegendOpen);
  isLegendOpenRef.current = isLegendOpen;
  const isolatedRingEntriesRef = useRef(isolatedRingEntries);
  isolatedRingEntriesRef.current = isolatedRingEntries;
  const isVisibleRef = useRef(isVisible);
  isVisibleRef.current = isVisible;
  const activeViewRef = useRef(activeView);
  activeViewRef.current = activeView;

  // 2. Request Animation Frame Render Loop (Reads strictly from refs for 120Hz zero-teardown frames)
  const renderCanvas = useCallback(() => {
    isRenderRequestedRef.current = false;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const width = size.width;
    const height = size.height;
    if (width <= 0 || height <= 0) return;

    const dpr = window.devicePixelRatio || 1;
    const targetW = Math.round(width * dpr);
    const targetH = Math.round(height * dpr);
    if (canvas.width !== targetW || canvas.height !== targetH) {
      canvas.width = targetW;
      canvas.height = targetH;
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
    }

    ctx.save();
    ctx.scale(dpr, dpr);
    ctx.clearRect(0, 0, width, height);

    // Apply D3 zoom and pan transform
    const transform = currentTransformRef.current;
    ctx.save();
    ctx.translate(transform.x, transform.y);
    ctx.scale(transform.k, transform.k);

    const activeTheme = themeRef.current;
    const activeColorMode = colorModeRef.current;
    const activeSelectedId = selectedOrgIdRef.current;
    const activeNeighbors = neighborsRef.current;
    const isDark = activeTheme === "dark";
    const currentHoveredId = hoveredNodeRef.current?.id ?? null;
    const activeFocusId = activeSelectedId ?? currentHoveredId;

    // A. Distinct Sub-Community Auras (Cached Convex Hull + Spline Geometry via shared engine)
    for (const cachedHull of communityHullsRef.current) {
      const sectorColors = getCommunitySectorColor(cachedHull.nodes, isDark);
      drawCanvasOrganicHull(ctx, cachedHull.geometry);
      ctx.fillStyle = sectorColors.fill;
      ctx.fill();

      ctx.lineWidth = 1 / transform.k;
      ctx.strokeStyle = sectorColors.stroke;
      ctx.setLineDash([5 / transform.k, 4 / transform.k]);
      ctx.stroke();
      ctx.setLineDash([]);
    }

    // Reuse persistent nodeMapRef for O(1) lookups during render
    const nodeMap = nodeMapRef.current;

    // A2. Mini-Networks Translucent Capsules on Side Flank
    for (const comp of miniNetworkComponentsRef.current) {
      if (comp.length < 2) continue;
      let minCX = Infinity;
      let maxCX = -Infinity;
      let minCY = Infinity;
      let maxCY = -Infinity;
      let validCount = 0;

      for (const org of comp) {
        const node = nodeMap.get(org.id);
        if (node && typeof node.x === "number" && typeof node.y === "number") {
          validCount++;
          const r = node.radius || 18;
          if (node.x - r < minCX) minCX = node.x - r;
          if (node.x + r > maxCX) maxCX = node.x + r;
          if (node.y - r < minCY) minCY = node.y - r;
          if (node.y + r > maxCY) maxCY = node.y + r;
        }
      }

      if (validCount >= 2) {
        const padX = 18;
        const padY = 14;
        const bx = minCX - padX;
        const by = minCY - padY;
        const bw = maxCX - minCX + padX * 2;
        const bh = maxCY - minCY + padY * 2;
        const capsuleRadius = 16;

        ctx.save();
        ctx.beginPath();
        if (typeof ctx.roundRect === "function") {
          ctx.roundRect(bx, by, bw, bh, capsuleRadius);
        } else {
          ctx.rect(bx, by, bw, bh);
        }
        ctx.fillStyle = isDark ? "rgba(255, 255, 255, 0.02)" : "rgba(2, 28, 77, 0.025)";
        ctx.fill();
        ctx.strokeStyle = isDark ? "rgba(255, 255, 255, 0.09)" : "rgba(2, 28, 77, 0.10)";
        ctx.lineWidth = 1 / transform.k;
        ctx.setLineDash([4 / transform.k, 4 / transform.k]);
        ctx.stroke();
        ctx.setLineDash([]);
        ctx.restore();
      }
    }

    // B. Relationship Links (Curved Bezier Paths for Both Bridges and Internal Links)
    const links = linksRef.current;
    for (let idx = 0; idx < links.length; idx++) {
      const link = links[idx];
      const src = typeof link.source === "object" ? link.source : nodeMap.get(link.source);
      const tgt = typeof link.target === "object" ? link.target : nodeMap.get(link.target);

      if (
        !src ||
        !tgt ||
        typeof src.x !== "number" ||
        typeof src.y !== "number" ||
        typeof tgt.x !== "number" ||
        typeof tgt.y !== "number"
      ) {
        continue;
      }

      const isConnectedToActive = activeFocusId && (src.id === activeFocusId || tgt.id === activeFocusId);
      const isDimmed = Boolean(activeFocusId && !isConnectedToActive);
      const baseColor = RELATIONSHIP_COLORS[link.type] || "#2563eb";

      const dx = tgt.x - src.x;
      const dy = tgt.y - src.y;
      const dist = Math.hypot(dx, dy) || 1;
      const normX = -dy / dist;
      const normY = dx / dist;

      // Precomputed deterministic curvature sign (zero string allocations per frame)
      const sign = link.curveSign;

      // Dynamic line width scaled by collaboration strength: 1.0px (standard) to 2.2px (strategic)
      const strength = link.strength || 3;
      let baseWidth: number;
      let defaultOpacity: number;

      if (strength <= 3) {
        baseWidth = 1.0;
        defaultOpacity = isDark ? 0.38 : 0.30;
      } else if (strength <= 5) {
        baseWidth = 1.35;
        defaultOpacity = isDark ? 0.55 : 0.45;
      } else if (strength <= 6) {
        baseWidth = 1.75;
        defaultOpacity = isDark ? 0.70 : 0.60;
      } else {
        baseWidth = 2.2;
        defaultOpacity = isDark ? 0.85 : 0.75;
      }

      if (link.isBridge) {
        const curvature = Math.min(65, Math.max(22, dist * 0.20)) * sign;
        const ctrlX = (src.x + tgt.x) / 2 + normX * curvature;
        const ctrlY = (src.y + tgt.y) / 2 + normY * curvature;

        if (isConnectedToActive) {
          // Luminous subtle aura under active bridge
          ctx.beginPath();
          ctx.moveTo(src.x, src.y);
          ctx.quadraticCurveTo(ctrlX, ctrlY, tgt.x, tgt.y);
          ctx.strokeStyle = withOpacity(baseColor, 0.28);
          ctx.lineWidth = (baseWidth + 2.2) / transform.k;
          ctx.stroke();

          // Crisp vivid core
          ctx.beginPath();
          ctx.moveTo(src.x, src.y);
          ctx.quadraticCurveTo(ctrlX, ctrlY, tgt.x, tgt.y);
          ctx.strokeStyle = withOpacity(baseColor, 0.95);
          ctx.lineWidth = (baseWidth + 0.8) / transform.k;
          ctx.stroke();
        } else {
          ctx.beginPath();
          ctx.moveTo(src.x, src.y);
          ctx.quadraticCurveTo(ctrlX, ctrlY, tgt.x, tgt.y);
          ctx.strokeStyle = isDimmed
            ? withOpacity(baseColor, 0.03)
            : withOpacity(baseColor, defaultOpacity);
          ctx.lineWidth = (isDimmed ? baseWidth * 0.75 : baseWidth) / transform.k;
          ctx.stroke();
        }
      } else {
        const isLeafLink = src.degree <= 2 || tgt.degree <= 2;
        const subtleCurvature = isLeafLink ? 0 : Math.min(10, Math.max(3, dist * 0.04)) * sign;
        const ctrlX = (src.x + tgt.x) / 2 + normX * subtleCurvature;
        const ctrlY = (src.y + tgt.y) / 2 + normY * subtleCurvature;

        if (isConnectedToActive) {
          // Luminous aura under active internal link
          ctx.beginPath();
          ctx.moveTo(src.x, src.y);
          ctx.quadraticCurveTo(ctrlX, ctrlY, tgt.x, tgt.y);
          ctx.strokeStyle = withOpacity(baseColor, 0.28);
          ctx.lineWidth = (baseWidth + 2.2) / transform.k;
          ctx.stroke();

          // Crisp vivid core
          ctx.beginPath();
          ctx.moveTo(src.x, src.y);
          ctx.quadraticCurveTo(ctrlX, ctrlY, tgt.x, tgt.y);
          ctx.strokeStyle = withOpacity(baseColor, 0.95);
          ctx.lineWidth = (baseWidth + 0.8) / transform.k;
          ctx.stroke();
        } else {
          ctx.beginPath();
          ctx.moveTo(src.x, src.y);
          ctx.quadraticCurveTo(ctrlX, ctrlY, tgt.x, tgt.y);
          ctx.strokeStyle = isDimmed
            ? withOpacity(baseColor, 0.04)
            : withOpacity(baseColor, defaultOpacity);
          ctx.lineWidth = (isDimmed ? baseWidth * 0.75 : baseWidth) / transform.k;
          ctx.stroke();
        }
      }
    }

    // C. Nodes
    const nodes = nodesRef.current;
    for (const node of nodes) {
      if (typeof node.x !== "number" || typeof node.y !== "number") continue;
      const x = node.x;
      const y = node.y;

      const isSelected = activeSelectedId === node.id;
      const isHovered = currentHoveredId === node.id;
      const isNeighbor = Boolean(activeFocusId && activeNeighbors.get(activeFocusId)?.has(node.id));
      const isDimmed = Boolean(activeFocusId && !isSelected && !isHovered && !isNeighbor);

      const colorKey = activeColorMode === "actorGroup" ? getActorGroup(node.rawOrg) : node.pillar;
      const color = colorForOrganizationKey(colorKey, activeColorMode, activeTheme);
      const radius = node.radius;

      ctx.globalAlpha = isDimmed ? 0.12 : 1.0;

      // Outer luminous halo on hover, selection or neighbor
      if (isSelected || isHovered) {
        ctx.beginPath();
        ctx.arc(x, y, radius + 14 / transform.k, 0, 2 * Math.PI);
        ctx.fillStyle = withOpacity(color, 0.18);
        ctx.fill();

        ctx.beginPath();
        ctx.arc(x, y, radius + 7 / transform.k, 0, 2 * Math.PI);
        ctx.fillStyle = withOpacity(color, 0.35);
        ctx.fill();
      } else if (isNeighbor) {
        ctx.beginPath();
        ctx.arc(x, y, radius + 8 / transform.k, 0, 2 * Math.PI);
        ctx.fillStyle = "rgba(16, 185, 129, 0.28)";
        ctx.fill();
      }

      // Node Body (slight 15% expansion on hover for immediate tactile feedback)
      const renderRadius = isHovered ? radius * 1.15 : radius;
      ctx.beginPath();
      ctx.arc(x, y, renderRadius, 0, 2 * Math.PI);
      ctx.fillStyle = color;
      ctx.fill();

      // Accent Border Ring
      if (isSelected) {
        ctx.beginPath();
        ctx.arc(x, y, renderRadius + 3 / transform.k, 0, 2 * Math.PI);
        ctx.lineWidth = 3 / transform.k;
        ctx.strokeStyle = isDark ? "#38bdf8" : "#0284c7";
        ctx.stroke();

        ctx.beginPath();
        ctx.arc(x, y, renderRadius + 1 / transform.k, 0, 2 * Math.PI);
        ctx.lineWidth = 1.5 / transform.k;
        ctx.strokeStyle = "#ffffff";
        ctx.stroke();
      } else if (isHovered) {
        ctx.beginPath();
        ctx.arc(x, y, renderRadius + 2.5 / transform.k, 0, 2 * Math.PI);
        ctx.lineWidth = 3 / transform.k;
        ctx.strokeStyle = "#ffffff";
        ctx.stroke();
      } else if (isNeighbor) {
        ctx.beginPath();
        ctx.arc(x, y, renderRadius + 2 / transform.k, 0, 2 * Math.PI);
        ctx.lineWidth = 2.4 / transform.k;
        ctx.strokeStyle = "#10b981";
        ctx.stroke();
      } else {
        ctx.beginPath();
        ctx.arc(x, y, renderRadius, 0, 2 * Math.PI);
        ctx.lineWidth = 1.2 / transform.k;
        ctx.strokeStyle = isDark ? "rgba(255,255,255,0.4)" : "rgba(255,255,255,0.85)";
        ctx.stroke();
      }

      // Label Rendering: Top Connected Player per community, prominent hubs, or interactive focus
      const isFocused = isSelected || isHovered;
      const showLabel = node.isTopInCommunity || node.degree >= 8 || isFocused || isNeighbor || transform.k >= 1.5;

      if (showLabel) {
        const fontSize = isSelected
          ? 12.5 / transform.k
          : isHovered
          ? 12 / transform.k
          : 10 / transform.k;
        const textY = y + renderRadius + 5 / transform.k;
        const label =
          isSelected || isHovered
            ? node.name
            : node.name.length > 24
            ? `${node.name.slice(0, 22)}…`
            : node.name;

        ctx.font = `${isSelected || isHovered || node.isTopInCommunity ? "bold " : "600 "}${fontSize}px League Spartan, Poppins, system-ui, sans-serif`;
        ctx.textAlign = "center";
        ctx.textBaseline = "top";

        if (isFocused) {
          // Frosted glass tag pill behind active / hovered label
          const paddingX = 8 / transform.k;
          const paddingY = 3.5 / transform.k;
          const metrics = ctx.measureText(label);
          const textWidth = metrics.width;
          const textHeight = fontSize * 1.25;
          const bgX = x - textWidth / 2 - paddingX;
          const bgY = textY - paddingY;
          const bgW = textWidth + paddingX * 2;
          const bgH = textHeight + paddingY * 2;

          ctx.save();
          ctx.fillStyle = isDark ? "rgba(22, 23, 26, 0.94)" : "rgba(255, 255, 255, 0.96)";
          ctx.beginPath();
          if (ctx.roundRect) {
            ctx.roundRect(bgX, bgY, bgW, bgH, 5 / transform.k);
          } else {
            ctx.rect(bgX, bgY, bgW, bgH);
          }
          ctx.fill();
          ctx.strokeStyle = isSelected
            ? (isDark ? "#38bdf8" : "#0284c7")
            : (isDark ? "rgba(255, 255, 255, 0.2)" : "rgba(0, 0, 0, 0.12)");
          ctx.lineWidth = 1 / transform.k;
          ctx.stroke();
          ctx.restore();
        } else {
          ctx.strokeStyle = isDark ? "rgba(22, 23, 26, 0.95)" : "rgba(248, 250, 252, 0.95)";
          ctx.lineWidth = 3.5 / transform.k;
          ctx.strokeText(label, x, textY);
        }

        ctx.fillStyle = isSelected
          ? isDark
            ? "#38bdf8"
            : "#0284c7"
          : isHovered
          ? isDark
            ? "#ffffff"
            : "#0f172a"
          : isNeighbor
          ? isDark
            ? "#34d399"
            : "#059669"
          : isDark
          ? "#f1f5f9"
          : "#1e293b";
        ctx.fillText(label, x, textY);
      }

      ctx.globalAlpha = 1;
    }

    // D. Grotere Bal voor organisaties zonder connecties (geclusterd op de buitenflank)
    if (isolatedOrgsRef.current.length > 0) {
      const isolatedList = isolatedOrgsRef.current;
      const count = isolatedList.length;
      const ball = getIsolatedBallConfig(count);
      const isHovered = isHoveringBallRef.current;
      const r = isHovered ? ball.radius + 3 : ball.radius;

      ctx.save();

      // Outer ambient glow on hover
      if (isHovered) {
        ctx.beginPath();
        ctx.arc(ball.x, ball.y, r + 16 / transform.k, 0, 2 * Math.PI);
        ctx.fillStyle = isDark ? "rgba(56, 189, 248, 0.22)" : "rgba(2, 132, 199, 0.18)";
        ctx.fill();
      }

      // Frosted sphere body
      const grad = ctx.createRadialGradient(
        ball.x - r * 0.3,
        ball.y - r * 0.3,
        r * 0.1,
        ball.x,
        ball.y,
        r
      );
      if (isDark) {
        grad.addColorStop(0, "rgba(45, 48, 58, 0.96)");
        grad.addColorStop(1, "rgba(26, 28, 35, 0.94)");
      } else {
        grad.addColorStop(0, "rgba(255, 255, 255, 0.98)");
        grad.addColorStop(1, "rgba(241, 245, 249, 0.94)");
      }

      ctx.beginPath();
      ctx.arc(ball.x, ball.y, r, 0, 2 * Math.PI);
      ctx.fillStyle = grad;
      ctx.fill();

      // Multi-colored segmented perimeter ring representing sectors / actor groups (cached via useMemo)
      const ringWidth = ball.isLarge
        ? Math.max(12, 14 / transform.k)
        : Math.max(8.5, 10 / transform.k);
      let startAngle = -Math.PI / 2;

      for (const [colorKey, pCount] of isolatedRingEntriesRef.current) {
        const sliceAngle = (pCount / count) * 2 * Math.PI;
        const endAngle = startAngle + sliceAngle;
        const pColor = colorForOrganizationKey(colorKey, activeColorMode, activeTheme);

        ctx.beginPath();
        ctx.arc(ball.x, ball.y, r - ringWidth / 2, startAngle, endAngle);
        ctx.strokeStyle = pColor;
        ctx.lineWidth = ringWidth;
        ctx.stroke();

        startAngle = endAngle;
      }

      // Outer rim outline
      ctx.beginPath();
      ctx.arc(ball.x, ball.y, r, 0, 2 * Math.PI);
      ctx.strokeStyle = isHovered
        ? (isDark ? "#38bdf8" : "#0284c7")
        : (isDark ? "rgba(255, 255, 255, 0.22)" : "rgba(2, 28, 77, 0.18)");
      ctx.lineWidth = (isHovered ? 2.5 : 1.4) / transform.k;
      ctx.stroke();

      // Ball Typography - clean, prominent, and highly legible: count & 'LOSSE BEDRIJVEN' only
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";

      // Large Count Number
      const numFontSize = ball.isLarge ? 50 : 38;
      ctx.font = `bold ${numFontSize}px League Spartan, Poppins, system-ui, sans-serif`;
      ctx.fillStyle = isDark ? "#ffffff" : "#0f172a";
      ctx.fillText(count.toLocaleString(), ball.x, ball.y - (ball.isLarge ? 16 : 11));

      // "LOSSE BEDRIJVEN" Label - noticeably larger and high-contrast
      const labelFontSize = ball.isLarge ? 19 : 14.5;
      ctx.font = `bold ${labelFontSize}px League Spartan, Poppins, system-ui, sans-serif`;
      ctx.fillStyle = isHovered
        ? (isDark ? "#38bdf8" : "#0284c7")
        : (isDark ? "#f1f5f9" : "#0f172a");
      ctx.fillText("LOSSE BEDRIJVEN", ball.x, ball.y + (ball.isLarge ? 28 : 22));

      ctx.restore();
    }

    ctx.restore();
    ctx.restore();
  }, [size.width, size.height]);

  const renderCanvasRef = useRef(renderCanvas);
  renderCanvasRef.current = renderCanvas;

  // Stable StrictMode-safe rAF scheduler (zero effect restarts on size updates)
  const requestRender = useCallback(() => {
    if (!isRenderRequestedRef.current) {
      isRenderRequestedRef.current = true;
      renderRafIdRef.current = requestAnimationFrame(() => {
        isRenderRequestedRef.current = false;
        renderRafIdRef.current = null;
        renderCanvasRef.current();
      });
    }
  }, []);

  // Repaint whenever container size resolves or changes
  useEffect(() => {
    if (size.width > 0 && size.height > 0) {
      requestRender();
    }
  }, [size.width, size.height, requestRender]);

  // Lightweight visual sync repaint (<1ms) when UI selection/theme/colorMode changes without restarting physics
  useEffect(() => {
    updateBallOverlayPosition();
    requestRender();
  }, [selectedOrganization?.id, theme, colorMode, isLegendOpen, neighbors, isolatedOrgs, updateBallOverlayPosition, requestRender]);

  // Fit entire network bounding box into viewport with comfortable margin,
  // shifted to the right so the top-left floating legend never overlaps with the network
  const zoomToFit = useCallback(
    (padding = 65, duration = 0): boolean => {
      const canvas = canvasRef.current;
      if (!canvas || !zoomBehaviorRef.current || size.width <= 0 || size.height <= 0) {
        return false;
      }

      const nodes = nodesRef.current;
      if (nodes.length === 0) return false;

      let minX = Infinity;
      let maxX = -Infinity;
      let minY = Infinity;
      let maxY = -Infinity;

      for (const n of nodes) {
        const nx = n.x ?? n.fx;
        const ny = n.y ?? n.fy;
        if (typeof nx !== "number" || typeof ny !== "number") continue;
        const r = n.radius || 20;
        if (nx - r < minX) minX = nx - r;
        if (nx + r > maxX) maxX = nx + r;
        if (ny - r < minY) minY = ny - r;
        if (ny + r > maxY) maxY = ny + r;
      }

      // Include the Grotere Bal in bounding calculations if isolated companies exist
      if (isolatedOrgsRef.current.length > 0) {
        const ball = getIsolatedBallConfig(isolatedOrgsRef.current.length);
        const bx = ball.x;
        const by = ball.y;
        const br = ball.radius + 15;
        if (bx - br < minX) minX = bx - br;
        if (bx + br > maxX) maxX = bx + br;
        if (by - br < minY) minY = by - br;
        if (by + br > maxY) maxY = by + br;
      }

      const leftInset = isLegendOpenRef.current ? 320 : 80;
      const targetTransform = computeFitTransform({
        bounds: { minX, maxX, minY, maxY },
        width: size.width,
        height: size.height,
        leftInset,
        rightInset: 70,
        verticalPadding: padding,
        minGraphWidth: 100,
        minGraphHeight: 100,
        minScale: 0.1,
        maxScale: 1.15,
      });
      if (!targetTransform) return false;

      if (duration > 0) {
        select(canvas)
          .transition()
          .duration(duration)
          .call(zoomBehaviorRef.current.transform, targetTransform);
      } else {
        currentTransformRef.current = targetTransform;
        applyWorldGridTransform(gridRef.current, targetTransform);
        select(canvas).call(zoomBehaviorRef.current.transform, targetTransform);
        updateBallOverlayPosition();
        requestRender();
      }
      return true;
    },
    [size.width, size.height, updateBallOverlayPosition, requestRender]
  );

  // 3. Initialize / Update D3 Force Simulation (Zero-Force Bridges, Strict Anti-Overlap)
  useEffect(() => {
    hasInitiallyFittedRef.current = false;
    nodesRef.current = graphData.nodes;
    linksRef.current = graphData.links;
    communitiesRef.current = communities;
    recomputeCommunityHulls();

    // Fast lookup map for interactive neighbor physics during drag
    const map = new Map<string, NetworkNode>();
    for (const n of graphData.nodes) {
      map.set(n.id, n);
    }
    nodeMapRef.current = map;

    if (simulationRef.current) {
      simulationRef.current.stop();
    }

    if (graphData.nodes.length === 0) {
      requestRender();
      return;
    }

    // D3 Force Simulation configured for high spaciousness and organic breathing room:
    // 1. Cross-cluster bridge links exert ZERO pulling force (distance: 550, strength: 0)
    // 2. Intra-cluster internal links are spacious (distance: 100, strength: 0.40)
    // 3. Relaxed attraction to community center (strength: 0.08)
    // 4. ForceManyBody: -320 for hubs (degree >= 5) and -80 for satellites, distanceMax: 550
    // 5. Anti-overlap collision force with generous + 16px padding and 3 iterations
    const isExpanded = graphData.nodes.length > 80;
    const simulation = forceSimulation<NetworkNode>(graphData.nodes)
      .force(
        "link",
        forceLink<NetworkNode, NetworkLink>(graphData.links)
          .id((d: any) => d.id)
          .distance((l: any) => {
            const src = typeof l.source === "object" ? l.source : map.get(l.source);
            const tgt = typeof l.target === "object" ? l.target : map.get(l.target);
            const srcDeg = src?.degree ?? 1;
            const tgtDeg = tgt?.degree ?? 1;
            if (srcDeg <= 2 || tgtDeg <= 2) {
              const r1 = src?.radius || 17;
              const r2 = tgt?.radius || 17;
              return isExpanded ? Math.max(38, r1 + r2 + 13) : Math.max(36, r1 + r2 + 10);
            }
            return l.isBridge ? (isExpanded ? 580 : 520) : (isExpanded ? 130 : 95);
          })
          .strength((l: any) => {
            const src = typeof l.source === "object" ? l.source : map.get(l.source);
            const tgt = typeof l.target === "object" ? l.target : map.get(l.target);
            const srcDeg = src?.degree ?? 1;
            const tgtDeg = tgt?.degree ?? 1;
            if (srcDeg <= 2 || tgtDeg <= 2) {
              return 0.82;
            }
            return l.isBridge ? 0 : 0.40;
          })
      )
      .force(
        "charge",
        forceManyBody<NetworkNode>()
          .strength((d: any) => {
            if (d.degree <= 2) return isExpanded ? -32 : -28;
            if (d.isOutside) return isExpanded ? -55 : -45;
            if (d.degree >= 5) return isExpanded ? -330 : -240;
            return isExpanded ? -112 : -85;
          })
          .distanceMax(isExpanded ? 620 : 550)
      )
      .force(
        "targetX",
        forceX<NetworkNode>((d: any) => d.targetX ?? d.communityCenter.x).strength((d: any) =>
          d.isAnchor ? (isExpanded ? 0.36 : 0.40) : d.degree <= 2 ? (isExpanded ? 0.30 : 0.32) : d.isOutside ? 0.35 : d.isMultiHub ? (isExpanded ? 0.12 : 0.14) : (isExpanded ? 0.08 : 0.10)
        )
      )
      .force(
        "targetY",
        forceY<NetworkNode>((d: any) => d.targetY ?? d.communityCenter.y).strength((d: any) =>
          d.isAnchor ? (isExpanded ? 0.36 : 0.40) : d.degree <= 2 ? (isExpanded ? 0.30 : 0.32) : d.isOutside ? 0.35 : d.isMultiHub ? (isExpanded ? 0.12 : 0.14) : (isExpanded ? 0.08 : 0.10)
        )
      )
      .force(
        "collide",
        forceCollide<NetworkNode>()
          .radius((d: any) => (d.radius || 18) + (d.degree <= 2 ? (isExpanded ? 8 : 6) : (isExpanded ? 18 : 12)))
          .iterations(3)
      )
      .velocityDecay(0.40);

    // Synchronous warmup so initial nodes & community hulls are immediately positioned on frame 1
    simulation.stop();
    simulation.alpha(0.5);
    for (let i = 0; i < 20; i++) {
      simulation.tick();
    }
    for (const node of nodesRef.current) {
      if (typeof node.x === "number" && typeof node.y === "number") {
        nodePositionCacheRef.current.set(node.id, {
          x: node.x,
          y: node.y,
          vx: node.vx,
          vy: node.vy,
        });
      }
    }
    recomputeCommunityHulls();
    if (!hasInitiallyFittedRef.current && zoomToFit(70, 0)) {
      hasInitiallyFittedRef.current = true;
    } else {
      requestRender();
    }

    simulation.alpha(0.28).alphaDecay(0.04).alphaMin(0.005);

    let tickCount = 0;
    simulation.on("tick", () => {
      tickCount++;
      // Cache positions for all active nodes on every tick
      for (const node of nodesRef.current) {
        if (typeof node.x === "number" && typeof node.y === "number") {
          nodePositionCacheRef.current.set(node.id, {
            x: node.x,
            y: node.y,
            vx: node.vx,
            vy: node.vy,
          });
        }
      }
      recomputeCommunityHulls();
      // Auto-fit whole network once viewport & zoom behavior are ready
      if (tickCount >= 2 && !hasInitiallyFittedRef.current) {
        if (zoomToFit(70, 0)) {
          hasInitiallyFittedRef.current = true;
        }
      }
      requestRender();
    });

    if (isVisibleRef.current && (!activeViewRef.current || activeViewRef.current === "network")) {
      simulation.restart();
    }

    simulationRef.current = simulation;

    return () => {
      simulation.stop();
      if (simulationRef.current === simulation) {
        simulationRef.current = null;
      }
    };
  }, [graphData, communities, requestRender, zoomToFit, recomputeCommunityHulls]);

  // Kill-switch: Stop simulation and reset StrictMode-safe rAF lock on unmount
  useEffect(() => {
    return () => {
      if (renderRafIdRef.current !== null) {
        cancelAnimationFrame(renderRafIdRef.current);
        renderRafIdRef.current = null;
      }
      isRenderRequestedRef.current = false;
      if (simulationRef.current) {
        simulationRef.current.stop();
        simulationRef.current = null;
      }
    };
  }, []);

  useEffect(() => {
    const sim = simulationRef.current;
    if (!isVisible || (activeView && activeView !== "network")) {
      sim?.stop();
    } else if (sim && sim.alpha() > 0.01) {
      sim.restart();
    }
  }, [activeView, isVisible]);

  const isTalentOnly = filters?.networkTalentOnly !== false;
  const prevTalentOnlyRef = useRef<boolean>(isTalentOnly);
  const prevScopeRef = useRef<string>(effectiveScope);

  useEffect(() => {
    if (prevTalentOnlyRef.current !== isTalentOnly || prevScopeRef.current !== effectiveScope) {
      prevTalentOnlyRef.current = isTalentOnly;
      prevScopeRef.current = effectiveScope;
      setTimeout(() => {
        zoomToFit(70, 500);
      }, 80);
    }
  }, [isTalentOnly, effectiveScope, zoomToFit]);

  // Find node under mouse pointer in canvas/screen coordinates (uses cached DOMRect)
  const findNodeAtScreenPos = useCallback(
    (clientX: number, clientY: number): NetworkNode | null => {
      const rect = getCanvasRect();
      if (!rect) return null;
      const screenX = clientX - rect.left;
      const screenY = clientY - rect.top;
      const transform = currentTransformRef.current;
      const graphX = (screenX - transform.x) / transform.k;
      const graphY = (screenY - transform.y) / transform.k;

      const nodes = nodesRef.current;
      for (let i = nodes.length - 1; i >= 0; i--) {
        const n = nodes[i];
        if (typeof n.x !== "number" || typeof n.y !== "number") continue;
        const hitRadius = Math.max(n.radius + 6, 16);
        const dist = Math.hypot(n.x - graphX, n.y - graphY);
        if (dist <= hitRadius) {
          return n;
        }
      }
      return null;
    },
    [getCanvasRect]
  );

  // 4. Setup D3 Zoom on Canvas (with proper .zoom cleanup)
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || size.width <= 0 || size.height <= 0) return;

    const zoomBehavior = zoom<HTMLCanvasElement, unknown>()
      .scaleExtent([0.15, 3.5])
      .filter((event) => {
        if (event.type === "wheel") return true;
        // Don't drag the canvas background when clicking/dragging a node
        const node = findNodeAtScreenPos(event.clientX, event.clientY);
        if (node) return false;
        if (isolatedOrgsRef.current.length > 0) {
          const rect = getCanvasRect();
          if (rect) {
            const transform = currentTransformRef.current;
            const graphX = (event.clientX - rect.left - transform.x) / transform.k;
            const graphY = (event.clientY - rect.top - transform.y) / transform.k;
            const ball = getIsolatedBallConfig(isolatedOrgsRef.current.length);
            if (Math.hypot(graphX - ball.x, graphY - ball.y) <= ball.radius + 6) {
              return false;
            }
          }
        }
        return true;
      })
      .on("zoom", (event) => {
        currentTransformRef.current = event.transform;
        applyWorldGridTransform(gridRef.current, event.transform);
        updateBallOverlayPosition();
        requestRender();
      });

    select(canvas).call(zoomBehavior);
    zoomBehaviorRef.current = zoomBehavior;

    // Initial fit or render
    if (!hasInitiallyFittedRef.current && nodesRef.current.length > 0) {
      if (zoomToFit(65, 0)) {
        hasInitiallyFittedRef.current = true;
      }
    } else if (currentTransformRef.current === zoomIdentity) {
      zoomToFit(65, 0);
    } else {
      applyWorldGridTransform(gridRef.current, currentTransformRef.current);
      requestRender();
    }

    return () => {
      select(canvas).on(".zoom", null);
    };
  }, [size.width, size.height, findNodeAtScreenPos, getCanvasRect, requestRender, zoomToFit]);

  // Center canvas view on specific graph coordinates
  const centerOnCoord = useCallback(
    (x: number, y: number, targetScale = 1.15, duration = 600) => {
      const canvas = canvasRef.current;
      if (!canvas || !zoomBehaviorRef.current || size.width <= 0 || size.height <= 0) return;

      const viewportCenterX = size.width / 2 + (isLegendOpenRef.current ? 120 : 0);
      const targetX = viewportCenterX - x * targetScale;
      const targetY = size.height / 2 - y * targetScale;
      const targetTransform = zoomIdentity.translate(targetX, targetY).scale(targetScale);

      select(canvas)
        .transition()
        .duration(duration)
        .call(zoomBehaviorRef.current.transform, targetTransform);
    },
    [size.width, size.height]
  );

  // Center on node
  const centerOnNode = useCallback(
    (nodeId: string, duration = 600) => {
      const target = nodesRef.current.find((n) => n.id === nodeId);
      if (!target || typeof target.x !== "number" || typeof target.y !== "number") return;
      centerOnCoord(target.x, target.y, 1.35, duration);
    },
    [centerOnCoord]
  );

  // Auto-center when selectedOrganization changes from outside
  useEffect(() => {
    if (selectedOrganization) {
      const timer = window.setTimeout(() => {
        centerOnNode(selectedOrganization.id, 500);
      }, 150);
      return () => window.clearTimeout(timer);
    }
  }, [selectedOrganization?.id, centerOnNode]);

  // 5. Interactive Canvas Pointer Events (Sticky Drop, Dynamic Mass Inertia, and Neighborhood Pull)
  const handlePointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const node = findNodeAtScreenPos(e.clientX, e.clientY);
    if (node) {
      bgPointerDownPosRef.current = null;
      (e.target as Element).setPointerCapture?.(e.pointerId);
      dragNodeRef.current = node;
      dragStartPosRef.current = { x: e.clientX, y: e.clientY };
      isDraggingRef.current = false;
      node.fx = node.x;
      node.fy = node.y;
    } else {
      bgPointerDownPosRef.current = { x: e.clientX, y: e.clientY };
    }
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    if (dragNodeRef.current) {
      const distMoved = Math.hypot(
        e.clientX - dragStartPosRef.current.x,
        e.clientY - dragStartPosRef.current.y
      );

      // Reheat simulation ONLY when dragging has actively started (> 3px)
      if (distMoved > 3 && !isDraggingRef.current) {
        isDraggingRef.current = true;
      }

      if (isDraggingRef.current) {
        const rect = getCanvasRect();
        if (!rect) return;
        const screenX = e.clientX - rect.left;
        const screenY = e.clientY - rect.top;
        const transform = currentTransformRef.current;

        const graphX = (screenX - transform.x) / transform.k;
        const graphY = (screenY - transform.y) / transform.k;

        const prevX = dragNodeRef.current.fx ?? dragNodeRef.current.x ?? graphX;
        const prevY = dragNodeRef.current.fy ?? dragNodeRef.current.y ?? graphY;
        const dx = graphX - prevX;
        const dy = graphY - prevY;

        dragNodeRef.current.fx = graphX;
        dragNodeRef.current.fy = graphY;
        dragNodeRef.current.x = graphX;
        dragNodeRef.current.y = graphY;

        // Mass-proportional drag pull:
        // A large anchor hub (degree >= 25) pulls connected neighbors noticeably along;
        // a small peripheral node moves lightly without pulling neighbors.
        const deg = dragNodeRef.current.degree || 1;
        const massFactor = Math.min(1.0, Math.max(0.06, deg / 28));
        const neighborIds = neighborsRef.current.get(dragNodeRef.current.id);

        if (neighborIds && neighborIds.size > 0 && (Math.abs(dx) > 0.01 || Math.abs(dy) > 0.01)) {
          const neighborPull = massFactor * 0.40;
          for (const nId of neighborIds) {
            const neighbor = nodeMapRef.current.get(nId);
            if (neighbor && neighbor !== dragNodeRef.current) {
              if (neighbor.fx == null) {
                const pull = neighbor.degree === 1 ? 0.88 : neighborPull;
                neighbor.x = (neighbor.x ?? 0) + dx * pull;
                neighbor.y = (neighbor.y ?? 0) + dy * pull;
                neighbor.vx = (neighbor.vx ?? 0) + dx * pull * 0.35;
                neighbor.vy = (neighbor.vy ?? 0) + dy * pull * 0.35;
              }
            }
          }
        }

        recomputeCommunityHulls();
        // Smoothly reheat simulation based on node mass
        const alphaHeat = Math.min(0.28, 0.04 + massFactor * 0.18);
        simulationRef.current?.alpha(alphaHeat).restart();
        requestRender();
      }
    } else {
      // Check hit test for Grotere Bal (isolated companies on outer flank) using cached rect
      const rect = getCanvasRect();
      if (!rect) return;
      const screenX = e.clientX - rect.left;
      const screenY = e.clientY - rect.top;
      const transform = currentTransformRef.current;
      const graphX = (screenX - transform.x) / transform.k;
      const graphY = (screenY - transform.y) / transform.k;

      const ball = getIsolatedBallConfig(isolatedOrgsRef.current.length);
      const distToBall = Math.hypot(graphX - ball.x, graphY - ball.y);
      const isHoverBall = isolatedOrgsRef.current.length > 0 && distToBall <= ball.radius + 6;

      if (isHoverBall !== isHoveringBallRef.current) {
        isHoveringBallRef.current = isHoverBall;
        updateBallOverlayPosition();
        requestRender();
      }

      if (isHoverBall) {
        if (lastHoveredIdRef.current !== null) {
          lastHoveredIdRef.current = null;
          hoveredNodeRef.current = null;
          setHoveredNode(null);
        }
        canvas.style.cursor = "pointer";
        return;
      }

      // STRICTLY PASSIVE HOVER: Hit-test without touching D3 simulation
      const hitNode = findNodeAtScreenPos(e.clientX, e.clientY);
      hoveredNodeRef.current = hitNode;

      const newId = hitNode?.id ?? null;
      if (newId !== lastHoveredIdRef.current) {
        lastHoveredIdRef.current = newId;
        setHoveredNode(hitNode);
        requestRender();
      }
      canvas.style.cursor = hitNode ? "pointer" : "grab";
    }
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    if (dragNodeRef.current) {
      const node = dragNodeRef.current;
      if (isDraggingRef.current) {
        // Sticky dropped position: node stays right where it is dropped!
        node.fx = node.x;
        node.fy = node.y;

        // If it is a major hub or top player, shift community center so surrounding nodes settle
        if (node.isTopInCommunity || node.degree >= 5) {
          node.communityCenter = { x: node.x!, y: node.y! };
          for (const n of nodesRef.current) {
            if (n.communityId === node.communityId) {
              n.communityCenter = { x: node.x!, y: node.y! };
            }
          }
        }

        isDraggingRef.current = false;
        recomputeCommunityHulls();
        simulationRef.current?.alphaTarget(0);
        requestRender();
      } else {
        // Clean click without dragging: select entity and open details drawer
        onSelectOrganization?.(node.rawOrg);
        centerOnNode(node.id, 500);
      }
      dragNodeRef.current = null;
      bgPointerDownPosRef.current = null;
    } else if (bgPointerDownPosRef.current) {
      // Only deselect or open isolated drawer on a clean, intentional click on canvas (movement < 5px)
      const dist = Math.hypot(
        e.clientX - bgPointerDownPosRef.current.x,
        e.clientY - bgPointerDownPosRef.current.y
      );
      if (dist < 5) {
        const rect = getCanvasRect();
        if (rect) {
          const transform = currentTransformRef.current;
          const graphX = (e.clientX - rect.left - transform.x) / transform.k;
          const graphY = (e.clientY - rect.top - transform.y) / transform.k;
          const ball = getIsolatedBallConfig(isolatedOrgsRef.current.length);
          const distToBall = Math.hypot(graphX - ball.x, graphY - ball.y);

          if (isolatedOrgsRef.current.length > 0 && distToBall <= ball.radius + 6) {
            setIsIsolatedModalOpen(true);
            return;
          } else {
            const hitNode = findNodeAtScreenPos(e.clientX, e.clientY);
            if (!hitNode) {
              onSelectOrganization?.(null);
            }
          }
        }
      }
      bgPointerDownPosRef.current = null;
    }
  };

  const handleDoubleClick = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const hitNode = findNodeAtScreenPos(e.clientX, e.clientY);
    if (hitNode) {
      // Double click to unpin node
      hitNode.fx = undefined;
      hitNode.fy = undefined;
      simulationRef.current?.alpha(0.25).restart();
      requestRender();
    }
  };

  const handlePointerLeave = () => {
    if (isHoveringBallRef.current) {
      isHoveringBallRef.current = false;
      updateBallOverlayPosition();
      requestRender();
    }
    if (lastHoveredIdRef.current !== null) {
      lastHoveredIdRef.current = null;
      hoveredNodeRef.current = null;
      setHoveredNode(null);
      requestRender();
    }
    // Cancel active node drag if leaving canvas while dragging
    if (dragNodeRef.current) {
      if (isDraggingRef.current) {
        dragNodeRef.current.fx = dragNodeRef.current.x;
        dragNodeRef.current.fy = dragNodeRef.current.y;
        isDraggingRef.current = false;
        simulationRef.current?.alphaTarget(0);
        requestRender();
      }
      dragNodeRef.current = null;
    }
    bgPointerDownPosRef.current = null;
    // NOTE: NEVER call handlePointerUp or onSelectOrganization(null) on pointer leave!
  };

  // Zoom control buttons
  const handleZoomIn = useCallback(() => {
    if (!canvasRef.current || !zoomBehaviorRef.current) return;
    select(canvasRef.current).transition().duration(250).call(zoomBehaviorRef.current.scaleBy, 1.3);
  }, []);

  const handleZoomOut = useCallback(() => {
    if (!canvasRef.current || !zoomBehaviorRef.current) return;
    select(canvasRef.current).transition().duration(250).call(zoomBehaviorRef.current.scaleBy, 1 / 1.3);
  }, []);

  const handleRecenter = useCallback(() => {
    const selectedId = selectedOrgIdRef.current;
    if (selectedId) {
      centerOnNode(selectedId, 500);
    } else {
      zoomToFit(65, 500);
    }
  }, [centerOnNode, zoomToFit]);

  const topBarOrganizations = useMemo(
    () =>
      graphData.nodes.length > 0
        ? graphData.nodes.map((n) => n.rawOrg)
        : data.organizations,
    [graphData.nodes, data.organizations]
  );

  const handleSelectNetworkOrg = useCallback(
    (org: Organization | null) => {
      onSelectOrganization?.(org);
    },
    [onSelectOrganization]
  );

  const handleResetPositions = useCallback(() => {
    for (const node of nodesRef.current) {
      if (node.isOutside) {
        node.fx = node.targetX ?? node.x;
        node.fy = node.targetY ?? node.y;
      } else if (node.isAnchor) {
        node.fx = node.communityCenter.x;
        node.fy = node.communityCenter.y;
      } else {
        node.fx = undefined;
        node.fy = undefined;
      }
    }
    simulationRef.current?.alpha(0.7).restart();
    zoomToFit(65, 600);
  }, [zoomToFit]);

  // All available pillars across full dataset so items never disappear from the legend
  const allAvailablePillars = useMemo(() => {
    const set = new Set<string>();
    for (const org of fullData.organizations) {
      if (org.pillar) set.add(org.pillar);
    }
    return Array.from(set).sort();
  }, [fullData.organizations]);

  const connectedOrgIdsForLegend = useMemo(() => {
    const ids = new Set<string>();
    if (!fullData) return ids;
    for (const rel of fullData.relationships) {
      ids.add(rel.sourceId);
      ids.add(rel.targetId);
    }
    return ids;
  }, [fullData]);

  const baseOrganizationsForLegend = useMemo(() => {
    if (!fullData) return [];
    if (filters?.showAllOrganisations) return fullData.organizations;
    return fullData.organizations.filter(
      (org) => org.hasLinkedTalent !== false
    );
  }, [fullData, filters?.showAllOrganisations]);

  // Legend counts: Pillars (calculated from active base scope)
  const pillarCounts = useMemo(() => {
    const counts = new Map<string, number>();
    for (const org of baseOrganizationsForLegend) {
      if (org.pillar) {
        counts.set(org.pillar, (counts.get(org.pillar) ?? 0) + 1);
      }
    }
    return counts;
  }, [baseOrganizationsForLegend]);

  // Legend counts: Actor groups (calculated from active base scope)
  const actorGroupCounts = useMemo(() => {
    const counts = new Map<ActorGroup, number>();
    for (const org of baseOrganizationsForLegend) {
      const g = getActorGroup(org);
      counts.set(g, (counts.get(g) ?? 0) + 1);
    }
    return counts;
  }, [baseOrganizationsForLegend]);

  // Legend counts: Relationship types across full dataset
  const availableRelationshipTypes = useMemo(() => {
    const types = new Set<RelationshipType>();
    for (const rel of fullData.relationships) {
      if (rel.type) types.add(rel.type);
    }
    return Array.from(types).sort();
  }, [fullData.relationships]);

  const relTypeCounts = useMemo(() => {
    const counts = new Map<RelationshipType, number>();
    for (const rel of fullData.relationships) {
      if (rel.type) {
        counts.set(rel.type, (counts.get(rel.type) ?? 0) + 1);
      }
    }
    return counts;
  }, [fullData.relationships]);

  // Organisations that actually appear in the network (have >= 1 intra-ZH collaboration)
  const totalPartnersCount = useMemo(() => {
    return fullData.organizations.filter((o) => connectedOrgIdsForLegend.has(o.id)).length;
  }, [fullData.organizations, connectedOrgIdsForLegend]);

  // Of those, the organisations with energy professionals in the dataset
  const talentBearingCount = useMemo(() => {
    return fullData.organizations.filter(
      (o) => connectedOrgIdsForLegend.has(o.id) && o.hasLinkedTalent
    ).length;
  }, [fullData.organizations, connectedOrgIdsForLegend]);

  const renderedFilterContent = useMemo(() => (
    <FilterSidebar
      activeView="network"
      embedMode={true}
      filteredCount={graphData.nodes.length}
      filters={filters || ({} as any)}
      fullData={fullData}
      isOpen={true}
      onClose={() => setIsFilterOpen(false)}
      onFiltersChange={onFiltersChange || (() => {})}
      onReset={onResetFilters || (() => {})}
      theme={theme}
    />
  ), [graphData.nodes.length, fullData, filters, onFiltersChange, onResetFilters, theme]);

  const renderedLegendContent = useMemo(() => (
    <Legend
      activeRelTypeFilter={activeRelTypeFilter}
      activeView="network"
      actorGroupCounts={actorGroupCounts}
      allAvailablePillars={allAvailablePillars}
      availableRelationshipTypes={availableRelationshipTypes}
      colorMode={colorMode}
      filters={filters}
      onClose={() => {
        setIsLegendOpen(false);
        setTimeout(() => zoomToFit(65, 400), 50);
      }}
      onFiltersChange={onFiltersChange}
      onSelectRelTypeFilter={setActiveRelTypeFilter}
      onTogglePillar={(p) => setActivePillarFilter((curr) => (curr === p ? null : p))}
      pillarCounts={pillarCounts}
      relTypeCounts={relTypeCounts}
      talentBearingCount={talentBearingCount}
      totalPartnersCount={totalPartnersCount}
      theme={theme}
    />
  ), [activeRelTypeFilter, actorGroupCounts, allAvailablePillars, availableRelationshipTypes, colorMode, filters, setIsLegendOpen, zoomToFit, onFiltersChange, pillarCounts, relTypeCounts, talentBearingCount, totalPartnersCount, theme]);

  return (
    <div
      className="relative w-full h-full overflow-hidden select-none ambient-sain-canvas transition-colors duration-250"
      ref={containerRef}
    >
      {/* World-Space Blueprint Grid (synced at 120Hz with d3-zoom) */}
      <NetworkBlueprintGrid ref={gridRef} theme={theme} />

      {/* Native HTML5 Canvas Viewport */}
      <canvas
        className="relative z-[1] w-full h-full block cursor-grab active:cursor-grabbing"
        onDoubleClick={handleDoubleClick}
        onPointerCancel={handlePointerLeave}
        onPointerDown={handlePointerDown}
        onPointerLeave={handlePointerLeave}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onWheel={(e) => e.stopPropagation()}
        ref={canvasRef}
      />

      {/* Invisible native title tooltip hit target over Grotere Bal (exact dezelfde opmaak als de bol op de kaart) */}
      {isolatedOrgs.length > 0 && !selectedOrganization && (
        <div
          ref={ballOverlayRef}
          className="absolute z-10 rounded-full cursor-pointer pointer-events-auto"
          title={`${isolatedOrgs.length.toLocaleString()} organisaties buiten het netwerk (klik om te bekijken)`}
          onClick={(e) => {
            e.stopPropagation();
            setIsIsolatedModalOpen(true);
          }}
          onPointerEnter={() => {
            isHoveringBallRef.current = true;
            updateBallOverlayPosition();
            requestRender();
          }}
          onPointerLeave={() => {
            isHoveringBallRef.current = false;
            updateBallOverlayPosition();
            requestRender();
          }}
        />
      )}


      {/* Hovered Node Tooltip (Quiet Blue Glass Pill above bottom switcher) */}
      {hoveredNode && !selectedOrganization && (
        <div className="pointer-events-none absolute bottom-16 left-1/2 -translate-x-1/2 z-30 flex items-center gap-2.5 rounded-xl bg-[#021c4d]/95 dark:bg-[#1f2128]/95 border border-white/15 px-4 py-2 text-white max-w-md shadow-xl shadow-black/35 backdrop-blur-xl animate-in fade-in duration-150">
          <span
            className="h-2.5 w-2.5 rounded-full shrink-0 shadow-xs border border-white/20"
            style={{
              backgroundColor: colorForOrganizationKey(
                colorMode === "actorGroup" ? getActorGroup(hoveredNode.rawOrg) : hoveredNode.pillar,
                colorMode,
                theme,
              ),
            }}
          />
          <div className="text-xs">
            <span className="font-bold text-white mr-1.5">
              {hoveredNode.name}
            </span>
            <span className="text-slate-200">
              {hoveredNode.city ? `(${hoveredNode.city}) • ` : ""}
              {colorMode === "actorGroup"
                ? translateActorGroup(getActorGroup(hoveredNode.rawOrg), t)
                : translatePillar(hoveredNode.pillar, t)}
              {hoveredNode.degree > 0 ? ` • ${hoveredNode.degree} ${hoveredNode.degree === 1 ? t("connectionSingle") : t("connections")}` : ` • ${t("isolated")}`}
            </span>
          </div>
        </div>
      )}

      {/* Unified Top Controls: Kaart, Netwerk, Legenda, Organisaties, Professionals, etc. */}
      <ExplorerTopBar
        activeFilterCount={activeFilterCount}
        activeSubView={activeView === "network" ? "network" : "map"}
        allOrganizations={fullData.organizations}
        relationships={fullData.relationships}
        canResetFilters={canResetFilters}
        canStepBack={canStepBack}
        filterContent={renderedFilterContent}
        isFilterOpen={isFilterOpen}
        isLegendOpen={isLegendOpen}
        isOrgsOpen={isOrgsOpen}
        isProsOpen={isProsOpen}
        legendContent={renderedLegendContent}
        onRecenter={handleRecenter}
        onResetFilters={onResetFilters}
        onSelectOrganization={handleSelectNetworkOrg}
        onSelectPerson={onSelectPerson}
        onStepBack={onStepBack}
        onViewModeChange={onViewModeChange}
        organizations={topBarOrganizations}
        people={people}
        recenterTitle={t("recenterNetwork")}
        setIsFilterOpen={setIsFilterOpen}
        setIsLegendOpen={setIsLegendOpen}
        setIsOrgsOpen={setIsOrgsOpen}
        setIsProsOpen={setIsProsOpen}
        theme={theme}
        totalPeopleCount={totalPeopleCount}
      />

      {/* Network Zoom & Canvas controls in bottom right (Shared Liquid Glass) */}
      <NetworkViewportControls
        onReset={handleResetPositions}
        onZoomIn={handleZoomIn}
        onZoomOut={handleZoomOut}
        zoomInLabel={t("zoomIn")}
        zoomOutLabel={t("zoomOut")}
      />

      {/* Drawer for isolated companies grouped and sorted by sector */}
      <IsolatedOrganizationsDrawer
        isOpen={isIsolatedModalOpen}
        isolatedOrgs={isolatedOrgsRef.current}
        onClose={() => setIsIsolatedModalOpen(false)}
        onSelectOrganization={(org) => {
          onSelectOrganization?.(org);
          setIsIsolatedModalOpen(false);
        }}
        theme={theme}
      />
    </div>
  );
});
NetworkView.displayName = "NetworkView";

export default NetworkView;
