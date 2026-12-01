import { formatTalentCount } from "../../lib/publicEdition";
import React from "react";
import type { Organization } from "../../types/ecosystem";
import type { GeneratedCompanyReport } from "../../lib/companyReportEngine";
import { getCanonicalOrganizationDescription } from "../../lib/orgResolver";
import { useTranslation } from "../../lib/i18n";
import { BuildingsBoldIcon } from "../icons";

export interface CompanyDossierSummaryCardProps {
  organization: Organization;
  dossierSummary?: GeneratedCompanyReport | null;
  showSummaryBullets?: boolean;
  showDescriptionCard?: boolean;
  compactDescription?: boolean;
}

/**
 * Shared company dossier bullet card and canonical organization description.
 * Using this across CompanyDetailsDrawer and PersonCoalitionDrawer guarantees
 * that every click path displays identical company text.
 */
export const CompanyDossierSummaryCard: React.FC<CompanyDossierSummaryCardProps> = ({
  organization,
  dossierSummary,
  showSummaryBullets = true,
  showDescriptionCard = true,
  compactDescription = false,
}) => {
  const { t } = useTranslation();
  const canonicalDescription = getCanonicalOrganizationDescription(organization);

  return (
    <>
      {showSummaryBullets && dossierSummary && (
        <div className="rounded-2xl liquid-glass-tile p-4 space-y-2.5">
          <div className="flex items-center justify-between gap-2">
            <h4 className="font-heading font-bold text-sm text-[#021c4d] dark:text-sain-glow flex items-center gap-2">
              <BuildingsBoldIcon className="h-4 w-4 shrink-0" />
              <span>{t("strategicDossierSummary") || "Samenvatting Organisatiedossier"}</span>
            </h4>
          </div>
          <ul className="space-y-2 text-xs text-slate-700 dark:text-slate-200 leading-relaxed">
            <li className="flex items-start gap-2">
              <span className="mt-1.5 h-1.5 w-1.5 rounded-full bg-[#021c4d] dark:bg-sain-glow shrink-0" />
              <span>
                <strong className="text-slate-900 dark:text-white">{t("positionAndRole")}</strong>{" "}
                {dossierSummary.archetypeLabel} binnen {dossierSummary.pillarDisplayLabel} (
                {dossierSummary.actorGroupLabel}, {dossierSummary.phaseLabel}) in {dossierSummary.city}.
              </span>
            </li>
            <li className="flex items-start gap-2">
              <span className="mt-1.5 h-1.5 w-1.5 rounded-full bg-violet-600 dark:bg-violet-400 shrink-0" />
              <span>
                <strong className="text-slate-900 dark:text-white">{t("recommendedDepartment")}</strong>{" "}
                {dossierSummary.recommendedDepartment}
                {dossierSummary.chapter2TalentAndWings.departmentWings.length > 1
                  ? ` (o.a. ook ${dossierSummary.chapter2TalentAndWings.departmentWings.slice(1, 3).join(", ")})`
                  : ""}
                .
              </span>
            </li>
            <li className="flex items-start gap-2">
              <span className="mt-1.5 h-1.5 w-1.5 rounded-full bg-sain-orange shrink-0" />
              <span>
                <strong className="text-slate-900 dark:text-white">{t("networkZH")}</strong>{" "}
                {dossierSummary.metrics.partnerOrgsCount} partnerorganisaties &amp;{" "}
                {dossierSummary.metrics.totalProjectCollabs} projectkoppelingen
                {dossierSummary.chapter3NetworkAndProjects.topPartners.length > 0
                  ? ` (o.a. ${dossierSummary.chapter3NetworkAndProjects.topPartners
                      .slice(0, 3)
                      .map((p) => p.partnerName)
                      .join(", ")})`
                  : ""}
                .
              </span>
            </li>
            <li className="flex items-start gap-2">
              <span className="mt-1.5 h-1.5 w-1.5 rounded-full bg-emerald-600 dark:bg-emerald-400 shrink-0" />
              <span>
                <strong className="text-slate-900 dark:text-white">{t("projectsAndSubsidies")}</strong>{" "}
                {dossierSummary.chapter3NetworkAndProjects.flagshipProjects.length > 0
                  ? `O.a. '${dossierSummary.chapter3NetworkAndProjects.flagshipProjects.slice(0, 2).join("' en '")}'`
                  : "Nog geen CORDIS/MIT-projecttitel gekoppeld; kansrijk voor nieuwe ketenintroductie"}
                {dossierSummary.chapter3NetworkAndProjects.subsidySchemes.length > 0
                  ? ` (${dossierSummary.chapter3NetworkAndProjects.subsidySchemes.join(", ")})`
                  : ""}
                .
              </span>
            </li>
            <li className="flex items-start gap-2">
              <span className="mt-1.5 h-1.5 w-1.5 rounded-full bg-sky-600 dark:bg-sky-400 shrink-0" />
              <span>
                <strong className="text-slate-900 dark:text-white">{t("talentProfile")}</strong>{" "}
                {formatTalentCount(organization, dossierSummary.metrics.verifiedProfessionalsCount, "nl-NL")} {t("professionals")}
                {dossierSummary.metrics.cleanOrTransitionPct > 0
                  ? `, waarvan ${dossierSummary.metrics.cleanOrTransitionPct}% ${t("cleanEnergy")} of in transitie`
                  : ""}
                {dossierSummary.chapter2TalentAndWings.topFormerEmployers.length > 0
                  ? ` (instroom vanuit o.a. ${dossierSummary.chapter2TalentAndWings.topFormerEmployers
                      .slice(0, 2)
                      .map((e) => e.name)
                      .join(", ")})`
                  : ""}
                .
              </span>
            </li>
          </ul>
        </div>
      )}

      {showDescriptionCard && canonicalDescription && (
        compactDescription ? (
          <div>
            <span className="font-heading font-semibold text-xs text-neutral-700 dark:text-neutral-300 block">
              Over {organization.name}
            </span>
            <p className="text-xs text-neutral-600 dark:text-neutral-400 leading-relaxed mt-0.5">
              {canonicalDescription}
            </p>
          </div>
        ) : (
          <div className="rounded-2xl liquid-glass-tile p-4 space-y-2">
            <h4 className="font-heading font-semibold text-base text-sain-navy dark:text-white">
              {t("profileAndActivities")}
            </h4>
            <p className="text-sm leading-relaxed text-slate-800 dark:text-slate-200 font-medium">
              {canonicalDescription}
            </p>
          </div>
        )
      )}
    </>
  );
};
