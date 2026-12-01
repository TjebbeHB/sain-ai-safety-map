import { useCallback, useEffect, useState } from "react";
import type { EcosystemData } from "../types/ecosystem";
import { dataUrl } from "../lib/publicEdition";
import {
  createEmptyEcosystemData,
  getActiveDatasetId,
  getStoredDataset,
  listStoredDatasets,
  parseDatasetFile,
  saveDataset,
  setActiveDatasetId,
} from "../lib/parsers/datasetParser";

export type AppMode = "sain" | "upload";

const DATASET_REVISION = "2026-12-01-sain-v1";

export function getAppMode(): AppMode {
  const raw = import.meta.env.VITE_APP_MODE;
  return raw === "upload" ? "upload" : "sain";
}

export function useEcosystemData(dataFile: string = dataUrl("ecosystem.json")) {
  const appMode = getAppMode();
  const isUploadMode = appMode === "upload";

  const [data, setData] = useState<EcosystemData | null>(() =>
    isUploadMode ? createEmptyEcosystemData() : null
  );
  const [isLoading, setIsLoading] = useState<boolean>(!isUploadMode);
  const [error, setError] = useState<string | null>(null);
  const [activeDatasetId, setActiveDatasetIdState] = useState<string | null>(null);
  const [activeDatasetName, setActiveDatasetName] = useState<string>(
    isUploadMode ? "No dataset (empty)" : "AI safety in the Netherlands"
  );

  useEffect(() => {
    let isMounted = true;

    if (isUploadMode) {
      // In 'upload' mode: start met een lege dataset (tenzij in huidige tab-sessie al een bestand is gekozen)
      const restoreSessionDataset = async () => {
        try {
          const savedId = getActiveDatasetId();
          if (savedId) {
            const stored = await getStoredDataset(savedId);
            if (stored && isMounted) {
              const list = await listStoredDatasets();
              const meta = list.find((d) => d.id === savedId);
              setData(stored);
              setActiveDatasetIdState(savedId);
              setActiveDatasetName(meta?.name || "Geüploade dataset");
              setIsLoading(false);
              return;
            }
          }
        } catch (err) {
          console.warn("Kon sessiedataset niet herstellen:", err);
        }
        if (isMounted) {
          setData(createEmptyEcosystemData());
          setActiveDatasetIdState(null);
          setActiveDatasetName("Geen dataset (Leeg)");
          setIsLoading(false);
        }
      };

      void restoreSessionDataset();
      return () => {
        isMounted = false;
      };
    }

    // Mode "sain" (default): laad vaste dataset via public/data/ecosystem.json (versie-gebaseerd gecached)
    setIsLoading(true);
    setError(null);
    const abortController = new AbortController();

    const fetchUrl = dataFile.includes("?")
      ? `${dataFile}&_rev=${DATASET_REVISION}`
      : `${dataFile}?_rev=${DATASET_REVISION}`;
    fetch(fetchUrl, { signal: abortController.signal })
      .then((res) => {
        if (!res.ok) {
          throw new Error(`Failed to load ecosystem data: HTTP ${res.status}`);
        }
        return res.json();
      })
      .then((jsonData: EcosystemData) => {
        if (isMounted) {
          setData(jsonData);
          setIsLoading(false);
        }
      })
      .catch((err: Error) => {
        if (isMounted && err.name !== "AbortError") {
          setError(err.message || "Failed to load dataset");
          setIsLoading(false);
        }
      });

    return () => {
      isMounted = false;
      abortController.abort();
    };
  }, [dataFile, isUploadMode, DATASET_REVISION]);

  const selectDataset = useCallback(
    (id: string | null, nextData: EcosystemData | null, name: string) => {
      setActiveDatasetId(id);
      setActiveDatasetIdState(id);
      setActiveDatasetName(name);
      setData(nextData || createEmptyEcosystemData());
      setError(null);
    },
    []
  );

  const uploadFileDirectly = useCallback(async (file: File) => {
    const parsed = await parseDatasetFile(file);
    const meta = await saveDataset(parsed.name, parsed.data, parsed.sourceType);
    setActiveDatasetId(meta.id);
    setActiveDatasetIdState(meta.id);
    setActiveDatasetName(meta.name);
    setData(parsed.data);
    setError(null);
    return meta;
  }, []);

  return {
    data,
    isLoading,
    error,
    appMode,
    isUploadMode,
    activeDatasetId,
    activeDatasetName,
    selectDataset,
    uploadFileDirectly,
  };
}
