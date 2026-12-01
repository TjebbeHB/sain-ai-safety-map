import type {
  EcosystemData,
  Organization,
  OrganizationPhase,
  OrganizationType,
  Person,
  Relationship,
  RelationshipType,
  SectorClass,
} from "../../types/ecosystem";

export interface StoredDatasetMeta {
  id: string;
  name: string;
  orgCount: number;
  peopleCount: number;
  relCount: number;
  createdAt: string;
  sourceType: "json" | "csv";
}

interface StoredDatasetRecord extends StoredDatasetMeta {
  data: EcosystemData;
}

const DB_NAME = "EIE_Datasets_Storage";
const DB_VERSION = 1;
const STORE_NAME = "datasets";
const ACTIVE_DATASET_KEY = "eie_active_dataset_id";

export const KNOWN_CITY_COORDS: Record<string, { lat: number; lng: number }> = {
  rotterdam: { lat: 51.9244, lng: 4.4777 },
  "den haag": { lat: 52.0705, lng: 4.3007 },
  "'s-gravenhage": { lat: 52.0705, lng: 4.3007 },
  sgravenhage: { lat: 52.0705, lng: 4.3007 },
  leiden: { lat: 52.1601, lng: 4.497 },
  delft: { lat: 52.0116, lng: 4.3571 },
  gouda: { lat: 52.0116, lng: 4.7105 },
  dordrecht: { lat: 51.8133, lng: 4.6901 },
  schiedam: { lat: 51.9199, lng: 4.3995 },
  alphen: { lat: 52.1292, lng: 4.6555 },
  "alphen aan den rijn": { lat: 52.1292, lng: 4.6555 },
  zoetermeer: { lat: 52.0607, lng: 4.494 },
  westland: { lat: 51.996, lng: 4.212 },
  naaldwijk: { lat: 51.9942, lng: 4.2089 },
  capelle: { lat: 51.9298, lng: 4.5775 },
  "capelle aan den ijssel": { lat: 51.9298, lng: 4.5775 },
  barendrecht: { lat: 51.8569, lng: 4.5342 },
  ridderkerk: { lat: 51.8703, lng: 4.5986 },
  katwijk: { lat: 52.2014, lng: 4.4147 },
  noordwijk: { lat: 52.2355, lng: 4.4447 },
  oegstgeest: { lat: 52.1819, lng: 4.4716 },
  vlaardingen: { lat: 51.9125, lng: 4.3419 },
  spijkenisse: { lat: 51.845, lng: 4.3297 },
  nissewaard: { lat: 51.845, lng: 4.3297 },
  gorinchem: { lat: 51.8306, lng: 4.9742 },
  rijswijk: { lat: 52.0363, lng: 4.325 },
  leidschendam: { lat: 52.0811, lng: 4.3944 },
  voorburg: { lat: 52.0744, lng: 4.3594 },
  wassenaar: { lat: 52.1453, lng: 4.4019 },
  pijnacker: { lat: 52.0183, lng: 4.4286 },
  lansingerland: { lat: 51.995, lng: 4.502 },
  bleiswijk: { lat: 52.0114, lng: 4.5322 },
  berkel: { lat: 51.9936, lng: 4.4783 },
  maassluis: { lat: 51.9233, lng: 4.2508 },
  hellevoetsluis: { lat: 51.8322, lng: 4.1328 },
  papendrecht: { lat: 51.8317, lng: 4.6875 },
  sliedrecht: { lat: 51.8225, lng: 4.7739 },
  zwijndrecht: { lat: 51.8175, lng: 4.6333 },
  "hendrik-ido-ambacht": { lat: 51.8444, lng: 4.6383 },
  hendrikidoambacht: { lat: 51.8444, lng: 4.6383 },
  waddinxveen: { lat: 52.045, lng: 4.6514 },
  bodegraven: { lat: 52.0822, lng: 4.7475 },
  voorschoten: { lat: 52.1264, lng: 4.4486 },
  warmond: { lat: 52.1978, lng: 4.5025 },
  lisse: { lat: 52.2597, lng: 4.5569 },
  hillegom: { lat: 52.2917, lng: 4.5819 },
  vlissingen: { lat: 51.4539, lng: 3.5709 },
  amsterdam: { lat: 52.3676, lng: 4.9041 },
  utrecht: { lat: 52.0907, lng: 5.1214 },
  eindhoven: { lat: 51.4416, lng: 5.4697 },
};

export function resolveCityCoordinates(cityName: string): { lat: number; lng: number } {
  const clean = (cityName || "").trim().toLowerCase();
  if (!clean) {
    return { lat: 51.9244, lng: 4.4777 };
  }
  if (KNOWN_CITY_COORDS[clean]) {
    return KNOWN_CITY_COORDS[clean];
  }
  for (const [key, coords] of Object.entries(KNOWN_CITY_COORDS)) {
    if (clean.includes(key) || (clean.length >= 3 && key.includes(clean))) {
      return coords;
    }
  }
  return { lat: 51.9244, lng: 4.4777 };
}

export function createEmptyEcosystemData(): EcosystemData {
  return {
    organizations: [],
    people: [],
    relationships: [],
    metadata: {
      generatedAt: new Date().toISOString(),
      sourceVersion: "empty-shell-v1",
      notes: "Lege huls — upload of selecteer een dataset om te starten.",
      currentOrganizationCount: 0,
      currentPeopleCount: 0,
      currentRelationshipCount: 0,
    },
  };
}

const VALID_ORG_TYPES: OrganizationType[] = [
  "corporate",
  "startup",
  "scaleup",
  "research",
  "government",
  "ngo",
  "cooperative",
];

const VALID_ORG_PHASES: OrganizationPhase[] = ["early", "growth", "mature", "public"];

const VALID_REL_TYPES: RelationshipType[] = [
  "collaboration",
  "subsidy_consortium",
  "spinoff",
  "shared_board",
  "co_publication",
  "career_move",
];

const VALID_SECTORS: SectorClass[] = ["fossil", "clean", "hybrid", "non-energy"];

export function validateAndNormalizeEcosystemData(rawData: unknown): EcosystemData {
  if (!rawData || typeof rawData !== "object") {
    throw new Error("Dataset moet een geldig JSON-object zijn.");
  }

  const candidate = rawData as Record<string, unknown>;
  if (!Array.isArray(candidate.organizations)) {
    throw new Error("Dataset mist een geldige 'organizations' lijst.");
  }

  const seenOrgIds = new Set<string>();
  const organizations: Organization[] = [];

  for (let i = 0; i < candidate.organizations.length; i++) {
    const rawOrg = candidate.organizations[i] as Record<string, any>;
    if (!rawOrg || typeof rawOrg !== "object") continue;

    let id = String(rawOrg.id || `org_${i + 1}`).trim();
    if (seenOrgIds.has(id)) {
      id = `${id}_${i + 1}`;
    }
    seenOrgIds.add(id);

    const name = String(rawOrg.name || rawOrg.canonicalName || `Organisatie ${i + 1}`).trim();
    const rawType = String(rawOrg.type || "corporate").toLowerCase();
    const type: OrganizationType =
      VALID_ORG_TYPES.find((t) => rawType.includes(t)) || "corporate";

    const rawPhase = String(rawOrg.phase || "mature").toLowerCase();
    const phase: OrganizationPhase =
      VALID_ORG_PHASES.find((p) => rawPhase.includes(p)) || "mature";

    const pillar = String(rawOrg.pillar || rawOrg.sector || "Algemeen").trim() || "Algemeen";

    const rawLoc = (rawOrg.location && typeof rawOrg.location === "object" ? rawOrg.location : {}) as Record<string, any>;
    const city = String(rawLoc.city || rawOrg.city || rawOrg.municipality || "Rotterdam").trim() || "Rotterdam";
    const fallbackCoords = resolveCityCoordinates(city);

    const parsedLat = Number(rawLoc.lat ?? rawOrg.lat);
    const parsedLng = Number(rawLoc.lng ?? rawOrg.lng ?? rawOrg.lon);

    const lat = Number.isFinite(parsedLat) && parsedLat >= 48 && parsedLat <= 56 ? parsedLat : fallbackCoords.lat;
    const lng = Number.isFinite(parsedLng) && parsedLng >= 1 && parsedLng <= 10 ? parsedLng : fallbackCoords.lng;

    const rawFteEst = Number(
      rawOrg.fteEnergyEstimate ??
        rawOrg.fteMin ??
        rawOrg.fte ??
        rawOrg.ftePrediction ??
        rawOrg.websiteFte ??
        10
    );
    const fteEnergyEstimate = Number.isFinite(rawFteEst) && rawFteEst >= 0 ? rawFteEst : 10;

    const rawFteMin = Number(rawOrg.fteMin ?? fteEnergyEstimate);
    const fteMin = Number.isFinite(rawFteMin) && rawFteMin >= 0 ? rawFteMin : fteEnergyEstimate;

    const rawFtePred = rawOrg.ftePrediction !== undefined && rawOrg.ftePrediction !== null
      ? Number(rawOrg.ftePrediction)
      : fteEnergyEstimate;
    const ftePrediction = Number.isFinite(rawFtePred) ? rawFtePred : fteEnergyEstimate;

    organizations.push({
      ...rawOrg,
      id,
      name,
      type,
      pillar,
      phase,
      location: { lat, lng, city },
      city: rawOrg.city || city,
      fteMin,
      ftePrediction,
      fteEnergyEstimate,
    } as Organization);
  }

  const rawPeople = Array.isArray(candidate.people) ? candidate.people : [];
  const seenPersonIds = new Set<string>();
  const people: Person[] = [];

  for (let i = 0; i < rawPeople.length; i++) {
    const rawPerson = rawPeople[i] as Record<string, any>;
    if (!rawPerson || typeof rawPerson !== "object") continue;

    const currentOrgId = String(rawPerson.currentOrgId || "").trim();
    if (!currentOrgId || !seenOrgIds.has(currentOrgId)) {
      continue;
    }

    let id = String(rawPerson.id || `person_${i + 1}`).trim();
    if (seenPersonIds.has(id)) {
      id = `${id}_${i + 1}`;
    }
    seenPersonIds.add(id);

    const name = String(rawPerson.name || `Professional ${i + 1}`).trim();
    const role = String(rawPerson.role || rawPerson.functionTitle || "Specialist").trim();
    const expertise = Array.isArray(rawPerson.expertise) && rawPerson.expertise.length > 0
      ? rawPerson.expertise.map((e: any) => String(e))
      : [];

    const rawHistory = Array.isArray(rawPerson.careerHistory) ? rawPerson.careerHistory : [];
    const careerHistory = rawHistory.length > 0
      ? rawHistory.map((step: any) => ({
          orgId: String(step?.orgId || currentOrgId),
          role: String(step?.role || role),
          fromYear: Number(step?.fromYear) || 2020,
          toYear: step?.toYear !== null && step?.toYear !== undefined ? Number(step.toYear) : null,
          sectorClass: VALID_SECTORS.includes(step?.sectorClass) ? step.sectorClass : "clean",
        }))
      : [
          {
            orgId: currentOrgId,
            role,
            fromYear: 2022,
            toYear: null,
            sectorClass: "clean" as SectorClass,
          },
        ];

    people.push({
      ...rawPerson,
      id,
      name,
      currentOrgId,
      role,
      expertise,
      careerHistory,
    } as Person);
  }

  const allEntityIds = new Set<string>([...seenOrgIds, ...seenPersonIds]);
  const rawRelationships = Array.isArray(candidate.relationships) ? candidate.relationships : [];
  const seenRelIds = new Set<string>();
  const relationships: Relationship[] = [];

  for (let i = 0; i < rawRelationships.length; i++) {
    const rawRel = rawRelationships[i] as Record<string, any>;
    if (!rawRel || typeof rawRel !== "object") continue;

    const sourceId = String(rawRel.sourceId || "").trim();
    const targetId = String(rawRel.targetId || "").trim();
    if (!sourceId || !targetId || !allEntityIds.has(sourceId) || !allEntityIds.has(targetId)) {
      continue;
    }

    let id = String(rawRel.id || `rel_${i + 1}`).trim();
    if (seenRelIds.has(id)) {
      id = `${id}_${i + 1}`;
    }
    seenRelIds.add(id);

    const rawType = String(rawRel.type || "collaboration").toLowerCase();
    const type: RelationshipType =
      VALID_REL_TYPES.find((t) => rawType.includes(t)) || "collaboration";

    const rawStrength = Number(rawRel.strength ?? 3);
    const strength = Number.isFinite(rawStrength) ? Math.min(10, Math.max(1, rawStrength)) : 3;

    relationships.push({
      ...rawRel,
      id,
      sourceId,
      targetId,
      type,
      strength,
    } as Relationship);
  }

  const rawMeta = (candidate.metadata && typeof candidate.metadata === "object" ? candidate.metadata : {}) as Record<string, any>;

  return {
    organizations,
    people,
    relationships,
    metadata: {
      ...rawMeta,
      generatedAt: String(rawMeta.generatedAt || new Date().toISOString()),
      sourceVersion: String(rawMeta.sourceVersion || "uploaded-dataset"),
      currentOrganizationCount: organizations.length,
      currentPeopleCount: people.length,
      currentRelationshipCount: relationships.length,
    },
  };
}

/**
 * Robust CSV/TSV parser that auto-detects ',', ';', or '\t' delimiters and handles quotes and CRLF.
 */
export function parseCSV(text: string): Record<string, string>[] {
  const firstLineEnd = text.indexOf("\n");
  const firstLine = firstLineEnd >= 0 ? text.slice(0, firstLineEnd) : text;
  const semicolonCount = (firstLine.match(/;/g) || []).length;
  const commaCount = (firstLine.match(/,/g) || []).length;
  const tabCount = (firstLine.match(/\t/g) || []).length;

  let delimiter = ",";
  if (tabCount > commaCount && tabCount > semicolonCount) {
    delimiter = "\t";
  } else if (semicolonCount > commaCount) {
    delimiter = ";";
  }

  const rows: string[][] = [];
  let currentRow: string[] = [];
  let currentField = "";
  let insideQuotes = false;

  for (let i = 0; i < text.length; i++) {
    const char = text[i];
    const nextChar = text[i + 1];

    if (char === '"') {
      if (insideQuotes && nextChar === '"') {
        currentField += '"';
        i++;
      } else {
        insideQuotes = !insideQuotes;
      }
    } else if (char === delimiter && !insideQuotes) {
      currentRow.push(currentField.trim());
      currentField = "";
    } else if ((char === "\r" || char === "\n") && !insideQuotes) {
      if (char === "\r" && nextChar === "\n") {
        i++;
      }
      currentRow.push(currentField.trim());
      if (currentRow.some((f) => f.length > 0)) {
        rows.push(currentRow);
      }
      currentRow = [];
      currentField = "";
    } else {
      currentField += char;
    }
  }

  if (currentField.length > 0 || currentRow.length > 0) {
    currentRow.push(currentField.trim());
    if (currentRow.some((f) => f.length > 0)) {
      rows.push(currentRow);
    }
  }

  if (rows.length < 2) return [];

  const headers = rows[0].map((h) => h.toLowerCase().replace(/[\s_-]+/g, ""));
  const result: Record<string, string>[] = [];

  for (let r = 1; r < rows.length; r++) {
    const row = rows[r];
    const obj: Record<string, string> = {};
    headers.forEach((h, idx) => {
      obj[h] = row[idx] ?? "";
    });
    result.push(obj);
  }

  return result;
}

/**
 * Parses an uploaded JSON or CSV/TSV file and converts it into valid EcosystemData.
 */
export async function parseDatasetFile(
  file: File
): Promise<{ name: string; data: EcosystemData; sourceType: "json" | "csv" }> {
  const fileName = file.name;
  const lowerName = fileName.toLowerCase();
  const isCSV = lowerName.endsWith(".csv") || lowerName.endsWith(".tsv") || lowerName.endsWith(".txt");
  const rawText = await file.text();

  const datasetName = fileName.replace(/\.[^/.]+$/, "").replace(/[-_]+/g, " ");

  if (isCSV) {
    const rows = parseCSV(rawText);
    if (rows.length === 0) {
      throw new Error("Het CSV-bestand bevat geen geldige rijen of kolommen.");
    }

    const organizations: Organization[] = rows.map((row, idx) => {
      const id = row.id || row.organizationid || row.orgid || row.kvk || `org_${idx + 1}`;
      const name =
        row.name ||
        row.companyname ||
        row.bedrijfsnaam ||
        row.organisatie ||
        row.company ||
        row.naam ||
        `Organisatie ${idx + 1}`;
      const pillar =
        row.pillar || row.sector || row.industrie || row.branche || row.pijler || "Algemeen";

      const rawType = (row.type || row.companytype || row.organisatietype || "corporate").toLowerCase();
      const type: OrganizationType =
        VALID_ORG_TYPES.find((t) => rawType.includes(t)) || "corporate";

      const rawPhase = (row.phase || row.fase || "mature").toLowerCase();
      const phase: OrganizationPhase =
        VALID_ORG_PHASES.find((p) => rawPhase.includes(p)) || "mature";

      const city =
        row.city || row.stad || row.gemeente || row.municipality || row.locatie || row.location || "Rotterdam";
      const coords = resolveCityCoordinates(city);

      const lat = parseFloat((row.lat || row.latitude || "").replace(",", ".")) || coords.lat;
      const lng = parseFloat((row.lng || row.longitude || row.lon || "").replace(",", ".")) || coords.lng;

      const fte = Math.max(
        0,
        parseInt(
          row.fteenergyestimate || row.ftemin || row.fte || row.employees || row.werknemers || "10",
          10
        ) || 10
      );

      return {
        id,
        name,
        type,
        pillar,
        phase,
        location: { lat, lng, city },
        city,
        fteMin: fte,
        ftePrediction: fte,
        fteEnergyEstimate: fte,
        description: row.description || row.omschrijving || undefined,
        website:
          row.website && row.website.startsWith("http")
            ? row.website
            : row.website
            ? `https://${row.website}`
            : undefined,
      };
    });

    const ecosystemData: EcosystemData = {
      organizations,
      people: [],
      relationships: [],
      metadata: {
        generatedAt: new Date().toISOString(),
        sourceVersion: `csv-import-${fileName}`,
        notes: `Geïmporteerd uit ${fileName} (${organizations.length} organisaties)`,
      },
    };

    return {
      name: datasetName,
      data: validateAndNormalizeEcosystemData(ecosystemData),
      sourceType: "csv",
    };
  }

  let parsed: any;
  try {
    parsed = JSON.parse(rawText);
  } catch (err) {
    throw new Error(`Het bestand '${fileName}' is geen geldig JSON-bestand: ${(err as Error).message}`);
  }

  if (parsed && typeof parsed === "object" && Array.isArray(parsed.organizations)) {
    const validated = validateAndNormalizeEcosystemData({
      organizations: parsed.organizations,
      people: Array.isArray(parsed.people) ? parsed.people : [],
      relationships: Array.isArray(parsed.relationships) ? parsed.relationships : [],
      metadata: parsed.metadata || {
        generatedAt: new Date().toISOString(),
        sourceVersion: `upload-${fileName}`,
      },
    });

    return {
      name: datasetName,
      data: validated,
      sourceType: "json",
    };
  }

  if (Array.isArray(parsed)) {
    const validated = validateAndNormalizeEcosystemData({
      organizations: parsed,
      people: [],
      relationships: [],
      metadata: {
        generatedAt: new Date().toISOString(),
        sourceVersion: `array-upload-${fileName}`,
      },
    });

    return {
      name: datasetName,
      data: validated,
      sourceType: "json",
    };
  }

  throw new Error(
    "Het JSON-bestand heeft niet de verwachte structuur. Zorg voor een JSON met een 'organizations' lijst of een array van organisaties."
  );
}

// ============================================================================
// IndexedDB & LocalStorage Persistence Helpers
// ============================================================================

function openDB(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    if (typeof indexedDB === "undefined") {
      reject(new Error("IndexedDB wordt niet ondersteund in deze omgeving"));
      return;
    }

    const request = indexedDB.open(DB_NAME, DB_VERSION);

    request.onupgradeneeded = (event) => {
      const db = (event.target as IDBOpenDBRequest).result;
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        db.createObjectStore(STORE_NAME, { keyPath: "id" });
      }
    };

    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error || new Error("Kon IndexedDB niet openen"));
  });
}

export async function listStoredDatasets(): Promise<StoredDatasetMeta[]> {
  try {
    const db = await openDB();
    return new Promise((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, "readonly");
      const store = tx.objectStore(STORE_NAME);
      const request = store.getAll();

      request.onsuccess = () => {
        const records = (request.result as StoredDatasetRecord[]) || [];
        const metadataList: StoredDatasetMeta[] = records.map((rec) => ({
          id: rec.id,
          name: rec.name,
          orgCount: rec.orgCount,
          peopleCount: rec.peopleCount,
          relCount: rec.relCount,
          createdAt: rec.createdAt,
          sourceType: rec.sourceType,
        }));
        metadataList.sort(
          (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
        );
        resolve(metadataList);
      };

      request.onerror = () => reject(request.error);
    });
  } catch (error) {
    console.warn("Kon datasets niet ophalen uit IndexedDB:", error);
    return [];
  }
}

export async function getStoredDataset(id: string): Promise<EcosystemData | null> {
  try {
    const db = await openDB();
    return new Promise((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, "readonly");
      const store = tx.objectStore(STORE_NAME);
      const request = store.get(id);

      request.onsuccess = () => {
        const rec = request.result as StoredDatasetRecord | undefined;
        resolve(rec ? validateAndNormalizeEcosystemData(rec.data) : null);
      };

      request.onerror = () => reject(request.error);
    });
  } catch (error) {
    console.error("Kon dataset niet ophalen uit IndexedDB:", error);
    return null;
  }
}

export async function saveDataset(
  name: string,
  data: EcosystemData,
  sourceType: "json" | "csv" = "json"
): Promise<StoredDatasetMeta> {
  const normalizedData = validateAndNormalizeEcosystemData(data);
  const db = await openDB();
  const id = `ds_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
  const meta: StoredDatasetMeta = {
    id,
    name: name.trim() || `Dataset ${new Date().toLocaleDateString()}`,
    orgCount: normalizedData.organizations.length,
    peopleCount: normalizedData.people.length,
    relCount: normalizedData.relationships.length,
    createdAt: new Date().toISOString(),
    sourceType,
  };

  const record: StoredDatasetRecord = {
    ...meta,
    data: normalizedData,
  };

  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, "readwrite");
    const store = tx.objectStore(STORE_NAME);
    const request = store.put(record);

    request.onsuccess = () => resolve(meta);
    request.onerror = () => reject(request.error);
  });
}

export async function deleteStoredDataset(id: string): Promise<void> {
  const db = await openDB();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, "readwrite");
    const store = tx.objectStore(STORE_NAME);
    const request = store.delete(id);

    request.onsuccess = () => {
      if (getActiveDatasetId() === id) {
        setActiveDatasetId(null);
      }
      resolve();
    };

    request.onerror = () => reject(request.error);
  });
}

export function getActiveDatasetId(): string | null {
  try {
    return sessionStorage.getItem(ACTIVE_DATASET_KEY);
  } catch {
    return null;
  }
}

export function setActiveDatasetId(id: string | null): void {
  try {
    if (id) {
      sessionStorage.setItem(ACTIVE_DATASET_KEY, id);
    } else {
      sessionStorage.removeItem(ACTIVE_DATASET_KEY);
    }
  } catch {
    // ignore storage errors
  }
}
