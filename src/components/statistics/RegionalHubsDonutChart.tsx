import React, { useMemo, useState } from "react";
import type { CityClassItem, Organization, Person, TopCityRow } from "@/types/ecosystem";
import { RegionalClassDrawer } from "./RegionalClassDrawer";
import { liftColorForTheme, type ChartTheme } from "@/lib/chartTokens";
import { SegmentedControl } from "@/components/ui/segmented-control";
import { ChartHeaderBar } from "@/components/charts";

interface RegionalHubsDonutChartProps {
  data: TopCityRow[];
  allOrganizations?: Organization[];
  allPeople?: Person[];
  onSelectOrganization?: (org: Organization) => void;
  onSelectPerson?: (person: Person, org: Organization) => void;
  onDrawerOpenChange?: (isOpen: boolean) => void;
  theme?: ChartTheme;
}

export const RegionalHubsDonutChart: React.FC<RegionalHubsDonutChartProps> = ({
  data,
  allOrganizations,
  allPeople,
  onSelectOrganization,
  onSelectPerson,
  onDrawerOpenChange,
  theme = "light",
}) => {
  const fallbackAccent = theme === "dark" ? "#6366f1" : "#021c4d";
  const [viewMode, setViewMode] = useState<"location" | "sector">("location");
  const [selectedCityName, setSelectedCityName] = useState<string | null>(null);
  const [selectedSectorName, setSelectedSectorName] = useState<string | null>(null);
  const [hoveredId, setHoveredId] = useState<string | null>(null);
  const [drawerClass, setDrawerClass] = useState<CityClassItem | null>(null);
  const [drawerCityName, setDrawerCityName] = useState<string>("");

  const aggregatedSectors = useMemo(() => {
    const map = new Map<string, { sector: string; orgCount: number; talentCount: number; color: string }>();
    for (const city of data || []) {
      for (const sec of city.sectors || []) {
        const existing = map.get(sec.sector);
        if (existing) {
          existing.orgCount += sec.orgCount;
          existing.talentCount += sec.talentCount;
        } else {
          map.set(sec.sector, {
            sector: sec.sector,
            orgCount: sec.orgCount,
            talentCount: sec.talentCount,
            color: sec.color || "#64748b",
          });
        }
      }
    }
    return Array.from(map.values()).sort((a, b) => b.orgCount - a.orgCount);
  }, [data]);

  if (!data || data.length === 0) return null;

  const selectedCity =
    viewMode === "location" && selectedCityName
      ? data.find((c) => c.city === selectedCityName) || null
      : null;

  const selectedSectorObj =
    viewMode === "sector" && selectedSectorName
      ? aggregatedSectors.find((s) => s.sector === selectedSectorName) || null
      : null;

  const isZoomed = Boolean(selectedCity || selectedSectorName);

  // Active items:
  // - Location mode: Root = Cities, Zoomed = 4 Classes of selected city
  // - Sector mode: Root = 8 Sectors across Zuid-Holland, Zoomed = Cities for selected sector
  const activeItems =
    viewMode === "location"
      ? selectedCity && selectedCity.classes && selectedCity.classes.length > 0
        ? selectedCity.classes.map((cls) => ({
            id: cls.class,
            label: cls.label,
            talent: cls.talentCount,
            orgs: cls.orgCount,
            color: liftColorForTheme(cls.color || fallbackAccent, theme),
          }))
        : data.map((c) => ({
            id: c.city,
            label: c.city,
            talent: c.talentCount ?? 0,
            orgs: c.orgCount,
            color: liftColorForTheme(c.color || fallbackAccent, theme),
          }))
      : selectedSectorName
      ? data
          .map((c) => {
            const sec = c.sectors?.find((s) => s.sector === selectedSectorName);
            return {
              city: c.city,
              color: liftColorForTheme(c.color || fallbackAccent, theme),
              orgCount: sec?.orgCount ?? 0,
              talentCount: sec?.talentCount ?? 0,
            };
          })
          .filter((c) => c.orgCount > 0)
          .sort((a, b) => b.orgCount - a.orgCount)
          .map((c) => ({
            id: c.city,
            label: c.city,
            talent: c.talentCount,
            orgs: c.orgCount,
            color: c.color,
          }))
      : aggregatedSectors.map((sec) => ({
          id: sec.sector,
          label: sec.sector,
          talent: sec.talentCount,
          orgs: sec.orgCount,
          color: liftColorForTheme(sec.color || fallbackAccent, theme),
        }));

  const totalValue = activeItems.reduce((sum, d) => sum + d.orgs, 0);

  // SVG parameters
  const size = 230;
  const cx = size / 2;
  const cy = size / 2;
  const baseR = 90;
  const hoverR = 98;
  const innerR = 60;
  const gapAngle = activeItems.length <= 4 ? 0.04 : 0.025;

  // Fixed pool of slots so SVG <path> DOM elements stay mounted and smoothly morph
  const maxSlots = Math.max(data.length, aggregatedSectors.length, 8);
  let currentAngle = -Math.PI / 2;

  const slots = Array.from({ length: maxSlots }, (_, index) => {
    const item = index < activeItems.length ? activeItems[index] : null;
    const val = item ? item.orgs : 0;
    const share = totalValue > 0 ? val / totalValue : 0;

    if (item && share > 0) {
      const angleSpan = share * Math.PI * 2;
      const startA = currentAngle + gapAngle / 2;
      const endA = currentAngle + angleSpan - gapAngle / 2;
      currentAngle += angleSpan;

      const isHovered = hoveredId === item.id;
      const rOuter = isHovered ? hoverR : baseR;

      const x1 = cx + rOuter * Math.cos(startA);
      const y1 = cy + rOuter * Math.sin(startA);
      const x2 = cx + rOuter * Math.cos(endA);
      const y2 = cy + rOuter * Math.sin(endA);

      const x3 = cx + innerR * Math.cos(endA);
      const y3 = cy + innerR * Math.sin(endA);
      const x4 = cx + innerR * Math.cos(startA);
      const y4 = cy + innerR * Math.sin(startA);

      const largeArc = angleSpan - gapAngle > Math.PI ? 1 : 0;

      const pathData =
        `M ${x1.toFixed(2)} ${y1.toFixed(2)} ` +
        `A ${rOuter} ${rOuter} 0 ${largeArc} 1 ${x2.toFixed(2)} ${y2.toFixed(2)} ` +
        `L ${x3.toFixed(2)} ${y3.toFixed(2)} ` +
        `A ${innerR} ${innerR} 0 ${largeArc} 0 ${x4.toFixed(2)} ${y4.toFixed(2)} Z`;

      return {
        slotIndex: index,
        isActive: true,
        id: item.id,
        label: item.label,
        color: item.color,
        value: val,
        pct: (share * 100).toFixed(1),
        pathData,
        isHovered,
        opacity: 1,
      };
    } else {
      const startA = currentAngle;
      const endA = currentAngle + 0.0001;
      const rOuter = baseR;

      const x1 = cx + rOuter * Math.cos(startA);
      const y1 = cy + rOuter * Math.sin(startA);
      const x2 = cx + rOuter * Math.cos(endA);
      const y2 = cy + rOuter * Math.sin(endA);

      const x3 = cx + innerR * Math.cos(endA);
      const y3 = cy + innerR * Math.sin(endA);
      const x4 = cx + innerR * Math.cos(startA);
      const y4 = cy + innerR * Math.sin(startA);

      const pathData =
        `M ${x1.toFixed(2)} ${y1.toFixed(2)} ` +
        `A ${rOuter} ${rOuter} 0 0 1 ${x2.toFixed(2)} ${y2.toFixed(2)} ` +
        `L ${x3.toFixed(2)} ${y3.toFixed(2)} ` +
        `A ${innerR} ${innerR} 0 0 0 ${x4.toFixed(2)} ${y4.toFixed(2)} Z`;

      return {
        slotIndex: index,
        isActive: false,
        id: `inactive-${index}`,
        label: "",
        color: "#94a3b8",
        value: 0,
        pct: "0.0",
        pathData,
        isHovered: false,
        opacity: 0,
      };
    }
  });

  const activeSlices = slots.filter((s) => s.isActive);
  const activeHoveredSlice = hoveredId ? activeSlices.find((s) => s.id === hoveredId) : null;

  const handleSwitchMode = (mode: "location" | "sector") => {
    if (mode === viewMode) return;
    setViewMode(mode);
    setSelectedCityName(null);
    setSelectedSectorName(null);
    setHoveredId(null);
    setDrawerClass(null);
    setDrawerCityName("");
    onDrawerOpenChange?.(false);
  };

  const handleBackToRoot = () => {
    setSelectedCityName(null);
    setSelectedSectorName(null);
    setHoveredId(null);
    setDrawerClass(null);
    setDrawerCityName("");
    onDrawerOpenChange?.(false);
  };

  const handleSliceClick = (id: string) => {
    if (viewMode === "location") {
      if (!selectedCity) {
        setSelectedCityName(id);
        setHoveredId(null);
        setDrawerClass(null);
        setDrawerCityName("");
        onDrawerOpenChange?.(false);
      } else if (selectedCity.classes) {
        const found = selectedCity.classes.find((c) => c.class === id);
        if (found) {
          setDrawerClass(found);
          setDrawerCityName(selectedCity.city);
          onDrawerOpenChange?.(true);
        }
      }
      return;
    }

    if (!selectedSectorName) {
      setSelectedSectorName(id);
      setHoveredId(null);
      setDrawerClass(null);
      setDrawerCityName("");
      onDrawerOpenChange?.(false);
    } else {
      const cityObj = data.find((c) => c.city === id);
      if (!cityObj) return;
      const secMeta = cityObj.sectors?.find((s) => s.sector === selectedSectorName);
      const orgsInSectorAndCity = (cityObj.classes || [])
        .flatMap((cls) => cls.organisations || [])
        .filter((org) => org.segment === selectedSectorName)
        .sort((a, b) => (b.talent || 0) - (a.talent || 0));

      const orgCount = secMeta?.orgCount ?? orgsInSectorAndCity.length;
      const citySharePct = Math.round((orgCount / Math.max(1, cityObj.orgCount)) * 1000) / 10;

      setDrawerClass({
        class: selectedSectorName,
        label: selectedSectorName,
        talentCount: secMeta?.talentCount ?? orgsInSectorAndCity.reduce((s, o) => s + (o.talent || 0), 0),
        orgCount,
        share: citySharePct,
        color: liftColorForTheme(selectedSectorObj?.color || secMeta?.color || cityObj.color || fallbackAccent, theme),
        organisations: orgsInSectorAndCity,
      });
      setDrawerCityName(cityObj.city);
      onDrawerOpenChange?.(true);
    }
  };

  return (
    <div className="flex flex-col h-full">
      {/* Header with Breadcrumb & Locatie/Sector Toggle */}
      <ChartHeaderBar
        className="mb-2.5"
        left={
          <div className="flex items-center gap-1.5 min-w-0">
            {viewMode === "location" ? (
              selectedCity ? (
                <button
                  type="button"
                  onClick={handleBackToRoot}
                  className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-[#021c4d]/10 dark:bg-amber-400/10 text-[11px] font-bold text-[#021c4d] dark:text-amber-400 hover:bg-[#021c4d]/20 dark:hover:bg-amber-400/20 transition-all cursor-pointer truncate"
                >
                  <span>← Alle steden</span>
                  <span className="text-slate-400">&bull;</span>
                  <span className="text-slate-800 dark:text-slate-100 font-bold truncate">
                    {selectedCity.city}
                  </span>
                </button>
              ) : (
                <span className="text-[11px] font-ui font-medium text-slate-500 dark:text-slate-400 truncate">
                  Regionale hubs &bull; <span className="text-slate-400">klik op een stad voor de 4 klassen</span>
                </span>
              )
            ) : selectedSectorName ? (
              <button
                type="button"
                onClick={handleBackToRoot}
                className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-[#021c4d]/10 dark:bg-amber-400/10 text-[11px] font-bold text-[#021c4d] dark:text-amber-400 hover:bg-[#021c4d]/20 dark:hover:bg-amber-400/20 transition-all cursor-pointer truncate"
              >
                <span>← Alle sectoren</span>
                <span className="text-slate-400">&bull;</span>
                <span className="text-slate-800 dark:text-slate-100 font-bold truncate">
                  {selectedSectorName}
                </span>
              </button>
            ) : (
              <span className="text-[11px] font-ui font-medium text-slate-500 dark:text-slate-400 truncate">
                Sectoren Zuid-Holland &bull; <span className="text-slate-400">klik op een sector voor de locaties</span>
              </span>
            )}
          </div>
        }
        right={
          <SegmentedControl
            ariaLabel="Weergave regionale hubs"
            size="xs"
            variant="subtle"
            value={viewMode}
            onChange={handleSwitchMode}
            options={[
              { id: "location" as const, label: "Locatie" },
              { id: "sector" as const, label: "Sector" },
            ]}
          />
        }
      />

      {/* Main Content: Morphing SVG + Breakdown List */}
      <div className="grid grid-cols-1 sm:grid-cols-12 gap-3 items-center flex-1">
        {/* Left: Morphing Interactive Donut SVG */}
        <div className="sm:col-span-6 flex items-center justify-center relative py-1">
          <svg
            viewBox={`0 0 ${size} ${size}`}
            className="w-48 h-48 sm:w-52 sm:h-52 drop-shadow-xs overflow-visible"
          >
            {slots.map((slot) => (
              <path
                key={`donut-slot-${slot.slotIndex}`}
                d={slot.pathData}
                fill={slot.color}
                className="transition-[opacity,transform] duration-400 ease-out cursor-pointer"
                style={{
                  opacity: slot.isActive ? (hoveredId && !slot.isHovered ? 0.35 : 1) : 0,
                  pointerEvents: slot.isActive ? "auto" : "none",
                  filter: slot.isHovered ? "drop-shadow(0 3px 8px rgba(0,0,0,0.3))" : undefined,
                }}
                onMouseEnter={() => slot.isActive && setHoveredId(slot.id)}
                onMouseLeave={() => setHoveredId(null)}
                onClick={() => {
                  if (slot.isActive) {
                    handleSliceClick(slot.id);
                  }
                }}
              />
            ))}
          </svg>

          {/* Donut Hole Center Information */}
          <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none text-center px-4 transition-all duration-200">
            {activeHoveredSlice ? (
              <>
                <span className="text-[10px] font-ui font-bold uppercase tracking-wider text-slate-400 max-w-[105px] truncate">
                  {activeHoveredSlice.label}
                </span>
                <span className="font-heading text-lg font-bold text-slate-900 dark:text-white leading-tight mt-0.5">
                  {activeHoveredSlice.value.toLocaleString()}
                </span>
                <span className="text-[10px] font-mono font-semibold text-slate-500 dark:text-slate-400">
                  {activeHoveredSlice.pct}%
                </span>
                {!isZoomed && (
                  <span className="text-[9px] font-ui text-[#021c4d] dark:text-amber-400 font-semibold mt-0.5">
                    {viewMode === "location" ? "klik voor 4 klassen" : "klik voor locaties"}
                  </span>
                )}
              </>
            ) : (
              <>
                <span className="text-[10px] font-ui font-semibold text-slate-400 max-w-[115px] truncate">
                  {selectedCity
                    ? selectedCity.city
                    : selectedSectorName
                    ? selectedSectorName
                    : "Zuid-Holland"}
                </span>
                <span className="font-heading text-base font-bold text-[#021c4d] dark:text-amber-400 leading-tight">
                  {totalValue.toLocaleString()}
                </span>
                <span className="text-[9px] font-ui text-slate-400">
                  organisaties
                </span>
              </>
            )}
          </div>
        </div>

        {/* Right: Legend Breakdown List */}
        <div className="sm:col-span-6 space-y-1.5 max-h-[225px] overflow-y-auto pr-1">
          {activeSlices.map((slice) => {
            const isHovered = hoveredId === slice.id;
            return (
              <div
                key={slice.id}
                onMouseEnter={() => setHoveredId(slice.id)}
                onMouseLeave={() => setHoveredId(null)}
                onClick={() => handleSliceClick(slice.id)}
                className={`flex items-center justify-between p-1.5 rounded-lg text-xs font-ui transition-colors duration-150 cursor-pointer group ${
                  isHovered
                    ? "bg-slate-100 dark:bg-white/10"
                    : "hover:bg-slate-50 dark:hover:bg-white/5"
                }`}
              >
                <div className="flex items-center gap-2 truncate pr-1">
                  <span
                    className="w-2.5 h-2.5 rounded-full shrink-0 transition-transform duration-150"
                    style={{
                      backgroundColor: slice.color,
                      transform: isHovered ? "scale(1.2)" : "scale(1)",
                    }}
                  />
                  <span
                    className={`truncate text-xs font-semibold transition-colors ${
                      isHovered
                        ? "text-slate-900 dark:text-white"
                        : "text-slate-700 dark:text-slate-300"
                    }`}
                  >
                    {slice.label}
                  </span>
                </div>
                <div className="flex items-center gap-1.5 shrink-0">
                  <span className="text-[11px] font-mono font-bold text-slate-900 dark:text-white">
                    {slice.value.toLocaleString()}
                  </span>
                  <span className="text-[10px] font-medium text-slate-400 w-9 text-right">
                    {slice.pct}%
                  </span>
                  <span className="text-[10px] text-slate-400 group-hover:text-[#021c4d] dark:group-hover:text-amber-400 group-hover:translate-x-0.5 transition-all">
                    &rsaquo;
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Slide-in Drawer matching all other menus in tool */}
      {drawerClass && drawerCityName && (
        <RegionalClassDrawer
          isOpen={Boolean(drawerClass)}
          onClose={() => {
            setDrawerClass(null);
            setDrawerCityName("");
            onDrawerOpenChange?.(false);
          }}
          cityName={drawerCityName}
          classItem={drawerClass}
          initialTab="orgs"
          allOrganizations={allOrganizations}
          allPeople={allPeople}
          onSelectOrganization={onSelectOrganization}
          onSelectPerson={onSelectPerson}
        />
      )}
    </div>
  );
};
