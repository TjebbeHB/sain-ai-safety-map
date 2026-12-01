import React, { useMemo, useState, useDeferredValue } from "react";
import {
  AltArrowDownBoldIcon,
  ArrowRightBoldIcon,
  CloseCircleBoldIcon,
  FilterBoldIcon,
  MagnifierBoldIcon,
  MapPointBoldIcon,
  RestartBoldIcon,
  ShareBoldIcon,
} from "../icons";
import { type FilterState, INNOVATION_REGIONS } from "../../lib/filters";
import { getChapterRegion, getChapterRegionLabel, getChapterStatusLabel } from "../../lib/aiSafety";
import type {
  EcosystemData,
  OrganizationPhase,
  OrganizationType,
  RelationshipType,
} from "../../types/ecosystem";
import {
  colorForPillar,
  colorForOrganizationKey,
  RELATIONSHIP_COLORS,
} from "../../lib/colors";
import {
  type ActorGroup,
  getActorGroup,
} from "../../lib/actorGroups";
import {
  useTranslation,
  translatePillar,
  translateActorGroup,
  translateRelationshipType,
} from "../../lib/i18n";
import { getCityStats } from "../../lib/cityUtils";
import { getOrganizationMetrics, normalizeCityName } from "../../lib/domUtils";
import { SegmentedControl } from "@/components/ui/segmented-control";

export interface FilterSidebarProps {
  isOpen?: boolean;
  onClose?: () => void;
  filters: FilterState;
  onFiltersChange: (next: FilterState) => void;
  onReset?: () => void;
  fullData: EcosystemData | null;
  filteredCount?: number;
  activeView?: string;
  embedMode?: boolean;
  theme?: "light" | "dark";
}

export const FilterSidebar: React.FC<FilterSidebarProps> = React.memo(({
  isOpen = true,
  onClose = () => {},
  filters,
  onFiltersChange,
  onReset = () => {},
  fullData,
  filteredCount = 0,
  activeView = "network",
  embedMode = false,
  theme = "light",
}) => {
  const { t, language } = useTranslation();
  const locale = language === "nl" ? "nl-NL" : "en-US";
  const [isSectorsOpen, setIsSectorsOpen] = useState(true);
  const [isConnectionsOpen, setIsConnectionsOpen] = useState(true);
  const [isRegionsOpen, setIsRegionsOpen] = useState(false);
  const [isPhasesOpen, setIsPhasesOpen] = useState(false);
  const [isOutsideZhOpen, setIsOutsideZhOpen] = useState(false);

  const {
    totalOrgCount,
    activeOrgCount,
    networkAllCount,
    networkTalentCount,
    maxConnectionsLimit,
    maxRelProjectCount,
    maxFteLimit,
  } = useMemo(() => {
    if (!fullData) {
      return {
        totalOrgCount: 0,
        activeOrgCount: 0,
        networkAllCount: 0,
        networkTalentCount: 0,
        maxConnectionsLimit: 30,
        maxRelProjectCount: 4,
        maxFteLimit: 500,
      };
    }

    const connectedOrgIds = new Set<string>();
    const degreeCounts = new Map<string, number>();
    let maxProj = 1;
    for (const rel of fullData.relationships) {
      connectedOrgIds.add(rel.sourceId);
      connectedOrgIds.add(rel.targetId);
      degreeCounts.set(rel.sourceId, (degreeCounts.get(rel.sourceId) ?? 0) + 1);
      degreeCounts.set(rel.targetId, (degreeCounts.get(rel.targetId) ?? 0) + 1);
      const pCount = rel.projectCount ?? 1;
      if (pCount > maxProj) maxProj = pCount;
    }

    let activeCount = 0;
    let netAll = 0;
    let netTalent = 0;
    let maxFte = 0;

    for (const org of fullData.organizations) {
      const hasTalent = org.hasLinkedTalent !== false;
      if (hasTalent) activeCount++;
      if (connectedOrgIds.has(org.id)) {
        netAll++;
        if (hasTalent) netTalent++;
      }
      const fte = getOrganizationMetrics(org).networkCount;
      if (fte > maxFte) maxFte = fte;
    }

    let maxDeg = 0;
    for (const d of degreeCounts.values()) {
      if (d > maxDeg) maxDeg = d;
    }

    return {
      totalOrgCount: fullData.organizations.length,
      activeOrgCount: activeCount,
      networkAllCount: netAll,
      networkTalentCount: netTalent,
      maxConnectionsLimit: Math.max(1, maxDeg),
      maxRelProjectCount: Math.max(2, maxProj),
      maxFteLimit: maxFte > 0 ? Math.max(50, Math.ceil(maxFte / 100) * 100) : 500,
    };
  }, [fullData]);

  const activeOrgsMemo = useMemo(() => {
    if (!fullData) return [];
    return fullData.organizations.filter((org) => org.hasLinkedTalent !== false);
  }, [fullData]);

  const baseOrganizations = useMemo(() => {
    if (!fullData) return [];
    if (filters.showAllOrganisations) return fullData.organizations;
    return activeOrgsMemo;
  }, [fullData, filters.showAllOrganisations, activeOrgsMemo]);

  const pillarCounts = useMemo(() => {
    const map = new Map<string, number>();
    for (const org of baseOrganizations) {
      map.set(org.pillar, (map.get(org.pillar) || 0) + 1);
    }
    return map;
  }, [baseOrganizations]);

  const sortedPillars = useMemo(() => {
    if (!fullData) return [];
    const set = new Set(fullData.organizations.map((o) => o.pillar));
    for (const p of filters.pillars) set.add(p);
    return Array.from(set).sort((a, b) => (pillarCounts.get(b) || 0) - (pillarCounts.get(a) || 0));
  }, [fullData, filters.pillars, pillarCounts]);

  const actorGroupCounts = useMemo(() => {
    const map = new Map<ActorGroup, number>();
    for (const org of baseOrganizations) {
      const g = getActorGroup(org);
      map.set(g, (map.get(g) || 0) + 1);
    }
    return map;
  }, [baseOrganizations]);

  const sortedActorGroups = useMemo(() => {
    if (!fullData) return [];
    const set = new Set<ActorGroup>(fullData.organizations.map((o) => getActorGroup(o)));
    for (const g of filters.actorGroups) set.add(g);
    return Array.from(set).sort(
      (a, b) => (actorGroupCounts.get(b) || 0) - (actorGroupCounts.get(a) || 0)
    );
  }, [fullData, filters.actorGroups, actorGroupCounts]);

  const typeCounts = useMemo(() => {
    const map = new Map<OrganizationType, number>();
    for (const org of baseOrganizations) {
      if (org.type) map.set(org.type, (map.get(org.type) || 0) + 1);
    }
    return map;
  }, [baseOrganizations]);

  const sortedTypes = useMemo(() => {
    if (!fullData) return [];
    const set = new Set<OrganizationType>();
    for (const org of fullData.organizations) {
      if (org.type) set.add(org.type);
    }
    for (const tp of filters.types) set.add(tp);
    return Array.from(set).sort(
      (a, b) => (typeCounts.get(b) || 0) - (typeCounts.get(a) || 0)
    );
  }, [fullData, filters.types, typeCounts]);

  const phaseCounts = useMemo(() => {
    const map = new Map<OrganizationPhase, number>();
    for (const org of baseOrganizations) {
      if (org.phase) map.set(org.phase, (map.get(org.phase) || 0) + 1);
    }
    return map;
  }, [baseOrganizations]);

  const sortedPhases = useMemo(() => {
    if (!fullData) return [];
    const set = new Set<OrganizationPhase>();
    for (const org of fullData.organizations) {
      if (org.phase) set.add(org.phase);
    }
    for (const ph of filters.phases) set.add(ph);
    return Array.from(set).sort(
      (a, b) => (phaseCounts.get(b) || 0) - (phaseCounts.get(a) || 0)
    );
  }, [fullData, filters.phases, phaseCounts]);

  const relationshipCounts = useMemo(() => {
    const map = new Map<RelationshipType, number>();
    if (!fullData) return map;
    for (const rel of fullData.relationships) {
      if (rel.type) {
        map.set(rel.type, (map.get(rel.type) || 0) + 1);
      }
    }
    return map;
  }, [fullData]);

  const sortedRelationshipTypes = useMemo(() => {
    if (!fullData) return [];
    const types = new Set<RelationshipType>();
    for (const rel of fullData.relationships) {
      if (rel.type) types.add(rel.type);
    }
    return Array.from(types).sort(
      (a, b) => (relationshipCounts.get(b) || 0) - (relationshipCounts.get(a) || 0)
    );
  }, [fullData, relationshipCounts]);

  const cityStats = useMemo(() => {
    return getCityStats(baseOrganizations);
  }, [baseOrganizations]);

  const [citySearch, setCitySearch] = useState("");
  const deferredCitySearch = useDeferredValue(citySearch);

  const filteredCityStats = useMemo(() => {
    const q = deferredCitySearch.trim().toLowerCase();
    if (!q) return cityStats;
    return cityStats.filter((s) => s.city.toLowerCase().includes(q));
  }, [cityStats, deferredCitySearch]);

  const { zhCityStats, outsideZhCityStats, hasSelectedOutsideZh } = useMemo(() => {
    const zh = filteredCityStats.filter((s) => s.scope === "nederland");
    const outside = filteredCityStats.filter((s) => s.scope !== "nederland");
    const outsideSet = new Set(outside.map((s) => s.city));
    const hasSelected = filters.cities.some((c) => outsideSet.has(c));
    return {
      zhCityStats: zh,
      outsideZhCityStats: outside,
      hasSelectedOutsideZh: hasSelected,
    };
  }, [filteredCityStats, filters.cities]);

  const showOutsideZhList =
    isOutsideZhOpen || Boolean(deferredCitySearch.trim()) || hasSelectedOutsideZh;

  const regionCounts = useMemo(() => {
    const map = new Map<string, number>();
    if (!fullData) return map;
    for (const org of fullData.organizations) {
      const key = getChapterRegion(org);
      map.set(key, (map.get(key) || 0) + 1);
    }
    return map;
  }, [fullData]);

  // Keep the chapter order: the two new chapters first, then the active ones, then "elsewhere"
  const sortedRegions = INNOVATION_REGIONS;

  if (!embedMode && !isOpen) return null;

  const togglePillar = (pillar: string) => {
    const isSelected = filters.pillars.includes(pillar);
    const next = isSelected
      ? filters.pillars.filter((p) => p !== pillar)
      : [...filters.pillars, pillar];
    onFiltersChange({ ...filters, pillars: next });
  };

  const toggleActorGroup = (group: ActorGroup) => {
    const isSelected = filters.actorGroups.includes(group);
    const next = isSelected
      ? filters.actorGroups.filter((g) => g !== group)
      : [...filters.actorGroups, group];
    onFiltersChange({ ...filters, actorGroups: next });
  };

  const toggleRegion = (regionId: string) => {
    const cur = filters.regions ?? [];
    const next = cur.includes(regionId)
      ? cur.filter((r) => r !== regionId)
      : [...cur, regionId];
    onFiltersChange({ ...filters, regions: next });
  };

  const toggleType = (type: OrganizationType) => {
    const isSelected = filters.types.includes(type);
    const next = isSelected
      ? filters.types.filter((t) => t !== type)
      : [...filters.types, type];
    onFiltersChange({ ...filters, types: next });
  };

  const togglePhase = (phase: OrganizationPhase) => {
    const isSelected = filters.phases.includes(phase);
    const next = isSelected
      ? filters.phases.filter((p) => p !== phase)
      : [...filters.phases, phase];
    onFiltersChange({ ...filters, phases: next });
  };

  const toggleCity = (city: string) => {
    const isSelected = filters.cities.includes(city);
    const next = isSelected
      ? filters.cities.filter((c) => c !== city)
      : [...filters.cities, city];
    onFiltersChange({ ...filters, cities: next });
  };

  // Connection presets (filtered to actual dataset max)
  const connectionPresets: { label: string; min?: number; max?: number }[] = [
    { label: t("allConnections") || "Alle", min: 0, max: undefined },
    { label: t("withConnections") || "≥ 1", min: 1, max: undefined },
    { label: t("connections2to5") || "2 - 5", min: 2, max: 5 },
    { label: t("connections6to10") || "6 - 10", min: 6, max: 10 },
    { label: t("connections10plus") || "10+", min: 10, max: undefined },
  ].filter((p) => !p.min || p.min <= maxConnectionsLimit);

  const isCurrentConnectionPreset = (p: typeof connectionPresets[0]) => {
    return (filters.minConnections ?? 0) === (p.min ?? 0) && filters.maxConnections === p.max;
  };

  const hasConnectionFilter =
    (filters.minConnections ?? 0) > 0 || filters.maxConnections !== undefined;

  // Strength presets (Aantal samenwerkingen, filtered to actual dataset max)
  const strengthPresets = [
    { label: t("strengthAll") || "Alle", minProjects: 1 },
    { label: "> 1", minProjects: 2 },
    { label: "> 2", minProjects: 3 },
    { label: "> 3", minProjects: 4 },
  ].filter((p) => p.minProjects <= maxRelProjectCount);

  const hasStrengthFilter = (filters.minRelationshipStrength ?? 1) > 1;

  const filterSections = (
    <div className={embedMode ? "space-y-6 text-xs select-none font-ui antialiased" : "flex-1 overflow-y-auto p-5 space-y-6 font-ui antialiased"}>
        {/* 0. Ecosysteem / Netwerk Selectie */}
        <section className="rounded-2xl liquid-glass-tile p-3.5 space-y-3 cursor-default">
          {activeView === "network" ? (
            <div className="space-y-1.5">
              <div className="flex items-center justify-between">
                <span className="font-ui font-medium text-xs text-sain-navy dark:text-neutral-100 tracking-[0.01em]">
                  {t("networkTalentFilter") || "Netwerk selectie"}
                </span>
                <span className="text-[11px] font-semibold text-neutral-500 dark:text-neutral-400 tabular-nums">
                  {filters.networkTalentOnly !== false
                    ? `${networkTalentCount.toLocaleString(locale)} met professionals`
                    : `Alle ${networkAllCount.toLocaleString(locale)} organisaties`}
                </span>
              </div>

              <SegmentedControl
                ariaLabel={t("networkTalentFilter") || "Netwerk selectie"}
                size="xs"
                layout="equal"
                variant="subtle"
                className="w-full"
                options={[
                  {
                    id: "talent" as const,
                    label: t("networkTalentOnly", { count: networkTalentCount.toLocaleString(locale) }),
                    tooltip: t("networkTalentOnlyTitle", { count: networkTalentCount.toLocaleString(locale) }),
                  },
                  {
                    id: "all" as const,
                    label: t("networkTalentAll", { count: networkAllCount.toLocaleString(locale) }),
                    tooltip: t("networkTalentAllTitle", { count: networkAllCount.toLocaleString(locale) }),
                  },
                ]}
                value={filters.networkTalentOnly === false ? "all" : "talent"}
                onChange={(mode) =>
                  onFiltersChange({ ...filters, networkTalentOnly: mode === "talent" })
                }
              />
            </div>
          ) : (
            <div className="space-y-1.5">
              <div className="flex items-center justify-between">
                <span className="font-ui font-medium text-xs text-sain-navy dark:text-neutral-100 tracking-[0.01em]">
                  {t("ecosystemScope") || "Ecosysteem omvang"}
                </span>
                <span className="text-[11px] font-semibold text-neutral-500 dark:text-neutral-400 tabular-nums">
                  {filters.showAllOrganisations
                    ? `Alle ${totalOrgCount.toLocaleString(locale)} bedrijven`
                    : `${activeOrgCount.toLocaleString(locale)} actief`}
                </span>
              </div>

              <SegmentedControl
                ariaLabel={t("ecosystemScope") || "Ecosysteem omvang"}
                size="xs"
                layout="equal"
                variant="subtle"
                className="w-full"
                options={[
                  {
                    id: "active" as const,
                    label: t("activeEcosystem", { count: activeOrgCount.toLocaleString(locale) }),
                    tooltip: t("activeEcosystemTitle", { count: activeOrgCount.toLocaleString(locale) }),
                  },
                  {
                    id: "full" as const,
                    label: t("fullEcosystem", { count: totalOrgCount.toLocaleString(locale) }),
                    tooltip: t("fullEcosystemTitle", { count: totalOrgCount.toLocaleString(locale) }),
                  },
                ]}
                value={filters.showAllOrganisations ? "full" : "active"}
                onChange={(mode) =>
                  onFiltersChange({ ...filters, showAllOrganisations: mode === "full" })
                }
              />
            </div>
          )}
        </section>

        {/* 1. Kleuren op sector of groep */}
        <section className="rounded-2xl liquid-glass-tile p-4 space-y-2.5">
          <div className="flex items-center justify-between">
            <span className="font-ui font-medium text-xs text-sain-navy dark:text-neutral-100 tracking-[0.01em]">
              {t("colorBy")}
            </span>
          </div>
          <SegmentedControl
            ariaLabel={t("colorBy")}
            size="sm"
            layout="equal"
            variant="subtle"
            className="w-full"
            options={[
              { id: "pillar" as const, label: t("colorPillarShort") },
              { id: "actorGroup" as const, label: t("colorActorGroupShort") },
            ]}
            value={filters.colorMode}
            onChange={(mode) => onFiltersChange({ ...filters, colorMode: mode })}
          />
        </section>

        {/* 2. AI-safety pillar (dot only when colorMode === "pillar") */}
        <section className="space-y-3">
          <div className="flex items-center justify-between">
            <button
              type="button"
              onClick={() => setIsSectorsOpen(!isSectorsOpen)}
              className="font-ui font-medium text-xs text-sain-navy dark:text-neutral-100 tracking-[0.01em] flex items-center justify-between w-full py-1 cursor-pointer"
            >
              <div className="flex items-center gap-1.5">
                <span>{t("pillarsTitle")}</span>
                <span className="px-2 py-0.5 text-[11px] font-semibold rounded-full bg-neutral-100 dark:bg-white/10 text-neutral-600 dark:text-neutral-300">
                  {sortedPillars.length}
                </span>
              </div>
              <div className="flex items-center gap-2">
                {filters.pillars.length > 0 && (
                  <span
                    className="text-xs font-semibold text-[#ff6025] hover:underline dark:text-sain-glow"
                    onClick={(e) => {
                      e.stopPropagation();
                      onFiltersChange({ ...filters, pillars: [] });
                    }}
                  >
                    {t("showAll")}
                  </span>
                )}
                <AltArrowDownBoldIcon className={`h-3.5 w-3.5 text-neutral-400 transition-transform duration-250 ease-apple ${isSectorsOpen ? "rotate-180" : ""}`} />
              </div>
            </button>
          </div>

          <div className={`grid transition-[grid-template-rows] duration-250 ease-apple ${isSectorsOpen ? "grid-rows-[1fr]" : "grid-rows-[0fr]"}`}>
            <div className="overflow-hidden space-y-1">
              {sortedPillars.map((pillar) => {
                const isFiltered = filters.pillars.length > 0;
                const isSelected = filters.pillars.includes(pillar);
                const pColor = colorForPillar(pillar, theme);
                const displayName = translatePillar(pillar, t);
                const count = pillarCounts.get(pillar) || 0;

                return (
                  <button
                    key={pillar}
                    className={`w-full flex items-center justify-between px-3 py-2 rounded-full transition-[background-color,color,border-color,opacity,transform] duration-200 ease-apple hover:scale-[1.008] active:scale-[0.99] cursor-pointer select-none border ${
                      isSelected
                        ? "bg-[#021c4d] dark:bg-[#25427a] text-white border-transparent dark:border-white/15 font-semibold shadow-xs"
                        : isFiltered
                          ? "border-transparent text-neutral-400 dark:text-neutral-500 opacity-60 hover:opacity-100 hover:bg-neutral-100 dark:hover:bg-white/5 font-medium"
                          : "border-transparent text-neutral-700 dark:text-neutral-300 hover:bg-neutral-100 dark:hover:bg-white/5 font-medium"
                    }`}
                    onClick={() => togglePillar(pillar)}
                    type="button"
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <span
                        className={`w-2.5 h-2.5 rounded-full shrink-0 shadow-xs ${
                          filters.colorMode === "pillar"
                            ? isSelected
                              ? "ring-[1.5px] ring-white/80"
                              : ""
                            : "bg-neutral-300 dark:bg-neutral-700"
                        }`}
                        style={filters.colorMode === "pillar" ? { backgroundColor: pColor } : undefined}
                      />
                      <span className="truncate text-xs">{displayName}</span>
                    </div>
                    <span
                      className={`text-xs font-medium ml-2 shrink-0 ${
                        isSelected
                          ? "text-white/80"
                          : "text-neutral-400 dark:text-neutral-500"
                      }`}
                    >
                      {count.toLocaleString()}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        </section>

        {/* 3. Groep / Organisatiegroepen (bolletje alleen als colorMode === 'actorGroup') */}
        <section className="space-y-3">
          <div className="flex items-center justify-between">
            <h4 className="font-ui font-medium text-xs text-sain-navy dark:text-neutral-100 tracking-[0.01em] flex items-center gap-1.5">
              <span>{t("actorGroupsTitle")}</span>
              <span className="px-2 py-0.5 text-[11px] font-semibold rounded-full bg-neutral-100 dark:bg-white/10 text-neutral-600 dark:text-neutral-300">
                {sortedActorGroups.length}
              </span>
            </h4>
            {filters.actorGroups.length > 0 && (
              <button
                className="text-xs font-semibold text-[#ff6025] hover:underline dark:text-sain-glow cursor-pointer transition-colors duration-150"
                onClick={() => onFiltersChange({ ...filters, actorGroups: [] })}
                type="button"
              >
                {t("showAll")}
              </button>
            )}
          </div>

          <div className="space-y-1">
            {sortedActorGroups.map((group) => {
              const isFiltered = filters.actorGroups.length > 0;
              const isSelected = filters.actorGroups.includes(group);
              const color = colorForOrganizationKey(group, "actorGroup", theme);
              const count = actorGroupCounts.get(group) || 0;

              return (
                <button
                  key={group}
                  className={`w-full flex items-center justify-between px-3 py-2 rounded-full transition-[background-color,color,border-color,opacity,transform] duration-200 ease-apple hover:scale-[1.008] active:scale-[0.99] cursor-pointer select-none border ${
                    isSelected
                      ? "bg-[#021c4d] dark:bg-[#25427a] text-white border-transparent dark:border-white/15 font-semibold shadow-xs"
                      : isFiltered
                        ? "border-transparent text-neutral-400 dark:text-neutral-500 opacity-60 hover:opacity-100 hover:bg-neutral-100 dark:hover:bg-white/5 font-medium"
                        : "border-transparent text-neutral-700 dark:text-neutral-300 hover:bg-neutral-100 dark:hover:bg-white/5 font-medium"
                  }`}
                  onClick={() => toggleActorGroup(group)}
                  type="button"
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <span
                      className={`w-2.5 h-2.5 rounded-full shrink-0 shadow-xs ${
                        filters.colorMode === "actorGroup"
                          ? isSelected
                            ? "ring-[1.5px] ring-white/80"
                            : ""
                          : "bg-neutral-300 dark:bg-neutral-700"
                      }`}
                      style={filters.colorMode === "actorGroup" ? { backgroundColor: color } : undefined}
                    />
                    <span className="truncate text-xs">{translateActorGroup(group, t)}</span>
                  </div>
                  <span
                    className={`text-xs font-medium ml-2 shrink-0 ${
                      isSelected
                        ? "text-white/80"
                        : "text-neutral-400 dark:text-neutral-500"
                    }`}
                  >
                    {count.toLocaleString()}
                  </span>
                </button>
              );
            })}
          </div>
        </section>

        {/* 4. Netwerk connecties (Presets + Sliders + Scope) */}
        <section className="rounded-2xl liquid-glass-tile p-4 space-y-3">
          <div className="flex items-center justify-between">
            <button
              type="button"
              onClick={() => setIsConnectionsOpen(!isConnectionsOpen)}
              className="font-ui font-medium text-xs text-sain-navy dark:text-neutral-100 tracking-[0.01em] flex items-center justify-between w-full cursor-pointer py-0.5"
            >
              <div className="flex items-center gap-1.5">
                <ShareBoldIcon className="h-4 w-4 text-[#ff6025]" />
                <span>{t("connectionsFilterGroup")}</span>
              </div>
              <div className="flex items-center gap-2">
                {hasConnectionFilter && (
                  <span
                    className="text-xs font-semibold text-[#ff6025] hover:underline dark:text-sain-glow"
                    onClick={(e) => {
                      e.stopPropagation();
                      onFiltersChange({ ...filters, minConnections: 0, maxConnections: undefined });
                    }}
                  >
                    {t("showAll")}
                  </span>
                )}
                <AltArrowDownBoldIcon className={`h-3.5 w-3.5 text-neutral-400 transition-transform duration-250 ease-apple ${isConnectionsOpen ? "rotate-180" : ""}`} />
              </div>
            </button>
          </div>

          <div className={`grid transition-[grid-template-rows] duration-250 ease-apple ${isConnectionsOpen ? "grid-rows-[1fr]" : "grid-rows-[0fr]"}`}>
            <div className="overflow-hidden">
              <div className="pt-1 space-y-3">
                {/* Scope switch */}
                <div className="flex items-center justify-between py-1 px-1">
                  <div className="flex flex-col">
                    <span className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                      {t("networkTalentFilter") || "Alleen met professionals"}
                    </span>
                    <span className="text-[10px] text-slate-400">
                      {filters.networkTalentOnly !== false
                        ? `${networkTalentCount.toLocaleString(locale)} bedrijven actief`
                        : `Alle ${networkAllCount.toLocaleString(locale)} bedrijven actief`}
                    </span>
                  </div>
                  <button
                    type="button"
                    role="switch"
                    aria-checked={filters.networkTalentOnly !== false}
                    onClick={() =>
                      onFiltersChange({
                        ...filters,
                        networkTalentOnly: filters.networkTalentOnly === false,
                      })
                    }
                    className={`group h-6 w-11 rounded-full p-0.5 transition-colors duration-200 ease-apple cursor-pointer ${
                      filters.networkTalentOnly !== false
                        ? "bg-[#021c4d] dark:bg-[#25427a]"
                        : "bg-neutral-200 dark:bg-white/10"
                    }`}
                    title={
                      filters.networkTalentOnly !== false
                        ? t("networkTalentAllTitle", { count: networkAllCount.toLocaleString(locale) })
                        : t("networkTalentOnlyTitle", { count: networkTalentCount.toLocaleString(locale) })
                    }
                  >
                    <div
                      className={`h-5 w-5 rounded-full bg-white shadow-md group-active:scale-90 active:scale-90 will-change-transform ${
                        filters.networkTalentOnly !== false ? "translate-x-5" : "translate-x-0"
                      }`}
                      style={{
                        transition: "transform 200ms cubic-bezier(0.2, 1, 0.3, 1)",
                      }}
                    />
                  </button>
                </div>

                {/* Presets */}
                <div className="grid grid-cols-5 gap-1 w-full pt-1">
                  {connectionPresets.map((p) => {
                    const active = isCurrentConnectionPreset(p);
                    return (
                      <button
                        key={p.label}
                        className={`w-full py-1 px-0 text-center text-[11px] font-semibold rounded-full transition-[background-color,color,border-color,transform] duration-200 ease-apple hover:scale-[1.02] active:scale-95 cursor-pointer select-none tabular-nums truncate ${
                          active
                            ? "bg-[#021c4d] dark:bg-[#25427a] text-white shadow-xs font-bold border border-transparent dark:border-white/15"
                            : "bg-white/50 dark:bg-white/[0.06] text-slate-700 dark:text-slate-300 border border-black/[0.07] dark:border-white/10 hover:bg-white/75 dark:hover:bg-white/10 hover:border-[#021c4d]/35"
                        }`}
                        onClick={() =>
                          onFiltersChange({
                            ...filters,
                            minConnections: p.min ?? 0,
                            maxConnections: p.max,
                          })
                        }
                        type="button"
                        title={p.label}
                      >
                        {p.label}
                      </button>
                    );
                  })}
                </div>

                {/* Sliders (data-driven bounds from origin/main + Liquid Glass opacity transitions) */}
                <div className="pt-2 border-t border-black/5 dark:border-white/10 space-y-3">
                  <div>
                    <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400 mb-1">
                      <span>{t("minConnectionsThreshold")}</span>
                      <span className="font-bold text-[#021c4d] dark:text-white">
                        {(filters.minConnections ?? 0) > 0
                          ? `≥ ${filters.minConnections} ${(filters.minConnections === 1 ? t("connectionSingle") : t("connections"))}`
                          : t("noMinimum")}
                      </span>
                    </div>
                    <input
                      className="w-full h-2 bg-slate-200 dark:bg-slate-700 rounded-full appearance-none cursor-pointer accent-[#021c4d] dark:accent-[#25427a] transition-opacity duration-200 ease-apple hover:opacity-90 active:scale-[0.99]"
                      max={maxConnectionsLimit}
                      min="0"
                      onChange={(e) => {
                        const val = Number(e.target.value);
                        const nextMin = val > 0 ? val : 0;
                        const nextMax =
                          filters.maxConnections !== undefined && filters.maxConnections < val
                            ? val
                            : filters.maxConnections;
                        onFiltersChange({ ...filters, minConnections: nextMin, maxConnections: nextMax });
                      }}
                      step="1"
                      type="range"
                      value={Math.min(filters.minConnections ?? 0, maxConnectionsLimit)}
                    />
                  </div>
                  <div>
                    <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400 mb-1">
                      <span>{t("maxConnectionsThreshold")}</span>
                      <span className="font-bold text-[#021c4d] dark:text-white">
                        {filters.maxConnections !== undefined && filters.maxConnections < maxConnectionsLimit
                          ? `≤ ${filters.maxConnections} ${(filters.maxConnections === 1 ? t("connectionSingle") : t("connections"))}`
                          : (t("noMaximum") || "Geen maximum")}
                      </span>
                    </div>
                    <input
                      className="w-full h-2 bg-slate-200 dark:bg-slate-700 rounded-full appearance-none cursor-pointer accent-[#021c4d] dark:accent-[#25427a] transition-opacity duration-200 ease-apple hover:opacity-90 active:scale-[0.99]"
                      max={maxConnectionsLimit}
                      min="0"
                      onChange={(e) => {
                        const val = Number(e.target.value);
                        const nextMax = val >= maxConnectionsLimit ? undefined : val;
                        const nextMin =
                          filters.minConnections !== undefined && nextMax !== undefined && filters.minConnections > nextMax
                            ? nextMax
                            : filters.minConnections;
                        onFiltersChange({ ...filters, minConnections: nextMin, maxConnections: nextMax });
                      }}
                      step="1"
                      type="range"
                      value={filters.maxConnections !== undefined ? Math.min(filters.maxConnections, maxConnectionsLimit) : maxConnectionsLimit}
                    />
                  </div>
                </div>
              </div>
            </div>
          </div>
    </section>

        {/* 5. Aantal samenwerkingen (Presets + Slider) */}
        <section className="rounded-2xl liquid-glass-tile p-4 space-y-3">
          <div className="flex items-center justify-between">
            <h4 className="font-ui font-medium text-xs text-sain-navy dark:text-neutral-100 tracking-[0.01em]">
              {t("relationshipStrengthTitle")}
            </h4>
            {hasStrengthFilter && (
              <span className="px-2 py-0.5 text-[11px] font-semibold rounded-full bg-[#021c4d] dark:bg-[#25427a] text-white shadow-2xs">
                {filters.minRelationshipStrength && filters.minRelationshipStrength > 1
                  ? `> ${filters.minRelationshipStrength - 1}`
                  : t("strengthAll")}
              </span>
            )}
          </div>

          <div className="grid grid-cols-4 gap-1.5 w-full">
            {strengthPresets.map((p) => {
              const active = (filters.minRelationshipStrength ?? 1) === p.minProjects;
              return (
                <button
                  key={p.label}
                  className={`w-full py-1.5 px-1 text-center text-[11px] font-semibold rounded-full transition-[background-color,color,border-color,transform] duration-200 ease-apple hover:scale-[1.02] active:scale-95 cursor-pointer select-none truncate ${
                    active
                      ? "bg-[#021c4d] dark:bg-[#25427a] text-white shadow-xs font-bold border border-transparent dark:border-white/15"
                      : "bg-white/50 dark:bg-white/[0.06] text-slate-700 dark:text-slate-300 border border-black/[0.07] dark:border-white/10 hover:bg-white/75 dark:hover:bg-white/10 hover:border-[#021c4d]/35"
                  }`}
                  onClick={() => onFiltersChange({ ...filters, minRelationshipStrength: p.minProjects })}
                  type="button"
                  title={p.label}
                >
                  {p.label}
                </button>
              );
            })}
          </div>

          <div className="pt-2 border-t border-black/5 dark:border-white/10">
            <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400 mb-1">
              <span>{t("minRelationshipStrength")}</span>
              <span className="font-bold text-[#021c4d] dark:text-white">
                {(filters.minRelationshipStrength ?? 1) > 1
                  ? `> ${(filters.minRelationshipStrength ?? 1) - 1}`
                  : t("strengthAll")}
              </span>
            </div>
            <input
              className="w-full h-2 bg-slate-200 dark:bg-slate-700 rounded-full appearance-none cursor-pointer accent-[#021c4d] dark:accent-[#25427a] transition-opacity duration-200 ease-apple hover:opacity-90 active:scale-[0.99]"
              max={maxRelProjectCount}
              min="1"
              onChange={(e) =>
                onFiltersChange({ ...filters, minRelationshipStrength: Number(e.target.value) })
              }
              step="1"
              type="range"
              value={Math.min(filters.minRelationshipStrength ?? 1, maxRelProjectCount)}
            />
          </div>
        </section>

        {/* 6. Type verbinding */}
        <section className="rounded-2xl liquid-glass-tile p-4 space-y-3">
          <div className="flex items-center justify-between">
            <h4 className="font-ui font-medium text-xs text-sain-navy dark:text-neutral-100 tracking-[0.01em]">
              {t("relationshipTypesTitle")}
            </h4>
            {filters.relationshipTypes !== undefined && filters.relationshipTypes.length > 0 && (
              <button
                className="text-xs font-semibold text-[#ff6025] hover:underline dark:text-sain-glow cursor-pointer transition-colors duration-150"
                onClick={() => onFiltersChange({ ...filters, relationshipTypes: undefined })}
                type="button"
              >
                {t("showAll")}
              </button>
            )}
          </div>
          <div className="flex flex-wrap gap-1.5">
            {sortedRelationshipTypes.map((type) => {
              const isFiltered = filters.relationshipTypes !== undefined && filters.relationshipTypes.length > 0;
              const isSelected = (filters.relationshipTypes ?? []).includes(type);
              const color = RELATIONSHIP_COLORS[type] || "#2563eb";
              const count = relationshipCounts.get(type) || 0;
              return (
                <button
                  key={type}
                  className={`flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-medium border transition-[background-color,color,border-color,opacity,transform] duration-200 ease-apple hover:scale-[1.02] active:scale-95 cursor-pointer select-none ${
                    isSelected
                      ? "bg-[#021c4d] dark:bg-[#25427a] text-white shadow-xs border-transparent dark:border-white/15 font-bold"
                      : isFiltered
                        ? "border-black/5 dark:border-white/10 bg-white/60 dark:bg-white/5 text-slate-600 dark:text-slate-300 opacity-50 hover:opacity-100"
                        : "border-black/5 dark:border-white/10 bg-white/80 dark:bg-white/5 text-slate-700 dark:text-slate-300 hover:border-[#021c4d]/30"
                  }`}
                  onClick={() => {
                    const cur = filters.relationshipTypes ?? [];
                    const next = cur.includes(type) ? cur.filter((t) => t !== type) : [...cur, type];
                    onFiltersChange({
                      ...filters,
                      relationshipTypes: next.length === 0 ? undefined : next,
                    });
                  }}
                  type="button"
                >
                  <span className="h-2 w-2 rounded-full shrink-0" style={{ backgroundColor: color }} />
                  <span>{translateRelationshipType(type, t)}</span>
                  <span className="text-[11px] opacity-75 font-normal ml-0.5">{count.toLocaleString()}</span>
                </button>
              );
            })}
          </div>
        </section>

        {/* 7. (staff-size filter removed: the AI-safety dataset has no staff counts) */}

        {/* 7. Locatie (Steden) met zoekbalk */}
        <section className="space-y-3">
          <div className="flex items-center justify-between">
            <h4 className="font-ui font-medium text-xs text-sain-navy dark:text-neutral-100 tracking-[0.01em] flex items-center gap-1.5">
              <span>{t("citiesTitle")}</span>
              <span className="px-2 py-0.5 text-[11px] font-semibold rounded-full bg-neutral-100 dark:bg-white/10 text-neutral-600 dark:text-neutral-300">
                {zhCityStats.length}
              </span>
            </h4>
            {filters.cities.length > 0 && (
              <button
                className="text-xs font-semibold text-[#ff6025] hover:underline dark:text-sain-glow cursor-pointer"
                onClick={() => onFiltersChange({ ...filters, cities: [] })}
                type="button"
              >
                {t("showAll")}
              </button>
            )}
          </div>

          {/* Zoekbalk naar steden */}
          <div className="relative">
            <MagnifierBoldIcon className="absolute left-3 top-2.5 h-3.5 w-3.5 text-slate-400" />
            <input
              type="text"
              placeholder={t("searchCityPlaceholder")}
              value={citySearch}
              onChange={(e) => setCitySearch(e.target.value)}
              className="w-full rounded-full border border-black/10 dark:border-white/[0.12] bg-white/65 dark:bg-white/[0.06] py-2 pl-9 pr-8 text-xs text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none focus:ring-1 focus:ring-sain-orange dark:focus:ring-sain-glow"
            />
            {citySearch && (
              <button
                onClick={() => setCitySearch("")}
                className="absolute right-2.5 top-2 text-slate-400 hover:text-slate-600 dark:hover:text-white cursor-pointer"
                type="button"
              >
                <CloseCircleBoldIcon className="h-3.5 w-3.5" />
              </button>
            )}
          </div>

          <div className="max-h-48 overflow-y-auto space-y-1 pr-1">
            {zhCityStats.map((stat) => {
              const checked = filters.cities.includes(stat.city);
              const isFiltered = filters.cities.length > 0;
              return (
                <button
                  className={`flex w-full items-center justify-between rounded-full px-3 py-2 text-xs transition-[background-color,color,opacity,transform] duration-200 ease-apple hover:scale-[1.01] active:scale-[0.99] cursor-pointer ${
                    checked
                      ? "bg-[#021c4d] dark:bg-[#25427a] text-white font-semibold shadow-xs border border-transparent dark:border-white/15"
                      : isFiltered
                        ? "text-slate-400 dark:text-slate-500 opacity-60 hover:opacity-100"
                        : "text-slate-700 hover:bg-black/5 dark:text-slate-300 dark:hover:bg-white/10"
                  }`}
                  key={stat.city}
                  onClick={() => toggleCity(stat.city)}
                  type="button"
                >
                  <span className="truncate">{stat.city}</span>
                  <span className={`text-[11px] shrink-0 font-semibold ${checked ? "text-white/80" : "opacity-75"}`}>{stat.count.toLocaleString()}</span>
                </button>
              );
            })}
            {zhCityStats.length === 0 && outsideZhCityStats.length === 0 && (
              <p className="text-xs text-slate-400 italic py-2 text-center">
                {t("noCitiesFound", { query: citySearch })}
              </p>
            )}
          </div>

          {/* Locations outside the Netherlands */}
          {outsideZhCityStats.length > 0 && (
            <div className="pt-2 border-t border-black/[0.06] dark:border-white/[0.08]">
              <button
                type="button"
                onClick={() => setIsOutsideZhOpen((v) => !v)}
                className="w-full flex items-center justify-between gap-2 py-1 text-[11px] font-ui font-medium text-slate-500 dark:text-slate-400 hover:text-sain-navy dark:hover:text-white transition-colors cursor-pointer"
              >
                <span className="flex items-center gap-1.5 min-w-0">
                  <span className="truncate">{t("hqOutsideZhSection")}</span>
                  <span className="px-1.5 py-0.2 text-[10px] font-semibold rounded-full bg-amber-500/12 text-amber-800 dark:text-amber-300 border border-amber-500/20 shrink-0">
                    {outsideZhCityStats.length}
                  </span>
                </span>
                <AltArrowDownBoldIcon
                  className={`h-3.5 w-3.5 shrink-0 transition-transform duration-250 ease-apple ${
                    showOutsideZhList ? "rotate-180" : ""
                  }`}
                />
              </button>

              <div
                className={`grid transition-[grid-template-rows] duration-250 ease-apple ${
                  showOutsideZhList ? "grid-rows-[1fr]" : "grid-rows-[0fr]"
                }`}
              >
                <div className="overflow-hidden">
                  <div className="max-h-40 overflow-y-auto space-y-1 pt-1.5 pr-1">
                    {outsideZhCityStats.map((stat) => {
                      const checked = filters.cities.includes(stat.city);
                      const isFiltered = filters.cities.length > 0;
                      const scopeTag = stat.scope === "landelijk" ? t("scopeNationwideTag") : t("scopeIntTag");
                      return (
                        <button
                          className={`flex w-full items-center justify-between gap-2 rounded-full px-3 py-1.5 text-xs transition-[background-color,color,opacity,transform] duration-200 ease-apple hover:scale-[1.01] active:scale-[0.99] cursor-pointer ${
                            checked
                              ? "bg-[#021c4d] dark:bg-[#25427a] text-white font-semibold shadow-xs border border-transparent dark:border-white/15"
                              : isFiltered
                                ? "text-slate-400 dark:text-slate-500 opacity-60 hover:opacity-100"
                                : "text-slate-600 hover:bg-black/5 dark:text-slate-300 dark:hover:bg-white/10"
                          }`}
                          key={stat.city}
                          onClick={() => toggleCity(stat.city)}
                          type="button"
                        >
                          <span className="flex items-center gap-1.5 min-w-0">
                            <span
                              className={`rounded-full px-1.5 py-0.2 text-[9px] font-bold shrink-0 ${
                                checked
                                  ? "bg-white/20 text-white"
                                  : "bg-amber-500/12 text-amber-800 dark:text-amber-300"
                              }`}
                            >
                              {scopeTag}
                            </span>
                            <span className="truncate">{stat.city}</span>
                          </span>
                          <span className={`text-[11px] shrink-0 font-semibold ${checked ? "text-white/80" : "opacity-75"}`}>
                            {stat.count.toLocaleString()}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>
            </div>
          )}
        </section>

        {/* 8. Regio's & Innovatiehubs */}
        <section className="space-y-3">
          <div className="flex items-center justify-between">
            <button
              type="button"
              onClick={() => setIsRegionsOpen(!isRegionsOpen)}
              className="font-ui font-medium text-xs text-sain-navy dark:text-neutral-100 tracking-[0.01em] flex items-center justify-between w-full py-1 cursor-pointer"
            >
              <div className="flex items-center gap-1.5">
                <MapPointBoldIcon className="h-3.5 w-3.5 text-[#ff6025]" />
                <span>{t("regionsAndHubs")}</span>
                <span className="px-2 py-0.5 text-[11px] font-semibold rounded-full bg-neutral-100 dark:bg-white/10 text-neutral-600 dark:text-neutral-300">
                  {sortedRegions.length}
                </span>
              </div>
              <div className="flex items-center gap-2">
                {(filters.regions?.length ?? 0) > 0 && (
                  <span
                    className="text-xs font-semibold text-[#ff6025] hover:underline dark:text-sain-glow"
                    onClick={(e) => {
                      e.stopPropagation();
                      onFiltersChange({ ...filters, regions: [] });
                    }}
                  >
                    {t("showAll")}
                  </span>
                )}
                <AltArrowDownBoldIcon className={`h-3.5 w-3.5 text-neutral-400 transition-transform duration-250 ease-apple ${isRegionsOpen ? "rotate-180" : ""}`} />
              </div>
            </button>
          </div>

          <div className={`grid transition-[grid-template-rows] duration-250 ease-apple ${isRegionsOpen ? "grid-rows-[1fr]" : "grid-rows-[0fr]"}`}>
            <div className="overflow-hidden">
              <div className="pt-1 space-y-1.5">
                {sortedRegions.map((reg) => {
                  const isFiltered = (filters.regions?.length ?? 0) > 0;
                  const isSelected = (filters.regions ?? []).includes(reg.id);
                  const count = regionCounts.get(reg.id) || 0;

                  return (
                    <button
                      key={reg.id}
                      className={`w-full flex items-center justify-between p-2.5 rounded-2xl border text-left transition-[background-color,border-color,opacity,transform] duration-200 ease-apple hover:scale-[1.008] active:scale-[0.99] cursor-pointer ${
                        isSelected
                          ? "bg-[#021c4d] dark:bg-[#25427a] text-white border-transparent dark:border-white/15 font-semibold shadow-xs"
                          : isFiltered
                            ? "border-black/5 dark:border-white/10 bg-white/40 dark:bg-white/5 opacity-50 hover:opacity-100"
                            : "border-black/[0.06] dark:border-white/[0.08] bg-white/45 dark:bg-white/[0.05] hover:bg-white/75 dark:hover:bg-white/10"
                      }`}
                      onClick={() => toggleRegion(reg.id)}
                      type="button"
                    >
                      <div className="min-w-0 pr-2 pl-1">
                        <div className="flex items-center gap-1.5">
                          <span className={`font-bold text-xs truncate ${isSelected ? "text-white" : "text-[#021c4d] dark:text-white"}`}>
                            {getChapterRegionLabel(reg.id, t)}
                          </span>
                          {reg.badge && (
                          <span className={`rounded-full px-1.5 py-0.5 text-[9px] font-black shrink-0 ${isSelected ? "bg-white/20 text-white" : "bg-[#ff8a5c]/30 text-[#021c4d] dark:text-sain-glow"}`}>
                            {getChapterStatusLabel(reg.id, t)}
                          </span>
                          )}
                        </div>
                        <p className={`text-[10px] truncate mt-0.5 ${isSelected ? "text-white/80" : "text-slate-500 dark:text-slate-400"}`}>
                          {reg.id === "other" ? t("regionOtherDesc") : t("regionWithinDesc", { city: getChapterRegionLabel(reg.id, t) })}
                        </p>
                      </div>
                      <span className={`px-2.5 py-0.5 text-[11px] font-semibold rounded-full shrink-0 mr-1 ${isSelected ? "bg-white/20 text-white" : "bg-neutral-100 dark:bg-white/10 text-neutral-600 dark:text-neutral-300"}`}>
                        {count.toLocaleString()}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </section>

        {/* Geavanceerde Extra Filters (Bedrijfstype, Levensfase) */}
        <div className="pt-2 border-t border-black/5 dark:border-white/10">
          <button
            type="button"
            onClick={() => setIsPhasesOpen(!isPhasesOpen)}
            className="cursor-pointer font-ui font-medium text-xs text-sain-navy dark:text-neutral-100 tracking-[0.01em] hover:text-sain-navy/80 dark:hover:text-white flex items-center justify-between w-full py-1 transition-colors duration-150"
          >
            <span>{t("extraFilters")}</span>
            <AltArrowDownBoldIcon className={`h-3.5 w-3.5 transition-transform duration-250 ease-apple ${isPhasesOpen ? "rotate-180" : ""}`} />
          </button>
          <div className={`grid transition-[grid-template-rows] duration-250 ease-apple ${isPhasesOpen ? "grid-rows-[1fr]" : "grid-rows-[0fr]"}`}>
            <div className="overflow-hidden">
              <div className="pt-3 space-y-4">
                {/* Bedrijfstype */}
                <div>
                  <div className="flex items-center justify-between mb-1.5">
                    <span className="font-ui font-medium text-xs text-sain-navy dark:text-neutral-100 tracking-[0.01em]">
                      {t("orgTypesTitle")}
                    </span>
                    {filters.types.length > 0 && (
                      <button
                        className="text-[10px] font-semibold text-[#ff6025] dark:text-sain-glow hover:underline cursor-pointer transition-colors duration-150"
                        onClick={() => onFiltersChange({ ...filters, types: [] })}
                        type="button"
                      >
                        {t("showAll")}
                      </button>
                    )}
                  </div>
                  <div className="flex flex-wrap gap-1">
                    {sortedTypes.map((type) => {
                      const checked = filters.types.includes(type);
                      const count = typeCounts.get(type) || 0;
                      return (
                        <button
                          key={type}
                          className={`rounded-full px-2.5 py-1 text-[11px] font-medium transition-[background-color,color,border-color,transform] duration-200 ease-apple hover:scale-[1.02] active:scale-95 cursor-pointer inline-flex items-center gap-1 ${
                            checked
                              ? "bg-[#021c4d] dark:bg-[#25427a] text-white font-bold shadow-xs border border-transparent dark:border-white/15"
                              : "bg-black/5 text-slate-700 dark:bg-white/10 dark:text-slate-300"
                          }`}
                          onClick={() => toggleType(type)}
                          type="button"
                        >
                          <span>{t(`type_${type}`) || type}</span>
                          <span className={`text-[10px] ${checked ? "text-white/80" : "opacity-65"}`}>
                            {count.toLocaleString(locale)}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Groeifase */}
                <div>
                  <div className="flex items-center justify-between mb-1.5">
                    <span className="font-ui font-medium text-xs text-sain-navy dark:text-neutral-100 tracking-[0.01em]">
                      {t("phasesTitle")}
                    </span>
                    {filters.phases.length > 0 && (
                      <button
                        className="text-[10px] font-semibold text-[#ff6025] dark:text-sain-glow hover:underline cursor-pointer transition-colors duration-150"
                        onClick={() => onFiltersChange({ ...filters, phases: [] })}
                        type="button"
                      >
                        {t("showAll")}
                      </button>
                    )}
                  </div>
                  <div className="grid grid-cols-2 gap-1.5">
                    {sortedPhases.map((phase) => {
                      const checked = filters.phases.includes(phase);
                      const count = phaseCounts.get(phase) || 0;
                      return (
                        <button
                          key={phase}
                          className={`rounded-full px-2.5 py-1 text-[11px] font-medium border flex items-center justify-between gap-1 transition-[background-color,color,border-color,transform] duration-200 ease-apple hover:scale-[1.02] active:scale-95 cursor-pointer ${
                            checked
                              ? "bg-[#021c4d] dark:bg-[#25427a] text-white font-bold shadow-xs border-transparent dark:border-white/15"
                              : "border-black/5 dark:border-white/10 text-slate-700 dark:text-slate-300"
                          }`}
                          onClick={() => togglePhase(phase)}
                          type="button"
                        >
                          <span className="truncate">{t(`phase_${phase}`) || phase}</span>
                          <span className={`text-[10px] shrink-0 ${checked ? "text-white/80" : "opacity-65"}`}>
                            {count.toLocaleString(locale)}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
    </div>
  );

  if (embedMode) {
    return filterSections;
  }

  return (
    <aside className="fixed top-[128px] right-4 bottom-4 w-96 max-w-[calc(100vw-2rem)] max-h-[calc(100vh-144px)] z-30 flex flex-col rounded-[24px] liquid-glass-strong transition-[transform,opacity] duration-250 ease-apple overflow-hidden animate-in slide-in-from-right-4 fade-in">
      {/* Header Bar */}
      <div className="flex items-center justify-between border-b border-black/[0.06] dark:border-white/10 p-5 bg-white/35 dark:bg-white/[0.04]">
        <div className="flex items-center gap-2.5 min-w-0">
          <FilterBoldIcon className="h-5 w-5 text-[#ff6025] shrink-0" />
          <span className="font-heading font-semibold text-xl tracking-tight truncate text-sain-navy dark:text-white">
            {t("filtersTitle") || "Filters"}
          </span>
          <span className="px-2 py-0.5 text-[11px] font-semibold rounded-full bg-[#ff8a5c] text-[#021c4d]">
            {filteredCount.toLocaleString()}
          </span>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            className="flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-semibold text-slate-600 hover:text-[#ff6025] transition-colors dark:text-slate-400 dark:hover:text-sain-glow cursor-pointer"
            onClick={onReset}
            title={t("filtersReset")}
            type="button"
          >
            <RestartBoldIcon className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">{t("filtersReset")}</span>
          </button>
          <button
            aria-label={t("closeFilters")}
            className="flex h-8 w-8 items-center justify-center rounded-full bg-black/5 dark:bg-white/[0.08] text-slate-600 hover:text-slate-900 dark:text-slate-300 dark:hover:text-white hover:bg-black/10 dark:hover:bg-white/15 border border-black/[0.05] dark:border-white/10 transition-colors cursor-pointer"
            onClick={onClose}
            type="button"
          >
            <CloseCircleBoldIcon className="h-4 w-4" />
          </button>
        </div>
      </div>

      {filterSections}

      {/* Primary Action Footer Button: Solid SAIN orange */}
      <div className="p-4 border-t border-black/[0.06] dark:border-white/10 bg-white/35 dark:bg-white/[0.04]">
        <button
          className="w-full bg-[#ff6025] hover:bg-[#b01830] text-white font-heading font-semibold tracking-tight text-base py-3 px-5 rounded-xl shadow-md transition-[background-color,transform] duration-150 active:scale-[0.98] cursor-pointer flex items-center justify-center gap-2"
          onClick={onClose}
          type="button"
        >
          <span>{t("applyFilter", { count: filteredCount.toLocaleString() })}</span>
          <ArrowRightBoldIcon className="h-4 w-4" />
        </button>
      </div>
    </aside>
  );
});
FilterSidebar.displayName = "FilterSidebar";
