import type React from "react";
import type { Organization } from "../types/ecosystem";

export type CityScope = "nederland" | "landelijk" | "internationaal";

/**
 * Attaches `data-full-text` when the element's text is truncated (scrollWidth > clientWidth).
 * This feeds into the global floating tooltip ("zwevend blokje").
 */
export const handleTruncationHover = (text: string) => (e: React.MouseEvent<HTMLElement>) => {
  const el = e.currentTarget;
  if (el.scrollWidth > el.clientWidth || el.scrollHeight > el.clientHeight) {
    el.setAttribute("data-full-text", text);
  } else {
    el.removeAttribute("data-full-text");
  }
};

/**
 * Comprehensive canonical set (lowercased) of Zuid-Holland municipalities, towns,
 * port industrial districts, and offshore-ZH locations present in ecosystem data.
 */
const ZUID_HOLLAND_PLACES = new Set<string>([
  "aarlanderveen",
  "achthuizen",
  "alblasserdam",
  "alphen aan den rijn",
  "ammerstol",
  "arkel",
  "barendrecht",
  "benthuizen",
  "bergambacht",
  "bergschenhoek",
  "berkel en rodenrijs",
  "bleiswijk",
  "bleskensgraaf",
  "bodegraven",
  "boskoop",
  "botlek rotterdam",
  "brandwijk",
  "brielle",
  "capelle aan den ijssel",
  "delft",
  "delfgauw",
  "de lier",
  "den haag",
  "den hoorn",
  "dirksland",
  "dordrecht",
  "driebruggen",
  "europoort rotterdam",
  "geervliet",
  "giessenburg",
  "goedereede",
  "gorinchem",
  "gouda",
  "gouderak",
  "goudswaard",
  "groot-ammers",
  "haastrecht",
  "hardinxveld-giessendam",
  "hazerswoude-dorp",
  "hazerswoude-rijndijk",
  "heenvliet",
  "heerjansdam",
  "heinenoord",
  "hellevoetsluis",
  "hendrik-ido-ambacht",
  "hillegom",
  "hoek van holland",
  "honselersdijk",
  "hoogblokland",
  "hoogmade",
  "hoogvliet rotterdam",
  "kaag",
  "katwijk",
  "kinderdijk",
  "klaaswaal",
  "koudekerk aan den rijn",
  "krimpen aan de lek",
  "krimpen aan den ijssel",
  "kwintsheul",
  "langerak",
  "leiderdorp",
  "leiden",
  "leidschendam",
  "leimuiden",
  "lekkerkerk",
  "lisse",
  "maasdam",
  "maasdijk",
  "maasland",
  "maassluis",
  "maasvlakte rotterdam",
  "middelharnis",
  "mijnsheerenland",
  "moerdrecht",
  "moerkapelle",
  "molenaarsgraaf",
  "monster",
  "moordrecht",
  "naaldwijk",
  "nieuw-beijerland",
  "nieuw-lekkerland",
  "nieuwe wetering",
  "nieuwerbrug aan den rijn",
  "nieuwerkerk aan den ijssel",
  "nieuwkoop",
  "nieuwveen",
  "noordeloos",
  "noorden",
  "noordwijk",
  "noordwijkerhout",
  "noordzee · voor scheveningen",
  "nootdorp",
  "numansdorp",
  "oegstgeest",
  "ooltgensplaat",
  "oostvoorne",
  "oud ade",
  "oud-alblas",
  "oud-beijerland",
  "oude wetering",
  "oude-tonge",
  "ouddorp",
  "ouderkerk aan den ijssel",
  "papendrecht",
  "pernis rotterdam",
  "piershil",
  "pijnacker",
  "poeldijk",
  "poortugaal",
  "puttershoek",
  "reeuwijk",
  "rhoon",
  "ridderkerk",
  "rijnsburg",
  "rijpwetering",
  "rijswijk",
  "rockanje",
  "roelofarendsveen",
  "rotterdam",
  "rozenburg",
  "'s-gravendeel",
  "'s-gravenzande",
  "sassenheim",
  "schelluinen",
  "scheveningen",
  "schiedam",
  "schipluiden",
  "schoonhoven",
  "sliedrecht",
  "sommelsdijk",
  "spijkenisse",
  "stellendam",
  "stolwijk",
  "streefkerk",
  "strijen",
  "strijensas",
  "ter aar",
  "tinte",
  "valkenburg",
  "vierpolders",
  "vlaardingen",
  "vondelingenplaat rotterdam",
  "voorburg",
  "voorhout",
  "voorschoten",
  "waalhaven",
  "waarder",
  "waddinxveen",
  "warmond",
  "wassenaar",
  "wateringen",
  "westmaas",
  "woerdense verlaat",
  "woubrugge",
  "zevenhoven",
  "zevenhuizen",
  "zoetermeer",
  "zoeterwoude",
  "zuid-beijerland",
  "zuid-holland",
  "zuidland",
  "zwammerdam",
  "zwijndrecht",
]);

/**
 * Known Dutch cities/villages outside Zuid-Holland (used for scope classification).
 */
const NETHERLANDS_OTHER_PLACES = new Set<string>([
  "aartswoud",
  "abbenes",
  "alkmaar",
  "almere",
  "amersfoort",
  "amstelveen",
  "amsterdam",
  "amsterdam-duivendrecht",
  "apeldoorn",
  "arnhem",
  "badhoevedorp",
  "benschop",
  "bilthoven",
  "boxtel",
  "breda",
  "broek op langedijk",
  "bruinisse",
  "bunnik",
  "castricum",
  "coevorden",
  "culemborg",
  "de meern",
  "den helder",
  "deventer",
  "dinxperlo",
  "ede",
  "eerbeek",
  "eindhoven",
  "enkhuizen",
  "enschede",
  "goes",
  "groenekan",
  "groningen",
  "haarlem",
  "heerenveen",
  "heel nederland",
  "heesch",
  "heijningen",
  "helmond",
  "hengelo",
  "hilversum",
  "hoofddorp",
  "ijmuiden",
  "klarenbeek",
  "klundert",
  "lelystad",
  "lijnden",
  "middelburg",
  "moerdijk",
  "molenhoek",
  "montfoort",
  "naarden",
  "nieuw-vennep",
  "nieuwdorp",
  "nieuwer ter aa",
  "nieuwleusen",
  "nijmegen",
  "noord-scharwoude",
  "oosterhout",
  "oss",
  "petten",
  "purmerend",
  "raamsdonksveer",
  "roermond",
  "roosendaal",
  "'s-heer arendskerke",
  "'s-hertogenbosch",
  "sas van gent",
  "schiphol",
  "sittard",
  "soesterberg",
  "steenwijk",
  "terheijden",
  "tilburg",
  "utrecht",
  "valkenswaard",
  "veenendaal",
  "veghel",
  "veldhoven",
  "velsen-noord",
  "venlo",
  "vianen",
  "vlissingen",
  "volendam",
  "wageningen",
  "werkendam",
  "wijk bij duurstede",
  "woerden",
  "yerseke",
  "zeist",
  "zierikzee",
  "zwolle",
]);

const OTHER_NL_PROVINCE_RE =
  /,\s*(?:north holland|noord-holland|noord holland|nh|utrecht|ut|gelderland|gld|overijssel|ov|noord-brabant|north brabant|noord brabant|brabant|nb|limburg|lb|zeeland|zld|flevoland|provincie flevoland|fl|friesland|fryslân|fr|groningen|gr|drenthe|dr|moerdijk|netherlands|the netherlands|nederland)\b/i;

const ZH_PROVINCE_RE = /,\s*(?:south holland|zuid-holland)\b/i;

/**
 * Normalizes any raw city/location string into a clean canonical city label:
 * - Strips postcodes ("2583Dz 'S-Gravenhage" -> "Den Haag")
 * - Strips parenthetical annotations & multi-office clauses
 * - Strips trailing province/state/country suffixes (", South Holland", ", North Holland", ", Texas")
 * - Merges aliases ("'S-Gravenhage" / "The Hague" -> "Den Haag", "Hook Of Holland" -> "Hoek van Holland", etc.)
 */
export const normalizeCityName = (city?: string | null): string => {
  if (!city) return "Onbekend";
  const trimmed = city.trim();
  if (!trimmed) return "Onbekend";

  // 1. Strip leading postcode prefixes ("2583Dz 'S-Gravenhage", "5223 Mb S-Hertogenbosch", "2361 Laxenburg")
  const withoutPostcode = trimmed
    .replace(/^\d{4}\s*[a-zA-Z]{2}\b[\s,;-]*/i, "")
    .replace(/^\d{4}\s+(?=[a-zA-Z])/, "")
    .trim();
  let work = withoutPostcode || trimmed;

  // 2. Keep primary location before multi-office semicolon or spaced slash ("Oud-Beijerland / Rotterdam")
  if (work.includes(";")) {
    work = work.split(";")[0].trim();
  }
  if (work.includes(" / ")) {
    work = work.split(" / ")[0].trim();
  }

  // 3. Remove trailing/inline parenthetical annotations like "(Westland)" or "(Corporate Hq)"
  work = work.replace(/\s*\([^)]*\)\s*/g, " ").replace(/\s+/g, " ").trim();

  // 4. Strip province/state/country suffix after comma (e.g. "Poeldijk, Zuid-Holland", "Houston, Texas", "Boxtel, -")
  if (work.includes(",")) {
    work = work.split(",")[0].trim();
  }

  // Strip trailing dashes or artifacts
  work = work.replace(/[\s,-]+$/, "").trim();

  if (!work) return "Onbekend";

  const lower = work.toLowerCase();

  // 5. Canonical aliases
  if (lower === "onbekend" || lower === "unknown") return "Onbekend";
  if (/^hengelo(?:\s+ov)?$/i.test(lower)) {
    return "Hengelo";
  }
  if (lower.includes("gravenhage") || lower === "the hague" || lower === "den haag") {
    return "Den Haag";
  }
  if (lower.includes("gravenzande")) return "'s-Gravenzande";
  if (lower.includes("gravendeel")) return "'s-Gravendeel";
  if (
    lower === "'s-hertogenbosch" ||
    lower === "s-hertogenbosch" ||
    lower === "’s-hertogenbosch" ||
    lower === "den bosch"
  ) {
    return "'s-Hertogenbosch";
  }
  if (lower === "hook of holland" || lower === "hoek van holland") {
    return "Hoek van Holland";
  }
  if (/^capelle(?:\s+(?:a\/d|aan\s+den)\s+ijssel)?$/i.test(lower)) {
    return "Capelle aan den IJssel";
  }
  if (/^krimpen\s+(?:a\/d|aan\s+den)\s+ijssel$/i.test(lower)) {
    return "Krimpen aan den IJssel";
  }
  if (/^nieuwerkerk\s+(?:a\/d|aan\s+den)\s+ijssel$/i.test(lower)) {
    return "Nieuwerkerk aan den IJssel";
  }
  if (/^ouderkerk\s+(?:a\/d|aan\s+den)\s+ijssel$/i.test(lower)) {
    return "Ouderkerk aan den IJssel";
  }
  if (/^alphen\s+(?:a\/d|aan\s+den)\s+rijn$/i.test(lower)) {
    return "Alphen aan den Rijn";
  }
  if (/^koudekerk\s+(?:a\/d|aan\s+den)\s+rijn$/i.test(lower)) {
    return "Koudekerk aan den Rijn";
  }
  if (/^nieuwerbrug\s+(?:a\/d|aan\s+den)\s+rijn$/i.test(lower)) {
    return "Nieuwerbrug aan den Rijn";
  }
  if (/^hazerswoude[\s-]+dorp$/i.test(lower)) {
    return "Hazerswoude-Dorp";
  }
  if (/^hazerswoude[\s-]+rijndijk$/i.test(lower)) {
    return "Hazerswoude-Rijndijk";
  }
  if (/^rijswijk(?:\s+zh)?$/i.test(lower)) {
    return "Rijswijk";
  }
  if (/^rotterdam[\s-]+botlek$|^botlek\s+rotterdam$/i.test(lower)) {
    return "Botlek Rotterdam";
  }
  if (/^hoogvliet(?:\s+rotterdam)?$/i.test(lower)) {
    return "Hoogvliet Rotterdam";
  }
  if (/^berkel(?:\s+en\s+rodenrijs)?$/i.test(lower)) {
    return "Berkel en Rodenrijs";
  }
  if (lower === "bleskensgraaf ca" || lower === "bleskensgraaf") {
    return "Bleskensgraaf";
  }
  if (lower === "nieuwdorp zld" || lower === "nieuwdorp") {
    return "Nieuwdorp";
  }
  if (lower === "ijmuiden") {
    return "IJmuiden";
  }
  if (lower === "dalem") {
    // Dalem belongs to municipality Gorinchem (Zuid-Holland)
    return "Dalem";
  }

  // 6. Clean Dutch title casing preserving particles and hyphenated compounds
  const lowercaseWords = new Set([
    "aan",
    "den",
    "der",
    "de",
    "het",
    "'t",
    "van",
    "en",
    "op",
    "in",
    "ter",
    "bij",
    "of",
    "voor",
    "am",
    "sur",
  ]);

  const titleCased = lower
    .split(/\s+/)
    .map((word, index) => {
      if (index > 0 && lowercaseWords.has(word)) return word;
      if (word.startsWith("'s-") && word.length > 3) {
        return `'s-${word.charAt(3).toUpperCase()}${word.slice(4)}`;
      }
      if (word.includes("-")) {
        return word
          .split("-")
          .map((seg, sIdx) => {
            if (sIdx > 0 && (seg === "en" || seg === "aan")) return seg;
            return seg ? seg.charAt(0).toUpperCase() + seg.slice(1) : "";
          })
          .join("-");
      }
      return word.charAt(0).toUpperCase() + word.slice(1);
    })
    .join(" ");

  return titleCased.replace(/\bIjssel\b/g, "IJssel").replace(/\bIjmuiden\b/g, "IJmuiden");
};

export const formatCityName = (city?: string | null): string => {
  if (!city) return "";
  const normalized = normalizeCityName(city);
  return normalized === "Onbekend" ? "" : normalized;
};

/** Foreign countries and cities that can appear in partner locations (everything else is treated as Dutch). */
const FOREIGN_LOCATION_RE =
  /\b(belgium|belgi[eë]|brussels|brussel|bruxelles|antwerp|antwerpen|leuven|gent|ghent|germany|duitsland|deutschland|berlin|munich|m[uü]nchen|t[uü]bingen|aachen|france|frankrijk|paris|parijs|united kingdom|uk|england|london|londen|oxford|cambridge|edinburgh|united states|usa|u\.s\.|san francisco|berkeley|new york|washington|boston|canada|toronto|montreal|switzerland|zwitserland|geneva|gen[eè]ve|z[uü]rich|luxembourg|luxemburg|denmark|copenhagen|sweden|stockholm|norway|oslo|finland|helsinki|spain|spanje|madrid|barcelona|italy|itali[eë]|rome|milan|austria|vienna|wenen|ireland|dublin|poland|warsaw|czech|prague|portugal|lisbon|israel|singapore|japan|tokyo|china|beijing|india|australia)\b/i;

/**
 * Classifies an organization's location string into the Netherlands (the map's home region) or international.
 */
/** City value used for organisations without a fixed location (national networks, online communities). */
export const NATIONWIDE_CITY = "Nationwide";
const NATIONWIDE_RE = /^(nationwide|landelijk|online|national|nationaal|netherlands|nederland)$/i;

export const classifyCityScope = (rawCity?: string | null): CityScope => {
  if (!rawCity || !rawCity.trim()) return "nederland";
  if (NATIONWIDE_RE.test(rawCity.trim())) return "landelijk";
  if (FOREIGN_LOCATION_RE.test(rawCity)) return "internationaal";
  return "nederland";
};

/**
 * Checks if an organization is shown in the bubble at sea instead of on the map:
 * nationwide organisations without a fixed location, or organisations outside the Netherlands.
 */
export const isExternalOrganization = (org?: Partial<Organization> | null): boolean => {
  if (!org) return false;
  const rawCity = org.location?.city || org.city;
  return classifyCityScope(rawCity) !== "nederland";
};

export interface OrganizationMetricsResult {
  networkCount: number;
  totalCount: number;
  isScraped: boolean;
}

export const getOrganizationMetrics = (
  org?: Partial<Organization> | null
): OrganizationMetricsResult => {
  if (!org) return { networkCount: 0, totalCount: 0, isScraped: false };
  const networkCount =
    Number(
      org.fteMin ??
        org.minFte ??
        org.min_fte ??
        org.fte_min ??
        org.datasetFte ??
        org.verifiedFte ??
        (Array.isArray(org.people) ? org.people.length : 0)
    ) || 0;
  const totalCount =
    Number(
      org.totalEmployees ??
        org.websiteFte ??
        org.fte_website ??
        org.fte ??
        org.fteTotal ??
        org.totalFte ??
        org.ftePrediction ??
        org.fteEnergyEstimate ??
        (networkCount > 0 ? networkCount : 0)
    ) || 0;
  const isScraped = Boolean(org.totalEmployees || org.fte_website || org.websiteFte || org.hasWebsiteFte);
  return { networkCount, totalCount, isScraped };
};
