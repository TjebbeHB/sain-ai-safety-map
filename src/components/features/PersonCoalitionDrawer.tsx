import React, { useMemo, useState, useEffect, useRef } from "react";
import {
  AltArrowDownBoldIcon,
  AltArrowUpBoldIcon,
  BoltBoldIcon,
  DocumentTextBoldIcon,
  SquareArrowRightUpBoldIcon,
  UsersGroupRoundedBoldIcon,
} from "../icons";
import type { EcosystemData, Organization } from "../../types/ecosystem";
import { ARCHETYPE_LABELS, type CoalitionSeat } from "../../lib/coalitionEngine";
import { generateOrganizationInvitationMail } from "../../lib/reportAndMailEngine";
import type { CoalitionGroup } from "../views/MatchmakingView";
import { colorForActorGroup } from "../../lib/colors";
import { DRAWER_LAYOUT_CONFIG } from "../../lib/ecosystemConfig";
import { translateActorGroup } from "../../lib/actorGroups";
import { PersonLinkButton } from "../common/PersonLinkButton";
import { CompanyLogo } from "../common/CompanyLogo";
import { SlideOverDrawer } from "../common/SlideOverDrawer";
import { CompanyDossierSummaryCard } from "../common/CompanyDossierSummaryCard";
import { PersonProfileAccordionBody } from "../common/PersonProfileAccordionBody";
import { TransitionStatusBadge } from "../common/TransitionStatusBadge";
import {
  formatLogicalDepartmentName,
  getLogicalOrgName,
  parseConnectionReason,
} from "../../lib/rationaleUtils";
import { useTranslation } from "../../lib/i18n";
import { handleTruncationHover } from "../../lib/domUtils";

export interface PersonCoalitionDrawerProps {
  seat: CoalitionSeat;
  group: CoalitionGroup;
  onClose: () => void;
  onSelectSeat: (seat: CoalitionSeat) => void;
  onSelectOrganization?: (org: Organization) => void;
  onOpenCompanyReport?: (org: Organization) => void;
  onOpenReportModal?: (tab: "report" | "invitations", orgId?: string) => void;
  fullData?: EcosystemData | null;
  activeView?: string;
}

function getInitials(name: string): string {
  if (!name) return "??";
  const parts = name.trim().split(/\s+/);
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

export const PersonCoalitionDrawer: React.FC<PersonCoalitionDrawerProps> = ({
  seat,
  group,
  onClose,
  onSelectSeat,
  onSelectOrganization,
  onOpenCompanyReport,
  onOpenReportModal,
  fullData,
  activeView,
}) => {
  const { t, language } = useTranslation();
  // State for active expanded card
  const selectedSeatKey = seat.org?.id || seat.id || seat.person?.id || null;
  const [expandedPersonId, setExpandedPersonId] = useState<string | null>(selectedSeatKey);
  const [copiedOrgMailId, setCopiedOrgMailId] = useState<string | null>(null);
  const expandedPersonRef = useRef<HTMLDivElement | null>(null);

  // Sync expanded card whenever selected seat changes
  useEffect(() => {
    setExpandedPersonId(seat.org?.id || seat.id || seat.person?.id || null);
  }, [seat.org?.id, seat.id, seat.person?.id]);

  // Smooth scroll to expanded card if needed
  useEffect(() => {
    if (expandedPersonId && expandedPersonRef.current) {
      expandedPersonRef.current.scrollIntoView({ behavior: "smooth", block: "nearest" });
    }
  }, [expandedPersonId]);

  // Fast Org Map for Career Step employer name resolution
  const orgMap = useMemo(() => {
    const map = new Map<string, Organization>();
    if (fullData?.organizations) {
      for (const o of fullData.organizations) {
        map.set(o.id, o);
      }
    }
    return map;
  }, [fullData]);

  const activeGroupTitle = group.title || group.name;
  const hasDoubleTopHeader =
    activeView === "map" || activeView === "network" || activeView === "matchmaker";
  const topOffset = hasDoubleTopHeader
    ? DRAWER_LAYOUT_CONFIG.topOffsets.withExplorerBar
    : DRAWER_LAYOUT_CONFIG.topOffsets.default;

  return (
    <SlideOverDrawer
      ariaLabel={t("workgroupParticipants", { title: activeGroupTitle })}
      closeLabel={t("closeDrawer")}
      headerLeft={
        <>
          <h2
            className="font-heading font-semibold text-lg text-sain-navy dark:text-white leading-tight truncate"
            data-full-text={activeGroupTitle}
            title={activeGroupTitle}
          >
            {activeGroupTitle}
          </h2>
          <span
            className="text-xs font-ui font-semibold text-neutral-500 dark:text-neutral-400 shrink-0 flex items-center gap-1"
            title={`${group.seats.length} geselecteerde organisaties`}
          >
            <UsersGroupRoundedBoldIcon className="h-3.5 w-3.5 text-slate-400" />
            <span>{group.seats.length} org.</span>
          </span>
        </>
      }
      onClose={onClose}
      topClass={topOffset}
      widthClass={DRAWER_LAYOUT_CONFIG.widths.coalition}
      zIndexClass={DRAWER_LAYOUT_CONFIG.zIndex.coalition}
    >

        {/* 2. Deelnemerslijst (Exacte Verkenner Accordeon-Stijl) */}
        <div className="flex-1 overflow-y-auto p-5 space-y-2.5">
          {group.seats.map((currSeat) => {
            const org = currSeat.org;
            const person = currSeat.person;
            const seatKey = org?.id || currSeat.id || person?.id;
            const isExpanded = expandedPersonId === seatKey;
            const actorBg = colorForActorGroup(currSeat.actorGroup);
            const logicalOrgName = org ? getLogicalOrgName(org.name) : "";
            const displayName = logicalOrgName || person?.name || "Organisatie";
            const initials = getInitials(displayName);

            return (
              <div
                key={seatKey}
                ref={isExpanded ? expandedPersonRef : null}
                className={`rounded-2xl transition-[border-color,background-color,box-shadow] duration-200 ease-apple ${
                  isExpanded
                    ? "border border-[#ff6025]/45 dark:border-sain-glow/45 bg-white/75 dark:bg-white/[0.10] shadow-md ring-1 ring-[#ff6025]/15 dark:ring-sain-glow/20"
                    : "liquid-glass-tile hover:bg-white/65 dark:hover:bg-white/[0.09] hover:border-black/15 dark:hover:border-white/15"
                }`}
              >
                {/* Clickable Header Row: bovenrij met logo/naam links & iconen rechts; volledige breedte voor badge en toelichting */}
                <button
                  type="button"
                  onClick={() => {
                    const nextId = isExpanded ? null : (seatKey || null);
                    setExpandedPersonId(nextId);
                    if (!isExpanded) {
                      onSelectSeat(currSeat);
                    }
                  }}
                  className="w-full p-3.5 text-left cursor-pointer"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-start gap-2.5 min-w-0 flex-1">
                      {/* Favicon / Avatar */}
                      {org ? (
                        <CompanyLogo org={org} size="sm" />
                      ) : (
                        <div
                          className="h-8 w-8 rounded-lg flex items-center justify-center text-white shrink-0 font-bold text-xs select-none shadow-2xs"
                          style={{ backgroundColor: actorBg }}
                        >
                          {initials}
                        </div>
                      )}

                      <div className="min-w-0 flex-1">
                        <h4
                          className="font-bold text-sm text-[#021c4d] dark:text-white truncate"
                          data-full-text={displayName}
                          onMouseEnter={handleTruncationHover(displayName)}
                        >
                          {displayName}
                        </h4>
                        <p
                          className="line-clamp-1 text-xs text-slate-500 dark:text-slate-400 leading-snug mt-0.5"
                          data-full-text={person?.role || `${translateActorGroup(currSeat.actorGroup)} • ${org?.pillar || "Energietransitie"}`}
                          onMouseEnter={handleTruncationHover(person?.role || `${translateActorGroup(currSeat.actorGroup)} • ${org?.pillar || "Energietransitie"}`)}
                        >
                          {person?.role || `${translateActorGroup(currSeat.actorGroup)} • ${org?.pillar || "Energietransitie"}`}
                        </p>
                        {org && (
                          <p className="text-[11px] text-slate-500 dark:text-slate-400 font-medium truncate mt-0.5">
                            {org.location?.city || org.city || "Zuid-Holland"}
                            {org.fteEnergyEstimate ? ` • ~${org.fteEnergyEstimate} FTE` : ""}
                          </p>
                        )}
                      </div>
                    </div>

                    <div className="flex items-center gap-1.5 shrink-0">
                      {person ? (
                        <PersonLinkButton
                          person={person}
                          orgName={org?.name}
                          orgWebsite={org?.website}
                          size="md"
                        />
                      ) : org?.website ? (
                        <a
                          href={org.website.startsWith("http") ? org.website : `https://${org.website}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          onClick={(e) => e.stopPropagation()}
                          className="flex h-7 w-7 items-center justify-center rounded-lg bg-black/5 hover:bg-black/10 dark:bg-[#2e313a] dark:hover:bg-[#383b46] border border-transparent dark:border-white/[0.06] text-neutral-500 dark:text-neutral-400 hover:text-neutral-800 dark:hover:text-white transition cursor-pointer"
                          title={`Website van ${org.name}`}
                        >
                          <SquareArrowRightUpBoldIcon className="h-3.5 w-3.5" />
                        </a>
                      ) : null}

                      {currSeat.subTableLabel && (
                        <span className="rounded-full bg-black/5 dark:bg-[#2e313a] dark:border dark:border-white/[0.06] px-2 py-0.5 text-[10px] font-semibold text-neutral-600 dark:text-neutral-300">
                          {currSeat.subTableLabel}
                        </span>
                      )}

                      <div className="p-0.5 text-slate-400">
                        {isExpanded ? (
                          <AltArrowUpBoldIcon className="h-4 w-4" />
                        ) : (
                          <AltArrowDownBoldIcon className="h-4 w-4" />
                        )}
                      </div>
                    </div>
                  </div>

                  {/* Full-width Matchmaker Status & Toelichting */}
                  <div className="w-full mt-2.5 space-y-1.5">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <div className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10.5px] font-semibold bg-[#021c4d]/10 dark:bg-[#25427a]/25 text-[#021c4d] dark:text-[#ff8a5c] border border-[#021c4d]/20 dark:border-white/10">
                        <BoltBoldIcon className="h-3 w-3 shrink-0" />
                        <span>
                          {currSeat.matchScore ?? currSeat.score}% {currSeat.primaryDomain || t("themeLabel") || "Domeinexpert"}
                        </span>
                      </div>

                      <TransitionStatusBadge compact status={person?.transitionStatus} />
                    </div>

                    {(() => {
                      const { rolePart, relationPart } = parseConnectionReason(currSeat.connectionReason);
                      if (!rolePart && !relationPart) return null;

                      return (
                        <div className="w-full text-left space-y-1 block">
                          {rolePart && (
                            <p className="w-full block text-[11.5px] font-semibold text-neutral-800 dark:text-neutral-200 leading-snug break-words hyphens-auto" lang="nl">
                              {rolePart}
                            </p>
                          )}
                          {relationPart && (
                            <p className="w-full block text-[11px] text-neutral-600 dark:text-neutral-400 leading-relaxed break-words hyphens-auto" lang="nl">
                              {relationPart}
                            </p>
                          )}
                        </div>
                      );
                    })()}
                  </div>
                </button>

                {/* Expanded Accordion Body: Losse Grote Rapportknop + Puntsgewijze Samenvatting */}
                {isExpanded && (
                  <div className="px-4 pb-4 pt-3 border-t border-black/5 dark:border-white/[0.06] space-y-3.5 animate-in fade-in duration-150 text-xs">
                    {/* Losse Grote Knop naar Volledig Bedrijfsrapport & PDF */}
                    {org && onOpenCompanyReport && (
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          onOpenCompanyReport(org);
                        }}
                        className="w-full flex items-center justify-between gap-2 rounded-xl bg-gradient-to-r from-[#021c4d] via-[#0b2f6e] to-[#021c4d] hover:from-[#1d1650] hover:to-[#021c4d] text-white py-2.5 px-3.5 text-xs font-ui font-bold shadow-md transition cursor-pointer active:scale-[0.99]"
                      >
                        <span className="flex items-center gap-2 min-w-0">
                          <DocumentTextBoldIcon className="h-4 w-4 text-sain-glow shrink-0" />
                          <span className="truncate">{t("openFullReport") || "Full Report & PDF"}</span>
                        </span>
                        <span className="px-2 py-0.5 rounded bg-white/15 text-[10px] font-bold text-sain-glow shrink-0">
                          Print / PDF &rarr;
                        </span>
                      </button>
                    )}

                    {/* Puntsgewijze Dossier- & Uitnodigingssamenvatting */}
                    {(currSeat.recommendedDepartment || currSeat.recommendedProject || currSeat.targetInviteesHint) && (
                      <div className="rounded-xl bg-[#021c4d]/[0.05] dark:bg-[#25427a]/20 border border-[#021c4d]/15 dark:border-sain-glow/20 p-3.5 space-y-2.5">
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-heading font-bold text-xs text-[#021c4d] dark:text-[#ff8a5c]">
                            Samenvatting &amp; Uitnodigingsadvies
                          </span>
                          {(currSeat.orgArchetypeLabel || currSeat.orgArchetype) && (
                            <span className="rounded-full bg-white/80 dark:bg-[#1e2026]/80 px-2.5 py-0.5 text-[10px] font-semibold text-[#021c4d] dark:text-[#ff8a5c] border border-[#021c4d]/15 dark:border-white/10">
                              {currSeat.orgArchetypeLabel || (currSeat.orgArchetype ? ARCHETYPE_LABELS[currSeat.orgArchetype] : "")}
                            </span>
                          )}
                        </div>

                        <ul className="space-y-1.5 text-xs text-neutral-700 dark:text-neutral-200 leading-relaxed">
                          {currSeat.recommendedDepartment && (
                            <li className="flex items-start gap-2">
                              <span className="mt-1.5 h-1.5 w-1.5 rounded-full bg-[#021c4d] dark:bg-sain-glow shrink-0" />
                              <span>
                                <strong className="text-neutral-900 dark:text-white">Aanbevolen Wing:</strong>{" "}
                                {formatLogicalDepartmentName(currSeat.recommendedDepartment, org?.name)}
                              </span>
                            </li>
                          )}
                          {currSeat.recommendedProject && (
                            <li className="flex items-start gap-2">
                              <span className="mt-1.5 h-1.5 w-1.5 rounded-full bg-emerald-600 dark:bg-emerald-400 shrink-0" />
                              <span>
                                <strong className="text-neutral-900 dark:text-white">Projecthaakje:</strong>{" "}
                                {currSeat.recommendedProject}
                              </span>
                            </li>
                          )}
                          {currSeat.targetInviteesHint && (
                            <li className="flex items-start gap-2">
                              <span className="mt-1.5 h-1.5 w-1.5 rounded-full bg-sain-orange shrink-0" />
                              <span>
                                <strong className="text-neutral-900 dark:text-white">Wie uitnodigen:</strong>{" "}
                                {currSeat.targetInviteesHint}
                              </span>
                            </li>
                          )}
                          {currSeat.sharedProjectsWithGroup && currSeat.sharedProjectsWithGroup.length > 0 && (
                            <li className="flex items-start gap-2">
                              <span className="mt-1.5 h-1.5 w-1.5 rounded-full bg-violet-600 dark:bg-violet-400 shrink-0" />
                              <span>
                                <strong className="text-neutral-900 dark:text-white">Gedeelde tafelpartners:</strong>{" "}
                                {currSeat.sharedProjectsWithGroup
                                  .slice(0, 3)
                                  .map((rel) => `${getLogicalOrgName(rel.partnerName)} (${rel.projectCount}×)`)
                                  .join(", ")}
                              </span>
                            </li>
                          )}
                        </ul>

                        <div className="flex flex-wrap gap-2 pt-1">
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              const mail = generateOrganizationInvitationMail(currSeat, group, {
                                date: "",
                                startTime: "16:00",
                                durationMinutes: 120,
                                location: "",
                                organizerName: "",
                                organizerEmail: "",
                              }, { language });
                              navigator.clipboard.writeText(`Onderwerp: ${mail.subject}\n\n${mail.body}`).catch(() => {});
                              if (currSeat.org?.id) {
                                setCopiedOrgMailId(currSeat.org.id);
                                setTimeout(() => setCopiedOrgMailId(null), 2200);
                              }
                            }}
                            className="flex-1 flex items-center justify-center gap-1.5 py-1.5 px-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-[11px] font-semibold transition-colors cursor-pointer"
                          >
                            <span>
                              {currSeat.org?.id && copiedOrgMailId === currSeat.org.id
                                ? "Mail gekopieerd!"
                                : "Kopieer Uitnodiging"}
                            </span>
                          </button>

                          {onOpenReportModal && (
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                onOpenReportModal("report", org?.id);
                              }}
                              className="flex-1 flex items-center justify-center gap-1.5 py-1.5 px-2.5 rounded-xl bg-white/60 hover:bg-white/85 dark:bg-white/[0.07] dark:hover:bg-white/[0.12] text-[#021c4d] dark:text-sain-glow border border-[#021c4d]/20 dark:border-sain-glow/30 text-[11px] font-semibold transition-colors cursor-pointer"
                            >
                              <span>Bijeenkomstenrapport</span>
                            </button>
                          )}

                          {org && onSelectOrganization && (
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                onSelectOrganization(org);
                              }}
                              className="w-full flex items-center justify-center gap-1.5 py-1.5 px-2.5 rounded-xl bg-white/60 hover:bg-white/85 dark:bg-white/[0.07] dark:hover:bg-white/[0.12] text-neutral-700 dark:text-neutral-200 border border-black/10 dark:border-white/15 text-[11px] font-semibold transition-colors cursor-pointer"
                            >
                              <span>Open zijbalk-profiel (Netwerk &amp; Professionals)</span>
                              <SquareArrowRightUpBoldIcon className="h-3.5 w-3.5 shrink-0" />
                            </button>
                          )}
                        </div>
                      </div>
                    )}

                    {/* Gedeelde Samenwerkingsprojecten binnen deze tafel */}
                    {currSeat.sharedProjectsWithGroup && currSeat.sharedProjectsWithGroup.length > 0 && (
                      <div className="space-y-1.5">
                        <span className="font-heading font-semibold text-xs text-neutral-700 dark:text-neutral-300 block">
                          Gedeelde Projecten aan Deze Tafel ({currSeat.sharedProjectsWithGroup.length})
                        </span>
                        <div className="space-y-1.5">
                          {currSeat.sharedProjectsWithGroup.slice(0, 5).map((rel, idx) => (
                            <div
                              key={`${rel.partnerId}-${idx}`}
                              className="rounded-lg bg-emerald-500/[0.06] border border-emerald-500/20 px-2.5 py-1.5"
                            >
                              <div className="flex items-center justify-between gap-2 font-semibold text-[11px] text-emerald-900 dark:text-emerald-300">
                                <span>Samen met {getLogicalOrgName(rel.partnerName)}</span>
                                <span className="text-[10px] opacity-80">{rel.projectCount}×</span>
                              </div>
                              {rel.projectTitles && rel.projectTitles.length > 0 && (
                                <p className="text-[11px] text-neutral-600 dark:text-neutral-300 mt-0.5 leading-snug">
                                  {rel.projectTitles.slice(0, 2).join(" • ")}
                                </p>
                              )}
                            </div>
                          ))}
                        </div>
                      </div>
                    )}

                    {/* Afdelingen, Faculteiten & Business Units + Flagship Projecten */}
                    {org && ((org.departments && org.departments.length > 0) || (org.flagshipProjects && org.flagshipProjects.length > 0)) && (
                      <div className="space-y-2">
                        {org.departments && org.departments.length > 0 && (
                          <div>
                            <span className="font-heading font-semibold text-xs text-neutral-700 dark:text-neutral-300 block mb-1">
                              Bekende Wings, Afdelingen &amp; Groepen ({org.departments.length})
                            </span>
                            <div className="flex flex-wrap gap-1.5">
                              {org.departments.slice(0, 8).map((dept, idx) => {
                                const cleanDeptName = formatLogicalDepartmentName(dept.name, org.name);
                                const isRec = currSeat.recommendedDepartment && (dept.name === currSeat.recommendedDepartment || cleanDeptName === formatLogicalDepartmentName(currSeat.recommendedDepartment, org.name));
                                return (
                                <span
                                  key={`${dept.name}-${idx}`}
                                  className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[10.5px] font-medium border ${
                                    isRec
                                      ? "bg-[#021c4d]/10 text-[#021c4d] border-[#021c4d]/25 dark:bg-[#ff8a5c]/15 dark:text-[#ff8a5c] dark:border-[#ff8a5c]/30 font-semibold"
                                      : "bg-slate-100 dark:bg-[#2e313a] text-neutral-700 dark:text-neutral-300 border-black/5 dark:border-white/10"
                                  }`}
                                  title={`${dept.category}${dept.headcountEstimate ? ` • ~${dept.headcountEstimate}` : ""}`}
                                >
                                  <span>{cleanDeptName}</span>
                                </span>
                                );
                              })}
                            </div>
                          </div>
                        )}

                        {org.flagshipProjects && org.flagshipProjects.length > 0 && (
                          <div>
                            <span className="font-heading font-semibold text-xs text-neutral-700 dark:text-neutral-300 block mb-1">
                              Innovatieprojecten in Dossier
                            </span>
                            <ul className="list-disc pl-4 space-y-0.5 text-[11px] text-neutral-600 dark:text-neutral-400">
                              {org.flagshipProjects.slice(0, 4).map((proj, idx) => (
                                <li key={`${proj}-${idx}`}>{proj}</li>
                              ))}
                            </ul>
                          </div>
                        )}
                      </div>
                    )}

                    {/* Organisatie Beschrijving & Details + Gedeelde Persoonskaart */}
                    {org && (
                      <div className="space-y-2">
                        <CompanyDossierSummaryCard
                          compactDescription
                          organization={org}
                          showSummaryBullets={false}
                        />
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            onSelectOrganization?.(org);
                          }}
                          className="w-full flex items-center justify-center gap-1.5 py-2 px-3 rounded-xl bg-white/55 hover:bg-white/80 dark:bg-white/[0.07] dark:hover:bg-white/[0.12] border border-black/[0.07] dark:border-white/10 text-xs font-semibold text-[#021c4d] dark:text-white transition cursor-pointer"
                        >
                          <span>{t("viewDetails")}</span>
                          <span>→</span>
                        </button>
                      </div>
                    )}

                    {person && (
                      <PersonProfileAccordionBody
                        orgMap={orgMap}
                        orgWebsite={org?.website}
                        person={person}
                      />
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </SlideOverDrawer>
  );
};
