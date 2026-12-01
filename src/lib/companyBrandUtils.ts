import type { Organization } from "../types/ecosystem";
import { getLogicalOrgName } from "./rationaleUtils";

export type FaviconProvider = "iconhorse" | "google";

export interface FaviconSourceCandidate {
  url: string;
  cors: boolean;
  provider: FaviconProvider;
  domain: string;
}

export interface FaviconVisualResult {
  valid: boolean;
  backgroundColor: string;
  mode: "full-bleed" | "snug" | "contain";
  paddingClass: string;
  scale: number;
}

// Bekende domeinen voor Nederlandse/Zuid-Hollandse energie-, water- en maritieme organisaties
const CURATED_BRAND_DOMAINS: Array<[RegExp, string[]]> = [
  [/\bsiemens energy\b/i, ["siemens-energy.com", "siemens.com"]],
  [/\bsiemens mobility\b/i, ["mobility.siemens.com", "siemens.com"]],
  [/\bsiemens gamesa\b/i, ["siemensgamesa.com", "siemens-energy.com"]],
  [/\bsiemens\b/i, ["siemens.com"]],
  [/\btu delft|technische universiteit delft\b/i, ["tudelft.nl"]],
  [/\btno\b|toegepast natuurwetenschappelijk/i, ["tno.nl"]],
  [/\bstedin\b/i, ["stedin.net"]],
  [/\beneco\b/i, ["eneco.nl"]],
  [/\bvattenfall\b/i, ["vattenfall.com", "vattenfall.nl"]],
  [/\bhavenbedrijf rotterdam|port of rotterdam\b/i, ["portofrotterdam.com"]],
  [/\bdeltares\b/i, ["deltares.nl"]],
  [/\bshell\b/i, ["shell.com", "shell.nl"]],
  [/\bboskalis\b/i, ["boskalis.com"]],
  [/\bvan oord\b/i, ["vanoord.com"]],
  [/\bfugro\b/i, ["fugro.com"]],
  [/\bvopak\b/i, ["vopak.com"]],
  [/\bjoulz\b/i, ["joulz.nl"]],
  [/\beternal sun\b/i, ["eternalsun.com"]],
  [/\bheerema\b/i, ["heerema.com"]],
  [/\bdamen\b/i, ["damen.com"]],
  [/\ballseas\b/i, ["allseas.com"]],
  [/\bsbm offshore\b/i, ["sbmoffshore.com"]],
  [/\broyal ihc\b/i, ["royalihc.com"]],
  [/\berasmus mc|erasmus medisch\b/i, ["erasmusmc.nl"]],
  [/\berasmus universiteit\b/i, ["eur.nl"]],
  [/\buniversiteit leiden\b/i, ["universiteitleiden.nl"]],
  [/\bprovincie zuid-holland\b/i, ["zuid-holland.nl"]],
  [/\binnovationquarter\b/i, ["innovationquarter.nl"]],
  [/\bgemeente rotterdam\b/i, ["rotterdam.nl"]],
  [/\bgemeente den haag\b/i, ["denhaag.nl"]],
  [/\bgemeente delft\b/i, ["delft.nl"]],
  [/\bgemeente leiden\b/i, ["leiden.nl"]],
  [/\brijksdienst voor ondernemend|\brvo\b/i, ["rvo.nl"]],
  [/\bebn\b/i, ["ebn.nl"]],
  [/\bgasunie\b/i, ["gasunie.nl"]],
  [/\btennet\b/i, ["tennet.eu"]],
  [/\balliander\b/i, ["alliander.com"]],
  [/\bliander\b/i, ["liander.nl"]],
  [/\benexis\b/i, ["enexis.nl"]],
  [/\bqirion\b/i, ["qirion.nl"]],
  [/\bkpn\b/i, ["kpn.com"]],
  [/\bpostnl\b/i, ["postnl.nl"]],
  [/\bret\b|rotterdamse elektrische tram/i, ["ret.nl"]],
  [/\bbam\b/i, ["bam.com"]],
  [/\bdnv\b/i, ["dnv.com"]],
  [/\bsgs\b/i, ["sgs.com"]],
  [/\bkiwa\b/i, ["kiwa.com"]],
  [/\bdemcon\b/i, ["demcon.com"]],
  [/\bsamotics\b/i, ["samotics.com"]],
  [/\bquantware\b/i, ["quantware.com"]],
  [/\bqblox\b/i, ["qblox.com"]],
  [/\bsingle quantum\b/i, ["singlequantum.com"]],
  [/\bhardt\b/i, ["hardt.global"]],
  [/\boceans of energy\b/i, ["oceansofenergy.blue"]],
  [/\bporthos\b/i, ["porthosco2.nl"]],
  [/\bsoltis|\bsobolt\b/i, ["sobolt.com"]],
  [/\bpaebbl\b/i, ["paebbl.com"]],
  [/\bpowall\b/i, ["powall.com"]],
  [/\bhyet\b/i, ["hyet.nl"]],
  [/\bneste\b/i, ["neste.com", "neste.nl"]],
  [/\bexxonmobil\b|\besso\b/i, ["exxonmobil.com"]],
  [/\bworley\b/i, ["worley.com"]],
  [/\bnouryon\b/i, ["nouryon.com"]],
  [/\blyondellbasell\b/i, ["lyondellbasell.com"]],
  [/\bspie\b/i, ["spie-nl.com", "spie.com"]],
  [/\bcroonwolter/i, ["croonwolterendros.nl"]],
  [/\bihe delft\b/i, ["un-ihe.org"]],
  [/\bnwo\b/i, ["nwo.nl"]],
  [/\bsolarnrg\b/i, ["solarnrg.nl"]],
  [/\beage\b|geoscientists and engineers/i, ["eage.org"]],
  [/\bschulte\s*&\s*lestraden/i, ["senl.nl"]],
  [/\bsweco\b/i, ["sweco.nl"]],
  [/\bequans\b/i, ["equans.nl", "equans.com"]],
  [/\baramco\b/i, ["aramco.com"]],
  [/\bdeme\b/i, ["deme-group.com"]],
  [/\bprysmian\b/i, ["prysmian.com"]],
  [/\bseaway7\b/i, ["seaway7.com"]],
  [/\btesla\b/i, ["tesla.com"]],
  [/\bapplus\b/i, ["applus.com"]],
  [/\bintertek\b/i, ["intertek.com"]],
  [/\bn-sea\b/i, ["n-sea.com"]],
  [/\bjumbo maritime\b/i, ["jumbomaritime.nl"]],
  [/\bbluewater\b/i, ["bluewater.com"]],
  [/\bjan de nul\b/i, ["jandenul.com"]],
  [/\brenewi\b/i, ["renewi.com"]],
  [/\bbosch\b/i, ["bosch.com", "bosch.nl"]],
  [/\bkuijpers\b/i, ["kuijpers.nl"]],
  [/\bhitachi energy\b/i, ["hitachienergy.com"]],
  [/\bnkt\b/i, ["nkt.com"]],
  [/\bq8\b/i, ["q8.com"]],
  [/\bgate terminal\b/i, ["gateterminal.com", "gate.nl"]],
  [/\bmammoet\b/i, ["mammoet.com"]],
  [/\bhuisman\b/i, ["huismanequipment.com"]],
  [/\btotalenergies\b/i, ["totalenergies.com", "totalenergies.nl"]],
  [/\bgreenchoice\b/i, ["greenchoice.nl"]],
  [/\bair products\b/i, ["airproducts.com", "airproducts.nl"]],
  [/\bagroenergy\b/i, ["agro-energy.nl"]],
  [/\buni research\b|\buniresearch\b/i, ["uniresearch.com"]],
  [/\bzepp\.solutions\b/i, ["zepp.solutions"]],
  [/\bfuture proof shipping\b/i, ["fps-shipping.com"]],
  [/\bsimulise|\bsif group\b/i, ["sif-group.com"]],
  [/\broyal haskoning|haskoning/i, ["royalhaskoningdhv.com"]],
  [/\barcadis\b/i, ["arcadis.com"]],
  [/\bwitteveen\s*\+\s*bos\b/i, ["witteveenbos.com"]],
  [/\btauw\b/i, ["tauw.nl"]],
  [/\benpuls\b/i, ["enpuls.nl"]],
  [/\bglastuinbouw nederland\b/i, ["glastuinbouwnederland.nl"]],
  [/\bdeltafiber\b|\bdelta energie\b/i, ["delta.nl"]],
  [/\bklimaatservice holland\b/i, ["klimaatservice.nl"]],
  [/\bgiesbers\b/i, ["giesbers.nl"]],
  [/\bmampaey\b/i, ["mampaey.nl"]],
  [/\bpetrogas\b/i, ["petrogas.nl"]],
  [/\bbrand energy\b/i, ["beis.com"]],
  [/\bkotug\b|\bsmit\b/i, ["kotugsmit.com"]],
  [/\bvan der vlist\b/i, ["vandervlist.com"]],
  [/\bheijmans\b/i, ["heijmans.nl"]],
  [/\bstrabag\b/i, ["strabag.com"]],
  [/\bvolkerwessels\b/i, ["volkerwessels.com"]],
  [/\bdura vermeer\b/i, ["duravermeer.nl"]],
  [/\bstork\b/i, ["stork.com"]],
  [/\bbilfinger\b/i, ["bilfinger.com"]],
  [/\babb\b/i, ["abb.com"]],
  [/\bschneider electric\b/i, ["se.com"]],
  [/\bge vernova|\bgeneral electric\b/i, ["gevernova.com"]],
  [/\balstom\b/i, ["alstom.com"]],
  [/\bfluor\b/i, ["fluor.com"]],
  [/\bair liquide\b/i, ["airliquide.com"]],
  [/\buniper\b/i, ["uniper.energy"]],
  [/\brwe\b/i, ["rwe.com"]],
  [/\bengie\b/i, ["engie.nl", "engie.com"]],
  [/\borsted\b|\børsted\b/i, ["orsted.com"]],
  [/\bsubsea\s*7\b/i, ["subsea7.com"]],
  [/\blinde\b/i, ["linde.com"]],
  [/\bdunea\b/i, ["dunea.nl"]],
  [/\bevides\b/i, ["evides.nl"]],
  [/\boasen\b/i, ["oasen.nl"]],
  [/\bdeerns\b/i, ["deerns.nl"]],
  [/\bberenschot\b/i, ["berenschot.nl"]],
  [/\bkalavasta\b/i, ["kalavasta.com"]],
  [/\bhvc\b/i, ["hvcgroep.nl"]],
  [/\bce delft\b/i, ["cedelft.eu"]],
];

// Fallback merkkleuren uitsluitend voor als CORS-loze Google S2 de enige werkende bron is
const FALLBACK_BRAND_BG_BY_DOMAIN: Record<string, { bg: string; fullBleed: boolean; scale: number }> = {
  "siemens.com": { bg: "#009999", fullBleed: true, scale: 1.08 },
  "vopak.com": { bg: "#ecf5fc", fullBleed: true, scale: 1.06 },
  "joulz.nl": { bg: "#d4de00", fullBleed: true, scale: 1.06 },
  "stedin.net": { bg: "#f3d30f", fullBleed: true, scale: 1.06 },
};

const KNOWN_MULTI_PART_TLDS = new Set(["co.uk", "org.uk", "ac.uk", "com.au", "co.jp", "co.kr"]);

const GENERIC_SLUGS_BLOCKLIST = new Set([
  "energy", "energie", "solar", "wind", "water", "power", "green", "groen", "clean",
  "future", "tech", "technology", "holland", "nederland", "netherlands", "rotterdam",
  "delft", "leiden", "denhaag", "utrecht", "amsterdam", "dutch", "group", "holding",
  "stichting", "gemeente", "ministerie", "provincie", "instituut", "partners",
]);

function extractHost(raw: string): string | null {
  const cleaned = raw.trim();
  if (!cleaned) return null;
  try {
    const url = cleaned.startsWith("http") ? cleaned : `https://${cleaned}`;
    const host = new URL(url).hostname.toLowerCase().replace(/^www\./, "");
    if (host && host.includes(".")) return host;
  } catch {
    const candidate = cleaned.split("/")[0].toLowerCase().replace(/^www\./, "");
    if (candidate && candidate.includes(".") && !candidate.includes(" ")) return candidate;
  }
  return null;
}

function getRootDomain(host: string): string | null {
  const parts = host.split(".").filter(Boolean);
  if (parts.length <= 2) return null;
  const lastTwo = `${parts[parts.length - 2]}.${parts[parts.length - 1]}`;
  if (KNOWN_MULTI_PART_TLDS.has(lastTwo) && parts.length > 3) {
    return parts.slice(-3).join(".");
  }
  if (!KNOWN_MULTI_PART_TLDS.has(lastTwo)) {
    return lastTwo;
  }
  return null;
}

function inferDomainSlugsFromName(orgName: string): string[] {
  const logical = (getLogicalOrgName(orgName) || orgName || "")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/\([^)]*\)/g, " ")
    .replace(/\b(?:nederland|netherlands|holland|europe|group|groep|holding|services|solutions|projects|consulting|consultancy|engineering)\b/gi, " ")
    .trim();

  const words = logical
    .split(/[\s&/+|,.-]+/)
    .map((w) => w.replace(/[^a-zA-Z0-9]/g, "").toLowerCase())
    .filter((w) => w.length >= 2 && !GENERIC_SLUGS_BLOCKLIST.has(w));

  if (words.length === 0 || words.length > 2) return [];
  const slug = words.join("");
  if (slug.length < 4 || slug.length > 22 || GENERIC_SLUGS_BLOCKLIST.has(slug)) return [];

  return [`${slug}.nl`, `${slug}.com`];
}

export interface ResolvedDomainsResult {
  domains: string[];
  isInferredGuess: boolean;
}

/**
 * Bepaalt geordende kandidaat-domeinen voor een organisatie:
 * 1) Gecureerde energie-/maritieme merkdomeinen
 * 2) Exacte host uit org.website / org.domain + root-domein
 * 3) Automatische merk-slug afleiding ({slug}.nl / {slug}.com) als org.website ontbreekt
 *    (veilig getest via icon.horse zodat ongeldige domeinen nooit een Google 404-wereldbol tonen)
 */
export function resolveOrganizationDomainsWithMeta(org: Organization): ResolvedDomainsResult {
  const domains: string[] = [];
  const pushDomain = (dom: string | null) => {
    if (!dom) return;
    if (!domains.includes(dom)) domains.push(dom);
  };

  const haystack = `${org.name || ""} ${org.canonicalName || ""} ${org.id || ""}`;
  for (const [pattern, matchedDomains] of CURATED_BRAND_DOMAINS) {
    if (pattern.test(haystack)) {
      for (const d of matchedDomains) pushDomain(d);
      break;
    }
  }

  const rawWebsite = org.website || org.domain || "";
  if (rawWebsite) {
    const host = extractHost(rawWebsite);
    if (host) {
      pushDomain(host);
      pushDomain(getRootDomain(host));
    }
  }

  if (domains.length > 0) {
    return { domains, isInferredGuess: false };
  }

  const inferred = inferDomainSlugsFromName(org.name || org.canonicalName || "");
  return { domains: inferred, isInferredGuess: inferred.length > 0 };
}

export function resolveOrganizationDomains(org: Organization): string[] {
  return resolveOrganizationDomainsWithMeta(org).domains;
}

export function getPrimaryOrganizationDomain(org: Organization): string | null {
  return resolveOrganizationDomains(org)[0] ?? null;
}

/**
 * Bouwt een betrouwbare HD-favicon cascade per domein:
 * 1) icon.horse/icon/ (256px Apple Touch Icons + CORS *; grijze fallback-tegels worden eruit gefilterd)
 * 2) Google S2 favicons 128px (alleen bij geverifieerde domeinen en alleen >16px, zodat de 16x16 404-wereldbol nooit verschijnt)
 */
export function buildFaviconCandidateSources(org: Organization): FaviconSourceCandidate[] {
  const { domains, isInferredGuess } = resolveOrganizationDomainsWithMeta(org);
  const candidates: FaviconSourceCandidate[] = [];

  for (const domain of domains.slice(0, 2)) {
    const encoded = encodeURIComponent(domain);
    candidates.push({
      url: `https://icon.horse/icon/${encoded}`,
      cors: true,
      provider: "iconhorse",
      domain,
    });
    if (!isInferredGuess) {
      candidates.push({
        url: `https://www.google.com/s2/favicons?domain=${encoded}&sz=128`,
        cors: false,
        provider: "google",
        domain,
      });
    }
  }

  return candidates;
}

const ANALYSIS_CACHE = new Map<string, FaviconVisualResult>();

export function getCachedFaviconAnalysis(srcUrl: string): FaviconVisualResult | undefined {
  return ANALYSIS_CACHE.get(srcUrl);
}

/**
 * Inspecteert een geladen favicon via offscreen <canvas>:
 * - Google <= 16px: weiger (is 99% de 16x16 404-wereldbol of onbruikbare micro-ico).
 * - icon.horse: controleer op synthetische #e2e2e2 grijze placeholder en weiger die; echte 16x16 icons
 *   krijgen een compacte witte omlijsting (p-1.5) zodat ze scherp blijven zonder korrelige uitvergroting.
 * - Full-bleed kleurextractie ("vakje-in-vakje" fix): ALLEEN als de buitenrand (inset 0..1)
 *   uniform gekleurd is ÉN het binnengebied géén transparante uitsparingen bevat (voorkomt het dichtsmeren
 *   van uitgesneden letters zoals de 'S' in senl.nl / Schulte & Lestraden!).
 */
export function analyzeFaviconImage(
  img: HTMLImageElement,
  srcUrl: string,
  provider: FaviconProvider,
  domain: string
): FaviconVisualResult {
  const cached = ANALYSIS_CACHE.get(srcUrl);
  if (cached) return cached;

  const natW = img.naturalWidth;
  const natH = img.naturalHeight;

  // Weiger <= 16px van Google S2 (bevat de 726-byte 16x16 404 low-poly wereldbol)
  if (provider === "google" && natW > 0 && natW <= 16 && natH > 0 && natH <= 16) {
    const rejected: FaviconVisualResult = {
      valid: false,
      backgroundColor: "#ffffff",
      mode: "contain",
      paddingClass: "p-0.5",
      scale: 1,
    };
    ANALYSIS_CACHE.set(srcUrl, rejected);
    return rejected;
  }

  const knownFallback = FALLBACK_BRAND_BG_BY_DOMAIN[domain];

  try {
    const size = 32;
    const canvas = document.createElement("canvas");
    canvas.width = size;
    canvas.height = size;
    const ctx = canvas.getContext("2d", { willReadFrequently: true });
    if (!ctx) throw new Error("no 2d ctx");

    ctx.drawImage(img, 0, 0, size, size);
    const data = ctx.getImageData(0, 0, size, size).data;

    const getPixel = (x: number, y: number): [number, number, number, number] => {
      const idx = (y * size + x) * 4;
      return [data[idx], data[idx + 1], data[idx + 2], data[idx + 3]];
    };

    // 1. Check op icon.horse's #e2e2e2 grijze standaard fallback-monogram
    let isStrictlyGreyscale = true;
    let lightGreyBgCount = 0;
    let totalOpaque = 0;
    let interiorTransparentCount = 0;

    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const [r, g, b, a] = getPixel(x, y);
        if (x >= 6 && x <= size - 7 && y >= 6 && y <= size - 7 && a < 210) {
          interiorTransparentCount++;
        }
        if (a < 25) continue;
        totalOpaque++;
        if (Math.abs(r - g) > 5 || Math.abs(g - b) > 5) {
          isStrictlyGreyscale = false;
        }
        if (Math.abs(r - g) <= 4 && Math.abs(g - b) <= 4 && r >= 216 && r <= 238) {
          lightGreyBgCount++;
        }
      }
    }

    if (
      provider === "iconhorse" &&
      isStrictlyGreyscale &&
      totalOpaque > 600 &&
      lightGreyBgCount / (size * size) >= 0.65
    ) {
      const placeholderReject: FaviconVisualResult = {
        valid: false,
        backgroundColor: "#ffffff",
        mode: "contain",
        paddingClass: "p-0.5",
        scale: 1,
      };
      ANALYSIS_CACHE.set(srcUrl, placeholderReject);
      return placeholderReject;
    }

    // Echte kleine 16x16 / 20x20 bedrijfsicoontjes via icon.horse: scherp en compact op wit weergeven i.p.v. blokkerig oprekken
    const isMicroRaster = natW > 0 && natW <= 24 && natH > 0 && natH <= 24;
    if (isMicroRaster) {
      const microResult: FaviconVisualResult = {
        valid: true,
        backgroundColor: "#ffffff",
        mode: "contain",
        paddingClass: "p-1.5",
        scale: 1,
      };
      ANALYSIS_CACHE.set(srcUrl, microResult);
      return microResult;
    }

    // 2. Full-bleed kleurextractie: ALLEEN bij echte vierkanten (inset 0..1) zonder transparante uitsparingen binnenin!
    const hasInteriorCutouts = interiorTransparentCount >= 3;
    if (!hasInteriorCutouts) {
      for (let inset = 0; inset <= 1; inset++) {
        const start = 4;
        const end = size - 5;
        const edgeSamples: Array<[number, number, number]> = [];
        let totalPerimeterSamples = 0;

        for (let i = start; i <= end; i++) {
          const pts: Array<[number, number]> = [
            [i, inset],
            [i, size - 1 - inset],
            [inset, i],
            [size - 1 - inset, i],
          ];
          for (const [px, py] of pts) {
            totalPerimeterSamples++;
            const [r, g, b, a] = getPixel(px, py);
            const isNearWhite = r > 246 && g > 246 && b > 246;
            if (a >= 215 && !isNearWhite) {
              edgeSamples.push([r, g, b]);
            }
          }
        }

        if (totalPerimeterSamples > 0 && edgeSamples.length / totalPerimeterSamples >= 0.8) {
          const rs = edgeSamples.map((c) => c[0]).sort((a, b) => a - b);
          const gs = edgeSamples.map((c) => c[1]).sort((a, b) => a - b);
          const bs = edgeSamples.map((c) => c[2]).sort((a, b) => a - b);
          const mid = Math.floor(edgeSamples.length / 2);
          const medR = rs[mid];
          const medG = gs[mid];
          const medB = bs[mid];

          const consistent = edgeSamples.filter(
            ([r, g, b]) => Math.abs(r - medR) + Math.abs(g - medG) + Math.abs(b - medB) <= 40
          );

          if (consistent.length / totalPerimeterSamples >= 0.78) {
            const fullBleedResult: FaviconVisualResult = {
              valid: true,
              backgroundColor: `rgb(${medR}, ${medG}, ${medB})`,
              mode: "full-bleed",
              paddingClass: "p-0",
              scale: Number((1.05 + inset * 0.05).toFixed(2)),
            };
            ANALYSIS_CACHE.set(srcUrl, fullBleedResult);
            return fullBleedResult;
          }
        }
      }
    }

    // 3. Witte/transparante achtergrond (incl. ronde/uitgesneden logo's zoals senl.nl & eternalsun.com)
    let minX = size;
    let maxX = -1;
    let minY = size;
    let maxY = -1;

    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const [r, g, b, a] = getPixel(x, y);
        const isTransparentOrWhite = a < 24 || (r > 247 && g > 247 && b > 247);
        if (!isTransparentOrWhite) {
          if (x < minX) minX = x;
          if (x > maxX) maxX = x;
          if (y < minY) minY = y;
          if (y > maxY) maxY = y;
        }
      }
    }

    const touchesExtremeEdge = minX <= 1 || maxX >= size - 2 || minY <= 1 || maxY >= size - 2;
    const whiteBgResult: FaviconVisualResult = {
      valid: true,
      backgroundColor: "#ffffff",
      mode: touchesExtremeEdge ? "contain" : "snug",
      paddingClass: touchesExtremeEdge ? "p-1" : "p-0.5",
      scale: touchesExtremeEdge ? 1 : 1.04,
    };
    ANALYSIS_CACHE.set(srcUrl, whiteBgResult);
    return whiteBgResult;
  } catch {
    const fallbackResult: FaviconVisualResult = knownFallback
      ? {
          valid: true,
          backgroundColor: knownFallback.bg,
          mode: knownFallback.fullBleed ? "full-bleed" : "contain",
          paddingClass: knownFallback.fullBleed ? "p-0" : "p-0.5",
          scale: knownFallback.scale,
        }
      : {
          valid: true,
          backgroundColor: "#ffffff",
          mode: "contain",
          paddingClass: "p-0.5",
          scale: 1,
        };
    ANALYSIS_CACHE.set(srcUrl, fallbackResult);
    return fallbackResult;
  }
}

const GENERIC_ACRONYM_SUFFIXES = new Set([
  "works", "group", "groep", "services", "service", "systems", "system",
  "solutions", "solution", "energy", "trading", "partners", "partner",
  "projects", "project", "consultancy", "consulting", "engineering",
  "nederland", "netherlands", "holland", "europe", "international", "holding",
]);

const CONNECTORS_AND_SYMBOLS = new Set([
  "&", "+", "-", "/", "|", "en", "and", "of", "voor", "for", "van",
  "de", "der", "den", "het", "t", "in", "the", "at", "to", "bij", "op", "te", "per", "met", "by",
]);

function stripAccents(str: string): string {
  return str.normalize("NFD").replace(/[\u0300-\u036f]/g, "");
}

export function getSmartCompanyInitials(rawName: string): string {
  if (!rawName) return "??";

  const withoutParens = rawName
    .replace(/\([^)]*\)/g, " ")
    .replace(/\([^)]*$/g, " ")
    .trim();

  const logical = (getLogicalOrgName(withoutParens) || withoutParens)
    .replace(/\([^)]*\)/g, " ")
    .replace(/\([^)]*$/g, " ")
    .replace(/\b(?:stichting|koninklijke|royal|holding|holdings|international|europe|nederland|netherlands)\b/gi, " ")
    .trim();

  const effective = logical.replace(/[^a-zA-Z0-9]/g, "").length >= 2 ? logical : withoutParens;

  const rawTokens = effective
    .split(/[\s/,|]+/)
    .map((t) => stripAccents(t).replace(/^[^a-zA-Z0-9]+|[^a-zA-Z0-9]+$/g, ""))
    .filter(Boolean);

  const significantTokens = rawTokens.filter((tok) => {
    const cleanAlpha = tok.replace(/[^a-zA-Z0-9]/g, "");
    if (!cleanAlpha) return false;
    return !CONNECTORS_AND_SYMBOLS.has(tok.toLowerCase());
  });

  const tokens = significantTokens.length > 0 ? significantTokens : rawTokens;

  if (tokens.length === 0) {
    const fallbackChars = stripAccents(rawName).replace(/[^a-zA-Z0-9]/g, "");
    if (fallbackChars) return fallbackChars.slice(0, 2).toUpperCase();
    const unicodeChars = Array.from(rawName.trim()).filter((ch) => /[\p{L}\p{N}]/u.test(ch));
    return unicodeChars.slice(0, 2).join("").toUpperCase() || "??";
  }

  if (tokens.length >= 2) {
    const firstClean = tokens[0].replace(/[^a-zA-Z0-9]/g, "");
    const secondClean = tokens[1].replace(/[^a-zA-Z0-9]/g, "");

    if (/^[A-Z0-9]{2}$/.test(firstClean) && GENERIC_ACRONYM_SUFFIXES.has(secondClean.toLowerCase())) {
      return firstClean.toUpperCase();
    }

    const c1 = firstClean[0] || "";
    const c2 = secondClean[0] || "";
    if (c1 && c2) return (c1 + c2).toUpperCase();
  }

  const single = tokens[0].replace(/[^a-zA-Z0-9]/g, "");
  const camelParts = single
    .replace(/([a-z0-9])([A-Z])/g, "$1 $2")
    .replace(/([A-Z]+)([A-Z][a-z])/g, "$1 $2")
    .split(/\s+/)
    .filter(Boolean);

  if (camelParts.length >= 2) {
    return `${camelParts[0][0]}${camelParts[1][0]}`.toUpperCase();
  }

  return single.slice(0, 2).toUpperCase() || "??";
}

const BRAND_MONOGRAM_PALETTE = [
  "#021c4d",
  "#0284c7",
  "#0f766e",
  "#059669",
  "#4338ca",
  "#7c3aed",
  "#be123c",
  "#c2410c",
  "#b45309",
  "#1d4ed8",
  "#0369a1",
  "#047857",
  "#6d28d9",
  "#334155",
];

const PILLAR_PREFERRED_INDEX: Array<[string, number]> = [
  ["waterstof", 1],
  ["hydrogen", 1],
  ["zon", 8],
  ["solar", 8],
  ["wind", 3],
  ["warmte", 6],
  ["heat", 6],
  ["net", 5],
  ["grid", 5],
  ["opslag", 9],
  ["storage", 9],
  ["circulair", 11],
  ["circular", 11],
  ["bio", 11],
  ["haven", 2],
  ["fossil", 13],
];

function fnv1aHash(str: string): number {
  let h = 0x811c9dc5;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 0x01000193);
  }
  return h >>> 0;
}

export function getSmartBrandMonogramStyle(org: Organization, logicalName: string): { bgColor: string; textColor: string } {
  const seed = `${resolveOrganizationDomains(org)[0] || logicalName || org.id}`.toLowerCase();
  const hash = fnv1aHash(seed);

  const pillarLower = (org.pillar || "").toLowerCase();
  let pillarBase = -1;
  for (const [key, idx] of PILLAR_PREFERRED_INDEX) {
    if (pillarLower.includes(key)) {
      pillarBase = idx;
      break;
    }
  }

  const paletteIdx =
    pillarBase >= 0 && hash % 3 === 0
      ? pillarBase
      : hash % BRAND_MONOGRAM_PALETTE.length;

  return {
    bgColor: BRAND_MONOGRAM_PALETTE[paletteIdx],
    textColor: "#ffffff",
  };
}
