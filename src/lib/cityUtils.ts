import type { Organization } from "../types/ecosystem";
import { classifyCityScope, normalizeCityName, type CityScope } from "./domUtils";

export const NL_CENTER: [number, number] = [52.15, 5.3];
export const NL_DEFAULT_ZOOM = 7.2;

export const NL_BOUNDS: [[number, number], [number, number]] = [
  [50.74, 3.30],
  [53.56, 7.24],
];

export interface CityStat {
  city: string;
  count: number;
  scope: CityScope;
}

const SCOPE_PRIORITY: Record<CityScope, number> = {
  nederland: 0,
  landelijk: 1,
  internationaal: 2,
};

const cityStatsCache = new WeakMap<Organization[], CityStat[]>();

export function getCityStats(organizations: Organization[]): CityStat[] {
  if (!organizations || organizations.length === 0) return [];
  const cached = cityStatsCache.get(organizations);
  if (cached) return cached;

  const map = new Map<string, { count: number; scope: CityScope }>();

  for (const org of organizations) {
    const rawCity = org.location?.city;
    const city = normalizeCityName(rawCity);
    const scope = classifyCityScope(rawCity);
    const existing = map.get(city);
    if (existing) {
      existing.count += 1;
      // Prefer the Netherlands scope if any matching variant is Dutch
      if (SCOPE_PRIORITY[scope] < SCOPE_PRIORITY[existing.scope]) {
        existing.scope = scope;
      }
    } else {
      map.set(city, { count: 1, scope });
    }
  }

  const result = Array.from(map.entries())
    .map(([city, meta]) => ({ city, count: meta.count, scope: meta.scope }))
    .sort((a, b) => b.count - a.count || a.city.localeCompare(b.city));

  cityStatsCache.set(organizations, result);
  return result;
}
