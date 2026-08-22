import React, { useMemo, useState } from "react";
import { Filter, Loader2, Sparkles, X } from "lucide-react";
import { TRIP_CATEGORIES } from "./TripFilters";
import { useTranslation } from "react-i18next";
import { useAiParseFiltersMutation } from "@/store/api/ai";
import {
  type TripListFilters,
  EMPTY_TRIP_FILTERS,
  aiFiltersToListFilters,
  countActiveFilters,
  tripPrice,
} from "@/utils/tripFilters";
import { getTripDestination } from "@/utils/tripDestinations";

type Props = {
  trips: any[];
  filters: TripListFilters;
  onChange: (next: TripListFilters) => void;
  mobileOpen?: boolean;
  onCloseMobile?: () => void;
};

const CATEGORY_LABEL: Record<string, string> = {
  All: "trips.categoryAll",
  Eco: "trips.categoryEco",
  "Eco/Adventure": "trips.categoryEcoAdventure",
  "Hidden/Eco": "trips.categoryHiddenEco",
  "Cultural/Heritage": "trips.categoryHeritage",
  Cultural: "trips.categoryCultural",
  "Rural/Cultural": "trips.categoryRural",
};

export default function TripSidebarFilters({
  trips,
  filters,
  onChange,
  mobileOpen,
  onCloseMobile,
}: Props) {
  const { t } = useTranslation();
  const [aiQuery, setAiQuery] = useState("");
  const [parseFilters, { isLoading: aiLoading }] = useAiParseFiltersMutation();

  const destinations = useMemo(() => {
    const set = new Set<string>();
    for (const trip of trips) {
      const d = getTripDestination(trip);
      if (d && d !== "Other") set.add(d);
    }
    return Array.from(set).sort();
  }, [trips]);

  const amenities = useMemo(() => {
    const set = new Set<string>();
    for (const trip of trips) {
      for (const a of trip.amenities || []) if (a) set.add(a);
    }
    return Array.from(set).sort();
  }, [trips]);

  const { minBound, maxBound } = useMemo(() => {
    const prices = trips.map(tripPrice).filter((n) => n > 0);
    if (!prices.length) return { minBound: 0, maxBound: 10000 };
    return {
      minBound: Math.min(...prices),
      maxBound: Math.max(...prices),
    };
  }, [trips]);

  const active = countActiveFilters(filters);

  const patch = (partial: Partial<TripListFilters>) =>
    onChange({ ...filters, ...partial });

  const runAi = async () => {
    const q = aiQuery.trim();
    if (!q) return;
    try {
      const res = await parseFilters({ query: q }).unwrap();
      onChange({
        ...EMPTY_TRIP_FILTERS,
        search: q,
        ...aiFiltersToListFilters(res.filters),
      });
    } catch {
      patch({ search: q });
    }
  };

  const body = (
    <div className="space-y-6">
      <div>
        <div className="mb-2 flex items-center justify-between">
          <h2 className="flex items-center gap-2 text-sm font-semibold uppercase tracking-wide text-forest">
            <Filter className="h-4 w-4" />
            Filters
          </h2>
          {active > 0 && (
            <button
              type="button"
              onClick={() => onChange({ ...EMPTY_TRIP_FILTERS })}
              className="text-xs font-medium text-orange-600 hover:underline"
            >
              Clear all
            </button>
          )}
        </div>
        <div className="relative">
          <Sparkles className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-orange-500" />
          <input
            value={aiQuery}
            onChange={(e) => setAiQuery(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") {
                e.preventDefault();
                void runAi();
              }
            }}
            placeholder="e.g. waterfall under ₹3000"
            className="w-full rounded-lg border border-slate-200 bg-white py-2.5 pl-9 pr-10 text-sm outline-none focus:border-orange-400 focus:ring-2 focus:ring-orange-200"
          />
          <button
            type="button"
            onClick={() => void runAi()}
            disabled={aiLoading || !aiQuery.trim()}
            className="absolute right-2 top-1/2 -translate-y-1/2 text-orange-600 disabled:opacity-40"
            aria-label="Apply AI filter"
          >
            {aiLoading ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Filter className="h-4 w-4" />
            )}
          </button>
        </div>
        <p className="mt-1.5 text-[11px] text-slate-500">
          Type naturally — AI maps it to category, place and price.
        </p>
      </div>

      <label className="block">
        <span className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-slate-500">
          Search
        </span>
        <input
          value={filters.search}
          onChange={(e) => patch({ search: e.target.value })}
          placeholder={t("trips.searchPlaceholder")}
          className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm outline-none focus:border-orange-400"
        />
      </label>

      <div>
        <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-slate-500">
          Category
        </p>
        <div className="flex flex-col gap-1">
          {TRIP_CATEGORIES.map((cat) => (
            <label
              key={cat}
              className="flex cursor-pointer items-center gap-2 rounded-md px-1 py-1 text-sm text-slate-700 hover:bg-orange-50"
            >
              <input
                type="radio"
                name="trip-category"
                checked={filters.category === cat}
                onChange={() => patch({ category: cat })}
                className="accent-orange-500"
              />
              {t(CATEGORY_LABEL[cat] || cat)}
            </label>
          ))}
        </div>
      </div>

      {destinations.length > 0 && (
        <label className="block">
          <span className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-slate-500">
            Destination
          </span>
          <select
            value={filters.destination}
            onChange={(e) => patch({ destination: e.target.value })}
            className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm outline-none focus:border-orange-400"
          >
            <option value="">All destinations</option>
            {destinations.map((d) => (
              <option key={d} value={d}>
                {d}
              </option>
            ))}
          </select>
        </label>
      )}

      <div>
        <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-slate-500">
          Price (₹)
        </p>
        <div className="grid grid-cols-2 gap-2">
          <input
            type="number"
            min={0}
            placeholder={String(minBound)}
            value={filters.minPrice ?? ""}
            onChange={(e) =>
              patch({
                minPrice: e.target.value === "" ? null : Number(e.target.value),
              })
            }
            className="w-full rounded-lg border border-slate-200 px-2 py-2 text-sm outline-none focus:border-orange-400"
          />
          <input
            type="number"
            min={0}
            placeholder={String(maxBound)}
            value={filters.maxPrice ?? ""}
            onChange={(e) =>
              patch({
                maxPrice: e.target.value === "" ? null : Number(e.target.value),
              })
            }
            className="w-full rounded-lg border border-slate-200 px-2 py-2 text-sm outline-none focus:border-orange-400"
          />
        </div>
      </div>

      {amenities.length > 0 && (
        <div>
          <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-slate-500">
            Amenities
          </p>
          <div className="space-y-1.5">
            {amenities.map((a) => {
              const checked = filters.amenities.includes(a);
              return (
                <label
                  key={a}
                  className="flex cursor-pointer items-center gap-2 text-sm text-slate-700"
                >
                  <input
                    type="checkbox"
                    checked={checked}
                    onChange={() =>
                      patch({
                        amenities: checked
                          ? filters.amenities.filter((x) => x !== a)
                          : [...filters.amenities, a],
                      })
                    }
                    className="accent-orange-500"
                  />
                  {t(`amenities.${a}`, { defaultValue: a })}
                </label>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );

  return (
    <>
      <aside className="hidden lg:block">
        <div className="sticky top-28 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          {body}
        </div>
      </aside>

      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <button
            type="button"
            className="absolute inset-0 bg-black/40"
            aria-label="Close filters"
            onClick={onCloseMobile}
          />
          <div className="absolute inset-y-0 left-0 flex w-[min(100%,320px)] flex-col bg-cream shadow-xl">
            <div className="flex items-center justify-between border-b border-slate-200 px-4 py-3">
              <p className="font-semibold text-forest">Filters</p>
              <button
                type="button"
                onClick={onCloseMobile}
                className="rounded-full p-1 hover:bg-white"
                aria-label="Close"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="flex-1 overflow-y-auto p-4">{body}</div>
          </div>
        </div>
      )}
    </>
  );
}
