import React from "react";
import {
  MoonBoldIcon,
  SunBoldIcon,
} from "../icons";
import type { EcosystemData, Organization, Person } from "../../types/ecosystem";
import { GlobalSearchBar } from "./GlobalSearchBar";
import { useTranslation } from "../../lib/i18n";
import { ViewToggle, type AppView } from "./ViewToggle";
import { SainLogo } from "./SainLogo";
import { LanguageSwitcher } from "./LanguageSwitcher";

interface HeaderProps {
  activeView: AppView;
  onViewChange: (view: AppView) => void;
  data: EcosystemData | null;
  onSelectOrganization: (org: Organization) => void;
  onSelectPerson?: (person: Person, org: Organization) => void;
  theme: "light" | "dark";
  onToggleTheme: () => void;
  isUploadMode?: boolean;
  onOpenDatasetModal?: () => void;
  activeDatasetName?: string;
  activeDatasetOrgsCount?: number;
}

export const Header: React.FC<HeaderProps> = React.memo(({
  activeView,
  onViewChange,
  data,
  onSelectOrganization,
  onSelectPerson,
  theme,
  onToggleTheme,
  isUploadMode = false,
  onOpenDatasetModal,
  activeDatasetName,
  activeDatasetOrgsCount = 0,
}) => {
  const { t } = useTranslation();
  const datasetName = activeDatasetName || t("noDataset");

  const handleLogoClick = (e: React.MouseEvent) => {
    e.preventDefault();
    if (isUploadMode && onOpenDatasetModal) {
      onOpenDatasetModal();
      return;
    }
    // Verwijder eventuele hash of query params uit de URL zonder lelijke reload
    window.history.replaceState(null, "", window.location.pathname);
    // Reset applicatiestate via de globale reset handler of herlaad schoon naar begin
    window.location.href = window.location.pathname;
  };

  return (
    <header className="relative z-[1000] px-3 sm:px-6 py-2.5 liquid-glass-bar border-b transition-colors font-ui antialiased">
      <div className="flex items-center justify-between gap-4 max-w-7xl mx-auto">
        {/* Left: SAIN logo & product name (+ upload switcher pill in upload mode) */}
        <div className="flex items-center gap-3.5 shrink-0">
          <a
            aria-label={`${t("brandTitle")} · ${t("brandSubtitle")}`}
            className="flex items-center gap-3 group select-none no-underline cursor-pointer"
            href={typeof window !== "undefined" ? window.location.pathname : "/"}
            onClick={handleLogoClick}
          >
            <SainLogo />

            <span aria-hidden className="hidden lg:block h-8 w-px bg-black/10 dark:bg-white/15" />

            <div className="hidden lg:flex flex-col">
              <span className="font-heading font-bold text-[15px] tracking-tight text-[#021c4d] dark:text-white leading-tight">
                {t("brandTitle")}
              </span>
              <span className="text-[11px] font-medium text-slate-500 dark:text-slate-400 leading-tight">
                {t("brandSubtitle")}
              </span>
            </div>
          </a>

          {isUploadMode && onOpenDatasetModal && (
            <div className="hidden md:flex items-center gap-1.5 ml-1">
              <button
                className="inline-flex items-center gap-2 rounded-full border border-black/[0.08] dark:border-white/[0.12] bg-white/60 hover:bg-white/85 dark:bg-white/[0.08] dark:hover:bg-white/[0.14] px-3.5 py-1.5 text-xs font-semibold text-slate-700 dark:text-slate-200 transition-[background-color,border-color,transform] duration-200 ease-apple cursor-pointer shadow-xs active:scale-[0.98]"
                onClick={onOpenDatasetModal}
                title={t("uploadDatasetTooltip")}
                type="button"
              >
                <span
                  className={`h-2 w-2 rounded-full shrink-0 ${
                    activeDatasetOrgsCount > 0 ? "bg-emerald-500 animate-pulse" : "bg-amber-400"
                  }`}
                />
                <span className="max-w-[130px] lg:max-w-[170px] truncate">
                  {activeDatasetOrgsCount > 0 ? datasetName : t("uploadDataset")}
                </span>
                <span className="text-[10px] px-1.5 py-0.5 rounded-full bg-black/5 dark:bg-white/10 text-slate-600 dark:text-slate-300 font-bold tabular-nums">
                  {activeDatasetOrgsCount}
                </span>
                <span className="text-slate-400 text-[10px]">▼</span>
              </button>
            </div>
          )}
        </div>

        {/* Center: Punchhole Spectrum Track Segmented Control */}
        <div className="flex items-center justify-center">
          <ViewToggle
            activeView={activeView}
            onViewChange={onViewChange}
          />
        </div>

        {/* Right: Flexible Search Bar, Language Toggle & Theme Switch */}
        <div className="flex items-center gap-2 sm:gap-2.5 shrink-0">
          {isUploadMode && onOpenDatasetModal && (
            <button
              className="flex md:hidden items-center gap-1.5 px-3 h-9 rounded-full bg-white/60 hover:bg-white/85 dark:bg-white/[0.08] dark:hover:bg-white/[0.14] text-xs font-bold text-slate-700 dark:text-slate-200 border border-black/[0.08] dark:border-white/[0.12] transition-[background-color,border-color] duration-200 ease-apple cursor-pointer shadow-xs shrink-0"
              onClick={onOpenDatasetModal}
              title={t("uploadOrSwitchDataset")}
              type="button"
            >
              <span
                className={`h-2 w-2 rounded-full shrink-0 ${
                  activeDatasetOrgsCount > 0 ? "bg-emerald-500" : "bg-amber-400"
                }`}
              />
              <span className="text-[11px] font-semibold">
                {activeDatasetOrgsCount > 0 ? `${activeDatasetOrgsCount}` : t("upload")}
              </span>
            </button>
          )}

          <div className="w-40 sm:w-60 focus-within:w-64 sm:focus-within:w-80 transition-[width] duration-300 ease-apple">
            <GlobalSearchBar
              onSelectOrganization={onSelectOrganization}
              onSelectPerson={onSelectPerson}
              organizations={data?.organizations || []}
              people={data?.people || []}
            />
          </div>

          {/* Language switcher (EN / NL) */}
          <LanguageSwitcher />

          {/* Dark/Light mode toggle */}
          <button
            aria-label={t("toggleThemeAria")}
            className="flex h-9 w-9 items-center justify-center rounded-full bg-white/75 hover:bg-white dark:bg-[#2e313a]/85 dark:hover:bg-[#383b46] text-[#021c4d] dark:text-slate-200 transition-[transform,background-color,border-color] duration-150 ease-apple cursor-pointer shadow-xs border border-black/[0.07] dark:border-white/[0.12] shrink-0 active:scale-[0.98]"
            onClick={onToggleTheme}
            type="button"
          >
            {theme === "dark" ? (
              <SunBoldIcon className="h-4 w-4 text-sain-glow" />
            ) : (
              <MoonBoldIcon className="h-4 w-4 text-[#021c4d]" />
            )}
          </button>
        </div>
      </div>
    </header>
  );
});
Header.displayName = "Header";
