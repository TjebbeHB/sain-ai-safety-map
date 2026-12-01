import React, { useState, useRef, useEffect, useMemo, useDeferredValue } from "react";
import { CloseCircleBoldIcon, MagnifierBoldIcon } from "../icons";
import type { Organization, Person } from "../../types/ecosystem";
import { useTranslation, translatePillar } from "../../lib/i18n";
import { colorForPillar } from "../../lib/colors";
import { formatCityName } from "../../lib/domUtils";

interface GlobalSearchBarProps {
  organizations: Organization[];
  people: Person[];
  onSelectOrganization: (org: Organization) => void;
  onSelectPerson?: (person: Person, org: Organization) => void;
}

type SearchEntry =
  | { kind: "org"; org: Organization }
  | { kind: "person"; person: Person; org?: Organization };

export const GlobalSearchBar: React.FC<GlobalSearchBarProps> = ({
  organizations,
  people,
  onSelectOrganization,
  onSelectPerson,
}) => {
  const { t } = useTranslation();
  const [query, setQuery] = useState("");
  const deferredQuery = useDeferredValue(query);
  const [isOpen, setIsOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState(-1);
  const containerRef = useRef<HTMLDivElement>(null);

  const orgMap = useMemo(() => {
    return new Map(organizations.map((o) => [o.id, o]));
  }, [organizations]);

  // Close dropdown on outside click
  useEffect(() => {
    const handleOutsideClick = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setIsOpen(false);
        setActiveIndex(-1);
      }
    };
    document.addEventListener("mousedown", handleOutsideClick);
    return () => document.removeEventListener("mousedown", handleOutsideClick);
  }, []);

  const { orgResults, peopleResults, flatEntries } = useMemo(() => {
    if (!deferredQuery.trim()) {
      return { orgResults: [] as Organization[], peopleResults: [] as Person[], flatEntries: [] as SearchEntry[] };
    }
    const q = deferredQuery.toLowerCase().trim();

    const matchedOrgs = organizations
      .filter((org) => {
        return (
          org.name.toLowerCase().includes(q) ||
          (org.shortName || "").toLowerCase().includes(q) ||
          org.location?.city?.toLowerCase().includes(q) ||
          org.pillar?.toLowerCase().includes(q) ||
          (org.departments || []).some((d) => d.name.toLowerCase().includes(q))
        );
      })
      .slice(0, 5);

    const matchedPeople = (people || [])
      .filter((person) => {
        return (
          person.name.toLowerCase().includes(q) ||
          (person.role && person.role.toLowerCase().includes(q))
        );
      })
      .slice(0, 5);

    const flat: SearchEntry[] = [
      ...matchedOrgs.map((org): SearchEntry => ({ kind: "org", org })),
      ...matchedPeople.map((person): SearchEntry => ({
        kind: "person",
        person,
        org: orgMap.get(person.currentOrgId),
      })),
    ];

    return { orgResults: matchedOrgs, peopleResults: matchedPeople, flatEntries: flat };
  }, [organizations, people, deferredQuery, orgMap]);

  const hasResults = flatEntries.length > 0;

  const selectEntry = (entry: SearchEntry) => {
    if (entry.kind === "org") {
      onSelectOrganization(entry.org);
    } else if (entry.org) {
      if (onSelectPerson) {
        onSelectPerson(entry.person, entry.org);
      } else {
        onSelectOrganization(entry.org);
      }
    }
    setIsOpen(false);
    setQuery("");
    setActiveIndex(-1);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Escape") {
      setIsOpen(false);
      setActiveIndex(-1);
      return;
    }
    if (!hasResults) return;
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setIsOpen(true);
      setActiveIndex((prev) => (prev + 1) % flatEntries.length);
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setIsOpen(true);
      setActiveIndex((prev) => (prev <= 0 ? flatEntries.length - 1 : prev - 1));
    } else if (e.key === "Enter" && activeIndex >= 0 && flatEntries[activeIndex]) {
      e.preventDefault();
      selectEntry(flatEntries[activeIndex]);
    }
  };

  return (
    <div className="relative w-full max-w-md" ref={containerRef}>
      <div className="relative flex items-center">
        <MagnifierBoldIcon className="absolute left-3 h-4 w-4 text-slate-400 pointer-events-none" />

        <input
          className="w-full h-9 rounded-full border border-black/[0.08] dark:border-white/[0.12] bg-white/75 dark:bg-[#25272e]/85 pl-9 pr-8 text-xs font-ui font-semibold tracking-[0.01em] text-slate-900 placeholder-slate-400 dark:text-slate-100 dark:placeholder-slate-400 transition-colors shadow-2xs focus:border-[#021c4d] dark:focus:border-sain-glow focus:bg-white dark:focus:bg-[#2e313a] focus:outline-none focus:ring-2 focus:ring-[#021c4d]/15 dark:focus:ring-sain-glow/20"
          onChange={(e) => {
            setQuery(e.target.value);
            setIsOpen(true);
            setActiveIndex(-1);
          }}
          onFocus={() => setIsOpen(true)}
          onKeyDown={handleKeyDown}
          placeholder={t("searchPlaceholder")}
          type="text"
          value={query}
        />

        {query && (
          <button
            aria-label={t("clear")}
            className="absolute right-3 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 cursor-pointer"
            onClick={() => {
              setQuery("");
              setIsOpen(false);
              setActiveIndex(-1);
            }}
            type="button"
          >
            <CloseCircleBoldIcon className="h-4 w-4" />
          </button>
        )}
      </div>

      {isOpen && hasResults && (
        <div className="absolute top-full left-0 mt-2 w-full rounded-2xl bg-white/[0.95] dark:bg-[#1e2029]/[0.96] backdrop-blur-2xl backdrop-saturate-[185%] border border-black/[0.09] dark:border-white/[0.14] shadow-glass py-2 z-[1200] max-h-96 overflow-y-auto animate-in fade-in-0 zoom-in-95 duration-150">
          {orgResults.length > 0 && (
            <div>
              <div className="px-3.5 py-1 text-[10px] font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500">
                {t("organizations")}
              </div>
              {orgResults.map((org, idx) => {
                const isHighlighted = activeIndex === idx;
                const cityLabel = formatCityName(org.location?.city);
                const pillarLabel = translatePillar(org.pillar, t);
                return (
                  <button
                    className={`flex w-full items-center justify-between px-3.5 py-2 text-left text-sm transition cursor-pointer ${
                      isHighlighted
                        ? "bg-[#021c4d]/10 dark:bg-white/10"
                        : "hover:bg-black/[0.04] dark:hover:bg-white/[0.06]"
                    }`}
                    key={org.id}
                    onClick={() => selectEntry({ kind: "org", org })}
                    type="button"
                  >
                    <div className="flex items-center gap-2.5 min-w-0 pr-3">
                      <span
                        className="h-2.5 w-2.5 rounded-full shrink-0"
                        style={{ backgroundColor: colorForPillar(org.pillar) }}
                        title={pillarLabel}
                      />
                      <span className="font-semibold text-slate-900 truncate dark:text-slate-100" data-full-text={org.name}>
                        {org.name}
                      </span>
                    </div>
                    {cityLabel && (
                      <span className="text-xs font-normal text-slate-400 dark:text-slate-400 shrink-0">
                        {cityLabel}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          )}

          {peopleResults.length > 0 && (
            <div className={orgResults.length > 0 ? "border-t border-black/5 dark:border-white/10 pt-1 mt-1" : ""}>
              <div className="px-3.5 py-1 text-[10px] font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500">
                {t("professionals")}
              </div>
              {peopleResults.map((person, pIdx) => {
                const org = orgMap.get(person.currentOrgId);
                const flatIdx = orgResults.length + pIdx;
                const isHighlighted = activeIndex === flatIdx;
                return (
                  <button
                    className={`flex w-full items-center justify-between px-3.5 py-2 text-left text-sm transition cursor-pointer ${
                      isHighlighted
                        ? "bg-[#021c4d]/10 dark:bg-white/10"
                        : "hover:bg-black/[0.04] dark:hover:bg-white/[0.06]"
                    }`}
                    key={person.id}
                    onClick={() => selectEntry({ kind: "person", person, org })}
                    type="button"
                  >
                    <div className="min-w-0 pr-2">
                      <p className="font-semibold text-xs text-slate-900 dark:text-white truncate">
                        {person.name}
                      </p>
                      <p className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
                        {person.role} {org ? `• ${org.name}` : ""}
                      </p>
                    </div>
                    {org && (
                      <span
                        className="h-2 w-2 rounded-full shrink-0 shadow-xs"
                        style={{ backgroundColor: colorForPillar(org.pillar) }}
                      />
                    )}
                  </button>
                );
              })}
            </div>
          )}
        </div>
      )}
    </div>
  );
};
