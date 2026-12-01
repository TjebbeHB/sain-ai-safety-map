import type { EcosystemData } from "../types/ecosystem";
import type { Language } from "./i18n";
import { getLocalizedActorGroupLabel } from "./ecosystemConfig";
import {
  getSubTableLabel,
  type CoalitionSeat,
  type EventFormatType,
  type OrgArchetype,
} from "./coalitionEngine";
import { formatLogicalDepartmentName, formatOrgNameInText, getLogicalOrgName } from "./rationaleUtils";
import type { ReportTone } from "./reportTemplates";
import {
  formatCurrencyEur,
  formatLocalizedList,
  getLocalizedDomainNarrative,
  getReportLocale,
} from "./reportLocales";
import {
  computeTalentBridgesAmongOrgs,
  getCachedOrgIntelligence,
  type OrgIntelligenceBundle,
} from "./orgIntelligence";

export interface ReportGroupInput {
  id: string;
  name: string;
  title: string;
  prompt: string;
  eventType?: EventFormatType;
  targetSubgroups?: number;
  targetGroupSize?: number;
  seats: CoalitionSeat[];
}

export interface EventScheduleInput {
  date: string;
  startTime: string;
  durationMinutes: number;
  location: string;
  organizerName: string;
  organizerEmail: string;
}

export interface ReportInviteAdviceCard {
  orgId: string;
  orgName: string;
  city: string;
  subTableLabel: string;
  archetype: OrgArchetype;
  archetypeLabel: string;
  actorGroupLabel: string;
  matchScore: number;
  primaryDomain: string;
  recommendedDepartment: string;
  recommendedProject?: string;
  targetInviteesHint: string;
  rationaleParagraph: string;
  sharedPartners: { name: string; projectCount: number; projects: string[] }[];
  sharedTalentBridges: { partnerName: string; sharedMoves: number; direction: "inflow" | "outflow" | "bidirectional" }[];
  subsidyTotalEur?: number;
  subsidySchemes?: string[];
}

export interface TalentBridgeHighlight {
  orgA: string;
  orgB: string;
  sharedMoves: number;
  direction: "inflow" | "outflow" | "bidirectional";
}

export interface SubTableReportBlock {
  subTableIndex: number;
  subTableLabel: string;
  seatCount: number;
  leadTheme: string;
  narrativeParagraphs: string[];
  sharedProjectsHighlights: { orgA: string; orgB: string; projectTitle: string; count: number }[];
  talentBridgeHighlights: TalentBridgeHighlight[];
  sharedSubsidySchemes: string[];
  organizations: string[];
}

export interface GeneratedStrategicReport {
  language: Language;
  title: string;
  eventFormatLabel: string;
  tone: ReportTone;
  generatedDateLabel: string;
  metrics: {
    totalOrganizations: number;
    subTablesCount: number;
    knowledgeAnchorsCount: number;
    emergingScaleupsCount: number;
    systemLeadersCount: number;
    publicAndFinanceCount: number;
    verifiedProjectLinksCount: number;
    distinctProjectsCount: number;
    talentBridgesCount: number;
    sharedSubsidiesCount: number;
  };
  chapter1Summary: {
    heading: string;
    paragraphs: string[];
  };
  chapter2Architecture: {
    heading: string;
    paragraphs: string[];
  };
  chapter3SubTables: {
    heading: string;
    intro: string;
    tables: SubTableReportBlock[];
  };
  chapter4WingAdvice: {
    heading: string;
    intro: string;
    cards: ReportInviteAdviceCard[];
  };
  chapter5Agenda: {
    heading: string;
    intro: string;
    topics: string[];
    closingNote: string;
  };
  fullMarkdown: string;
}

export interface GeneratedOrgEmail {
  orgId: string;
  orgName: string;
  subTableLabel: string;
  recommendedDepartment: string;
  recommendedProject?: string;
  subject: string;
  body: string;
  mailtoHref: string;
}

function stableHash(str: string): number {
  let h = 2166136261;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

class AntiRepeatSelector {
  private counters = new Map<string, number>();
  private salt: number;

  constructor(salt: number) {
    this.salt = salt;
  }

  pick(bankKey: string, variants: string[], seedStr: string): string {
    if (!variants || variants.length === 0) return "";
    const count = this.counters.get(bankKey) ?? 0;
    this.counters.set(bankKey, count + 1);
    const idx = (stableHash(`${bankKey}::${seedStr}`) + count + this.salt) % variants.length;
    return variants[idx];
  }
}

function fillSlots(template: string, slots: Record<string, string | number | undefined>): string {
  return template.replace(/\{(\w+)\}/g, (_, key) => {
    const val = slots[key];
    return val !== undefined && val !== null && String(val).trim() !== "" ? String(val) : "";
  });
}

function cleanPromptSummary(prompt: string, title: string): string {
  const raw = (prompt || title || "de regionale energietransitie").trim();
  const stripped = raw.replace(/[.!?]+$/, "");
  if (stripped.length <= 120) {
    return stripped.charAt(0).toLowerCase() + stripped.slice(1);
  }
  return stripped.slice(0, 117).charAt(0).toLowerCase() + stripped.slice(1, 117) + "...";
}

export function generateStrategicReport(
  group: ReportGroupInput,
  fullData: EcosystemData,
  options: {
    tone?: ReportTone;
    eventType?: EventFormatType;
    variationSalt?: number;
    schedule?: EventScheduleInput;
    language?: Language;
    intelligence?: OrgIntelligenceBundle | null;
  } = {}
): GeneratedStrategicReport {
  const lang: Language = options.language ?? "nl";
  const loc = getReportLocale(lang);
  const tone: ReportTone = options.tone ?? "bestuurlijk";
  const eventType: EventFormatType = options.eventType ?? group.eventType ?? "netwerkborrel";
  const variationSalt = options.variationSalt ?? 0;
  const selector = new AntiRepeatSelector(variationSalt);

  const formatProfile = loc.eventFormats[eventType] || loc.eventFormats.netwerkborrel;
  const seats = group.seats || [];
  const intelBundle = options.intelligence !== undefined ? options.intelligence : getCachedOrgIntelligence();

  // Compute all pairwise talent bridges across the entire event roster
  const allSeatIds = seats.map((s) => s.org.id);
  const allBridges = computeTalentBridgesAmongOrgs(allSeatIds, fullData, intelBundle);
  const bridgesByOrgId = new Map<string, { partnerId: string; partnerName: string; sharedMoves: number; direction: "inflow" | "outflow" | "bidirectional" }[]>();
  const seatNameById = new Map<string, string>(seats.map((s) => [s.org.id, getLogicalOrgName(s.org.name)]));
  for (const b of allBridges) {
    const nameA = seatNameById.get(b.orgAId) || b.orgAId;
    const nameB = seatNameById.get(b.orgBId) || b.orgBId;
    const listA = bridgesByOrgId.get(b.orgAId) ?? [];
    listA.push({ partnerId: b.orgBId, partnerName: nameB, sharedMoves: b.sharedMoves, direction: b.direction });
    bridgesByOrgId.set(b.orgAId, listA);

    const revDir = b.direction === "inflow" ? "outflow" : b.direction === "outflow" ? "inflow" : "bidirectional";
    const listB = bridgesByOrgId.get(b.orgBId) ?? [];
    listB.push({ partnerId: b.orgAId, partnerName: nameA, sharedMoves: b.sharedMoves, direction: revDir });
    bridgesByOrgId.set(b.orgBId, listB);
  }

  // Dominant domain across group
  const domainFreq = new Map<string, { key?: string; label: string; count: number }>();
  for (const s of seats) {
    const label = s.primaryDomain || s.org.pillar || "Energietransitie";
    const k = s.primaryDomainKey || label;
    const prev = domainFreq.get(k) ?? { key: s.primaryDomainKey, label, count: 0 };
    prev.count += 1;
    domainFreq.set(k, prev);
  }
  const sortedDomains = Array.from(domainFreq.values()).sort((a, b) => b.count - a.count);
  const topDomain = sortedDomains[0];
  const domainNarrative = getLocalizedDomainNarrative(loc, topDomain?.key, topDomain?.label || seats[0]?.org.pillar);

  // Metrics
  const knowledgeAnchors = seats.filter((s) => s.orgArchetype === "kennis_anker");
  const emergingScaleups = seats.filter((s) => s.orgArchetype === "opkomende_scaleup" || s.org.isEmergingActor);
  const systemLeaders = seats.filter((s) => s.orgArchetype === "systeem_leider");
  const publicAndFinance = seats.filter(
    (s) => s.orgArchetype === "publieke_regisseur" || s.orgArchetype === "financier_verbinder"
  );

  const uniqueSharedPairs = new Set<string>();
  const distinctProjects = new Set<string>();
  const groupSchemeCounts = new Map<string, number>();
  for (const s of seats) {
    if (s.recommendedProject) distinctProjects.add(s.recommendedProject);
    for (const sp of s.sharedProjectsWithGroup || []) {
      const pairKey = [s.org.id, sp.partnerId].sort().join("::");
      uniqueSharedPairs.add(pairKey);
      for (const pTitle of sp.projectTitles) {
        distinctProjects.add(pTitle);
      }
    }
    const orgIntel = intelBundle?.orgs?.[s.org.id];
    const schemes = new Set([...(s.org.subsidySchemes || []), ...(orgIntel?.subsidies?.schemes || [])]);
    for (const sc of schemes) {
      groupSchemeCounts.set(sc, (groupSchemeCounts.get(sc) ?? 0) + 1);
    }
  }
  const sharedSubsidiesCount = Array.from(groupSchemeCounts.values()).filter((c) => c >= 2).length;

  // Group seats by sub-table
  const subTableMap = new Map<number, { label: string; seats: CoalitionSeat[] }>();
  for (const s of seats) {
    const idx = s.subTableIndex ?? s.subgroupId ?? 0;
    if (!subTableMap.has(idx)) {
      subTableMap.set(idx, { label: s.subTableLabel || getSubTableLabel(idx), seats: [] });
    }
    subTableMap.get(idx)!.seats.push(s);
  }
  const subTables = Array.from(subTableMap.entries()).sort(([a], [b]) => a - b);

  // Chapter 1: Executive Summary
  const purposePhrase = selector.pick(
    "purpose",
    formatProfile.purposeVariants[tone],
    group.id + group.title
  );
  const regionalContextPara = selector.pick(
    "regionalContext",
    domainNarrative.regionalContext[tone],
    group.prompt + topDomain?.label
  );
  const promptRef = (group.prompt || "").trim();
  const titleText = group.title || group.name || loc.eventNarrative.defaultEventTitle;
  const tableWord =
    subTables.length === 1 ? loc.eventNarrative.subTableWord : loc.eventNarrative.subTableWordPlural;

  const chapter1Paragraphs: string[] = [
    fillSlots(selector.pick("execLead", loc.eventNarrative.execSummaryLead[tone], group.id + titleText), {
      title: titleText,
      orgCount: seats.length,
      tableCount: subTables.length,
      tableWord,
      purposePhrase,
    }),
    promptRef ? `${loc.eventNarrative.execSummaryPromptPrefix} "${promptRef}". ${regionalContextPara}` : regionalContextPara,
    selector.pick("formatDyn", formatProfile.formatDynamics, group.id),
  ];

  // Chapter 2: Ecosystem Architecture
  const anchorNames = knowledgeAnchors.map((s) => getLogicalOrgName(s.org.name));
  const emergingNames = emergingScaleups.map((s) => getLogicalOrgName(s.org.name));
  const leaderNames = systemLeaders.map((s) => getLogicalOrgName(s.org.name));

  const mixParts: string[] = [];
  if (anchorNames.length > 0) {
    mixParts.push(
      `${anchorNames.length}× ${loc.archetypeLabels.kennis_anker} (${formatLocalizedList(anchorNames.slice(0, 3), lang)})`
    );
  }
  if (leaderNames.length > 0) {
    mixParts.push(
      `${leaderNames.length}× ${loc.archetypeLabels.systeem_leider} (${formatLocalizedList(leaderNames.slice(0, 3), lang)})`
    );
  }
  if (emergingNames.length > 0) {
    mixParts.push(
      `${emergingNames.length}× ${loc.archetypeLabels.opkomende_scaleup} (${formatLocalizedList(emergingNames.slice(0, 4), lang)})`
    );
  }
  if (publicAndFinance.length > 0) {
    mixParts.push(
      `${publicAndFinance.length}× ${loc.archetypeLabels.publieke_regisseur} / ${loc.archetypeLabels.financier_verbinder} (${formatLocalizedList(publicAndFinance.slice(0, 3).map((s) => getLogicalOrgName(s.org.name)), lang)})`
    );
  }

  const chapter2Paragraphs: string[] = [
    loc.eventNarrative.archMethodologyNote,
    fillSlots(loc.eventNarrative.archMixSummary, {
      mixList: formatLocalizedList(mixParts, lang) || `${seats.length}`,
      projectLinks: uniqueSharedPairs.size,
      distinctProjects: distinctProjects.size,
      talentBridges: allBridges.length,
    }),
  ];

  // Chapter 3: Sub-table Breakdown, Consortium Synergy & Talent Bridges
  const tableBlocks: SubTableReportBlock[] = [];
  for (const [idx, tbl] of subTables) {
    const tSeats = tbl.seats;
    const tOrgs = tSeats.map((s) => getLogicalOrgName(s.org.name));
    const tAnchors = tSeats.filter((s) => s.orgArchetype === "kennis_anker" || s.orgArchetype === "systeem_leider");
    const tEmerging = tSeats.filter((s) => s.orgArchetype === "opkomende_scaleup" || s.org.isEmergingActor);

    const highlights: { orgA: string; orgB: string; projectTitle: string; count: number }[] = [];
    const seenPairsInTable = new Set<string>();
    const seatOrgIdsInTable = new Set(tSeats.map((s) => s.org.id));

    for (const s of tSeats) {
      for (const sp of s.sharedProjectsWithGroup || []) {
        if (!seatOrgIdsInTable.has(sp.partnerId)) continue;
        const pk = [s.org.id, sp.partnerId].sort().join("::");
        if (seenPairsInTable.has(pk)) continue;
        seenPairsInTable.add(pk);
        highlights.push({
          orgA: getLogicalOrgName(s.org.name),
          orgB: getLogicalOrgName(sp.partnerName),
          projectTitle: formatOrgNameInText(sp.projectTitles[0] || "Shared energy innovation project"),
          count: sp.projectCount,
        });
      }
    }

    const tableBridges: TalentBridgeHighlight[] = allBridges
      .filter((b) => seatOrgIdsInTable.has(b.orgAId) && seatOrgIdsInTable.has(b.orgBId))
      .slice(0, 6)
      .map((b) => ({
        orgA: seatNameById.get(b.orgAId) || b.orgAId,
        orgB: seatNameById.get(b.orgBId) || b.orgBId,
        sharedMoves: b.sharedMoves,
        direction: b.direction,
      }));

    // Shared subsidy schemes inside this table
    const tableSchemeMap = new Map<string, number>();
    for (const s of tSeats) {
      const orgIntel = intelBundle?.orgs?.[s.org.id];
      const scSet = new Set([...(s.org.subsidySchemes || []), ...(orgIntel?.subsidies?.schemes || [])]);
      for (const sc of scSet) {
        tableSchemeMap.set(sc, (tableSchemeMap.get(sc) ?? 0) + 1);
      }
    }
    const sharedSubsidySchemes = Array.from(tableSchemeMap.entries())
      .filter(([, c]) => c >= 2)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 4)
      .map(([sc]) => sc);

    const paragraphs: string[] = [];
    if (tAnchors.length > 0 && tEmerging.length > 0) {
      paragraphs.push(
        fillSlots(selector.pick("tblMix", loc.eventNarrative.tableAnchorEmergingMix[tone], tbl.label), {
          tableLabel: tbl.label,
          seatCount: tSeats.length,
          anchors: formatLocalizedList(tAnchors.slice(0, 2).map((s) => getLogicalOrgName(s.org.name)), lang),
          emerging: formatLocalizedList(tEmerging.slice(0, 2).map((s) => getLogicalOrgName(s.org.name)), lang),
        })
      );
    } else {
      paragraphs.push(
        fillSlots(selector.pick("tblBal", loc.eventNarrative.tableBalancedMix[tone], tbl.label), {
          tableLabel: tbl.label,
          seatCount: tSeats.length,
          orgs: formatLocalizedList(tOrgs, lang),
        })
      );
    }

    if (highlights.length > 0) {
      for (const h of highlights.slice(0, 2)) {
        paragraphs.push(
          fillSlots(selector.pick("synergy", loc.synergy.projectSynergy[tone], h.orgA + h.orgB), {
            org: h.orgA,
            partner: h.orgB,
            project: h.projectTitle,
            count: h.count,
          })
        );
      }
    }

    if (tableBridges.length > 0) {
      const tb = tableBridges[0];
      paragraphs.push(
        fillSlots(selector.pick("tBridge", loc.synergy.talentBridgeSynergy[tone], tb.orgA + tb.orgB), {
          org: tb.orgA,
          partner: tb.orgB,
          count: tb.sharedMoves,
        })
      );
    } else if (sharedSubsidySchemes.length > 0 && tSeats[0]) {
      paragraphs.push(
        fillSlots(selector.pick("subSyn", loc.synergy.subsidySynergy[tone], tbl.label), {
          org: getLogicalOrgName(tSeats[0].org.name),
          scheme: sharedSubsidySchemes.slice(0, 2).join(", "),
        })
      );
    } else if (highlights.length === 0 && tSeats[0]) {
      const bridgeLead = tSeats[0];
      paragraphs.push(
        fillSlots(selector.pick("bridge", loc.synergy.crossTableBridge[tone], bridgeLead.org.id), {
          org: getLogicalOrgName(bridgeLead.org.name),
          pillar: bridgeLead.org.pillar || "Energietransitie",
          domain: bridgeLead.primaryDomain || domainNarrative.themeHeadline,
          city: bridgeLead.org.city || bridgeLead.org.location?.city || "Zuid-Holland",
          dept: formatLogicalDepartmentName(bridgeLead.recommendedDepartment, bridgeLead.org.name),
        })
      );
    }

    const leadTheme = tSeats[0]?.primaryDomain || domainNarrative.themeHeadline;
    tableBlocks.push({
      subTableIndex: idx,
      subTableLabel: tbl.label,
      seatCount: tSeats.length,
      leadTheme,
      narrativeParagraphs: paragraphs,
      sharedProjectsHighlights: highlights,
      talentBridgeHighlights: tableBridges,
      sharedSubsidySchemes,
      organizations: tOrgs,
    });
  }

  // Chapter 4 (Appendix A): Wing, Project & Talent Bridge Advice Cards
  const inviteCards: ReportInviteAdviceCard[] = seats.map((seat, cardIdx) => {
    const archetype: OrgArchetype = seat.orgArchetype ?? "systeem_leider";
    const cleanOrg = getLogicalOrgName(seat.org.name);
    const city = seat.org.city || seat.org.location?.city || "Zuid-Holland";
    const dept = seat.recommendedDepartment
      ? formatLogicalDepartmentName(seat.recommendedDepartment, seat.org.name)
      : `Team ${seat.primaryDomain || "Energietransitie"}`;
    const orgIntel = intelBundle?.orgs?.[seat.org.id];
    const project = seat.recommendedProject || seat.org.flagshipProjects?.[0] || orgIntel?.subsidies?.topProjects?.[0]?.title;
    const sharedPartner = seat.sharedProjectsWithGroup?.[0];
    const seatBridges = bridgesByOrgId.get(seat.org.id) || [];
    const topBridge = seatBridges[0];
    const templateList = loc.archetypeTemplates[archetype][tone];
    const pickedTpl = selector.pick(`arch_${archetype}`, templateList, `${seat.org.id}_${cardIdx}_${dept}`);

    let rationale = fillSlots(pickedTpl, {
      org: cleanOrg,
      city,
      dept,
      project: project || seat.primaryDomain || domainNarrative.themeHeadline,
      domain: seat.primaryDomain || domainNarrative.themeHeadline,
      partner: sharedPartner ? getLogicalOrgName(sharedPartner.partnerName) : topBridge?.partnerName || "partners",
      count: sharedPartner?.projectCount ?? topBridge?.sharedMoves ?? 1,
    });

    if (sharedPartner) {
      const extraProj = sharedPartner.projectTitles[0] || project;
      if (extraProj && !rationale.includes(extraProj)) {
        rationale +=
          " " +
          fillSlots(loc.eventNarrative.cardSharedPartnerSuffix, {
            partner: getLogicalOrgName(sharedPartner.partnerName),
            count: sharedPartner.projectCount,
            project: extraProj,
          });
      }
    } else if (topBridge) {
      rationale +=
        " " +
        fillSlots(loc.eventNarrative.cardTalentBridgeSuffix, {
          org: cleanOrg,
          moves: topBridge.sharedMoves,
          partner: topBridge.partnerName,
        });
    } else if (orgIntel?.subsidies?.totalEur && orgIntel.subsidies.totalEur > 0) {
      rationale +=
        " " +
        fillSlots(loc.eventNarrative.cardSubsidySuffix, {
          org: cleanOrg,
          schemes: (orgIntel.subsidies.schemes || []).slice(0, 2).join(", ") || "RVO/EU",
          totalEur: formatCurrencyEur(orgIntel.subsidies.totalEur, lang),
        });
    }

    const inviteHint =
      lang === "nl" && seat.targetInviteesHint
        ? formatOrgNameInText(seat.targetInviteesHint)
        : project
          ? fillSlots(loc.eventNarrative.whoToInviteWithProject, { dept, project })
          : fillSlots(loc.eventNarrative.whoToInviteGeneric, { dept });

    return {
      orgId: seat.org.id,
      orgName: cleanOrg,
      city,
      subTableLabel: seat.subTableLabel || "Sub-tafel A",
      archetype,
      archetypeLabel: loc.archetypeLabels[archetype],
      actorGroupLabel: getLocalizedActorGroupLabel(seat.actorGroup, lang),
      matchScore: seat.matchScore ?? seat.score,
      primaryDomain: seat.primaryDomain || domainNarrative.themeHeadline,
      recommendedDepartment: dept,
      recommendedProject: project,
      targetInviteesHint: inviteHint,
      rationaleParagraph: rationale,
      sharedPartners: (seat.sharedProjectsWithGroup || []).map((sp) => ({
        name: getLogicalOrgName(sp.partnerName),
        projectCount: sp.projectCount,
        projects: sp.projectTitles,
      })),
      sharedTalentBridges: seatBridges.slice(0, 4).map((b) => ({
        partnerName: b.partnerName,
        sharedMoves: b.sharedMoves,
        direction: b.direction,
      })),
      subsidyTotalEur: orgIntel?.subsidies?.totalEur,
      subsidySchemes: orgIntel?.subsidies?.schemes?.slice(0, 4),
    };
  });

  // Agenda
  const agendaTopics = Array.from(
    new Set([
      ...domainNarrative.agendaTopics,
      ...sortedDomains
        .slice(1, 3)
        .flatMap((d) => getLocalizedDomainNarrative(loc, d.key, d.label).agendaTopics.slice(0, 1)),
    ])
  ).slice(0, 5);

  const closingNote = loc.eventNarrative.closingNote[tone];
  const generatedDateLabel = new Date().toLocaleDateString(loc.dateLocale, {
    day: "numeric",
    month: "long",
    year: "numeric",
  });

  const defaultSchedule: EventScheduleInput = options.schedule ?? {
    date: "",
    startTime: "16:00",
    durationMinutes: formatProfile.defaultDurationMinutes,
    location: loc.mail.defaultLocationEvent,
    organizerName: loc.mail.defaultOrganizer,
    organizerEmail: "",
  };
  const generatedMails = generateAllOrganizationMails(group, defaultSchedule, {
    tone,
    eventType,
    variationSalt,
    language: lang,
    intelligence: intelBundle,
  });

  // Markdown assembly
  const md: string[] = [
    `# ${loc.ui.strategicEventReport}: ${titleText}`,
    `**${loc.ui.dateLabel}:** ${generatedDateLabel} | **${loc.ui.formatPrefix}:** ${formatProfile.label} | **${loc.ui.stylePrefix}:** ${tone}`,
    "",
    `## ${loc.eventNarrative.chapter1Heading}`,
    ...chapter1Paragraphs.map((p) => `${p}\n`),
    `## ${loc.eventNarrative.chapter2Heading}`,
    ...chapter2Paragraphs.map((p) => `${p}\n`),
    `- **${loc.ui.eventKpiOrgs}:** ${seats.length} (${subTables.length} ${tableWord})`,
    `- **${loc.ui.eventKpiAnchorsLeaders}:** ${knowledgeAnchors.length + systemLeaders.length}`,
    `- **${loc.ui.eventKpiScaleups}:** ${emergingScaleups.length}`,
    `- **${loc.ui.eventKpiConnections}:** ${uniqueSharedPairs.size} (${distinctProjects.size} projects) • ${allBridges.length} ${loc.ui.sharedMovesUnit}`,
    "",
    `## ${loc.eventNarrative.chapter3Heading}`,
  ];

  for (const tb of tableBlocks) {
    md.push(`### ${tb.subTableLabel} — ${tb.leadTheme} (${tb.seatCount})`);
    md.push(`**${loc.ui.eventKpiOrgs}:** ${tb.organizations.join(", ")}`);
    for (const p of tb.narrativeParagraphs) md.push(`\n${p}`);
    if (tb.sharedProjectsHighlights.length > 0) {
      md.push(`\n**${loc.ui.consortiumProjectsTitle}:**`);
      for (const h of tb.sharedProjectsHighlights) {
        md.push(`- ${h.orgA} × ${h.orgB} (${h.count}×, *${h.projectTitle}*)`);
      }
    }
    if (tb.talentBridgeHighlights.length > 0) {
      md.push(`\n**${loc.ui.talentBridgesTitle}:**`);
      for (const b of tb.talentBridgeHighlights) {
        md.push(`- ${b.orgA} ↔ ${b.orgB} (${b.sharedMoves} ${loc.ui.sharedMovesUnit})`);
      }
    }
    md.push("");
  }

  md.push(`## ${loc.eventNarrative.chapter5AgendaHeading}`);
  for (const topic of agendaTopics) md.push(`- ${topic}`);
  md.push(`\n${closingNote}`, "", "---", "", `# ${loc.ui.appendixBannerTitle}`, "");

  md.push(`## ${loc.eventNarrative.chapter4Heading}`);
  for (const card of inviteCards) {
    md.push(`### ${card.orgName} (${card.subTableLabel} • ${card.archetypeLabel} • ${card.matchScore}%)`);
    md.push(`- **${loc.ui.recommendedDeptLabel}:** ${card.recommendedDepartment}`);
    if (card.recommendedProject) md.push(`- **${loc.ui.referenceProjectLabel}:** ${card.recommendedProject}`);
    md.push(`- **${loc.ui.whoToInviteLabel}:** ${card.targetInviteesHint}`);
    md.push(`\n${card.rationaleParagraph}\n`);
  }

  md.push(`## Appendix B (${generatedMails.length})`);
  for (const mail of generatedMails) {
    md.push(`### ${mail.orgName} (${mail.subTableLabel} • ${mail.recommendedDepartment})`);
    md.push(`**${loc.ui.subjectLabel}:** ${mail.subject}\n`);
    md.push(mail.body);
    md.push("");
  }

  return {
    language: lang,
    title: titleText,
    eventFormatLabel: formatProfile.label,
    tone,
    generatedDateLabel,
    metrics: {
      totalOrganizations: seats.length,
      subTablesCount: subTables.length,
      knowledgeAnchorsCount: knowledgeAnchors.length,
      emergingScaleupsCount: emergingScaleups.length,
      systemLeadersCount: systemLeaders.length,
      publicAndFinanceCount: publicAndFinance.length,
      verifiedProjectLinksCount: uniqueSharedPairs.size,
      distinctProjectsCount: distinctProjects.size,
      talentBridgesCount: allBridges.length,
      sharedSubsidiesCount,
    },
    chapter1Summary: {
      heading: loc.eventNarrative.chapter1Heading,
      paragraphs: chapter1Paragraphs,
    },
    chapter2Architecture: {
      heading: loc.eventNarrative.chapter2Heading,
      paragraphs: chapter2Paragraphs,
    },
    chapter3SubTables: {
      heading: loc.eventNarrative.chapter3Heading,
      intro: loc.eventNarrative.chapter3Intro,
      tables: tableBlocks,
    },
    chapter4WingAdvice: {
      heading: loc.eventNarrative.chapter4Heading,
      intro: loc.eventNarrative.chapter4Intro,
      cards: inviteCards,
    },
    chapter5Agenda: {
      heading: loc.eventNarrative.chapter5AgendaHeading,
      intro: loc.eventNarrative.chapter5AgendaIntro,
      topics: agendaTopics,
      closingNote,
    },
    fullMarkdown: md.join("\n"),
  };
}

export function generateOrganizationInvitationMail(
  seat: CoalitionSeat,
  group: ReportGroupInput,
  schedule: EventScheduleInput,
  options: {
    tone?: ReportTone;
    eventType?: EventFormatType;
    variationSalt?: number;
    language?: Language;
    hasTalentBridgeWithTable?: boolean;
  } = {}
): GeneratedOrgEmail {
  const lang: Language = options.language ?? "nl";
  const loc = getReportLocale(lang);
  const tone: ReportTone = options.tone ?? "bestuurlijk";
  const eventType: EventFormatType = options.eventType ?? group.eventType ?? "netwerkborrel";
  const selector = new AntiRepeatSelector((options.variationSalt ?? 0) + stableHash(seat.org.id));

  const formatProfile = loc.eventFormats[eventType] || loc.eventFormats.netwerkborrel;
  const cleanOrg = getLogicalOrgName(seat.org.name);
  const dept = seat.recommendedDepartment
    ? formatLogicalDepartmentName(seat.recommendedDepartment, seat.org.name)
    : `Team ${seat.primaryDomain || "Energietransitie"}`;
  const project = seat.recommendedProject || seat.org.flagshipProjects?.[0];
  const subTable = seat.subTableLabel || "Sub-tafel A";
  const title = group.title || group.name || loc.eventNarrative.defaultEventTitle;
  const domain = seat.primaryDomain || seat.org.pillar || "Energy transition";
  const promptSummary = cleanPromptSummary(group.prompt, title);

  const tableMates = (group.seats || [])
    .filter((other) => other.org.id !== seat.org.id && (other.subTableLabel || "Sub-tafel A") === subTable)
    .slice(0, 4)
    .map((other) => getLogicalOrgName(other.org.name));
  const fallbackMates = (group.seats || [])
    .filter((other) => other.org.id !== seat.org.id)
    .slice(0, 3)
    .map((other) => getLogicalOrgName(other.org.name));
  const matesList =
    formatLocalizedList(tableMates.length > 0 ? tableMates : fallbackMates, lang) || loc.mail.fallbackMates;

  const formatPhrase = selector.pick("mailFormat", formatProfile.mailFormatPhrase[tone], seat.org.id);
  const greeting = fillSlots(selector.pick("greeting", loc.mail.greetings[tone], seat.org.id), {
    dept,
    org: cleanOrg,
  });
  const opening = fillSlots(selector.pick("opening", loc.mail.openingLead[tone], seat.org.id), {
    formatPhrase,
    title,
    domain,
    dept,
    org: cleanOrg,
  });

  const whyYou = project
    ? fillSlots(selector.pick("whyProj", loc.mail.whyYouProjectLead[tone], seat.org.id + project), {
        dept,
        org: cleanOrg,
        domain,
        project,
        promptSummary,
      })
    : options.hasTalentBridgeWithTable
      ? fillSlots(selector.pick("whyBr", loc.mail.whyYouTalentBridgeLead[tone], seat.org.id), {
          dept,
          org: cleanOrg,
          domain,
          promptSummary,
        })
      : fillSlots(selector.pick("whyNoProj", loc.mail.whyYouNoProjectLead[tone], seat.org.id), {
          dept,
          org: cleanOrg,
          domain,
          promptSummary,
        });

  const matesTeaser = fillSlots(selector.pick("mates", loc.mail.tableMatesTeaser[tone], seat.org.id), {
    subTable,
    tableMates: matesList,
    dept,
  });

  const closing = fillSlots(selector.pick("closing", loc.mail.closings[tone], seat.org.id), {
    dept,
    org: cleanOrg,
    subTable,
    title,
  });

  const dateLine = schedule.date ? `${schedule.date}` : loc.mail.dateTbd;
  const timeLine = schedule.startTime
    ? `${schedule.startTime}${loc.mail.timeUnitSuffix ? ` ${loc.mail.timeUnitSuffix}` : ""} (${schedule.durationMinutes} min.)`
    : loc.mail.timeTbd;
  const locationLine = schedule.location?.trim() || loc.mail.defaultLocationEvent;
  const organizer = schedule.organizerName?.trim() || loc.mail.defaultOrganizer;

  const subject = fillSlots(loc.mail.eventSubjectPattern, {
    title,
    org: cleanOrg,
    dept,
  });

  const bodyLines = [
    greeting,
    "",
    opening,
    "",
    whyYou,
    "",
    matesTeaser,
    "",
    loc.mail.eventPracticalHeading,
    `• ${loc.mail.eventPracticalEvent}: ${title} (${formatProfile.shortLabel})`,
    `• ${loc.mail.eventPracticalDateTime}: ${dateLine}, ${timeLine}`,
    `• ${loc.mail.eventPracticalLocation}: ${locationLine}`,
    `• ${fillSlots(loc.mail.eventPracticalDelegation, { dept })}${
      project ? fillSlots(loc.mail.eventPracticalProjectSuffix, { project }) : ""
    }`,
    "",
    closing,
    "",
    loc.mail.eventSignOff,
    organizer,
  ];

  const body = bodyLines.join("\n");
  const mailtoHref = `mailto:?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;

  return {
    orgId: seat.org.id,
    orgName: cleanOrg,
    subTableLabel: subTable,
    recommendedDepartment: dept,
    recommendedProject: project,
    subject,
    body,
    mailtoHref,
  };
}

export function generateAllOrganizationMails(
  group: ReportGroupInput,
  schedule: EventScheduleInput,
  options: {
    tone?: ReportTone;
    eventType?: EventFormatType;
    variationSalt?: number;
    language?: Language;
    intelligence?: OrgIntelligenceBundle | null;
  } = {}
): GeneratedOrgEmail[] {
  const seatIds = (group.seats || []).map((s) => s.org.id);
  const intelBundle = options.intelligence !== undefined ? options.intelligence : getCachedOrgIntelligence();
  const bridgedOrgIds = new Set<string>();
  for (const b of computeTalentBridgesAmongOrgs(seatIds, { organizations: [], people: [], relationships: [], metadata: { generatedAt: "", sourceVersion: "" } }, intelBundle)) {
    bridgedOrgIds.add(b.orgAId);
    bridgedOrgIds.add(b.orgBId);
  }
  return (group.seats || []).map((seat) =>
    generateOrganizationInvitationMail(seat, group, schedule, {
      ...options,
      hasTalentBridgeWithTable: bridgedOrgIds.has(seat.org.id),
    })
  );
}

function csvCell(val: string | number | undefined): string {
  const s = String(val ?? "");
  return `"${s.replace(/"/g, '""')}"`;
}

export function generateInvitationsCsv(
  mails: GeneratedOrgEmail[],
  group: ReportGroupInput,
  language: Language = "nl"
): string {
  const loc = getReportLocale(language);
  const header = loc.ui.csvHeaders.map(csvCell).join(",");

  const rows = mails.map((mail) => {
    const seat = group.seats.find((s) => s.org.id === mail.orgId);
    const archLabel = seat?.orgArchetype ? loc.archetypeLabels[seat.orgArchetype] : seat?.orgArchetypeLabel || "";
    return [
      mail.subTableLabel,
      mail.orgName,
      mail.recommendedDepartment,
      mail.recommendedProject || "",
      archLabel,
      seat?.org.website || "",
      mail.subject,
      mail.body,
    ]
      .map(csvCell)
      .join(",");
  });

  return [header, ...rows].join("\n");
}
