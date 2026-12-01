import React, { useState, useEffect } from "react";
import type { EcosystemData } from "../../types/ecosystem";
import {
  listStoredDatasets,
  getStoredDataset,
  saveDataset,
  deleteStoredDataset,
  parseDatasetFile,
  validateAndNormalizeEcosystemData,
  type StoredDatasetMeta,
} from "../../lib/parsers/datasetParser";
import { FileDropzone } from "./FileDropzone";

export interface DatasetUploadModalProps {
  isOpen: boolean;
  onClose: () => void;
  activeDatasetId: string | null;
  activeDatasetName: string;
  onSelectDataset: (id: string | null, data: EcosystemData | null, name: string) => void;
}

const DEMO_DATASETS = [
  {
    name: "LSH Zuid-Holland (Integraal)",
    url: "/data/fictieve_ecosystem_data.json",
    meta: "375 orgs · 1120 professionals · 980 relaties",
    tag: "Volledig LSH",
    tagColor: "bg-teal-100 text-teal-800 dark:bg-teal-900/60 dark:text-teal-200",
  },
  {
    name: "Biotech & Bio-Farma",
    url: "/data/fictieve_dataset_biotech_pharma.json",
    meta: "350 orgs · 1050 professionals · 900 relaties",
    tag: "Biotech",
    tagColor: "bg-blue-100 text-blue-800 dark:bg-blue-900/60 dark:text-blue-200",
  },
  {
    name: "MedTech, Robotica & AI",
    url: "/data/fictieve_dataset_medtech_ai_health.json",
    meta: "365 orgs · 1090 professionals · 930 relaties",
    tag: "MedTech & AI",
    tagColor: "bg-purple-100 text-purple-800 dark:bg-purple-900/60 dark:text-purple-200",
  },
  {
    name: "Digital Health & E-Care",
    url: "/data/fictieve_dataset_digital_health_ai.json",
    meta: "340 orgs · 1020 professionals · 880 relaties",
    tag: "Digital Health",
    tagColor: "bg-pink-100 text-pink-800 dark:bg-pink-900/60 dark:text-pink-200",
  },
  {
    name: "Regeneratieve Geneeskunde",
    url: "/data/fictieve_dataset_regeneratieve_geneeskunde.json",
    meta: "330 orgs · 990 professionals · 850 relaties",
    tag: "Regeneratief",
    tagColor: "bg-amber-100 text-amber-800 dark:bg-amber-900/60 dark:text-amber-200",
  },
  {
    name: "Energietransitie Zuid-Holland",
    url: "/data/ecosystem.json",
    meta: "Volledig EIE Ecosysteem Zuid-Holland",
    tag: "PZH Energie",
    tagColor: "bg-rose-100 text-rose-800 dark:bg-rose-900/60 dark:text-rose-200",
  },
];

export const DatasetUploadModal: React.FC<DatasetUploadModalProps> = ({
  isOpen,
  onClose,
  activeDatasetId,
  activeDatasetName,
  onSelectDataset,
}) => {
  const [datasets, setDatasets] = useState<StoredDatasetMeta[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [customName, setCustomName] = useState("");
  const [parsedPreview, setParsedPreview] = useState<{
    data: EcosystemData;
    sourceType: "json" | "csv";
  } | null>(null);
  const [isParsing, setIsParsing] = useState(false);

  const loadDatasets = async () => {
    try {
      setIsLoading(true);
      const list = await listStoredDatasets();
      setDatasets(list);
    } catch (err) {
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    if (isOpen) {
      void loadDatasets();
      setErrorMessage(null);
      setSuccessMessage(null);
      setSelectedFile(null);
      setParsedPreview(null);
      setCustomName("");
    }
  }, [isOpen]);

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

  const handleFileChange = async (file: File) => {
    setSelectedFile(file);
    setErrorMessage(null);
    setSuccessMessage(null);
    setIsParsing(true);

    try {
      const result = await parseDatasetFile(file);
      setCustomName(result.name);
      setParsedPreview({
        data: result.data,
        sourceType: result.sourceType,
      });
    } catch (err) {
      setErrorMessage((err as Error).message);
      setParsedPreview(null);
    } finally {
      setIsParsing(false);
    }
  };

  const handleSaveAndActivate = async () => {
    if (!parsedPreview) return;
    setIsLoading(true);
    setErrorMessage(null);

    try {
      const meta = await saveDataset(customName, parsedPreview.data, parsedPreview.sourceType);
      await loadDatasets();
      onSelectDataset(meta.id, parsedPreview.data, meta.name);
      setSuccessMessage(`Dataset '${meta.name}' succesvol opgeslagen en geactiveerd!`);
      setSelectedFile(null);
      setParsedPreview(null);
      setCustomName("");
      setTimeout(() => {
        onClose();
      }, 650);
    } catch (err) {
      setErrorMessage(`Fout bij opslaan: ${(err as Error).message}`);
    } finally {
      setIsLoading(false);
    }
  };

  const handleActivateDataset = async (meta: StoredDatasetMeta) => {
    setIsLoading(true);
    setErrorMessage(null);
    try {
      const data = await getStoredDataset(meta.id);
      if (data) {
        onSelectDataset(meta.id, data, meta.name);
        setSuccessMessage(`Dataset '${meta.name}' is nu actief.`);
        setTimeout(() => {
          onClose();
        }, 450);
      } else {
        setErrorMessage("Kon de gekozen dataset niet inladen.");
      }
    } catch (err) {
      setErrorMessage((err as Error).message);
    } finally {
      setIsLoading(false);
    }
  };

  const handleDelete = async (id: string, name: string) => {
    if (window.confirm(`Weet je zeker dat je dataset '${name}' wilt verwijderen?`)) {
      try {
        await deleteStoredDataset(id);
        if (activeDatasetId === id) {
          onSelectDataset(null, null, "Geen dataset (Leeg)");
        }
        await loadDatasets();
      } catch (err) {
        setErrorMessage(`Kon dataset niet verwijderen: ${(err as Error).message}`);
      }
    }
  };

  const handleClearToEmpty = () => {
    onSelectDataset(null, null, "Geen dataset (Leeg)");
    setSuccessMessage("Dashboard geleegd naar lege schaalbare huls.");
    setTimeout(() => {
      onClose();
    }, 450);
  };

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-[2000] flex items-center justify-center bg-slate-900/25 dark:bg-black/60 backdrop-blur-[6px] p-4 animate-in fade-in duration-200"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="flex max-h-[90vh] w-full max-w-2xl flex-col rounded-[24px] bg-white/[0.97] dark:bg-[#181a21]/[0.97] border border-black/[0.08] dark:border-white/[0.12] shadow-2xl overflow-hidden font-ui animate-in fade-in zoom-in-95 duration-200 ease-apple">
        {/* Top PZH Spectrum Hairline */}
        <div className="h-[3px] w-full gradient-spectrum shrink-0" />

        {/* Modal Header */}
        <div className="flex items-center justify-between border-b border-black/[0.07] dark:border-white/10 px-6 py-4 bg-white/90 dark:bg-[#1e212b]/90">
          <div className="flex items-center gap-3">
            <span className="flex h-9 w-9 items-center justify-center rounded-full bg-gradient-to-r from-[#ff6025] to-[#ff8a5c] text-white shadow-xs shrink-0">
              <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path
                  d="M4 7v10c0 2 1.5 3 3.5 3h9c2 0 3.5-1 3.5-3V7M4 7c0-2 1.5-3 3.5-3h9c2 0 3.5 1 3.5 3M4 7h16m-5 4h5m-5 4h5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth="2"
                />
              </svg>
            </span>
            <div>
              <h2 className="text-base font-bold text-slate-900 dark:text-white leading-tight">
                Datasetbeheer & Eigen Data Uploaden
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Upload een dataset (.json of .csv) of wissel tussen opgeslagen ecosystemen
              </p>
            </div>
          </div>
          <button
            aria-label="Sluiten"
            className="flex h-8 w-8 items-center justify-center rounded-full bg-black/[0.05] hover:bg-black/10 dark:bg-white/[0.08] dark:hover:bg-white/[0.16] text-slate-600 dark:text-slate-200 transition-colors duration-200 ease-apple cursor-pointer"
            onClick={onClose}
            type="button"
          >
            ✕
          </button>
        </div>

        {/* Modal Body */}
        <div className="flex-1 overflow-y-auto p-6 space-y-6 bg-[#f5f6fa] dark:bg-[#12141a]">
          {errorMessage && (
            <div className="rounded-xl border border-rose-200 bg-rose-50 p-3.5 text-xs text-rose-800 dark:border-rose-900/60 dark:bg-rose-950/40 dark:text-rose-300">
              <span className="font-bold">Let op: </span>
              {errorMessage}
            </div>
          )}
          {successMessage && (
            <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-3.5 text-xs text-emerald-800 dark:border-emerald-900/60 dark:bg-emerald-950/40 dark:text-emerald-300">
              <span className="font-bold">Succes: </span>
              {successMessage}
            </div>
          )}

          {/* Section 1: Nieuw bestand uploaden */}
          <section className="rounded-2xl bg-white dark:bg-[#1c1f28] border border-slate-200/80 dark:border-white/[0.09] shadow-xs p-4">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-200 flex items-center gap-2">
              <span>Nieuwe Dataset Uploaden</span>
              <span className="rounded-full bg-sky-100 text-sky-800 dark:bg-sky-950 dark:text-sky-300 px-2.5 py-0.5 text-[10px] font-bold">
                .JSON of .CSV
              </span>
            </h3>

            <FileDropzone
              hasValidPreview={Boolean(parsedPreview)}
              isParsing={isParsing}
              onFileSelect={(file) => void handleFileChange(file)}
              selectedFile={selectedFile}
            />

            {/* Preview & Save Form */}
            {parsedPreview && (
              <div className="mt-4 space-y-3 rounded-xl border border-emerald-500/35 bg-emerald-50/40 dark:bg-emerald-950/20 p-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-1.5 text-xs font-bold text-emerald-700 dark:text-emerald-400">
                    <span className="flex h-4 w-4 items-center justify-center rounded-full bg-emerald-500 text-white text-[10px]">
                      ✓
                    </span>
                    <span>Bestand succesvol gevalideerd</span>
                  </div>
                  <div className="flex items-center gap-2 text-[11px] text-slate-500 dark:text-slate-400">
                    <span className="font-semibold text-slate-900 dark:text-white">
                      {parsedPreview.data.organizations.length.toLocaleString()}
                    </span>{" "}
                    organisaties ·{" "}
                    <span className="font-semibold text-slate-900 dark:text-white">
                      {parsedPreview.data.people.length.toLocaleString()}
                    </span>{" "}
                    professionals ·{" "}
                    <span className="font-semibold text-slate-900 dark:text-white">
                      {parsedPreview.data.relationships.length.toLocaleString()}
                    </span>{" "}
                    relaties
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
                    Naam van deze dataset in het dashboard:
                  </label>
                  <input
                    className="mt-1.5 w-full rounded-xl border border-slate-300/80 dark:border-white/[0.12] bg-white dark:bg-[#1c1f28] px-3.5 py-2 text-xs text-slate-900 dark:text-white focus:border-[#021c4d] dark:focus:border-sain-glow focus:outline-none focus:ring-2 focus:ring-[#021c4d]/15 transition-[border-color,box-shadow] duration-200 ease-apple"
                    onChange={(e) => setCustomName(e.target.value)}
                    placeholder="bijv. Ecosysteem Zuid-Holland 2026"
                    type="text"
                    value={customName}
                  />
                </div>

                <div className="flex justify-end pt-1">
                  <button
                    className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-[#ff6025] to-[#ff8a5c] px-5 py-2 text-xs font-bold text-white shadow-sm hover:opacity-95 transition-[opacity,transform] duration-200 ease-apple cursor-pointer active:scale-[0.98]"
                    disabled={isLoading}
                    onClick={() => void handleSaveAndActivate()}
                    type="button"
                  >
                    <span>Dataset Toevoegen & Activeren</span>
                    <span>→</span>
                  </button>
                </div>
              </div>
            )}
          </section>

          {/* Section 2: Opgeslagen Datasets in Browser */}
          <section className="space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300">
                Opgeslagen Datasets ({datasets.length})
              </h3>
              {(activeDatasetId || activeDatasetName !== "Geen dataset (Leeg)") && (
                <button
                  className="rounded-xl bg-white hover:bg-rose-50 dark:bg-[#1c1f28] dark:hover:bg-rose-950/40 border border-slate-200/80 dark:border-white/[0.09] px-3 py-1.5 text-xs font-semibold text-slate-600 hover:text-[#ff6025] dark:text-slate-300 dark:hover:text-rose-400 transition-colors duration-200 ease-apple cursor-pointer"
                  onClick={handleClearToEmpty}
                  type="button"
                >
                  Dashboard leegmaken
                </button>
              )}
            </div>

            {datasets.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-slate-300/80 dark:border-white/[0.12] bg-white/60 dark:bg-[#1c1f28]/60 p-5 text-center text-xs text-slate-500 dark:text-slate-400">
                Nog geen datasets opgeslagen in deze browser. Upload een bestand hierboven of kies een 1-klik dataset hieronder.
              </div>
            ) : (
              <div className="space-y-2">
                {datasets.map((meta) => {
                  const isActive = meta.id === activeDatasetId;
                  return (
                    <div
                      className={`flex items-center justify-between gap-3 rounded-2xl border p-3.5 transition-[border-color,background-color] duration-200 ease-apple ${
                        isActive
                          ? "border-[#ff6025]/50 bg-rose-50/40 dark:border-[#ff6025]/50 dark:bg-[#1c1f28]"
                          : "border-slate-200/80 bg-white hover:border-slate-300 dark:border-white/[0.09] dark:bg-[#1c1f28] dark:hover:border-white/[0.16]"
                      }`}
                      key={meta.id}
                    >
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-2">
                          <span className="text-xs font-bold text-slate-900 dark:text-white truncate">
                            {meta.name}
                          </span>
                          {isActive && (
                            <span className="rounded-full bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300 px-2.5 py-0.5 text-[10px] font-bold">
                              Actief
                            </span>
                          )}
                          <span className="rounded-full bg-slate-100 text-slate-600 dark:bg-white/10 dark:text-slate-300 px-2 py-0.5 text-[9px] uppercase font-bold">
                            {meta.sourceType}
                          </span>
                        </div>
                        <div className="mt-1 flex items-center gap-2 text-[11px] text-slate-500 dark:text-slate-400">
                          <span>{meta.orgCount.toLocaleString()} organisaties</span>
                          <span>•</span>
                          <span>{meta.peopleCount.toLocaleString()} professionals</span>
                          <span>•</span>
                          <span>{meta.relCount.toLocaleString()} relaties</span>
                        </div>
                      </div>

                      <div className="flex items-center gap-2 shrink-0">
                        {!isActive ? (
                          <button
                            className="rounded-xl border border-slate-300 dark:border-white/[0.12] bg-white dark:bg-[#252936] px-3.5 py-1.5 text-xs font-bold text-slate-700 dark:text-slate-200 hover:border-[#021c4d] hover:text-[#021c4d] dark:hover:border-sain-glow dark:hover:text-sain-glow transition-colors duration-200 ease-apple cursor-pointer"
                            disabled={isLoading}
                            onClick={() => void handleActivateDataset(meta)}
                            type="button"
                          >
                            Activeren
                          </button>
                        ) : (
                          <span className="text-xs font-semibold text-emerald-600 dark:text-emerald-400 px-2 py-1">
                            Geactiveerd
                          </span>
                        )}
                        <button
                          className="flex h-8 w-8 items-center justify-center rounded-full text-slate-400 hover:bg-rose-50 hover:text-rose-600 dark:hover:bg-rose-950/40 dark:hover:text-rose-400 transition-colors duration-200 ease-apple cursor-pointer"
                          disabled={isLoading}
                          onClick={() => void handleDelete(meta.id, meta.name)}
                          title="Dataset verwijderen"
                          type="button"
                        >
                          <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path
                              d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              strokeWidth="2"
                            />
                          </svg>
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </section>

          {/* Section 3: 1-Klik Voorbeeld Datasets */}
          <section className="rounded-2xl bg-white dark:bg-[#1c1f28] border border-slate-200/80 dark:border-white/[0.09] shadow-xs p-4 space-y-3">
            <div className="flex items-center justify-between">
              <h4 className="text-xs font-bold text-slate-800 dark:text-slate-200 flex items-center gap-1.5">
                <span>Direct Inladen: Voorgeïnstalleerde Datasets (1-klik)</span>
              </h4>
              <span className="text-[10px] text-slate-500 dark:text-slate-400 font-semibold">
                Direct testen in deze schaalbare huls
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {DEMO_DATASETS.map((demo) => {
                const isCurrentActive = activeDatasetName === demo.name;
                return (
                  <div
                    className="flex flex-col justify-between rounded-xl border border-slate-200/70 dark:border-white/[0.08] bg-[#f8f9fc] dark:bg-white/[0.04] p-3"
                    key={demo.url}
                  >
                    <div>
                      <div className="flex items-center justify-between gap-1 mb-1">
                        <span className="font-bold text-xs text-slate-800 dark:text-slate-100 truncate">
                          {demo.name}
                        </span>
                        <span className={`text-[9px] font-bold px-2 py-0.5 rounded-full ${demo.tagColor} shrink-0`}>
                          {demo.tag}
                        </span>
                      </div>
                      <p className="text-[10px] text-slate-500 dark:text-slate-400">{demo.meta}</p>
                    </div>

                    <div className="mt-2.5 pt-2 border-t border-slate-200/70 dark:border-white/[0.08] flex items-center justify-between">
                      <span className="text-[10px] text-slate-400 font-mono truncate max-w-[140px]">
                        {demo.url.split("/").pop()}
                      </span>
                      <button
                        className={`text-[11px] font-bold px-3 py-1 rounded-xl transition-[background-color,opacity,transform] duration-200 ease-apple cursor-pointer shadow-2xs ${
                          isCurrentActive
                            ? "bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300 pointer-events-none"
                            : "bg-[#021c4d] hover:bg-[#03173d] text-white dark:bg-sain-glow dark:text-[#021c4d] dark:hover:bg-[#ffb38f] active:scale-[0.98]"
                        }`}
                        disabled={isLoading}
                        onClick={async () => {
                          setIsLoading(true);
                          setErrorMessage(null);
                          try {
                            const res = await fetch(demo.url);
                            if (!res.ok) throw new Error(`HTTP ${res.status}`);
                            const rawData = await res.json();
                            const normalized = validateAndNormalizeEcosystemData(rawData);
                            const meta = await saveDataset(demo.name, normalized, "json");
                            await loadDatasets();
                            onSelectDataset(meta.id, normalized, meta.name);
                            setSuccessMessage(`Dataset '${demo.name}' succesvol geladen en geactiveerd!`);
                            setTimeout(() => {
                              onClose();
                            }, 450);
                          } catch (e) {
                            setErrorMessage(`Fout bij laden dataset: ${(e as Error).message}`);
                          } finally {
                            setIsLoading(false);
                          }
                        }}
                        type="button"
                      >
                        {isCurrentActive ? "Actief ✓" : "1-Klik Inladen →"}
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </section>
        </div>

        {/* Modal Footer */}
        <div className="flex items-center justify-between border-t border-black/[0.06] dark:border-white/10 px-6 py-3.5 bg-[#f8f9fc] dark:bg-[#14161d]">
          <div className="text-xs text-slate-500 dark:text-slate-400">
            Actieve dataset:{" "}
            <span className="font-bold text-slate-800 dark:text-slate-100">{activeDatasetName}</span>
          </div>
          <button
            className="rounded-xl border border-slate-300 dark:border-white/[0.12] bg-white dark:bg-[#1c1f28] px-5 py-1.5 text-xs font-bold text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-[#252936] transition-colors duration-200 ease-apple cursor-pointer"
            onClick={onClose}
            type="button"
          >
            Sluiten
          </button>
        </div>
      </div>
    </div>
  );
};
