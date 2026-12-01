import React, { useMemo, useState, useDeferredValue } from "react";
import type { CityClassItem, Organization, Person } from "../../types/ecosystem";
import { DRAWER_LAYOUT_CONFIG } from "../../lib/ecosystemConfig";
import { buildOrgLookupMaps, resolveCanonicalOrganization } from "../../lib/orgResolver";
import { SlideOverDrawer } from "../common/SlideOverDrawer";
import { SegmentedControl } from "@/components/ui/segmented-control";
import {
  BuildingsBoldIcon,
  CloseCircleBoldIcon,
  MagnifierBoldIcon,
  UsersGroupRoundedBoldIcon,
  SquareArrowRightUpBoldIcon,
} from "../icons";

export interface RegionalClassDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  cityName: string;
  classItem: CityClassItem | null;
  initialTab?: "orgs" | "talent";
  allOrganizations?: Organization[];
  allPeople?: Person[];
  onSelectOrganization?: (org: Organization) => void;
  onSelectPerson?: (person: Person, org: Organization) => void;
}

type OrgSort = "talent-desc" | "talent-asc" | "alpha-asc" | "alpha-desc";
type PersonSort = "talent-desc" | "talent-asc" | "alpha-asc" | "alpha-desc";

export const RegionalClassDrawer: React.FC<RegionalClassDrawerProps> = React.memo(({
  isOpen,
  onClose,
  cityName,
  classItem,
  initialTab = "orgs",
  allOrganizations = [],
  allPeople = [],
  onSelectOrganization,
  onSelectPerson,
}) => {
  const [activeTab, setActiveTab] = useState<"orgs" | "talent">(initialTab);
  const [searchQuery, setSearchQuery] = useState("");
  const deferredSearchQuery = useDeferredValue(searchQuery);
  const [orgSort, setOrgSort] = useState<OrgSort>("talent-desc");
  const [personSort, setPersonSort] = useState<PersonSort>("talent-desc");
  const [visibleOrgsLimit, setVisibleOrgsLimit] = useState(30);
  const [visiblePeopleLimit, setVisiblePeopleLimit] = useState(40);

  // Sync tab when initialTab changes
  React.useEffect(() => {
    setActiveTab(initialTab);
    setSearchQuery("");
    setVisibleOrgsLimit(30);
    setVisiblePeopleLimit(40);
  }, [initialTab, classItem]);

  const rawOrgs = classItem?.organisations || [];
  const rawOrgMap = useMemo(() => new Map(rawOrgs.map((o) => [o.id, o])), [rawOrgs]);
  const orgIdSet = useMemo(() => new Set(rawOrgs.map((o) => o.id)), [rawOrgs]);

  // Lookup map for full Organization models
  const orgLookup = useMemo(() => buildOrgLookupMaps(allOrganizations), [allOrganizations]);
  const orgMap = orgLookup.byId;

  // Filtered and sorted organisations
  const filteredOrgs = useMemo(() => {
    const q = deferredSearchQuery.trim().toLowerCase();
    let list = rawOrgs;
    if (q) {
      list = list.filter((org) => {
        return (
          org.name.toLowerCase().includes(q) ||
          (org.segment && org.segment.toLowerCase().includes(q)) ||
          (org.city && org.city.toLowerCase().includes(q))
        );
      });
    }

    return [...list].sort((a, b) => {
      if (orgSort === "talent-desc") {
        return (b.talent || 0) - (a.talent || 0);
      }
      if (orgSort === "talent-asc") {
        return (a.talent || 0) - (b.talent || 0);
      }
      if (orgSort === "alpha-asc") {
        return a.name.localeCompare(b.name, "nl", { sensitivity: "base" });
      }
      if (orgSort === "alpha-desc") {
        return b.name.localeCompare(a.name, "nl", { sensitivity: "base" });
      }
      return 0;
    });
  }, [rawOrgs, deferredSearchQuery, orgSort]);

  // Filtered talent/people matching these organizations
  const matchingPeople = useMemo(() => {
    if (orgIdSet.size === 0 || allPeople.length === 0) return [];
    return allPeople.filter((p) => p.currentOrgId && orgIdSet.has(p.currentOrgId));
  }, [allPeople, orgIdSet]);

  // Filtered and sorted talent/people (O(1) rawOrgMap lookup — zero O(N*M) linear scans inside sort!)
  const filteredPeople = useMemo(() => {
    const q = deferredSearchQuery.trim().toLowerCase();
    let list = matchingPeople;
    if (q) {
      list = list.filter((p) => {
        const matchName = p.name?.toLowerCase().includes(q) || false;
        const matchRole = p.role?.toLowerCase().includes(q) || false;
        const employer = orgMap.get(p.currentOrgId || "");
        const matchOrg = employer?.name?.toLowerCase().includes(q) || false;
        const matchPillar = employer?.pillar?.toLowerCase().includes(q) || false;
        return matchName || matchRole || matchOrg || matchPillar;
      });
    }

    return [...list].sort((a, b) => {
      const empA = orgMap.get(a.currentOrgId || "");
      const empB = orgMap.get(b.currentOrgId || "");
      const rawA = a.currentOrgId ? rawOrgMap.get(a.currentOrgId) : undefined;
      const rawB = b.currentOrgId ? rawOrgMap.get(b.currentOrgId) : undefined;
      const talA = empA?.fte || empA?.fteTotal || rawA?.talent || 0;
      const talB = empB?.fte || empB?.fteTotal || rawB?.talent || 0;

      if (personSort === "talent-desc") {
        if (talB !== talA) return talB - talA;
      }
      if (personSort === "talent-asc") {
        if (talA !== talB) return talA - talB;
      }
      if (personSort === "alpha-desc") {
        const strA = a.name || a.role || a.expertise?.[0] || "";
        const strB = b.name || b.role || b.expertise?.[0] || "";
        return strB.localeCompare(strA, "nl", { sensitivity: "base" });
      }
      if (personSort === "alpha-asc") {
        const strA = a.name || a.role || a.expertise?.[0] || "";
        const strB = b.name || b.role || b.expertise?.[0] || "";
        const cmp = strA.localeCompare(strB, "nl", { sensitivity: "base" });
        if (cmp !== 0) return cmp;
      }
      return (empA?.name || "").localeCompare(empB?.name || "", "nl", { sensitivity: "base" });
    });
  }, [matchingPeople, deferredSearchQuery, orgMap, personSort, rawOrgMap]);

  if (!isOpen || !classItem) return null;

  return (
    <SlideOverDrawer
      ariaLabel={`${classItem.label} in ${cityName}`}
      extraAsideClasses="select-none"
      headerHeightClass="h-16"
      headerLeft={
        <>
          <div
            className="h-10 w-10 rounded-full flex items-center justify-center shrink-0 border shadow-xs"
            style={{
              backgroundColor: `${classItem.color}15`,
              borderColor: `${classItem.color}40`,
            }}
          >
            <BuildingsBoldIcon className="h-5 w-5" style={{ color: classItem.color }} />
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <h2 className="font-heading font-semibold text-sm sm:text-base text-sain-navy dark:text-white truncate">
                {classItem.label} &bull; {cityName}
              </h2>
              <span
                className="rounded-full px-2 py-0.5 text-[10.5px] font-bold tabular-nums"
                style={{
                  backgroundColor: `${classItem.color}20`,
                  color: classItem.color,
                }}
              >
                {classItem.talentCount.toLocaleString()} fte
              </span>
            </div>
            <p className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
              {classItem.orgCount} {classItem.orgCount === 1 ? "organisatie" : "organisaties"} &bull;{" "}
              {classItem.share}% van {cityName}
            </p>
          </div>
        </>
      }
      onClose={onClose}
      topClass={DRAWER_LAYOUT_CONFIG.topOffsets.default}
      widthClass={DRAWER_LAYOUT_CONFIG.widths.standard}
      zIndexClass={DRAWER_LAYOUT_CONFIG.zIndex.regional}
    >

      {/* 2. View Toggle (Organisaties vs Professionals) & Search Input */}
      <div className="p-3.5 border-b border-black/[0.06] dark:border-white/10 space-y-2.5 bg-white/35 dark:bg-black/15 shrink-0">
        {/* Toggle Switch via shared SegmentedControl */}
        <SegmentedControl
          ariaLabel="Regionale weergave"
          size="sm"
          layout="equal"
          variant="subtle"
          className="w-full"
          options={[
            {
              id: "orgs" as const,
              icon: <BuildingsBoldIcon className="h-3.5 w-3.5 shrink-0" />,
              label: `Organisaties (${rawOrgs.length})`,
            },
            {
              id: "talent" as const,
              icon: <UsersGroupRoundedBoldIcon className="h-3.5 w-3.5 shrink-0" />,
              label: `Professionals (${
                matchingPeople.length > 0
                  ? matchingPeople.length.toLocaleString("nl-NL")
                  : classItem.talentCount.toLocaleString("nl-NL")
              })`,
            },
          ]}
          value={activeTab}
          onChange={setActiveTab}
        />

        {/* Search & Sort Controls */}
        <div className="flex items-center gap-2">
          {/* Search Bar */}
          <div className="relative flex-1 min-w-0">
            <MagnifierBoldIcon className="absolute left-2.5 top-2.5 h-3.5 w-3.5 text-slate-400" />
            <input
              className="w-full rounded-full border border-black/10 dark:border-white/[0.12] bg-white/75 dark:bg-white/[0.06] py-1.5 pl-8 pr-7 text-xs text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none focus:ring-1 focus:ring-[#021c4d] dark:focus:ring-amber-400"
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={activeTab === "orgs" ? "Zoek organisatie" : "Zoek rol of werkgever"}
              type="text"
              value={searchQuery}
            />
            {searchQuery && (
              <button
                className="absolute right-2 top-2.5 text-slate-400 hover:text-slate-600 dark:hover:text-white cursor-pointer"
                onClick={() => setSearchQuery("")}
                type="button"
              >
                <CloseCircleBoldIcon className="h-3.5 w-3.5" />
              </button>
            )}
          </div>

          {/* Sort Dropdown */}
          <div className="relative shrink-0">
            <select
              value={activeTab === "orgs" ? orgSort : personSort}
              onChange={(e) => {
                if (activeTab === "orgs") {
                  setOrgSort(e.target.value as OrgSort);
                } else {
                  setPersonSort(e.target.value as PersonSort);
                }
              }}
              aria-label="Sorteren"
              className="h-8 pl-2.5 pr-6 rounded-xl border border-black/10 dark:border-white/[0.12] bg-white/75 dark:bg-white/[0.06] text-[11px] font-ui font-semibold text-slate-700 dark:text-slate-200 focus:outline-none focus:ring-1 focus:ring-[#021c4d] dark:focus:ring-amber-400 cursor-pointer appearance-none shadow-2xs"
            >
              <option className="bg-white text-slate-900 dark:bg-[#1e2027] dark:text-white" value="talent-desc">Professionals ↓</option>
              <option className="bg-white text-slate-900 dark:bg-[#1e2027] dark:text-white" value="talent-asc">Professionals ↑</option>
              <option className="bg-white text-slate-900 dark:bg-[#1e2027] dark:text-white" value="alpha-asc">A → Z</option>
              <option className="bg-white text-slate-900 dark:bg-[#1e2027] dark:text-white" value="alpha-desc">Z → A</option>
            </select>
            <div className="pointer-events-none absolute right-2 top-1/2 -translate-y-1/2 text-slate-400 text-[8px]">
              ▼
            </div>
          </div>
        </div>
      </div>

      {/* 3. List Container */}
      <div className="flex-1 overflow-y-auto p-3.5 space-y-2">
        {activeTab === "orgs" ? (
          filteredOrgs.length === 0 ? (
            <div className="py-12 text-center text-xs text-slate-400">
              Geen organisaties gevonden voor deze zoekopdracht.
            </div>
          ) : (
            <>
              {filteredOrgs.slice(0, visibleOrgsLimit).map((org) => {
                const fullOrg = resolveCanonicalOrganization(
                  {
                    matchedOrgId: org.matchedOrgId,
                    id: org.id,
                    name: org.name,
                  },
                  orgLookup,
                  {
                    type: "corporate",
                    pillar: org.segment || "Cross-cutting",
                    city: org.city || cityName,
                    fteEnergyEstimate: org.talent || 1,
                  },
                );

                return (
                  <div
                    key={org.id}
                    onClick={() => {
                      onSelectOrganization?.(fullOrg);
                    }}
                    className="p-3 rounded-2xl liquid-glass-tile hover:bg-white/75 dark:hover:bg-white/[0.09] hover:border-[#021c4d]/35 dark:hover:border-amber-400/35 hover:shadow-xs transition-[background-color,border-color,box-shadow] duration-150 group cursor-pointer"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <div className="flex items-center gap-1.5">
                          <h4 className="font-heading font-semibold text-xs text-slate-900 dark:text-white group-hover:text-[#021c4d] dark:group-hover:text-amber-400 transition-colors truncate">
                            {org.name}
                          </h4>
                          <SquareArrowRightUpBoldIcon className="h-3 w-3 text-slate-400 group-hover:text-[#021c4d] dark:group-hover:text-amber-400 opacity-0 group-hover:opacity-100 transition-opacity shrink-0" />
                        </div>
                        <div className="flex flex-wrap items-center gap-1.5 mt-1">
                          <span className="text-[10px] font-ui px-2 py-0.5 rounded-full bg-black/[0.05] dark:bg-white/10 text-slate-700 dark:text-slate-200 font-medium">
                            {org.segment || "Energiesector"}
                          </span>
                          {org.sizeClass && (
                            <span className="text-[10px] font-ui px-2 py-0.5 rounded-full bg-black/[0.04] dark:bg-white/[0.08] text-slate-600 dark:text-slate-300">
                              {org.sizeClass}
                            </span>
                          )}
                        </div>
                      </div>

                      <div className="text-right shrink-0">
                        <span className="font-heading font-bold text-xs text-[#021c4d] dark:text-amber-400 tabular-nums">
                          {org.talent.toLocaleString()}
                        </span>
                        <span className="block text-[9px] text-slate-500 dark:text-slate-400 font-ui">
                          professionals
                        </span>
                      </div>
                    </div>
                  </div>
                );
              })}
              {visibleOrgsLimit < filteredOrgs.length && (
                <div className="pt-2 text-center">
                  <button
                    type="button"
                    onClick={() => setVisibleOrgsLimit((prev) => prev + 30)}
                    className="px-4 py-1.5 rounded-xl bg-black/[0.05] dark:bg-white/10 hover:bg-black/10 dark:hover:bg-white/[0.16] text-xs font-semibold text-slate-700 dark:text-slate-200 transition-colors cursor-pointer"
                  >
                    + Toon meer ({filteredOrgs.length - visibleOrgsLimit} overig)
                  </button>
                </div>
              )}
            </>
          )
        ) : filteredPeople.length === 0 ? (
          <div className="py-12 text-center text-xs text-slate-400">
            {matchingPeople.length === 0
              ? "Geen individuele profielen beschikbaar voor deze selectie."
              : "Geen professionals gevonden voor deze zoekopdracht."}
          </div>
        ) : (
          <>
            {filteredPeople.slice(0, visiblePeopleLimit).map((person) => {
              const employer = orgMap.get(person.currentOrgId || "") || ({
                id: person.currentOrgId || "unknown",
                name: (person.currentOrgId ? rawOrgMap.get(person.currentOrgId)?.name : undefined) || "Organisatie",
                location: {
                  city: cityName,
                  country: "Nederland",
                  lat: 51.9244,
                  lng: 4.4777,
                },
                pillar: person.expertise?.[0] || "Overig",
                type: "corporate",
                phase: "mature",
                fteEnergyEstimate: 1,
                connections: [],
              } as unknown as Organization);

              return (
                <div
                  key={person.id}
                  onClick={() => {
                    onSelectPerson?.(person, employer);
                  }}
                  className="p-3 rounded-2xl liquid-glass-tile hover:bg-white/75 dark:hover:bg-white/[0.09] hover:border-[#021c4d]/35 dark:hover:border-amber-400/35 hover:shadow-xs transition-[background-color,border-color,box-shadow] duration-150 cursor-pointer group"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      {/* 1. Name of the Person */}
                      <div className="flex items-center gap-1.5">
                        <h4 className="font-ui font-semibold text-xs text-slate-900 dark:text-white group-hover:text-[#021c4d] dark:group-hover:text-amber-400 transition-colors truncate">
                          {person.name || person.role || "Energieprofessional"}
                        </h4>
                        <SquareArrowRightUpBoldIcon className="h-3 w-3 text-slate-400 group-hover:text-[#021c4d] dark:group-hover:text-amber-400 opacity-0 group-hover:opacity-100 transition-opacity shrink-0" />
                      </div>

                      {/* 2. Organization in Grey */}
                      {employer && (
                        <p className="text-[11px] font-medium text-slate-500 dark:text-slate-400 truncate mt-0.5">
                          {employer.name}
                        </p>
                      )}

                      {/* 3. Role & Pillar Badges */}
                      <div className="flex items-center gap-1.5 mt-1.5 flex-wrap">
                        {person.role && person.role !== person.name && (
                          <span className="text-[10px] font-ui text-slate-600 dark:text-slate-300 font-medium truncate max-w-[210px]">
                            {person.role}
                          </span>
                        )}
                        <span className="text-[9.5px] font-ui px-2 py-0.5 rounded-full bg-sky-100 dark:bg-sky-950/70 text-sky-700 dark:text-sky-300 font-semibold">
                          {employer?.pillar || person.expertise?.[0] || "Energie"}
                        </span>
                        {person.transitionStatus && (
                          <span className="text-[9.5px] font-ui px-2 py-0.5 rounded-full bg-black/[0.05] dark:bg-white/10 text-slate-600 dark:text-slate-300 capitalize">
                            {person.transitionStatus}
                          </span>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}

            {visiblePeopleLimit < filteredPeople.length && (
              <div className="pt-2 text-center">
                <button
                  type="button"
                  onClick={() => setVisiblePeopleLimit((prev) => prev + 40)}
                  className="px-4 py-1.5 rounded-xl bg-black/[0.05] dark:bg-white/10 hover:bg-black/10 dark:hover:bg-white/[0.16] text-xs font-semibold text-slate-700 dark:text-slate-200 transition-colors cursor-pointer"
                >
                  + Toon meer ({filteredPeople.length - visiblePeopleLimit} overig)
                </button>
              </div>
            )}
          </>
        )}
      </div>
    </SlideOverDrawer>
  );
});
RegionalClassDrawer.displayName = "RegionalClassDrawer";
