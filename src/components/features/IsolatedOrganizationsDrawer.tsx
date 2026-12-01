import React, { useMemo, useState, useDeferredValue } from "react";
import type { Organization } from "../../types/ecosystem";
import { colorForPillar } from "../../lib/colors";
import { DRAWER_LAYOUT_CONFIG } from "../../lib/ecosystemConfig";
import { useTranslation, translatePillar } from "../../lib/i18n";
import { SlideOverDrawer } from "../common/SlideOverDrawer";
import {
  AltArrowDownBoldIcon,
  BuildingsBoldIcon,
  CloseCircleBoldIcon,
  MagnifierBoldIcon,
  MapPointBoldIcon,
  SquareArrowRightUpBoldIcon,
  UsersGroupRoundedBoldIcon,
} from "../icons";

export interface IsolatedOrganizationsDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  isolatedOrgs: Organization[];
  onSelectOrganization: (org: Organization) => void;
  theme?: "light" | "dark";
}

export const IsolatedOrganizationsDrawer: React.FC<IsolatedOrganizationsDrawerProps> = React.memo(({
  isOpen,
  onClose,
  isolatedOrgs,
  onSelectOrganization,
}) => {
  const { t } = useTranslation();
  const [searchQuery, setSearchQuery] = useState("");
  const deferredSearchQuery = useDeferredValue(searchQuery);
  const [selectedPillar, setSelectedPillar] = useState<string | null>(null);
  const [expandedPillars, setExpandedPillars] = useState<Set<string> | null>(null);
  const [perPillarLimits, setPerPillarLimits] = useState<Record<string, number>>({});

  // Filter isolated organizations by text search and selected pillar
  const filteredOrgs = useMemo(() => {
    const q = deferredSearchQuery.trim().toLowerCase();
    return isolatedOrgs.filter((org) => {
      if (selectedPillar && org.pillar !== selectedPillar) return false;
      if (!q) return true;
      const matchName = org.name.toLowerCase().includes(q);
      const matchCity = org.location?.city?.toLowerCase().includes(q) || false;
      const matchPillar = org.pillar?.toLowerCase().includes(q) || false;
      return matchName || matchCity || matchPillar;
    });
  }, [isolatedOrgs, deferredSearchQuery, selectedPillar]);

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

  // Pillar counts for the filter chips across ALL isolated orgs
  const pillarCounts = useMemo(() => {
    const counts = new Map<string, number>();
    for (const org of isolatedOrgs) {
      const p = org.pillar || "Overig";
      counts.set(p, (counts.get(p) ?? 0) + 1);
    }
    return counts;
  }, [isolatedOrgs]);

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

  const isSearching = deferredSearchQuery.trim().length > 0 || selectedPillar !== null;

  return (
    <SlideOverDrawer
      ariaLabel={t("isolatedOrgsTitle")}
      extraAsideClasses="select-none"
      headerHeightClass="h-16"
      headerLeft={
        <>
          <div className="h-9 w-9 rounded-full bg-sky-100 dark:bg-sky-950/70 border border-sky-300 dark:border-sky-700/50 flex items-center justify-center shrink-0">
            <BuildingsBoldIcon className="h-4 w-4 text-sky-600 dark:text-sky-400" />
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <h2 className="font-heading font-semibold text-sm sm:text-base text-sain-navy dark:text-white truncate">
                {t("isolatedOrgsTitle")}
              </h2>
              <span className="rounded-full bg-sky-100 dark:bg-sky-950 px-2 py-0.5 text-[10.5px] font-bold text-sky-700 dark:text-sky-300 tabular-nums">
                {isolatedOrgs.length.toLocaleString()}
              </span>
            </div>
            <p className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
              {t("isolatedOrgsSubtitle")}
            </p>
          </div>
        </>
      }
      onClose={onClose}
      topClass={DRAWER_LAYOUT_CONFIG.topOffsets.isolated}
      widthClass={DRAWER_LAYOUT_CONFIG.widths.isolated}
      zIndexClass={DRAWER_LAYOUT_CONFIG.zIndex.isolated}
    >

      {/* 2. Zoekbalk & Sector Tabs */}
      <div className="p-3.5 border-b border-black/[0.06] dark:border-white/10 space-y-2.5 bg-white/25 dark:bg-white/[0.03] shrink-0">
        {/* Zoekbalk */}
        <div className="relative">
          <MagnifierBoldIcon className="absolute left-3 top-2.5 h-3.5 w-3.5 text-slate-400" />
          <input
            className="w-full rounded-full border border-black/10 dark:border-white/[0.12] bg-white/75 dark:bg-white/[0.06] py-1.5 pl-8 pr-3 text-xs text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none focus:ring-1 focus:ring-sain-orange dark:focus:ring-sain-glow"
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder={t("searchOrgOrCity")}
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
            Alle ({isolatedOrgs.length})
          </button>
          {sortedPillars.map((p) => {
            const count = pillarCounts.get(p) ?? 0;
            const pColor = colorForPillar(p);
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

      {/* 3. Gesorteerde Sectoren & Bedrijvenlijst */}
      <div className="flex-1 overflow-y-auto p-3.5 space-y-3">
        {groupedByPillar.length === 0 ? (
          <div className="py-12 text-center text-xs text-slate-400">
            Geen losse bedrijven gevonden voor deze zoekopdracht.
          </div>
        ) : (
          groupedByPillar.map(([pillar, orgs], idx) => {
            const pColor = colorForPillar(pillar);
            const isExpanded =
              isSearching || (expandedPillars === null ? idx === 0 : expandedPillars.has(pillar));
            const limit = perPillarLimits[pillar] ?? 25;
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

                {/* Companies List (paginated per sector for 60/120Hz responsiveness) */}
                {isExpanded && (
                  <div className="divide-y divide-black/[0.05] dark:divide-white/[0.06] max-h-72 overflow-y-auto">
                    {visibleList.map((org) => {
                      const fte = org.fteMin || 0;
                      return (
                        <button
                          key={org.id}
                          className="w-full px-3.5 py-2 flex items-center justify-between text-left hover:bg-black/[0.03] dark:hover:bg-white/[0.06] transition-colors cursor-pointer group"
                          onClick={() => {
                            onSelectOrganization(org);
                          }}
                          type="button"
                        >
                          <div className="min-w-0 pr-2">
                            <div className="text-xs font-semibold text-slate-800 dark:text-slate-100 group-hover:text-sain-orange dark:group-hover:text-sain-glow transition-colors truncate">
                              {org.name}
                            </div>
                            <div className="flex items-center gap-2 mt-0.5 text-[10.5px] text-slate-500 dark:text-slate-400">
                              {org.location?.city && (
                                <span className="flex items-center gap-1">
                                  <MapPointBoldIcon className="h-3 w-3" />
                                  <span>{org.location.city}</span>
                                </span>
                              )}
                              {fte > 0 && (
                                <span className="flex items-center gap-1">
                                  <UsersGroupRoundedBoldIcon className="h-3 w-3" />
                                  <span>{fte} FTE</span>
                                </span>
                              )}
                            </div>
                          </div>

                          <div className="shrink-0 flex items-center gap-1 text-[11px] font-semibold text-sky-600 dark:text-sky-400 opacity-0 group-hover:opacity-100 transition-opacity">
                            <span>Details</span>
                            <SquareArrowRightUpBoldIcon className="h-3 w-3" />
                          </div>
                        </button>
                      );
                    })}
                    {visibleList.length < orgs.length && (
                      <div className="p-2.5 text-center bg-black/[0.02] dark:bg-white/[0.02]">
                        <button
                          type="button"
                          onClick={() =>
                            setPerPillarLimits((prev) => ({ ...prev, [pillar]: limit + 40 }))
                          }
                          className="px-3 py-1 rounded-xl bg-black/[0.05] dark:bg-white/10 hover:bg-black/10 dark:hover:bg-white/[0.16] text-[11px] font-semibold text-slate-700 dark:text-slate-200 transition-colors cursor-pointer"
                        >
                          + Toon meer ({orgs.length - visibleList.length} overig)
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

      {/* 4. Footer Note */}
      <div className="p-3 border-t border-black/[0.06] dark:border-white/10 bg-white/25 dark:bg-white/[0.03] text-[10.5px] text-slate-500 dark:text-slate-400 flex items-center justify-between">
        <span>{t("tooltipClickForProfile")}</span>
        <span className="font-semibold text-sain-navy dark:text-sky-400">{filteredOrgs.length} getoond</span>
      </div>
    </SlideOverDrawer>
  );
});
IsolatedOrganizationsDrawer.displayName = "IsolatedOrganizationsDrawer";
