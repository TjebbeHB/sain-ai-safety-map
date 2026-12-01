import { IS_PUBLIC_EDITION } from "../../lib/publicEdition";
import React, { useEffect, useMemo, useState } from "react";
import { createPortal } from "react-dom";
import {
  BoltBoldIcon,
  BuildingsBoldIcon,
  CheckCircleBoldIcon,
  CloseCircleBoldIcon,
  CopyBoldIcon,
  DocumentTextBoldIcon,
  LayersBoldIcon,
  LetterBoldIcon,
  LightbulbBoldIcon,
  PrinterBoldIcon,
  ShieldCheckBoldIcon,
  SquareArrowRightUpBoldIcon,
  UsersGroupRoundedBoldIcon,
} from "../icons";
import type { EcosystemData, Organization } from "../../types/ecosystem";
import {
  generateCompanyInvitationMail,
  generateCompanyStrategicReport,
  type GeneratedCompanyMail,
  type GeneratedCompanyReport,
} from "../../lib/companyReportEngine";
import type { EventScheduleInput } from "../../lib/reportAndMailEngine";
import type { ReportTone } from "../../lib/reportTemplates";
import { useTranslation, type Language } from "../../lib/i18n";
import { formatCurrencyEur, getReportLocale, type ReportLocaleBundle } from "../../lib/reportLocales";
import {
  getCachedOrgIntelligence,
  loadOrgIntelligence,
  type OrgIntelligenceBundle,
} from "../../lib/orgIntelligence";
import { CompanyLogo } from "../common/CompanyLogo";
import { SegmentedControl } from "@/components/ui/segmented-control";

export interface CompanyReportModalProps {
  isOpen: boolean;
  onClose: () => void;
  organization: Organization | null;
  fullData: EcosystemData;
  initialTab?: "report" | "mail";
}

const REPORT_LANGUAGES: { id: Language; label: string }[] = [
  { id: "nl", label: "NL" },
  { id: "en", label: "EN" },
];

function escapeHtml(raw: string): string {
  return String(raw || "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function buildPrintableCompanyReportHtml(
  report: GeneratedCompanyReport,
  sampleMail: GeneratedCompanyMail,
  toneLabel: string,
  loc: ReportLocaleBundle
): string {
  const {
    metrics,
    chapter1Profile,
    chapter2TalentAndWings,
    chapter3NetworkAndProjects,
    chapter4AgendaAndOpportunities,
  } = report;

  const fteValueStr =
    metrics.fteEnergyEstimate !== null
      ? metrics.fteEnergyEstimate.toLocaleString(loc.dateLocale)
      : metrics.verifiedProfessionalsCount.toLocaleString(loc.dateLocale);

  const fteSubParts: string[] = [];
  if (metrics.totalEmployees) {
    fteSubParts.push(`${metrics.totalEmployees.toLocaleString(loc.dateLocale)} ${loc.ui.kpiTotalFtePrefix}`);
  }
  if (metrics.verifiedProfessionalsCount > 0) {
    fteSubParts.push(`${metrics.verifiedProfessionalsCount.toLocaleString(loc.dateLocale)} prof.`);
  }
  if (metrics.sizeBand) fteSubParts.push(metrics.sizeBand);

  const subsidySub =
    metrics.subsidyTotalEur > 0
      ? `${formatCurrencyEur(metrics.subsidyTotalEur, report.language)} ${loc.ui.kpiSubsidyPrefix} (${metrics.subsidyProjectsCount}×)`
      : `${metrics.distinctProjectsCount} ${loc.ui.kpiUniqueProjectsSub}`;

  const kpiCards = [
    {
      label: loc.ui.kpiFteAndTalent,
      value: `${fteValueStr} FTE`,
      sub: fteSubParts.join(" • ") || loc.ui.kpiRegisteredProfessionals,
      accent: "#021c4d",
      bg: "#eef2f9",
      border: "#d5d1ed",
    },
    {
      label: loc.ui.kpiNetworkConnections,
      value: String(metrics.partnerOrgsCount),
      sub: `${metrics.partnerOrgsCount} ${loc.ui.kpiPartnerOrgsSub} • ${metrics.talentBridgesCount} bridges`,
      accent: "#6d28d9",
      bg: "#f5f3ff",
      border: "#ddd6fe",
    },
    {
      label: loc.ui.kpiProjectsAndSubsidies,
      value:
        metrics.subsidyTotalEur > 0
          ? formatCurrencyEur(metrics.subsidyTotalEur, report.language)
          : String(Math.max(metrics.totalProjectCollabs, metrics.distinctProjectsCount)),
      sub: subsidySub,
      accent: "#ff6025",
      bg: "#fff4ef",
      border: "#ffc4ab",
    },
    {
      label: loc.ui.kpiEcosystemArchetype,
      value: report.archetypeLabel,
      sub: `${report.pillarLabel} • ${report.actorGroupLabel}`,
      accent: "#059669",
      bg: "#ecfdf5",
      border: "#a7f3d0",
      smallVal: true,
    },
  ];

  const { movedFrom, movedTo, inflowTotal, outflowTotal, netFlow } = chapter2TalentAndWings.talentMobility;
  const netFlowBadge =
    netFlow > 0
      ? `${loc.ui.netInflowPrefix} +${netFlow}`
      : netFlow < 0
        ? `${loc.ui.netOutflowPrefix} ${netFlow}`
        : loc.ui.netBalancedLabel;

  const mobilityHtml =
    movedFrom.length > 0 || movedTo.length > 0
      ? `<div class="mobility-box">
           <div class="mobility-head">
             <span class="mini-title">${escapeHtml(loc.ui.talentMobilityHeading)}</span>
             <span class="net-pill">${escapeHtml(netFlowBadge)} (${inflowTotal} in / ${outflowTotal} out)</span>
           </div>
           <div class="mobility-cols">
             <div class="mob-col">
               <div class="mob-col-title">← ${escapeHtml(loc.ui.movedFromLabel)}</div>
               ${
                 movedFrom.length > 0
                   ? movedFrom
                       .slice(0, 5)
                       .map(
                         (m) =>
                           `<div class="mob-row"><span>${escapeHtml(m.name)}</span><strong>${m.count}×</strong></div>`
                       )
                       .join("")
                   : `<div class="mob-empty">${escapeHtml(loc.ui.noInflowData)}</div>`
               }
             </div>
             <div class="mob-col">
               <div class="mob-col-title">${escapeHtml(loc.ui.movedToLabel)} →</div>
               ${
                 movedTo.length > 0
                   ? movedTo
                       .slice(0, 5)
                       .map(
                         (m) =>
                           `<div class="mob-row"><span>${escapeHtml(m.name)}</span><strong>${m.count}×</strong></div>`
                       )
                       .join("")
                   : `<div class="mob-empty">${escapeHtml(loc.ui.noOutflowData)}</div>`
               }
             </div>
           </div>
         </div>`
      : "";

  const eduHtml =
    chapter2TalentAndWings.educationHighlights &&
    chapter2TalentAndWings.educationHighlights.topInstitutes.length > 0
      ? `<div class="mini-list">
           <div class="mini-title">${escapeHtml(loc.ui.educationHeading)} (${chapter2TalentAndWings.educationHighlights.linkedAlumniCount} ${escapeHtml(loc.ui.educationAlumniLabel)})</div>
           <div class="pill-row">
             ${chapter2TalentAndWings.educationHighlights.topInstitutes
               .map((ins) => `<span class="wing-chip">${escapeHtml(ins.name)} (${ins.sharePct}%)</span>`)
               .join("")}
           </div>
         </div>`
      : "";

  const relBadgesHtml = chapter3NetworkAndProjects.relTypeCounts
    .map(
      (rt) => `
      <span class="rel-pill" style="background:${rt.color}18; color:${rt.color}; border-color:${rt.color}45">
        <span class="dot" style="background:${rt.color}"></span>
        ${escapeHtml(rt.label)}: ${rt.count}
      </span>`
    )
    .join("");

  const subsidyHtml =
    chapter3NetworkAndProjects.subsidySummary?.topProjects &&
    chapter3NetworkAndProjects.subsidySummary.topProjects.length > 0
      ? `<div class="mini-list">
           <div class="mini-title">${escapeHtml(loc.ui.subsidyHeading)} ${
             chapter3NetworkAndProjects.subsidySummary.totalEur
               ? `— ${escapeHtml(formatCurrencyEur(chapter3NetworkAndProjects.subsidySummary.totalEur, report.language))}`
               : ""
           }</div>
           <div class="sub-proj-grid">
             ${chapter3NetworkAndProjects.subsidySummary.topProjects
               .slice(0, 4)
               .map(
                 (sp) => `
               <div class="sub-proj-card">
                 <div class="sub-proj-title">${escapeHtml(sp.title)}</div>
                 <div class="sub-proj-meta">${[sp.scheme, sp.year, sp.amountEur ? formatCurrencyEur(sp.amountEur, report.language) : undefined].filter(Boolean).map((x) => escapeHtml(String(x))).join(" • ")}</div>
               </div>`
               )
               .join("")}
           </div>
         </div>`
      : "";

  const flagshipHtml =
    chapter3NetworkAndProjects.flagshipProjects.length > 0
      ? `<div class="mini-list">
           <div class="mini-title">${escapeHtml(loc.ui.subsidyTopProjectsLabel)}</div>
           <div class="pill-row">
             ${chapter3NetworkAndProjects.flagshipProjects
               .slice(0, 6)
               .map((p) => `<span class="pill-green">${escapeHtml(p)}</span>`)
               .join("")}
           </div>
         </div>`
      : "";

  const opportunitiesHtml =
    chapter4AgendaAndOpportunities.opportunities.length > 0
      ? `<div class="opp-grid">
           ${chapter4AgendaAndOpportunities.opportunities
             .slice(0, 4)
             .map(
               (o) => `
             <div class="opp-card">
               <div class="opp-head">
                 <strong>${escapeHtml(o.orgName)}</strong>
                 <span class="pillar-chip" style="background:${o.pillarColor}; color:#fff">${escapeHtml(o.pillarLabel)}</span>
               </div>
               <div class="opp-meta">${escapeHtml(o.city)} • ${escapeHtml(o.archetypeLabel)}</div>
               <div class="opp-hook">${escapeHtml(o.suggestedHook)}</div>
             </div>`
             )
             .join("")}
         </div>`
      : "";

  const appendixPartnersHtml =
    report.appendixPartners.length > 0
      ? `<div class="partner-grid">
           ${report.appendixPartners
             .slice(0, 24)
             .map(
               (p) => `
             <div class="card partner-card">
               <div class="partner-top">
                 <div>
                   <div class="org-name">${escapeHtml(p.partnerName)}</div>
                   <div class="org-meta">${escapeHtml(p.partnerCity)} • ${escapeHtml(p.partnerPillar)}</div>
                 </div>
                 <span class="rel-pill" style="background:${p.relColor}18; color:${p.relColor}; border-color:${p.relColor}45">
                   ${escapeHtml(p.relLabel)} (${p.projectCount}×)
                 </span>
               </div>
               ${
                 p.projectTitles.length > 0
                   ? `<div class="proj-list">${escapeHtml(p.projectTitles.slice(0, 3).join(" | "))}</div>`
                   : ""
               }
             </div>`
             )
             .join("")}
         </div>`
      : `<p class="body-text">${escapeHtml(loc.ui.noPartnersFallback)}</p>`;

  const appendixPeopleHtml =
    report.appendixPeople.length > 0
      ? `<div class="people-grid">
           ${report.appendixPeople
             .slice(0, 18)
             .map(
               (pe) => `
             <div class="person-card">
               <div class="person-top">
                 <strong>${escapeHtml(pe.name)}</strong>
                 <span class="tr-badge" style="background:${pe.transitionToneColor}18; color:${pe.transitionToneColor}; border-color:${pe.transitionToneColor}45">${escapeHtml(pe.transitionStatusLabel)}</span>
               </div>
               <div class="person-role">${escapeHtml(pe.role)}</div>
               ${pe.evidenceProject ? `<div class="person-meta">${escapeHtml(pe.evidenceProject)}</div>` : ""}
               ${pe.topFormerEmployer ? `<div class="person-meta">${escapeHtml(pe.topFormerEmployer)}</div>` : ""}
             </div>`
             )
             .join("")}
         </div>`
      : `<p class="body-text">${escapeHtml(loc.ui.noPeopleFallback)}</p>`;

  return `<!DOCTYPE html>
<html lang="${escapeHtml(report.language)}">
<head>
<meta charset="utf-8" />
<title>${escapeHtml(loc.ui.strategicCompanyDossier)} - ${escapeHtml(report.logicalName)}</title>
<style>
  @page { size: A4 portrait; margin: 11mm 13mm; }
  * { box-sizing: border-box; -webkit-print-color-adjust: exact !important; print-color-adjust: exact !important; }
  body {
    margin: 0;
    font-family: Poppins, "Segoe UI", -apple-system, BlinkMacSystemFont, sans-serif;
    color: #1e293b;
    background: #ffffff;
    font-size: 8.9pt;
    line-height: 1.38;
  }
  .hero {
    background: linear-gradient(120deg, #021c4d 0%, #3a2d94 62%, #021c4d 100%);
    color: #ffffff;
    padding: 12px 16px;
    border-radius: 12px;
    border-bottom: 4px solid #ff8a5c;
    margin-bottom: 9px;
    display: flex;
    justify-content: space-between;
    align-items: center;
    gap: 12px;
  }
  .hero-kicker {
    font-size: 7.2pt;
    font-weight: 800;
    text-transform: uppercase;
    letter-spacing: 0.08em;
    color: #ff8a5c;
  }
  .hero h1 {
    margin: 2px 0 3px;
    font-size: 15pt;
    line-height: 1.15;
    font-weight: 800;
  }
  .hero-meta {
    font-size: 8pt;
    color: rgba(255, 255, 255, 0.9);
  }
  .hero-pill {
    padding: 4px 11px;
    border-radius: 999px;
    font-size: 8pt;
    font-weight: 800;
    border: 1.5px solid rgba(255,255,255,0.45);
    white-space: nowrap;
  }
  .kpi-grid {
    display: grid;
    grid-template-columns: repeat(4, 1fr);
    gap: 8px;
    margin-bottom: 9px;
  }
  .kpi-card {
    border: 1px solid #e2e8f0;
    border-top-width: 3px;
    border-radius: 9px;
    padding: 7px 9px;
  }
  .kpi-label { font-size: 7pt; font-weight: 700; color: #475569; }
  .kpi-val { font-size: 14pt; font-weight: 800; margin: 2px 0; line-height: 1.1; }
  .kpi-val-sm { font-size: 10.5pt; padding-top: 3px; }
  .kpi-sub { font-size: 6.7pt; color: #475569; line-height: 1.2; }
  .two-col {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 9px;
    margin-bottom: 9px;
  }
  .section-box {
    border: 1px solid #d9d6ec;
    border-radius: 10px;
    padding: 9px 11px;
    background: linear-gradient(180deg, #fafafe 0%, #f4f3fa 100%);
    break-inside: avoid;
  }
  .section-box-emerald {
    border-color: #bbf7d0;
    background: linear-gradient(180deg, #fafefb 0%, #f0fdf4 100%);
  }
  .section-title {
    margin: 0 0 5px;
    font-size: 9.8pt;
    font-weight: 800;
    color: #021c4d;
  }
  .body-text {
    margin: 0 0 5px;
    font-size: 8.3pt;
    color: #334155;
  }
  .body-text:last-child { margin-bottom: 0; }
  .facts-grid {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 3px 8px;
    margin-top: 6px;
    padding-top: 6px;
    border-top: 1px solid #dcd9ee;
    font-size: 7.3pt;
  }
  .fact-item strong { color: #021c4d; }
  .wings-row { display: flex; flex-wrap: wrap; gap: 4px; margin-top: 5px; }
  .wing-chip {
    background: #ffffff;
    border: 1px solid #a7f3d0;
    color: #065f46;
    font-size: 7.1pt;
    font-weight: 700;
    padding: 1.5px 6px;
    border-radius: 5px;
  }
  .mobility-box {
    margin-top: 6px;
    padding: 6px 8px;
    background: #ffffff;
    border: 1px solid #bbf7d0;
    border-radius: 7px;
  }
  .mobility-head {
    display: flex;
    justify-content: space-between;
    align-items: center;
    gap: 6px;
    margin-bottom: 4px;
  }
  .net-pill {
    font-size: 6.7pt;
    font-weight: 700;
    background: #ecfdf5;
    color: #065f46;
    border: 1px solid #a7f3d0;
    padding: 1px 6px;
    border-radius: 999px;
  }
  .mobility-cols {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 8px;
  }
  .mob-col-title {
    font-size: 6.9pt;
    font-weight: 800;
    color: #021c4d;
    margin-bottom: 2px;
  }
  .mob-row {
    display: flex;
    justify-content: space-between;
    font-size: 7pt;
    color: #334155;
    border-bottom: 1px dashed #e2e8f0;
    padding: 1px 0;
  }
  .mob-empty { font-size: 6.8pt; color: #94a3b8; font-style: italic; }
  .network-box {
    border: 1px solid #cbd5e1;
    border-left: 4px solid #021c4d;
    border-radius: 10px;
    padding: 9px 11px;
    background: #ffffff;
    margin-bottom: 9px;
    break-inside: avoid;
  }
  .rel-row { display: flex; flex-wrap: wrap; gap: 5px; margin: 5px 0; }
  .rel-pill {
    display: inline-flex;
    align-items: center;
    gap: 4px;
    border: 1px solid #cbd5e1;
    border-radius: 999px;
    padding: 1.5px 7px;
    font-size: 7.1pt;
    font-weight: 700;
    white-space: nowrap;
  }
  .dot { width: 6px; height: 6px; border-radius: 50%; display: inline-block; }
  .mini-list { margin-top: 5px; padding-top: 5px; border-top: 1px solid #e2e8f0; }
  .mini-title { font-size: 6.9pt; font-weight: 800; text-transform: uppercase; color: #065f46; margin-bottom: 3px; }
  .pill-row { display: flex; flex-wrap: wrap; gap: 4px; }
  .pill-green {
    background: #ecfdf5;
    border: 1px solid #a7f3d0;
    color: #065f46;
    font-size: 7.1pt;
    font-weight: 600;
    padding: 1.5px 6px;
    border-radius: 5px;
  }
  .sub-proj-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 5px; }
  .sub-proj-card {
    background: #f8fafc;
    border: 1px solid #e2e8f0;
    border-left: 2.5px solid #021c4d;
    border-radius: 5px;
    padding: 3px 6px;
  }
  .sub-proj-title { font-size: 7.2pt; font-weight: 700; color: #0f172a; }
  .sub-proj-meta { font-size: 6.6pt; color: #64748b; }
  .agenda-box {
    border: 1px solid #dcd9ee;
    border-left: 4px solid #ff6025;
    border-radius: 10px;
    background: linear-gradient(135deg, #eef2f9 0%, #fff1ea 100%);
    padding: 9px 12px;
    break-inside: avoid;
  }
  .agenda-list { margin: 4px 0 6px 15px; padding: 0; font-size: 8.2pt; color: #1e293b; }
  .agenda-list li { margin-bottom: 2px; }
  .opp-grid {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 6px;
    margin: 6px 0;
  }
  .opp-card {
    background: #ffffff;
    border: 1px solid #d9d6ec;
    border-radius: 7px;
    padding: 5px 8px;
  }
  .opp-head { display: flex; justify-content: space-between; align-items: center; gap: 4px; font-size: 8pt; color: #021c4d; }
  .pillar-chip { font-size: 6.5pt; font-weight: 700; padding: 1px 5px; border-radius: 999px; white-space: nowrap; }
  .opp-meta { font-size: 7pt; color: #64748b; margin: 1px 0 2px; }
  .opp-hook { font-size: 7.3pt; color: #334155; }
  .page-break-appendix { page-break-before: always; break-before: page; }
  .appendix-banner {
    background: linear-gradient(90deg, #ff6025 0%, #ff8a5c 100%);
    color: #ffffff;
    padding: 8px 14px;
    border-radius: 10px;
    margin-bottom: 10px;
    display: flex;
    justify-content: space-between;
    align-items: center;
  }
  .appendix-banner-title { font-size: 10.5pt; font-weight: 800; }
  .appendix-banner-sub { font-size: 7.8pt; font-weight: 600; color: rgba(255,255,255,0.92); }
  .chapter-head {
    margin: 10px 0 4px;
    font-size: 10.2pt;
    font-weight: 800;
    color: #021c4d;
    border-bottom: 2px solid #e5e7eb;
    padding-bottom: 3px;
  }
  .partner-grid, .people-grid {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 7px;
    margin-bottom: 10px;
  }
  .card {
    border: 1px solid #cbd5e1;
    border-radius: 9px;
    padding: 7px 9px;
    background: #ffffff;
    break-inside: avoid;
  }
  .partner-top, .person-top {
    display: flex;
    justify-content: space-between;
    align-items: flex-start;
    gap: 5px;
    margin-bottom: 3px;
  }
  .org-name { font-size: 8.5pt; font-weight: 800; color: #0f172a; }
  .org-meta { font-size: 7pt; color: #64748b; }
  .proj-list {
    font-size: 7.2pt;
    color: #334155;
    background: #f8fafc;
    border-left: 2.5px solid #059669;
    padding: 3px 6px;
    border-radius: 4px;
    margin-top: 3px;
  }
  .person-card {
    border: 1px solid #cbd5e1;
    border-radius: 8px;
    padding: 6px 8px;
    background: #ffffff;
    break-inside: avoid;
  }
  .tr-badge {
    border: 1px solid #cbd5e1;
    border-radius: 999px;
    padding: 1px 5px;
    font-size: 6.8pt;
    font-weight: 700;
    white-space: nowrap;
  }
  .person-role { font-size: 7.5pt; font-weight: 600; color: #021c4d; }
  .person-meta { font-size: 6.9pt; color: #475569; margin-top: 1.5px; }
  .mail-card {
    border: 1px solid #cbd5e1;
    border-left: 4px solid #021c4d;
    border-radius: 9px;
    padding: 8px 11px;
    background: #ffffff;
    break-inside: avoid;
  }
  .mail-subject {
    font-size: 8.1pt;
    color: #0f172a;
    background: #fff4ef;
    border: 1px solid #f8d4da;
    padding: 4px 7px;
    border-radius: 6px;
    margin-bottom: 5px;
  }
  .mail-body {
    margin: 0;
    white-space: pre-wrap;
    font-family: Poppins, "Segoe UI", -apple-system, BlinkMacSystemFont, sans-serif;
    font-size: 7.9pt;
    line-height: 1.38;
    color: #334155;
  }
  .footer-note {
    margin-top: 10px;
    padding-top: 6px;
    border-top: 1px solid #e2e8f0;
    font-size: 7.3pt;
    color: #64748b;
    display: flex;
    justify-content: space-between;
  }
</style>
</head>
<body>
  <div class="hero">
    <div>
      <div class="hero-kicker">${escapeHtml(loc.ui.printHeroKickerCompany)}</div>
      <h1>${escapeHtml(report.logicalName)}</h1>
      <div class="hero-meta">${escapeHtml(report.city)} • ${escapeHtml(report.typeLabel)} • ${escapeHtml(loc.ui.stylePrefix)}: ${escapeHtml(toneLabel)} • ${escapeHtml(report.generatedDateLabel)}</div>
    </div>
    <span class="hero-pill" style="background:${report.pillarColor}; color:${report.pillarContrastColor}">
      ${escapeHtml(report.pillarLabel)}
    </span>
  </div>

  <div class="kpi-grid">
    ${kpiCards
      .map(
        (k) => `
      <div class="kpi-card" style="background:${k.bg}; border-color:${k.border}; border-top-color:${k.accent}">
        <div class="kpi-label">${escapeHtml(k.label)}</div>
        <div class="kpi-val ${k.smallVal ? "kpi-val-sm" : ""}" style="color:${k.accent}">${escapeHtml(k.value)}</div>
        <div class="kpi-sub">${escapeHtml(k.sub)}</div>
      </div>`
      )
      .join("")}
  </div>

  <div class="two-col">
    <div class="section-box">
      <h2 class="section-title">${escapeHtml(chapter1Profile.heading)}</h2>
      ${chapter1Profile.paragraphs.map((p) => `<p class="body-text">${escapeHtml(p)}</p>`).join("")}
      <div class="facts-grid">
        ${chapter1Profile.facts
          .slice(0, 10)
          .map((f) => `<div class="fact-item"><strong>${escapeHtml(f.label)}:</strong> ${escapeHtml(f.value)}</div>`)
          .join("")}
      </div>
    </div>
    <div class="section-box section-box-emerald">
      <h2 class="section-title">${escapeHtml(chapter2TalentAndWings.heading)}</h2>
      ${chapter2TalentAndWings.paragraphs.map((p) => `<p class="body-text">${escapeHtml(p)}</p>`).join("")}
      ${mobilityHtml}
      ${eduHtml}
      <div class="wings-row">
        ${chapter2TalentAndWings.departmentWings.map((w) => `<span class="wing-chip">${escapeHtml(w)}</span>`).join("")}
      </div>
    </div>
  </div>

  <div class="network-box">
    <h2 class="section-title">${escapeHtml(chapter3NetworkAndProjects.heading)}</h2>
    ${chapter3NetworkAndProjects.paragraphs.map((p) => `<p class="body-text">${escapeHtml(p)}</p>`).join("")}
    ${relBadgesHtml ? `<div class="rel-row">${relBadgesHtml}</div>` : ""}
    ${subsidyHtml}
    ${flagshipHtml}
  </div>

  <div class="agenda-box">
    <h2 class="section-title">${escapeHtml(chapter4AgendaAndOpportunities.heading)}</h2>
    <p class="body-text"><strong>${escapeHtml(loc.ui.recommendedContactHeading)}:</strong> ${escapeHtml(chapter4AgendaAndOpportunities.recommendedContactHint)}</p>
    <ul class="agenda-list">
      ${chapter4AgendaAndOpportunities.agendaTopics.map((topic) => `<li>${escapeHtml(topic)}</li>`).join("")}
    </ul>
    ${opportunitiesHtml}
    <p class="body-text"><strong>${escapeHtml(loc.ui.followUpAdviceLabel)}:</strong> ${escapeHtml(chapter4AgendaAndOpportunities.closingNote)}</p>
  </div>

  <div class="page-break-appendix"></div>
  <div class="appendix-banner">
    <span class="appendix-banner-title">${escapeHtml(loc.ui.appendixBannerTitle)} — ${escapeHtml(report.logicalName)}</span>
    <span class="appendix-banner-sub">${escapeHtml(loc.ui.appendixPartnersTitle)} • ${escapeHtml(loc.ui.appendixMailTitle)}</span>
  </div>

  <h2 class="chapter-head">${escapeHtml(loc.ui.appendixPartnersTitle)} (${report.appendixPartners.length})</h2>
  ${appendixPartnersHtml}

  ${IS_PUBLIC_EDITION ? "" : `<h2 class="chapter-head">${escapeHtml(loc.ui.appendixPeopleTitle)} (${report.metrics.verifiedProfessionalsCount})</h2>
  ${appendixPeopleHtml}`}

  <div class="mail-card">
    <div class="mail-subject"><strong>${escapeHtml(loc.ui.appendixMailTitle)} (${escapeHtml(sampleMail.recommendedDepartment)}):</strong> ${escapeHtml(sampleMail.subject)}</div>
    <pre class="mail-body">${escapeHtml(sampleMail.body)}</pre>
  </div>

  <div class="footer-note">
    <span>${escapeHtml(loc.ui.printFooterCompany)}</span>
    <span>${escapeHtml(loc.ui.generatedOn)} ${escapeHtml(report.generatedDateLabel)}</span>
  </div>
</body>
</html>`;
}

export const CompanyReportModal: React.FC<CompanyReportModalProps> = ({
  isOpen,
  onClose,
  organization,
  fullData,
  initialTab = "report",
}) => {
  const { language: appLanguage } = useTranslation();
  const [reportLang, setReportLang] = useState<Language>(appLanguage);
  const [activeTab, setActiveTab] = useState<"report" | "mail">(initialTab);
  const [tone, setTone] = useState<ReportTone>("bestuurlijk");
  const [isComposingAnim, setIsComposingAnim] = useState<boolean>(false);
  const [copyFeedback, setCopyFeedback] = useState<string | null>(null);
  const [intelBundle, setIntelBundle] = useState<OrgIntelligenceBundle | null>(() => getCachedOrgIntelligence());

  const loc = useMemo(() => getReportLocale(reportLang), [reportLang]);

  const [schedule, setSchedule] = useState<EventScheduleInput>({
    date: "",
    startTime: "15:00",
    durationMinutes: 60,
    location: "",
    organizerName: "",
    organizerEmail: "",
  });

  useEffect(() => {
    setActiveTab(initialTab);
  }, [initialTab, isOpen, organization?.id]);

  useEffect(() => {
    if (isOpen) {
      setReportLang(appLanguage);
    }
  }, [isOpen, appLanguage]);

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        onClose();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, onClose]);

  useEffect(() => {
    if (!isOpen || intelBundle) return;
    let active = true;
    loadOrgIntelligence().then((loaded) => {
      if (active && loaded) setIntelBundle(loaded);
    });
    return () => {
      active = false;
    };
  }, [isOpen, intelBundle]);

  const handleToneChange = (nextTone: ReportTone) => {
    setTone(nextTone);
    setIsComposingAnim(true);
    setTimeout(() => setIsComposingAnim(false), 200);
  };

  const handleLanguageChange = (nextLang: Language) => {
    setReportLang(nextLang);
    setIsComposingAnim(true);
    setTimeout(() => setIsComposingAnim(false), 180);
  };

  const report = useMemo(() => {
    if (!organization) return null;
    return generateCompanyStrategicReport(organization, fullData, {
      tone,
      schedule,
      language: reportLang,
      intelligence: intelBundle,
    });
  }, [organization, fullData, tone, schedule, reportLang, intelBundle]);

  const sampleMail = useMemo(() => {
    if (!report) return null;
    return generateCompanyInvitationMail(report, schedule, tone);
  }, [report, schedule, tone]);

  if (!isOpen || !organization || !report || !sampleMail || typeof document === "undefined") {
    return null;
  }

  const showCopied = (key: string) => {
    setCopyFeedback(key);
    setTimeout(() => setCopyFeedback(null), 2400);
  };

  const handleCopyReport = () => {
    void navigator.clipboard?.writeText(report.fullMarkdown);
    showCopied("report");
  };

  const handleCopyMail = () => {
    void navigator.clipboard?.writeText(`${loc.ui.subjectLabel}: ${sampleMail.subject}\n\n${sampleMail.body}`);
    showCopied("mail");
  };

  const handlePrintReport = () => {
    const toneLabel = loc.toneOptions.find((tOpt) => tOpt.id === tone)?.label || tone;
    const html = buildPrintableCompanyReportHtml(report, sampleMail, toneLabel, loc);

    const iframe = document.createElement("iframe");
    iframe.style.position = "fixed";
    iframe.style.right = "0";
    iframe.style.bottom = "0";
    iframe.style.width = "0";
    iframe.style.height = "0";
    iframe.style.border = "0";
    iframe.style.opacity = "0";
    iframe.setAttribute("aria-hidden", "true");
    document.body.appendChild(iframe);

    const doc = iframe.contentDocument || iframe.contentWindow?.document;
    if (doc) {
      doc.open();
      doc.write(html);
      doc.close();

      setTimeout(() => {
        try {
          iframe.contentWindow?.focus();
          iframe.contentWindow?.print();
        } finally {
          setTimeout(() => {
            iframe.remove();
          }, 1500);
        }
      }, 150);
    } else {
      iframe.remove();
      window.print();
    }
  };

  const outlookWebUrl = `https://outlook.office.com/mail/deeplink/compose?subject=${encodeURIComponent(sampleMail.subject)}&body=${encodeURIComponent(sampleMail.body)}`;
  const gmailComposeUrl = `https://mail.google.com/mail/?view=cm&fs=1&su=${encodeURIComponent(sampleMail.subject)}&body=${encodeURIComponent(sampleMail.body)}`;
  const { movedFrom, movedTo, inflowTotal, outflowTotal, netFlow } = report.chapter2TalentAndWings.talentMobility;
  const subsidySummary = report.chapter3NetworkAndProjects.subsidySummary;
  const eduHighlights = report.chapter2TalentAndWings.educationHighlights;

  const fteKpiDisplay =
    report.metrics.fteEnergyEstimate !== null
      ? `${report.metrics.fteEnergyEstimate.toLocaleString(loc.dateLocale)} FTE`
      : report.metrics.verifiedProfessionalsCount.toLocaleString(loc.dateLocale);

  return createPortal(
    <div
      className="fixed inset-0 z-[2000] flex items-center justify-center bg-slate-900/25 dark:bg-black/60 backdrop-blur-[6px] p-4 sm:p-6 animate-in fade-in duration-200"
      role="dialog"
      aria-modal="true"
      aria-label={`${loc.ui.strategicCompanyDossier} — ${report.logicalName}`}
      onClick={onClose}
    >
      <div
        className="relative flex flex-col w-full max-w-6xl h-[90vh] max-h-[920px] rounded-[24px] bg-white/[0.97] dark:bg-[#181a21]/[0.97] border border-black/[0.08] dark:border-white/[0.12] shadow-[0_24px_70px_-16px_rgba(15,23,42,0.28)] dark:shadow-[0_28px_80px_-16px_rgba(0,0,0,0.72)] overflow-hidden animate-in fade-in zoom-in-95 duration-200 ease-apple"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="h-[3px] w-full gradient-spectrum shrink-0" />

        {/* 1. FROSTED CERAMIC MODAL HEADER */}
        <div className="flex flex-wrap items-center justify-between gap-3 px-6 py-4 bg-white/90 dark:bg-[#1e212b]/90 border-b border-black/[0.07] dark:border-white/10 shrink-0">
          <div className="flex items-center gap-3 min-w-0">
            <CompanyLogo org={organization} size="md" className="shrink-0 shadow-sm" />
            <div className="min-w-0">
              <div className="flex items-center gap-1.5 text-[11px] font-ui font-semibold text-sain-orange dark:text-sain-glow uppercase tracking-wider">
                <DocumentTextBoldIcon className="h-3.5 w-3.5 shrink-0" />
                <span>{loc.ui.strategicCompanyDossier}</span>
              </div>
              <h2 className="mt-0.5 text-lg sm:text-xl font-heading font-bold text-[#021c4d] dark:text-white truncate">
                {report.logicalName}
              </h2>
            </div>
          </div>

          <div className="flex items-center gap-2.5 shrink-0">
            <SegmentedControl
              ariaLabel={loc.ui.previewLabel}
              size="sm"
              layout="fit"
              variant="sain"
              options={[
                {
                  id: "report" as const,
                  icon: <DocumentTextBoldIcon className="h-3.5 w-3.5 shrink-0" />,
                  label: loc.ui.tabReport,
                },
                {
                  id: "mail" as const,
                  icon: <LetterBoldIcon className="h-3.5 w-3.5 shrink-0" />,
                  label: loc.ui.tabMailCompany,
                },
              ]}
              value={activeTab}
              onChange={setActiveTab}
            />

            <button
              type="button"
              onClick={onClose}
              aria-label={loc.ui.close}
              className="flex h-9 w-9 items-center justify-center rounded-full bg-black/[0.05] dark:bg-white/[0.08] hover:bg-black/10 dark:hover:bg-white/15 border border-black/[0.06] dark:border-white/10 text-slate-600 hover:text-slate-900 dark:text-slate-300 dark:hover:text-white transition-colors cursor-pointer shrink-0 active:scale-[0.98]"
            >
              <CloseCircleBoldIcon className="h-5 w-5" />
            </button>
          </div>
        </div>

        {/* 2. METADATA, WRITING STYLE, LANGUAGE SWITCHER & EXPORT BAR */}
        <div className="flex flex-wrap items-center justify-between gap-3 px-6 py-3 bg-[#f8f9fc] dark:bg-[#14161d] border-b border-black/[0.06] dark:border-white/10 shrink-0">
          <div className="flex flex-wrap items-center gap-2">
            <span
              className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-ui font-bold shadow-2xs"
              style={{ backgroundColor: report.pillarColor, color: report.pillarContrastColor }}
            >
              {report.pillarLabel}
            </span>
            <span className="inline-flex items-center px-3 py-1 rounded-full bg-[#021c4d]/10 text-[#021c4d] dark:bg-white/10 dark:text-sain-glow text-xs font-ui font-semibold border border-[#021c4d]/15 dark:border-white/[0.12]">
              {report.archetypeLabel}
            </span>

            <div className="hidden md:block h-4 w-px bg-black/10 dark:bg-white/10" />

            <div className="flex items-center gap-1.5">
              <span className="text-[11px] font-ui font-semibold text-slate-500 dark:text-slate-400">
                {loc.ui.writingStyleLabel}:
              </span>
              <select
                value={tone}
                onChange={(e) => handleToneChange(e.target.value as ReportTone)}
                className="rounded-xl border border-slate-300/80 dark:border-white/[0.12] bg-white dark:bg-[#1c1f28] px-2.5 py-1 text-xs font-ui font-semibold text-slate-800 dark:text-white cursor-pointer focus:outline-none focus:ring-2 focus:ring-[#021c4d]/20 dark:focus:ring-sain-glow/25"
              >
                {loc.toneOptions.map((opt) => (
                  <option key={opt.id} value={opt.id} className="bg-white dark:bg-[#1e212b] text-slate-900 dark:text-white">
                    {opt.label}
                  </option>
                ))}
              </select>
            </div>

            <div className="hidden md:block h-4 w-px bg-black/10 dark:bg-white/10" />

            {/* Compact 5-language switcher for instant multi-language briefing */}
            <div className="inline-flex items-center rounded-full border border-slate-300/80 dark:border-white/[0.12] bg-white dark:bg-[#1c1f28] p-0.5" title={loc.ui.reportLanguageLabel}>
              {REPORT_LANGUAGES.map((l) => (
                <button
                  key={l.id}
                  type="button"
                  onClick={() => handleLanguageChange(l.id)}
                  className={`px-2 py-0.5 rounded-full text-[10.5px] font-ui font-bold transition-colors cursor-pointer ${
                    reportLang === l.id
                      ? "bg-[#021c4d] text-white dark:bg-sain-glow dark:text-[#021c4d]"
                      : "text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-white"
                  }`}
                >
                  {l.label}
                </button>
              ))}
            </div>
          </div>

          <div className="flex items-center gap-2">
            {report.website && (
              <a
                href={report.website.startsWith("http") ? report.website : `https://${report.website}`}
                target="_blank"
                rel="noopener noreferrer"
                className="hidden sm:inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl border border-slate-200 dark:border-white/[0.12] bg-white hover:bg-slate-50 dark:bg-[#1c1f28] dark:hover:bg-[#252936] text-xs font-ui font-semibold text-[#021c4d] dark:text-sain-glow transition-colors"
                title={report.website}
              >
                <span>Website</span>
                <SquareArrowRightUpBoldIcon className="h-3 w-3" />
              </a>
            )}
            {activeTab === "report" ? (
              <>
                <button
                  type="button"
                  onClick={handleCopyReport}
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-slate-200 dark:border-white/[0.12] bg-white hover:bg-slate-50 dark:bg-[#1c1f28] dark:hover:bg-[#252936] text-xs font-ui font-semibold text-slate-800 dark:text-white transition-colors cursor-pointer"
                >
                  {copyFeedback === "report" ? (
                    <>
                      <CheckCircleBoldIcon className="h-3.5 w-3.5 text-emerald-500" />
                      <span className="text-emerald-600 dark:text-emerald-400">{loc.ui.copied}</span>
                    </>
                  ) : (
                    <>
                      <CopyBoldIcon className="h-3.5 w-3.5 text-slate-500 dark:text-slate-400" />
                      <span>{loc.ui.copyMarkdown}</span>
                    </>
                  )}
                </button>
                <button
                  type="button"
                  onClick={handlePrintReport}
                  className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-[#021c4d] text-white hover:bg-[#03173d] dark:bg-sain-glow dark:text-[#021c4d] dark:hover:bg-[#ffb38f] text-xs font-ui font-semibold shadow-sm transition-colors cursor-pointer"
                >
                  <PrinterBoldIcon className="h-3.5 w-3.5" />
                  <span>{loc.ui.printPdf}</span>
                </button>
              </>
            ) : (
              <button
                type="button"
                onClick={handleCopyMail}
                className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-gradient-to-r from-[#ff6025] to-[#ff8a5c] text-white text-xs font-ui font-semibold shadow-sm hover:opacity-95 transition-opacity cursor-pointer"
              >
                {copyFeedback === "mail" ? (
                  <>
                    <CheckCircleBoldIcon className="h-3.5 w-3.5" />
                    <span>{loc.ui.copied}</span>
                  </>
                ) : (
                  <>
                    <CopyBoldIcon className="h-3.5 w-3.5" />
                    <span>{loc.ui.copyEmail}</span>
                  </>
                )}
              </button>
            )}
          </div>
        </div>

        {/* 3. MODAL BODY */}
        <div
          className={`flex-1 min-h-0 overflow-hidden bg-[#f5f6fa] dark:bg-[#12141a] transition-opacity duration-200 ${
            isComposingAnim ? "opacity-50" : "opacity-100"
          }`}
        >
          {activeTab === "report" ? (
            <div className="h-full overflow-y-auto px-6 py-6 space-y-6">
              {/* KPI Strip */}
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
                <div className="rounded-2xl bg-white dark:bg-[#1c1f28] border border-slate-200/80 dark:border-white/[0.09] shadow-xs p-4">
                  <div className="flex items-center gap-2 text-xs font-ui font-semibold text-slate-500 dark:text-slate-400">
                    <UsersGroupRoundedBoldIcon className="h-4 w-4 text-[#021c4d] dark:text-sain-glow" />
                    <span>{loc.ui.kpiFteAndTalent}</span>
                  </div>
                  <p className="mt-1.5 text-2xl font-heading font-bold text-slate-900 dark:text-white tabular-nums">
                    {fteKpiDisplay}
                  </p>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5 truncate">
                    {report.metrics.totalEmployees
                      ? `${report.metrics.totalEmployees.toLocaleString(loc.dateLocale)} ${loc.ui.kpiTotalFtePrefix} • ${report.metrics.verifiedProfessionalsCount.toLocaleString(loc.dateLocale)} prof.`
                      : `${report.metrics.verifiedProfessionalsCount.toLocaleString(loc.dateLocale)} ${loc.ui.kpiRegisteredProfessionals}`}
                  </p>
                </div>

                <div className="rounded-2xl bg-white dark:bg-[#1c1f28] border border-slate-200/80 dark:border-white/[0.09] shadow-xs p-4">
                  <div className="flex items-center gap-2 text-xs font-ui font-semibold text-slate-500 dark:text-slate-400">
                    <ShieldCheckBoldIcon className="h-4 w-4 text-violet-600 dark:text-violet-400" />
                    <span>{loc.ui.kpiNetworkConnections}</span>
                  </div>
                  <p className="mt-1.5 text-2xl font-heading font-bold text-slate-900 dark:text-white tabular-nums">
                    {report.metrics.partnerOrgsCount}
                  </p>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5 truncate">
                    {report.chapter3NetworkAndProjects.relTypeCounts.length} types • {report.metrics.talentBridgesCount} bridges
                  </p>
                </div>

                <div className="rounded-2xl bg-white dark:bg-[#1c1f28] border border-slate-200/80 dark:border-white/[0.09] shadow-xs p-4">
                  <div className="flex items-center gap-2 text-xs font-ui font-semibold text-slate-500 dark:text-slate-400">
                    <LayersBoldIcon className="h-4 w-4 text-sain-orange" />
                    <span>{loc.ui.kpiProjectsAndSubsidies}</span>
                  </div>
                  <p className="mt-1.5 text-2xl font-heading font-bold text-slate-900 dark:text-white tabular-nums">
                    {report.metrics.subsidyTotalEur > 0
                      ? formatCurrencyEur(report.metrics.subsidyTotalEur, reportLang)
                      : Math.max(report.metrics.totalProjectCollabs, report.metrics.distinctProjectsCount)}
                  </p>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5 truncate">
                    {report.metrics.subsidyProjectsCount > 0
                      ? `${report.metrics.subsidyProjectsCount} ${loc.ui.kpiSubsidyPrefix} • ${report.metrics.distinctProjectsCount} ${loc.ui.kpiUniqueProjectsSub}`
                      : `${report.metrics.distinctProjectsCount} ${loc.ui.kpiUniqueProjectsSub}`}
                  </p>
                </div>

                <div className="rounded-2xl bg-white dark:bg-[#1c1f28] border border-slate-200/80 dark:border-white/[0.09] shadow-xs p-4">
                  <div className="flex items-center gap-2 text-xs font-ui font-semibold text-slate-500 dark:text-slate-400">
                    <BoltBoldIcon className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
                    <span>{loc.ui.kpiEcosystemArchetype}</span>
                  </div>
                  <p className="mt-1.5 text-lg font-heading font-bold text-emerald-700 dark:text-emerald-400 leading-snug">
                    {report.archetypeLabel}
                  </p>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5 truncate">
                    {report.actorGroupLabel} • {report.city}
                  </p>
                </div>
              </div>

              {/* Chapters 1 & 2 */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
                <section className="rounded-2xl bg-white dark:bg-[#1c1f28] border border-slate-200/80 dark:border-white/[0.09] shadow-xs p-5 space-y-3">
                  <h3 className="text-base font-heading font-bold text-[#021c4d] dark:text-sain-glow">
                    {report.chapter1Profile.heading}
                  </h3>
                  {report.chapter1Profile.paragraphs.map((p, idx) => (
                    <p key={idx} className="text-sm text-slate-700 dark:text-slate-200 leading-relaxed">
                      {p}
                    </p>
                  ))}
                  <div className="grid grid-cols-2 gap-2 pt-2.5 border-t border-slate-200/70 dark:border-white/[0.08] text-xs">
                    {report.chapter1Profile.facts.map((f) => (
                      <div key={f.label} className="min-w-0">
                        <span className="text-slate-500 dark:text-slate-400 font-medium">{f.label}: </span>
                        <span className="font-semibold text-slate-800 dark:text-slate-100 break-words">{f.value}</span>
                      </div>
                    ))}
                  </div>
                </section>

                <section className="rounded-2xl bg-white dark:bg-[#1c1f28] border border-slate-200/80 dark:border-white/[0.09] shadow-xs p-5 space-y-3">
                  <h3 className="text-base font-heading font-bold text-[#021c4d] dark:text-sain-glow">
                    {report.chapter2TalentAndWings.heading}
                  </h3>
                  {report.chapter2TalentAndWings.paragraphs.map((p, idx) => (
                    <p key={idx} className="text-sm text-slate-700 dark:text-slate-200 leading-relaxed">
                      {p}
                    </p>
                  ))}

                  {/* Bidirectional Talent Mobility Card (Moved From & To) */}
                  {(movedFrom.length > 0 || movedTo.length > 0) && (
                    <div className="rounded-xl bg-[#f8f9fc] dark:bg-white/[0.04] border border-slate-200/70 dark:border-white/[0.08] p-3.5 space-y-2.5">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="text-[11px] font-ui font-bold uppercase tracking-wider text-[#021c4d] dark:text-sain-glow">
                          {loc.ui.talentMobilityHeading}
                        </span>
                        <span
                          className={`px-2 py-0.5 rounded-full text-[10.5px] font-ui font-bold border ${
                            netFlow > 0
                              ? "bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 border-emerald-500/25"
                              : netFlow < 0
                                ? "bg-amber-500/10 text-amber-800 dark:text-amber-300 border-amber-500/25"
                                : "bg-slate-500/10 text-slate-700 dark:text-slate-300 border-slate-500/20"
                          }`}
                        >
                          {netFlow > 0
                            ? `${loc.ui.netInflowPrefix} +${netFlow}`
                            : netFlow < 0
                              ? `${loc.ui.netOutflowPrefix} ${netFlow}`
                              : loc.ui.netBalancedLabel}{" "}
                          ({inflowTotal} / {outflowTotal})
                        </span>
                      </div>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <div className="space-y-1">
                          <div className="text-[11px] font-ui font-bold text-slate-700 dark:text-slate-200">
                            &larr; {loc.ui.movedFromLabel}
                          </div>
                          {movedFrom.length > 0 ? (
                            movedFrom.slice(0, 5).map((m) => (
                              <div
                                key={`from_${m.name}`}
                                className="flex items-center justify-between gap-2 text-xs py-1 border-b border-slate-200/60 dark:border-white/[0.06] last:border-b-0"
                              >
                                <span className="text-slate-700 dark:text-slate-200 truncate">{m.name}</span>
                                <span className="font-bold text-[#021c4d] dark:text-sain-glow shrink-0 tabular-nums">
                                  {m.count}×
                                </span>
                              </div>
                            ))
                          ) : (
                            <p className="text-[11px] text-slate-400 italic">{loc.ui.noInflowData}</p>
                          )}
                        </div>
                        <div className="space-y-1">
                          <div className="text-[11px] font-ui font-bold text-slate-700 dark:text-slate-200">
                            {loc.ui.movedToLabel} &rarr;
                          </div>
                          {movedTo.length > 0 ? (
                            movedTo.slice(0, 5).map((m) => (
                              <div
                                key={`to_${m.name}`}
                                className="flex items-center justify-between gap-2 text-xs py-1 border-b border-slate-200/60 dark:border-white/[0.06] last:border-b-0"
                              >
                                <span className="text-slate-700 dark:text-slate-200 truncate">{m.name}</span>
                                <span className="font-bold text-emerald-700 dark:text-emerald-400 shrink-0 tabular-nums">
                                  {m.count}×
                                </span>
                              </div>
                            ))
                          ) : (
                            <p className="text-[11px] text-slate-400 italic">{loc.ui.noOutflowData}</p>
                          )}
                        </div>
                      </div>
                    </div>
                  )}

                  {/* Education institutes */}
                  {eduHighlights && eduHighlights.topInstitutes.length > 0 && (
                    <div className="pt-2 border-t border-slate-200/70 dark:border-white/[0.08] space-y-1.5">
                      <span className="text-[11px] font-ui font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                        {loc.ui.educationHeading} ({eduHighlights.linkedAlumniCount} {loc.ui.educationAlumniLabel})
                      </span>
                      <div className="flex flex-wrap gap-1.5">
                        {eduHighlights.topInstitutes.map((ins) => (
                          <span
                            key={ins.name}
                            className="px-2.5 py-1 rounded-full bg-indigo-50 dark:bg-indigo-950/40 border border-indigo-500/20 text-xs font-semibold text-[#021c4d] dark:text-indigo-200"
                          >
                            {ins.name} ({ins.sharePct}%)
                          </span>
                        ))}
                      </div>
                    </div>
                  )}

                  {report.chapter2TalentAndWings.departmentWings.length > 0 && (
                    <div className="pt-2.5 border-t border-slate-200/70 dark:border-white/[0.08] space-y-1.5">
                      <span className="text-[11px] font-ui font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                        {loc.ui.wingsHeading}
                      </span>
                      <div className="flex flex-wrap gap-1.5">
                        {report.chapter2TalentAndWings.departmentWings.map((w) => (
                          <span
                            key={w}
                            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-500/25 text-xs font-semibold text-emerald-800 dark:text-emerald-300"
                          >
                            <BuildingsBoldIcon className="h-3 w-3 shrink-0" />
                            <span>{w}</span>
                          </span>
                        ))}
                      </div>
                    </div>
                  )}
                </section>
              </div>

              {/* Chapter 3: Network, Subsidies & Talent Bridges */}
              <section className="rounded-2xl bg-white dark:bg-[#1c1f28] border border-slate-200/80 dark:border-white/[0.09] shadow-xs p-5 space-y-3">
                <h3 className="text-base font-heading font-bold text-[#021c4d] dark:text-white">
                  {report.chapter3NetworkAndProjects.heading}
                </h3>
                {report.chapter3NetworkAndProjects.paragraphs.map((p, idx) => (
                  <p key={idx} className="text-sm text-slate-700 dark:text-slate-200 leading-relaxed">
                    {p}
                  </p>
                ))}
                {report.chapter3NetworkAndProjects.relTypeCounts.length > 0 && (
                  <div className="flex flex-wrap gap-2 pt-1">
                    {report.chapter3NetworkAndProjects.relTypeCounts.map((rt) => (
                      <span
                        key={rt.type}
                        className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-ui font-bold border text-slate-800 dark:text-slate-100"
                        style={{
                          backgroundColor: `${rt.color}16`,
                          borderColor: `${rt.color}40`,
                        }}
                      >
                        <span className="h-2 w-2 rounded-full shrink-0" style={{ backgroundColor: rt.color }} />
                        <span>
                          {rt.label}: {rt.count}
                        </span>
                      </span>
                    ))}
                  </div>
                )}

                {/* Subsidy Track Record Highlights */}
                {subsidySummary && subsidySummary.topProjects && subsidySummary.topProjects.length > 0 && (
                  <div className="pt-2.5 border-t border-slate-200/70 dark:border-white/[0.08] space-y-2">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="text-[11px] font-ui font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                        {loc.ui.subsidyHeading}
                      </span>
                      {subsidySummary.totalEur ? (
                        <span className="text-xs font-ui font-bold text-[#021c4d] dark:text-sain-glow">
                          {loc.ui.subsidyTotalLabel}: {formatCurrencyEur(subsidySummary.totalEur, reportLang)}
                        </span>
                      ) : null}
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                      {subsidySummary.topProjects.slice(0, 6).map((sp) => (
                        <div
                          key={sp.title}
                          className="rounded-xl bg-[#f8f9fc] dark:bg-white/[0.04] border border-slate-200/70 dark:border-white/[0.08] border-l-[3px] border-l-[#021c4d] dark:border-l-sain-glow px-3 py-2"
                        >
                          <div className="flex items-start justify-between gap-2">
                            <span className="text-xs font-semibold text-slate-800 dark:text-slate-100 line-clamp-2">
                              {sp.title}
                            </span>
                            {sp.amountEur ? (
                              <span className="text-[11px] font-bold text-emerald-700 dark:text-emerald-400 shrink-0">
                                {formatCurrencyEur(sp.amountEur, reportLang)}
                              </span>
                            ) : null}
                          </div>
                          <p className="text-[10.5px] text-slate-500 dark:text-slate-400 mt-0.5">
                            {[sp.scheme, sp.role, sp.year].filter(Boolean).join(" • ")}
                          </p>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {report.chapter3NetworkAndProjects.talentBridges.length > 0 && (
                  <div className="pt-2.5 border-t border-slate-200/70 dark:border-white/[0.08] space-y-1.5">
                    <span className="text-[11px] font-ui font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                      {loc.ui.talentBridgesHeading}
                    </span>
                    <div className="flex flex-wrap gap-1.5">
                      {report.chapter3NetworkAndProjects.talentBridges.slice(0, 8).map((tb) => (
                        <span
                          key={tb.partnerId}
                          className="px-2.5 py-1 rounded-full bg-amber-50 dark:bg-amber-950/35 border border-amber-500/25 text-xs font-medium text-amber-900 dark:text-amber-200"
                        >
                          {tb.partnerName} ({tb.sharedMoves} {loc.ui.sharedMovesUnit})
                        </span>
                      ))}
                    </div>
                  </div>
                )}

                {report.chapter3NetworkAndProjects.flagshipProjects.length > 0 && (
                  <div className="pt-2.5 border-t border-slate-200/70 dark:border-white/[0.08] space-y-1.5">
                    <span className="text-[11px] font-ui font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                      {loc.ui.subsidyTopProjectsLabel}
                    </span>
                    <div className="flex flex-wrap gap-1.5">
                      {report.chapter3NetworkAndProjects.flagshipProjects.map((proj) => (
                        <span
                          key={proj}
                          className="px-2.5 py-1 rounded-full bg-emerald-50 dark:bg-emerald-950/35 border border-emerald-500/20 text-xs font-medium text-emerald-900 dark:text-emerald-200"
                        >
                          {proj}
                        </span>
                      ))}
                    </div>
                  </div>
                )}
              </section>

              {/* Chapter 4: Agenda, Contact & Opportunities */}
              <section className="rounded-2xl bg-white dark:bg-[#1c1f28] border border-slate-200/80 dark:border-white/[0.09] shadow-xs p-5 space-y-3.5">
                <div className="flex items-center gap-2">
                  <LightbulbBoldIcon className="h-5 w-5 text-[#021c4d] dark:text-sain-glow" />
                  <h3 className="text-base font-heading font-bold text-[#021c4d] dark:text-white">
                    {report.chapter4AgendaAndOpportunities.heading}
                  </h3>
                </div>
                <p className="text-xs font-semibold text-[#021c4d] dark:text-sain-glow bg-[#f8f9fc] dark:bg-white/[0.04] px-3.5 py-2.5 rounded-xl border border-slate-200/70 dark:border-white/[0.08]">
                  {loc.ui.recommendedContactHeading}: {report.chapter4AgendaAndOpportunities.recommendedContactHint}
                </p>
                <ul className="space-y-1.5 list-disc list-inside text-sm text-slate-700 dark:text-slate-200">
                  {report.chapter4AgendaAndOpportunities.agendaTopics.map((topic, idx) => (
                    <li key={idx}>{topic}</li>
                  ))}
                </ul>

                {report.chapter4AgendaAndOpportunities.opportunities.length > 0 && (
                  <div className="pt-2 space-y-2">
                    <span className="text-[11px] font-ui font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                      {loc.ui.opportunitiesHeading}
                    </span>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
                      {report.chapter4AgendaAndOpportunities.opportunities.map((opp) => (
                        <div
                          key={opp.orgId}
                          className="rounded-xl bg-[#f8f9fc] dark:bg-white/[0.04] border border-slate-200/70 dark:border-white/[0.08] p-3 space-y-1"
                        >
                          <div className="flex items-center justify-between gap-2">
                            <span className="font-heading font-bold text-xs text-slate-900 dark:text-white truncate">
                              {opp.orgName}
                            </span>
                            <span
                              className="px-2 py-0.5 rounded-full text-[10px] font-bold shrink-0 text-white"
                              style={{ backgroundColor: opp.pillarColor }}
                            >
                              {opp.pillarLabel}
                            </span>
                          </div>
                          <p className="text-[11px] text-slate-500 dark:text-slate-400">
                            {opp.city} • {opp.archetypeLabel}
                          </p>
                          <p className="text-xs text-slate-700 dark:text-slate-200 leading-snug">
                            {opp.suggestedHook}
                          </p>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                <p className="text-xs font-medium text-slate-600 dark:text-slate-400 pt-2.5 border-t border-slate-200/70 dark:border-white/[0.08]">
                  {report.chapter4AgendaAndOpportunities.closingNote}
                </p>
              </section>

              {/* Appendix Divider */}
              <div className="pt-4">
                <div className="relative flex items-center justify-center my-2">
                  <div className="w-full border-t border-dashed border-slate-300 dark:border-white/15" />
                  <div className="px-4 py-1.5 rounded-full bg-gradient-to-r from-[#021c4d] to-[#3a2d94] text-white border border-[#ff8a5c]/50 shadow-xs text-[11px] font-ui font-bold uppercase tracking-wider whitespace-nowrap">
                    {loc.ui.appendixBannerTitle}
                  </div>
                  <div className="w-full border-t border-dashed border-slate-300 dark:border-white/15" />
                </div>
              </div>

              {/* Appendix A */}
              <section className="space-y-3">
                <h3 className="text-base font-heading font-bold text-[#021c4d] dark:text-white">
                  {loc.ui.appendixPartnersTitle} ({report.appendixPartners.length})
                </h3>

                {report.appendixPartners.length === 0 ? (
                  <p className="text-sm text-slate-500 dark:text-slate-400 italic">
                    {loc.ui.noPartnersFallback}
                  </p>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    {report.appendixPartners.slice(0, 24).map((p) => (
                      <div
                        key={p.partnerId}
                        className="rounded-2xl bg-white dark:bg-[#1c1f28] border border-slate-200/80 dark:border-white/[0.09] shadow-xs p-3.5 space-y-2"
                      >
                        <div className="flex items-start justify-between gap-2">
                          <div className="min-w-0">
                            <p className="font-heading font-bold text-sm text-slate-900 dark:text-white truncate">
                              {p.partnerName}
                            </p>
                            <p className="text-[11px] text-slate-500 dark:text-slate-400">
                              {p.partnerCity} • {p.partnerPillar}
                            </p>
                          </div>
                          <span
                            className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[10.5px] font-ui font-bold border shrink-0 text-slate-800 dark:text-slate-100"
                            style={{
                              backgroundColor: `${p.relColor}16`,
                              borderColor: `${p.relColor}45`,
                            }}
                          >
                            <span className="h-1.5 w-1.5 rounded-full shrink-0" style={{ backgroundColor: p.relColor }} />
                            <span>
                              {p.relLabel} ({p.projectCount}×)
                            </span>
                          </span>
                        </div>
                        {p.projectTitles.length > 0 && (
                          <p className="text-xs text-slate-700 dark:text-slate-200 bg-[#f8f9fc] dark:bg-white/[0.04] rounded-xl px-2.5 py-1.5 border border-slate-200/70 dark:border-white/[0.08] border-l-[3px] border-l-emerald-600 dark:border-l-emerald-400 line-clamp-3">
                            {p.projectTitles.join(" | ")}
                          </p>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </section>

              {/* Appendix B */}
              <section className="space-y-4">
                {!IS_PUBLIC_EDITION && (
                  <h3 className="text-base font-heading font-bold text-[#021c4d] dark:text-white">
                    {loc.ui.appendixPeopleTitle} ({report.metrics.verifiedProfessionalsCount})
                  </h3>
                )}

                {report.appendixPeople.length > 0 && (
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-2.5">
                    {report.appendixPeople.slice(0, 12).map((pe) => (
                      <div
                        key={pe.personId}
                        className="rounded-2xl bg-white dark:bg-[#1c1f28] border border-slate-200/80 dark:border-white/[0.09] shadow-xs p-3 space-y-1"
                      >
                        <div className="flex items-start justify-between gap-1.5">
                          <span className="font-heading font-bold text-xs text-slate-900 dark:text-white truncate">
                            {pe.name}
                          </span>
                          <span
                            className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[9.5px] font-bold border shrink-0 text-slate-800 dark:text-slate-100"
                            style={{
                              backgroundColor: `${pe.transitionToneColor}16`,
                              borderColor: `${pe.transitionToneColor}45`,
                            }}
                          >
                            <span className="h-1.5 w-1.5 rounded-full shrink-0" style={{ backgroundColor: pe.transitionToneColor }} />
                            <span>{pe.transitionStatusLabel}</span>
                          </span>
                        </div>
                        <p className="text-[11px] font-medium text-[#021c4d] dark:text-sain-glow line-clamp-1">
                          {pe.role}
                        </p>
                        {pe.evidenceProject && (
                          <p className="text-[10.5px] text-slate-500 dark:text-slate-400 line-clamp-1">
                            {pe.evidenceProject}
                          </p>
                        )}
                      </div>
                    ))}
                  </div>
                )}

                <div className="rounded-2xl bg-white dark:bg-[#1c1f28] border border-slate-200/80 dark:border-white/[0.09] border-l-4 border-l-[#021c4d] dark:border-l-sain-glow shadow-xs p-4 space-y-2.5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="font-heading font-bold text-sm text-slate-900 dark:text-white">
                      {loc.ui.appendixMailTitle} — {sampleMail.recommendedDepartment}
                    </span>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={handleCopyMail}
                        className="inline-flex items-center gap-1 px-2.5 py-1 rounded-xl bg-slate-100 hover:bg-slate-200 dark:bg-white/[0.08] dark:hover:bg-white/[0.14] text-[11px] font-ui font-semibold text-slate-700 dark:text-slate-200 transition-colors cursor-pointer"
                      >
                        <CopyBoldIcon className="h-3 w-3" />
                        <span>{copyFeedback === "mail" ? loc.ui.copied : loc.ui.copyEmail}</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => setActiveTab("mail")}
                        className="inline-flex items-center gap-1 text-[11px] font-ui font-semibold text-[#ff6025] hover:underline dark:text-sain-glow cursor-pointer"
                      >
                        <LetterBoldIcon className="h-3 w-3" />
                        <span>{loc.ui.tabMailCompany}</span>
                      </button>
                    </div>
                  </div>
                  <div className="rounded-xl bg-rose-50/80 dark:bg-rose-950/25 border border-rose-200/70 dark:border-rose-800/35 px-3 py-1.5 text-xs text-slate-900 dark:text-rose-100">
                    <span className="font-semibold text-[#ff6025] dark:text-sain-glow">{loc.ui.subjectLabel}:</span> {sampleMail.subject}
                  </div>
                  <pre className="whitespace-pre-wrap font-sans text-xs text-slate-700 dark:text-slate-200 leading-relaxed bg-[#f8f9fc] dark:bg-white/[0.04] rounded-xl p-3.5 border border-slate-200/70 dark:border-white/[0.08]">
                    {sampleMail.body}
                  </pre>
                </div>
              </section>
            </div>
          ) : (
            /* TAB 2: DIRECT EMAIL COMPOSER */
            <div className="flex flex-col h-full min-h-0">
              <div className="grid grid-cols-2 md:grid-cols-4 gap-3 px-6 py-3.5 bg-[#f8f9fc] dark:bg-[#14161d] border-b border-black/[0.06] dark:border-white/10 shrink-0">
                <label className="block text-[11px] font-ui font-semibold text-slate-600 dark:text-slate-400">
                  {loc.ui.dateLabel}
                  <input
                    type="date"
                    value={schedule.date}
                    onChange={(e) => setSchedule((s) => ({ ...s, date: e.target.value }))}
                    className="mt-1 w-full rounded-xl border border-slate-300/80 dark:border-white/[0.12] bg-white dark:bg-[#1c1f28] px-2.5 py-1.5 text-xs text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-[#021c4d]/20 dark:focus:ring-sain-glow/25"
                  />
                </label>
                <label className="block text-[11px] font-ui font-semibold text-slate-600 dark:text-slate-400">
                  {loc.ui.timeLabel}
                  <input
                    type="time"
                    value={schedule.startTime}
                    onChange={(e) => setSchedule((s) => ({ ...s, startTime: e.target.value }))}
                    className="mt-1 w-full rounded-xl border border-slate-300/80 dark:border-white/[0.12] bg-white dark:bg-[#1c1f28] px-2.5 py-1.5 text-xs text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-[#021c4d]/20 dark:focus:ring-sain-glow/25"
                  />
                </label>
                <label className="block text-[11px] font-ui font-semibold text-slate-600 dark:text-slate-400">
                  {loc.ui.locationLabel}
                  <input
                    type="text"
                    value={schedule.location}
                    onChange={(e) => setSchedule((s) => ({ ...s, location: e.target.value }))}
                    placeholder={loc.mail.defaultLocationCompany}
                    className="mt-1 w-full rounded-xl border border-slate-300/80 dark:border-white/[0.12] bg-white dark:bg-[#1c1f28] px-2.5 py-1.5 text-xs text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-[#021c4d]/20 dark:focus:ring-sain-glow/25"
                  />
                </label>
                <label className="block text-[11px] font-ui font-semibold text-slate-600 dark:text-slate-400">
                  {loc.ui.organizerLabel}
                  <input
                    type="text"
                    value={schedule.organizerName}
                    onChange={(e) => setSchedule((s) => ({ ...s, organizerName: e.target.value }))}
                    placeholder={loc.mail.defaultOrganizer}
                    className="mt-1 w-full rounded-xl border border-slate-300/80 dark:border-white/[0.12] bg-white dark:bg-[#1c1f28] px-2.5 py-1.5 text-xs text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-[#021c4d]/20 dark:focus:ring-sain-glow/25"
                  />
                </label>
              </div>

              <div className="flex-1 min-h-0 overflow-y-auto p-6 bg-[#f5f6fa] dark:bg-[#12141a] space-y-4">
                <div className="space-y-3 pb-4 border-b border-slate-200/70 dark:border-white/10">
                  <div>
                    <span className="text-[11px] font-ui font-bold uppercase tracking-wider text-sain-orange dark:text-sain-glow">
                      {loc.ui.appendixMailTitle}
                    </span>
                    <h4 className="text-base font-heading font-bold text-slate-900 dark:text-white mt-0.5">
                      {sampleMail.subject}
                    </h4>
                    <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                      {loc.ui.recommendedDeptLabel}: <strong className="text-slate-800 dark:text-slate-200">{sampleMail.recommendedDepartment}</strong>
                      {sampleMail.referenceProject && (
                        <> • {loc.ui.referenceProjectLabel}: <strong className="text-slate-800 dark:text-slate-200">{sampleMail.referenceProject}</strong></>
                      )}
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={handleCopyMail}
                      className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-gradient-to-r from-[#ff6025] to-[#ff8a5c] text-white text-xs font-ui font-semibold shadow-sm hover:opacity-95 transition-opacity cursor-pointer"
                    >
                      {copyFeedback === "mail" ? (
                        <>
                          <CheckCircleBoldIcon className="h-3.5 w-3.5" />
                          <span>{loc.ui.copied}</span>
                        </>
                      ) : (
                        <>
                          <CopyBoldIcon className="h-3.5 w-3.5" />
                          <span>{loc.ui.copyEmail}</span>
                        </>
                      )}
                    </button>

                    <a
                      href={sampleMail.mailtoHref}
                      className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-slate-200 dark:border-white/[0.12] bg-white hover:bg-slate-50 dark:bg-[#1c1f28] dark:hover:bg-[#252936] text-xs font-ui font-semibold text-slate-800 dark:text-white transition-colors"
                    >
                      <LetterBoldIcon className="h-3.5 w-3.5" />
                      <span>{loc.ui.openInMailApp}</span>
                    </a>

                    <a
                      href={outlookWebUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-sky-500/20 bg-sky-500/10 hover:bg-sky-500/20 text-xs font-ui font-semibold text-sky-800 dark:text-sky-200 transition-colors"
                    >
                      <span>Outlook Web</span>
                      <SquareArrowRightUpBoldIcon className="h-3 w-3" />
                    </a>

                    <a
                      href={gmailComposeUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-rose-500/20 bg-rose-500/10 hover:bg-rose-500/20 text-xs font-ui font-semibold text-rose-800 dark:text-rose-200 transition-colors"
                    >
                      <span>Gmail</span>
                      <SquareArrowRightUpBoldIcon className="h-3 w-3" />
                    </a>
                  </div>
                </div>

                <div className="rounded-2xl bg-white dark:bg-[#1c1f28] border border-slate-200/80 dark:border-white/[0.09] shadow-xs p-5">
                  <pre className="whitespace-pre-wrap font-sans text-sm text-slate-800 dark:text-slate-200 leading-relaxed">
                    {sampleMail.body}
                  </pre>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>,
    document.body
  );
};
