import { dataUrl } from "./publicEdition";
import type { EcosystemData, Organization } from "../types/ecosystem";
import { getLogicalOrgName } from "./rationaleUtils";

export interface TalentFlowTarget {
  name: string;
  orgId?: string;
  count: number;
}

export interface SubsidyProjectHighlight {
  title: string;
  scheme?: string;
  role?: string;
  year?: number;
  amountEur?: number;
  url?: string;
}

export interface OrgSubsidySummary {
  totalEur?: number;
  projectCount: number;
  coordinatorCount?: number;
  schemes: string[];
  techCategories?: string[];
  yearRange?: [number, number];
  topProjects?: SubsidyProjectHighlight[];
}

export interface EducationInstituteStat {
  name: string;
  count: number;
  sharePct: number;
}

export interface OrgEducationSummary {
  linkedAlumniCount: number;
  topInstitutes: EducationInstituteStat[];
  topFields?: { name: string; count: number }[];
}

export interface OrgTalentMobility {
  inflowTotal: number;
  outflowTotal: number;
  netFlow: number;
  fossilToCleanInflow?: number;
  movedFrom: TalentFlowTarget[];
  movedTo: TalentFlowTarget[];
}

export interface TalentBridgeItem {
  partnerId: string;
  partnerName: string;
  sharedMoves: number;
  direction: "inflow" | "outflow" | "bidirectional";
}

export interface OrgExtraFact {
  label: string;
  value: string;
}

export interface OrgIntelligenceRecord {
  totalEmployees?: number;
  fteEnergy?: number;
  sizeBand?: string;
  addressZh?: string;
  kvk?: string;
  mainSbi?: string;
  transitierol?: string;
  statusInEcosystem?: string;
  extraFacts?: OrgExtraFact[];
  subsidies?: OrgSubsidySummary;
  education?: OrgEducationSummary;
  talentMobility?: OrgTalentMobility;
  talentBridges?: TalentBridgeItem[];
}

export interface OrgIntelligenceBundle {
  generatedAt: string;
  sourceVersion: string;
  orgCount: number;
  orgs: Record<string, OrgIntelligenceRecord>;
}

let cachedIntelBundle: OrgIntelligenceBundle | null = null;
let loadingIntelPromise: Promise<OrgIntelligenceBundle | null> | null = null;

export async function loadOrgIntelligence(): Promise<OrgIntelligenceBundle | null> {
  if (cachedIntelBundle) return cachedIntelBundle;
  if (loadingIntelPromise) return loadingIntelPromise;

  loadingIntelPromise = (async () => {
    try {
      const res = await fetch(dataUrl("org_intelligence.json"), { cache: "no-cache" });
      if (!res.ok) return null;
      const parsed = (await res.json()) as OrgIntelligenceBundle;
      if (parsed && typeof parsed.orgs === "object") {
        cachedIntelBundle = parsed;
        return cachedIntelBundle;
      }
      return null;
    } catch {
      return null;
    } finally {
      loadingIntelPromise = null;
    }
  })();

  return loadingIntelPromise;
}

export function getCachedOrgIntelligence(): OrgIntelligenceBundle | null {
  return cachedIntelBundle;
}

const NOISE_EMPLOYER_SET = new Set([
  "",
  "onbekend",
  "onbekend werkgever",
  "unknown",
  "unknown employer",
  "self-employed",
  "self employed",
  "zelfstandig",
  "freelance",
  "freelancer",
  "zzp",
  "n/a",
  "na",
  "none",
  "-",
  "--",
  "other",
  "overig",
  "confidential",
  "not disclosed",
  "undisclosed",
]);

export function isNoiseEmployerName(name: string | null | undefined): boolean {
  if (!name) return true;
  const low = name.trim().toLowerCase();
  if (low.length <= 1 || NOISE_EMPLOYER_SET.has(low)) return true;
  return low.startsWith("onbekend") || low.startsWith("unknown ");
}

function normalizeEmployerMatchKey(name: string): string {
  return name
    .toLowerCase()
    .replace(/\b(b\.?v\.?|n\.?v\.?|holding|nederland|netherlands|group|europe|international)\b/g, "")
    .replace(/[^a-z0-9]+/g, " ")
    .trim();
}

/**
 * Merges OrgIntelligenceRecord entries across all equivalent entity IDs for an organization.
 */
export function getMergedOrgIntelligence(
  bundle: OrgIntelligenceBundle | null | undefined,
  org: Organization,
  equivalentIds: Set<string>
): OrgIntelligenceRecord | null {
  if (!bundle?.orgs) return null;
  const ids = Array.from(new Set([org.id, ...Array.from(equivalentIds)]));
  const recs = ids.map((id) => bundle.orgs[id]).filter(Boolean) as OrgIntelligenceRecord[];
  if (recs.length === 0) return null;
  if (recs.length === 1) return recs[0];

  const primary = recs[0];
  let totalEmployees = primary.totalEmployees;
  let fteEnergy = primary.fteEnergy;
  let kvk = primary.kvk;
  let mainSbi = primary.mainSbi;
  let addressZh = primary.addressZh;
  let transitierol = primary.transitierol;
  let statusInEcosystem = primary.statusInEcosystem;

  const extraFactsMap = new Map<string, OrgExtraFact>();
  const movedFromMap = new Map<string, TalentFlowTarget>();
  const movedToMap = new Map<string, TalentFlowTarget>();
  const bridgesMap = new Map<string, TalentBridgeItem>();
  const instMap = new Map<string, number>();
  const fieldMap = new Map<string, number>();
  const schemeSet = new Set<string>();
  const techSet = new Set<string>();
  const projectMap = new Map<string, SubsidyProjectHighlight>();

  let inflowTotal = 0;
  let outflowTotal = 0;
  let fossilToCleanInflow = 0;
  let subTotalEur = 0;
  let subProjectCount = 0;
  let subCoordCount = 0;
  let minYr = Infinity;
  let maxYr = -Infinity;
  let alumniTotal = 0;

  for (const r of recs) {
    if (!totalEmployees && r.totalEmployees) totalEmployees = r.totalEmployees;
    if (!fteEnergy && r.fteEnergy) fteEnergy = r.fteEnergy;
    if (!kvk && r.kvk) kvk = r.kvk;
    if (!mainSbi && r.mainSbi) mainSbi = r.mainSbi;
    if (!addressZh && r.addressZh) addressZh = r.addressZh;
    if (!transitierol && r.transitierol) transitierol = r.transitierol;
    if (!statusInEcosystem && r.statusInEcosystem) statusInEcosystem = r.statusInEcosystem;

    for (const f of r.extraFacts || []) {
      if (!extraFactsMap.has(f.label)) extraFactsMap.set(f.label, f);
    }
    if (r.talentMobility) {
      inflowTotal += r.talentMobility.inflowTotal || 0;
      outflowTotal += r.talentMobility.outflowTotal || 0;
      fossilToCleanInflow += r.talentMobility.fossilToCleanInflow || 0;
      for (const mf of r.talentMobility.movedFrom || []) {
        const key = mf.orgId || mf.name.toLowerCase();
        const prev = movedFromMap.get(key) ?? { ...mf, count: 0 };
        prev.count += mf.count;
        movedFromMap.set(key, prev);
      }
      for (const mt of r.talentMobility.movedTo || []) {
        const key = mt.orgId || mt.name.toLowerCase();
        const prev = movedToMap.get(key) ?? { ...mt, count: 0 };
        prev.count += mt.count;
        movedToMap.set(key, prev);
      }
    }
    for (const br of r.talentBridges || []) {
      if (equivalentIds.has(br.partnerId)) continue;
      const prev = bridgesMap.get(br.partnerId) ?? { ...br, sharedMoves: 0 };
      prev.sharedMoves += br.sharedMoves;
      if (prev.direction !== br.direction && prev.sharedMoves > br.sharedMoves) {
        prev.direction = "bidirectional";
      }
      bridgesMap.set(br.partnerId, prev);
    }
    if (r.subsidies) {
      subTotalEur += r.subsidies.totalEur || 0;
      subProjectCount += r.subsidies.projectCount || 0;
      subCoordCount += r.subsidies.coordinatorCount || 0;
      for (const s of r.subsidies.schemes || []) schemeSet.add(s);
      for (const tc of r.subsidies.techCategories || []) techSet.add(tc);
      if (r.subsidies.yearRange) {
        minYr = Math.min(minYr, r.subsidies.yearRange[0]);
        maxYr = Math.max(maxYr, r.subsidies.yearRange[1]);
      }
      for (const p of r.subsidies.topProjects || []) {
        if (!projectMap.has(p.title)) projectMap.set(p.title, p);
      }
    }
    if (r.education) {
      alumniTotal += r.education.linkedAlumniCount || 0;
      for (const ins of r.education.topInstitutes || []) {
        instMap.set(ins.name, (instMap.get(ins.name) ?? 0) + ins.count);
      }
      for (const fld of r.education.topFields || []) {
        fieldMap.set(fld.name, (fieldMap.get(fld.name) ?? 0) + fld.count);
      }
    }
  }

  return {
    totalEmployees,
    fteEnergy,
    sizeBand: primary.sizeBand,
    addressZh,
    kvk,
    mainSbi,
    transitierol,
    statusInEcosystem,
    extraFacts: Array.from(extraFactsMap.values()).slice(0, 6),
    subsidies:
      subProjectCount > 0 || subTotalEur > 0
        ? {
            totalEur: subTotalEur > 0 ? subTotalEur : undefined,
            projectCount: subProjectCount,
            coordinatorCount: subCoordCount > 0 ? subCoordCount : undefined,
            schemes: Array.from(schemeSet).slice(0, 10),
            techCategories: Array.from(techSet).slice(0, 6),
            yearRange: Number.isFinite(minYr) && Number.isFinite(maxYr) ? [minYr, maxYr] : undefined,
            topProjects: Array.from(projectMap.values())
              .sort((a, b) => (b.amountEur || 0) - (a.amountEur || 0))
              .slice(0, 8),
          }
        : undefined,
    education:
      alumniTotal > 0 && instMap.size > 0
        ? {
            linkedAlumniCount: alumniTotal,
            topInstitutes: Array.from(instMap.entries())
              .sort((a, b) => b[1] - a[1])
              .slice(0, 5)
              .map(([name, count]) => ({
                name,
                count,
                sharePct: Math.round((count / alumniTotal) * 100),
              })),
            topFields: Array.from(fieldMap.entries())
              .sort((a, b) => b[1] - a[1])
              .slice(0, 5)
              .map(([name, count]) => ({ name, count })),
          }
        : undefined,
    talentMobility:
      inflowTotal > 0 || outflowTotal > 0
        ? {
            inflowTotal,
            outflowTotal,
            netFlow: inflowTotal - outflowTotal,
            fossilToCleanInflow: fossilToCleanInflow > 0 ? fossilToCleanInflow : undefined,
            movedFrom: Array.from(movedFromMap.values())
              .sort((a, b) => b.count - a.count)
              .slice(0, 8),
            movedTo: Array.from(movedToMap.values())
              .sort((a, b) => b.count - a.count)
              .slice(0, 8),
          }
        : undefined,
    talentBridges: Array.from(bridgesMap.values())
      .sort((a, b) => b.sharedMoves - a.sharedMoves)
      .slice(0, 10),
  };
}

/**
 * Fallback calculation for Upload Mode when org_intelligence.json isn't matched:
 * computes both Moved From and Moved To from fullData.people careerHistory.
 */
export function computeClientSideTalentMobility(
  org: Organization,
  equivalentIds: Set<string>,
  fullData: EcosystemData,
  orgMap: Map<string, Organization>
): OrgTalentMobility {
  const logicalName = getLogicalOrgName(org.name);
  const orgNorm = normalizeEmployerMatchKey(logicalName);

  const movedFromMap = new Map<string, TalentFlowTarget>();
  const movedToMap = new Map<string, TalentFlowTarget>();
  let inflowTotal = 0;
  let outflowTotal = 0;
  let fossilToCleanInflow = 0;

  for (const p of fullData.people || []) {
    const isCurrentHere = equivalentIds.has(p.currentOrgId);
    if (isCurrentHere) {
      let personHadInflow = false;
      const seenStepKeys = new Set<string>();
      for (const step of p.careerHistory || []) {
        const empId = step.orgId;
        if (empId && equivalentIds.has(empId)) continue;
        const resolvedOrg = empId ? orgMap.get(empId) : undefined;
        const rawName =
          resolvedOrg?.name ||
          (step as unknown as { orgName?: string }).orgName ||
          (empId ? empId.replace(/^external_/, "").replace(/_/g, " ") : "");
        if (isNoiseEmployerName(rawName)) continue;
        const cleanEmp = getLogicalOrgName(rawName);
        if (isNoiseEmployerName(cleanEmp)) continue;
        const stepNorm = normalizeEmployerMatchKey(cleanEmp);
        if (!stepNorm || (orgNorm && stepNorm === orgNorm)) continue;
        const key = resolvedOrg?.id || stepNorm;
        if (seenStepKeys.has(key)) continue;
        seenStepKeys.add(key);

        personHadInflow = true;
        const prev = movedFromMap.get(key) ?? {
          name: cleanEmp,
          orgId: resolvedOrg?.id,
          count: 0,
        };
        prev.count += 1;
        movedFromMap.set(key, prev);
      }
      if (personHadInflow) {
        inflowTotal += 1;
        if (
          p.transitionStatus === "fossil_to_clean" ||
          p.transitionStatus === "fossil_to_hybrid" ||
          p.transitionStatus === "transition"
        ) {
          fossilToCleanInflow += 1;
        }
      }
    } else if (p.currentOrgId) {
      // Check if this person previously worked at `org` -> Outflow ("Moved To")
      const workedHereBefore = (p.careerHistory || []).some((step) => {
        if (step.orgId && equivalentIds.has(step.orgId)) return true;
        const rawName = (step as unknown as { orgName?: string }).orgName || step.orgId || "";
        if (isNoiseEmployerName(rawName)) return false;
        return orgNorm !== "" && normalizeEmployerMatchKey(getLogicalOrgName(rawName)) === orgNorm;
      });
      if (!workedHereBefore) continue;

      const destOrg = orgMap.get(p.currentOrgId);
      const destName = destOrg ? getLogicalOrgName(destOrg.name) : "";
      if (!destName || isNoiseEmployerName(destName)) continue;
      outflowTotal += 1;
      const destKey = destOrg?.id || normalizeEmployerMatchKey(destName);
      const prev = movedToMap.get(destKey) ?? {
        name: destName,
        orgId: destOrg?.id,
        count: 0,
      };
      prev.count += 1;
      movedToMap.set(destKey, prev);
    }
  }

  return {
    inflowTotal,
    outflowTotal,
    netFlow: inflowTotal - outflowTotal,
    fossilToCleanInflow: fossilToCleanInflow > 0 ? fossilToCleanInflow : undefined,
    movedFrom: Array.from(movedFromMap.values())
      .sort((a, b) => b.count - a.count)
      .slice(0, 8),
    movedTo: Array.from(movedToMap.values())
      .sort((a, b) => b.count - a.count)
      .slice(0, 8),
  };
}

/**
 * Computes talent bridges between a specific list of organization IDs (used in Party Planner).
 * Uses precomputed intelligence when present and falls back to client-side people scan.
 */
export function computeTalentBridgesAmongOrgs(
  orgIds: string[],
  fullData: EcosystemData,
  intelligence?: OrgIntelligenceBundle | null
): { orgAId: string; orgBId: string; sharedMoves: number; direction: "inflow" | "outflow" | "bidirectional" }[] {
  const idSet = new Set(orgIds);
  const pairMap = new Map<string, { orgAId: string; orgBId: string; sharedMoves: number; direction: "inflow" | "outflow" | "bidirectional" }>();

  if (intelligence?.orgs) {
    for (const orgId of orgIds) {
      const rec = intelligence.orgs[orgId];
      for (const br of rec?.talentBridges || []) {
        if (!idSet.has(br.partnerId) || orgId === br.partnerId) continue;
        const [a, b] = orgId < br.partnerId ? [orgId, br.partnerId] : [br.partnerId, orgId];
        const key = `${a}::${b}`;
        const existing = pairMap.get(key);
        if (!existing || br.sharedMoves > existing.sharedMoves) {
          pairMap.set(key, { orgAId: a, orgBId: b, sharedMoves: br.sharedMoves, direction: br.direction });
        }
      }
    }
    if (pairMap.size > 0) {
      return Array.from(pairMap.values()).sort((a, b) => b.sharedMoves - a.sharedMoves);
    }
  }

  // Fallback client-side scan
  const orgNameNormMap = new Map<string, string>();
  for (const o of fullData.organizations || []) {
    if (idSet.has(o.id)) {
      const norm = normalizeEmployerMatchKey(getLogicalOrgName(o.name));
      if (norm) orgNameNormMap.set(norm, o.id);
    }
  }

  const pairCounts = new Map<string, { aToB: number; bToA: number; a: string; b: string }>();
  for (const p of fullData.people || []) {
    if (!idSet.has(p.currentOrgId)) continue;
    const seenPast = new Set<string>();
    for (const step of p.careerHistory || []) {
      let pastId = step.orgId && idSet.has(step.orgId) ? step.orgId : undefined;
      if (!pastId) {
        const raw = (step as unknown as { orgName?: string }).orgName || step.orgId || "";
        if (!isNoiseEmployerName(raw)) {
          pastId = orgNameNormMap.get(normalizeEmployerMatchKey(getLogicalOrgName(raw)));
        }
      }
      if (!pastId || pastId === p.currentOrgId || seenPast.has(pastId)) continue;
      seenPast.add(pastId);
      const [a, b] = p.currentOrgId < pastId ? [p.currentOrgId, pastId] : [pastId, p.currentOrgId];
      const key = `${a}::${b}`;
      const cur = pairCounts.get(key) ?? { aToB: 0, bToA: 0, a, b };
      if (pastId === a) cur.aToB += 1;
      else cur.bToA += 1;
      pairCounts.set(key, cur);
    }
  }

  return Array.from(pairCounts.values())
    .map((c) => ({
      orgAId: c.a,
      orgBId: c.b,
      sharedMoves: c.aToB + c.bToA,
      direction:
        c.aToB > 0 && c.bToA > 0 ? ("bidirectional" as const) : c.aToB > 0 ? ("outflow" as const) : ("inflow" as const),
    }))
    .sort((a, b) => b.sharedMoves - a.sharedMoves);
}
