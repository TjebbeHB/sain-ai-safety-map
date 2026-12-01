import React from "react";
import type { Organization, Person } from "../../types/ecosystem";
import { useTranslation } from "../../lib/i18n";
import { handleTruncationHover } from "../../lib/domUtils";
import {
  getPersonEvidenceUrl,
  getPersonFallbackLinkedInSearchUrl,
  getPersonLinkedInUrl,
} from "../../lib/personUtils";
import {
  CaseMinimalisticBoldIcon,
  ShieldCheckBoldIcon,
  SquareArrowRightUpBoldIcon,
} from "../icons";

export interface PersonProfileAccordionBodyProps {
  person: Person;
  orgMap: Map<string, Organization>;
  orgWebsite?: string;
}

/**
 * Shared expanded profile body for energy professionals (career steps,
 * transition confidence, verified evidence, and LinkedIn actions), ensuring
 * identical presentation in both CompanyDetailsDrawer and PersonCoalitionDrawer.
 */
export const PersonProfileAccordionBody: React.FC<PersonProfileAccordionBodyProps> = ({
  person,
  orgMap,
  orgWebsite,
}) => {
  const { t } = useTranslation();
  const evidenceLink = getPersonEvidenceUrl(person, orgWebsite);
  const directLinkedIn = getPersonLinkedInUrl(person);
  const searchUrl = getPersonFallbackLinkedInSearchUrl(person);
  const hasEvidence =
    (person.officialEvidence && person.officialEvidence.length > 0) ||
    (person.researchEvidence && person.researchEvidence.length > 0);

  return (
    <>
      {person.careerHistory && person.careerHistory.length > 0 && (
        <div>
          <span className="font-heading font-semibold text-base text-sain-navy dark:text-white flex items-center gap-1.5">
            <CaseMinimalisticBoldIcon className="h-4 w-4 text-slate-400" />
            <span>{t("careerAndRoles")}</span>
          </span>
          <div className="mt-1.5 space-y-1.5">
            {person.careerHistory.map((step, idx) => {
              const rawOrg = (step as { orgName?: string }).orgName || step.orgId || "";
              const employerName =
                (step.orgId && orgMap.get(step.orgId)?.name) ||
                (step as { orgName?: string }).orgName ||
                rawOrg.replace(/^external_/, "").replace(/_/g, " ") ||
                t("unknownEmployer");
              const roleLabel = step.role || t("unknownRole");

              return (
                <div
                  className="p-2.5 rounded-xl liquid-glass-tile flex items-start justify-between gap-2"
                  key={`${step.orgId || (step as { orgName?: string }).orgName || "step"}-${step.fromYear}-${idx}`}
                >
                  <div className="min-w-0">
                    <p
                      className="font-semibold text-slate-800 dark:text-slate-200 truncate"
                      data-full-text={roleLabel}
                      onMouseEnter={handleTruncationHover(roleLabel)}
                    >
                      {roleLabel}
                    </p>
                    <p
                      className="text-[11px] text-slate-500 dark:text-slate-400 truncate"
                      data-full-text={employerName}
                      onMouseEnter={handleTruncationHover(employerName)}
                    >
                      {employerName}
                    </p>
                  </div>
                  <div className="text-right shrink-0">
                    <span className="font-medium text-[11px] text-slate-600 dark:text-slate-300 block">
                      {step.fromYear} – {step.toYear ?? t("present")}
                    </span>
                    {step.sectorClass && (
                      <span className="text-[10px] font-bold text-slate-500 dark:text-slate-400 uppercase">
                        {step.sectorClass}
                      </span>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {(person.transitionYear || person.transitionConfidence) && (
        <div className="p-2.5 rounded-xl bg-slate-100/70 dark:bg-[#2e313a]/40 border border-black/5 dark:border-white/[0.06] flex items-center justify-between text-[11px]">
          {person.transitionYear && (
            <div>
              <span className="text-slate-500 dark:text-slate-400">{t("transitionYearLabel")}: </span>
              <span className="font-bold text-[#021c4d] dark:text-white">
                {person.transitionYear}
              </span>
            </div>
          )}
          {person.transitionConfidence && (
            <div>
              <span className="text-slate-500 dark:text-slate-400">{t("confidenceLabel")}: </span>
              <span className="font-bold capitalize text-emerald-700 dark:text-emerald-400">
                {person.transitionConfidence === "high"
                  ? t("confidenceHighVerified")
                  : person.transitionConfidence === "medium"
                  ? t("confidenceMedium")
                  : t("confidenceLowIndicative")}
              </span>
            </div>
          )}
        </div>
      )}

      {hasEvidence && (
        <div>
          <span className="font-heading font-semibold text-base text-sain-navy dark:text-white flex items-center gap-1.5">
            <ShieldCheckBoldIcon className="h-4 w-4 text-emerald-600" />
            <span>{t("verifiedSources")}</span>
          </span>
          <div className="mt-1.5 space-y-1.5">
            {[...(person.officialEvidence || []), ...(person.researchEvidence || [])].map(
              (ev, idx) => (
                <div
                  className="p-2.5 rounded-xl bg-emerald-50/70 dark:bg-emerald-950/20 border border-emerald-200/60 dark:border-emerald-800/40 text-[11px] space-y-1"
                  key={`${ev.sourceUrl || ev.sourceType}-${idx}`}
                >
                  <div className="flex items-center justify-between gap-1">
                    <span className="font-bold text-emerald-900 dark:text-emerald-300">
                      {ev.teamOrProject || ev.role || ev.energyTopic || t("researchProject")}
                    </span>
                    {ev.sourceUrl && (
                      <a
                        className="text-emerald-700 dark:text-emerald-400 hover:underline flex items-center gap-0.5 text-[10px] font-bold"
                        href={ev.sourceUrl}
                        rel="noreferrer"
                        target="_blank"
                      >
                        <span>{t("source")}</span>
                        <SquareArrowRightUpBoldIcon className="h-2.5 w-2.5" />
                      </a>
                    )}
                  </div>
                  {ev.evidenceSnippet && (
                    <p className="text-slate-700 dark:text-slate-300 italic">
                      &ldquo;{ev.evidenceSnippet}&rdquo;
                    </p>
                  )}
                  {(ev.acceptedDate || ev.accessedDate) && (
                    <div className="text-[10px] text-slate-500 dark:text-slate-400">
                      {t("verifiedOn")}: {ev.acceptedDate || ev.accessedDate}
                    </div>
                  )}
                </div>
              ),
            )}
          </div>
        </div>
      )}

      <div className="pt-2 border-t border-black/5 dark:border-white/[0.06] flex flex-wrap items-center gap-2">
        {evidenceLink && (
          <a
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 dark:bg-[#2e313a] dark:hover:bg-[#383b46] border border-transparent dark:border-white/[0.06] text-slate-800 dark:text-slate-200 font-semibold text-xs shadow-2xs transition-colors"
            href={evidenceLink.url}
            rel="noopener noreferrer"
            target="_blank"
          >
            {evidenceLink.sourceType === "openalex" ? (
              <svg className="h-3.5 w-3.5 fill-current text-purple-600 dark:text-purple-400" viewBox="0 0 24 24">
                <path d="M12 3L1 9l4 2.18v6L12 21l7-3.82v-6l2-1.09V17h2V9L12 3zm6.82 6L12 12.72 5.18 9 12 5.28 18.82 9zM17 15.99l-5 2.73-5-2.73v-3.72L12 15l5-2.73v3.72z" />
              </svg>
            ) : (
              <svg className="h-3.5 w-3.5 fill-none stroke-current text-teal-600 dark:text-teal-400" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" viewBox="0 0 24 24">
                <circle cx="12" cy="12" r="10" />
                <path d="M2 12h20M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z" />
              </svg>
            )}
            <span>{evidenceLink.label}</span>
            <SquareArrowRightUpBoldIcon className="h-3 w-3" />
          </a>
        )}

        {directLinkedIn ? (
          <a
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#0a66c2] hover:bg-[#084e8a] text-white font-semibold text-xs shadow-2xs transition-colors"
            href={directLinkedIn}
            rel="noopener noreferrer"
            target="_blank"
          >
            <svg className="h-3.5 w-3.5 fill-current" viewBox="0 0 24 24">
              <path d="M19 3a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h14m-.5 15.5v-5.3a3.26 3.26 0 0 0-3.26-3.26c-.85 0-1.84.52-2.28 1.3v-1.11h-2.79v8.37h2.79v-4.93c0-.77.62-1.4 1.39-1.4a1.4 1.4 0 0 1 1.4 1.4v4.93h2.75M6.46 8.76c-.97 0-1.75-.79-1.75-1.76s.78-1.75 1.75-1.75 1.75.78 1.75 1.75-.78 1.76-1.75 1.76m1.39 9.74v-8.37H5.07v8.37h2.78Z" />
            </svg>
            <span>{t("viewLinkedinProfile")}</span>
            <SquareArrowRightUpBoldIcon className="h-3 w-3" />
          </a>
        ) : (
          <a
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#0a66c2]/10 hover:bg-[#0a66c2]/20 text-[#0a66c2] dark:text-[#38a0f0] border border-[#0a66c2]/30 font-semibold text-xs shadow-2xs transition-colors"
            href={searchUrl}
            rel="noopener noreferrer"
            target="_blank"
          >
            <svg className="h-3.5 w-3.5 fill-current" viewBox="0 0 24 24">
              <path d="M19 3a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h14m-.5 15.5v-5.3a3.26 3.26 0 0 0-3.26-3.26c-.85 0-1.84.52-2.28 1.3v-1.11h-2.79v8.37h2.79v-4.93c0-.77.62-1.4 1.39-1.4a1.4 1.4 0 0 1 1.4 1.4v4.93h2.75M6.46 8.76c-.97 0-1.75-.79-1.75-1.76s.78-1.75 1.75-1.75 1.75.78 1.75 1.75-.78 1.76-1.75 1.76m1.39 9.74v-8.37H5.07v8.37h2.78Z" />
            </svg>
            <span>{t("searchOnLinkedin")}</span>
            <SquareArrowRightUpBoldIcon className="h-3 w-3" />
          </a>
        )}
      </div>
    </>
  );
};
