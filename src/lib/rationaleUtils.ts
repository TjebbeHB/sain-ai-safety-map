// Centrale normalisatie van juridische/KvK-handelsnamen naar gangbare schrijf- en spreektaal

const EXACT_ORG_ALIASES: Array<[RegExp, string]> = [
  [/NEDERLANDSE ORGANISATIE VOOR TOEGEPAST NATUURWETENSCHAPPELIJK ONDERZOEK TNO/gi, "TNO"],
  [/SIEMENS INDUSTRY SOFTWARE NETHERLANDS BV/gi, "Siemens"],
  [/SIEMENS MOBILITY (?:B\.V\.|GMBH)/gi, "Siemens Mobility"],
  [/TECHNISCHE UNIVERSITEIT DELFT/gi, "TU Delft"],
  [/HAVENBEDRIJF ROTTERDAM N\.V\./gi, "Port of Rotterdam"],
  [/UNIVERSITEIT LEIDEN/gi, "Universiteit Leiden"],
  [/ERASMUS UNIVERSITEIT ROTTERDAM/gi, "Erasmus Universiteit"],
  [/STICHTING DELTARES/gi, "Deltares"],
  [/KONINKLIJKE KPN NV/gi, "KPN"],
  [/KONINKLIJKE POSTNL BV/gi, "PostNL"],
  [/ROTTERDAMSE ELEKTRISCHE TRAM NV/gi, "RET"],
  [/PORTHOS CO2 TRANSPORT AND STORAGE C\.V\./gi, "Porthos"],
  [/ZERO EMISSION SERVICES BV/gi, "Zero Emission Services"],
  [/RIJKSDIENST VOOR ONDERNEMEND NEDERLAND/gi, "RVO"],
  [/MINISTERIE VAN ECONOMISCHE ZAKEN EN KLIMAAT/gi, "Ministerie van EZK"],
  [/MINISTERIE VAN INFRASTRUCTUUR EN WATERSTAAT/gi, "Ministerie van I&W"],
  [/AUTORITEIT NUCLEAIRE VEILIGHEID EN STRALINGSBESCHERMING \(ANVS\)/gi, "ANVS"],
  [/PLANBUREAU VOOR DE LEEFOMGEVING/gi, "PBL"],
  [/APM TERMINALS MAASVLAKTE II BV/gi, "APM Terminals Maasvlakte II"],
  [/ORANGE QUANTUM SYSTEMS OPERATIONAL BV/gi, "Orange Quantum Systems"],
  [/ENERGIE DATA SERVICES NEDERLAND \(EDSN\) B\.V\./gi, "EDSN"],
  [/NATIONAAL PROGRAMMA LOKALE WARMTETRANSITIE \(NPLW\)/gi, "NPLW"],
  [/LTO GLASKRACHT NEDERLAND \(LGNL\)/gi, "Glastuinbouw Nederland"],
  [/MATERIAL RECYCLING AND SUSTAINABILITY \(MARAS\) BV/gi, "MARAS Recycling"],
  [/THE HAGUE CENTRE FOR STRATEGIC STUDIES/gi, "HCSS"],
  [/DUTCH MARINE ENERGY CENTRE \(DMEC\)/gi, "DMEC"],
  [/DUTCH HEAT PUMP SOLUTIONS \(DHPS\)/gi, "Dutch Heat Pump Solutions"],
  [/STICHTING GREEN SUPPLY CHAIN DIGITAL INNOVATION HUB/gi, "Green Supply Chain DIH"],
  [/STICHTING HYPERLOOP DEVELOPMENT PROGRAM/gi, "Hyperloop Development Program"],
  [/STICHTING NATURALIS BIODIVERSITY CENTER/gi, "Naturalis"],
  [/STICHTING PLANET B\.IO/gi, "Planet B.io"],
  [/STICHTING PLATFORM31/gi, "Platform31"],
  [/STICHTING QDNL/gi, "Quantum Delta NL"],
  [/STICHTING FIELDLAB GREEN ECONOMY/gi, "Fieldlab Green Economy"],
  [/TEMPORARY WORKS DESIGN 9 B\.V\./gi, "Temporary Works Design"],
];

const ACRONYM_KEEP_UPPER = new Set([
  "TNO", "TU", "NWO", "FME", "SGS", "DNV", "EBN", "KPN", "RET", "DCMR",
  "RVO", "ANVS", "PBL", "IHE", "HCSS", "TWTG", "MO4", "NKT", "Q8", "BAM",
  "AI", "PV", "CO2", "H2", "IT", "ICT", "B2B", "DMEC", "EDSN", "NPLW",
  "DHPS", "ROCC", "QDNL", "PZH", "EZK", "I&W", "MARAS", "NPSP", "PNO",
  "EMHA", "R&D", "II", "III", "IV", "EV", "LNG", "CCUS", "10XL", "FLIE",
]);

const LOWER_CONNECTORS = new Set([
  "van", "der", "den", "de", "het", "en", "of", "in", "aan", "voor", "met", "te", "ten", "op", "bij",
]);

const SPECIAL_CASE_BRANDS: Record<string, string> = {
  QUANTWARE: "QuantWare",
  QBLOX: "Qblox",
  QPHOX: "QphoX",
  POWALL: "Powall",
  "UNI RESEARCH": "Uniresearch",
  UNIRESEARCH: "Uniresearch",
  TRESIOS: "Tresios",
  VEMOBIN: "Vemobin",
  HELINIUM: "Helinium",
  IMMERSICA: "Immersica",
  NAVARA: "Navara",
  PAEBBL: "Paebbl",
  HARDT: "Hardt Hyperloop",
  MIMETAS: "Mimetas",
  SOLMADE: "Solmade",
  ENERMIN: "Enermin",
  ANYWI: "AnyWi",
  ARBORETICA: "Arboretica",
  FLEXDELFT: "FlexDelft",
  FUTURISED: "Futurised",
  IN4ART: "In4Art",
  INGEO: "InGeo",
  LENNTECH: "Lenntech",
  LETSGROW: "LetsGrow",
  NESTRA: "Nestra",
  ONNES: "Onnes Technologies",
  ORVION: "Orvion",
  PANTEIA: "Panteia",
  PERCIV: "Perciv AI",
  REGENEARTH: "RegenEarth",
  RESPIRO: "Respiro",
  SOUNDCELL: "SoundCell",
  SUSTINN: "Sustinn",
  ALSÉÉN: "Alséén",
  "LETSGROW.COM": "LetsGrow.com",
  "PLANET B.IO": "Planet B.io",
};

function smartWordCase(word: string, index: number): string {
  if (!word) return "";
  const bare = word.replace(/^[(["']+|[,.:;!?"'\])]+$/g, "");
  const upperBare = bare.toUpperCase();

  if (SPECIAL_CASE_BRANDS[upperBare]) {
    return word.replace(bare, SPECIAL_CASE_BRANDS[upperBare]);
  }
  if (ACRONYM_KEEP_UPPER.has(upperBare)) {
    return word.replace(bare, upperBare);
  }
  if (upperBare.includes(".") && upperBare.length <= 8) {
    return word;
  }

  const isWordAllCaps = bare.length >= 2 && bare === upperBare && /[A-ZÀ-ÖØ-Þ]/.test(bare);
  if (!isWordAllCaps) {
    return word;
  }

  const lower = bare.toLowerCase();
  if (index > 0 && LOWER_CONNECTORS.has(lower)) {
    return word.replace(bare, lower);
  }
  const titled = lower.charAt(0).toUpperCase() + lower.slice(1);
  return word.replace(bare, titled);
}

function normalizeAllCapsText(input: string): string {
  const lettersOnly = input.replace(/[^a-zA-ZÀ-ÖØ-öø-ÿ]/g, "");
  if (lettersOnly.length <= 4) return input;

  const upperCount = (lettersOnly.match(/[A-ZÀ-ÖØ-Þ]/g) || []).length;
  const upperRatio = upperCount / lettersOnly.length;

  // Normaliseer wanneer een substantieel deel in ALL CAPS staat of losse lange ALL-CAPS woorden bevat
  const hasLongUpperWord = /\b[A-ZÀ-ÖØ-Þ]{5,}\b/.test(input);
  if (upperRatio < 0.72 && !hasLongUpperWord) {
    return input;
  }

  return input
    .split(/\s+/)
    .map((token, idx) => smartWordCase(token, idx))
    .join(" ");
}

/**
 * Converteert een dataset-/KvK-naam naar de gangbare schrijf- en spreeknaam
 * (zonder juridische B.V./N.V. ballast, haakjes-metadata of schreeuwende ALL CAPS).
 */
export function getLogicalOrgName(rawName?: string): string {
  if (!rawName) return "";
  let out = rawName.replace(/\s+/g, " ").trim();

  // 1. Bekende directe bedrijfs-aliassen
  for (const [pattern, replacement] of EXACT_ORG_ALIASES) {
    if (pattern.test(out)) {
      out = out.replace(pattern, replacement);
    }
  }

  // 2. Verwijder dataset-metadata achter haakjes of pipes (incl. lange verklarende acroniem-uitbreidingen en afgeknotte haakjes)
  out = out
    .replace(/\s*\((?:acquired by|part of|voorheen|formerly|subsidiaries|subsidiary|trade name of|incl\.|NYSE:|ex-)[^)]*\)/gi, "")
    .replace(/\s*\|\s*Dé specialist.*$/i, "")
    .replace(/\s*-\s*control panels & distribution boards$/i, "")
    .replace(/\s*\(Maasvlakte 2 plant\)$/i, "");

  // Strip lange parenthetische beschrijvingen (>= 10 tekens) of onafgesloten haakjes achter merknaam/acroniem
  out = out.replace(/^([^(]{2,}?)\s*\((?:[^)]{10,}\)|[^)]*$)\s*$/g, "$1").trim();

  // 3. Strip juridische rechtsvormen & land-suffixen (alleen als er een echte kernnaam overblijft)
  const strippedLegal = out
    .replace(/,?\s+(?:B\.V\.|B\.V|BV|N\.V\.|N\.V|NV|GmbH|LTD\.?|Ltd\.?|Inc\.?|C\.V\.|U\.A\.|V\.O\.F\.|S\.A\.|SA)(?=$|[\s,.)])/gi, "")
    .replace(/\s+(?:Holding|Group|Netherlands|Nederland)(?=$|[\s,.)])/gi, "")
    .replace(/\s{2,}/g, " ")
    .replace(/[,\s-]+$/g, "")
    .trim();

  if (strippedLegal.length >= 2 && strippedLegal.length >= Math.min(4, out.length * 0.4)) {
    out = strippedLegal;
  }

  // 4. Haal eventuele trailing "Stichting " weg als de rest zelfstandig leesbaar is (bijv. > 1 woord en geen 'Stichting voor ...')
  const stichtingMatch = out.match(/^Stichting\s+([A-Z0-9][\w\s.&-]+)$/i);
  if (stichtingMatch && !/^(voor|tot|ter|van|tegen|het|de)\b/i.test(stichtingMatch[1])) {
    const candidate = stichtingMatch[1].trim();
    if (candidate.length >= 4) {
      out = candidate;
    }
  }

  // 5. ALL CAPS -> natuurlijke Title Case (met behoud van acroniemen)
  out = normalizeAllCapsText(out);

  return out.replace(/\s+/g, " ").trim();
}

const SPECIFIC_DEPARTMENT_MAP: Array<[RegExp, string]> = [
  [/SIEMENS INDUSTRY SOFTWARE NETHERLANDS BV/i, "Divisie Digital Industries & Software"],
  [/SHELL INT\.?\s*RESEARCH/i, "Shell Global Solutions & R&D"],
  [/SHELL GLOBAL SOLUTIONS/i, "Shell Global Solutions & Technologie"],
  [/SHELL INTERNATIONAL EXPLORATION AND PRODUCTION/i, "Divisie Energie & Transitieprojecten"],
  [/SHELL GEOTHERMAL/i, "Team Geothermie & Nieuwe Energie"],
  [/SHELL RDS HOLDING/i, "Directie & Strategische Programma's"],
  [/SHELL ASSET MANAGEMENT/i, "Asset Management & Investeringen"],
  [/STEDIN NETBEHEER|STEDIN HOLDING/i, "Afdeling Netbeheer, Grids & Capaciteit"],
  [/ENECO VENTURES/i, "Eneco Ventures & Innovatie"],
  [/ENECO WARMTE & KOUDE/i, "Divisie Warmte & Koude"],
  [/ENECO INSTALLATIEBEDRIJVEN/i, "Eneco Installatie & Klantoplossingen"],
  [/ENECO CONSUMENTEN/i, "Divisie Klant & Decentrale Opwek"],
  [/BOSKALIS OFFSHORE MARINE SERVICES/i, "Divisie Offshore Energy & Marine Services"],
  [/BOSKALIS OFFSHORE WIND/i, "Afdeling Offshore Wind"],
  [/BOSKALIS OFFSHORE INTERNATIONAL/i, "Divisie Offshore Projects"],
  [/BOSKALIS ENVIRONMENTAL/i, "Divisie Environmental & Milieu"],
  [/FUGRO INNOVATION & TECHNOLOGY/i, "Divisie Innovation & Technology"],
  [/FUGRO MARINE SERVICES/i, "Divisie Marine & Offshore Survey"],
  [/FUGRO VASTGOED/i, "Faciliteiten & Site Operations"],
  [/VOPAK NEW ENERGIES/i, "Divisie Vopak New Energies"],
  [/VOPAK TERMINAL/i, "Terminal Operations & Infrastructuur"],
  [/VAN OORD OFFSHORE WIND/i, "Afdeling Offshore Wind"],
  [/VAN OORD SHIP MANAGEMENT/i, "Afdeling Vloot & Maritiem Beheer"],
  [/HEEREMA MARINE CONTRACTORS/i, "Divisie Offshore Installatie & Engineering"],
  [/HEEREMA ENGINEERING SOLUTIONS/i, "Divisie Engineering Solutions"],
  [/IHC MTI/i, "R&D Instituut MTI (Maritiem)"],
  [/IHC PULSED POWER/i, "Afdeling Pulsed Power & Elektrificatie"],
  [/LYONDELLBASELL INDUSTRIES/i, "Locatie Botlek & Procesinnovatie"],
  [/REMONDIS SMART INFRA/i, "Divisie Smart Infra"],
  [/SPIE BUILDING SOLUTIONS/i, "Divisie Building Solutions & Installatie"],
  [/AGROENERGY/i, "AgroEnergy (Energie & Glastuinbouw)"],
];

/**
 * Converteert ruwe sub-entiteiten / juridische dochter-B.V.'s naar leesbare
 * afdelings-, wing- of divisienamen zonder B.V.-ballast of ALL CAPS.
 */
export function formatLogicalDepartmentName(rawDept?: string, orgName?: string): string {
  const cleanOrg = getLogicalOrgName(orgName);
  if (!rawDept || !rawDept.trim()) {
    return "Kernteam Energietransitie & Innovatie";
  }

  let dept = rawDept.replace(/\s+/g, " ").trim();

  // 1. Specifieke bekende divisie-vertalingen
  for (const [pattern, replacement] of SPECIFIC_DEPARTMENT_MAP) {
    if (pattern.test(dept)) {
      return replacement;
    }
  }

  // 2. Verwijder haakjes-toevoegingen zoals "(Stedin Groep)" of "(acquired by...)"
  dept = dept
    .replace(/\s*\([^)]*(?:Groep|Group|acquired by|part of|Ecolab|in liquidatie)[^)]*\)/gi, "")
    .replace(/,?\s+(?:B\.V\.|B\.V|BV|N\.V\.|N\.V|NV|GmbH|LTD\.?|Ltd\.?|Inc\.?|C\.V\.|U\.A\.|V\.O\.F\.|S\.A\.|SA)(?=$|[\s,.)])/gi, "")
    .replace(/\s{2,}/g, " ")
    .replace(/[,\s-]+$/g, "")
    .trim();

  dept = normalizeAllCapsText(dept);

  // 3. Als er alleen "Holding" / "Beheer" / "Vastgoed" of exact de bedrijfsnaam overblijft -> schoon teamlabel
  const bareDeptLower = dept.toLowerCase();
  const bareDeptNoPrefix = bareDeptLower.replace(/^(?:stichting|koninklijke)\s+/, "");
  const bareOrgLower = cleanOrg.toLowerCase();
  if (
    !dept ||
    bareDeptLower === bareOrgLower ||
    bareDeptNoPrefix === bareOrgLower ||
    /^(?:holding|beheer|vastgoed|employment)$/i.test(bareDeptLower) ||
    (bareOrgLower && bareDeptNoPrefix === `${bareOrgLower} beheer`) ||
    (bareOrgLower && bareDeptNoPrefix === `${bareOrgLower} holding`)
  ) {
    return "Kernteam Energietransitie & Innovatie";
  }

  return dept;
}

// 1. Schoon monsterlijke KvK-handelsnamen op in zinnen en titels naar gangbare roepnamen
export function formatOrgNameInText(text: string): string {
  if (!text) return "";
  let out = text.replace(/\s+/g, " ").trim();

  for (const [pattern, replacement] of EXACT_ORG_ALIASES) {
    out = out.replace(pattern, replacement);
  }

  // Als de volledige string zelf op een kale B.V./ALL-CAPS bedrijfsnaam lijkt (geen lange zin met werkwoorden)
  if (!/[.!?]\s/.test(out) && out.length <= 95 && (/\b(?:B\.V\.|BV|N\.V\.|NV|GMBH|HOLDING)\b/i.test(out) || out === out.toUpperCase())) {
    return getLogicalOrgName(out);
  }

  return out;
}

// 2. Parseer de toelichting in een logische rol en relatie op basis van de stip (•)
export function parseConnectionReason(rawReason?: string): { rolePart: string | null; relationPart: string } {
  if (!rawReason) return { rolePart: null, relationPart: "" };

  const cleaned = formatOrgNameInText(rawReason);

  if (cleaned.includes("•")) {
    const parts = cleaned.split("•").map((p) => p.trim()).filter(Boolean);
    return {
      rolePart: parts[0] || null,
      relationPart: parts.slice(1).join(" ").trim(), // Verbind eventuele restanten met een gewone spatie, NOOIT met een stip
    };
  }

  return {
    rolePart: null,
    relationPart: cleaned.trim(),
  };
}
