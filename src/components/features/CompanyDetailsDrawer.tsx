import { IS_PUBLIC_EDITION, formatTalentCount } from "../../lib/publicEdition";
import React, { useMemo, useState, useEffect, useRef, useDeferredValue } from "react";
import {
  AltArrowDownBoldIcon,
  AltArrowUpBoldIcon,
  ArrowRightBoldIcon,
  CloseCircleBoldIcon,
  DocumentTextBoldIcon,
  MagnifierBoldIcon,
  MapPointBoldIcon,
  ShareBoldIcon,
  SquareArrowRightUpBoldIcon,
  UsersGroupRoundedBoldIcon,
} from "../icons";
import type { EcosystemData, Organization, Person, Relationship } from "../../types/ecosystem";
import { colorForPillar, getContrastTextColor } from "../../lib/colors";
import { DRAWER_LAYOUT_CONFIG } from "../../lib/ecosystemConfig";
import { useTranslation, translatePillar, translateRelationshipType } from "../../lib/i18n";
import { PersonLinkButton } from "../common/PersonLinkButton";
import { CompanyLogo } from "../common/CompanyLogo";
import { CityScopeBadge } from "../common/CityScopeBadge";
import { SlideOverDrawer } from "../common/SlideOverDrawer";
import { CompanyDossierSummaryCard } from "../common/CompanyDossierSummaryCard";
import { PersonProfileAccordionBody } from "../common/PersonProfileAccordionBody";
import { TransitionStatusBadge } from "../common/TransitionStatusBadge";
import { handleTruncationHover, formatCityName, getOrganizationMetrics } from "../../lib/domUtils";
import { buildOrgLookupMaps, getEquivalentOrgIds } from "../../lib/orgResolver";
import { generateCompanyStrategicReport } from "../../lib/companyReportEngine";
import { getCachedOrgIntelligence, loadOrgIntelligence, type OrgIntelligenceBundle } from "../../lib/orgIntelligence";
import { SegmentedControl } from "@/components/ui/segmented-control";
import { SainSymbol } from "../layout/SainLogo";
import {
  getChapterRegion,
  getChapterRegionLabel,
  getChapterStatusLabel,
  getDomainLabel,
  getSubtypeLabel,
  getTierColor,
  getTierLabel,
} from "../../lib/aiSafety";

export type DrawerTab = "overview" | "network" | "people";

interface CompanyDetailsDrawerProps {
  organization: Organization | null;
  onClose: () => void;
  fullData: EcosystemData | null;
  onSelectPartnerOrg?: (org: Organization) => void;
  onGoToNetwork?: (org: Organization) => void;
  onOpenFullReport?: (org: Organization) => void;
  initialTab?: DrawerTab;
  initialPersonId?: string | null;
  activeView?: string;
  onTabChange?: (tab: DrawerTab) => void;
}

export const CompanyDetailsDrawer: React.FC<CompanyDetailsDrawerProps> = ({
  organization,
  onClose,
  fullData,
  onSelectPartnerOrg,
  onGoToNetwork,
  onOpenFullReport,
  initialTab = "overview",
  initialPersonId = null,
  activeView,
  onTabChange,
}) => {
  const { t, language } = useTranslation();
  const [activeTab, setActiveTab] = useState<DrawerTab>(initialTab);
  const [expandedPersonId, setExpandedPersonId] = useState<string | null>(initialPersonId);
  const [personSearchQuery, setPersonSearchQuery] = useState("");
  const deferredPersonQuery = useDeferredValue(personSearchQuery);
  const [peopleVisibleCount, setPeopleVisibleCount] = useState<number>(40);
  const [expandedRelIds, setExpandedRelIds] = useState<Set<string>>(new Set());
  const [intelBundle, setIntelBundle] = useState<OrgIntelligenceBundle | null>(() => getCachedOrgIntelligence());
  const expandedPersonRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!organization || intelBundle) return;
    let active = true;
    loadOrgIntelligence().then((loaded) => {
      if (active && loaded) setIntelBundle(loaded);
    });
    return () => {
      active = false;
    };
  }, [organization, intelBundle]);

  const toggleRelExpand = (relKey: string) => {
    setExpandedRelIds((prev) => {
      const next = new Set(prev);
      if (next.has(relKey)) next.delete(relKey);
      else next.add(relKey);
      return next;
    });
  };

  // Reset person search query, pagination and expanded relationship cards when switching organizations
  useEffect(() => {
    setPersonSearchQuery("");
    setPeopleVisibleCount(40);
    setExpandedRelIds(new Set());
  }, [organization?.id]);

  useEffect(() => {
    setPeopleVisibleCount(40);
  }, [deferredPersonQuery]);

  const switchTab = (tab: DrawerTab) => {
    setActiveTab(tab);
    onTabChange?.(tab);
  };

  // Synchronize tab and expanded person when props change
  useEffect(() => {
    setActiveTab(initialTab || "overview");
    setExpandedPersonId(initialPersonId || null);
    if (initialPersonId) {
      setPersonSearchQuery("");
    }
  }, [organization?.id, initialTab, initialPersonId]);

  // Smooth scroll into view when expanding a specific person
  useEffect(() => {
    if (expandedPersonId && activeTab === "people") {
      const timer = setTimeout(() => {
        expandedPersonRef.current?.scrollIntoView({ behavior: "smooth", block: "nearest" });
      }, 120);
      return () => clearTimeout(timer);
    }
  }, [expandedPersonId, activeTab]);

  const orgLookup = useMemo(() => {
    return buildOrgLookupMaps(fullData?.organizations || []);
  }, [fullData]);

  const orgMap = orgLookup.byId;

  const peopleByOrgId = useMemo(() => {
    if (!fullData) return new Map<string, Person[]>();
    const map = new Map<string, Person[]>();
    for (let i = 0; i < fullData.people.length; i++) {
      const p = fullData.people[i];
      const list = map.get(p.currentOrgId);
      if (list) {
        list.push(p);
      } else {
        map.set(p.currentOrgId, [p]);
      }
    }
    return map;
  }, [fullData]);

  const equivalentIds = useMemo(() => {
    if (!organization || !fullData) return new Set<string>();
    return getEquivalentOrgIds(organization, fullData.organizations);
  }, [organization, fullData]);

  const affiliatedPeople = useMemo((): Person[] => {
    if (!organization) return [];
    const seen = new Set<string>();
    const combined: Person[] = [];
    for (const id of equivalentIds) {
      const list = peopleByOrgId.get(id) || [];
      for (const p of list) {
        if (!seen.has(p.id)) {
          seen.add(p.id);
          combined.push(p);
        }
      }
    }
    return combined;
  }, [organization, equivalentIds, peopleByOrgId]);

  // Auto-expand single person on people tab if none is expanded
  useEffect(() => {
    if (activeTab === "people" && affiliatedPeople.length === 1 && !expandedPersonId) {
      setExpandedPersonId(affiliatedPeople[0].id);
    }
  }, [activeTab, affiliatedPeople, expandedPersonId]);

  const filteredAffiliatedPeople = useMemo(() => {
    if (!deferredPersonQuery.trim()) return affiliatedPeople;
    const q = deferredPersonQuery.toLowerCase().trim();
    return affiliatedPeople.filter(
      (p) =>
        p.name.toLowerCase().includes(q) ||
        (p.role && p.role.toLowerCase().includes(q)) ||
        (p.functionTitle && p.functionTitle.toLowerCase().includes(q))
    );
  }, [affiliatedPeople, deferredPersonQuery]);

  // Ensure a deep-linked person beyond index 40 is revealed automatically
  useEffect(() => {
    if (!expandedPersonId) return;
    const idx = filteredAffiliatedPeople.findIndex((p) => p.id === expandedPersonId);
    if (idx >= peopleVisibleCount) {
      setPeopleVisibleCount(idx + 10);
    }
  }, [expandedPersonId, filteredAffiliatedPeople, peopleVisibleCount]);

  const networkConnections = useMemo(() => {
    if (!organization || !fullData) return [];
    const seenPartners = new Set<string>();
    const connections: Array<{ rel: Relationship; partner: Organization }> = [];

    for (const r of fullData.relationships) {
      if (r.isIntraZH === false) continue;
      if (!orgMap.has(r.sourceId) || !orgMap.has(r.targetId)) continue;

      const isSource = equivalentIds.has(r.sourceId);
      const isTarget = equivalentIds.has(r.targetId);
      if (!isSource && !isTarget) continue;

      const partnerId = isSource ? r.targetId : r.sourceId;
      if (equivalentIds.has(partnerId) || seenPartners.has(partnerId)) continue;

      const partner = orgMap.get(partnerId);
      if (partner) {
        seenPartners.add(partner.id);
        connections.push({ rel: r, partner });
      }
    }

    if (connections.length === 0 && organization.zhPartnerConnections && organization.zhPartnerConnections.length > 0) {
      for (const conn of organization.zhPartnerConnections) {
        const targetId = conn.partnerOrgId || conn.partnerName;
        if (!targetId || seenPartners.has(targetId)) continue;
        const partner = (conn.partnerOrgId ? orgMap.get(conn.partnerOrgId) : null) ||
          Array.from(orgMap.values()).find(
            (o) => o.name.toLowerCase() === conn.partnerName.toLowerCase() ||
                   o.canonicalName?.toLowerCase() === conn.partnerName.toLowerCase()
          );
        if (partner) {
          seenPartners.add(partner.id);
          connections.push({
            rel: {
              id: `rel-synth-${organization.id}-${partner.id}`,
              sourceId: organization.id,
              targetId: partner.id,
              type: "collaboration",
              projectCount: conn.projectCount ?? 1,
              strength: conn.projectCount ?? 1,
              isIntraZH: true,
              description: conn.projectTitles,
            },
            partner,
          });
        }
      }
    }

    return connections.sort(
      (a, b) =>
        (b.rel.projectCount ?? 1) - (a.rel.projectCount ?? 1) ||
        (b.rel.strength ?? 0) - (a.rel.strength ?? 0)
    );
  }, [organization, fullData, equivalentIds, orgMap]);

  const dossierSummary = useMemo(() => {
    if (!organization || !fullData) return null;
    return generateCompanyStrategicReport(organization, fullData, {
      tone: "bestuurlijk",
      language,
      intelligence: intelBundle,
    });
  }, [organization, fullData, language, intelBundle]);

  if (!organization) return null;

  const { networkCount: orgNetworkFte } = getOrganizationMetrics(organization);
  const datasetFte = IS_PUBLIC_EDITION ? (orgNetworkFte || 0) : fullData?.people ? affiliatedPeople.length : (orgNetworkFte || 0);

  const pillarColor = colorForPillar(organization.pillar);
  const hasDoubleTopHeader =
    !activeView || activeView === "map" || activeView === "network" || activeView === "matchmaker";
  const topOffset = hasDoubleTopHeader
    ? DRAWER_LAYOUT_CONFIG.topOffsets.withExplorerBar
    : DRAWER_LAYOUT_CONFIG.topOffsets.default;

  return (
    <SlideOverDrawer
      ariaLabel={organization.name}
      closeLabel={t("closeDrawer")}
      headerActions={
        <>
          {onOpenFullReport && (
            <button
              aria-label={t("openFullReport")}
              className="flex h-9 w-9 items-center justify-center rounded-full bg-[#021c4d]/10 dark:bg-sain-glow/15 text-[#021c4d] dark:text-sain-glow hover:bg-[#021c4d] hover:text-white dark:hover:bg-sain-glow dark:hover:text-[#021c4d] border border-[#021c4d]/15 dark:border-sain-glow/25 transition-colors cursor-pointer"
              onClick={() => onOpenFullReport(organization)}
              title={t("openFullReport")}
              type="button"
            >
              <DocumentTextBoldIcon className="h-4 w-4" />
            </button>
          )}
          {onGoToNetwork && (
            <button
              aria-label={t("viewInNetworkGraph")}
              className="flex h-9 w-9 items-center justify-center rounded-full bg-black/5 dark:bg-[#2e313a] text-slate-600 hover:text-[#021c4d] dark:text-slate-300 dark:hover:text-white hover:bg-neutral-100 dark:hover:bg-[#383b46] border border-transparent dark:border-white/[0.06] transition-colors cursor-pointer"
              onClick={() => onGoToNetwork(organization)}
              title={t("viewInNetworkGraph")}
              type="button"
            >
              <ShareBoldIcon className="h-4 w-4" />
            </button>
          )}
        </>
      }
      headerLeft={
        <>
          <CompanyLogo
            org={organization}
            size="sm"
            className="shadow-2xs shrink-0"
          />
          <h2
            className="font-heading font-semibold text-lg text-sain-navy dark:text-white leading-tight truncate"
            data-full-text={organization.name}
            onMouseEnter={handleTruncationHover(organization.name)}
          >
            {organization.name}
          </h2>
        </>
      }
      onClose={onClose}
      topClass={topOffset}
      widthClass={DRAWER_LAYOUT_CONFIG.widths.standard}
      zIndexClass={DRAWER_LAYOUT_CONFIG.zIndex.company}
    >

      {/* 2. Unified Frosted Subheader Block: Metadata, Tabs & Full Report CTA */}
      <div className="border-b border-black/[0.07] dark:border-white/10 bg-white/35 dark:bg-white/[0.03] shrink-0">
        <div className="px-5 py-2.5 space-y-1.5">
          <div className="flex items-center justify-between gap-2">
            <span
              className="inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-bold shadow-2xs truncate max-w-[60%]"
              style={{ backgroundColor: pillarColor, color: getContrastTextColor(pillarColor) }}
            >
              <span className="h-1.5 w-1.5 rounded-full inline-block shrink-0" style={{ backgroundColor: getContrastTextColor(pillarColor) }} />
              <span className="truncate">{translatePillar(organization.pillar, t)}</span>
            </span>
            <p className="text-xs text-slate-600 dark:text-slate-300 flex items-center gap-1 font-medium shrink-0">
              <MapPointBoldIcon className="h-3.5 w-3.5 text-slate-400 shrink-0" />
              <span className="truncate max-w-[140px]">{formatCityName(organization.location?.city)}</span>
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="rounded-full bg-black/[0.05] dark:bg-white/[0.07] dark:border dark:border-white/[0.08] px-2.5 py-0.5 text-[11px] font-semibold text-[#021c4d] dark:text-slate-300">
              {getSubtypeLabel(organization, t)}
            </span>
            <span className="rounded-full bg-black/[0.05] dark:bg-white/[0.07] dark:border dark:border-white/[0.08] px-2.5 py-0.5 text-[11px] font-semibold text-[#021c4d] dark:text-slate-300">
              {t(`phase_${organization.phase}`) || organization.phase}
            </span>
            {organization.founded && (
              <span className="rounded-full bg-black/[0.05] dark:bg-white/[0.07] dark:border dark:border-white/[0.08] px-2.5 py-0.5 text-[11px] font-semibold text-slate-600 dark:text-slate-300">
                {t("foundedLabel") || "Opgericht"} {organization.founded}
              </span>
            )}
            <CityScopeBadge rawCity={organization.location?.city} />
          </div>
        </div>

        {/* 3. Tab Capsule Navigation: Overzicht | Netwerk | Professionals */}
        <div className="px-5 py-2.5 border-t border-black/[0.05] dark:border-white/[0.06]">
          <SegmentedControl
            ariaLabel="Bedrijfsdossier secties"
            size="sm"
            layout="fit"
            variant="sain"
            className="w-full"
            options={[
              { id: "overview" as DrawerTab, label: t("tabOverview") },
              {
                id: "network" as DrawerTab,
                label: `${t("tabNetwork")} (${networkConnections.length})`,
              },
              ...(IS_PUBLIC_EDITION
                ? []
                : [
                    {
                      id: "people" as DrawerTab,
                      label: `${t("tabPeople")} (${affiliatedPeople.length})`,
                    },
                  ]),
            ]}
            value={activeTab}
            onChange={(nextTab) => {
              switchTab(nextTab);
              if (nextTab === "people" && affiliatedPeople.length === 1) {
                setExpandedPersonId(affiliatedPeople[0].id);
              }
            }}
          />
        </div>

        {/* 3b. Losse Grote Rapportknop: Altijd direct zichtbaar op elke tab */}
        {onOpenFullReport && (
          <div className="px-5 pb-3 pt-0.5">
            <button
              type="button"
              onClick={() => onOpenFullReport(organization)}
              className="w-full flex items-center justify-between gap-2 rounded-xl bg-gradient-to-r from-[#021c4d] via-[#0b2f6e] to-[#021c4d] hover:from-[#03173d] hover:to-[#021c4d] text-white py-2.5 px-3.5 text-xs font-ui font-bold shadow-md transition-[opacity,transform] duration-150 ease-apple cursor-pointer active:scale-[0.99]"
            >
              <span className="flex items-center gap-2 min-w-0">
                <DocumentTextBoldIcon className="h-4 w-4 text-sain-glow shrink-0" />
                <span className="truncate">{t("openFullReport") || "Full Report & PDF"}</span>
              </span>
              <span className="px-2 py-0.5 rounded-full bg-white/15 text-[10px] font-bold text-sain-glow shrink-0">
                Print / PDF &rarr;
              </span>
            </button>
          </div>
        )}
      </div>

      {/* Tab Contents */}
      <div className="flex-1 overflow-y-auto p-5 space-y-4">
        {/* TAB 1: OVERVIEW */}
        {activeTab === "overview" && (
          <div className="space-y-4 animate-in fade-in duration-150">
            {/* SAIN chapter fit: region, strategic tier and how a chapter could work with this organisation */}
            {(() => {
              const regionKey = getChapterRegion(organization);
              const tier = organization.chapterTier ?? null;
              const tierColor = getTierColor(tier);
              return (
                <div className="rounded-2xl liquid-glass-tile p-4 space-y-2.5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#021c4d] dark:text-sain-glow">
                      <SainSymbol className="h-4 w-4 shrink-0" />
                      {t("chapterFitTitle")}
                    </span>
                    {tier ? (
                      <span
                        className="rounded-full px-2.5 py-0.5 text-[11px] font-bold text-white shrink-0"
                        style={{ backgroundColor: tierColor }}
                      >
                        {getTierLabel(tier, t)}
                      </span>
                    ) : null}
                  </div>
                  <div className="flex flex-wrap items-center gap-1.5 text-[11px]">
                    <span className="rounded-full bg-[#021c4d]/10 dark:bg-white/10 px-2.5 py-0.5 font-semibold text-[#021c4d] dark:text-white">
                      {t("chapterRegionLabel")}: {getChapterRegionLabel(regionKey, t)}
                    </span>
                    <span className="rounded-full bg-black/[0.05] dark:bg-white/[0.07] px-2.5 py-0.5 font-medium text-slate-600 dark:text-slate-300">
                      {getChapterStatusLabel(regionKey, t)}
                    </span>
                  </div>
                  <p className="text-[12.5px] leading-relaxed text-slate-700 dark:text-slate-200">
                    {organization.chapterNote || t("chapterNoteFallback")}
                  </p>
                </div>
              );
            })()}

            {/* Key facts: kind, size, relevance, parent organisation */}
            <div className="grid grid-cols-2 gap-2">
              <div className="rounded-xl liquid-glass-tile px-3 py-2">
                <div className="text-[10px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">{t("orgTypeLabel")}</div>
                <div className="text-xs font-semibold text-[#021c4d] dark:text-white mt-0.5">{getSubtypeLabel(organization, t)}</div>
              </div>
              <div className="rounded-xl liquid-glass-tile px-3 py-2">
                <div className="text-[10px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">{t("sizeBandLabel")}</div>
                <div className="text-xs font-semibold text-[#021c4d] dark:text-white mt-0.5">
                  {organization.sizeBand && organization.sizeBand !== "unknown" ? `${organization.sizeBand}` : "–"}
                </div>
              </div>
              {organization.aiSafetyRelevance && (
                <div className="rounded-xl liquid-glass-tile px-3 py-2">
                  <div className="text-[10px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">{t("relevanceLabel")}</div>
                  <div className="text-xs font-semibold text-[#021c4d] dark:text-white mt-0.5">{t(`relevance_${organization.aiSafetyRelevance}`)}</div>
                </div>
              )}
              {organization.parentOrganization && (
                <div className="rounded-xl liquid-glass-tile px-3 py-2">
                  <div className="text-[10px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">{t("parentOrgLabel")}</div>
                  <div className="text-xs font-semibold text-[#021c4d] dark:text-white mt-0.5 truncate" title={organization.parentOrganization}>
                    {organization.parentOrganization}
                  </div>
                </div>
              )}
            </div>

            {/* AI-safety domains */}
            {organization.domains && organization.domains.length > 0 && (
              <div className="space-y-1.5">
                <h4 className="text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">{t("domainsTitle")}</h4>
                <div className="flex flex-wrap gap-1.5">
                  {organization.domains.map((d) => (
                    <span
                      key={d}
                      className="rounded-full border border-[#021c4d]/15 dark:border-white/15 bg-white/60 dark:bg-white/[0.06] px-2.5 py-0.5 text-[11px] font-medium text-[#021c4d] dark:text-slate-200"
                    >
                      {getDomainLabel(d, t)}
                    </span>
                  ))}
                </div>
              </div>
            )}

            <CompanyDossierSummaryCard
              organization={organization}
              showSummaryBullets={false}
            />

            {/* Relevant groups, labs, lectorates and programmes */}
            {organization.departments && organization.departments.length > 0 && (
              <div className="rounded-2xl liquid-glass-tile p-4 space-y-2">
                <h4 className="font-heading font-semibold text-base text-sain-navy dark:text-white">{t("departmentsTitle")}</h4>
                <ul className="space-y-1.5">
                  {organization.departments.map((dep) => (
                    <li key={dep.name} className="flex items-start justify-between gap-2 text-[12.5px] text-slate-700 dark:text-slate-200">
                      <span className="leading-snug">{dep.name}</span>
                      {dep.category && (
                        <span className="shrink-0 rounded-full bg-black/[0.05] dark:bg-white/[0.08] px-2 py-0.5 text-[10px] font-semibold text-slate-500 dark:text-slate-300">
                          {dep.category}
                        </span>
                      )}
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {/* Key projects & initiatives */}
            {organization.flagshipProjects && organization.flagshipProjects.length > 0 && (
              <div className="rounded-2xl liquid-glass-tile p-4 space-y-2">
                <h4 className="font-heading font-semibold text-base text-sain-navy dark:text-white">{t("flagshipProjectsTitle")}</h4>
                <ul className="space-y-1.5 list-disc pl-4 marker:text-sain-orange">
                  {organization.flagshipProjects.map((proj) => (
                    <li key={proj} className="text-[12.5px] leading-snug text-slate-700 dark:text-slate-200">{proj}</li>
                  ))}
                </ul>
              </div>
            )}

            {/* Sources */}
            {organization.sources && organization.sources.length > 0 && (
              <div className="space-y-1">
                <h4 className="text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">{t("sourcesTitle")}</h4>
                <ul className="space-y-0.5">
                  {organization.sources.slice(0, 6).map((src) => {
                    let host = src;
                    try {
                      host = new URL(src).hostname.replace(/^www\./, "");
                    } catch {
                      // keep raw string
                    }
                    return (
                      <li key={src} className="truncate">
                        <a
                          className="text-[11.5px] text-[#3d6cb3] dark:text-sky-300 hover:underline"
                          href={src}
                          rel="noreferrer"
                          target="_blank"
                          title={src}
                        >
                          {host}
                        </a>
                      </li>
                    );
                  })}
                </ul>
              </div>
            )}

            {/* Website Link */}
            {organization.website && (
              <div className="pt-1">
                <a
                  className="inline-flex items-center gap-2 rounded-xl gradient-sunrise text-white px-5 py-2.5 text-sm font-bold transition-opacity shadow-md hover:opacity-95"
                  href={organization.website}
                  rel="noreferrer"
                  target="_blank"
                >
                  <span>{t("visitWebsite")}</span>
                  <SquareArrowRightUpBoldIcon className="h-4 w-4" />
                </a>
              </div>
            )}
          </div>
        )}

        {/* TAB 2: NETWORK CONNECTIONS */}
        {activeTab === "network" && (
          <div className="space-y-3.5 animate-in fade-in duration-150">
            {/* Button to jump to selected organization in Network View */}
            {onGoToNetwork && (
              <button
                className="w-full flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#021c4d] to-[#03173d] hover:opacity-95 text-white py-2.5 px-4 text-xs sm:text-sm font-bold shadow-md transition-opacity cursor-pointer"
                onClick={() => onGoToNetwork(organization)}
                type="button"
              >
                <ShareBoldIcon className="h-4 w-4 text-sain-glow shrink-0" />
                <span className="truncate">{t("viewOrgInNetwork", { name: organization.name })}</span>
                <ArrowRightBoldIcon className="h-4 w-4 shrink-0" />
              </button>
            )}

            <h3 className="font-heading font-semibold text-base text-sain-navy dark:text-white">
              {t("existingPartnersInZH", { count: networkConnections.length })}
            </h3>

            {networkConnections.length === 0 ? (
              <p className="text-sm text-slate-500 italic">{t("noRelationshipsRegistered")}</p>
            ) : (
              <div className="space-y-2.5">
                {networkConnections.map(({ rel, partner }) => {
                  if (!partner) return null;
                  const pColor = colorForPillar(partner.pillar);
                  const relLabel = translateRelationshipType(rel.type, t);
                  const { networkCount: pNetworkCount } = getOrganizationMetrics(partner);
                  const relKey = `${rel.sourceId}-${rel.targetId}-${rel.id || rel.type}`;
                  const isRelExpanded = expandedRelIds.has(relKey);

                  const rawProjects = rel.description || "";
                  const projectTitles = rawProjects
                    ? rawProjects
                        .split("|")
                        .map((s: string) => s.trim())
                        .filter(Boolean)
                    : [];
                  const formattedProjectsText = projectTitles.join(" | ");

                  const collabCount =
                    rel.projectCount ||
                    (projectTitles.length > 0 ? projectTitles.length : 1);

                  // Toon uitklapknop wanneer de tekst meer dan 3 regels beslaat (~130+ tekens)
                  const isLongProjects = formattedProjectsText.length > 130;

                  return (
                    <div
                      className="rounded-2xl liquid-glass-tile hover:bg-white/65 dark:hover:bg-white/[0.09] p-3.5 transition hover:border-blue-500/40"
                      key={relKey}
                    >
                      <div className="flex items-start justify-between gap-2">
                        <button
                          className="text-left flex-1 min-w-0 cursor-pointer group"
                          onClick={() => onSelectPartnerOrg?.(partner)}
                          type="button"
                        >
                          <div className="flex items-center gap-2 truncate">
                            <span className="h-2.5 w-2.5 rounded-full shrink-0 shadow-2xs" style={{ backgroundColor: pColor }} />
                            <span
                              className="font-bold text-sm text-[#021c4d] group-hover:text-[#ff6025] dark:text-white dark:group-hover:text-sain-glow truncate transition-colors"
                              data-full-text={partner.name}
                            >
                              {partner.name}
                            </span>
                          </div>
                          <div className="flex items-center justify-between w-full mt-1.5 text-xs">
                            <div className="text-slate-500 dark:text-slate-400 truncate min-w-0 pr-2">
                              {formatCityName(partner.location?.city) || t("southHollandBadge")} • {translatePillar(partner.pillar, t)}
                            </div>
                            <div
                              className="flex items-center gap-1 text-slate-700 dark:text-slate-200 shrink-0 select-none tabular-nums"
                              title={t("tooltipVerifiedInNetwork", { count: formatTalentCount(partner, pNetworkCount, language === "nl" ? "nl-NL" : "en-US") })}
                            >
                              <UsersGroupRoundedBoldIcon className="w-3.5 h-3.5 text-blue-600 dark:text-blue-400 shrink-0" />
                              <span className="font-semibold text-[11px]">{formatTalentCount(partner, pNetworkCount, language === "nl" ? "nl-NL" : "en-US")}</span>
                            </div>
                          </div>
                        </button>

                        <div className="flex items-center gap-1.5 shrink-0">
                          <span className="rounded-full bg-blue-500/10 text-blue-800 dark:text-blue-300 border border-blue-500/20 px-2.5 py-0.5 text-[11px] font-bold">
                            {relLabel}
                          </span>
                          {onGoToNetwork && (
                            <button
                              aria-label={t("viewOrgInNetwork", { name: partner.name })}
                              className="p-1 rounded-full text-slate-400 hover:text-[#021c4d] dark:hover:text-white hover:bg-black/5 dark:hover:bg-white/10 transition-colors cursor-pointer"
                              onClick={() => onGoToNetwork(partner)}
                              title={t("viewOrgInNetworkGraph", { name: partner.name })}
                              type="button"
                            >
                              <ShareBoldIcon className="h-3.5 w-3.5" />
                            </button>
                          )}
                        </div>
                      </div>

                      {/* Gezamenlijke projecttitels rechtstreeks uit de collaboration data met rechte streep (|) en uitklapknop bij > 3 regels */}
                      {formattedProjectsText && (
                        <div className="mt-2.5 bg-black/5 dark:bg-white/5 p-2.5 rounded-xl text-xs">
                          <p
                            className={`text-slate-700 dark:text-slate-300 leading-relaxed break-words ${
                              isRelExpanded ? "" : "line-clamp-3"
                            }`}
                          >
                            {formattedProjectsText}
                          </p>
                          {isLongProjects && (
                            <button
                              type="button"
                              onClick={() => toggleRelExpand(relKey)}
                              className="mt-1.5 inline-flex items-center gap-1 text-[11px] font-semibold text-[#021c4d] dark:text-sain-glow hover:underline cursor-pointer select-none"
                            >
                              <span>
                                {isRelExpanded
                                  ? (language === "nl" ? "Minder weergeven" : "Show less")
                                  : (language === "nl" ? "Toon alles" : "Show all")}
                              </span>
                              {isRelExpanded ? (
                                <AltArrowUpBoldIcon className="h-3 w-3" />
                              ) : (
                                <AltArrowDownBoldIcon className="h-3 w-3" />
                              )}
                            </button>
                          )}
                        </div>
                      )}

                      {/* Footer: Aantal samenwerkingen & jaartallen */}
                      <div className="mt-2.5 flex items-center justify-between text-[11px] text-slate-500 dark:text-slate-400 border-t border-black/5 dark:border-white/5 pt-1.5">
                        <span>
                          {language === "nl" ? "Aantal samenwerkingen" : "Number of collaborations"}:{" "}
                          <strong className="text-slate-800 dark:text-slate-200 font-bold">
                            {collabCount}
                          </strong>
                        </span>
                        {(rel.startYear || rel.endYear) && (
                          <span>
                            {rel.startYear}
                            {rel.endYear ? ` - ${rel.endYear}` : ` - ${t("present")}`}
                          </span>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {/* TAB 3: PROFESSIONALS (MET ACCORDION EN UITSLUITEND ECHTE DATASET VELDEN) */}
        {activeTab === "people" && (
          <div className="space-y-3.5 animate-in fade-in duration-150">
            <div className="flex items-center justify-between gap-2">
              <div>
                <h3 className="font-heading font-semibold text-base text-sain-navy dark:text-white">
                  {t("tabPeople")} ({affiliatedPeople.length})
                </h3>
                <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                  {language === "nl"
                    ? "Geverifieerde professionals binnen deze organisatie"
                    : "Verified professionals affiliated with this organization"}
                </p>
              </div>
            </div>

            {/* Zoekbalk binnen het Professionals-tabje */}
            {affiliatedPeople.length > 0 && (
              <div className="relative flex items-center">
                <MagnifierBoldIcon className="absolute left-3.5 h-4 w-4 text-slate-400 dark:text-slate-500 pointer-events-none shrink-0" />
                <input
                  type="text"
                  value={personSearchQuery}
                  onChange={(e) => setPersonSearchQuery(e.target.value)}
                  placeholder={language === "nl" ? "Zoek op naam of functie" : "Search by name or function"}
                  className="w-full h-10 rounded-full border border-black/10 dark:border-white/[0.12] bg-white/55 dark:bg-white/[0.06] pl-10 pr-9 text-xs font-medium text-slate-900 placeholder-slate-400 dark:text-white dark:placeholder-slate-400 shadow-2xs transition-[border-color,background-color,box-shadow] duration-200 ease-apple focus:border-[#021c4d] dark:focus:border-sain-glow focus:bg-white/80 dark:focus:bg-white/[0.10] focus:outline-none focus:ring-2 focus:ring-[#021c4d]/15 dark:focus:ring-sain-glow/20"
                />
                {personSearchQuery && (
                  <button
                    type="button"
                    onClick={() => setPersonSearchQuery("")}
                    className="absolute right-2.5 p-1 rounded-full text-slate-400 hover:text-slate-700 dark:hover:text-white hover:bg-black/5 dark:hover:bg-white/10 transition cursor-pointer"
                    aria-label={language === "nl" ? "Zoekopdracht wissen" : "Clear search"}
                    title={language === "nl" ? "Zoekopdracht wissen" : "Clear search"}
                  >
                    <CloseCircleBoldIcon className="h-4 w-4" />
                  </button>
                )}
              </div>
            )}

            {personSearchQuery && (
              <div className="flex items-center justify-between text-[11px] text-slate-500 dark:text-slate-400 font-medium px-1">
                <span>
                  {language === "nl"
                    ? `${filteredAffiliatedPeople.length} van de ${affiliatedPeople.length} professionals gevonden`
                    : `Found ${filteredAffiliatedPeople.length} of ${affiliatedPeople.length} professionals`}
                </span>
                <button
                  type="button"
                  onClick={() => setPersonSearchQuery("")}
                  className="text-xs font-semibold text-sain-orange dark:text-sain-glow hover:underline cursor-pointer"
                >
                  {language === "nl" ? "Wis filter" : "Clear"}
                </button>
              </div>
            )}

            {affiliatedPeople.length === 0 ? (
              <p className="text-sm text-slate-500 italic">
                {t("noPeopleRegistered")}
              </p>
            ) : filteredAffiliatedPeople.length === 0 ? (
              <div className="p-4 rounded-xl bg-slate-50 dark:bg-white/5 border border-dashed border-slate-300 dark:border-white/10 text-center space-y-1.5">
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  {language === "nl"
                    ? `Geen professionals gevonden voor "${personSearchQuery}"`
                    : `No professionals found matching "${personSearchQuery}"`}
                </p>
                <button
                  type="button"
                  onClick={() => setPersonSearchQuery("")}
                  className="text-xs font-semibold text-sain-orange dark:text-sain-glow hover:underline cursor-pointer"
                >
                  {language === "nl" ? "Zoekopdracht wissen" : "Clear search"}
                </button>
              </div>
            ) : (
              <div className="space-y-2.5">
                {filteredAffiliatedPeople.slice(0, peopleVisibleCount).map((person: Person) => {
                  const isExpanded = expandedPersonId === person.id;

                  return (
                    <div
                      className={`rounded-2xl transition-[border-color,background-color,box-shadow] duration-200 ease-apple ${
                        isExpanded
                          ? "border border-[#ff6025]/45 dark:border-sain-glow/45 bg-white/75 dark:bg-white/[0.10] shadow-md ring-1 ring-[#ff6025]/15 dark:ring-sain-glow/20"
                          : "liquid-glass-tile hover:bg-white/65 dark:hover:bg-white/[0.09] hover:border-black/15 dark:hover:border-white/15"
                      }`}
                      key={person.id}
                      ref={isExpanded ? expandedPersonRef : null}
                    >
                      {/* Clickable Header Row: Click to toggle expand */}
                      <div
                        className="w-full p-3.5 flex items-start justify-between gap-3 text-left cursor-pointer select-none"
                        onClick={() => setExpandedPersonId(isExpanded ? null : person.id)}
                        role="button"
                        tabIndex={0}
                        onKeyDown={(e) => {
                          if (e.key === "Enter" || e.key === " ") {
                            e.preventDefault();
                            setExpandedPersonId(isExpanded ? null : person.id);
                          }
                        }}
                      >
                        <div className="flex items-start gap-2.5 min-w-0">
                          <div className="h-8 w-8 rounded-full bg-slate-100 dark:bg-white/10 flex items-center justify-center text-slate-600 dark:text-slate-300 shrink-0 font-bold text-xs select-none">
                            {person.name
                              .split(" ")
                              .filter((n) => /^[a-zA-Z]/.test(n))
                              .map((n) => n[0])
                              .slice(0, 2)
                              .join("")
                              .toUpperCase() || "EP"}
                          </div>
                          <div className="min-w-0">
                            <h4
                              className="font-bold text-sm text-[#021c4d] dark:text-white truncate"
                              data-full-text={person.name}
                              onMouseEnter={handleTruncationHover(person.name)}
                            >
                              {person.name}
                            </h4>
                            <p
                              className="line-clamp-2 text-xs text-slate-500 dark:text-slate-400 leading-snug break-words mt-0.5"
                              data-full-text={person.role || t("energyProfessional")}
                              onMouseEnter={handleTruncationHover(person.role || t("energyProfessional"))}
                            >
                              {person.role || t("energyProfessional")}
                            </p>
                          </div>
                        </div>

                        <div className="flex items-center gap-2 shrink-0">
                          <PersonLinkButton
                            person={person}
                            orgName={organization.name}
                            orgWebsite={organization.website}
                            size="md"
                          />
                          <TransitionStatusBadge status={person.transitionStatus} />
                          <div className="p-1 text-slate-400">
                            {isExpanded ? (
                              <AltArrowUpBoldIcon className="h-4 w-4" />
                            ) : (
                              <AltArrowDownBoldIcon className="h-4 w-4" />
                            )}
                          </div>
                        </div>
                      </div>

                      {/* Expanded Accordion Body (gedeeld tussen CompanyDetailsDrawer en PersonCoalitionDrawer) */}
                      {isExpanded && (
                        <div className="px-4 pb-4 pt-1 border-t border-black/5 dark:border-white/10 space-y-3.5 animate-in fade-in duration-150 text-xs">
                          <PersonProfileAccordionBody
                            orgMap={orgMap}
                            orgWebsite={organization.website}
                            person={person}
                          />
                        </div>
                      )}
                    </div>
                  );
                })}
                {filteredAffiliatedPeople.length > peopleVisibleCount && (
                  <button
                    type="button"
                    onClick={() => setPeopleVisibleCount((prev) => prev + 40)}
                    className="w-full py-2.5 px-3 rounded-xl liquid-glass-tile hover:bg-white/75 dark:hover:bg-white/[0.10] text-xs font-semibold text-[#021c4d] dark:text-sain-glow transition-colors cursor-pointer"
                  >
                    + Toon nog {Math.min(40, filteredAffiliatedPeople.length - peopleVisibleCount)} professionals ({filteredAffiliatedPeople.length - peopleVisibleCount} overig)
                  </button>
                )}
              </div>
            )}
          </div>
        )}
      </div>
    </SlideOverDrawer>
  );
};

