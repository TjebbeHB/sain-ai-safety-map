import React, { useEffect, useMemo, useState } from "react";
import { createPortal } from "react-dom";
import {
  BoltBoldIcon,
  BuildingsBoldIcon,
  CheckCircleBoldIcon,
  CloseCircleBoldIcon,
  CompassBoldIcon,
  ConsortiumPartnersBoldIcon,
  CopyBoldIcon,
  CupHotBoldIcon,
  DocumentTextBoldIcon,
  DownloadBoldIcon,
  LayersBoldIcon,
  LetterBoldIcon,
  LightbulbBoldIcon,
  PrinterBoldIcon,
  RoundTableBoldIcon,
  ShieldCheckBoldIcon,
  UsersGroupRoundedBoldIcon,
} from "../icons";
import type { EcosystemData, Organization } from "../../types/ecosystem";
import { SegmentedControl } from "@/components/ui/segmented-control";
import { type EventFormatType, type OrgArchetype } from "../../lib/coalitionEngine";
import {
  generateAllOrganizationMails,
  generateInvitationsCsv,
  generateStrategicReport,
  type EventScheduleInput,
  type GeneratedOrgEmail,
  type GeneratedStrategicReport,
  type ReportGroupInput,
} from "../../lib/reportAndMailEngine";
import type { ReportTone } from "../../lib/reportTemplates";
import { useTranslation, type Language } from "../../lib/i18n";
import {
  formatCurrencyEur,
  getReportLocale,
  type LocalizedEventFormatProfile,
  type ReportLocaleBundle,
} from "../../lib/reportLocales";
import {
  getCachedOrgIntelligence,
  loadOrgIntelligence,
  type OrgIntelligenceBundle,
} from "../../lib/orgIntelligence";
import { CompanyLogo } from "../common/CompanyLogo";
import { formatLogicalDepartmentName, getLogicalOrgName } from "../../lib/rationaleUtils";

export interface EventReportModalProps {
  isOpen: boolean;
  onClose: () => void;
  group: ReportGroupInput;
  fullData: EcosystemData;
  initialTab?: "report" | "invitations";
  initialSelectedOrgId?: string | null;
  onEventTypeChange?: (newType: EventFormatType) => void;
}

const REPORT_LANGUAGES: { id: Language; label: string }[] = [
  { id: "nl", label: "NL" },
  { id: "en", label: "EN" },
];

const ARCHETYPE_BADGE_STYLES: Record<OrgArchetype, string> = {
  kennis_anker: "bg-violet-500/10 text-violet-700 dark:text-violet-300 border-violet-500/25",
  opkomende_scaleup: "bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 border-emerald-500/25",
  systeem_leider:
    "bg-[#021c4d]/10 text-[#021c4d] dark:bg-blue-500/15 dark:text-blue-200 border-[#021c4d]/20 dark:border-blue-400/25",
  publieke_regisseur: "bg-amber-500/10 text-amber-800 dark:text-amber-300 border-amber-500/25",
  financier_verbinder: "bg-cyan-500/10 text-cyan-800 dark:text-cyan-300 border-cyan-500/25",
};

function renderFormatIcon(type: EventFormatType, className = "h-3.5 w-3.5 shrink-0") {
  switch (type) {
    case "netwerkborrel":
      return <CupHotBoldIcon className={className} />;
    case "rondetafel":
      return <RoundTableBoldIcon className={className} />;
    case "consortium":
      return <ConsortiumPartnersBoldIcon className={className} />;
    case "velddag":
      return <CompassBoldIcon className={className} />;
  }
}

function escapeHtml(raw: string): string {
  return String(raw || "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function buildPrintableReportHtml(
  report: GeneratedStrategicReport,
  orgMails: GeneratedOrgEmail[],
  formatProfile: LocalizedEventFormatProfile,
  toneLabel: string,
  loc: ReportLocaleBundle
): string {
  const kpiCards = [
    {
      label: loc.ui.eventKpiOrgs,
      value: String(report.metrics.totalOrganizations),
      sub: `${report.metrics.subTablesCount} ${loc.ui.eventKpiSubTables}`,
      accent: "#021c4d",
      bg: "#eef2f9",
      border: "#d5d1ed",
    },
    {
      label: loc.ui.eventKpiAnchorsLeaders,
      value: String(report.metrics.knowledgeAnchorsCount + report.metrics.systemLeadersCount),
      sub: `${report.metrics.knowledgeAnchorsCount} ${loc.archetypeLabels.kennis_anker} • ${report.metrics.systemLeadersCount} ${loc.archetypeLabels.systeem_leider}`,
      accent: "#6d28d9",
      bg: "#f5f3ff",
      border: "#ddd6fe",
    },
    {
      label: loc.ui.eventKpiScaleups,
      value: String(report.metrics.emergingScaleupsCount),
      sub: loc.archetypeLabels.opkomende_scaleup,
      accent: "#059669",
      bg: "#ecfdf5",
      border: "#a7f3d0",
    },
    {
      label: loc.ui.eventKpiConnections,
      value: String(report.metrics.verifiedProjectLinksCount + report.metrics.talentBridgesCount),
      sub: `${report.metrics.distinctProjectsCount} projects • ${report.metrics.talentBridgesCount} ${loc.ui.sharedMovesUnit}`,
      accent: "#ff6025",
      bg: "#fff4ef",
      border: "#ffc4ab",
    },
  ];

  const subTablesHtml = report.chapter3SubTables.tables
    .map((tbl) => {
      const orgPills = tbl.organizations
        .map((name) => `<span class="pill">${escapeHtml(name)}</span>`)
        .join("");
      const paras = tbl.narrativeParagraphs
        .map((p) => `<p class="body-text compact-p">${escapeHtml(p)}</p>`)
        .join("");
      const highlights = tbl.sharedProjectsHighlights.slice(0, 4);
      const highlightsHtml =
        highlights.length > 0
          ? `<div class="projects-grid">
               <div class="projects-title">${escapeHtml(loc.ui.consortiumProjectsTitle)}</div>
               <div class="projects-items">
                 ${highlights
                   .map(
                     (h) => `
                   <div class="project-card">
                     <div class="project-pair">${escapeHtml(h.orgA)} × ${escapeHtml(h.orgB)} <span class="count-badge">${h.count}×</span></div>
                     <div class="project-name">${escapeHtml(h.projectTitle)}</div>
                   </div>`
                   )
                   .join("")}
               </div>
             </div>`
          : "";
      const bridges = tbl.talentBridgeHighlights.slice(0, 4);
      const bridgesHtml =
        bridges.length > 0
          ? `<div class="bridges-row">
               <span class="bridges-title">${escapeHtml(loc.ui.talentBridgesTitle)}:</span>
               ${bridges
                 .map(
                   (b) =>
                     `<span class="bridge-pill">${escapeHtml(b.orgA)} ↔ ${escapeHtml(b.orgB)} (${b.sharedMoves} ${escapeHtml(loc.ui.sharedMovesUnit)})</span>`
                 )
                 .join("")}
             </div>`
          : "";

      return `
        <div class="card subtable-card">
          <div class="subtable-head">
            <span class="badge-primary">${escapeHtml(tbl.subTableLabel)} • ${tbl.seatCount} org.</span>
            <span class="lead-theme">${escapeHtml(tbl.leadTheme)}</span>
          </div>
          <div class="pill-row">${orgPills}</div>
          ${paras}
          ${highlightsHtml}
          ${bridgesHtml}
        </div>`;
    })
    .join("");

  const cardsHtml = report.chapter4WingAdvice.cards
    .map(
      (c) => `
      <div class="card advice-card">
        <div class="advice-top">
          <div>
            <div class="org-name">${escapeHtml(c.orgName)}</div>
            <div class="org-meta">${escapeHtml(c.subTableLabel)} • ${escapeHtml(c.city)} • ${escapeHtml(c.actorGroupLabel)}</div>
          </div>
          <div class="advice-badges">
            <span class="badge-outline">${escapeHtml(c.archetypeLabel)}</span>
            <span class="badge-score">${c.matchScore}%</span>
          </div>
        </div>
        <div class="wing-box">
          <div><strong>${escapeHtml(loc.ui.recommendedDeptLabel)}:</strong> ${escapeHtml(c.recommendedDepartment)}</div>
          ${c.recommendedProject ? `<div><strong>${escapeHtml(loc.ui.referenceProjectLabel)}:</strong> ${escapeHtml(c.recommendedProject)}</div>` : ""}
          <div><strong>${escapeHtml(loc.ui.whoToInviteLabel)}:</strong> ${escapeHtml(c.targetInviteesHint)}</div>
          ${
            c.subsidyTotalEur && c.subsidyTotalEur > 0
              ? `<div><strong>${escapeHtml(loc.factLabels.subsidyTotal)}:</strong> ${escapeHtml(formatCurrencyEur(c.subsidyTotalEur, report.language))}</div>`
              : ""
          }
        </div>
        <p class="body-text">${escapeHtml(c.rationaleParagraph)}</p>
      </div>`
    )
    .join("");

  const mailsHtml = orgMails
    .map(
      (m, idx) => `
      <div class="card mail-card">
        <div class="mail-head">
          <div>
            <span class="mail-num">#${idx + 1}</span>
            <strong class="mail-org">${escapeHtml(getLogicalOrgName(m.orgName))}</strong>
            <span class="mail-dept">• ${escapeHtml(formatLogicalDepartmentName(m.recommendedDepartment, m.orgName))}</span>
          </div>
          <span class="badge-table-soft">${escapeHtml(m.subTableLabel)}</span>
        </div>
        <div class="mail-subject"><strong>${escapeHtml(loc.ui.subjectLabel)}:</strong> ${escapeHtml(m.subject)}</div>
        <pre class="mail-body">${escapeHtml(m.body)}</pre>
      </div>`
    )
    .join("");

  return `<!DOCTYPE html>
<html lang="${escapeHtml(report.language)}">
<head>
<meta charset="utf-8" />
<title>${escapeHtml(loc.ui.strategicEventReport)} - ${escapeHtml(report.title)}</title>
<style>
  @page { size: A4 portrait; margin: 11mm 13mm; }
  * { box-sizing: border-box; -webkit-print-color-adjust: exact !important; print-color-adjust: exact !important; }
  body {
    margin: 0;
    font-family: Poppins, "Segoe UI", -apple-system, BlinkMacSystemFont, sans-serif;
    color: #1e293b;
    background: #ffffff;
    font-size: 9pt;
    line-height: 1.38;
  }
  .hero {
    background: linear-gradient(120deg, #021c4d 0%, #3a2d94 62%, #021c4d 100%);
    color: #ffffff;
    padding: 13px 18px;
    border-radius: 12px;
    border-bottom: 4px solid #ff8a5c;
    margin-bottom: 10px;
  }
  .hero-kicker {
    font-size: 7.4pt;
    font-weight: 800;
    text-transform: uppercase;
    letter-spacing: 0.08em;
    color: #ff8a5c;
  }
  .hero h1 {
    margin: 3px 0 4px;
    font-size: 15.5pt;
    line-height: 1.18;
    font-weight: 800;
  }
  .hero-meta { font-size: 8.3pt; color: rgba(255, 255, 255, 0.9); }
  .kpi-grid { display: grid; grid-template-columns: repeat(4, 1fr); gap: 8px; margin-bottom: 10px; }
  .kpi-card { border: 1px solid #e2e8f0; border-top-width: 3px; border-radius: 9px; padding: 7px 9px; }
  .kpi-label { font-size: 7.2pt; font-weight: 700; color: #475569; }
  .kpi-val { font-size: 15pt; font-weight: 800; margin: 2px 0; line-height: 1.1; }
  .kpi-sub { font-size: 6.8pt; color: #475569; line-height: 1.25; }
  .two-col { display: grid; grid-template-columns: 1fr 1fr; gap: 10px; margin-bottom: 10px; }
  .section-box {
    border: 1px solid #d9d6ec;
    border-radius: 10px;
    padding: 10px 12px;
    background: linear-gradient(180deg, #fafafe 0%, #f4f3fa 100%);
    break-inside: avoid;
  }
  .section-title { margin: 0 0 6px; font-size: 10.2pt; font-weight: 800; color: #021c4d; }
  .chapter-head {
    margin: 11px 0 3px;
    font-size: 10.8pt;
    font-weight: 800;
    color: #021c4d;
    border-bottom: 2px solid #e5e7eb;
    padding-bottom: 3px;
  }
  .chapter-intro { margin: 0 0 7px; font-size: 8.2pt; color: #475569; }
  .body-text { margin: 0 0 5px; font-size: 8.5pt; color: #334155; }
  .compact-p:last-child { margin-bottom: 0; }
  .card {
    border: 1px solid #cbd5e1;
    border-radius: 10px;
    padding: 8px 10px;
    background: #ffffff;
    margin-bottom: 8px;
    break-inside: avoid;
  }
  .subtable-head { display: flex; justify-content: space-between; align-items: center; margin-bottom: 5px; gap: 8px; }
  .badge-primary { background: #021c4d; color: #ffffff; font-size: 7.6pt; font-weight: 700; padding: 2px 8px; border-radius: 999px; }
  .lead-theme { font-size: 7.8pt; font-weight: 700; color: #475569; }
  .pill-row { display: flex; flex-wrap: wrap; gap: 4px; margin-bottom: 5px; }
  .pill { background: #f1f5f9; border: 1px solid #dbe2ea; border-radius: 5px; padding: 1.5px 6px; font-size: 7.4pt; font-weight: 600; color: #1e293b; }
  .projects-grid { margin-top: 5px; padding-top: 5px; border-top: 1px solid #e2e8f0; }
  .projects-title { font-size: 6.9pt; font-weight: 800; text-transform: uppercase; letter-spacing: 0.05em; color: #065f46; margin-bottom: 4px; }
  .projects-items { display: grid; grid-template-columns: 1fr 1fr; gap: 5px; }
  .project-card { background: #f0fdf4; border: 1px solid #bbf7d0; border-left: 3px solid #059669; border-radius: 6px; padding: 4px 7px; }
  .project-pair { font-size: 7.5pt; font-weight: 700; color: #0f172a; }
  .count-badge { color: #059669; font-weight: 800; }
  .project-name { font-size: 7.2pt; color: #334155; font-style: italic; margin-top: 1px; }
  .bridges-row { display: flex; flex-wrap: wrap; align-items: center; gap: 4px; margin-top: 5px; padding-top: 4px; border-top: 1px dashed #e2e8f0; }
  .bridges-title { font-size: 6.9pt; font-weight: 800; text-transform: uppercase; color: #92400e; }
  .bridge-pill { background: #fffbeb; border: 1px solid #fde68a; color: #78350f; font-size: 7pt; font-weight: 600; padding: 1px 6px; border-radius: 999px; }
  .agenda-box {
    margin-top: 9px;
    border: 1px solid #dcd9ee;
    border-left: 4px solid #ff6025;
    border-radius: 10px;
    background: linear-gradient(135deg, #eef2f9 0%, #fff1ea 100%);
    padding: 9px 12px;
    break-inside: avoid;
  }
  .agenda-list { margin: 4px 0 6px 15px; padding: 0; font-size: 8.5pt; color: #1e293b; }
  .agenda-list li { margin-bottom: 2.5px; }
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
  .appendix-banner-sub { font-size: 7.8pt; font-weight: 600; color: rgba(255, 255, 255, 0.92); }
  .advice-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 8px; }
  .advice-card { margin-bottom: 0; }
  .advice-top { display: flex; justify-content: space-between; align-items: flex-start; gap: 6px; margin-bottom: 4px; }
  .org-name { font-size: 9.2pt; font-weight: 800; color: #0f172a; }
  .org-meta { font-size: 7.2pt; color: #64748b; }
  .advice-badges { display: flex; gap: 4px; flex-shrink: 0; }
  .badge-outline { font-size: 6.9pt; font-weight: 700; border: 1px solid #cbd5e1; background: #f8fafc; color: #021c4d; padding: 1.5px 5px; border-radius: 999px; }
  .badge-score { font-size: 6.9pt; font-weight: 800; background: #021c4d; color: #ff8a5c; padding: 1.5px 6px; border-radius: 999px; }
  .wing-box { background: #eef2f9; border: 1px solid #dcd9ee; border-radius: 7px; padding: 5px 8px; font-size: 7.6pt; color: #1e293b; margin-bottom: 5px; }
  .wing-box > div { margin-bottom: 1.5px; }
  .mails-list { display: flex; flex-direction: column; gap: 8px; }
  .mail-card { border-left: 3.5px solid #021c4d; background: #ffffff; margin-bottom: 0; }
  .mail-head { display: flex; justify-content: space-between; align-items: center; gap: 8px; padding-bottom: 4px; border-bottom: 1px solid #e2e8f0; margin-bottom: 5px; }
  .mail-num { display: inline-block; background: #ff8a5c; color: #021c4d; font-weight: 800; font-size: 7.5pt; padding: 1px 5px; border-radius: 4px; margin-right: 5px; }
  .mail-org { font-size: 9pt; color: #021c4d; }
  .mail-dept { font-size: 7.8pt; color: #64748b; }
  .badge-table-soft { background: #eef2f9; color: #021c4d; border: 1px solid #d5d1ed; font-size: 7pt; font-weight: 700; padding: 1.5px 6px; border-radius: 999px; white-space: nowrap; }
  .mail-subject { font-size: 8.1pt; color: #0f172a; background: #fff4ef; border: 1px solid #f8d4da; padding: 4px 7px; border-radius: 6px; margin-bottom: 5px; }
  .mail-body { margin: 0; white-space: pre-wrap; font-family: Poppins, "Segoe UI", -apple-system, BlinkMacSystemFont, sans-serif; font-size: 7.9pt; line-height: 1.38; color: #334155; }
  .footer-note { margin-top: 10px; padding-top: 6px; border-top: 1px solid #e2e8f0; font-size: 7.4pt; color: #64748b; display: flex; justify-content: space-between; }
</style>
</head>
<body>
  <div class="hero">
    <div class="hero-kicker">${escapeHtml(loc.ui.printHeroKickerEvent)}</div>
    <h1>${escapeHtml(report.title)}</h1>
    <div class="hero-meta">${escapeHtml(formatProfile.label)} • ${escapeHtml(loc.ui.stylePrefix)}: ${escapeHtml(toneLabel)} • ${escapeHtml(report.generatedDateLabel)}</div>
  </div>

  <div class="kpi-grid">
    ${kpiCards
      .map(
        (k) => `
      <div class="kpi-card" style="background:${k.bg}; border-color:${k.border}; border-top-color:${k.accent}">
        <div class="kpi-label">${escapeHtml(k.label)}</div>
        <div class="kpi-val" style="color:${k.accent}">${escapeHtml(k.value)}</div>
        <div class="kpi-sub">${escapeHtml(k.sub)}</div>
      </div>`
      )
      .join("")}
  </div>

  <div class="two-col">
    <div class="section-box">
      <h2 class="section-title">${escapeHtml(report.chapter1Summary.heading)}</h2>
      ${report.chapter1Summary.paragraphs.map((p) => `<p class="body-text compact-p">${escapeHtml(p)}</p>`).join("")}
    </div>
    <div class="section-box">
      <h2 class="section-title">${escapeHtml(report.chapter2Architecture.heading)}</h2>
      ${report.chapter2Architecture.paragraphs.map((p) => `<p class="body-text compact-p">${escapeHtml(p)}</p>`).join("")}
    </div>
  </div>

  <h2 class="chapter-head">${escapeHtml(report.chapter3SubTables.heading)}</h2>
  <p class="chapter-intro">${escapeHtml(report.chapter3SubTables.intro)}</p>
  ${subTablesHtml}

  <div class="agenda-box">
    <h2 class="section-title">${escapeHtml(report.chapter5Agenda.heading)}</h2>
    <p class="body-text">${escapeHtml(report.chapter5Agenda.intro)}</p>
    <ul class="agenda-list">
      ${report.chapter5Agenda.topics.map((topic) => `<li>${escapeHtml(topic)}</li>`).join("")}
    </ul>
    <p class="body-text compact-p"><strong>${escapeHtml(loc.ui.followUpAdviceLabel)}:</strong> ${escapeHtml(report.chapter5Agenda.closingNote)}</p>
  </div>

  <div class="page-break-appendix"></div>
  <div class="appendix-banner">
    <span class="appendix-banner-title">${escapeHtml(loc.ui.appendixBannerTitle)}</span>
    <span class="appendix-banner-sub">${escapeHtml(report.title)}</span>
  </div>

  <h2 class="chapter-head">${escapeHtml(report.chapter4WingAdvice.heading)}</h2>
  <p class="chapter-intro">${escapeHtml(report.chapter4WingAdvice.intro)}</p>
  <div class="advice-grid">
    ${cardsHtml}
  </div>

  <h2 class="chapter-head" style="margin-top: 14px;">Appendix B (${orgMails.length})</h2>
  <div class="mails-list">
    ${mailsHtml}
  </div>

  <div class="footer-note">
    <span>${escapeHtml(loc.ui.printFooterEvent)}</span>
    <span>${escapeHtml(loc.ui.generatedOn)} ${escapeHtml(report.generatedDateLabel)}</span>
  </div>
</body>
</html>`;
}

export const EventReportModal: React.FC<EventReportModalProps> = ({
  isOpen,
  onClose,
  group,
  fullData,
  initialTab = "report",
  initialSelectedOrgId = null,
}) => {
  const { language: appLanguage } = useTranslation();
  const [reportLang, setReportLang] = useState<Language>(appLanguage);
  const [activeTab, setActiveTab] = useState<"report" | "invitations">(initialTab);
  const [tone, setTone] = useState<ReportTone>("bestuurlijk");
  const [isComposingAnim, setIsComposingAnim] = useState<boolean>(false);
  const [intelBundle, setIntelBundle] = useState<OrgIntelligenceBundle | null>(() => getCachedOrgIntelligence());

  const loc = useMemo(() => getReportLocale(reportLang), [reportLang]);
  const eventType: EventFormatType = group.eventType || "netwerkborrel";
  const formatProfile = loc.eventFormats[eventType] || loc.eventFormats.netwerkborrel;

  const [selectedOrgId, setSelectedOrgId] = useState<string>(
    initialSelectedOrgId || group.seats[0]?.org.id || ""
  );
  const [copyFeedback, setCopyFeedback] = useState<string | null>(null);

  const [schedule, setSchedule] = useState<EventScheduleInput>({
    date: "",
    startTime: "16:00",
    durationMinutes: 120,
    location: "",
    organizerName: "",
    organizerEmail: "",
  });

  useEffect(() => {
    setActiveTab(initialTab);
  }, [initialTab, isOpen]);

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

  useEffect(() => {
    if (initialSelectedOrgId) {
      setSelectedOrgId(initialSelectedOrgId);
    } else if (group.seats.length > 0 && !group.seats.some((s) => s.org.id === selectedOrgId)) {
      setSelectedOrgId(group.seats[0].org.id);
    }
  }, [initialSelectedOrgId, group.seats, selectedOrgId]);

  const orgById = useMemo(() => {
    const map = new Map<string, Organization>();
    for (const s of group.seats) {
      map.set(s.org.id, s.org);
    }
    return map;
  }, [group.seats]);

  const orgByLogicalName = useMemo(() => {
    const map = new Map<string, Organization>();
    for (const s of group.seats) {
      map.set(getLogicalOrgName(s.org.name).toLowerCase(), s.org);
      map.set(s.org.name.toLowerCase(), s.org);
    }
    return map;
  }, [group.seats]);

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
    return generateStrategicReport(group, fullData, {
      tone,
      eventType,
      schedule,
      language: reportLang,
      intelligence: intelBundle,
    });
  }, [group, fullData, tone, eventType, schedule, reportLang, intelBundle]);

  const orgMails = useMemo(() => {
    return generateAllOrganizationMails(group, schedule, {
      tone,
      eventType,
      language: reportLang,
      intelligence: intelBundle,
    });
  }, [group, schedule, tone, eventType, reportLang, intelBundle]);

  const activeMail = useMemo(() => {
    return orgMails.find((m) => m.orgId === selectedOrgId) || orgMails[0];
  }, [orgMails, selectedOrgId]);

  const activeMailOrg = useMemo(() => {
    if (!activeMail) return undefined;
    return orgById.get(activeMail.orgId);
  }, [activeMail, orgById]);

  const showCopied = (key: string) => {
    setCopyFeedback(key);
    setTimeout(() => setCopyFeedback(null), 2400);
  };

  const handleCopyReport = () => {
    void navigator.clipboard?.writeText(report.fullMarkdown);
    showCopied("report");
  };

  const handleCopySingleMail = () => {
    if (!activeMail) return;
    void navigator.clipboard?.writeText(`${loc.ui.subjectLabel}: ${activeMail.subject}\n\n${activeMail.body}`);
    showCopied("singleMail");
  };

  const handleCopyAllMails = () => {
    const bundle = orgMails
      .map(
        (m, idx) =>
          `=== ${idx + 1}. ${getLogicalOrgName(m.orgName)} (${m.subTableLabel} • ${formatLogicalDepartmentName(m.recommendedDepartment, m.orgName)}) ===\n${loc.ui.subjectLabel}: ${m.subject}\n\n${m.body}`
      )
      .join("\n\n" + "-".repeat(60) + "\n\n");
    void navigator.clipboard?.writeText(bundle);
    showCopied("allMails");
  };

  const handleDownloadCsv = () => {
    const csv = `\uFEFF${generateInvitationsCsv(orgMails, group, reportLang)}`;
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    const slug = (group.title || group.name || "event").toLowerCase().replace(/[^a-z0-9]+/g, "-");
    a.href = url;
    a.download = `${slug}-invitations-${reportLang}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleDownloadSingleEml = () => {
    if (!activeMail) return;
    const cleanOrg = getLogicalOrgName(activeMail.orgName);
    const crlfBody = activeMail.body.replace(/\r?\n/g, "\r\n");
    const emlLines = [
      "MIME-Version: 1.0",
      `Subject: ${activeMail.subject}`,
      "X-Unsent: 1",
      "Content-Type: text/plain; charset=UTF-8",
      "Content-Transfer-Encoding: 8bit",
      "",
      crlfBody,
    ].join("\r\n");

    const blob = new Blob([emlLines], { type: "message/rfc822;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    const slug = cleanOrg.toLowerCase().replace(/[^a-z0-9]+/g, "-");
    a.href = url;
    a.download = `invitation-${slug}.eml`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handlePrintReport = () => {
    const toneLabel = loc.toneOptions.find((tOpt) => tOpt.id === tone)?.label || tone;
    const html = buildPrintableReportHtml(report, orgMails, formatProfile, toneLabel, loc);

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

  if (!isOpen || typeof document === "undefined") return null;

  const outlookWebUrl = activeMail
    ? `https://outlook.office.com/mail/deeplink/compose?subject=${encodeURIComponent(activeMail.subject)}&body=${encodeURIComponent(activeMail.body)}`
    : "#";
  const gmailComposeUrl = activeMail
    ? `https://mail.google.com/mail/?view=cm&fs=1&su=${encodeURIComponent(activeMail.subject)}&body=${encodeURIComponent(activeMail.body)}`
    : "#";

  return createPortal(
    <div
      className="fixed inset-0 z-[2000] flex items-center justify-center bg-slate-900/25 dark:bg-black/60 backdrop-blur-[6px] p-4 sm:p-6 animate-in fade-in duration-200"
      role="dialog"
      aria-modal="true"
      aria-label={`${loc.ui.strategicEventReport} — ${report.title}`}
      onClick={onClose}
    >
      <div
        className="relative flex flex-col w-full max-w-6xl h-[90vh] max-h-[920px] rounded-[24px] bg-white/[0.97] dark:bg-[#181a21]/[0.97] border border-black/[0.08] dark:border-white/[0.12] shadow-[0_24px_70px_-16px_rgba(15,23,42,0.28)] dark:shadow-[0_28px_80px_-16px_rgba(0,0,0,0.72)] overflow-hidden animate-in fade-in zoom-in-95 duration-200 ease-apple"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="h-[3px] w-full gradient-spectrum shrink-0" />

        {/* 1. FROSTED CERAMIC MODAL HEADER */}
        <div className="flex flex-wrap items-center justify-between gap-3 px-6 py-4 bg-white/90 dark:bg-[#1e212b]/90 border-b border-black/[0.07] dark:border-white/10 shrink-0">
          <div className="min-w-0">
            <div className="flex items-center gap-1.5 text-[11px] font-ui font-semibold text-sain-orange dark:text-sain-glow uppercase tracking-wider">
              <DocumentTextBoldIcon className="h-3.5 w-3.5 shrink-0" />
              <span>{loc.ui.strategicEventReport}</span>
            </div>
            <h2 className="mt-0.5 text-lg sm:text-xl font-heading font-bold text-[#021c4d] dark:text-white truncate">
              {report.title}
            </h2>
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
                  id: "invitations" as const,
                  icon: <LetterBoldIcon className="h-3.5 w-3.5 shrink-0" />,
                  label: `${loc.ui.tabInvitations} (${orgMails.length})`,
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

        {/* 2. FORMAT BADGE, WRITING STYLE, LANGUAGE SWITCHER & EXPORT BAR */}
        <div className="flex flex-wrap items-center justify-between gap-3 px-6 py-3 bg-[#f8f9fc] dark:bg-[#14161d] border-b border-black/[0.06] dark:border-white/10 shrink-0">
          <div className="flex flex-wrap items-center gap-2.5">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#021c4d]/10 text-[#021c4d] dark:bg-white/10 dark:text-sain-glow text-xs font-ui font-semibold border border-[#021c4d]/15 dark:border-white/[0.12]">
              {renderFormatIcon(eventType, "h-3.5 w-3.5 shrink-0")}
              <span>{formatProfile.label}</span>
            </div>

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

            {/* Compact 5-language pill switcher */}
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
              <>
                <button
                  type="button"
                  onClick={handleCopyAllMails}
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-slate-200 dark:border-white/[0.12] bg-white hover:bg-slate-50 dark:bg-[#1c1f28] dark:hover:bg-[#252936] text-xs font-ui font-semibold text-slate-800 dark:text-white transition-colors cursor-pointer"
                >
                  {copyFeedback === "allMails" ? (
                    <>
                      <CheckCircleBoldIcon className="h-3.5 w-3.5 text-emerald-500" />
                      <span className="text-emerald-600 dark:text-emerald-400">{loc.ui.copied}</span>
                    </>
                  ) : (
                    <>
                      <CopyBoldIcon className="h-3.5 w-3.5 text-slate-500 dark:text-slate-400" />
                      <span>({orgMails.length}) {loc.ui.copyEmail}</span>
                    </>
                  )}
                </button>
                <button
                  type="button"
                  onClick={handleDownloadCsv}
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#021c4d] text-white hover:bg-[#03173d] dark:bg-sain-glow dark:text-[#021c4d] dark:hover:bg-[#ffb38f] text-xs font-ui font-semibold shadow-sm transition-colors cursor-pointer"
                >
                  <DownloadBoldIcon className="h-3.5 w-3.5" />
                  <span>{loc.ui.downloadCsv}</span>
                </button>
              </>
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
            <div className="h-full overflow-y-auto px-6 py-6 space-y-7">
              {/* KPI Strip */}
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
                <div className="rounded-2xl bg-white dark:bg-[#1c1f28] border border-slate-200/80 dark:border-white/[0.09] shadow-xs p-4">
                  <div className="flex items-center gap-2 text-xs font-ui font-semibold text-slate-500 dark:text-slate-400">
                    <BuildingsBoldIcon className="h-4 w-4 text-[#021c4d] dark:text-sain-glow" />
                    <span>{loc.ui.eventKpiOrgs}</span>
                  </div>
                  <p className="mt-1.5 text-2xl font-heading font-bold text-slate-900 dark:text-white tabular-nums">
                    {report.metrics.totalOrganizations}
                  </p>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                    {report.metrics.subTablesCount} {loc.ui.eventKpiSubTables}
                  </p>
                </div>

                <div className="rounded-2xl bg-white dark:bg-[#1c1f28] border border-slate-200/80 dark:border-white/[0.09] shadow-xs p-4">
                  <div className="flex items-center gap-2 text-xs font-ui font-semibold text-slate-500 dark:text-slate-400">
                    <ShieldCheckBoldIcon className="h-4 w-4 text-violet-600 dark:text-violet-400" />
                    <span>{loc.ui.eventKpiAnchorsLeaders}</span>
                  </div>
                  <p className="mt-1.5 text-2xl font-heading font-bold text-slate-900 dark:text-white tabular-nums">
                    {report.metrics.knowledgeAnchorsCount + report.metrics.systemLeadersCount}
                  </p>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5 truncate">
                    {report.metrics.knowledgeAnchorsCount} • {report.metrics.systemLeadersCount}
                  </p>
                </div>

                <div className="rounded-2xl bg-white dark:bg-[#1c1f28] border border-slate-200/80 dark:border-white/[0.09] shadow-xs p-4">
                  <div className="flex items-center gap-2 text-xs font-ui font-semibold text-slate-500 dark:text-slate-400">
                    <BoltBoldIcon className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
                    <span>{loc.ui.eventKpiScaleups}</span>
                  </div>
                  <p className="mt-1.5 text-2xl font-heading font-bold text-emerald-700 dark:text-emerald-400 tabular-nums">
                    {report.metrics.emergingScaleupsCount}
                  </p>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5 truncate">
                    {loc.archetypeLabels.opkomende_scaleup}
                  </p>
                </div>

                <div className="rounded-2xl bg-white dark:bg-[#1c1f28] border border-slate-200/80 dark:border-white/[0.09] shadow-xs p-4">
                  <div className="flex items-center gap-2 text-xs font-ui font-semibold text-slate-500 dark:text-slate-400">
                    <LayersBoldIcon className="h-4 w-4 text-sain-orange" />
                    <span>{loc.ui.eventKpiConnections}</span>
                  </div>
                  <p className="mt-1.5 text-2xl font-heading font-bold text-slate-900 dark:text-white tabular-nums">
                    {report.metrics.verifiedProjectLinksCount + report.metrics.talentBridgesCount}
                  </p>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5 truncate">
                    {report.metrics.verifiedProjectLinksCount} consortia • {report.metrics.talentBridgesCount} {loc.ui.sharedMovesUnit}
                  </p>
                </div>
              </div>

              {/* Chapters 1 & 2 */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
                <section className="rounded-2xl bg-white dark:bg-[#1c1f28] border border-slate-200/80 dark:border-white/[0.09] shadow-xs p-5 space-y-3">
                  <h3 className="text-base font-heading font-bold text-[#021c4d] dark:text-sain-glow">
                    {report.chapter1Summary.heading}
                  </h3>
                  {report.chapter1Summary.paragraphs.map((p, idx) => (
                    <p key={idx} className="text-sm text-slate-700 dark:text-slate-200 leading-relaxed">
                      {p}
                    </p>
                  ))}
                </section>

                <section className="rounded-2xl bg-white dark:bg-[#1c1f28] border border-slate-200/80 dark:border-white/[0.09] shadow-xs p-5 space-y-3">
                  <h3 className="text-base font-heading font-bold text-[#021c4d] dark:text-sain-glow">
                    {report.chapter2Architecture.heading}
                  </h3>
                  {report.chapter2Architecture.paragraphs.map((p, idx) => (
                    <p key={idx} className="text-sm text-slate-700 dark:text-slate-200 leading-relaxed">
                      {p}
                    </p>
                  ))}
                </section>
              </div>

              {/* Chapter 3: Sub-table Breakdown with Consortium Projects & Talent Bridges */}
              <section className="space-y-4">
                <div>
                  <h3 className="text-base font-heading font-bold text-[#021c4d] dark:text-white">
                    {report.chapter3SubTables.heading}
                  </h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                    {report.chapter3SubTables.intro}
                  </p>
                </div>

                <div className="space-y-4">
                  {report.chapter3SubTables.tables.map((tbl) => {
                    const highlights = tbl.sharedProjectsHighlights.slice(0, 4);
                    const bridges = tbl.talentBridgeHighlights.slice(0, 4);
                    const hasEvidenceCol = highlights.length > 0 || bridges.length > 0;
                    return (
                      <div
                        key={tbl.subTableIndex}
                        className="rounded-2xl bg-white dark:bg-[#1c1f28] border border-slate-200/80 dark:border-white/[0.09] p-5 shadow-xs space-y-4"
                      >
                        <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-slate-200/70 dark:border-white/[0.08]">
                          <div className="flex items-center gap-2.5">
                            <span className="px-3 py-0.5 rounded-full text-xs font-ui font-bold bg-[#021c4d] text-white dark:bg-sain-glow dark:text-[#021c4d]">
                              {tbl.subTableLabel} • {tbl.seatCount} org.
                            </span>
                            <span className="text-xs font-ui font-semibold text-slate-500 dark:text-slate-400">
                              {tbl.leadTheme}
                            </span>
                          </div>
                        </div>

                        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
                          <div className={`${hasEvidenceCol ? "lg:col-span-7" : "lg:col-span-12"} space-y-3`}>
                            <div className="flex flex-wrap gap-2">
                              {tbl.organizations.map((orgName) => {
                                const orgObj = orgByLogicalName.get(orgName.toLowerCase());
                                return (
                                  <span
                                    key={orgName}
                                    className="inline-flex items-center gap-1.5 pl-1.5 pr-2.5 py-1 rounded-full text-[11.5px] font-ui font-semibold bg-[#f8f9fc] dark:bg-white/[0.06] text-slate-800 dark:text-slate-200 border border-slate-200/80 dark:border-white/[0.08]"
                                  >
                                    {orgObj && <CompanyLogo org={orgObj} size="sm" className="!w-5 !h-5 !rounded-full" />}
                                    <span>{orgName}</span>
                                  </span>
                                );
                              })}
                            </div>

                            <div className="space-y-2">
                              {tbl.narrativeParagraphs.map((p, idx) => (
                                <p key={idx} className="text-xs sm:text-sm text-slate-700 dark:text-slate-200 leading-relaxed">
                                  {p}
                                </p>
                              ))}
                            </div>
                          </div>

                          {hasEvidenceCol && (
                            <div className="lg:col-span-5 rounded-xl bg-[#f8f9fc] dark:bg-white/[0.04] border border-slate-200/70 dark:border-white/[0.08] p-3.5 space-y-3">
                              {highlights.length > 0 && (
                                <div className="space-y-2">
                                  <div className="flex items-center justify-between gap-2">
                                    <span className="text-[11px] font-ui font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300 flex items-center gap-1.5">
                                      <LayersBoldIcon className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400" />
                                      <span>{loc.ui.consortiumProjectsTitle}</span>
                                    </span>
                                    <span className="text-[10.5px] font-ui font-semibold text-slate-400">
                                      {tbl.sharedProjectsHighlights.length}×
                                    </span>
                                  </div>
                                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 xl:grid-cols-2 gap-2">
                                    {highlights.map((h, i) => (
                                      <div
                                        key={i}
                                        className="rounded-lg bg-white dark:bg-[#1c1f28] border border-slate-200/80 dark:border-white/[0.09] border-l-[3px] border-l-emerald-600 dark:border-l-emerald-400 px-3 py-2 space-y-0.5"
                                      >
                                        <div className="flex items-center justify-between gap-1 text-[11px] font-semibold text-slate-900 dark:text-white">
                                          <span className="truncate">{h.orgA} × {h.orgB}</span>
                                          <span className="text-[10px] font-bold text-emerald-700 dark:text-emerald-400 shrink-0">
                                            {h.count}×
                                          </span>
                                        </div>
                                        <p className="text-[10.5px] text-slate-600 dark:text-slate-300 line-clamp-2 italic leading-snug" title={h.projectTitle}>
                                          {h.projectTitle}
                                        </p>
                                      </div>
                                    ))}
                                  </div>
                                </div>
                              )}

                              {bridges.length > 0 && (
                                <div className="space-y-1.5 pt-1 border-t border-slate-200/70 dark:border-white/[0.08] first:pt-0 first:border-t-0">
                                  <span className="text-[11px] font-ui font-bold uppercase tracking-wider text-amber-800 dark:text-amber-300 flex items-center gap-1.5">
                                    <UsersGroupRoundedBoldIcon className="h-3.5 w-3.5" />
                                    <span>{loc.ui.talentBridgesTitle}</span>
                                  </span>
                                  <div className="flex flex-wrap gap-1.5">
                                    {bridges.map((b, bi) => (
                                      <span
                                        key={`${b.orgA}_${b.orgB}_${bi}`}
                                        className="px-2.5 py-1 rounded-full bg-amber-50 dark:bg-amber-950/35 border border-amber-500/25 text-[11px] font-semibold text-amber-900 dark:text-amber-200"
                                      >
                                        {b.orgA} ↔ {b.orgB} ({b.sharedMoves} {loc.ui.sharedMovesUnit})
                                      </span>
                                    ))}
                                  </div>
                                </div>
                              )}
                            </div>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </section>

              {/* Chapter 4: Agenda & Follow-up */}
              <section className="rounded-2xl bg-white dark:bg-[#1c1f28] border border-slate-200/80 dark:border-white/[0.09] shadow-xs p-5 space-y-3">
                <div className="flex items-center gap-2">
                  <LightbulbBoldIcon className="h-5 w-5 text-[#021c4d] dark:text-sain-glow" />
                  <h3 className="text-base font-heading font-bold text-[#021c4d] dark:text-white">
                    {report.chapter5Agenda.heading}
                  </h3>
                </div>
                <p className="text-xs text-slate-600 dark:text-slate-300">
                  {report.chapter5Agenda.intro}
                </p>
                <ul className="space-y-1.5 list-disc list-inside text-sm text-slate-700 dark:text-slate-200">
                  {report.chapter5Agenda.topics.map((topic, idx) => (
                    <li key={idx}>{topic}</li>
                  ))}
                </ul>
                <p className="text-xs font-medium text-slate-600 dark:text-slate-400 pt-2.5 border-t border-slate-200/70 dark:border-white/[0.08]">
                  {report.chapter5Agenda.closingNote}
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

              {/* Appendix A: Advice Cards per Organization */}
              <section className="space-y-4">
                <div>
                  <h3 className="text-base font-heading font-bold text-[#021c4d] dark:text-white">
                    {report.chapter4WingAdvice.heading}
                  </h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                    {report.chapter4WingAdvice.intro}
                  </p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {report.chapter4WingAdvice.cards.map((card) => {
                    const orgObj = orgById.get(card.orgId);
                    const cleanDept = formatLogicalDepartmentName(card.recommendedDepartment, card.orgName);
                    return (
                      <div
                        key={card.orgId}
                        className="rounded-2xl bg-white dark:bg-[#1c1f28] border border-slate-200/80 dark:border-white/[0.09] p-4 shadow-xs flex flex-col justify-between gap-3"
                      >
                        <div className="space-y-2.5">
                          <div className="flex items-start justify-between gap-2">
                            <div className="flex items-center gap-2.5 min-w-0">
                              {orgObj && <CompanyLogo org={orgObj} size="sm" />}
                              <div className="min-w-0">
                                <h4 className="font-heading font-bold text-sm text-slate-900 dark:text-white truncate">
                                  {card.orgName}
                                </h4>
                                <p className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
                                  {card.subTableLabel} • {card.city} • {card.actorGroupLabel}
                                </p>
                              </div>
                            </div>
                            <div className="flex items-center gap-1.5 shrink-0">
                              <span
                                className={`px-2 py-0.5 rounded-full text-[10.5px] font-ui font-semibold border ${
                                  ARCHETYPE_BADGE_STYLES[card.archetype]
                                }`}
                              >
                                {card.archetypeLabel}
                              </span>
                              <span className="px-2 py-0.5 rounded-full text-[10.5px] font-ui font-bold tabular-nums bg-[#021c4d]/10 text-[#021c4d] dark:bg-white/10 dark:text-sain-glow">
                                {card.matchScore}%
                              </span>
                            </div>
                          </div>

                          <div className="rounded-xl bg-[#f8f9fc] dark:bg-white/[0.04] border border-slate-200/70 dark:border-white/[0.08] p-3 space-y-1.5">
                            <p className="text-xs font-ui font-semibold text-[#021c4d] dark:text-sain-glow flex items-center gap-1.5">
                              <BuildingsBoldIcon className="h-3.5 w-3.5 shrink-0" />
                              <span>{loc.ui.recommendedDeptLabel}: {cleanDept}</span>
                            </p>
                            {card.recommendedProject && (
                              <p className="text-xs text-slate-700 dark:text-slate-200">
                                <span className="font-semibold">{loc.ui.referenceProjectLabel}:</span> {card.recommendedProject}
                              </p>
                            )}
                            <p className="text-[11.5px] text-slate-600 dark:text-slate-300 leading-snug">
                              <span className="font-semibold text-slate-800 dark:text-slate-100">{loc.ui.whoToInviteLabel}:</span>{" "}
                              {card.targetInviteesHint}
                            </p>
                            {(card.sharedTalentBridges.length > 0 || (card.subsidyTotalEur && card.subsidyTotalEur > 0)) && (
                              <div className="flex flex-wrap gap-1.5 pt-1">
                                {card.sharedTalentBridges.slice(0, 2).map((tb) => (
                                  <span
                                    key={tb.partnerName}
                                    className="px-2 py-0.5 rounded-full bg-amber-500/10 border border-amber-500/25 text-[10px] font-semibold text-amber-800 dark:text-amber-300"
                                  >
                                    {tb.partnerName} ({tb.sharedMoves} {loc.ui.sharedMovesUnit})
                                  </span>
                                ))}
                                {card.subsidyTotalEur && card.subsidyTotalEur > 0 ? (
                                  <span className="px-2 py-0.5 rounded-full bg-emerald-500/10 border border-emerald-500/25 text-[10px] font-semibold text-emerald-800 dark:text-emerald-300">
                                    {formatCurrencyEur(card.subsidyTotalEur, reportLang)} {loc.ui.kpiSubsidyPrefix}
                                  </span>
                                ) : null}
                              </div>
                            )}
                          </div>

                          <p className="text-xs text-slate-700 dark:text-slate-200 leading-relaxed">
                            {card.rationaleParagraph}
                          </p>
                        </div>

                        <div className="pt-2 border-t border-slate-200/70 dark:border-white/[0.08] flex items-center justify-between gap-2">
                          <span className="text-[11px] font-ui font-medium text-slate-500 dark:text-slate-400">
                            {card.primaryDomain}
                          </span>
                          <button
                            type="button"
                            onClick={() => {
                              setSelectedOrgId(card.orgId);
                              setActiveTab("invitations");
                            }}
                            className="inline-flex items-center gap-1 text-xs font-ui font-semibold text-[#ff6025] hover:underline dark:text-sain-glow cursor-pointer"
                          >
                            <LetterBoldIcon className="h-3.5 w-3.5" />
                            <span>{loc.ui.tabInvitations}</span>
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </section>

              {/* Appendix B: Emails */}
              <section className="space-y-4">
                <div className="flex flex-wrap items-end justify-between gap-2">
                  <h3 className="text-base font-heading font-bold text-[#021c4d] dark:text-white">
                    Appendix B ({orgMails.length})
                  </h3>
                  <button
                    type="button"
                    onClick={handleCopyAllMails}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-slate-200 dark:border-white/[0.12] bg-white hover:bg-slate-50 dark:bg-[#1c1f28] dark:hover:bg-[#252936] text-xs font-ui font-semibold text-slate-800 dark:text-white transition-colors cursor-pointer"
                  >
                    {copyFeedback === "allMails" ? (
                      <>
                        <CheckCircleBoldIcon className="h-3.5 w-3.5 text-emerald-500" />
                        <span className="text-emerald-600 dark:text-emerald-400">{loc.ui.copied}</span>
                      </>
                    ) : (
                      <>
                        <CopyBoldIcon className="h-3.5 w-3.5 text-slate-500 dark:text-slate-400" />
                        <span>({orgMails.length}) {loc.ui.copyEmail}</span>
                      </>
                    )}
                  </button>
                </div>

                <div className="space-y-3">
                  {orgMails.map((mail, idx) => {
                    const mOrg = orgById.get(mail.orgId);
                    const cleanName = getLogicalOrgName(mail.orgName);
                    const cleanDept = formatLogicalDepartmentName(mail.recommendedDepartment, mail.orgName);
                    const copyKey = `appendixMail_${mail.orgId}`;
                    return (
                      <div
                        key={mail.orgId}
                        className="rounded-2xl bg-white dark:bg-[#1c1f28] border border-slate-200/80 dark:border-white/[0.09] border-l-4 border-l-[#021c4d] dark:border-l-sain-glow p-4 shadow-xs space-y-2.5"
                      >
                        <div className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-slate-200/70 dark:border-white/[0.08]">
                          <div className="flex items-center gap-2.5 min-w-0">
                            <span className="inline-flex items-center justify-center px-2.5 py-0.5 rounded-full bg-sain-glow text-[#021c4d] text-[11px] font-bold shrink-0">
                              #{idx + 1}
                            </span>
                            {mOrg && <CompanyLogo org={mOrg} size="sm" className="!w-6 !h-6 !rounded-md" />}
                            <div className="min-w-0">
                              <span className="font-heading font-bold text-sm text-slate-900 dark:text-white">
                                {cleanName}
                              </span>
                              <span className="ml-2 text-xs text-slate-500 dark:text-slate-400">
                                {mail.subTableLabel} • {cleanDept}
                              </span>
                            </div>
                          </div>

                          <div className="flex items-center gap-2 shrink-0">
                            <button
                              type="button"
                              onClick={() => {
                                void navigator.clipboard?.writeText(`${loc.ui.subjectLabel}: ${mail.subject}\n\n${mail.body}`);
                                showCopied(copyKey);
                              }}
                              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-xl bg-slate-100 hover:bg-slate-200 dark:bg-white/[0.08] dark:hover:bg-white/[0.14] text-[11px] font-ui font-semibold text-slate-700 dark:text-slate-200 transition-colors cursor-pointer"
                            >
                              {copyFeedback === copyKey ? (
                                <>
                                  <CheckCircleBoldIcon className="h-3 w-3 text-emerald-500" />
                                  <span className="text-emerald-600 dark:text-emerald-400">{loc.ui.copied}</span>
                                </>
                              ) : (
                                <>
                                  <CopyBoldIcon className="h-3 w-3" />
                                  <span>{loc.ui.copyEmail}</span>
                                </>
                              )}
                            </button>
                            <button
                              type="button"
                              onClick={() => {
                                setSelectedOrgId(mail.orgId);
                                setActiveTab("invitations");
                              }}
                              className="inline-flex items-center gap-1 text-[11px] font-ui font-semibold text-[#ff6025] hover:underline dark:text-sain-glow cursor-pointer"
                            >
                              <LetterBoldIcon className="h-3 w-3" />
                              <span>{loc.ui.tabInvitations}</span>
                            </button>
                          </div>
                        </div>

                        <div className="rounded-xl bg-rose-50/80 dark:bg-rose-950/25 border border-rose-200/70 dark:border-rose-800/35 px-3 py-1.5 text-xs text-slate-900 dark:text-rose-100">
                          <span className="font-semibold text-[#ff6025] dark:text-sain-glow">{loc.ui.subjectLabel}:</span> {mail.subject}
                        </div>

                        <pre className="whitespace-pre-wrap font-sans text-xs text-slate-700 dark:text-slate-200 leading-relaxed bg-[#f8f9fc] dark:bg-white/[0.04] rounded-xl p-3.5 border border-slate-200/70 dark:border-white/[0.08]">
                          {mail.body}
                        </pre>
                      </div>
                    );
                  })}
                </div>
              </section>
            </div>
          ) : (
            /* TAB 2: INVITATION EMAIL COMPOSER */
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
                    placeholder={loc.mail.defaultLocationEvent}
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

              <div className="flex-1 min-h-0 grid grid-cols-1 md:grid-cols-[310px_1fr] overflow-hidden">
                <div className="border-r border-black/[0.06] dark:border-white/10 overflow-y-auto p-3 space-y-2 bg-[#f8f9fc] dark:bg-[#161820]">
                  <div className="px-2 py-1 flex items-center gap-1.5 text-[11px] font-ui font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                    <UsersGroupRoundedBoldIcon className="h-3.5 w-3.5" />
                    <span>{loc.ui.selectOrgForMail} ({orgMails.length})</span>
                  </div>
                  {orgMails.map((m) => {
                    const isActive = activeMail?.orgId === m.orgId;
                    const mOrg = orgById.get(m.orgId);
                    const cleanName = getLogicalOrgName(m.orgName);
                    const cleanDept = formatLogicalDepartmentName(m.recommendedDepartment, m.orgName);
                    return (
                      <button
                        key={m.orgId}
                        type="button"
                        onClick={() => setSelectedOrgId(m.orgId)}
                        className={`w-full text-left rounded-xl p-2.5 transition-colors cursor-pointer flex items-center gap-2.5 ${
                          isActive
                            ? "bg-[#021c4d] text-white border border-[#021c4d] shadow-xs dark:bg-[#25427a] dark:text-white dark:border-[#25427a]"
                            : "bg-white dark:bg-[#1e212b] border border-slate-200/80 dark:border-white/[0.08] text-slate-800 dark:text-slate-100 hover:border-slate-300 dark:hover:border-white/[0.15]"
                        }`}
                      >
                        {mOrg && <CompanyLogo org={mOrg} size="sm" />}
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center justify-between gap-1.5">
                            <span className="text-xs font-heading font-bold truncate">{cleanName}</span>
                            <span
                              className={`px-2 py-0.5 rounded-full text-[9.5px] font-ui font-semibold shrink-0 ${
                                isActive
                                  ? "bg-white/20 text-white"
                                  : "bg-slate-100 dark:bg-white/10 text-slate-500 dark:text-slate-400"
                              }`}
                            >
                              {m.subTableLabel}
                            </span>
                          </div>
                          <p
                            className={`text-[11px] mt-0.5 line-clamp-1 ${
                              isActive ? "text-white/85" : "text-slate-500 dark:text-slate-400"
                            }`}
                          >
                            {cleanDept}
                          </p>
                        </div>
                      </button>
                    );
                  })}
                </div>

                <div className="flex flex-col min-h-0 overflow-y-auto p-6 bg-[#f5f6fa] dark:bg-[#12141a] space-y-4">
                  {activeMail ? (
                    <>
                      <div className="space-y-3 pb-4 border-b border-slate-200/70 dark:border-white/10">
                        <div className="flex items-start gap-3">
                          {activeMailOrg && <CompanyLogo org={activeMailOrg} size="md" />}
                          <div className="min-w-0 flex-1">
                            <span className="text-[11px] font-ui font-bold uppercase tracking-wider text-sain-orange dark:text-sain-glow">
                              {loc.ui.recommendedDeptLabel}: {activeMail.recommendedDepartment}
                            </span>
                            <h4 className="text-sm sm:text-base font-heading font-bold text-slate-900 dark:text-white mt-0.5">
                              {activeMail.subject}
                            </h4>
                            {activeMail.recommendedProject && (
                              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                                {loc.ui.referenceProjectLabel}:{" "}
                                <span className="font-medium text-slate-700 dark:text-slate-200">
                                  {activeMail.recommendedProject}
                                </span>
                              </p>
                            )}
                          </div>
                        </div>

                        <div className="flex flex-wrap items-center gap-2">
                          <button
                            type="button"
                            onClick={handleCopySingleMail}
                            className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-gradient-to-r from-[#ff6025] to-[#ff8a5c] text-white text-xs font-ui font-semibold shadow-2xs hover:opacity-95 transition-opacity cursor-pointer"
                          >
                            {copyFeedback === "singleMail" ? (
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
                            href={activeMail.mailtoHref}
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
                            <LetterBoldIcon className="h-3.5 w-3.5" />
                            <span>Outlook Web (365)</span>
                          </a>

                          <a
                            href={gmailComposeUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-rose-500/20 bg-rose-500/10 hover:bg-rose-500/20 text-xs font-ui font-semibold text-rose-800 dark:text-rose-200 transition-colors"
                          >
                            <LetterBoldIcon className="h-3.5 w-3.5" />
                            <span>Gmail</span>
                          </a>

                          <button
                            type="button"
                            onClick={handleDownloadSingleEml}
                            className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-slate-200 dark:border-white/[0.12] bg-white hover:bg-slate-50 dark:bg-[#1c1f28] dark:hover:bg-[#252936] text-xs font-ui font-semibold text-slate-700 dark:text-slate-200 transition-colors cursor-pointer"
                          >
                            <DownloadBoldIcon className="h-3.5 w-3.5" />
                            <span>Download .eml</span>
                          </button>
                        </div>
                      </div>

                      <pre className="whitespace-pre-wrap font-sans text-sm leading-relaxed text-slate-800 dark:text-slate-200 rounded-2xl bg-white dark:bg-[#1c1f28] border border-slate-200/80 dark:border-white/[0.09] shadow-xs p-5">
                        {activeMail.body}
                      </pre>
                    </>
                  ) : (
                    <p className="text-sm text-slate-500 dark:text-slate-400">{loc.ui.noPartnersFallback}</p>
                  )}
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
