import React, { useMemo, useState, useEffect, useRef, useCallback } from "react";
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
import type { OrganizationColorMode } from "../../lib/actorGroups";
import { RELATIONSHIP_COLORS, type ExtendedRelationshipType, colorForOrganizationKey } from "../../lib/colors";
import type { PlannedAttendee } from "../../lib/eventPlanning";
import { useTranslation, translateActorGroup, translateRelationshipType } from "../../lib/i18n";
import type { NetworkCluster, SimpleTie } from "../../lib/networkClusters";
import type { EcosystemData, Organization } from "../../types/ecosystem";
import {
  buildUnifiedGraph,
  getSubTableOffset,
  type CoalitionSeat,
  type UnifiedGraph,
  type UnifiedGraphNode,
} from "../../lib/coalitionEngine";
import { CompanyLogo } from "../common/CompanyLogo";
import { NetworkBlueprintGrid } from "../common/NetworkBlueprintGrid";
import { NetworkViewportControls } from "../common/NetworkViewportControls";
import { useContainerSize } from "../../hooks/useContainerSize";
import {
  applyWorldGridTransform,
  computeDeterministicCurveSign,
  computeFitTransform,
  computeOrganicHull,
  organicHullToSvgPath,
  type Point2D,
} from "../../lib/networkGraphCore";
import { formatLogicalDepartmentName, getLogicalOrgName } from "../../lib/rationaleUtils";
import {
  buildFaviconCandidateSources,
  getCachedFaviconAnalysis,
  getSmartBrandMonogramStyle,
  getSmartCompanyInitials,
} from "../../lib/companyBrandUtils";

export interface WorkgroupGraphItem {
  id: string;
  name: string;
  title: string;
  colorIndex?: number;
  seats: CoalitionSeat[];
}

export interface InviteeNetworkGraphProps {
  workgroups?: WorkgroupGraphItem[];
  precomputedGraph?: UnifiedGraph;
  groupTitlesById?: Record<string, string>;
  isVisible?: boolean;
  attendees?: PlannedAttendee[];
  activeFilterGroupId?: string;
  activeGroupId?: string | null;
  selectedOrgId?: string | null;
  onSelectWorkgroup?: (groupId: string) => void;
  fullData: EcosystemData;
  colorMode: OrganizationColorMode;
  onSelectPerson: (personId: string) => void;
  onSelectOrganization?: (org: Organization) => void;
  theme?: "light" | "dark";
  clusters?: NetworkCluster[];
  isolatedAttendees?: PlannedAttendee[];
  selectedClusterId?: number | null;
  onSelectCluster?: (clusterId: number | null) => void;
  onRefreshComposition?: () => void;
  variation?: number;
  compositionIndex?: number;
  compositionCount?: number;
  teamAIds?: Set<string>;
  teamBIds?: Set<string>;
}

export interface SimNode extends SimulationNodeDatum {
  id: string;
  unifiedNode: UnifiedGraphNode;
  displayName: string;
  departmentLabel: string;
  groupCenterX: number;
  groupCenterY: number;
  subTableCenterX: number;
  subTableCenterY: number;
  subTableIndex: number;
  subTableKey: string;
  subTableTitle: string;
  workgroupId: string;
  colorIndex: number;
  radius: number;
  degree: number;
  isShared: boolean;
  seatMeta?: CoalitionSeat;
}

export interface SimLink extends SimulationLinkDatum<SimNode> {
  source: string | SimNode;
  target: string | SimNode;
  tie: SimpleTie;
  workgroupId: string;
  curveSign: number;
}

function buildClusterAuraGeometry(
  nodes: SimNode[],
  pad: number
): {
  pathData: string;
  cx: number;
  cy: number;
  minY: number;
} | null {
  const validPoints: Point2D[] = [];
  for (const n of nodes) {
    if (typeof n.x !== "number" || typeof n.y !== "number") continue;
    validPoints.push({ x: n.x, y: n.y, r: n.radius });
  }
  const hull = computeOrganicHull(validPoints, pad, 20);
  if (!hull) return null;
  return {
    pathData: organicHullToSvgPath(hull),
    cx: hull.cx,
    cy: hull.cy,
    minY: hull.minY,
  };
}

function truncateLabel(text: string, maxLen: number): string {
  if (!text || text.length <= maxLen) return text;
  return `${text.slice(0, Math.max(4, maxLen - 1)).trimEnd()}…`;
}

const CLUSTER_PALETTE = [
  {
    fillLight: "rgba(2, 28, 77, 0.04)",
    fillDark: "rgba(255, 138, 92, 0.05)",
    strokeLight: "rgba(2, 28, 77, 0.24)",
    strokeDark: "rgba(255, 138, 92, 0.34)",
  },
  {
    fillLight: "rgba(2, 132, 199, 0.04)",
    fillDark: "rgba(56, 189, 248, 0.05)",
    strokeLight: "rgba(2, 132, 199, 0.24)",
    strokeDark: "rgba(56, 189, 248, 0.32)",
  },
  {
    fillLight: "rgba(5, 150, 105, 0.04)",
    fillDark: "rgba(52, 211, 153, 0.05)",
    strokeLight: "rgba(5, 150, 105, 0.24)",
    strokeDark: "rgba(52, 211, 153, 0.32)",
  },
  {
    fillLight: "rgba(217, 119, 6, 0.04)",
    fillDark: "rgba(251, 191, 36, 0.05)",
    strokeLight: "rgba(217, 119, 6, 0.24)",
    strokeDark: "rgba(251, 191, 36, 0.32)",
  },
];

/**
 * Native SVG Organization Avatar with Rounded ClipPath + Monogram Fallback.
 * Eliminates expensive browser <foreignObject> compositor stalls during zoom/pan/drag.
 */
const SvgOrgAvatar: React.FC<{
  org: Organization;
  size: number;
}> = React.memo(({ org, size }) => {
  const clipId = React.useId().replace(/:/g, "");
  const half = size / 2;

  const logicalName = useMemo(() => getLogicalOrgName(org.name) || org.name, [org.name]);
  const initials = useMemo(() => getSmartCompanyInitials(org.name || logicalName), [org.name, logicalName]);
  const monogram = useMemo(() => getSmartBrandMonogramStyle(org, logicalName), [org, logicalName]);
  const candidates = useMemo(() => buildFaviconCandidateSources(org), [org]);

  const initialIdx = useMemo(() => {
    for (let i = 0; i < candidates.length; i++) {
      const cached = getCachedFaviconAnalysis(candidates[i].url);
      if (!cached || cached.valid) return i;
    }
    return candidates.length;
  }, [candidates]);

  const [candidateIdx, setCandidateIdx] = useState<number>(initialIdx);
  const [loadedUrl, setLoadedUrl] = useState<string | null>(null);

  useEffect(() => {
    setCandidateIdx(initialIdx);
    setLoadedUrl(null);
  }, [org.id, initialIdx]);

  const activeCandidate = candidateIdx < candidates.length ? candidates[candidateIdx] : null;
  const cachedAnalysis = activeCandidate ? getCachedFaviconAnalysis(activeCandidate.url) : undefined;
  const isImageReady = Boolean(activeCandidate && (loadedUrl === activeCandidate.url || cachedAnalysis?.valid));
  const bgFill = isImageReady
    ? (cachedAnalysis?.valid && cachedAnalysis.backgroundColor ? cachedAnalysis.backgroundColor : "#ffffff")
    : monogram.bgColor;
  const pad = Math.max(2, Math.round(size * 0.08));

  const advance = useCallback(() => {
    setLoadedUrl(null);
    setCandidateIdx((prev) => {
      let next = prev + 1;
      while (next < candidates.length) {
        const c = getCachedFaviconAnalysis(candidates[next].url);
        if (!c || c.valid) break;
        next++;
      }
      return next;
    });
  }, [candidates]);

  return (
    <g style={{ pointerEvents: "none" }}>
      <defs>
        <clipPath id={`org-clip-${clipId}`}>
          <rect x={-half} y={-half} width={size} height={size} rx={10} />
        </clipPath>
      </defs>
      <g clipPath={`url(#org-clip-${clipId})`}>
        <rect x={-half} y={-half} width={size} height={size} rx={10} fill={bgFill} />
        {!isImageReady && (
          <text
            x={0}
            y={0.5}
            textAnchor="middle"
            dominantBaseline="central"
            fill={monogram.textColor}
            fontSize={Math.max(10, Math.round(size * 0.34))}
            fontWeight={800}
            fontFamily="Poppins, system-ui, sans-serif"
          >
            {initials}
          </text>
        )}
        {activeCandidate && (
          <image
            href={activeCandidate.url}
            x={-half + pad}
            y={-half + pad}
            width={size - pad * 2}
            height={size - pad * 2}
            preserveAspectRatio="xMidYMid meet"
            opacity={isImageReady ? 1 : 0}
            onLoad={() => setLoadedUrl(activeCandidate.url)}
            onError={advance}
          />
        )}
      </g>
      <rect
        x={-half}
        y={-half}
        width={size}
        height={size}
        rx={10}
        fill="none"
        stroke="rgba(15, 23, 42, 0.12)"
        strokeWidth={0.75}
      />
    </g>
  );
});
SvgOrgAvatar.displayName = "SvgOrgAvatar";

export const InviteeNetworkGraph: React.FC<InviteeNetworkGraphProps> = React.memo(({
  workgroups,
  precomputedGraph,
  groupTitlesById,
  isVisible = true,
  attendees = [],
  activeFilterGroupId = "all",
  activeGroupId = null,
  selectedOrgId = null,
  onSelectWorkgroup,
  fullData,
  colorMode,
  onSelectPerson,
  theme = "light",
}) => {
  const { t } = useTranslation();
  const isDark = theme === "dark";

  const [containerRef, measuredSize] = useContainerSize<HTMLDivElement>();
  const size = useMemo(
    () => (measuredSize.width > 0 && measuredSize.height > 0 ? measuredSize : { width: 900, height: 600 }),
    [measuredSize]
  );
  const svgRef = useRef<SVGSVGElement | null>(null);
  const gridRef = useRef<HTMLDivElement | null>(null);

  // Interaction states
  const [hoveredNodeId, setHoveredNodeId] = useState<string | null>(null);
  const [hoveredLinkIdx, setHoveredLinkIdx] = useState<number | null>(null);
  const [activeRelTypeFilter, setActiveRelTypeFilter] = useState<ExtendedRelationshipType | null>(null);
  const [simTick, setSimTick] = useState<number>(0);

  // D3 Zoom state applied directly to SVG <g> via ref (zero React re-renders during pan/zoom)
  const transformRef = useRef<ZoomTransform>(zoomIdentity);
  const viewportGroupRef = useRef<SVGGElement | null>(null);
  const zoomBehaviorRef = useRef<ZoomBehavior<SVGSVGElement, unknown> | null>(null);
  const userHasInteractedWithZoomRef = useRef<boolean>(false);
  const activeGroupIdRef = useRef(activeGroupId);
  activeGroupIdRef.current = activeGroupId;
  const isVisibleRef = useRef(isVisible);
  isVisibleRef.current = isVisible;

  // Graph data refs
  const nodesRef = useRef<SimNode[]>([]);
  const linksRef = useRef<SimLink[]>([]);
  const nodeMapRef = useRef<Map<string, SimNode>>(new Map());
  const neighborsRef = useRef<Map<string, Set<string>>>(new Map());
  const simulationRef = useRef<Simulation<SimNode, SimLink> | null>(null);

  // 1. Resolve Workgroups
  const resolvedWorkgroups = useMemo<WorkgroupGraphItem[]>(() => {
    if (workgroups && workgroups.length > 0) return workgroups;
    if (attendees && attendees.length > 0) {
      return [
        {
          id: "group-1",
          name: "Bijeenkomst 1",
          title: "Genodigden Netwerkgraaf",
          colorIndex: 0,
          seats: attendees.map((a) => {
            const o = fullData.organizations.find((item) => item.id === a.organizationId) || {
              id: a.organizationId,
              name: a.organizationName,
              pillar: a.pillar,
              type: "corporate" as const,
              phase: "mature" as const,
              location: { lat: 52, lng: 4.3, city: "Den Haag" },
              fteMin: 2,
              ftePrediction: 6,
              fteEnergyEstimate: 6,
            };
            return {
              id: a.organizationId,
              org: o,
              actorGroup: a.actorGroup,
              score: a.score.total,
              connectionReason: a.reasons[0] || "",
              connectionType: "direct" as const,
              isLocked: false,
              team: "A" as const,
              subTableIndex: 0,
              subTableLabel: "Sub-tafel A",
            };
          }),
        },
      ];
    }
    return [];
  }, [workgroups, attendees, fullData]);

  // 2. Visible workgroups
  const visibleWorkgroups = useMemo(() => {
    if (!activeFilterGroupId || activeFilterGroupId === "all") return resolvedWorkgroups;
    return resolvedWorkgroups.filter((g) => g.id === activeFilterGroupId);
  }, [resolvedWorkgroups, activeFilterGroupId]);

  const numGroups = visibleWorkgroups.length;

  // Seat metadata lookup (wing, project, subTableLabel)
  const seatMetaByOrgId = useMemo(() => {
    const map = new Map<string, CoalitionSeat>();
    for (const g of visibleWorkgroups) {
      for (const s of g.seats) {
        if (!map.has(s.org.id)) map.set(s.org.id, s);
      }
    }
    return map;
  }, [visibleWorkgroups]);

  // Fast pairwise relationship metadata lookup (for project tooltip on edge hover)
  const relLookupMap = useMemo(() => {
    const map = new Map<string, { description?: string; sharedProjectsList?: string[] }>();
    for (const r of fullData.relationships || []) {
      const a = r.sourceId < r.targetId ? r.sourceId : r.targetId;
      const b = r.sourceId < r.targetId ? r.targetId : r.sourceId;
      const key = `${a}__${b}`;
      if (!map.has(key)) {
        map.set(key, {
          description: r.description,
          sharedProjectsList: r.sharedProjectsList,
        });
      }
    }
    return map;
  }, [fullData.relationships]);

  // 3. Reuse Precomputed Unified Graph when provided (avoids double buildUnifiedGraph pass)
  const unifiedGraph = useMemo<UnifiedGraph>(() => {
    return precomputedGraph ?? buildUnifiedGraph(visibleWorkgroups, fullData);
  }, [precomputedGraph, visibleWorkgroups, fullData]);

  const getGroupCenter = useCallback(
    (gIdx: number): { x: number; y: number } => {
      if (numGroups <= 1) return { x: 0, y: 0 };
      if (numGroups === 2) return gIdx === 0 ? { x: -340, y: 0 } : { x: 340, y: 0 };
      if (numGroups === 3) {
        if (gIdx === 0) return { x: -340, y: -175 };
        if (gIdx === 1) return { x: 340, y: -175 };
        return { x: 0, y: 240 };
      }
      if (gIdx === 0) return { x: -340, y: -200 };
      if (gIdx === 1) return { x: 340, y: -200 };
      if (gIdx === 2) return { x: -340, y: 215 };
      return { x: 340, y: 215 };
    },
    [numGroups]
  );

  // Camera fit helper decoupled from simulation & render callbacks
  const sizeRef = useRef(size);
  sizeRef.current = size;
  const numGroupsRef = useRef(numGroups);
  numGroupsRef.current = numGroups;

  const zoomToFit = useCallback((padding = 80, duration = 320, onlyGroupId?: string | null) => {
    const svg = svgRef.current;
    const zoomBehavior = zoomBehaviorRef.current;
    const { width, height } = sizeRef.current;
    if (!svg || !zoomBehavior || width <= 0 || height <= 0) return;

    const allNodes = nodesRef.current;
    if (allNodes.length === 0) return;

    const targetNodes =
      onlyGroupId && numGroupsRef.current > 1
        ? allNodes.filter((n) => n.unifiedNode.groupAffiliations.includes(onlyGroupId))
        : allNodes;
    const fitNodes = targetNodes.length > 0 ? targetNodes : allNodes;

    let minX = Infinity;
    let maxX = -Infinity;
    let minY = Infinity;
    let maxY = -Infinity;

    for (const n of fitNodes) {
      if (typeof n.x !== "number" || typeof n.y !== "number") continue;
      const r = (n.radius || 22) + 64;
      if (n.x - r < minX) minX = n.x - r;
      if (n.x + r > maxX) maxX = n.x + r;
      if (n.y - r < minY) minY = n.y - r;
      if (n.y + r + 26 > maxY) maxY = n.y + r + 26;
    }

    const nextTransform = computeFitTransform({
      bounds: { minX, maxX, minY, maxY },
      width,
      height,
      leftInset: padding,
      rightInset: padding,
      verticalPadding: padding,
      minGraphWidth: 260,
      minGraphHeight: 240,
      minScale: 0.35,
      maxScale: 1.25,
    });
    if (!nextTransform) return;

    if (duration > 0) {
      select(svg).transition().duration(duration).call(zoomBehavior.transform, nextTransform);
    } else {
      select(svg).call(zoomBehavior.transform, nextTransform);
    }
  }, []);

  // 4. Mount D3 Zoom once on SVG element (updates <g> transform & world-space blueprint grid at 120Hz)
  useEffect(() => {
    const svg = svgRef.current;
    if (!svg) return;

    const zoomBehavior = zoom<SVGSVGElement, unknown>()
      .scaleExtent([0.22, 4])
      .filter((event) => {
        if (event.type === "wheel") return true;
        const targetEl = event.target as Element | null;
        return !targetEl?.closest?.("[data-graph-node]");
      })
      .on("zoom", (event) => {
        if (event.sourceEvent) {
          userHasInteractedWithZoomRef.current = true;
        }
        transformRef.current = event.transform;
        viewportGroupRef.current?.setAttribute(
          "transform",
          `translate(${event.transform.x}, ${event.transform.y}) scale(${event.transform.k})`
        );
        applyWorldGridTransform(gridRef.current, event.transform);
      });

    zoomBehaviorRef.current = zoomBehavior;
    select(svg).call(zoomBehavior).on("dblclick.zoom", null);

    if (nodesRef.current.length > 0) {
      zoomToFit(80, 0, activeGroupIdRef.current);
    } else {
      applyWorldGridTransform(gridRef.current, transformRef.current);
    }

    return () => {
      select(svg).on(".zoom", null);
    };
  }, [zoomToFit]);

  // Refit cleanly if container resizes before user manually pans
  useEffect(() => {
    if (!userHasInteractedWithZoomRef.current && nodesRef.current.length > 0 && size.width > 0) {
      zoomToFit(80, 0, activeGroupIdRef.current);
    }
  }, [size.width, size.height, zoomToFit]);

  // Lightweight camera refocus when activeGroupId changes (zero simulation restart!)
  const prevActiveGroupIdRef = useRef(activeGroupId);
  useEffect(() => {
    if (prevActiveGroupIdRef.current !== activeGroupId) {
      prevActiveGroupIdRef.current = activeGroupId;
      if (!userHasInteractedWithZoomRef.current && nodesRef.current.length > 0 && sizeRef.current.width > 0) {
        zoomToFit(80, 280, activeGroupId);
      }
    }
  }, [activeGroupId, zoomToFit]);

  // Pause simulation ticks while hidden in background tab
  useEffect(() => {
    const sim = simulationRef.current;
    if (!sim) return;
    if (!isVisible) {
      sim.stop();
    } else if (sim.alpha() > 0.01) {
      sim.restart();
    }
  }, [isVisible]);

  // 5. D3 Force Simulation with synchronous pre-layout warmup (never starts off-screen/empty)
  useEffect(() => {
    const existingPos = new Map<string, { x: number; y: number }>();
    for (const node of nodesRef.current) {
      if (typeof node.x === "number" && typeof node.y === "number") {
        existingPos.set(node.id, { x: node.x, y: node.y });
      }
    }

    const workgroupMetaById = new Map<string, { index: number; colorIndex: number; title: string }>();
    const groupSubTableCounts = new Map<string, number>();
    visibleWorkgroups.forEach((g, idx) => {
      workgroupMetaById.set(g.id, {
        index: idx,
        colorIndex: g.colorIndex ?? idx,
        title: g.title || g.name,
      });
      const maxIdx = Math.max(0, ...g.seats.map((s) => s.subTableIndex ?? s.subgroupId ?? 0));
      groupSubTableCounts.set(g.id, maxIdx + 1);
    });

    const degreeCount = new Map<string, number>();
    for (const l of unifiedGraph.links) {
      degreeCount.set(l.sourcePersonId, (degreeCount.get(l.sourcePersonId) ?? 0) + 1);
      degreeCount.set(l.targetPersonId, (degreeCount.get(l.targetPersonId) ?? 0) + 1);
    }

    const neighborMap = new Map<string, Set<string>>();
    for (const u of unifiedGraph.nodes) neighborMap.set(u.personId, new Set());
    for (const l of unifiedGraph.links) {
      neighborMap.get(l.sourcePersonId)?.add(l.targetPersonId);
      neighborMap.get(l.targetPersonId)?.add(l.sourcePersonId);
    }
    neighborsRef.current = neighborMap;

    const totalNodes = Math.max(1, unifiedGraph.nodes.length);
    const newNodes: SimNode[] = unifiedGraph.nodes.map((uNode, nodeIndex) => {
      const prev = existingPos.get(uNode.personId);
      let sumX = 0;
      let sumY = 0;
      let subSumX = 0;
      let subSumY = 0;
      let validCentersCount = 0;
      let firstSubTableIndex = 0;
      let firstWorkgroupId = visibleWorkgroups[0]?.id || "group-1";
      let firstColorIndex = 0;
      let firstSubTitle = "Sub-tafel A";

      uNode.groupAffiliations.forEach((gid, idx) => {
        const meta = workgroupMetaById.get(gid);
        if (meta) {
          const gCenter = getGroupCenter(meta.index);
          sumX += gCenter.x;
          sumY += gCenter.y;

          const sAffil = uNode.subTableAffiliations?.[gid];
          const sIdx = sAffil?.index ?? 0;
          const totalSubs = groupSubTableCounts.get(gid) ?? 1;
          const offset = getSubTableOffset(sIdx, totalSubs);
          subSumX += gCenter.x + offset.x * 1.15;
          subSumY += gCenter.y + offset.y * 1.15;

          if (idx === 0) {
            firstSubTableIndex = sIdx;
            firstWorkgroupId = gid;
            firstColorIndex = meta.colorIndex;
            firstSubTitle =
              numGroups > 1
                ? `${meta.title} • ${sAffil?.label || "Sub-tafel A"}`
                : sAffil?.label || meta.title;
          }
          validCentersCount++;
        }
      });

      const groupCenterX = validCentersCount > 0 ? sumX / validCentersCount : 0;
      const groupCenterY = validCentersCount > 0 ? sumY / validCentersCount : 0;
      const subTableCenterX = validCentersCount > 0 ? subSumX / validCentersCount : groupCenterX;
      const subTableCenterY = validCentersCount > 0 ? subSumY / validCentersCount : groupCenterY;

      let initX = prev?.x;
      let initY = prev?.y;
      if (initX === undefined || initY === undefined) {
        const goldenAngle = nodeIndex * 2.399963229728653;
        const spiralR = 45 + (nodeIndex / totalNodes) * 65;
        initX = subTableCenterX + spiralR * Math.cos(goldenAngle);
        initY = subTableCenterY + spiralR * Math.sin(goldenAngle);
      }

      const deg = degreeCount.get(uNode.personId) ?? 0;
      const radius = uNode.isShared ? 23 : Math.min(24, 18 + Math.sqrt(deg) * 1.5);
      const seatMeta = seatMetaByOrgId.get(uNode.org.id);
      const cleanDept = seatMeta?.recommendedDepartment
        ? formatLogicalDepartmentName(seatMeta.recommendedDepartment, uNode.org.name)
        : uNode.org.pillar || "Energietransitie";

      return {
        id: uNode.personId,
        unifiedNode: uNode,
        displayName: getLogicalOrgName(uNode.org.name) || uNode.org.name,
        departmentLabel: cleanDept,
        groupCenterX,
        groupCenterY,
        subTableCenterX,
        subTableCenterY,
        subTableIndex: firstSubTableIndex,
        subTableKey: `${firstWorkgroupId}::${firstSubTableIndex}`,
        subTableTitle: firstSubTitle,
        workgroupId: firstWorkgroupId,
        colorIndex: firstColorIndex,
        radius,
        degree: deg,
        isShared: uNode.isShared,
        seatMeta,
        x: initX,
        y: initY,
        vx: 0,
        vy: 0,
      };
    });

    const nodeMap = new Map<string, SimNode>();
    for (const n of newNodes) nodeMap.set(n.id, n);
    nodeMapRef.current = nodeMap;

    const newLinks: SimLink[] = unifiedGraph.links
      .filter((l) => nodeMap.has(l.sourcePersonId) && nodeMap.has(l.targetPersonId))
      .map((l, idx) => ({
        source: l.sourcePersonId,
        target: l.targetPersonId,
        tie: l.tie,
        workgroupId: l.workgroupId,
        curveSign: computeDeterministicCurveSign(l.sourcePersonId, l.targetPersonId, idx),
      }));

    nodesRef.current = newNodes;
    linksRef.current = newLinks;

    if (simulationRef.current) {
      simulationRef.current.stop();
    }

    if (newNodes.length === 0) {
      setSimTick((v) => v + 1);
      return;
    }

    const sim = forceSimulation<SimNode, SimLink>(newNodes)
      .force(
        "link",
        forceLink<SimNode, SimLink>(newLinks)
          .id((d) => d.id)
          .distance((d) => Math.max(92, (11 - (d.tie.strength || 4)) * 15))
          .strength(0.36)
      )
      .force("charge", forceManyBody<SimNode>().strength(-360).distanceMax(480))
      .force(
        "collide",
        forceCollide<SimNode>()
          .radius((d) => d.radius + 46)
          .iterations(3)
      )
      .force("x", forceX<SimNode>((d) => d.subTableCenterX).strength((d) => (d.isShared ? 0.16 : 0.3)))
      .force("y", forceY<SimNode>((d) => d.subTableCenterY).strength((d) => (d.isShared ? 0.16 : 0.3)))
      .velocityDecay(0.45);

    // Synchronous pre-layout warmup so positions are immediately settled on first paint
    sim.stop();
    sim.alpha(0.85);
    for (let i = 0; i < 85; i++) {
      sim.tick();
    }
    setSimTick((v) => v + 1);

    // Camera fit right after synchronous layout
    userHasInteractedWithZoomRef.current = false;
    zoomToFit(80, 0, activeGroupIdRef.current);

    // Continue gentle ambient polish when visible
    sim.alpha(0.18).alphaDecay(0.045);
    sim.on("tick", () => {
      setSimTick((v) => v + 1);
    });
    if (isVisibleRef.current) {
      sim.restart();
    }

    simulationRef.current = sim;
    return () => {
      if (pointerDragCleanupRef.current) {
        pointerDragCleanupRef.current();
        pointerDragCleanupRef.current = null;
      }
      sim.stop();
      if (simulationRef.current === sim) simulationRef.current = null;
    };
  }, [visibleWorkgroups, unifiedGraph, seatMetaByOrgId, getGroupCenter, numGroups, zoomToFit]);

  const pointerDragCleanupRef = useRef<(() => void) | null>(null);

  // Dragging individual organization nodes cleanly without fighting d3-zoom
  const handleNodePointerDown = useCallback(
    (node: SimNode, e: React.PointerEvent<SVGGElement>) => {
      e.stopPropagation();
      const startX = e.clientX;
      const startY = e.clientY;
      const initNodeX = node.x ?? 0;
      const initNodeY = node.y ?? 0;
      let hasDragged = false;

      const onPointerMove = (moveEvt: PointerEvent) => {
        const dx = moveEvt.clientX - startX;
        const dy = moveEvt.clientY - startY;
        if (Math.hypot(dx, dy) > 4) {
          hasDragged = true;
        }
        if (hasDragged) {
          const scale = transformRef.current.k || 1;
          node.fx = initNodeX + dx / scale;
          node.fy = initNodeY + dy / scale;
          node.x = node.fx;
          node.y = node.fy;
          simulationRef.current?.alphaTarget(0.14).restart();
          setSimTick((v) => v + 1);
        }
      };

      const onPointerUp = () => {
        pointerDragCleanupRef.current = null;
        window.removeEventListener("pointermove", onPointerMove);
        window.removeEventListener("pointerup", onPointerUp);
        if (hasDragged) {
          node.fx = node.x;
          node.fy = node.y;
          simulationRef.current?.alphaTarget(0);
          setSimTick((v) => v + 1);
        } else {
          onSelectPerson(node.id);
        }
      };

      pointerDragCleanupRef.current = onPointerUp;
      window.addEventListener("pointermove", onPointerMove);
      window.addEventListener("pointerup", onPointerUp);
    },
    [onSelectPerson]
  );

  const handleNodeDoubleClick = useCallback((node: SimNode, e: React.MouseEvent) => {
    e.stopPropagation();
    node.fx = undefined;
    node.fy = undefined;
    simulationRef.current?.alpha(0.35).restart();
  }, []);

  const handleZoomIn = useCallback(() => {
    if (!svgRef.current || !zoomBehaviorRef.current) return;
    userHasInteractedWithZoomRef.current = true;
    select(svgRef.current).transition().duration(240).call(zoomBehaviorRef.current.scaleBy, 1.3);
  }, []);

  const handleZoomOut = useCallback(() => {
    if (!svgRef.current || !zoomBehaviorRef.current) return;
    userHasInteractedWithZoomRef.current = true;
    select(svgRef.current).transition().duration(240).call(zoomBehaviorRef.current.scaleBy, 1 / 1.3);
  }, []);

  const handleResetPositions = useCallback(() => {
    for (const node of nodesRef.current) {
      node.fx = undefined;
      node.fy = undefined;
    }
    userHasInteractedWithZoomRef.current = false;
    simulationRef.current?.alpha(0.7).restart();
    zoomToFit(80, 380, activeGroupIdRef.current);
  }, [zoomToFit]);

  const nodes = nodesRef.current;
  const links = linksRef.current;
  const nodeMap = nodeMapRef.current;
  const neighbors = neighborsRef.current;

  // Dynamische legenda-telling per relatie-type op basis van daadwerkelijke connecties in beeld
  const relTypeEntries = useMemo(() => {
    const counts = new Map<ExtendedRelationshipType, number>();
    for (const l of links) {
      const rType = (l.tie.type as ExtendedRelationshipType) || "collaboration";
      counts.set(rType, (counts.get(rType) ?? 0) + 1);
    }
    return Array.from(counts.entries()).sort((a, b) => b[1] - a[1]);
  }, [links]);

  const relFilterConnectedNodeIds = useMemo(() => {
    if (!activeRelTypeFilter) return null;
    const ids = new Set<string>();
    for (const l of links) {
      const rType = (l.tie.type as ExtendedRelationshipType) || "collaboration";
      if (rType === activeRelTypeFilter) {
        const sId = typeof l.source === "object" ? l.source.id : String(l.source);
        const tId = typeof l.target === "object" ? l.target.id : String(l.target);
        ids.add(sId);
        ids.add(tId);
      }
    }
    return ids;
  }, [activeRelTypeFilter, links]);

  const hoveredLinkObj = hoveredLinkIdx !== null ? links[hoveredLinkIdx] || null : null;
  const hoveredLinkSrc = hoveredLinkObj
    ? typeof hoveredLinkObj.source === "object"
      ? hoveredLinkObj.source
      : nodeMap.get(String(hoveredLinkObj.source))
    : undefined;
  const hoveredLinkTgt = hoveredLinkObj
    ? typeof hoveredLinkObj.target === "object"
      ? hoveredLinkObj.target
      : nodeMap.get(String(hoveredLinkObj.target))
    : undefined;

  const activeFocusId = hoveredNodeId || selectedOrgId || null;
  const hoveredNode = hoveredNodeId ? nodeMap.get(hoveredNodeId) ?? null : null;

  // Memoized sub-table cluster auras (not recomputed during pan/zoom or hover!)
  const clusterComponents = useMemo(() => {
    const out: Array<{
      key: string;
      title: string;
      workgroupId: string;
      colorIndex: number;
      nodes: SimNode[];
      aura: NonNullable<ReturnType<typeof buildClusterAuraGeometry>>;
    }> = [];

    const clusterGroupMap = new Map<
      string,
      { key: string; title: string; workgroupId: string; colorIndex: number; nodes: SimNode[] }
    >();
    for (const node of nodes) {
      const liveGroupTitle = groupTitlesById?.[node.workgroupId];
      const titleText = liveGroupTitle
        ? numGroups > 1
          ? `${liveGroupTitle} • ${node.subTableTitle.split("•").pop()?.trim() || "Sub-tafel"}`
          : node.subTableTitle.includes("•")
            ? node.subTableTitle
            : liveGroupTitle
        : node.subTableTitle;

      if (!clusterGroupMap.has(node.subTableKey)) {
        clusterGroupMap.set(node.subTableKey, {
          key: node.subTableKey,
          title: titleText,
          workgroupId: node.workgroupId,
          colorIndex: node.colorIndex,
          nodes: [],
        });
      }
      clusterGroupMap.get(node.subTableKey)!.nodes.push(node);
    }

    for (const comp of clusterGroupMap.values()) {
      const aura = buildClusterAuraGeometry(comp.nodes, 48);
      if (aura) {
        out.push({ ...comp, aura });
      }
    }
    return out;
  }, [simTick, nodes, groupTitlesById, numGroups]);

  return (
    <div
      ref={containerRef}
      className="relative w-full h-full overflow-hidden select-none ambient-sain-canvas transition-colors duration-250"
    >
      {/* World-Space Verkenner Blueprint Dot Grid (synced with d3-zoom) */}
      <NetworkBlueprintGrid ref={gridRef} theme={theme} />

      {/* SVG Network Viewport (120Hz Direct GPU Transform, zero foreignObject thrash) */}
      <svg
        ref={svgRef}
        className="relative z-10 w-full h-full block cursor-grab active:cursor-grabbing"
        width={size.width}
        height={size.height}
        onClick={(e) => {
          if (!(e.target as Element)?.closest?.("[data-graph-node]")) {
            onSelectWorkgroup?.("all");
          }
        }}
      >
        <g
          ref={viewportGroupRef}
          transform={`translate(${transformRef.current.x}, ${transformRef.current.y}) scale(${transformRef.current.k})`}
        >
          {/* A. Sub-tafel / Bijeenkomst Cluster Auras */}
          {clusterComponents.map((comp) => {
            const palette = CLUSTER_PALETTE[comp.colorIndex % CLUSTER_PALETTE.length];
            const fillCol = isDark ? palette.fillDark : palette.fillLight;
            const isFocusedWorkgroup = activeGroupId === comp.workgroupId;
            const strokeCol = isFocusedWorkgroup
              ? isDark
                ? "rgba(255, 138, 92, 0.55)"
                : "rgba(2, 28, 77, 0.42)"
              : isDark
                ? palette.strokeDark
                : palette.strokeLight;

            const badgeText = `${comp.title.toUpperCase()} • ${comp.nodes.length} PARTNERS`;
            const badgeW = Math.max(130, badgeText.length * 6.4 + 24);
            const badgeH = 22;
            const badgeX = comp.aura.cx - badgeW / 2;
            const badgeY = comp.aura.minY - badgeH - 8;

            return (
              <g key={comp.key}>
                <path
                  d={comp.aura.pathData}
                  fill={fillCol}
                  stroke={strokeCol}
                  strokeWidth={isFocusedWorkgroup ? 1.8 : 1.2}
                  strokeDasharray="6 4"
                />

                {/* Clickable editorial Sub-tafel Pill */}
                <g
                  className="cursor-pointer"
                  onClick={(e) => {
                    e.stopPropagation();
                    onSelectWorkgroup?.(comp.workgroupId);
                  }}
                >
                  <rect
                    x={badgeX}
                    y={badgeY}
                    width={badgeW}
                    height={badgeH}
                    rx={11}
                    fill={isDark ? "rgba(28, 30, 36, 0.94)" : "rgba(255, 255, 255, 0.95)"}
                    stroke={strokeCol}
                    strokeWidth={1.1}
                  />
                  <text
                    x={comp.aura.cx}
                    y={badgeY + badgeH / 2 + 0.5}
                    textAnchor="middle"
                    dominantBaseline="central"
                    fill={isDark ? (isFocusedWorkgroup ? "#ff8a5c" : "#e2e8f0") : "#021c4d"}
                    fontSize={10.5}
                    fontWeight={700}
                    fontFamily="League Spartan, Poppins, system-ui, sans-serif"
                    letterSpacing="0.04em"
                  >
                    {badgeText}
                  </text>
                </g>
              </g>
            );
          })}

          {/* B. Collaboration & Project Links (Curved Quadratic Bezier) */}
          {links.map((link, idx) => {
            const src = typeof link.source === "object" ? link.source : nodeMap.get(String(link.source));
            const tgt = typeof link.target === "object" ? link.target : nodeMap.get(String(link.target));
            if (
              !src ||
              !tgt ||
              typeof src.x !== "number" ||
              typeof src.y !== "number" ||
              typeof tgt.x !== "number" ||
              typeof tgt.y !== "number"
            ) {
              return null;
            }

            const relType = (link.tie.type as ExtendedRelationshipType) || "collaboration";
            const matchesRelFilter = !activeRelTypeFilter || activeRelTypeFilter === relType;
            const isLinkHovered = hoveredLinkIdx === idx;
            const isConnectedToActive = Boolean(
              isLinkHovered ||
                (activeRelTypeFilter && matchesRelFilter) ||
                (activeFocusId && (src.id === activeFocusId || tgt.id === activeFocusId)) ||
                (hoveredLinkSrc &&
                  hoveredLinkTgt &&
                  ((src.id === hoveredLinkSrc.id && tgt.id === hoveredLinkTgt.id) ||
                    (src.id === hoveredLinkTgt.id && tgt.id === hoveredLinkSrc.id)))
            );
            const isDimmed = Boolean(
              (activeRelTypeFilter && !matchesRelFilter) ||
                ((activeFocusId || hoveredLinkIdx !== null) && !isConnectedToActive)
            );

            const baseColor = RELATIONSHIP_COLORS[relType] || "#64748b";
            const isSoftClusterTie = relType === "regional_cluster" || relType === "complementary_chain";

            const dx = tgt.x - src.x;
            const dy = tgt.y - src.y;
            const dist = Math.hypot(dx, dy) || 1;
            const normX = -dy / dist;
            const normY = dx / dist;

            const sign = link.curveSign;
            const curvature = Math.min(22, Math.max(7, dist * 0.09)) * sign;
            const ctrlX = (src.x + tgt.x) / 2 + normX * curvature;
            const ctrlY = (src.y + tgt.y) / 2 + normY * curvature;

            const pathD = `M ${src.x.toFixed(1)} ${src.y.toFixed(1)} Q ${ctrlX.toFixed(1)} ${ctrlY.toFixed(1)} ${tgt.x.toFixed(1)} ${tgt.y.toFixed(1)}`;
            const strength = link.tie.strength || 4;
            const baseWidth = isSoftClusterTie ? 1.4 : strength >= 7 ? 2.6 : strength >= 5 ? 2.0 : 1.6;

            return (
              <g key={`${src.id}__${tgt.id}__${idx}`}>
                {isConnectedToActive && (
                  <path
                    d={pathD}
                    fill="none"
                    stroke={baseColor}
                    strokeOpacity={0.28}
                    strokeWidth={baseWidth + 5}
                    strokeLinecap="round"
                  />
                )}
                <path
                  d={pathD}
                  fill="none"
                  stroke={baseColor}
                  strokeOpacity={
                    isConnectedToActive
                      ? 0.96
                      : isDimmed
                        ? 0.08
                        : isSoftClusterTie
                          ? isDark
                            ? 0.48
                            : 0.42
                          : isDark
                            ? 0.78
                            : 0.68
                  }
                  strokeWidth={isConnectedToActive ? baseWidth + 0.9 : isDimmed ? baseWidth * 0.75 : baseWidth}
                  strokeDasharray={
                    relType === "regional_cluster" || (!isConnectedToActive && strength <= 3)
                      ? "5 4"
                      : undefined
                  }
                  strokeLinecap="round"
                />
                {/* Invisible wider hit area for hover inspection of project connection */}
                <path
                  d={pathD}
                  fill="none"
                  stroke="transparent"
                  strokeWidth={14}
                  className="cursor-pointer"
                  onMouseEnter={() => setHoveredLinkIdx(idx)}
                  onMouseLeave={() => setHoveredLinkIdx((curr) => (curr === idx ? null : curr))}
                />
              </g>
            );
          })}

          {/* C. Organization Nodes with Always-White/Brand Rounded-Square Favicons & Two-Line Labels */}
          {nodes.map((node) => {
            if (typeof node.x !== "number" || typeof node.y !== "number") return null;

            const uNode = node.unifiedNode;
            const isSelected = selectedOrgId === node.id;
            const isHovered =
              hoveredNodeId === node.id ||
              (hoveredLinkSrc?.id === node.id) ||
              (hoveredLinkTgt?.id === node.id);
            const isNeighbor = Boolean(activeFocusId && neighbors.get(activeFocusId)?.has(node.id));
            const isDimmed = Boolean(
              (activeRelTypeFilter && relFilterConnectedNodeIds && !relFilterConnectedNodeIds.has(node.id)) ||
                (activeFocusId && !isSelected && !isHovered && !isNeighbor) ||
                (hoveredLinkIdx !== null && !isHovered)
            );

            const colorKey = colorMode === "actorGroup" ? uNode.actorGroup : uNode.org.pillar;
            const ringColor = colorForOrganizationKey(colorKey, colorMode, theme);
            const boxSize = node.isShared ? 42 : Math.round(node.radius * 1.85);
            const halfBox = boxSize / 2;

            const isFocused = isSelected || isHovered;
            const orgLabel = truncateLabel(node.displayName, isFocused ? 28 : 22);
            const pillW = Math.max(78, orgLabel.length * 6.4 + 18);
            const pillH = 20;
            const pillY = halfBox + 7;

            return (
              <g
                key={node.id}
                data-graph-node="true"
                transform={`translate(${node.x.toFixed(1)}, ${node.y.toFixed(1)})`}
                style={{ opacity: isDimmed ? 0.2 : 1, transition: "opacity 160ms ease" }}
                className="cursor-pointer"
                onPointerDown={(e) => handleNodePointerDown(node, e)}
                onDoubleClick={(e) => handleNodeDoubleClick(node, e)}
                onMouseEnter={() => setHoveredNodeId(node.id)}
                onMouseLeave={() => setHoveredNodeId((curr) => (curr === node.id ? null : curr))}
              >
                {/* Luminous Focus / Neighbor Halos */}
                {(isSelected || isHovered) && (
                  <>
                    <rect
                      x={-halfBox - 9}
                      y={-halfBox - 9}
                      width={boxSize + 18}
                      height={boxSize + 18}
                      rx={17}
                      fill={ringColor}
                      fillOpacity={0.18}
                    />
                    <rect
                      x={-halfBox - 4.5}
                      y={-halfBox - 4.5}
                      width={boxSize + 9}
                      height={boxSize + 9}
                      rx={14}
                      fill={ringColor}
                      fillOpacity={0.34}
                    />
                  </>
                )}
                {!isSelected && !isHovered && isNeighbor && (
                  <rect
                    x={-halfBox - 5}
                    y={-halfBox - 5}
                    width={boxSize + 10}
                    height={boxSize + 10}
                    rx={14}
                    fill="#10b981"
                    fillOpacity={0.26}
                  />
                )}

                {/* Liaison dashed amber ring if org bridges multiple bijeenkomsten */}
                {node.isShared && (
                  <rect
                    x={-halfBox - 4}
                    y={-halfBox - 4}
                    width={boxSize + 8}
                    height={boxSize + 8}
                    rx={14}
                    fill="none"
                    stroke="#d97706"
                    strokeWidth={1.8}
                    strokeDasharray="4 3"
                  />
                )}

                {/* Colored category / selection border ring */}
                <rect
                  x={-halfBox - 2.5}
                  y={-halfBox - 2.5}
                  width={boxSize + 5}
                  height={boxSize + 5}
                  rx={13}
                  fill="none"
                  stroke={isSelected ? (isDark ? "#ff8a5c" : "#021c4d") : isHovered ? "#ffffff" : ringColor}
                  strokeWidth={isSelected ? 2.8 : isHovered ? 2.6 : 2.1}
                />

                {/* Native SVG Company Avatar (zero <foreignObject> compositing stall) */}
                <SvgOrgAvatar org={uNode.org} size={boxSize} />

                {/* Native SVG Locked pin indicator badge */}
                {node.seatMeta?.isLocked && (
                  <g transform={`translate(${halfBox - 2}, ${halfBox - 2})`} style={{ pointerEvents: "none" }}>
                    <circle r={7} fill="#059669" stroke="#ffffff" strokeWidth={1.5} />
                    <path
                      d="M-2.2 -0.3v-1.3a2.2 2.2 0 1 1 4.4 0v1.3h.5a.8.8 0 0 1 .8.8v2.5a.8.8 0 0 1-.8.8h-5.4a.8.8 0 0 1-.8-.8V0.5a.8.8 0 0 1 .8-.8h.5zm1 0h2.4v-1.3a1.2 1.2 0 1 0-2.4 0v1.3z"
                      fill="#ffffff"
                    />
                  </g>
                )}

                {/* Shared Liaison 2x badge */}
                {node.isShared && (
                  <g transform={`translate(${halfBox - 1}, ${-halfBox + 1})`}>
                    <rect
                      x={-9}
                      y={-7}
                      width={18}
                      height={14}
                      rx={7}
                      fill="#d97706"
                      stroke="#ffffff"
                      strokeWidth={1.2}
                    />
                    <text
                      x={0}
                      y={0.5}
                      textAnchor="middle"
                      dominantBaseline="central"
                      fill="#ffffff"
                      fontSize={8.5}
                      fontWeight={800}
                      fontFamily="League Spartan, Poppins, system-ui, sans-serif"
                    >
                      {uNode.groupAffiliations.length}×
                    </text>
                  </g>
                )}

                {/* Enkelvoudige heldere Vector Labelpil: enkel de logische bedrijfsnaam */}
                <g transform={`translate(0, ${pillY})`}>
                  <rect
                    x={-pillW / 2}
                    y={0}
                    width={pillW}
                    height={pillH}
                    rx={7}
                    fill={
                      isDark
                        ? isFocused
                          ? "rgba(28, 30, 36, 0.96)"
                          : "rgba(28, 30, 36, 0.86)"
                        : isFocused
                          ? "rgba(255, 255, 255, 0.98)"
                          : "rgba(255, 255, 255, 0.92)"
                    }
                    stroke={
                      isSelected
                        ? isDark
                          ? "#ff8a5c"
                          : "#021c4d"
                        : isHovered
                          ? ringColor
                          : isDark
                            ? "rgba(255, 255, 255, 0.14)"
                            : "rgba(15, 23, 42, 0.12)"
                    }
                    strokeWidth={isFocused ? 1.3 : 0.9}
                  />
                  <text
                    x={0}
                    y={pillH / 2 + 0.5}
                    textAnchor="middle"
                    dominantBaseline="central"
                    fill={
                      isSelected
                        ? isDark
                          ? "#ff8a5c"
                          : "#021c4d"
                        : isDark
                          ? "#f8fafc"
                          : "#0f172a"
                    }
                    fontSize={10.5}
                    fontWeight={700}
                    fontFamily="League Spartan, Poppins, system-ui, sans-serif"
                  >
                    {orgLabel}
                  </text>
                </g>

                {/* Invisible generous hit rect ensuring smooth drag even over labels/padding */}
                <rect
                  x={-halfBox - 4}
                  y={-halfBox - 4}
                  width={boxSize + 8}
                  height={boxSize + 8}
                  rx={12}
                  fill="transparent"
                />
              </g>
            );
          })}
        </g>
      </svg>

      {/* Top-Left Compact Telemetry & Dynamische Gedeelde Connectie-Legenda (Liquid Glass) */}
      {nodes.length > 0 && (
        <div className="pointer-events-none absolute top-3.5 left-4 z-20 flex flex-wrap items-center gap-2 max-w-[calc(100%-5rem)]">
          <div className="pointer-events-auto inline-flex items-center gap-2 rounded-full liquid-glass px-3.5 py-1.5 text-[11px] font-ui font-semibold text-neutral-700 dark:text-neutral-200">
            <span className="text-[#021c4d] dark:text-[#ff8a5c] font-bold tabular-nums">
              {nodes.length} {nodes.length === 1 ? t("organizationSingle") || "organisatie" : t("organizationsShort") || "organisaties"}
            </span>
            <span className="text-neutral-300 dark:text-neutral-600">•</span>
            <span className="tabular-nums">
              {links.length} {links.length === 1 ? t("connectionSingle") : t("connections")}
            </span>
            {clusterComponents.length > 1 && (
              <>
                <span className="text-neutral-300 dark:text-neutral-600">•</span>
                <span className="tabular-nums">{clusterComponents.length} clusters</span>
              </>
            )}
          </div>

          {relTypeEntries.length > 0 && (
            <div className="pointer-events-auto inline-flex flex-wrap items-center gap-1 rounded-full liquid-glass px-2 py-1 text-[10.5px] font-ui font-semibold">
              {relTypeEntries.map(([rType, count]) => {
                const isSelected = activeRelTypeFilter === rType;
                const dotColor = RELATIONSHIP_COLORS[rType] || "#64748b";
                return (
                  <button
                    key={rType}
                    type="button"
                    onClick={() => setActiveRelTypeFilter((curr) => (curr === rType ? null : rType))}
                    className={`inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full transition-colors cursor-pointer ${
                      isSelected
                        ? "bg-[#021c4d] text-white dark:bg-[#ff8a5c] dark:text-[#1e2026]"
                        : activeRelTypeFilter
                          ? "text-neutral-400 dark:text-neutral-500 opacity-50 hover:opacity-100"
                          : "text-neutral-700 dark:text-neutral-200 hover:bg-black/5 dark:hover:bg-white/10"
                    }`}
                    title={`${translateRelationshipType(rType, t)} (${count})`}
                  >
                    <span
                      className={`h-2 w-2.5 rounded-full shrink-0 ${rType === "regional_cluster" ? "border border-current bg-transparent" : ""}`}
                      style={rType === "regional_cluster" ? { borderColor: dotColor } : { backgroundColor: dotColor }}
                    />
                    <span className="whitespace-nowrap">{translateRelationshipType(rType, t)}</span>
                    <span className="text-[9.5px] opacity-75 tabular-nums">({count})</span>
                  </button>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* Quiet Glass Hover Pill Tooltip (positioned at bottom-16 above bottom navigation) */}
      {hoveredNode ? (
        <div className="pointer-events-none absolute bottom-16 left-1/2 -translate-x-1/2 z-30 flex items-center gap-3 rounded-xl bg-[#021c4d]/95 dark:bg-[#1f2128]/95 border border-white/15 px-4 py-2.5 text-white max-w-lg shadow-xl shadow-black/35 backdrop-blur-xl animate-in fade-in duration-150">
          <CompanyLogo org={hoveredNode.unifiedNode.org} size="sm" />
          <div className="min-w-0 text-xs space-y-0.5">
            <div className="flex items-center gap-2">
              <span className="font-heading font-bold text-white truncate">
                {hoveredNode.displayName}
              </span>
              {hoveredNode.isShared && (
                <span className="px-2 py-0.5 rounded-full text-[9.5px] font-bold bg-[#ff8a5c]/20 text-[#ff8a5c] border border-[#ff8a5c]/40 shrink-0">
                  Spilorganisatie
                </span>
              )}
            </div>
            <p className="text-[11px] text-slate-200 truncate">
              {translateActorGroup(hoveredNode.unifiedNode.actorGroup, t)} •{" "}
              {hoveredNode.unifiedNode.org.city || hoveredNode.unifiedNode.org.location?.city || "Zuid-Holland"}
              {hoveredNode.degree > 0
                ? ` • ${hoveredNode.degree} ${hoveredNode.degree === 1 ? t("connectionSingle") : t("connections")}`
                : ""}
            </p>
            <p className="text-[11px] font-semibold text-[#ffc9b0] dark:text-[#ff8a5c] truncate">
              Afdeling / Wing: {hoveredNode.departmentLabel}
            </p>
          </div>
        </div>
      ) : hoveredLinkObj && hoveredLinkSrc && hoveredLinkTgt ? (() => {
        const pairA = hoveredLinkSrc.id < hoveredLinkTgt.id ? hoveredLinkSrc.id : hoveredLinkTgt.id;
        const pairB = hoveredLinkSrc.id < hoveredLinkTgt.id ? hoveredLinkTgt.id : hoveredLinkSrc.id;
        const relDetail = relLookupMap.get(`${pairA}__${pairB}`);
        const detailText = relDetail?.sharedProjectsList?.[0] || relDetail?.description || "";
        return (
          <div className="pointer-events-none absolute bottom-16 left-1/2 -translate-x-1/2 z-30 flex items-center gap-3 rounded-xl bg-[#021c4d]/95 dark:bg-[#1f2128]/95 border border-white/15 px-4 py-2.5 text-white max-w-lg shadow-xl shadow-black/35 backdrop-blur-xl animate-in fade-in duration-150">
            <span
              className="h-3 w-3 rounded-full shrink-0 border border-white/20"
              style={{
                backgroundColor: RELATIONSHIP_COLORS[(hoveredLinkObj.tie.type as ExtendedRelationshipType) || "collaboration"] || "#64748b",
              }}
            />
            <div className="min-w-0 text-xs space-y-0.5">
              <div className="font-heading font-bold text-white truncate">
                {hoveredLinkSrc.displayName} ↔ {hoveredLinkTgt.displayName}
              </div>
              <p className="text-[11px] text-[#ffc9b0] dark:text-[#ff8a5c] font-semibold truncate">
                {translateRelationshipType(hoveredLinkObj.tie.type || "collaboration", t)}
                {detailText ? `: ${detailText}` : ""}
              </p>
            </div>
          </div>
        );
      })() : null}

      {/* Matchmaker Network Zoom & Reset Controls bottom right (Shared Liquid Glass) */}
      <NetworkViewportControls
        onReset={handleResetPositions}
        onZoomIn={handleZoomIn}
        onZoomOut={handleZoomOut}
        zoomInLabel={t("zoomIn")}
        zoomOutLabel={t("zoomOut")}
      />
    </div>
  );
});
InviteeNetworkGraph.displayName = "InviteeNetworkGraph";
