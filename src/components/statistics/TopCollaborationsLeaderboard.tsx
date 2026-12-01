import React, { useState, useMemo } from "react";
import type { TopCollaborationsData, CollaborationLeaderboardItem, Organization } from "../../types/ecosystem";
import { colorForPillar } from "../../lib/colors";
import { CHART_TOKENS, resolveChartColor, type ChartTheme } from "@/lib/chartTokens";
import { useTranslation, translatePillar } from "../../lib/i18n";
import { buildOrgLookupMaps, resolveCanonicalOrganization, type OrgLookupMaps } from "../../lib/orgResolver";
import { CategoryBar } from "@/components/charts";
import { CompanyLogo } from "../common/CompanyLogo";
import { SUBTYPE_LABELS, getSubtypeLabel } from "../../lib/aiSafety";
import {
  AltArrowDownBoldIcon,
  ArrowRightBoldIcon,
  MapPointBoldIcon,
} from "../icons";

interface TopCollaborationsLeaderboardProps {
  data?: TopCollaborationsData;
  searchQuery?: string;
  allOrganizations?: Organization[];
  onSelectOrganization?: (org: Organization) => void;
  theme?: ChartTheme;
}

function getDisplayOrganization(item: CollaborationLeaderboardItem, orgLookup: OrgLookupMaps): Organization {
  const inferredType =
    item.type.includes("Toegepast Onderzoek") ||
    item.type.includes("RTO") ||
    item.type.includes("Kennis") ||
    item.type.includes("Universiteit")
      ? "research"
      : item.type.includes("Ministerie") || item.type.includes("Overheid")
      ? "government"
      : "corporate";

  return resolveCanonicalOrganization(
    {
      matchedOrgId: item.matchedOrgId,
      id: item.matchedOrgId || `ORG-COLLAB-${item.rank}`,
      name: item.name,
      displayName: item.displayName,
    },
    orgLookup,
    {
      type: inferredType,
      pillar: item.pillar || "FieldBuilding",
      phase: "mature",
      city: item.location.split("/")[0].trim(),
      country: item.country,
      description: item.focus
        ? `${item.focus} (${item.totalCollaborations} collaborations in the network${item.projects ? ` — e.g. ${item.projects}` : ""})`
        : `${item.displayName || item.name} has ${item.totalCollaborations} collaborations in the Dutch AI-safety network.`,
      zhPartnerConnections: item.zhPartnerConnections,
    },
  );
}

interface PartnerSegment {
  key: string;
  label: string;
  partnerOrgId?: string;
  count: number;
  pct: number;
  color: string;
  isOther: boolean;
}

export const TopCollaborationsLeaderboard: React.FC<TopCollaborationsLeaderboardProps> = ({
  data,
  searchQuery = "",
  allOrganizations = [],
  onSelectOrganization,
  theme = "light",
}) => {
  const { t } = useTranslation();

  const orgLookup = useMemo(() => buildOrgLookupMaps(allOrganizations), [allOrganizations]);

  const items = data?.items || [];
  const [visibleCount, setVisibleCount] = useState<number>(25);

  const filteredItems = useMemo(() => {
    if (!searchQuery.trim()) return items;
    const q = searchQuery.toLowerCase().trim();
    return items.filter(
      (item) =>
        item.name.toLowerCase().includes(q) ||
        (item.displayName || "").toLowerCase().includes(q) ||
        item.location.toLowerCase().includes(q) ||
        item.type.toLowerCase().includes(q) ||
        (item.focus && item.focus.toLowerCase().includes(q)) ||
        (item.zhPartners && item.zhPartners.toLowerCase().includes(q))
    );
  }, [items, searchQuery]);

  const visibleItems = useMemo(() => {
    return filteredItems.slice(0, visibleCount);
  }, [filteredItems, visibleCount]);

  if (!data || items.length === 0) {
    return (
      <div className="rounded-2xl liquid-surface p-8 text-center text-slate-500 dark:text-slate-400 font-ui text-sm">
        {t("noResults")}
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {/* Organization Cards List: Exact layout, dimensions, typography and styling as other 3 leaderboards */}
      <div className="grid gap-3.5">
        {visibleItems.map((item) => {
          const displayOrg = getDisplayOrganization(item, orgLookup);
          const pillarColor = colorForPillar(item.pillar || displayOrg.pillar);
          const displayPillar = translatePillar(item.pillar || displayOrg.pillar, t);

          const isFraunhofer = item.name.toUpperCase().includes("FRAUNHOFER");
          const isTop3 = item.rank <= 3;

          const rankColor =
            item.rank === 1
              ? "bg-[#ff8a5c] text-neutral-900 border-[#ff8a5c]/60 shadow-amber-300/40"
              : item.rank === 2
              ? "bg-slate-200 text-slate-800 border-slate-300 dark:bg-slate-300 dark:text-slate-900"
              : item.rank === 3
              ? "bg-[#d97706] text-white border-amber-600/60"
              : isFraunhofer
              ? "bg-[#021c4d] text-white border-white/20 dark:bg-amber-400 dark:text-neutral-900 shadow-md ring-2 ring-amber-400/40"
              : "bg-black/5 dark:bg-white/10 text-slate-600 dark:text-slate-300 border-transparent";

          const top4 = (item.zhPartnerConnections || [])
            .slice(0, 4)
            .filter((p) => (p.projectCount || 0) > 0);
          const top4Sum = top4.reduce((acc, p) => acc + p.projectCount, 0);
          const totalCol = Math.max(1, item.totalCollaborations || top4Sum);
          const otherCount = Math.max(0, item.totalCollaborations - top4Sum);
          const otherPartnerCount = Math.max(0, item.uniqueEdges - top4.length);
          const top4Pct = Math.round((top4Sum / totalCol) * 1000) / 10;
          const otherPct = Math.round((otherCount / totalCol) * 1000) / 10;

          const segments: PartnerSegment[] = top4.map((p, idx) => ({
            key: `${p.partnerName}-${idx}`,
            label: p.partnerName,
            partnerOrgId: p.partnerOrgId,
            count: p.projectCount,
            pct: Math.round((p.projectCount / totalCol) * 1000) / 10,
            color: resolveChartColor(CHART_TOKENS.partnerSegments[idx], theme),
            isOther: false,
          }));

          if (otherCount > 0) {
            segments.push({
              key: "overig",
              label: t("otherPartners"),
              count: otherCount,
              pct: otherPct,
              color: resolveChartColor(CHART_TOKENS.partnerSegments[4], theme),
              isOther: true,
            });
          }

          return (
            <div
              key={item.rank}
              onClick={() => onSelectOrganization?.(displayOrg)}
              title={t("tooltipClickForProfile")}
              className={`flex flex-col gap-3 rounded-2xl liquid-surface p-5 transition-[border-color,box-shadow,background-color] duration-200 ease-apple hover:border-[#021c4d]/30 dark:hover:border-white/[0.15] hover:shadow-md cursor-pointer group/card ${
                isFraunhofer
                  ? "border-amber-400/40 ring-1 ring-amber-400/20"
                  : isTop3
                  ? "border-[#021c4d]/20 dark:border-white/[0.15]"
                  : ""
              }`}
            >
              {/* Card Header Row */}
              <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                <div className="flex min-w-0 items-center gap-3">
                  {/* Rank Badge */}
                  <div
                    className={`h-9 w-9 shrink-0 rounded-xl border flex items-center justify-center font-heading font-bold text-xs shadow-2xs ${rankColor}`}
                  >
                    #{item.rank}
                  </div>

                  {/* Company Logo / Avatar */}
                  <CompanyLogo org={displayOrg} size="md" />

                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <h3
                        className="font-ui font-semibold text-sm sm:text-base tracking-tight text-[#021c4d] dark:text-white group-hover/card:text-[#0284c7] dark:group-hover/card:text-amber-300 transition-colors truncate max-w-full sm:max-w-md"
                        data-full-text={item.name}
                      >
                        {item.displayName || item.name}
                      </h3>
                      {isFraunhofer && (
                        <span className="rounded-full bg-amber-500/10 border border-amber-500/30 px-2.5 py-0.5 text-[10px] font-ui font-bold text-amber-700 dark:text-amber-300 flex items-center gap-1">
                          <span>🇪🇺</span>
                          <span>{t("internationalPartnersLabel")}</span>
                        </span>
                      )}
                      <span
                        className="rounded-full px-2.5 py-0.5 text-[10px] font-ui font-semibold text-white"
                        style={{ backgroundColor: pillarColor }}
                      >
                        {displayPillar}
                      </span>
                      <span className="rounded-full bg-black/5 dark:bg-[#2e313a] dark:border dark:border-white/[0.06] px-2 py-0.5 text-[10px] font-ui font-semibold text-slate-600 dark:text-slate-300">
                        {SUBTYPE_LABELS[item.type] ? getSubtypeLabel({ subtype: item.type, type: "research" } as any, t) : item.type}
                      </span>
                      {item.country && item.country !== "Nederland" && item.country !== "Netherlands" && (
                        <span className="rounded-full bg-black/5 dark:bg-[#2e313a] dark:border dark:border-white/[0.06] px-2 py-0.5 text-[10px] font-ui font-semibold text-slate-600 dark:text-slate-300 flex items-center gap-1">
                          <span>{item.countryFlag}</span>
                          <span>{item.country}</span>
                        </span>
                      )}
                    </div>

                    {/* Formal name subtitle if different from display name */}
                    {item.displayName && item.displayName !== item.name && (
                      <p className="mt-0.5 text-[11px] text-slate-400 dark:text-slate-500 truncate max-w-lg">
                        {item.name}
                      </p>
                    )}

                    <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-slate-400 font-medium mt-1">
                      <div className="flex items-center gap-1 text-slate-700 dark:text-slate-200 select-none tabular-nums text-xs">
                        <span className="text-blue-600 dark:text-blue-400">🔗</span>
                        <span className="font-semibold text-[11px]">
                          {item.uniqueEdges.toLocaleString()} partners
                        </span>
                      </div>
                      <span>•</span>
                      <span className="tabular-nums">
                        ⚡ <span className="font-semibold text-slate-700 dark:text-slate-200">{item.strongCollaborations.toLocaleString()}</span> {t("strongTiesLabel")}
                      </span>
                      <span>•</span>
                      <span className="tabular-nums font-medium text-slate-600 dark:text-slate-300">
                        {(item.networkShare * 100).toFixed(1)}% {t("networkShareLabel")}
                      </span>
                      <span>•</span>
                      <span className="flex items-center gap-1">
                        <MapPointBoldIcon className="h-3 w-3 text-slate-400" />
                        <span>{item.location}</span>
                      </span>
                    </div>
                  </div>
                </div>

                {/* Right Column: Score Badge & View Details Action */}
                <div className="flex items-center gap-3 shrink-0 self-start sm:self-auto">
                  <span className="rounded-full bg-blue-500/10 border border-blue-500/20 px-3 py-1 font-ui font-semibold text-xs tabular-nums text-blue-700 dark:text-blue-400">
                    {item.totalCollaborations.toLocaleString()} {item.totalCollaborations === 1 ? t("collaborationSingleLabel") : t("collaborationsLabel")}
                  </span>
                  <button
                    className="flex items-center gap-1.5 rounded-xl border border-[#021c4d]/20 dark:border-white/10 bg-neutral-100 hover:bg-[#021c4d] hover:text-white dark:bg-[#2e313a] dark:hover:bg-[#383b46] px-3.5 py-1.5 font-ui font-semibold text-xs tracking-[0.01em] text-[#021c4d] dark:text-white transition-colors cursor-pointer"
                    onClick={(e) => {
                      e.stopPropagation();
                      onSelectOrganization?.(displayOrg);
                    }}
                    type="button"
                  >
                    <span>{t("viewDetails")}</span>
                    <ArrowRightBoldIcon className="h-4 w-4" />
                  </button>
                </div>
              </div>

              {/* Lower Section: 5-Color Gradient Bar for top 4 partners + other */}
              <div className="pt-1.5">
                <div className="mb-1.5 flex flex-wrap items-center justify-between gap-2 text-xs font-semibold">
                  <span className="font-ui font-semibold text-[11px] uppercase tracking-wider text-neutral-500 dark:text-neutral-400">
                    {t("partnersDistribution")}
                  </span>
                  <span className="font-ui font-semibold text-xs tabular-nums">
                    {top4Sum > 0 && (
                      <span className="text-[#021c4d] dark:text-sky-300 font-bold">
                        Top 4: {top4.reduce((a, b) => a + b.projectCount, 0).toLocaleString()}x ({top4Pct}%)
                      </span>
                    )}
                    {top4Sum > 0 && otherCount > 0 && (
                      <span className="mx-1.5 text-slate-400">•</span>
                    )}
                    {otherCount > 0 && (
                      <span className="text-slate-600 dark:text-slate-300 font-bold">
                        {t("otherPartners")}: {otherCount.toLocaleString()}x ({otherPct}%)
                      </span>
                    )}
                  </span>
                </div>

                {/* Crisp Apple Storage-style CategoryBar (2px separation, zero horizontal blur) */}
                <CategoryBar
                  segments={segments.map((seg) => ({
                    key: seg.key,
                    label: seg.label,
                    value: seg.count,
                    color: seg.color,
                  }))}
                  theme={theme}
                  tooltip={
                    <div>
                      <div className="font-bold text-slate-100 mb-1.5 text-[11px] uppercase tracking-wider">
                        {t("collaborationsPerPartner")}
                      </div>
                      <div className="flex flex-col gap-1">
                        {segments.map((seg) => (
                          <div
                            key={seg.key}
                            className="flex items-center justify-between gap-4 text-[11px]"
                          >
                            <span className="flex items-center gap-1.5 truncate max-w-[210px] text-slate-100">
                              <span
                                className="h-2 w-2 shrink-0 rounded-full border border-white/30"
                                style={{ backgroundColor: seg.color }}
                              />
                              <span className="truncate">{seg.label}</span>
                            </span>
                            <span className="shrink-0 tabular-nums font-bold text-sky-200">
                              {seg.count.toLocaleString()}x ({seg.pct}%)
                            </span>
                          </div>
                        ))}
                      </div>
                    </div>
                  }
                />

                {/* Color-coded Partner Badges (Top 4 clickable + 5th "other" badge) */}
                {segments.length > 0 && (
                  <div className="mt-2.5 flex flex-wrap items-center gap-1.5">
                    {segments.map((seg) => {
                      if (seg.isOther) {
                        return (
                          <span
                            key={seg.key}
                            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300/70 dark:border-white/10 bg-slate-100/80 dark:bg-white/[0.06] px-2.5 py-1 text-[11px] font-medium text-slate-600 dark:text-slate-300 tabular-nums"
                            title={
                              otherPartnerCount > 0
                                ? t("otherPartnersCount", { count: otherPartnerCount })
                                : t("otherPartners")
                            }
                          >
                            <span
                              className="h-2 w-2 shrink-0 rounded-full"
                              style={{ backgroundColor: seg.color }}
                            />
                            <span>
                              {t("otherPartners")}: {seg.count.toLocaleString()}x ({seg.pct}%)
                              {otherPartnerCount > 0 ? ` · ${otherPartnerCount} partners` : ""}
                            </span>
                          </span>
                        );
                      }

                      const partnerOrg = resolveCanonicalOrganization(
                        {
                          matchedOrgId: seg.partnerOrgId,
                          name: seg.label,
                          displayName: seg.label,
                        },
                        orgLookup,
                        {
                          type: "research",
                          pillar: "FieldBuilding",
                          phase: "mature",
                          city: "",
                          description: `${seg.label} is a partner in the Dutch AI-safety network.`,
                        },
                      );

                      return (
                        <button
                          key={seg.key}
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            onSelectOrganization?.(partnerOrg);
                          }}
                          className="inline-flex items-center gap-1.5 rounded-xl border border-black/10 dark:border-white/10 bg-neutral-50 hover:bg-neutral-100 dark:bg-[#2e313a]/80 dark:hover:bg-[#383b46] px-2.5 py-1 text-[11px] font-semibold text-[#021c4d] dark:text-slate-100 hover:underline cursor-pointer transition-colors tabular-nums"
                          title={seg.label}
                        >
                          <span
                            className="h-2 w-2 shrink-0 rounded-full"
                            style={{ backgroundColor: seg.color }}
                          />
                          <span className="truncate max-w-[180px]">{seg.label}</span>
                          <span className="text-slate-500 dark:text-slate-300 font-medium">
                            ({seg.count.toLocaleString()}x · {seg.pct}%)
                          </span>
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>

              {/* Optional Focus Subtitle */}
              {item.focus && (
                <div className="mt-0.5 pt-2 border-t border-black/5 dark:border-white/5 text-[11px] text-slate-500 dark:text-slate-400 truncate">
                  <span className="font-semibold text-slate-700 dark:text-slate-300">{t("focusLabel")}: </span>
                  <span className="italic">{item.focus}</span>
                </div>
              )}
            </div>
          );
        })}

        {filteredItems.length === 0 && (
          <div className="rounded-2xl liquid-surface p-8 text-center text-slate-500 dark:text-slate-400 font-ui text-sm">
            {t("noResults")} "{searchQuery}"
          </div>
        )}
      </div>

      {/* "Load more" button / pagination footer */}
      {visibleCount < filteredItems.length && (
        <div className="flex flex-col items-center justify-center pt-3 pb-2 gap-2">
          <button
            type="button"
            onClick={() => setVisibleCount((prev) => Math.min(prev + 25, filteredItems.length))}
            className="group inline-flex items-center gap-2.5 rounded-xl px-6 py-2.5 bg-[#021c4d] hover:bg-[#25427a] dark:bg-[#25427a] dark:hover:bg-[#48409e] text-white text-xs font-ui font-bold tracking-[0.01em] shadow-md hover:shadow-lg transition-[background-color,box-shadow,transform] duration-200 ease-apple cursor-pointer active:scale-[0.98]"
          >
            <span>{t("loadMoreOrganizations")} (+25)</span>
            <AltArrowDownBoldIcon className="w-3.5 h-3.5 transition-transform duration-200 group-hover:translate-y-0.5" />
          </button>
          <span className="text-[11px] font-medium text-slate-400 dark:text-slate-500">
            {visibleItems.length} / {filteredItems.length}
          </span>
        </div>
      )}

      {visibleCount >= filteredItems.length && filteredItems.length > 25 && (
        <div className="text-center pt-3 pb-1 text-xs text-slate-400 dark:text-slate-500 font-medium">
          {t("resultsCount", { count: filteredItems.length })}
        </div>
      )}
    </div>
  );
};
