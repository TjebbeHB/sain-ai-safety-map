import React, { useMemo, useState, useDeferredValue } from "react";
import type { Organization } from "../../types/ecosystem";
import { colorForOrganizationKey, colorForPillar } from "../../lib/colors";
import { DRAWER_LAYOUT_CONFIG } from "../../lib/ecosystemConfig";
import { useTranslation, translatePillar, translateActorGroup } from "../../lib/i18n";
import { classifyCityScope } from "../../lib/domUtils";
import { getActorGroup } from "../../lib/actorGroups";
import { SlideOverDrawer } from "../common/SlideOverDrawer";
import {
  AltArrowDownBoldIcon,
  BuildingsBoldIcon,
  CloseCircleBoldIcon,
  MagnifierBoldIcon,
  MapPointBoldIcon,
  SquareArrowRightUpBoldIcon,
} from "../icons";

export interface ExternalOrganizationsDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  externalOrgs: Organization[];
  onSelectOrganization: (org: Organization) => void;
  theme?: "light" | "dark";
  colorMode?: "pillar" | "actorGroup";
  activeView?: string;
}

export const ExternalOrganizationsDrawer: React.FC<ExternalOrganizationsDrawerProps> = React.memo(({
  isOpen,
  onClose,
  externalOrgs,
  onSelectOrganization,
  theme = "light",
  colorMode = "pillar",
  activeView = "map",
}) => {
  const { t } = useTranslation();
  const [searchQuery, setSearchQuery] = useState("");
  const deferredSearchQuery = useDeferredValue(searchQuery);
  const [selectedPillar, setSelectedPillar] = useState<string | null>(null);
  const [selectedScope, setSelectedScope] = useState<"all" | "landelijk" | "internationaal">("all");
  const [expandedPillars, setExpandedPillars] = useState<Set<string> | null>(null);
  const [perPillarLimits, setPerPillarLimits] = useState<Record<string, number>>({});

  const hasDoubleTopHeader =
    !activeView || activeView === "map" || activeView === "network" || activeView === "matchmaker";
  const topOffset = hasDoubleTopHeader
    ? DRAWER_LAYOUT_CONFIG.topOffsets.withExplorerBar
    : DRAWER_LAYOUT_CONFIG.topOffsets.default;

  // Filter organizations by search, pillar, and scope
  const filteredOrgs = useMemo(() => {
    const q = deferredSearchQuery.trim().toLowerCase();
    return externalOrgs.filter((org) => {
      const scope = classifyCityScope(org.location?.city || org.city);
      if (selectedScope !== "all" && scope !== selectedScope) return false;
      if (selectedPillar && org.pillar !== selectedPillar) return false;
      if (!q) return true;

      const matchName = org.name.toLowerCase().includes(q);
      const matchCity = org.location?.city?.toLowerCase().includes(q) || org.city?.toLowerCase().includes(q) || false;
      const matchPillar = org.pillar?.toLowerCase().includes(q) || false;
      const matchDesc = org.description?.toLowerCase().includes(q) || false;
      return matchName || matchCity || matchPillar || matchDesc;
    });
  }, [externalOrgs, deferredSearchQuery, selectedPillar, selectedScope]);

  // Group filtered organizations by pillar
  const groupedByPillar = useMemo(() => {
    const map = new Map<string, Organization[]>();
    for (const org of filteredOrgs) {
      const p = org.pillar || "Overig";
      const list = map.get(p) || [];
      list.push(org);
      map.set(p, list);
    }
    const entries = Array.from(map.entries()).sort((a, b) => b[1].length - a[1].length);
    for (const [, list] of entries) {
      list.sort((a, b) => (b.fteMin || 0) - (a.fteMin || 0) || a.name.localeCompare(b.name));
    }
    return entries;
  }, [filteredOrgs]);

  // Pillar counts across ALL external orgs
  const pillarCounts = useMemo(() => {
    const counts = new Map<string, number>();
    for (const org of externalOrgs) {
      const p = org.pillar || "Overig";
      counts.set(p, (counts.get(p) ?? 0) + 1);
    }
    return counts;
  }, [externalOrgs]);

  // Scope counts
  const scopeCounts = useMemo(() => {
    let nl = 0;
    let int = 0;
    for (const org of externalOrgs) {
      const scope = classifyCityScope(org.location?.city || org.city);
      if (scope === "internationaal") int++;
      else nl++;
    }
    return { all: externalOrgs.length, nl, int };
  }, [externalOrgs]);

  // Available pillars sorted by count
  const sortedPillars = useMemo(() => {
    return Array.from(pillarCounts.keys()).sort(
      (a, b) => (pillarCounts.get(b) ?? 0) - (pillarCounts.get(a) ?? 0)
    );
  }, [pillarCounts]);

  const togglePillarExpand = (pillar: string, idx: number) => {
    setExpandedPillars((prev) => {
      const next = new Set(prev ?? (groupedByPillar[0] ? [groupedByPillar[0][0]] : []));
      if (next.has(pillar) || (prev === null && idx === 0)) {
        next.delete(pillar);
      } else {
        next.add(pillar);
      }
      return next;
    });
  };

  if (!isOpen) return null;

  const isSearching = deferredSearchQuery.trim().length > 0 || selectedPillar !== null || selectedScope !== "all";

  return (
    <SlideOverDrawer
      ariaLabel={t("externalDrawerTitle")}
      extraAsideClasses="select-none"
      headerHeightClass="h-14"
      headerLeft={
        <>
          <div className="h-8 w-8 rounded-full bg-[#021c4d]/10 dark:bg-sain-glow/15 border border-[#021c4d]/15 dark:border-sain-glow/25 flex items-center justify-center shrink-0">
            <BuildingsBoldIcon className="h-4 w-4 text-[#021c4d] dark:text-sain-glow" />
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <h2 className="font-heading font-semibold text-sm sm:text-base text-sain-navy dark:text-white truncate">
                {t("externalDrawerTitle")}
              </h2>
              <span className="rounded-full bg-black/5 dark:bg-white/10 px-2 py-0.5 text-[10.5px] font-bold text-slate-700 dark:text-slate-300 tabular-nums">
                {externalOrgs.length.toLocaleString()}
              </span>
            </div>
            <p className="text-[10.5px] text-slate-500 dark:text-slate-400 truncate">
              {t("externalDrawerSubtitle")}
            </p>
          </div>
        </>
      }
      onClose={onClose}
      topClass={topOffset}
      widthClass={DRAWER_LAYOUT_CONFIG.widths.standard}
      zIndexClass={DRAWER_LAYOUT_CONFIG.zIndex.company}
    >
      {/* Scope Selector, Zoekbalk & Sector Tabs */}
      <div className="p-3.5 border-b border-black/[0.07] dark:border-white/10 space-y-2.5 bg-white/35 dark:bg-white/[0.03] shrink-0">
        {/* Scope Pill Switcher */}
        <div className="flex items-center gap-1.5 p-1 rounded-xl bg-black/[0.04] dark:bg-white/[0.05] border border-black/[0.04] dark:border-white/[0.06]">
          <button
            className={`flex-1 py-1 px-2 rounded-lg text-[11px] font-semibold transition-all cursor-pointer text-center ${
              selectedScope === "all"
                ? "bg-[#021c4d] dark:bg-[#25427a] text-white shadow-2xs"
                : "text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white"
            }`}
            onClick={() => setSelectedScope("all")}
            type="button"
          >
            {t("allLabel")} ({scopeCounts.all})
          </button>
          <button
            className={`flex-1 py-1 px-2 rounded-lg text-[11px] font-semibold transition-all cursor-pointer text-center ${
              selectedScope === "landelijk"
                ? "bg-[#021c4d] dark:bg-[#25427a] text-white shadow-2xs"
                : "text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white"
            }`}
            onClick={() => setSelectedScope("landelijk")}
            type="button"
          >
            {t("nationwideBadge")} ({scopeCounts.nl})
          </button>
          <button
            className={`flex-1 py-1 px-2 rounded-lg text-[11px] font-semibold transition-all cursor-pointer text-center ${
              selectedScope === "internationaal"
                ? "bg-[#021c4d] dark:bg-[#25427a] text-white shadow-2xs"
                : "text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white"
            }`}
            onClick={() => setSelectedScope("internationaal")}
            type="button"
          >
            {t("internationalLabel")} ({scopeCounts.int})
          </button>
        </div>

        {/* Zoekbalk */}
        <div className="relative">
          <MagnifierBoldIcon className="absolute left-3 top-2.5 h-3.5 w-3.5 text-slate-400" />
          <input
            className="w-full rounded-full border border-black/10 dark:border-white/[0.12] bg-white/75 dark:bg-white/[0.06] py-1.5 pl-8 pr-3 text-xs text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none focus:ring-1 focus:ring-sain-orange dark:focus:ring-sain-glow"
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Zoek op bedrijf, vestigingsplaats of sector..."
            type="text"
            value={searchQuery}
          />
          {searchQuery && (
            <button
              className="absolute right-2.5 top-2.5 text-slate-400 hover:text-slate-600 dark:hover:text-white cursor-pointer"
              onClick={() => setSearchQuery("")}
              type="button"
            >
              <CloseCircleBoldIcon className="h-3.5 w-3.5" />
            </button>
          )}
        </div>

        {/* Horizontaal scrollbare sector filters */}
        <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar py-0.5">
          <button
            className={`h-6 px-2.5 rounded-full text-[10.5px] font-semibold whitespace-nowrap transition-colors cursor-pointer shrink-0 ${
              selectedPillar === null
                ? "bg-[#021c4d] dark:bg-[#25427a] text-white shadow-2xs"
                : "bg-black/[0.05] dark:bg-white/[0.06] text-slate-600 dark:text-slate-300 hover:bg-black/10 dark:hover:bg-white/[0.12]"
            }`}
            onClick={() => setSelectedPillar(null)}
            type="button"
          >
            Alle sectoren ({externalOrgs.length})
          </button>
          {sortedPillars.map((p) => {
            const count = pillarCounts.get(p) ?? 0;
            const pColor = colorForPillar(p, theme);
            const isSelected = selectedPillar === p;
            return (
              <button
                key={p}
                className={`h-6 px-2.5 rounded-full text-[10.5px] font-semibold whitespace-nowrap transition-colors cursor-pointer flex items-center gap-1.5 shrink-0 ${
                  isSelected
                    ? "bg-[#021c4d] dark:bg-[#25427a] text-white shadow-2xs"
                    : "bg-black/[0.05] dark:bg-white/[0.06] text-slate-600 dark:text-slate-300 hover:bg-black/10 dark:hover:bg-white/[0.12]"
                }`}
                onClick={() => setSelectedPillar(isSelected ? null : p)}
                type="button"
              >
                <span className="h-1.5 w-1.5 rounded-full" style={{ backgroundColor: pColor }} />
                <span>{translatePillar(p, t)}</span>
                <span className="opacity-70 text-[9.5px]">({count})</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Gesorteerde Sectoren & Bedrijvenlijst */}
      <div className="flex-1 overflow-y-auto p-3.5 space-y-3">
        {groupedByPillar.length === 0 ? (
          <div className="py-12 text-center text-xs text-slate-400">
            Geen externe bedrijven gevonden voor deze zoekopdracht.
          </div>
        ) : (
          groupedByPillar.map(([pillar, orgs], idx) => {
            const pColor = colorForPillar(pillar, theme);
            const isExpanded =
              isSearching || (expandedPillars === null ? idx === 0 : expandedPillars.has(pillar));
            const limit = perPillarLimits[pillar] ?? 30;
            const visibleList = orgs.slice(0, limit);

            return (
              <div
                key={pillar}
                className="rounded-2xl liquid-glass-tile overflow-hidden"
              >
                {/* Sector Header Toggle */}
                <button
                  className="w-full px-3.5 py-2.5 flex items-center justify-between bg-white/30 dark:bg-white/[0.03] hover:bg-white/55 dark:hover:bg-white/[0.07] transition-colors cursor-pointer text-left"
                  onClick={() => togglePillarExpand(pillar, idx)}
                  type="button"
                >
                  <div className="flex items-center gap-2 min-w-0">
                    <span
                      className="h-2.5 w-2.5 rounded-full shrink-0 shadow-2xs"
                      style={{ backgroundColor: pColor }}
                    />
                    <span className="font-ui font-semibold text-xs text-slate-900 dark:text-white truncate">
                      {translatePillar(pillar, t)}
                    </span>
                    <span className="rounded-full bg-black/5 dark:bg-white/10 px-1.5 py-0.5 text-[10px] font-semibold text-slate-600 dark:text-slate-300 tabular-nums">
                      {orgs.length}
                    </span>
                  </div>

                  <AltArrowDownBoldIcon
                    className={`h-3.5 w-3.5 text-neutral-400 transition-transform duration-200 shrink-0 ${
                      isExpanded ? "rotate-180" : ""
                    }`}
                  />
                </button>

                {/* Companies List */}
                {isExpanded && (
                  <div className="divide-y divide-black/[0.05] dark:divide-white/[0.06] max-h-80 overflow-y-auto">
                    {visibleList.map((org) => {
                      const scope = classifyCityScope(org.location?.city || org.city);
                      const displayCity = org.location?.city || org.city || "Outside the Netherlands";
                      const actorGroup = getActorGroup(org);

                      return (
                        <div
                          key={org.id}
                          className="px-3.5 py-2.5 hover:bg-black/[0.04] dark:hover:bg-white/[0.06] transition-colors flex items-center justify-between gap-2.5 group cursor-pointer"
                          onClick={() => onSelectOrganization(org)}
                          role="button"
                          tabIndex={0}
                        >
                          <div className="min-w-0 flex-1">
                            <div className="flex items-center gap-1.5 flex-wrap">
                              <span className="text-xs font-semibold text-slate-900 dark:text-white truncate group-hover:text-sain-navy dark:group-hover:text-sain-glow transition-colors">
                                {org.name}
                              </span>
                              <span className="rounded-full bg-black/5 dark:bg-white/10 px-1.5 py-0.5 text-[9.5px] font-medium text-slate-600 dark:text-slate-300">
                                {scope === "internationaal" ? t("internationalLabel") : t("nationwideBadge")}
                              </span>
                            </div>

                            <div className="flex items-center gap-2 mt-1 text-[11px] text-slate-500 dark:text-slate-400">
                              <span className="flex items-center gap-1 truncate max-w-[190px]">
                                <MapPointBoldIcon className="h-3 w-3 shrink-0 text-slate-400" />
                                <span className="truncate">{displayCity}</span>
                              </span>
                              <span>&bull;</span>
                              <span className="truncate">{translateActorGroup(actorGroup, t)}</span>
                              {(org.totalEmployees || org.totalEmployeesGlobal || org.fteMin) ? (
                                <>
                                  <span>&bull;</span>
                                  <span className="tabular-nums">{org.totalEmployees || org.totalEmployeesGlobal || org.fteMin} medew.</span>
                                </>
                              ) : null}
                            </div>
                          </div>

                          <div className="shrink-0 flex items-center gap-1.5">
                            <span
                              className="h-2 w-2 rounded-full"
                              style={{
                                backgroundColor: colorForOrganizationKey(
                                  colorMode === "actorGroup" ? actorGroup : org.pillar,
                                  colorMode,
                                  theme
                                ),
                              }}
                              title={translatePillar(org.pillar, t)}
                            />
                            <SquareArrowRightUpBoldIcon className="h-3.5 w-3.5 text-slate-300 group-hover:text-sain-navy dark:group-hover:text-sain-glow transition-colors" />
                          </div>
                        </div>
                      );
                    })}

                    {/* Show more button if sector has many companies */}
                    {visibleList.length < orgs.length && (
                      <div className="p-2 text-center bg-black/[0.02] dark:bg-white/[0.02]">
                        <button
                          className="text-[11px] font-semibold text-[#021c4d] dark:text-sain-glow hover:underline cursor-pointer"
                          onClick={(e) => {
                            e.stopPropagation();
                            setPerPillarLimits((prev) => ({
                              ...prev,
                              [pillar]: (prev[pillar] ?? 30) + 30,
                            }));
                          }}
                          type="button"
                        >
                          Toon nog 30 van {orgs.length - visibleList.length} bedrijven...
                        </button>
                      </div>
                    )}
                  </div>
                )}
              </div>
            );
          })
        )}
      </div>
    </SlideOverDrawer>
  );
});

ExternalOrganizationsDrawer.displayName = "ExternalOrganizationsDrawer";
