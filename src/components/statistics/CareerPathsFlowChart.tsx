import React, { useMemo, useState } from "react";
import type { ClassMobilityData } from "@/types/ecosystem";
import { CHART_TOKENS, resolveChartColor, type ChartTheme } from "@/lib/chartTokens";
import { ChartFooter, ChartHeaderBar, ChartInsightBox } from "@/components/charts";
import { cn } from "@/lib/utils";

interface CareerPathsFlowChartProps {
  data?: ClassMobilityData;
  theme?: ChartTheme;
}

interface ClassMeta {
  id: string;
  label: string;
  tokenKey: keyof typeof CHART_TOKENS.energyClasses;
}

const CLASS_META: ClassMeta[] = [
  { id: "enabling", label: "Enabling", tokenKey: "enabling" },
  { id: "transitie", label: "Transitie", tokenKey: "transition" },
  { id: "both", label: "Hybride", tokenKey: "both" },
  { id: "fossil", label: "Fossiel", tokenKey: "fossil" },
];

const DEFAULT_MOBILITY: ClassMobilityData = {
  startYear: 2014,
  endYear: 2025,
  totalTransitions: 1731,
  sourceTotals: [
    { class: "enabling", label: "Enabling", count: 613, share: 35.4, color: "#021c4d" },
    { class: "transition", label: "Transitie", count: 584, share: 33.7, color: "#10b981" },
    { class: "both", label: "Hybride", count: 135, share: 7.8, color: "#0284c7" },
    { class: "fossil", label: "Fossiel", count: 399, share: 23.0, color: "#ff6025" },
  ],
  destTotals: [
    { class: "enabling", label: "Enabling", count: 697, share: 40.3, color: "#021c4d" },
    { class: "transition", label: "Transitie", count: 404, share: 23.3, color: "#10b981" },
    { class: "both", label: "Hybride", count: 297, share: 17.2, color: "#0284c7" },
    { class: "fossil", label: "Fossiel", count: 333, share: 19.2, color: "#ff6025" },
  ],
  transitions: [
    { fromClass: "enabling", fromLabel: "Enabling", toClass: "enabling", toLabel: "Enabling", count: 350, color: "#021c4d" },
    { fromClass: "enabling", fromLabel: "Enabling", toClass: "transition", toLabel: "Transitie", count: 127, color: "#021c4d" },
    { fromClass: "enabling", fromLabel: "Enabling", toClass: "both", toLabel: "Hybride", count: 82, color: "#021c4d" },
    { fromClass: "enabling", fromLabel: "Enabling", toClass: "fossil", toLabel: "Fossiel", count: 54, color: "#021c4d" },
    { fromClass: "transition", fromLabel: "Transitie", toClass: "enabling", toLabel: "Enabling", count: 235, color: "#10b981" },
    { fromClass: "transition", fromLabel: "Transitie", toClass: "transition", toLabel: "Transitie", count: 186, color: "#10b981" },
    { fromClass: "transition", fromLabel: "Transitie", toClass: "both", toLabel: "Hybride", count: 97, color: "#10b981" },
    { fromClass: "transition", fromLabel: "Transitie", toClass: "fossil", toLabel: "Fossiel", count: 66, color: "#10b981" },
    { fromClass: "both", fromLabel: "Hybride", toClass: "enabling", toLabel: "Enabling", count: 39, color: "#0284c7" },
    { fromClass: "both", fromLabel: "Hybride", toClass: "transition", toLabel: "Transitie", count: 47, color: "#0284c7" },
    { fromClass: "both", fromLabel: "Hybride", toClass: "both", toLabel: "Hybride", count: 23, color: "#0284c7" },
    { fromClass: "both", fromLabel: "Hybride", toClass: "fossil", toLabel: "Fossiel", count: 26, color: "#0284c7" },
    { fromClass: "fossil", fromLabel: "Fossiel", toClass: "enabling", toLabel: "Enabling", count: 73, color: "#ff6025" },
    { fromClass: "fossil", fromLabel: "Fossiel", toClass: "transition", toLabel: "Transitie", count: 44, color: "#ff6025" },
    { fromClass: "fossil", fromLabel: "Fossiel", toClass: "both", toLabel: "Hybride", count: 95, color: "#ff6025" },
    { fromClass: "fossil", fromLabel: "Fossiel", toClass: "fossil", toLabel: "Fossiel", count: 187, color: "#ff6025" },
  ],
};

export const CareerPathsFlowChart: React.FC<CareerPathsFlowChartProps> = ({
  data,
  theme = "light",
}) => {
  const [hoveredClass, setHoveredClass] = useState<string | null>(null);
  const [hoveredRibbon, setHoveredRibbon] = useState<{ from: string; to: string; count: number } | null>(null);

  const CLASSES = useMemo(
    () =>
      CLASS_META.map((cls) => ({
        id: cls.id,
        label: cls.label,
        color: resolveChartColor(CHART_TOKENS.energyClasses[cls.tokenKey], theme),
      })),
    [theme]
  );

  const mobility = data || DEFAULT_MOBILITY;
  const total = mobility.totalTransitions;

  // SVG coordinate dimensions
  const svgWidth = 600;
  const svgHeight = 340;
  const leftX = 145; // room for left labels (145px)
  const rightX = 455; // room for right labels (145px), ribbon flow = 310px
  const padTop = 26;
  const availH = svgHeight - padTop - 16;

  // Node gap & bar heights
  const gap = 12;
  const totalGaps = (CLASSES.length - 1) * gap;
  const usableH = availH - totalGaps;

  // Left blocks (Vorige klasse)
  let curLeftY = padTop;
  const leftBlocks = CLASSES.map((cls) => {
    const src = mobility.sourceTotals.find((s) => s.class === cls.id || s.label.toLowerCase() === cls.label.toLowerCase()) || {
      count: 0,
      share: 0,
    };
    const h = (src.count / total) * usableH;
    const block = { ...cls, count: src.count, share: src.share, y: curLeftY, height: h };
    curLeftY += h + gap;
    return block;
  });

  // Right blocks (Huidige klasse)
  let curRightY = padTop;
  const rightBlocks = CLASSES.map((cls) => {
    const dst = mobility.destTotals.find((d) => d.class === cls.id || d.label.toLowerCase() === cls.label.toLowerCase()) || {
      count: 0,
      share: 0,
    };
    const h = (dst.count / total) * usableH;
    const block = { ...cls, count: dst.count, share: dst.share, y: curRightY, height: h };
    curRightY += h + gap;
    return block;
  });

  // Flow ribbons
  const leftOffsets: Record<string, number> = {};
  const rightOffsets: Record<string, number> = {};
  CLASSES.forEach((c) => {
    leftOffsets[c.id] = 0;
    rightOffsets[c.id] = 0;
  });

  const ribbons: Array<{
    fromId: string;
    fromLabel: string;
    toId: string;
    toLabel: string;
    count: number;
    color: string;
    path: string;
  }> = [];

  CLASSES.forEach((src) => {
    const srcBlock = leftBlocks.find((b) => b.id === src.id)!;

    CLASSES.forEach((dst) => {
      const dstBlock = rightBlocks.find((b) => b.id === dst.id)!;
      const t = mobility.transitions.find(
        (tr) =>
          (tr.fromClass === src.id || tr.fromLabel.toLowerCase() === src.label.toLowerCase()) &&
          (tr.toClass === dst.id || tr.toLabel.toLowerCase() === dst.label.toLowerCase())
      );
      const cnt = t ? t.count : 0;
      if (cnt <= 0) return;

      const hSrc = (cnt / (srcBlock.count || 1)) * srcBlock.height;
      const hDst = (cnt / (dstBlock.count || 1)) * dstBlock.height;

      const y0Top = srcBlock.y + leftOffsets[src.id];
      const y0Bot = y0Top + hSrc;
      leftOffsets[src.id] += hSrc;

      const y1Top = dstBlock.y + rightOffsets[dst.id];
      const y1Bot = y1Top + hDst;
      rightOffsets[dst.id] += hDst;

      const cp1x = leftX + (rightX - leftX) * 0.45;
      const cp2x = leftX + (rightX - leftX) * 0.55;

      const path = `M ${leftX} ${y0Top.toFixed(1)} C ${cp1x.toFixed(1)} ${y0Top.toFixed(1)}, ${cp2x.toFixed(1)} ${y1Top.toFixed(1)}, ${rightX} ${y1Top.toFixed(1)} L ${rightX} ${y1Bot.toFixed(1)} C ${cp2x.toFixed(1)} ${y1Bot.toFixed(1)}, ${cp1x.toFixed(1)} ${y0Bot.toFixed(1)}, ${leftX} ${y0Bot.toFixed(1)} Z`;

      ribbons.push({
        fromId: src.id,
        fromLabel: src.label,
        toId: dst.id,
        toLabel: dst.label,
        count: cnt,
        color: src.color,
        path,
      });
    });
  });

  return (
    <div className="flex flex-col h-full font-ui">
      {/* 4-Color Legend */}
      <ChartHeaderBar
        left={
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 mr-1">
              Klasse:
            </span>
            {CLASSES.map((cls) => {
              const isHovered = hoveredClass === cls.id;
              return (
                <button
                  key={cls.id}
                  type="button"
                  onMouseEnter={() => {
                    setHoveredRibbon(null);
                    setHoveredClass(cls.id);
                  }}
                  onMouseLeave={() => setHoveredClass(null)}
                  className={cn(
                    "inline-flex items-center gap-1.5 px-2 py-0.5 rounded-lg transition-colors duration-150 cursor-pointer text-left font-semibold",
                    isHovered
                      ? "bg-slate-200/90 dark:bg-white/20 text-slate-900 dark:text-white ring-1 ring-black/10 dark:ring-white/20"
                      : "bg-slate-100/75 dark:bg-white/[0.06] hover:bg-slate-200/70 dark:hover:bg-white/10 text-slate-700 dark:text-slate-300"
                  )}
                >
                  <span
                    className="w-2.5 h-2.5 rounded-full shrink-0 border border-black/10 dark:border-white/20"
                    style={{ backgroundColor: cls.color }}
                  />
                  <span className="text-[11px]">{cls.label}</span>
                </button>
              );
            })}
          </div>
        }
        right={
          <span className="text-[10px] font-semibold text-slate-400 tabular-nums">
            {total.toLocaleString("nl-NL")} geregistreerde loopbaanwissels ({mobility.startYear || 2014}–{mobility.endYear || 2025})
          </span>
        }
      />

      {/* SVG Sankey Diagram */}
      <div className="relative flex-1 min-h-[320px] flex flex-col justify-center py-2">
        <svg
          viewBox={`0 0 ${svgWidth} ${svgHeight}`}
          className="w-full h-full min-h-[310px] max-h-[360px] overflow-visible select-none"
          onMouseLeave={() => {
            setHoveredRibbon(null);
            setHoveredClass(null);
          }}
        >
          {/* Column Headers */}
          <text
            x={leftX}
            y={15}
            textAnchor="end"
            className="text-[11px] font-ui font-bold fill-slate-400 uppercase tracking-wider"
          >
            Vorige klasse
          </text>
          <text
            x={rightX}
            y={15}
            textAnchor="start"
            className="text-[11px] font-ui font-bold fill-slate-400 uppercase tracking-wider"
          >
            Huidige klasse
          </text>

          {/* Flow Ribbons */}
          {ribbons.map((ribbon, idx) => {
            const matchesClass = hoveredClass ? ribbon.fromId === hoveredClass || ribbon.toId === hoveredClass : true;
            const matchesRibbon = hoveredRibbon
              ? hoveredRibbon.from === ribbon.fromId && hoveredRibbon.to === ribbon.toId
              : false;

            let opacity = 0.35;
            if (hoveredRibbon) {
              opacity = matchesRibbon ? 0.92 : 0.08;
            } else if (hoveredClass) {
              opacity = matchesClass ? 0.88 : 0.08;
            }

            return (
              <path
                key={idx}
                d={ribbon.path}
                fill={ribbon.color}
                fillOpacity={opacity}
                className="transition-[fill-opacity] duration-150 cursor-pointer"
                onMouseEnter={() => {
                  setHoveredClass(null);
                  setHoveredRibbon({ from: ribbon.fromId, to: ribbon.toId, count: ribbon.count });
                }}
              />
            );
          })}

          {/* Left Bars & Labels (Vorige) */}
          {leftBlocks.map((b) => {
            const isDimmed = hoveredClass !== null && hoveredClass !== b.id;
            return (
              <g
                key={b.id}
                className="cursor-pointer transition-opacity duration-150"
                style={{ opacity: isDimmed ? 0.45 : 1 }}
                onMouseEnter={() => {
                  setHoveredRibbon(null);
                  setHoveredClass(b.id);
                }}
              >
                <text
                  x={leftX - 14}
                  y={b.y + b.height / 2 - 3}
                  textAnchor="end"
                  className="text-[12px] font-ui font-bold fill-slate-800 dark:fill-slate-200"
                >
                  {b.label}
                </text>
                <text
                  x={leftX - 14}
                  y={b.y + b.height / 2 + 11}
                  textAnchor="end"
                  className="text-[10.5px] font-mono fill-slate-400"
                >
                  {b.count} ({b.share}%)
                </text>
                <rect
                  x={leftX - 9}
                  y={b.y}
                  width={9}
                  height={b.height}
                  rx={4.5}
                  fill={b.color}
                />
              </g>
            );
          })}

          {/* Right Bars & Labels (Huidige) */}
          {rightBlocks.map((b) => {
            const isDimmed = hoveredClass !== null && hoveredClass !== b.id;
            return (
              <g
                key={b.id}
                className="cursor-pointer transition-opacity duration-150"
                style={{ opacity: isDimmed ? 0.45 : 1 }}
                onMouseEnter={() => {
                  setHoveredRibbon(null);
                  setHoveredClass(b.id);
                }}
              >
                <rect
                  x={rightX}
                  y={b.y}
                  width={9}
                  height={b.height}
                  rx={4.5}
                  fill={b.color}
                />
                <text
                  x={rightX + 14}
                  y={b.y + b.height / 2 - 3}
                  textAnchor="start"
                  className="text-[12px] font-ui font-bold fill-slate-800 dark:fill-slate-200"
                >
                  {b.label}
                </text>
                <text
                  x={rightX + 14}
                  y={b.y + b.height / 2 + 11}
                  textAnchor="start"
                  className="text-[10.5px] font-mono fill-slate-400"
                >
                  {b.count} ({b.share}%)
                </text>
              </g>
            );
          })}
        </svg>
      </div>

      {/* Dynamic Hover Insight or Default Insight (fixed height -> 0px vertical shift on hover) */}
      <ChartInsightBox className="h-[46px] flex items-center overflow-hidden">
        {hoveredRibbon ? (
          <div className="flex items-center justify-between gap-2 w-full min-w-0">
            <span className="font-semibold text-slate-800 dark:text-white truncate">
              {CLASSES.find((c) => c.id === hoveredRibbon.from)?.label} →{" "}
              {CLASSES.find((c) => c.id === hoveredRibbon.to)?.label}
            </span>
            <span className="font-mono font-bold text-[#021c4d] dark:text-amber-400 tabular-nums shrink-0 whitespace-nowrap">
              {hoveredRibbon.count.toLocaleString("nl-NL")} profs (
              {((hoveredRibbon.count / total) * 100).toFixed(1)}%)
            </span>
          </div>
        ) : hoveredClass ? (
          (() => {
            const src = leftBlocks.find((b) => b.id === hoveredClass);
            const dst = rightBlocks.find((b) => b.id === hoveredClass);
            const diff = (dst?.count || 0) - (src?.count || 0);
            return (
              <div className="flex items-center justify-between gap-2 w-full min-w-0">
                <span className="font-semibold text-slate-800 dark:text-white truncate">
                  Klasse {src?.label}: {src?.count} → {dst?.count} professionals
                </span>
                <span
                  className={cn(
                    "font-mono font-bold tabular-nums shrink-0 whitespace-nowrap",
                    diff > 0
                      ? "text-emerald-600 dark:text-emerald-400"
                      : diff < 0
                      ? "text-rose-600 dark:text-rose-400"
                      : "text-slate-500"
                  )}
                >
                  {diff > 0 ? `+${diff}` : diff} netto instroom
                </span>
              </div>
            );
          })()
        ) : (
          <div className="flex items-center justify-between text-slate-500 dark:text-slate-400 text-[11px] gap-2 w-full min-w-0">
            <span className="truncate">Beweeg over een klasse of stroom om de overstappen te isoleren</span>
            <span className="font-medium text-emerald-600 dark:text-emerald-400 shrink-0 whitespace-nowrap">
              Enabling groeit netto met +84 profs
            </span>
          </div>
        )}
      </ChartInsightBox>

      {/* Footer: Start- en Eindjaar Gegevensverantwoording */}
      <ChartFooter
        left={
          <>
            Periode: <strong>{mobility.startYear} – {mobility.endYear}</strong>
          </>
        }
        right="Bron: Geregistreerde loopbaanwissels binnen cohort Zuid-Holland"
      />
    </div>
  );
};
