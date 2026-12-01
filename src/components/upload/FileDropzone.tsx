import React, { useRef, useState } from "react";

export interface FileDropzoneProps {
  selectedFile: File | null;
  isParsing: boolean;
  hasValidPreview: boolean;
  onFileSelect: (file: File) => void;
  accept?: string;
}

export const FileDropzone: React.FC<FileDropzoneProps> = ({
  selectedFile,
  isParsing,
  hasValidPreview,
  onFileSelect,
  accept = ".json,.csv,.tsv",
}) => {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [isDragging, setIsDragging] = useState(false);

  const handleDragOver = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    if (!isDragging) setIsDragging(true);
  };

  const handleDragLeave = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
  };

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
    const file = e.dataTransfer.files?.[0];
    if (file) {
      onFileSelect(file);
    }
  };

  return (
    <div
      className={`mt-3 flex flex-col items-center justify-center rounded-2xl border-2 border-dashed p-6 text-center transition-[border-color,background-color,transform] duration-250 ease-apple cursor-pointer select-none ${
        hasValidPreview
          ? "border-emerald-500/60 bg-emerald-50/50 dark:border-emerald-500/40 dark:bg-emerald-950/20"
          : isDragging
          ? "border-[#ff6025] bg-rose-50/40 dark:border-[#ff6025] dark:bg-[#ff6025]/10 scale-[1.01]"
          : "border-slate-300 hover:border-[#021c4d] bg-[#f8f9fc] hover:bg-white dark:border-white/15 dark:bg-[#181a21]/80 dark:hover:bg-[#222530] dark:hover:border-white/30"
      }`}
      onClick={() => fileInputRef.current?.click()}
      onDragLeave={handleDragLeave}
      onDragOver={handleDragOver}
      onDrop={handleDrop}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          fileInputRef.current?.click();
        }
      }}
    >
      <input
        accept={accept}
        className="hidden"
        onChange={(e) => {
          const file = e.target.files?.[0];
          if (file) {
            onFileSelect(file);
          }
        }}
        ref={fileInputRef}
        type="file"
      />

      <div className="mb-2.5 flex h-11 w-11 items-center justify-center rounded-full bg-slate-100 dark:bg-[#25272e] text-slate-600 dark:text-slate-300 border border-black/5 dark:border-white/10 shadow-2xs transition-colors duration-250 ease-apple">
        <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path
            d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12"
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth="1.8"
          />
        </svg>
      </div>

      {isParsing ? (
        <p className="text-xs font-semibold text-slate-600 dark:text-slate-300 animate-pulse">
          Bezig met lezen en valideren van bestand...
        </p>
      ) : selectedFile ? (
        <div>
          <p className="text-xs font-bold text-slate-900 dark:text-white">
            Geselecteerd: {selectedFile.name} ({Math.max(1, Math.round(selectedFile.size / 1024))} KB)
          </p>
          <p className="mt-1 inline-flex items-center rounded-full bg-slate-100 dark:bg-[#25272e] px-3 py-0.5 text-[11px] font-medium text-slate-600 dark:text-slate-300">
            Klik of sleep om een ander bestand te kiezen
          </p>
        </div>
      ) : (
        <div>
          <p className="text-xs font-bold text-slate-800 dark:text-slate-100">
            Klik om een bestand te kiezen of sleep het hierheen
          </p>
          <p className="mt-1 text-[11px] text-slate-500 dark:text-slate-400">
            Ondersteunt <span className="font-semibold">.JSON</span> (EcosystemData) en{" "}
            <span className="font-semibold">.CSV / .TSV</span> (organisaties met steden, sectoren & coördinaten)
          </p>
        </div>
      )}
    </div>
  );
};
