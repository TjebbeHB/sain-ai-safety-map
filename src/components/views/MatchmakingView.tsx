import React, { useMemo, useState, useEffect, useCallback, useRef } from "react";
import {
  AddCircleBoldIcon,
  BoltBoldIcon,
  BuildingsBoldIcon,
  CheckCircleBoldIcon,
  CloseCircleBoldIcon,
  CompassBoldIcon,
  ConsortiumPartnersBoldIcon,
  CopyBoldIcon,
  CupHotBoldIcon,
  DocumentTextBoldIcon,
  LayersBoldIcon,
  LetterBoldIcon,
  LockKeyholeBoldIcon,
  LockKeyholeUnlockedBoldIcon,
  MinusCircleBoldIcon,
  PenNewSquareBoldIcon,
  RoundTableBoldIcon,
  ShuffleBoldIcon,
  SidebarMinimalisticBoldIcon,
  StarsBoldIcon,
  UsersGroupRoundedBoldIcon,
} from "../icons";
import { InviteeNetworkGraph, type WorkgroupGraphItem } from "../features/InviteeNetworkGraph";
import { PersonCoalitionDrawer } from "../features/PersonCoalitionDrawer";
import { EventReportModal } from "../features/EventReportModal";
import { ENABLE_REPORTS } from "../../lib/publicEdition";
import { CompanyLogo } from "../common/CompanyLogo";
import { SegmentedControl } from "../ui/segmented-control";
import { useTranslation, translatePillar } from "../../lib/i18n";
import {
  translateActorGroup,
  type OrganizationColorMode,
} from "../../lib/actorGroups";
import type { EcosystemData, Organization } from "../../types/ecosystem";
import {
  generateCoalition,
  rerollSingleSeat,
  generateSmartTitle,
  getSubTableLabel,
  resolveAutoLayoutForFormat,
  buildUnifiedGraph,
  loadSemanticIndex,
  getCachedSemanticIndex,
  type CoalitionSeat,
  type EventFormatType,
  type OrgArchetype,
  type SemanticIndex,
} from "../../lib/coalitionEngine";
import { EVENT_FORMAT_PROFILES } from "../../lib/reportTemplates";
import {
  formatLogicalDepartmentName,
  formatOrgNameInText,
  getLogicalOrgName,
  parseConnectionReason,
} from "../../lib/rationaleUtils";
export { formatOrgNameInText, parseConnectionReason };

function renderEventFormatIcon(type: EventFormatType, className = "h-3.5 w-3.5 shrink-0") {
  switch (type) {
    case "netwerkborrel":
      return <CupHotBoldIcon className={className} />;
    case "rondetafel":
      return <RoundTableBoldIcon className={className} />;
    case "consortium":
      return <ConsortiumPartnersBoldIcon className={className} />;
    case "velddag":
      return <CompassBoldIcon className={className} />;
  }
}

export interface MatchmakingViewProps {
  colorMode?: OrganizationColorMode;
  isVisible?: boolean;
  data: EcosystemData;
  fullData: EcosystemData;
  theme?: "light" | "dark";
  onSelectOrganization?: (org: Organization) => void;
  onOpenCompanyReport?: (org: Organization) => void;
  onClearSelectedOrganization?: () => void;
  onSelectPerson?: (personId: string) => void;
}

export interface CoalitionGroup {
  id: string;
  name: string; // e.g. "Event 1"
  title: string; // e.g. "Interpretability Hackathon"
  isCustomTitle: boolean; // true if user manually edited the title
  prompt: string;
  eventType?: EventFormatType;
  anchorOrgId: string;
  totalSeats: number; // 2 to 24 (default 8)
  targetSubgroups: number; // automatisch afgeleid op basis van format
  targetGroupSize: number; // automatisch afgeleid op basis van format
  emergingWeight?: number; // 0.15 = Gevestigd, 0.35 = Balans, 0.60 = Scale-ups
  cohesion?: number; // 80 = Partners, 50 = Mix, 20 = Nieuwe Bruggen
  seats: CoalitionSeat[];
}

const ARCHETYPE_PILL_STYLES: Record<OrgArchetype, string> = {
  kennis_anker: "bg-violet-500/10 text-violet-700 dark:text-violet-300 border-violet-500/25",
  opkomende_scaleup: "bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 border-emerald-500/25",
  systeem_leider: "bg-[#021c4d]/10 text-[#021c4d] dark:bg-blue-500/15 dark:text-blue-200 border-[#021c4d]/20 dark:border-blue-400/25",
  publieke_regisseur: "bg-amber-500/10 text-amber-800 dark:text-amber-300 border-amber-500/25",
  financier_verbinder: "bg-cyan-500/10 text-cyan-800 dark:text-cyan-300 border-cyan-500/25",
};

// Suggested anchor organisations, matched by name / short name against the loaded data.
const CURATED_ANCHOR_NAMES: { match: string[]; label: string }[] = [
  { match: ["Safe AI Netherlands", "SAIN"], label: "SAIN (Safe AI Netherlands)" },
  { match: ["TU Delft", "Delft University of Technology"], label: "TU Delft" },
  { match: ["TU/e", "Eindhoven University of Technology"], label: "TU Eindhoven" },
  { match: ["Leiden University"], label: "Leiden University" },
  { match: ["The Hague University of Applied Sciences", "De Haagse Hogeschool"], label: "The Hague University of Applied Sciences" },
  { match: ["Fontys University of Applied Sciences", "Fontys"], label: "Fontys" },
  { match: ["HCSS", "The Hague Centre for Strategic Studies", "Hague Centre for Strategic Studies"], label: "HCSS" },
  { match: ["TNO"], label: "TNO" },
  { match: ["University of Amsterdam", "UvA"], label: "University of Amsterdam" },
];

function resolveCuratedAnchors(orgs: Organization[]): { id: string; label: string }[] {
  const norm = (v: string) => v.toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();
  const out: { id: string; label: string }[] = [{ id: "", label: "Automatic anchor" }];
  for (const anchor of CURATED_ANCHOR_NAMES) {
    const wanted = anchor.match.map(norm);
    const hit = orgs.find((o) => wanted.includes(norm(o.name)) || (o.shortName ? wanted.includes(norm(o.shortName)) : false));
    if (hit && !out.some((a) => a.id === hit.id)) out.push({ id: hit.id, label: anchor.label });
  }
  return out;
}

function findOrgIdByNames(orgs: Organization[] | undefined, names: string[]): string {
  if (!orgs) return "";
  const norm = (v: string) => v.toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();
  const wanted = names.map(norm);
  const hit = orgs.find((o) => wanted.includes(norm(o.name)) || (o.shortName ? wanted.includes(norm(o.shortName)) : false));
  return hit?.id || "";
}

export const MatchmakingView: React.FC<MatchmakingViewProps> = React.memo(({
  colorMode = "actorGroup",
  isVisible = true,
  data: _data,
  fullData,
  theme = "light",
  onSelectOrganization,
  onOpenCompanyReport,
  onClearSelectedOrganization,
  onSelectPerson,
}) => {
  const { t } = useTranslation();

  // Multi-Coalition groups state (max 4)
  const [groups, setGroups] = useState<CoalitionGroup[]>([]);
  const curatedAnchors = useMemo(() => resolveCuratedAnchors(fullData?.organizations || []), [fullData]);

  // Multi-select visibility state (Set of group IDs). Empty Set = alle werkgroepen tonen
  const [selectedGroupIds, setSelectedGroupIds] = useState<Set<string>>(
    () => new Set()
  );

  // Currently active/focused workgroup ID for the top control strip & camera zoom
  const [activeGroupId, setActiveGroupId] = useState<string>("");

  // Sidebar width & collapse state
  const [sidebarWidth, setSidebarWidth] = useState<number>(540);
  const [isCollapsed, setIsCollapsed] = useState<boolean>(false);
  const [isDragging, setIsDragging] = useState<boolean>(false);

  const [copyStatus, setCopyStatus] = useState<"idle" | "copied">("idle");

  // Selected person seat for PersonCoalitionDrawer
  const [selectedPersonSeat, setSelectedPersonSeat] = useState<{
    seat: CoalitionSeat;
    group: CoalitionGroup;
  } | null>(null);

  // Report & Invitations Studio Modal state
  const [reportModalState, setReportModalState] = useState<{
    groupId: string;
    tab: "report" | "invitations";
    selectedOrgId?: string | null;
  } | null>(null);

  // DOM refs to scroll to workgroup card from canvas aura click
  const groupCardRefs = useRef<Record<string, HTMLDivElement | null>>({});

  // Semantic Index state & loader
  const [semanticIndex, setSemanticIndex] = useState<SemanticIndex | null>(() => getCachedSemanticIndex());
  const hasEnrichedRef = useRef<boolean>(Boolean(getCachedSemanticIndex()));
  const hasAutoInitializedRef = useRef<boolean>(false);

  useEffect(() => {
    let isMounted = true;
    loadSemanticIndex().then((idx) => {
      if (isMounted && idx) {
        setSemanticIndex(idx);
      }
    });
    return () => {
      isMounted = false;
    };
  }, []);

  // Enrich initial groups once semantic index becomes available
  useEffect(() => {
    if (semanticIndex && groups.length > 0 && fullData?.organizations?.length > 0 && !hasEnrichedRef.current) {
      hasEnrichedRef.current = true;
      setGroups((prev) =>
        prev.map((g) => {
          const layout = resolveAutoLayoutForFormat(g.totalSeats, g.eventType);
          const res = generateCoalition({
            title: g.title,
            prompt: g.prompt,
            eventType: g.eventType,
            lockedSeats: g.seats,
            anchorOrgId: g.anchorOrgId || null,
            totalSeats: g.totalSeats,
            targetSubgroups: layout.targetSubgroups,
            targetGroupSize: layout.targetGroupSize,
            emergingWeight: g.emergingWeight ?? 0.35,
            cohesion: g.cohesion ?? 50,
            data: fullData,
            semanticIndex,
          });
          return {
            ...g,
            ...layout,
            seats: res.seats,
          };
        })
      );
    }
  }, [semanticIndex, fullData, groups]);

  // Derived: Visible groups matching selectedGroupIds (empty = all visible)
  const visibleGroups = useMemo(() => {
    if (selectedGroupIds.size === 0) return groups;
    const filtered = groups.filter((g) => selectedGroupIds.has(g.id));
    return filtered.length > 0 ? filtered : groups;
  }, [groups, selectedGroupIds]);

  // Resolved active group
  const activeGroup = useMemo(() => {
    const found = groups.find((g) => g.id === activeGroupId);
    return found || visibleGroups[0] || groups[0];
  }, [groups, activeGroupId, visibleGroups]);

  const activeGroupIndex = useMemo(() => {
    return groups.findIndex((g) => g.id === activeGroup?.id);
  }, [groups, activeGroup]);

  const dotPalette =
    theme === "dark"
      ? ["#ff8a5c", "#fb7185", "#34d399", "#fbbf24"]
      : ["#021c4d", "#ff6025", "#059669", "#d97706"];
  const getGroupBadgeTextColor = (groupIndex: number) => {
    const idx = ((groupIndex % dotPalette.length) + dotPalette.length) % dotPalette.length;
    if (theme === "dark" && (idx === 0 || idx === 2 || idx === 3)) {
      return "#1e2026";
    }
    return "#ffffff";
  };
  const resolvedActiveIdx = activeGroupIndex >= 0 ? activeGroupIndex : 0;
  const activeGroupColor = dotPalette[resolvedActiveIdx % dotPalette.length];
  const activeGroupTextColor = getGroupBadgeTextColor(resolvedActiveIdx);

  // Adaptive Tile Grid Columns based on sidebarWidth
  // < 520px: grid-cols-1 | 520px - 860px: grid-cols-2 | > 860px: grid-cols-3
  const tileGridColsClass = useMemo(() => {
    if (sidebarWidth < 520) return "grid-cols-1";
    if (sidebarWidth <= 860) return "grid-cols-2";
    return "grid-cols-3";
  }, [sidebarWidth]);

  // Toggle single group visibility:
  // - Als alles getoond wordt (geen filter), klik selecteert ALLEEN deze groep
  // - Als er al een filter actief is, toggle deze groep
  const handleToggleGroup = useCallback((groupId: string) => {
    setActiveGroupId(groupId);
    setSelectedGroupIds((prev) => {
      if (prev.size === 0) {
        return new Set([groupId]);
      }
      const next = new Set(prev);
      if (next.has(groupId)) {
        next.delete(groupId);
        return next;
      } else {
        next.add(groupId);
        if (next.size === groups.length) {
          return new Set();
        }
        return next;
      }
    });
  }, [groups.length]);

  // Select all groups (reset filter to show all)
  const handleSelectAllGroups = useCallback(() => {
    setSelectedGroupIds(new Set());
  }, []);

  const isAllSelected = useMemo(() => {
    return selectedGroupIds.size === 0 || selectedGroupIds.size === groups.length;
  }, [groups.length, selectedGroupIds.size]);

  // Sidebar drag resize handler throttled to monitor refresh rate via requestAnimationFrame
  const resizeRafRef = useRef<number | null>(null);
  const dragCleanupRef = useRef<(() => void) | null>(null);

  useEffect(() => {
    return () => {
      if (dragCleanupRef.current) {
        dragCleanupRef.current();
        dragCleanupRef.current = null;
      }
      if (resizeRafRef.current !== null) {
        cancelAnimationFrame(resizeRafRef.current);
      }
    };
  }, []);

  const handleMouseDownResize = useCallback(
    (e: React.MouseEvent) => {
      e.preventDefault();
      setIsDragging(true);

      const startX = e.clientX;
      const startWidth = sidebarWidth;
      let latestClientX = startX;

      const onMouseMove = (moveEvent: MouseEvent) => {
        latestClientX = moveEvent.clientX;
        if (resizeRafRef.current !== null) return;
        resizeRafRef.current = requestAnimationFrame(() => {
          resizeRafRef.current = null;
          const delta = latestClientX - startX;
          const newWidth = Math.min(850, Math.max(340, startWidth + delta));
          setSidebarWidth(newWidth);
        });
      };

      const onMouseUp = () => {
        dragCleanupRef.current = null;
        if (resizeRafRef.current !== null) {
          cancelAnimationFrame(resizeRafRef.current);
          resizeRafRef.current = null;
        }
        setIsDragging(false);
        window.removeEventListener("mousemove", onMouseMove);
        window.removeEventListener("mouseup", onMouseUp);
      };

      dragCleanupRef.current = onMouseUp;
      window.addEventListener("mousemove", onMouseMove);
      window.addEventListener("mouseup", onMouseUp);
    },
    [sidebarWidth]
  );

  // Handle title change with custom override flag
  const handleTitleChange = (groupId: string, newTitle: string) => {
    setGroups((prev) =>
      prev.map((g) => {
        if (g.id !== groupId) return g;
        const isCleared = newTitle.trim() === "";
        const nextTitle = isCleared ? generateSmartTitle(g.prompt) : newTitle;
        return {
          ...g,
          title: nextTitle,
          isCustomTitle: !isCleared,
        };
      })
    );
  };

  // Handle prompt change with dynamic auto-title suggestion
  const handlePromptChange = (groupId: string, newPrompt: string) => {
    setGroups((prev) =>
      prev.map((g) => {
        if (g.id !== groupId) return g;
        const smartTitle = !g.isCustomTitle ? generateSmartTitle(newPrompt) : g.title;
        return {
          ...g,
          prompt: newPrompt,
          title: smartTitle || g.title,
        };
      })
    );
  };

  // Shared recalculation helper so every event-setting updates sub-zones and scoring consistently
  const applyGroupUpdate = useCallback(
    (
      groupId: string,
      buildUpdates: (g: CoalitionGroup) => Partial<CoalitionGroup>,
      salt: number = 0
    ) => {
      if (!fullData?.organizations?.length) return;
      setGroups((prev) =>
        prev.map((g) => {
          if (g.id !== groupId) return g;
          const next = { ...g, ...buildUpdates(g) };
          const layout = resolveAutoLayoutForFormat(next.totalSeats, next.eventType);
          const res = generateCoalition({
            title: next.title,
            prompt: next.prompt,
            eventType: next.eventType,
            lockedSeats: next.seats,
            anchorOrgId: next.anchorOrgId || null,
            totalSeats: next.totalSeats,
            targetSubgroups: layout.targetSubgroups,
            targetGroupSize: layout.targetGroupSize,
            emergingWeight: next.emergingWeight ?? 0.35,
            cohesion: next.cohesion ?? 50,
            data: fullData,
            semanticIndex,
            salt,
          });
          return {
            ...next,
            ...layout,
            seats: res.seats,
          };
        })
      );
    },
    [fullData, semanticIndex]
  );

  const handleAnchorChange = useCallback(
    (groupId: string, newAnchorId: string) => {
      applyGroupUpdate(groupId, () => ({ anchorOrgId: newAnchorId }));
    },
    [applyGroupUpdate]
  );

  const handleEventTypeChange = useCallback(
    (groupId: string, nextType: EventFormatType) => {
      if (!fullData?.organizations?.length) {
        setGroups((prev) =>
          prev.map((g) => {
            if (g.id !== groupId) return g;
            return { ...g, eventType: nextType, ...resolveAutoLayoutForFormat(g.totalSeats, nextType) };
          })
        );
        return;
      }
      applyGroupUpdate(groupId, () => ({ eventType: nextType }));
    },
    [applyGroupUpdate, fullData]
  );

  const handleTotalSeatsChange = useCallback(
    (groupId: string, newTotal: number) => {
      const clampedTotal = Math.max(2, Math.min(24, newTotal));
      applyGroupUpdate(groupId, () => ({ totalSeats: clampedTotal }));
    },
    [applyGroupUpdate]
  );

  const handleEmergingWeightChange = useCallback(
    (groupId: string, weight: number) => {
      applyGroupUpdate(groupId, () => ({ emergingWeight: weight }));
    },
    [applyGroupUpdate]
  );

  const handleCohesionChange = useCallback(
    (groupId: string, cohesion: number) => {
      applyGroupUpdate(groupId, () => ({ cohesion }));
    },
    [applyGroupUpdate]
  );

  const handleGenerateGroup = useCallback(
    (groupId: string, promptOverride?: string) => {
      applyGroupUpdate(groupId, (g) => {
        const targetPrompt = promptOverride !== undefined ? promptOverride : g.prompt;
        const targetTitle = !g.isCustomTitle ? generateSmartTitle(targetPrompt) : g.title;
        return { title: targetTitle, prompt: targetPrompt };
      });
    },
    [applyGroupUpdate]
  );

  const handleSelectSuggestion = useCallback(
    (groupId: string, suggestion: string) => {
      const smartTitle = generateSmartTitle(suggestion);
      applyGroupUpdate(groupId, () => ({
        prompt: suggestion,
        title: smartTitle,
        isCustomTitle: false,
      }));
    },
    [applyGroupUpdate]
  );

  const handleReshuffleOpenSeats = useCallback(
    (groupId: string) => {
      applyGroupUpdate(groupId, () => ({}), Math.floor(Math.random() * 10000) + 1);
    },
    [applyGroupUpdate]
  );

  // Toggle lock / pin on a seat
  const handleToggleLock = useCallback((groupId: string, seatIndex: number) => {
    setGroups((prev) =>
      prev.map((g) => {
        if (g.id !== groupId) return g;
        const nextSeats = [...g.seats];
        if (nextSeats[seatIndex]) {
          nextSeats[seatIndex] = {
            ...nextSeats[seatIndex],
            isLocked: !nextSeats[seatIndex].isLocked,
          };
        }
        return { ...g, seats: nextSeats };
      })
    );
  }, []);

  // Reroll single seat
  const handleRerollSeat = useCallback(
    (groupId: string, seatIndex: number) => {
      if (!fullData?.organizations?.length) return;

      setGroups((prev) =>
        prev.map((g) => {
          if (g.id !== groupId) return g;
          const layout = resolveAutoLayoutForFormat(g.totalSeats, g.eventType);
          const nextSeats = rerollSingleSeat(
            seatIndex,
            g.seats,
            g.prompt,
            fullData,
            g.anchorOrgId || null,
            g.cohesion ?? 50,
            layout.targetSubgroups,
            layout.targetGroupSize,
            semanticIndex,
            g.title,
            g.eventType,
            g.emergingWeight ?? 0.35
          );
          return { ...g, ...layout, seats: nextSeats };
        })
      );
    },
    [fullData, semanticIndex]
  );

  // Add new coalition group (Max 4)
  const handleAddNewGroup = useCallback(() => {
    if (groups.length >= 4 || !fullData?.organizations?.length) return;
    const nextNum = groups.length + 1;
    const newId = `group-${Date.now()}`;
    const orgs = fullData.organizations;
    const defaultTemplates: { title: string; prompt: string; anchor: string; eventType: EventFormatType }[] = [
      {
        title: "Interpretability Hackathon Delft",
        prompt: "Hackathon on mechanistic interpretability, evaluations and red-teaming in Delft: connect TU Delft and ELLIS researchers with student groups, universities of applied sciences and local AI companies",
        anchor: findOrgIdByNames(orgs, ["TU Delft", "Delft University of Technology"]),
        eventType: "velddag",
      },
      {
        title: "AI Governance Roundtable The Hague",
        prompt: "Roundtable on the EU AI Act, AI oversight, military AI and international AI governance in The Hague with ministries, regulators, think tanks and universities",
        anchor: findOrgIdByNames(orgs, ["HCSS", "The Hague Centre for Strategic Studies", "Hague Centre for Strategic Studies"]),
        eventType: "rondetafel",
      },
      {
        title: "Compute Governance Session Eindhoven",
        prompt: "Session on compute governance, semiconductors, export controls and hardware-enabled verification with TU/e, chip companies and policy researchers in Brainport",
        anchor: findOrgIdByNames(orgs, ["TU/e", "Eindhoven University of Technology"]),
        eventType: "rondetafel",
      },
      {
        title: "AI Safety Course Partners Meetup",
        prompt: "Meetup with universities, universities of applied sciences and student groups to co-organise free AI-safety courses, reading groups and hackathons",
        anchor: findOrgIdByNames(orgs, ["SAIN", "Safe AI Netherlands"]),
        eventType: "netwerkborrel",
      },
    ];
    const template = defaultTemplates[(nextNum - 1) % defaultTemplates.length];
    const layout = resolveAutoLayoutForFormat(8, template.eventType);

    const res = generateCoalition({
      title: template.title,
      prompt: template.prompt,
      eventType: template.eventType,
      anchorOrgId: template.anchor,
      totalSeats: 8,
      targetSubgroups: layout.targetSubgroups,
      targetGroupSize: layout.targetGroupSize,
      emergingWeight: 0.35,
      cohesion: 50,
      data: fullData,
      semanticIndex,
    });

    const newGroup: CoalitionGroup = {
      id: newId,
      name: `Event ${nextNum}`,
      title: template.title,
      isCustomTitle: false,
      prompt: template.prompt,
      eventType: template.eventType,
      anchorOrgId: template.anchor,
      totalSeats: 8,
      targetSubgroups: layout.targetSubgroups,
      targetGroupSize: layout.targetGroupSize,
      emergingWeight: 0.35,
      cohesion: 50,
      seats: res.seats,
    };

    setGroups((prev) => [...prev, newGroup]);
    setSelectedGroupIds((prev) => {
      if (prev.size === 0) return prev;
      return new Set([...prev, newId]);
    });
    setActiveGroupId(newId);
  }, [groups.length, fullData, semanticIndex]);

  // Auto-initialiseer Bijeenkomst 1 bij het openen van de Matchmaker zodat het netwerkview direct gevuld is
  useEffect(() => {
    if (!hasAutoInitializedRef.current && groups.length === 0 && fullData?.organizations?.length > 0) {
      hasAutoInitializedRef.current = true;
      handleAddNewGroup();
    }
  }, [groups.length, fullData, handleAddNewGroup]);

  // Remove coalition group
  const handleRemoveGroup = (groupId: string) => {
    setGroups((prev) => {
      const remaining = prev.filter((g) => g.id !== groupId);
      if (activeGroupId === groupId) {
        setActiveGroupId(remaining.length > 0 ? remaining[0].id : "");
      }
      return remaining;
    });
    setSelectedGroupIds((prev) => {
      if (prev.size === 0) return prev;
      const next = new Set(prev);
      next.delete(groupId);
      return next;
    });
  };

  // Smooth scroll to group card when clicking its aura on the canvas
  const handleAuraSelect = useCallback(
    (groupId: string) => {
      setActiveGroupId(groupId);
      if (isCollapsed) {
        setIsCollapsed(false);
      }
      setTimeout(() => {
        const el = groupCardRefs.current[groupId];
        if (el) {
          el.scrollIntoView({ behavior: "smooth", block: "start" });
        }
      }, 100);
    },
    [isCollapsed]
  );

  // Live titles map passed separately so typing title/prompt NEVER triggers graph/physics rebuilds
  const groupTitlesById = useMemo(() => {
    const record: Record<string, string> = {};
    for (const g of visibleGroups) {
      record[g.id] = g.title || g.name;
    }
    return record;
  }, [visibleGroups]);

  // Structural WorkgroupGraphItems: reference changes ONLY when membership, order, or seats change
  const prevGraphItemsRef = useRef<WorkgroupGraphItem[]>([]);
  const graphItems = useMemo<WorkgroupGraphItem[]>(() => {
    const prev = prevGraphItemsRef.current;
    const isSameTopology =
      prev.length === visibleGroups.length &&
      visibleGroups.every((g, i) => {
        const originalIdx = groups.findIndex((item) => item.id === g.id);
        const colorIndex = originalIdx >= 0 ? originalIdx : 0;
        const prevItem = prev[i];
        return (
          prevItem &&
          prevItem.id === g.id &&
          prevItem.colorIndex === colorIndex &&
          prevItem.seats === g.seats
        );
      });

    if (isSameTopology) {
      return prev;
    }

    const next: WorkgroupGraphItem[] = visibleGroups.map((g) => {
      const originalIdx = groups.findIndex((item) => item.id === g.id);
      return {
        id: g.id,
        name: g.name,
        title: g.title || g.name,
        colorIndex: originalIdx >= 0 ? originalIdx : 0,
        seats: g.seats,
      };
    });
    prevGraphItemsRef.current = next;
    return next;
  }, [visibleGroups, groups]);

  // Unified Graph computed ONCE for both telemetry & InviteeNetworkGraph (zero duplicate work)
  const unifiedGraph = useMemo(() => {
    return buildUnifiedGraph(graphItems, fullData);
  }, [graphItems, fullData]);

  const sharedLiaisonsCount = useMemo(() => {
    return unifiedGraph.nodes.filter((n) => n.isShared).length;
  }, [unifiedGraph]);

  // Stable selection callback for InviteeNetworkGraph
  const visibleGroupsRef = useRef(visibleGroups);
  visibleGroupsRef.current = visibleGroups;
  const onSelectPersonRef = useRef(onSelectPerson);
  onSelectPersonRef.current = onSelectPerson;
  const onClearSelectedOrgRef = useRef(onClearSelectedOrganization);
  onClearSelectedOrgRef.current = onClearSelectedOrganization;

  const handleGraphSelectPerson = useCallback((orgId: string) => {
    onClearSelectedOrgRef.current?.();
    onSelectPersonRef.current?.(orgId);
    for (const g of visibleGroupsRef.current) {
      const foundSeat = g.seats.find((s) => s.org.id === orgId || s.id === orgId);
      if (foundSeat) {
        setSelectedPersonSeat({ seat: foundSeat, group: g });
        break;
      }
    }
  }, []);

  // Copy Executive Briefing to clipboard
  const handleCopyBriefing = () => {
    if (visibleGroups.length === 0) return;

    const lines: string[] = [
      `# SAIN AI Safety Map • event briefing (organisations)`,
      `**Events**: ${visibleGroups.length}`,
      `**Unique organisations**: ${unifiedGraph.nodes.length} (of which ${sharedLiaisonsCount} shared across events)`,
      `**Date**: ${new Date().toLocaleDateString("en-GB")}`,
      "",
    ];

    visibleGroups.forEach((group) => {
      const globalIdx = groups.findIndex((g) => g.id === group.id);
      const displayNum = globalIdx >= 0 ? globalIdx + 1 : 1;

      lines.push(`---`);
      lines.push(`## Event ${displayNum}: ${group.title || group.name}`);
      lines.push(`**Goal**: ${group.prompt}`);
      lines.push(`**Size**: ${group.totalSeats} organisations (~${group.targetGroupSize} per table)`);
      lines.push("");

      group.seats.forEach((seat, idx) => {
        const cleanOrg = getLogicalOrgName(seat.org.name);
        const cleanDept = seat.recommendedDepartment
          ? formatLogicalDepartmentName(seat.recommendedDepartment, seat.org.name)
          : undefined;
        lines.push(
          `${idx + 1}. **${cleanOrg}** (${seat.orgArchetypeLabel || translateActorGroup(seat.actorGroup)}) [Pillar: ${
            translatePillar(seat.org.pillar)
          }, ${seat.org.location?.city || seat.org.city || "NL"}] [${seat.subTableLabel || "Table"}]`
        );
        if (cleanDept) {
          lines.push(`   - Best-fitting group: ${cleanDept}`);
        }
        if (seat.recommendedProject) {
          lines.push(`   - Hook project: ${seat.recommendedProject}`);
        }
        if (seat.targetInviteesHint) {
          lines.push(`   - Who to invite: ${formatOrgNameInText(seat.targetInviteesHint)}`);
        }
        lines.push(`   - Why: ${formatOrgNameInText(seat.connectionReason)}`);
      });
      lines.push("");
    });

    lines.push("---");
    lines.push("Generated with the SAIN AI Safety Map (safeainetherlands.org) from public sources.");

    navigator.clipboard.writeText(lines.join("\n"));
    setCopyStatus("copied");
    setTimeout(() => setCopyStatus("idle"), 3000);
  };

  return (
    <div className="flex flex-col h-full w-full overflow-hidden ambient-sain-canvas">
      {/* 1. BOVENSTE BEDIENINGSSTRIP (MULTI-SELECT ZICHTBAARHEIDSCAPSULES & EXPORT) */}
      <div className="flex flex-wrap items-center justify-between gap-3 px-4 py-2 liquid-glass-bar border-b border-black/[0.08] dark:border-white/[0.12] shrink-0 z-20">
        <div className="flex items-center gap-2 overflow-x-auto py-0.5 max-w-full">
          {/* Inklap-toggle knop */}
          <button
            type="button"
            onClick={() => setIsCollapsed((prev) => !prev)}
            className="flex h-8 w-8 items-center justify-center rounded-xl border border-black/[0.08] dark:border-white/[0.12] bg-white/70 hover:bg-white dark:bg-white/[0.08] dark:hover:bg-white/[0.14] text-neutral-700 dark:text-neutral-200 transition-colors cursor-pointer shrink-0"
            title={isCollapsed ? t("sidebarExpand") : t("sidebarCollapse")}
          >
            {isCollapsed ? (
              <SidebarMinimalisticBoldIcon className="h-4 w-4" />
            ) : (
              <SidebarMinimalisticBoldIcon className="h-4 w-4" />
            )}
          </button>

          <div className="h-4 w-px bg-black/10 dark:bg-white/[0.08] mx-0.5 shrink-0" />

          {/* Multi-Select Capsule: Alle Werkgroepen */}
          <button
            type="button"
            onClick={handleSelectAllGroups}
            className={`px-3 py-1 rounded-full text-xs font-bold transition-colors cursor-pointer shrink-0 ${
              isAllSelected
                ? "bg-[#021c4d] text-white shadow-2xs dark:bg-[#25427a] dark:text-white"
                : "bg-black/[0.05] text-neutral-600 hover:bg-black/10 dark:bg-white/[0.07] dark:hover:bg-white/[0.12] dark:text-neutral-300 dark:border dark:border-white/[0.08]"
            }`}
          >
            {t("allWorkgroups")} ({groups.length})
          </button>

          {/* Per Werkgroep Capsule (Toggle + Select) */}
          {groups.map((group, idx) => {
            const isSelected = selectedGroupIds.size > 0 && selectedGroupIds.has(group.id);
            const isFocused = activeGroupId === group.id;
            const color = dotPalette[idx % dotPalette.length];

            return (
              <button
                key={group.id}
                type="button"
                onClick={() => handleToggleGroup(group.id)}
                className={`flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-ui font-semibold tracking-[0.01em] transition-colors cursor-pointer shrink-0 border ${
                  isSelected
                    ? isFocused
                      ? "bg-[#021c4d] text-white border-transparent ring-2 ring-sain-glow/60 shadow-2xs dark:bg-[#25427a] dark:text-white"
                      : "bg-[#021c4d]/90 text-white border-transparent shadow-2xs dark:bg-[#25427a]/90 dark:text-white"
                    : isFocused && selectedGroupIds.size === 0
                      ? "bg-black/10 text-neutral-800 border-[#021c4d]/30 ring-1 ring-[#021c4d]/30 dark:bg-white/[0.12] dark:text-neutral-100 dark:border-sain-glow/40 dark:ring-sain-glow/30"
                      : "bg-black/[0.04] text-neutral-600 border-black/[0.06] hover:bg-black/[0.08] dark:bg-white/[0.06] dark:text-neutral-300 dark:border-white/[0.08] dark:hover:bg-white/[0.12]"
                }`}
                title={`${group.title || group.name} (${
                  isSelected ? t("selectedClickToRemoveFilter") : t("clickToFilterOnWorkgroup")
                })`}
              >
                <span
                  className="h-2 w-2 rounded-full shrink-0"
                  style={{ backgroundColor: color }}
                />
                <span className="font-ui font-semibold text-[11px] tabular-nums opacity-80">B{idx + 1}:</span>
                <span className="max-w-[130px] truncate" data-full-text={group.title || group.name}>{group.title || group.name}</span>
                <span className="text-[10px] font-ui font-semibold tabular-nums opacity-70">({group.seats.length})</span>
              </button>
            );
          })}

          {/* Liaison counter badge */}
          {sharedLiaisonsCount > 0 && (
            <span className="hidden xl:inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10.5px] font-ui font-semibold tabular-nums bg-amber-500/10 text-amber-700 dark:bg-amber-500/20 dark:text-amber-300 border border-amber-500/30 shrink-0 ml-1">
              <span className="h-1.5 w-1.5 rounded-full bg-amber-500 animate-pulse" />
              {sharedLiaisonsCount} {t("sharedLiaisons")}
            </span>
          )}
        </div>

        {/* Acties rechts in strip */}
        <div className="flex items-center gap-2 shrink-0">
          {ENABLE_REPORTS && activeGroup && (
            <button
              type="button"
              onClick={() =>
                setReportModalState({
                  groupId: activeGroup.id,
                  tab: "report",
                })
              }
              disabled={activeGroup.seats.length === 0}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-gradient-to-r from-[#021c4d] to-[#0b2f6e] dark:from-[#ff8a5c] dark:to-[#ffb38f] text-white dark:text-[#1e2026] text-xs font-ui font-semibold tracking-[0.01em] shadow-2xs hover:opacity-95 disabled:opacity-40 disabled:cursor-not-allowed transition cursor-pointer"
              title={t("reportAndInvitesTooltip")}
            >
              <DocumentTextBoldIcon className="h-3.5 w-3.5 shrink-0" />
              <span>{t("reportAndInvites")}</span>
            </button>
          )}

          <button
            type="button"
            onClick={handleCopyBriefing}
            disabled={visibleGroups.length === 0}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-black/10 dark:border-white/10 text-xs font-ui font-semibold tracking-[0.01em] text-neutral-700 dark:text-neutral-200 bg-transparent dark:bg-[#2e313a] hover:bg-black/5 dark:hover:bg-[#383b46] disabled:opacity-40 disabled:cursor-not-allowed transition cursor-pointer"
            title={t("copyDossierToClipboard")}
          >
            {copyStatus === "copied" ? (
              <>
                <CheckCircleBoldIcon className="h-3.5 w-3.5 text-emerald-500" />
                <span className="text-emerald-600 dark:text-emerald-400">{t("copied")}</span>
              </>
            ) : (
              <>
                <CopyBoldIcon className="h-3.5 w-3.5 text-neutral-500" />
                <span>{t("copyDossier")}</span>
              </>
            )}
          </button>

          {groups.length < 4 && (
            <button
              type="button"
              onClick={handleAddNewGroup}
              className="flex items-center gap-1 px-3 py-1.5 rounded-xl bg-[#021c4d] text-white hover:bg-[#1d1650] dark:bg-sain-glow dark:text-[#021c4d] dark:hover:bg-[#ffb38f] text-xs font-ui font-semibold tracking-[0.01em] shadow-2xs transition-colors cursor-pointer"
            >
              <AddCircleBoldIcon className="h-3.5 w-3.5" />
              <span>{t("newWorkgroup")}</span>
            </button>
          )}
        </div>
      </div>

      {/* 2. HOOFD 2-KOLOMS OPSTELLING (LINKS: ZEIJBALK, RECHTS: CANVAS) */}
      <div
        className={`flex flex-row flex-1 min-h-0 overflow-hidden relative ${
          isDragging ? "select-none cursor-col-resize" : ""
        }`}
      >
        {/* A. LINKERKOLOM: VERSLEEPBARE & INKLAPBARE ZEIJBALK */}
        <aside
          style={{ width: isCollapsed ? 0 : `${sidebarWidth}px` }}
          className={`flex flex-col h-full liquid-glass border-r border-black/[0.08] dark:border-white/[0.12] ${
            isDragging ? "transition-none" : "transition-[width] duration-200 ease-apple"
          } ${isCollapsed ? "w-0 overflow-hidden border-none" : "relative shrink-0"}`}
        >
          {/* VASTE UNIVERSELE BEDIENINGSSTROOK (Geen geneste backdrop-blur binnen aside!) */}
          {activeGroup && (
            <div className="border-b border-black/[0.07] dark:border-white/[0.09] bg-white/55 dark:bg-white/[0.03] p-3.5 space-y-3 shrink-0 z-10">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2 min-w-0">
                  <span
                    className="flex h-5 w-5 shrink-0 items-center justify-center rounded-md text-[10px] font-black shadow-2xs"
                    style={{ backgroundColor: activeGroupColor, color: activeGroupTextColor }}
                  >
                    B{activeGroupIndex + 1}
                  </span>
                  <span className="text-xs font-ui font-semibold text-neutral-900 dark:text-neutral-100 truncate" data-full-text={activeGroup.title || activeGroup.name}>
                    {activeGroup.title || activeGroup.name}
                  </span>
                </div>
                <span className="text-[10px] font-ui font-semibold text-neutral-400 dark:text-neutral-500 uppercase tracking-wider shrink-0">
                  {t("activeControls")}
                </span>
              </div>

              {/* Slimme Samenstellingsregie: Omvang + Spelers-mix + Relatie-focus (zonder conflicterende sub-tafel sliders) */}
              <div className="grid grid-cols-1 sm:grid-cols-12 gap-2.5 items-end">
                {/* 1. Omvang Organisaties Stepper: [ − ] [ 8 ] [ + ] */}
                <div className="sm:col-span-4 space-y-1">
                  <div className="flex justify-between text-[10px] font-ui font-semibold text-neutral-500 dark:text-neutral-400">
                    <span>{t("attendees")}:</span>
                    <span className="text-[#021c4d] dark:text-sain-glow tabular-nums">
                      {activeGroup.totalSeats} {t("orgsShort") || "org."}
                    </span>
                  </div>
                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => handleTotalSeatsChange(activeGroup.id, activeGroup.totalSeats - 1)}
                      disabled={activeGroup.totalSeats <= 2}
                      className="flex h-7 w-7 items-center justify-center rounded-lg border border-black/10 dark:border-white/10 bg-white dark:bg-[#2e313a] hover:bg-slate-100 dark:hover:bg-[#383b46] text-neutral-700 dark:text-neutral-200 disabled:opacity-30 transition cursor-pointer"
                    >
                      <MinusCircleBoldIcon className="h-3 w-3" />
                    </button>
                    <input
                      type="number"
                      min={2}
                      max={24}
                      value={activeGroup.totalSeats}
                      onChange={(e) => {
                        const val = parseInt(e.target.value, 10);
                        if (!isNaN(val)) handleTotalSeatsChange(activeGroup.id, val);
                      }}
                      className="w-12 text-center text-xs font-ui font-semibold tabular-nums bg-white dark:bg-[#2e313a] border border-black/10 dark:border-white/10 rounded-lg py-1 text-[#021c4d] dark:text-white focus:outline-none"
                    />
                    <button
                      type="button"
                      onClick={() => handleTotalSeatsChange(activeGroup.id, activeGroup.totalSeats + 1)}
                      disabled={activeGroup.totalSeats >= 24}
                      className="flex h-7 w-7 items-center justify-center rounded-lg border border-black/10 dark:border-white/10 bg-white dark:bg-[#2e313a] hover:bg-slate-100 dark:hover:bg-[#383b46] text-neutral-700 dark:text-neutral-200 disabled:opacity-30 transition cursor-pointer"
                    >
                      <AddCircleBoldIcon className="h-3 w-3" />
                    </button>
                  </div>
                </div>

                {/* 2. Spelers-mix: Gevestigde Orde vs. Opkomende Scale-ups */}
                <div className="sm:col-span-4 space-y-1">
                  <div className="text-[10px] font-ui font-semibold text-neutral-500 dark:text-neutral-400 truncate">
                    {t("playerMixLabel") || "Spelers-mix"}
                  </div>
                  <SegmentedControl
                    ariaLabel={t("playerMixLabel") || "Spelers-mix"}
                    className="w-full"
                    layout="equal"
                    onChange={(id) =>
                      handleEmergingWeightChange(
                        activeGroup.id,
                        id === "established" ? 0.15 : id === "scaleups" ? 0.6 : 0.35
                      )
                    }
                    options={[
                      { id: "established" as const, label: t("mixEstablished") || "Gevestigd" },
                      { id: "balanced" as const, label: t("mixBalanced") || "Balans" },
                      { id: "scaleups" as const, label: t("mixScaleups") || "Scale-ups" },
                    ]}
                    size="xs"
                    value={
                      (activeGroup.emergingWeight ?? 0.35) < 0.25
                        ? "established"
                        : (activeGroup.emergingWeight ?? 0.35) > 0.45
                        ? "scaleups"
                        : "balanced"
                    }
                    variant="sain"
                  />
                </div>

                {/* 3. Relatie-focus: Bekende Partners vs. Nieuwe Bruggen */}
                <div className="sm:col-span-4 space-y-1">
                  <div className="text-[10px] font-ui font-semibold text-neutral-500 dark:text-neutral-400 truncate">
                    {t("relationFocusLabel") || "Relatie-focus"}
                  </div>
                  <SegmentedControl
                    ariaLabel={t("relationFocusLabel") || "Relatie-focus"}
                    className="w-full"
                    layout="equal"
                    onChange={(id) =>
                      handleCohesionChange(
                        activeGroup.id,
                        id === "partners" ? 80 : id === "bridges" ? 20 : 50
                      )
                    }
                    options={[
                      { id: "partners" as const, label: t("focusPartners") || "Partners" },
                      { id: "mix" as const, label: t("focusMix") || "Mix" },
                      { id: "bridges" as const, label: t("focusBridges") || "Bruggen" },
                    ]}
                    size="xs"
                    value={
                      (activeGroup.cohesion ?? 50) >= 65
                        ? "partners"
                        : (activeGroup.cohesion ?? 50) <= 35
                        ? "bridges"
                        : "mix"
                    }
                    variant="sain"
                  />
                </div>
              </div>

              {/* Grote knop: Herbereken Werkgroep */}
              <button
                type="button"
                onClick={() => handleReshuffleOpenSeats(activeGroup.id)}
                className="w-full flex items-center justify-center gap-2 py-2 px-3 rounded-xl bg-gradient-to-r from-[#021c4d] to-[#45369c] hover:opacity-95 text-white text-xs font-ui font-semibold tracking-[0.01em] shadow-2xs transition cursor-pointer"
              >
                <StarsBoldIcon className="h-3.5 w-3.5 text-sain-glow" />
                <span>{t("recalculateWorkgroup")} ({activeGroup.name})</span>
              </button>
            </div>
          )}

          {/* Binnenste scrollbare lijst met werkgroep-kaarten */}
          {groups.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-full p-8 text-center select-none">
              <div className="h-16 w-16 rounded-2xl bg-[#021c4d]/5 dark:bg-white/5 border border-[#021c4d]/10 dark:border-white/10 flex items-center justify-center text-[#021c4d] dark:text-sain-glow mb-4 shadow-xs">
                <UsersGroupRoundedBoldIcon className="h-8 w-8" />
              </div>
              <h3 className="text-base font-ui font-bold text-neutral-900 dark:text-white mb-2">
                {t("noWorkgroupsTitle")}
              </h3>
              <p className="text-xs font-ui leading-relaxed text-neutral-500 dark:text-neutral-400 max-w-[280px] mb-6">
                {t("noWorkgroupsDesc")}
              </p>
              <button
                type="button"
                onClick={handleAddNewGroup}
                className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#021c4d] text-white hover:bg-[#1d1650] dark:bg-sain-glow dark:text-[#021c4d] dark:hover:bg-[#ffb38f] text-xs font-ui font-bold tracking-[0.01em] shadow-sm hover:shadow transition-colors cursor-pointer"
              >
                <AddCircleBoldIcon className="h-4 w-4" />
                <span>{t("newWorkgroup")}</span>
              </button>
            </div>
          ) : (
            <div className="flex-1 min-h-0 overflow-y-auto px-4 py-4 space-y-6">
              {visibleGroups.map((group) => {
                const originalIdx = groups.findIndex((g) => g.id === group.id);
                const resolvedIdx = originalIdx >= 0 ? originalIdx : 0;
                const groupNumber = originalIdx >= 0 ? originalIdx + 1 : 1;
                const groupColor = dotPalette[resolvedIdx % dotPalette.length];
                const groupBadgeTextColor = getGroupBadgeTextColor(resolvedIdx);
                const isGroupActive = activeGroupId === group.id;

                // Group seats by subTableIndex
                const subClustersMap = new Map<number, { label: string; seats: CoalitionSeat[] }>();
                group.seats.forEach((seat) => {
                  const sIdx = seat.subTableIndex ?? seat.subgroupId ?? 0;
                  if (!subClustersMap.has(sIdx)) {
                    subClustersMap.set(sIdx, {
                      label: seat.subTableLabel || getSubTableLabel(sIdx),
                      seats: [],
                    });
                  }
                  subClustersMap.get(sIdx)!.seats.push(seat);
                });

                const subClusters = Array.from(subClustersMap.entries())
                  .sort(([a], [b]) => a - b)
                  .map(([index, data]) => ({ index, label: data.label, seats: data.seats }));

                return (
                  <div
                    key={group.id}
                    ref={(el) => {
                      groupCardRefs.current[group.id] = el;
                    }}
                    onClick={() => setActiveGroupId(group.id)}
                    className={`rounded-2xl liquid-surface p-4 space-y-4 transition-[border-color,box-shadow,background-color] duration-200 ease-apple cursor-default ${
                      isGroupActive
                        ? "border-[#021c4d]/40 dark:border-sain-glow/40 ring-1 ring-[#021c4d]/20 dark:ring-sain-glow/20 shadow-md"
                        : "hover:border-black/15 dark:hover:border-white/20"
                    }`}
                  >
                    {/* 1. Header: Aanpasbare Titel + Shuffle + Verwijder */}
                    <div className="flex items-center justify-between gap-3 border-b border-black/5 dark:border-white/[0.06] pb-3">
                    <div className="flex items-center gap-2.5 flex-1 min-w-0">
                      <span
                        className="flex h-6 w-6 shrink-0 items-center justify-center rounded-lg text-[11px] font-black shadow-2xs"
                        style={{ backgroundColor: groupColor, color: groupBadgeTextColor }}
                      >
                        B{groupNumber}
                      </span>

                      {/* Direct bewerkbare titel (auto-suggested or custom) */}
                      <div className="relative flex-1 group">
                        <input
                          type="text"
                          value={group.title}
                          onChange={(e) => handleTitleChange(group.id, e.target.value)}
                          placeholder={t("typeTitleForWorkgroup")}
                          className="w-full bg-transparent px-1.5 py-0.5 text-sm sm:text-base font-ui font-semibold text-neutral-900 dark:text-white border-b border-dashed border-black/20 dark:border-white/20 hover:border-black/50 dark:hover:border-white/50 focus:border-[#021c4d] dark:focus:border-sain-glow focus:outline-none transition"
                        />
                        <PenNewSquareBoldIcon className="absolute right-1 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-neutral-400 group-hover:text-neutral-700 dark:group-hover:text-white transition pointer-events-none opacity-60" />
                      </div>
                    </div>

                    <div className="flex items-center gap-1.5 shrink-0">
                      {/* Reshuffle open seats button */}
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          handleReshuffleOpenSeats(group.id);
                        }}
                        className="flex h-7 w-7 items-center justify-center rounded-lg bg-black/5 hover:bg-black/10 dark:bg-[#2e313a] dark:hover:bg-[#383b46] border border-transparent dark:border-white/[0.06] text-neutral-600 dark:text-neutral-300 transition cursor-pointer"
                        title={t("recalculateUnlocked")}
                      >
                        <ShuffleBoldIcon className="h-3.5 w-3.5" />
                      </button>

                      {/* Remove group */}
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          handleRemoveGroup(group.id);
                        }}
                        className="flex h-7 w-7 items-center justify-center rounded-lg text-neutral-400 hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/30 transition cursor-pointer"
                        title={t("deleteWorkgroup")}
                      >
                        <CloseCircleBoldIcon className="h-4 w-4" />
                      </button>
                    </div>
                  </div>

                  {/* 2. Event-Format, Ruime Beschrijving, Anker & Directe Actieknoppen */}
                  <div className="space-y-3">
                    {/* Event-Type Selector Pills met icons */}
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span className="text-[10.5px] font-ui font-semibold text-neutral-400 dark:text-neutral-500 mr-0.5 shrink-0">
                        {t("formatLabel")}:
                      </span>
                      {(Object.keys(EVENT_FORMAT_PROFILES) as EventFormatType[]).map((typeKey) => {
                        const fmt = EVENT_FORMAT_PROFILES[typeKey];
                        const isSelected = (group.eventType || "netwerkborrel") === typeKey;
                        return (
                          <button
                            key={typeKey}
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              handleEventTypeChange(group.id, typeKey);
                            }}
                            className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-[11px] font-ui font-semibold border transition cursor-pointer ${
                              isSelected
                                ? "bg-[#021c4d] text-white border-[#021c4d] dark:bg-[#ff8a5c] dark:text-[#1e2026] dark:border-[#ff8a5c] shadow-2xs"
                                : "bg-white hover:bg-slate-100 text-neutral-600 border-black/10 dark:bg-[#2e313a] dark:hover:bg-[#383b46] dark:text-neutral-300 dark:border-white/10"
                            }`}
                            title={fmt.label}
                          >
                            {renderEventFormatIcon(typeKey, "h-3.5 w-3.5 shrink-0")}
                            <span>{fmt.shortLabel}</span>
                          </button>
                        );
                      })}
                    </div>

                    {/* Ruim Full-Width Beschrijvingsveld */}
                    <div className="space-y-1.5">
                      <label className="block text-[10.5px] font-ui font-semibold text-neutral-500 dark:text-neutral-400">
                        {t("eventDescriptionLabel")}
                      </label>
                      <textarea
                        rows={3}
                        value={group.prompt}
                        onClick={(e) => e.stopPropagation()}
                        onChange={(e) => handlePromptChange(group.id, e.target.value)}
                        onKeyDown={(e) => {
                          if (e.key === "Enter" && !e.shiftKey) {
                            e.preventDefault();
                            handleGenerateGroup(group.id);
                          }
                        }}
                        placeholder={t("semanticPromptPlaceholder")}
                        className="w-full min-h-[82px] rounded-xl border border-black/10 bg-white p-3 text-xs font-ui font-medium text-slate-900 placeholder:text-slate-400 focus:border-[#021c4d] focus:ring-1 focus:ring-[#021c4d]/20 focus:outline-none dark:border-white/10 dark:bg-[#2e313a] dark:text-white resize-y leading-relaxed"
                      />
                    </div>

                    {/* Actierij: Anker links + Genereer Match rechts */}
                    <div className="flex flex-wrap items-center gap-2">
                      <div className="flex items-center gap-2 flex-1 min-w-[200px]">
                        <span className="text-[10.5px] font-ui font-semibold text-neutral-400 dark:text-neutral-500 shrink-0">
                          {t("anchor")}:
                        </span>
                        <select
                          value={group.anchorOrgId}
                          onClick={(e) => e.stopPropagation()}
                          onChange={(e) => {
                            e.stopPropagation();
                            handleAnchorChange(group.id, e.target.value);
                          }}
                          className="flex-1 min-w-0 rounded-xl border border-black/10 dark:border-white/[0.12] bg-white/85 dark:bg-[#2e313a] px-2.5 py-1.5 text-[11px] font-ui font-semibold text-neutral-700 dark:text-neutral-200 cursor-pointer focus:outline-none focus:ring-2 focus:ring-[#021c4d]/20"
                        >
                          {curatedAnchors.map((anchor) => (
                            <option key={anchor.id} value={anchor.id} className="bg-white dark:bg-[#25272e] text-slate-900 dark:text-white">
                              {anchor.id === "" ? t("autoAnchor") : anchor.label}
                            </option>
                          ))}
                        </select>
                      </div>

                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          handleGenerateGroup(group.id);
                        }}
                        className="flex items-center justify-center gap-1.5 px-4 py-1.5 rounded-xl bg-gradient-to-r from-[#ff6025] to-[#ff8a5c] text-white text-xs font-ui font-semibold shadow-2xs hover:opacity-95 transition cursor-pointer shrink-0"
                        title={t("generateTooltip")}
                      >
                        <StarsBoldIcon className="h-3.5 w-3.5" />
                        <span>{t("generate")}</span>
                      </button>
                    </div>

                    {/* Klikbare thema-suggesties incl. zonnepanelen */}
                    <div className="flex flex-wrap items-center gap-1.5 pt-0.5">
                      <span className="text-[9.5px] font-ui font-semibold text-neutral-400 dark:text-neutral-500 shrink-0">
                        {t("suggestions")}:
                      </span>
                      {[
                        "Interpretability hackathon",
                        "AI Act & oversight roundtable",
                        "Compute governance & semiconductors",
                        "AI-safety course partners",
                      ].map((suggestion) => (
                        <button
                          key={suggestion}
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            handleSelectSuggestion(group.id, suggestion);
                          }}
                          className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-ui font-semibold bg-white hover:bg-[#eef2f9] hover:text-[#021c4d] dark:bg-[#2e313a]/70 dark:hover:bg-[#25427a]/30 dark:hover:text-[#ff8a5c] text-neutral-600 dark:text-neutral-300 border border-black/10 dark:border-white/[0.06] hover:border-[#021c4d]/30 transition cursor-pointer"
                        >
                          <StarsBoldIcon className="h-2.5 w-2.5 text-[#021c4d] dark:text-[#ff8a5c]" />
                          <span>{suggestion}</span>
                        </button>
                      ))}
                    </div>

                    {/* Event report & invitation emails (switched off until AI-safety templates exist) */}
                    {ENABLE_REPORTS && (
                    <div className="grid grid-cols-2 gap-2 pt-0.5">
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          setReportModalState({ groupId: group.id, tab: "report" });
                        }}
                        disabled={group.seats.length === 0}
                        className="flex items-center justify-center gap-1.5 px-2.5 py-2 rounded-xl bg-[#021c4d]/10 hover:bg-[#021c4d]/15 text-[#021c4d] dark:bg-[#ff8a5c]/15 dark:hover:bg-[#ff8a5c]/25 dark:text-[#ff8a5c] border border-[#021c4d]/20 dark:border-[#ff8a5c]/30 text-[11px] font-ui font-semibold transition cursor-pointer disabled:opacity-40"
                      >
                        <DocumentTextBoldIcon className="h-3.5 w-3.5 shrink-0" />
                        <span className="truncate">{t("eventReportButton")}</span>
                      </button>
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          setReportModalState({ groupId: group.id, tab: "invitations" });
                        }}
                        disabled={group.seats.length === 0}
                        className="flex items-center justify-center gap-1.5 px-2.5 py-2 rounded-xl bg-emerald-500/10 hover:bg-emerald-500/15 text-emerald-800 dark:bg-emerald-500/15 dark:hover:bg-emerald-500/25 dark:text-emerald-300 border border-emerald-500/25 text-[11px] font-ui font-semibold transition cursor-pointer disabled:opacity-40"
                      >
                        <LetterBoldIcon className="h-3.5 w-3.5 shrink-0" />
                        <span className="truncate">{t("invitationsButton")} ({group.seats.length})</span>
                      </button>
                    </div>
                    )}
                  </div>

                  {/* 3. Sub-tafels (Onderverdeeld met minimalistische dividers) */}
                  <div className="space-y-3 pt-1">
                    {subClusters.map((cluster) => (
                      <div key={cluster.index} className="space-y-2">
                        {/* Minimalistische Haardunne Divider */}
                        {subClusters.length > 1 && (
                          <div className="flex items-center gap-2 pt-1 pb-0.5">
                            <div className="h-px flex-1 bg-black/10 dark:bg-white/[0.08]" />
                            <span className="text-[9.5px] font-ui font-semibold text-neutral-400 dark:text-neutral-500 uppercase tracking-wider">
                              {cluster.label} • {cluster.seats.length} {t("orgsShort") || "org."}
                            </span>
                            <div className="h-px flex-1 bg-black/10 dark:bg-white/[0.08]" />
                          </div>
                        )}

                        {/* Adaptief Tegel-Raster */}
                        <div className={`grid ${tileGridColsClass} gap-3`}>
                          {cluster.seats.map((seat) => {
                            const globalIdx = group.seats.findIndex((s) => s.id === seat.id);
                            const logicalOrgName = getLogicalOrgName(seat.org.name) || seat.org.name;
                            const logicalDept = seat.recommendedDepartment
                              ? formatLogicalDepartmentName(seat.recommendedDepartment, seat.org.name)
                              : "";
                            const cityLabel = seat.org.location?.city || seat.org.city || "Zuid-Holland";

                            return (
                              <div
                                key={seat.id || seat.org.id}
                                onClick={() => {
                                  onClearSelectedOrganization?.();
                                  setSelectedPersonSeat({ seat, group });
                                }}
                                className={`group relative flex flex-col justify-between p-3.5 rounded-2xl liquid-glass-tile min-h-[195px] min-w-0 w-full overflow-hidden transition-[border-color,box-shadow,background-color] duration-200 ease-apple cursor-pointer ${
                                  seat.isLocked
                                    ? "border-emerald-500/60 dark:border-emerald-400/50 shadow-emerald-500/10 ring-1 ring-emerald-500/30"
                                    : "hover:border-neutral-300 dark:hover:border-white/[0.18] hover:shadow-sm"
                                }`}
                              >
                                <div className="space-y-2.5 min-w-0">
                                  {/* 1. Bovenste Rij: Bedrijfsfavicon + 3 Compacte Actieknoppen */}
                                  <div className="flex items-center justify-between gap-2 min-w-0">
                                    <CompanyLogo org={seat.org} size="sm" />

                                    <div className="flex items-center gap-1 shrink-0">
                                      {ENABLE_REPORTS && (
                                      <button
                                        type="button"
                                        onClick={(e) => {
                                          e.stopPropagation();
                                          setReportModalState({
                                            groupId: group.id,
                                            tab: "invitations",
                                            selectedOrgId: seat.org.id,
                                          });
                                        }}
                                        className="flex h-7 w-7 items-center justify-center rounded-lg bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-700 dark:text-emerald-300 border border-emerald-500/20 transition cursor-pointer"
                                        title={logicalOrgName}
                                      >
                                        <LetterBoldIcon className="h-3.5 w-3.5" />
                                      </button>
                                      )}

                                      <button
                                        type="button"
                                        onClick={(e) => {
                                          e.stopPropagation();
                                          handleToggleLock(group.id, globalIdx);
                                        }}
                                        className={`flex h-7 w-7 items-center justify-center rounded-lg border border-transparent dark:border-white/[0.06] transition cursor-pointer shrink-0 ${
                                          seat.isLocked
                                            ? "bg-emerald-600 text-white shadow-2xs"
                                            : "bg-black/5 text-neutral-400 hover:text-neutral-700 dark:bg-[#2e313a] dark:hover:bg-[#383b46] dark:text-neutral-300 dark:hover:text-white"
                                        }`}
                                        title={seat.isLocked ? t("unlockSeat") : t("lockSeat")}
                                      >
                                        {seat.isLocked ? (
                                          <LockKeyholeBoldIcon className="h-3.5 w-3.5" />
                                        ) : (
                                          <LockKeyholeUnlockedBoldIcon className="h-3.5 w-3.5" />
                                        )}
                                      </button>

                                      {!seat.isLocked && (
                                        <button
                                          type="button"
                                          onClick={(e) => {
                                            e.stopPropagation();
                                            handleRerollSeat(group.id, globalIdx);
                                          }}
                                          className="flex h-7 w-7 items-center justify-center rounded-lg bg-black/5 text-neutral-400 hover:text-rose-500 dark:bg-[#2e313a] dark:hover:bg-[#383b46] border border-transparent dark:border-white/[0.06] dark:text-neutral-400 dark:hover:text-rose-400 transition cursor-pointer shrink-0"
                                          title={t("rerollSeat")}
                                        >
                                          <CloseCircleBoldIcon className="h-3.5 w-3.5" />
                                        </button>
                                      )}
                                    </div>
                                  </div>

                                  {/* 2. Logische Bedrijfsnaam + Archetype & Plaats */}
                                  <div className="space-y-1 min-w-0">
                                    <h4
                                      onClick={(e) => {
                                        e.stopPropagation();
                                        onClearSelectedOrganization?.();
                                        setSelectedPersonSeat({ seat, group });
                                      }}
                                      className="font-ui font-bold text-sm text-neutral-900 dark:text-white antialiased leading-snug cursor-pointer hover:underline line-clamp-1"
                                      data-full-text={logicalOrgName}
                                      title={logicalOrgName}
                                    >
                                      {logicalOrgName}
                                    </h4>

                                    <div className="flex flex-wrap items-center gap-1.5 min-w-0">
                                      {seat.orgArchetype && seat.orgArchetypeLabel && (
                                        <span
                                          className={`inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-ui font-semibold border truncate max-w-[140px] ${ARCHETYPE_PILL_STYLES[seat.orgArchetype]}`}
                                          title={`Strategisch Profiel: ${seat.orgArchetypeLabel}`}
                                        >
                                          {seat.orgArchetypeLabel}
                                        </span>
                                      )}
                                      <span className="text-[11px] font-ui font-medium text-neutral-500 dark:text-neutral-400 truncate">
                                        {cityLabel}
                                      </span>
                                    </div>

                                    <p
                                      className="text-[11px] font-ui font-medium text-neutral-500 dark:text-neutral-400 line-clamp-1"
                                      title={`${translateActorGroup(seat.actorGroup)} • ${seat.org.pillar || "Energietransitie"}`}
                                    >
                                      {translateActorGroup(seat.actorGroup)} • {seat.org.pillar || "Energietransitie"}
                                    </p>
                                  </div>
                                </div>

                                {/* 3. Match-statusbalk + Wing/Project advies */}
                                <div className="w-full mt-3 pt-2.5 border-t border-neutral-100 dark:border-white/[0.06] space-y-2">
                                  <div className="w-full flex items-center justify-between px-2.5 py-1.5 rounded-lg bg-[#021c4d]/10 dark:bg-[#25427a]/20 text-[#021c4d] dark:text-[#ff8a5c] border border-[#021c4d]/20 dark:border-white/10 text-[11px] font-ui font-semibold tabular-nums">
                                    <span className="flex items-center gap-1 shrink-0 font-ui font-semibold tabular-nums">
                                      <BoltBoldIcon className="h-3.5 w-3.5 shrink-0" />
                                      <span>{seat.matchScore ?? seat.score}% Match</span>
                                    </span>
                                    <span className="truncate ml-2 text-right font-ui font-semibold text-[11px] text-[#021c4d] dark:text-neutral-200">
                                      {seat.primaryDomain || "Domeinexpert"}
                                    </span>
                                  </div>

                                  {(logicalDept || seat.recommendedProject) && (
                                    <div className="rounded-lg bg-slate-50 dark:bg-[#1e2026]/80 border border-black/[0.06] dark:border-white/[0.07] px-2.5 py-2 space-y-1.5 text-left">
                                      {logicalDept && (
                                        <div className="flex items-start gap-1.5 text-[11px] leading-snug" title={logicalDept}>
                                          <BuildingsBoldIcon className="h-3.5 w-3.5 text-[#021c4d] dark:text-[#ff8a5c] shrink-0 mt-0.5" />
                                          <span className="font-ui font-semibold text-neutral-800 dark:text-neutral-200 line-clamp-1">
                                            {logicalDept}
                                          </span>
                                        </div>
                                      )}
                                      {seat.recommendedProject && (
                                        <div className="flex items-start gap-1.5 text-[10.5px] leading-snug" title={seat.recommendedProject}>
                                          <LayersBoldIcon className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" />
                                          <span className="font-ui font-medium text-neutral-700 dark:text-neutral-300 line-clamp-2">
                                            {seat.recommendedProject}
                                          </span>
                                        </div>
                                      )}
                                    </div>
                                  )}

                                  {(() => {
                                    const { rolePart, relationPart } = parseConnectionReason(seat.connectionReason);
                                    const summary = relationPart || rolePart;
                                    if (!summary) return null;

                                    return (
                                      <p
                                        className="w-full block text-[10.5px] font-ui font-medium text-neutral-600 dark:text-neutral-400 leading-snug line-clamp-2 break-words hyphens-auto"
                                        lang="nl"
                                        title={summary}
                                      >
                                        {summary}
                                      </p>
                                    );
                                  })()}
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        )}

          {/* Versleepbare Drag Handle aan de rechterrand van de zijbalk */}
          {!isCollapsed && (
            <div
              onMouseDown={handleMouseDownResize}
              className="absolute top-0 right-0 w-2.5 h-full cursor-col-resize group z-30 select-none hover:bg-black/5 dark:hover:bg-white/5 transition flex items-center justify-end"
              title={t("dragToResizeSidebar") || "Sleep om zijbalkbreedte aan te passen"}
            >
              <div className="w-[2px] h-full bg-transparent group-hover:bg-[#021c4d] dark:group-hover:bg-white/60 transition" />
            </div>
          )}
        </aside>

        {/* B. RECHTERKOLOM: HET GECENTREERDE D3 NETWERK CANVAS MET BIDIRECTIONELE FOCUS */}
        <main className="flex-1 h-full w-full relative overflow-hidden ambient-sain-canvas">
          <InviteeNetworkGraph
            workgroups={graphItems}
            precomputedGraph={unifiedGraph}
            groupTitlesById={groupTitlesById}
            isVisible={isVisible}
            activeFilterGroupId="all"
            activeGroupId={activeGroupId}
            selectedOrgId={selectedPersonSeat?.seat.org.id ?? null}
            onSelectWorkgroup={handleAuraSelect}
            fullData={fullData}
            colorMode={colorMode}
            onSelectPerson={handleGraphSelectPerson}
            onSelectOrganization={onSelectOrganization}
            theme={theme}
          />

          {visibleGroups.length === 0 && (
            <div className="absolute inset-0 flex flex-col items-center justify-center p-6 text-center pointer-events-none z-10">
              <div className="pointer-events-auto max-w-sm rounded-2xl liquid-glass-strong p-6 flex flex-col items-center">
                <div className="h-12 w-12 rounded-xl bg-[#021c4d]/10 dark:bg-white/10 text-[#021c4d] dark:text-sain-glow flex items-center justify-center mb-3">
                  <StarsBoldIcon className="h-6 w-6" />
                </div>
                <h4 className="text-sm font-ui font-bold text-neutral-900 dark:text-white mb-1.5">
                  {t("matchmakerReadyTitle")}
                </h4>
                <p className="text-xs font-ui text-neutral-500 dark:text-neutral-400 mb-4 leading-relaxed">
                  {t("matchmakerReadyDesc")}
                </p>
                {groups.length === 0 && (
                  <button
                    type="button"
                    onClick={handleAddNewGroup}
                    className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#021c4d] text-white hover:bg-[#1d1650] dark:bg-sain-glow dark:text-[#021c4d] dark:hover:bg-[#ffb38f] text-xs font-ui font-semibold shadow-2xs transition-colors cursor-pointer"
                  >
                    <AddCircleBoldIcon className="h-4 w-4" />
                    <span>{t("newWorkgroup")}</span>
                  </button>
                )}
              </div>
            </div>
          )}
        </main>
      </div>

      {/* 3. Person / Organisatie Coalition Drawer */}
      {selectedPersonSeat && (
        <PersonCoalitionDrawer
          activeView="matchmaker"
          seat={selectedPersonSeat.seat}
          group={selectedPersonSeat.group}
          onClose={() => setSelectedPersonSeat(null)}
          onSelectSeat={(nextSeat) =>
            setSelectedPersonSeat((prev) => (prev ? { ...prev, seat: nextSeat } : null))
          }
          onSelectOrganization={(org) => {
            setSelectedPersonSeat(null);
            onSelectOrganization?.(org);
          }}
          onOpenCompanyReport={ENABLE_REPORTS ? (org) => {
            onOpenCompanyReport?.(org);
          } : undefined}
          onOpenReportModal={ENABLE_REPORTS ? (tab, orgId) => {
            const targetGroupId = selectedPersonSeat.group.id;
            setSelectedPersonSeat(null);
            setReportModalState({
              groupId: targetGroupId,
              tab,
              selectedOrgId: orgId || null,
            });
          } : undefined}
          fullData={fullData}
        />
      )}

      {/* 4. Strategisch Rapport & Uitnodigingsmails Studio Modal */}
      {ENABLE_REPORTS && reportModalState && (() => {
        const modalGroup = groups.find((g) => g.id === reportModalState.groupId);
        if (!modalGroup) return null;
        return (
          <EventReportModal
            isOpen={true}
            onClose={() => setReportModalState(null)}
            group={modalGroup}
            fullData={fullData}
            initialTab={reportModalState.tab}
            initialSelectedOrgId={reportModalState.selectedOrgId}
            onEventTypeChange={(nextType) => handleEventTypeChange(modalGroup.id, nextType)}
          />
        );
      })()}
    </div>
  );
});
MatchmakingView.displayName = "MatchmakingView";
