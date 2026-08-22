import React, { useEffect, useMemo, useState } from "react";
import { motion } from "framer-motion";
import JharkhandLogo from "@/components/brand/JharkhandLogo";
import { useGettripsQuery } from "@/store/api/trips";
import { TripCard } from "./TripCard";
import { Filter } from "lucide-react";
import { useTranslation } from "react-i18next";
import { useSearchParams } from "react-router-dom";
import { filterJharkhandTrips } from "@/utils/tripDestinations";
import {
  applyTripFilters,
  countActiveFilters,
  filtersFromSearchParams,
  filtersToSearchParams,
  type TripListFilters,
} from "@/utils/tripFilters";
import TripSidebarFilters from "./TripSidebarFilters";

const TripsPage = () => {
  const { t } = useTranslation();
  const [searchParams, setSearchParams] = useSearchParams();
  const { data, isLoading, error } = useGettripsQuery({});
  const [mobileFilters, setMobileFilters] = useState(false);

  const filters = useMemo(
    () => filtersFromSearchParams(searchParams),
    [searchParams]
  );

  const setFilters = (next: TripListFilters) => {
    const sp = filtersToSearchParams(next);
    setSearchParams(sp, { replace: true });
  };

  useEffect(() => {
    if (searchParams.get("category") === "Interconnected Tours") {
      const next = { ...filters, category: "All" };
      setSearchParams(filtersToSearchParams(next), { replace: true });
    }
  }, [searchParams, filters, setSearchParams]);

  const allTrips = useMemo(() => {
    if (!data) return [];
    const raw = Array.isArray(data) ? data : data?.data ?? [];
    return filterJharkhandTrips(raw);
  }, [data]);

  const filteredTrips = useMemo(
    () => applyTripFilters(allTrips, filters),
    [allTrips, filters]
  );

  const activeCount = countActiveFilters(filters);

  return (
    <div className="min-h-screen bg-cream pt-28 pb-16 lg:pt-32">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: 28 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
          className="mb-8 text-center"
        >
          <h1 className="mb-4 font-display text-5xl font-semibold text-forest">
            {t("trips.title")}
          </h1>
          <p className="mx-auto max-w-2xl text-base font-medium text-gray-600">
            {t("trips.subtitle")}
          </p>
        </motion.div>

        <div className="mb-4 flex items-center justify-between lg:hidden">
          <p className="text-sm text-slate-600">
            {filteredTrips.length} trip{filteredTrips.length === 1 ? "" : "s"}
          </p>
          <button
            type="button"
            onClick={() => setMobileFilters(true)}
            className="inline-flex items-center gap-2 rounded-full border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-forest shadow-sm"
          >
            <Filter className="h-4 w-4" />
            Filters
            {activeCount > 0 && (
              <span className="rounded-full bg-orange-500 px-1.5 text-xs text-white">
                {activeCount}
              </span>
            )}
          </button>
        </div>

        <div className="grid items-start gap-8 lg:grid-cols-[280px_minmax(0,1fr)]">
          <TripSidebarFilters
            trips={allTrips}
            filters={filters}
            onChange={setFilters}
            mobileOpen={mobileFilters}
            onCloseMobile={() => setMobileFilters(false)}
          />

          <div>
            {isLoading ? (
              <div className="flex h-64 items-center justify-center">
                <div className="h-16 w-16 animate-spin rounded-full border-4 border-orange-500 border-t-transparent" />
              </div>
            ) : error ? (
              <div className="mt-8 text-center font-medium text-red-500">
                {t("trips.loadError")}
              </div>
            ) : filteredTrips.length > 0 ? (
              <>
                <p className="mb-4 hidden text-sm text-slate-500 lg:block">
                  Showing {filteredTrips.length} of {allTrips.length} trips
                </p>
                <div className="grid gap-8 md:grid-cols-2 xl:grid-cols-3">
                  {filteredTrips.map((trip: any, index: number) => (
                    <motion.div
                      key={trip._id}
                      initial={{ opacity: 0, y: 40, scale: 0.96 }}
                      whileInView={{ opacity: 1, y: 0, scale: 1 }}
                      viewport={{ once: true, amount: 0.18 }}
                      transition={{
                        duration: 0.55,
                        delay: Math.min(index * 0.08, 0.4),
                        ease: [0.22, 1, 0.36, 1],
                      }}
                      whileHover={{ y: -8 }}
                    >
                      <TripCard trip={trip} />
                    </motion.div>
                  ))}
                </div>
              </>
            ) : (
              <div className="mt-8 flex flex-col items-center justify-center text-gray-600">
                <div className="mb-6 flex justify-center">
                  <JharkhandLogo />
                </div>
                <div className="text-xl font-semibold text-gray-800">
                  {t("trips.noTrips")}
                </div>
                <p className="mt-2 text-sm text-gray-500">
                  {t("trips.noTripsHint")}
                </p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default TripsPage;
