import React, { useState, useEffect, startTransition } from "react";
import {
  MagnifierBoldIcon,
  BarChartBoldIcon,
  StarsBoldIcon,
} from "../icons";
import { useTranslation } from "../../lib/i18n";

export type AppView = "map" | "network" | "leaderboard" | "matchmaker";

interface ViewToggleProps {
  activeView: AppView | string;
  onViewChange: (view: AppView) => void;
}

const TAB_CONFIG = [
  {
    id: "explorer",
    actionValue: "map" as AppView,
    labelKey: "viewExplorer",
    fallbackLabel: "Verkenner",
    icon: MagnifierBoldIcon,
    bg: "#ff6025", // SAIN orange
    text: "#ffffff",
  },
  {
    id: "leaderboard",
    actionValue: "leaderboard" as AppView,
    labelKey: "viewLeaderboardShort",
    fallbackLabel: "Statistieken",
    icon: BarChartBoldIcon,
    bg: "#ff8a5c", // SAIN light orange (dark text for contrast)
    text: "#0f172a",
  },
  {
    id: "matchmaker",
    actionValue: "matchmaker" as AppView,
    labelKey: "viewMatchmaker",
    fallbackLabel: "Bijeenkomsten",
    icon: StarsBoldIcon,
    bg: "#021c4d", // SAIN navy
    text: "#ffffff",
  },
] as const;

export const ViewToggle: React.FC<ViewToggleProps> = ({ activeView, onViewChange }) => {
  const { t } = useTranslation();

  // Onmiddellijke state voor 60FPS capsule animatie
  const [immediateView, setImmediateView] = useState<AppView | string>(activeView);

  useEffect(() => {
    setImmediateView(activeView);
  }, [activeView]);

  const handleTabClick = (view: AppView) => {
    setImmediateView(view);
    startTransition(() => {
      onViewChange(view);
    });
  };

  const currentView = immediateView;

  const activeIndex =
    currentView === "leaderboard"
      ? 1
      : currentView === "matchmaker" || currentView === "matchmaking"
        ? 2
        : 0;

  const activeConfig = TAB_CONFIG[activeIndex];

  return (
    <div className="relative inline-flex h-10 w-[400px] p-[1.5px] rounded-full bg-gradient-to-r from-[#ff6025] via-[#ff8a5c] to-[#021c4d] select-none shrink-0 box-border shadow-pill">
      <div className="relative grid grid-cols-3 w-full h-full p-1 rounded-full bg-white/90 dark:bg-[#1c1c1e]/90 items-center box-border shadow-[inset_0_1px_0_rgba(255,255,255,0.65)] dark:shadow-[inset_0_1px_0_rgba(255,255,255,0.08)]">
        {/* Slidende Glazen Capsule met Strikte Integer-Pixels en Symmetrie */}
        <div
          className="absolute top-1 bottom-1 left-1 rounded-full shadow-sm border border-white/30 pointer-events-none"
          style={{
            width: "calc((100% - 8px) / 3)",
            transform: `translate3d(${activeIndex * 100}%, 0, 0)`,
            backgroundColor: activeConfig.bg,
            boxShadow:
              "inset 0 1px 0 rgba(255, 255, 255, 0.28), 0 2px 8px rgba(15, 23, 42, 0.16)",
            transition:
              "transform 260ms cubic-bezier(0.2, 1, 0.3, 1), background-color 260ms ease",
          }}
        />

        {/* De 3 Knoppen */}
        {TAB_CONFIG.map((tab, index) => {
          const Icon = tab.icon;
          const isActive = activeIndex === index;
          const label = t(tab.labelKey) || tab.fallbackLabel;

          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => handleTabClick(tab.actionValue)}
              className={`w-full h-full flex items-center justify-center gap-1.5 relative z-10 font-ui font-semibold text-xs tracking-[0.01em] transition-colors duration-200 select-none cursor-pointer rounded-full active:scale-[0.98] ${
                isActive
                  ? index === 1
                    ? "text-slate-900 font-bold"
                    : "text-white font-bold"
                  : "text-neutral-600 dark:text-slate-300 hover:text-neutral-950 dark:hover:text-white"
              }`}
              style={isActive ? { color: tab.text } : undefined}
            >
              <Icon className="h-4 w-4 shrink-0" />
              <span className="whitespace-nowrap">{label}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
};
