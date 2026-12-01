import React from "react";
import {
  colorForOrganizationKey,
  colorForPillar,
  getPillarDisplayName,
  RELATIONSHIP_COLORS,
} from "../../lib/colors";
import { ACTOR_GROUPS } from "../../lib/actorGroups";
import {
  useTranslation,
  translateActorGroup,
  translatePillar,
  translateRelationshipType,
} from "../../lib/i18n";
import type { FilterState } from "../../lib/filters";
import type { RelationshipType } from "../../types/ecosystem";
import { SegmentedControl } from "@/components/ui/segmented-control";

export interface LegendProps {
  activeView: "map" | "network";
  colorMode: "pillar" | "actorGroup";
  filters?: FilterState;
  onFiltersChange?: (filters: FilterState) => void;
  allAvailablePillars: string[];
  pillarCounts: Map<string, number>;
  actorGroupCounts: Map<string, number>;
  theme: "light" | "dark";
  onClose?: () => void;
  onTogglePillar?: (pillar: string) => void;

  // Network-specific props
  availableRelationshipTypes?: RelationshipType[];
  relTypeCounts?: Map<string, number>;
  activeRelTypeFilter?: RelationshipType | null;
  onSelectRelTypeFilter?: (relType: RelationshipType | null) => void;
  talentBearingCount?: number;
  totalPartnersCount?: number;
}

export const Legend: React.FC<LegendProps> = React.memo(({
  activeView,
  colorMode,
  filters,
  onFiltersChange,
  allAvailablePillars,
  pillarCounts,
  actorGroupCounts,
  theme,
  onTogglePillar,
  availableRelationshipTypes = [],
  relTypeCounts,
  activeRelTypeFilter,
  onSelectRelTypeFilter,
  talentBearingCount = 0,
  totalPartnersCount = 0,
}) => {
  const { t } = useTranslation();

  return (
    <div className="space-y-3.5 text-xs select-none font-ui antialiased cursor-default">
      {/* Color Mode Switcher */}
      <div>
        <span className="font-ui font-medium text-xs text-sain-navy dark:text-neutral-100 tracking-[0.01em] block mb-1.5">
          {t("colorBy")}
        </span>
        <SegmentedControl
          ariaLabel={t("colorBy")}
          size="sm"
          layout="equal"
          variant="subtle"
          className="w-full"
          options={[
            { id: "pillar", label: t("colorPillarShort") },
            { id: "actorGroup", label: t("colorActorGroupShort") },
          ]}
          value={colorMode}
          onChange={(nextMode) => {
            if (filters && onFiltersChange) {
              onFiltersChange({ ...filters, colorMode: nextMode });
            }
          }}
        />
      </div>

      {/* Dynamic Color Categories: Actor Groups or Pillars */}
      {colorMode === "actorGroup" ? (
        <div>
          <div className="flex items-center justify-between mb-1.5">
            <span className="font-ui font-medium text-xs text-sain-navy dark:text-neutral-100 tracking-[0.01em]">
              {t("actorGroupsTitle")}
            </span>
            {Boolean(filters?.actorGroups && filters.actorGroups.length > 0) && (
              <button
                className="text-[10px] font-semibold text-sain-orange dark:text-sain-glow hover:underline cursor-pointer"
                onClick={() => {
                  if (filters && onFiltersChange) {
                    onFiltersChange({ ...filters, actorGroups: [] });
                  }
                }}
                type="button"
              >
                {t("showAll")}
              </button>
            )}
          </div>
          <div className="space-y-0.5">
            {ACTOR_GROUPS.slice()
              .sort((a, b) => (actorGroupCounts.get(b) ?? 0) - (actorGroupCounts.get(a) ?? 0))
              .map((group) => {
                const isFiltered = (filters?.actorGroups?.length ?? 0) > 0;
                const isSelected = isFiltered ? (filters?.actorGroups?.includes(group) ?? false) : false;
                const color = colorForOrganizationKey(group, "actorGroup", theme);
                const count = actorGroupCounts.get(group) ?? 0;
                return (
                  <button
                    key={group}
                    className={`w-full flex items-center justify-between px-2.5 py-1 rounded-full text-[11px] font-medium transition cursor-pointer ${
                      !isFiltered
                        ? "text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-white/5"
                        : isSelected
                          ? "bg-[#021c4d] dark:bg-[#25427a] text-white font-semibold shadow-xs border border-transparent dark:border-white/15"
                          : "text-slate-400 dark:text-slate-500 opacity-40 hover:opacity-100"
                    }`}
                    onClick={() => {
                      if (filters && onFiltersChange) {
                        const current = filters.actorGroups ?? [];
                        const next = current.includes(group)
                          ? current.filter((g) => g !== group)
                          : [...current, group];
                        onFiltersChange({
                          ...filters,
                          actorGroups: next,
                        });
                      }
                    }}
                    type="button"
                  >
                    <div className="flex items-center gap-1.5 truncate">
                      <span
                        className="h-2.5 w-2.5 rounded-full shrink-0 shadow-2xs"
                        style={{ backgroundColor: color }}
                      />
                      <span className="truncate">{translateActorGroup(group, t)}</span>
                    </div>
                    <span className={`text-[10px] shrink-0 ml-1 ${isSelected ? "text-white/80" : "text-slate-400 dark:text-slate-500"}`}>
                      {count.toLocaleString()}
                    </span>
                  </button>
                );
              })}
          </div>
        </div>
      ) : (
        /* Innovation Pillars */
        <div>
          <div className="flex items-center justify-between mb-1.5">
            <span className="font-ui font-medium text-xs text-sain-navy dark:text-neutral-100 tracking-[0.01em]">
              {t("colorPillar")}
            </span>
            {(filters?.pillars && filters.pillars.length > 0) && (
              <button
                className="text-[10px] font-semibold text-sain-orange dark:text-sain-glow hover:underline cursor-pointer"
                onClick={() => {
                  if (filters && onFiltersChange) {
                    onFiltersChange({ ...filters, pillars: [] });
                  }
                }}
                type="button"
              >
                {t("showAll")}
              </button>
            )}
          </div>
          <div className="space-y-0.5">
            {allAvailablePillars
              .slice()
              .sort((a, b) => (pillarCounts.get(b) ?? 0) - (pillarCounts.get(a) ?? 0))
              .map((pillar) => {
                const count = pillarCounts.get(pillar) ?? 0;
                const isFiltered = (filters?.pillars && filters.pillars.length > 0);
                const isSelected = isFiltered ? (filters?.pillars?.includes(pillar) ?? false) : false;
                const color = colorForPillar(pillar, theme);
                const displayName = getPillarDisplayName(pillar);
                return (
                  <button
                    key={pillar}
                    className={`w-full flex items-center justify-between px-2.5 py-1 rounded-full text-[11px] font-medium transition cursor-pointer ${
                      !isFiltered
                        ? "text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-white/5"
                        : isSelected
                          ? "bg-[#021c4d] dark:bg-[#25427a] text-white font-semibold shadow-xs border border-transparent dark:border-white/15"
                          : "text-slate-400 dark:text-slate-500 opacity-40 hover:opacity-100"
                    }`}
                    onClick={() => {
                      if (filters && onFiltersChange) {
                        const current = filters.pillars ?? [];
                        const next = current.includes(pillar)
                          ? current.filter((p) => p !== pillar)
                          : [...current, pillar];
                        onFiltersChange({ ...filters, pillars: next });
                      } else if (onTogglePillar) {
                        onTogglePillar(pillar);
                      }
                    }}
                    type="button"
                  >
                    <div className="flex items-center gap-1.5 truncate">
                      <span
                        className="h-2.5 w-2.5 rounded-full shrink-0 shadow-2xs"
                        style={{ backgroundColor: color }}
                      />
                      <span className="truncate">{translatePillar(pillar, t) || displayName}</span>
                    </div>
                    <span className={`text-[10px] shrink-0 ml-1 ${isSelected ? "text-white/80" : "text-slate-400 dark:text-slate-500"}`}>
                      {count.toLocaleString()}
                    </span>
                  </button>
                );
              })}
          </div>
        </div>
      )}

      {/* Relationship Types (rendered ONLY for activeView === 'network') */}
      {activeView === "network" && (
        <div className="mt-3 pt-3 border-t border-neutral-200 dark:border-white/10">
          <div className="flex items-center justify-between mb-1.5">
            <span className="font-ui font-medium text-xs text-sain-navy dark:text-neutral-100 tracking-[0.01em]">
              {t("relationshipTypesTitle")}
            </span>
            {(Boolean(activeRelTypeFilter) || (filters?.relationshipTypes !== undefined && filters.relationshipTypes.length > 0)) && (
              <button
                className="text-[10px] font-semibold text-sain-orange dark:text-sain-glow hover:underline cursor-pointer"
                onClick={() => {
                  if (onSelectRelTypeFilter) {
                    onSelectRelTypeFilter(null);
                  }
                  if (filters && onFiltersChange) {
                    onFiltersChange({ ...filters, relationshipTypes: undefined });
                  }
                }}
                type="button"
              >
                {t("showAll")}
              </button>
            )}
          </div>
          <div className="space-y-0.5">
            {availableRelationshipTypes
              .slice()
              .sort((a, b) => (relTypeCounts?.get(b) ?? 0) - (relTypeCounts?.get(a) ?? 0))
              .map((relType) => {
                const count = relTypeCounts?.get(relType) ?? 0;
                const isFiltered = Boolean(activeRelTypeFilter) || (filters?.relationshipTypes !== undefined && filters.relationshipTypes.length > 0);
                const isSelected = activeRelTypeFilter
                  ? activeRelTypeFilter === relType
                  : isFiltered
                    ? (filters?.relationshipTypes?.includes(relType) ?? false)
                    : false;
                const color = RELATIONSHIP_COLORS[relType] || "#2563eb";
                return (
                  <button
                    key={relType}
                    className={`w-full flex items-center justify-between px-2.5 py-1 rounded-full text-[11px] font-medium transition cursor-pointer ${
                      !isFiltered
                        ? "text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-white/5"
                        : isSelected
                          ? "bg-[#021c4d] dark:bg-[#25427a] text-white font-semibold shadow-xs border border-transparent dark:border-white/15"
                          : "text-slate-400 dark:text-slate-500 opacity-40 hover:opacity-100"
                    }`}
                    onClick={() => {
                      if (filters && onFiltersChange) {
                        const cur = filters.relationshipTypes ?? [];
                        const next = cur.includes(relType)
                          ? cur.filter((t) => t !== relType)
                          : [...cur, relType];
                        onFiltersChange({
                          ...filters,
                          relationshipTypes: next.length === 0 ? undefined : next,
                        });
                      } else if (onSelectRelTypeFilter) {
                        onSelectRelTypeFilter(isSelected ? null : relType);
                      }
                    }}
                    type="button"
                  >
                    <div className="flex items-center gap-2 truncate">
                      <span
                        className="h-1.5 w-3 rounded-full shrink-0"
                        style={{ backgroundColor: color }}
                      />
                      <span className="truncate">{translateRelationshipType(relType, t)}</span>
                    </div>
                    <span className={`text-[10px] shrink-0 ml-1 ${isSelected ? "text-white/80" : "text-slate-400 dark:text-slate-500"}`}>
                      {count.toLocaleString()}
                    </span>
                  </button>
                );
              })}
          </div>
        </div>
      )}

    </div>
  );
});
Legend.displayName = "Legend";
