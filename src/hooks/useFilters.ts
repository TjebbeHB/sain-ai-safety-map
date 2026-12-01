import { useState, useCallback, useMemo, useRef } from "react";
import type { EcosystemData } from "../types/ecosystem";
import {
  createDefaultFilters,
  filterEcosystemData,
  areFiltersEqual,
  isDefaultFilters,
  type FilterState,
} from "../lib/filters";

export function useFilters(fullData: EcosystemData | null) {
  const [filters, setFiltersState] = useState<FilterState>(() => createDefaultFilters(fullData || undefined));
  // dataFilters only updates when actual data filters change (colorMode NEVER re-runs filtering!)
  const [dataFilters, setDataFiltersState] = useState<FilterState>(filters);
  const [history, setHistory] = useState<FilterState[]>([]);

  const fullDataRef = useRef(fullData);
  fullDataRef.current = fullData;
  const filtersRef = useRef(filters);
  filtersRef.current = filters;
  const historyRef = useRef(history);
  historyRef.current = history;

  const setFilters = useCallback(
    (nextFilters: FilterState | ((prev: FilterState) => FilterState), pushHistory = true) => {
      const prev = filtersRef.current;
      const resolved = typeof nextFilters === "function" ? nextFilters(prev) : nextFilters;
      if (resolved === prev) return;

      const dataChanged = !areFiltersEqual(prev, resolved);
      filtersRef.current = resolved;
      setFiltersState(resolved);

      if (dataChanged) {
        if (pushHistory) {
          const nextHistory = [...historyRef.current.slice(-20), prev];
          historyRef.current = nextHistory;
          setHistory(nextHistory);
        }
        setDataFiltersState(resolved);
      }
    },
    []
  );

  const stepBack = useCallback(() => {
    const h = historyRef.current;
    if (h.length === 0) return;
    const previous = h[h.length - 1];
    const nextHistory = h.slice(0, -1);
    historyRef.current = nextHistory;
    setHistory(nextHistory);

    const nextRestored = { ...previous, colorMode: filtersRef.current.colorMode };
    filtersRef.current = nextRestored;
    setFiltersState(nextRestored);
    setDataFiltersState(nextRestored);
  }, []);

  const resetFilters = useCallback(() => {
    const fd = fullDataRef.current;
    if (!fd) return;
    const defaults = createDefaultFilters(fd);
    if (!areFiltersEqual(filtersRef.current, defaults)) {
      setFilters(defaults, true);
    }
  }, [setFilters]);

  const canStepBack = history.length > 0;
  const canReset = useMemo(() => {
    if (!fullData) return false;
    return !isDefaultFilters(dataFilters, fullData);
  }, [dataFilters, fullData]);

  const filteredData = useMemo(() => {
    if (!fullData) return null;
    return filterEcosystemData(fullData, dataFilters);
  }, [fullData, dataFilters]);

  return {
    filters,
    setFilters,
    filteredData,
    canStepBack,
    canReset,
    stepBack,
    resetFilters,
  };
}
