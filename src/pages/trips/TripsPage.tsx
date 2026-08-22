import React, { useEffect, useMemo, useState } from "react";
import { motion } from "framer-motion";
import JharkhandLogo from "@/components/brand/JharkhandLogo";
import { TripFilters, TRIP_CATEGORIES } from "../trips/TripFilters";
import { useGettripsQuery } from "@/store/api/trips";
import { TripCard } from "./TripCard";
import { Search } from "lucide-react";
import { useTranslation } from "react-i18next";
import { useSearchParams } from "react-router-dom";
import { filterJharkhandTrips } from "@/utils/tripDestinations";

const TripsPage = () => {
  const { t } = useTranslation();
  const [searchParams, setSearchParams] = useSearchParams();
  const { data, isLoading, error } = useGettripsQuery({});
  const categoryFromUrl = searchParams.get("category") || "";
  // Interconnected is not a public tab — fall back to All if linked via old URL
  const normalizedUrlCategory =
    categoryFromUrl === "Interconnected Tours" ? "All" : categoryFromUrl;
  const validCategory =
    normalizedUrlCategory &&
    (TRIP_CATEGORIES as readonly string[]).includes(normalizedUrlCategory)
      ? normalizedUrlCategory
      : normalizedUrlCategory &&
          normalizedUrlCategory !== "Interconnected Tours"
        ? normalizedUrlCategory // allow other dynamic categories from DB
        : "All";
  const [selectedCategory, setSelectedCategory] = useState(validCategory);
  const [searchQuery, setSearchQuery] = useState("");

  // Keep filter in sync when navigating via navbar ?category=
  useEffect(() => {
    if (!categoryFromUrl) return;
    if (categoryFromUrl === "Interconnected Tours") {
      setSelectedCategory("All");
      setSearchParams({});
      return;
    }
    setSelectedCategory(categoryFromUrl);
  }, [categoryFromUrl, setSearchParams]);

  /* ================= FILTERED TRIPS ================= */

  const filteredTrips = useMemo(() => {
    if (!data) return [];

    return filterJharkhandTrips(data).filter((trip: any) => {
      const matchesCategory =
        selectedCategory === "All" || trip.category === selectedCategory;

      const matchesSearch =
        trip.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        (trip.location || "").toLowerCase().includes(searchQuery.toLowerCase()) ||
        (trip.state || "").toLowerCase().includes(searchQuery.toLowerCase());

      return matchesCategory && matchesSearch;
    });
  }, [data, selectedCategory, searchQuery]);

  /* ================= HANDLERS ================= */

  const filterTrips = (category: string) => {
    setSelectedCategory(category);
    if (category === "All" || category === "One Day Tours") {
      // Keep URL clean for defaults, still reflect filter
      if (category === "All") {
        setSearchParams({});
      } else {
        setSearchParams({ category });
      }
    } else {
      setSearchParams({ category });
    }
  };

  return (
    <div className="min-h-screen bg-cream pt-28 pb-16 lg:pt-32">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* ================= HEADER ================= */}
        <motion.div
          initial={{ opacity: 0, y: 28 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
          className="text-center mb-10"
        >
          <h1 className="font-display text-5xl font-semibold text-forest mb-4">
            {t("trips.title")}
          </h1>
          <p className="text-base font-medium text-gray-600 max-w-2xl mx-auto">
            {t("trips.subtitle")}
          </p>
        </motion.div>

        {/* ================= SEARCH BAR ================= */}
        <div className="max-w-xl mx-auto mb-8">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-gray-400" />
            <input
              type="text"
              placeholder={t("trips.searchPlaceholder")}
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-3 rounded-lg border border-gray-300 focus:ring-2 focus:ring-orange-400 focus:border-orange-400 outline-none transition"
            />
          </div>
        </div>

        {/* ================= CATEGORY FILTER ================= */}
        <TripFilters
          filterTrips={filterTrips}
          selectedCategory={selectedCategory}
        />

        {/* ================= CONTENT ================= */}
        {isLoading ? (
          <div className="flex justify-center items-center h-64">
            <div className="animate-spin rounded-full h-16 w-16 border-4 border-orange-500 border-t-transparent"></div>
          </div>
        ) : error ? (
          <div className="text-center mt-8 text-red-500 font-medium">
            {t("trips.loadError")}
          </div>
        ) : filteredTrips.length > 0 ? (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-10 mt-8">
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
        ) : (
          <div className="flex flex-col items-center justify-center mt-12 text-gray-600">
            <div className="mb-6 flex justify-center">
              <JharkhandLogo />
            </div>
            <div className="text-xl font-semibold text-gray-800">
              {t("trips.noTrips")}
            </div>
            <p className="text-sm text-gray-500 mt-2">
              {t("trips.noTripsHint")}
            </p>
          </div>
        )}
      </div>

      <style jsx>{`
        h1,
        p,
        div,
        input {
          font-family: "Inter", -apple-system, BlinkMacSystemFont, "Segoe UI",
            Roboto, sans-serif;
        }
      `}</style>
    </div>
  );
};

export default TripsPage;
