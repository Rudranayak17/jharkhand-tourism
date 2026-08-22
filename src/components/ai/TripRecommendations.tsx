import React, { useEffect, useMemo, useRef, useState } from "react";
import { motion } from "framer-motion";
import { Loader2, Sparkles } from "lucide-react";
import { useAiRecommendMutation } from "@/store/api/ai";
import { useGettripsQuery } from "@/store/api/trips";
import { TripCard } from "@/pages/trips/TripCard";
import { openTourismAi } from "@/components/ai/openAi";
import { filterJharkhandTrips } from "@/utils/tripDestinations";

const VIBES = [
  { id: "eco", label: "Forests & eco" },
  { id: "adventure", label: "Waterfalls & trails" },
  { id: "heritage", label: "Heritage & megaliths" },
  { id: "village", label: "Village stays" },
];

const BUDGETS = [
  { id: "any", label: "Any budget" },
  { id: "under-2000", label: "Under ₹2,000" },
  { id: "2000-5000", label: "₹2,000 – ₹5,000" },
  { id: "5000-plus", label: "₹5,000+" },
];

type Props = {
  mode?: "quiz" | "similar";
  tripId?: string;
  tripTitle?: string;
};

export default function TripRecommendations({
  mode = "quiz",
  tripId,
  tripTitle,
}: Props) {
  const [vibe, setVibe] = useState("");
  const [destination, setDestination] = useState("");
  const [budget, setBudget] = useState("any");
  const [recommend, { data, isLoading, isError, reset }] =
    useAiRecommendMutation();
  const { data: tripsData } = useGettripsQuery({});

  const allTrips = useMemo(() => {
    if (!tripsData) return [];
    const raw = Array.isArray(tripsData) ? tripsData : tripsData?.data ?? [];
    return filterJharkhandTrips(raw);
  }, [tripsData]);

  const destinations = useMemo(() => {
    const set = new Set<string>();
    for (const t of allTrips) {
      if (t.state) set.add(t.state);
    }
    return Array.from(set).sort();
  }, [allTrips]);

  const matched = useMemo(() => {
    const ids = (data?.trips || []).map((t) => t.id);
    return ids
      .map((id) => {
        const trip = allTrips.find((t: any) => t._id === id);
        const reason = data?.trips.find((t) => t.id === id)?.reason;
        return trip ? { trip, reason } : null;
      })
      .filter(Boolean) as { trip: any; reason?: string }[];
  }, [data, allTrips]);

  const run = (opts?: { similar?: boolean }) => {
    void recommend({
      vibe: opts?.similar ? "similar" : vibe,
      destination: opts?.similar ? undefined : destination || undefined,
      budget: opts?.similar ? undefined : budget,
      tripId: tripId || undefined,
      notes: opts?.similar
        ? `Similar to ${tripTitle || tripId}`
        : undefined,
      count: mode === "similar" ? 3 : 3,
    });
  };

  const similarOnce = useRef<string | null>(null);
  useEffect(() => {
    if (mode !== "similar" || !tripId) return;
    if (similarOnce.current === tripId) return;
    similarOnce.current = tripId;
    run({ similar: true });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [mode, tripId]);

  if (mode === "similar") {
    return (
      <section className="mt-12">
        <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
          <div>
            <p className="text-sm font-semibold uppercase tracking-wider text-orange-600">
              Jharkhand Tourism
            </p>
            <h2 className="font-display text-2xl font-semibold text-forest">
              Similar trips you may like
            </h2>
          </div>
          <button
            type="button"
            onClick={() => run({ similar: true })}
            disabled={isLoading}
            className="inline-flex items-center gap-2 rounded-full bg-forest px-4 py-2 text-sm font-semibold text-white hover:bg-forest-mid disabled:opacity-60"
          >
            {isLoading ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Sparkles className="h-4 w-4" />
            )}
            Suggest similar
          </button>
        </div>
        {isError && (
          <p className="mb-4 text-sm text-red-600">
            Couldn’t load recommendations. Try again.
          </p>
        )}
        {isLoading && matched.length === 0 && (
          <div className="flex min-h-[140px] items-center justify-center">
            <Loader2 className="h-8 w-8 animate-spin text-orange-500" />
          </div>
        )}
        {matched.length > 0 && (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {matched.map(({ trip, reason }) => (
              <div key={trip._id}>
                <TripCard trip={trip} />
                {reason && (
                  <p className="mt-2 px-1 text-xs text-slate-500">{reason}</p>
                )}
              </div>
            ))}
          </div>
        )}
      </section>
    );
  }

  return (
    <section className="relative overflow-hidden bg-forest py-16 sm:py-20">
      <div className="pointer-events-none absolute -left-16 top-8 h-64 w-64 rounded-full bg-orange-400/20 blur-3xl" />
      <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="mb-8 max-w-2xl"
        >
          <p className="mb-2 inline-flex items-center gap-2 text-sm font-semibold uppercase tracking-wider text-orange-300">
            <Sparkles className="h-4 w-4" />
            AI trip picker
          </p>
          <h2 className="font-display text-3xl font-semibold text-white sm:text-4xl">
            Tell us the vibe. We’ll pick Jharkhand trips.
          </h2>
          <p className="mt-3 text-white/75">
            Choose a mood, place and budget — Jharkhand Tourism ranks live packages
            for you.
          </p>
        </motion.div>

        <div className="rounded-2xl border border-white/10 bg-white/5 p-5 backdrop-blur sm:p-6">
          <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-white/60">
            Vibe
          </p>
          <div className="mb-5 flex flex-wrap gap-2">
            {VIBES.map((v) => (
              <button
                key={v.id}
                type="button"
                onClick={() => setVibe(v.id)}
                className={`rounded-full px-3.5 py-1.5 text-sm font-medium transition ${
                  vibe === v.id
                    ? "bg-orange-500 text-white"
                    : "bg-white/10 text-white hover:bg-white/20"
                }`}
              >
                {v.label}
              </button>
            ))}
          </div>

          <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-white/60">
            Destination
          </p>
          <div className="mb-5 flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => setDestination("")}
              className={`rounded-full px-3.5 py-1.5 text-sm font-medium ${
                !destination
                  ? "bg-orange-500 text-white"
                  : "bg-white/10 text-white hover:bg-white/20"
              }`}
            >
              Surprise me
            </button>
            {destinations.map((d) => (
              <button
                key={d}
                type="button"
                onClick={() => setDestination(d)}
                className={`rounded-full px-3.5 py-1.5 text-sm font-medium ${
                  destination === d
                    ? "bg-orange-500 text-white"
                    : "bg-white/10 text-white hover:bg-white/20"
                }`}
              >
                {d}
              </button>
            ))}
          </div>

          <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-white/60">
            Budget
          </p>
          <div className="mb-6 flex flex-wrap gap-2">
            {BUDGETS.map((b) => (
              <button
                key={b.id}
                type="button"
                onClick={() => setBudget(b.id)}
                className={`rounded-full px-3.5 py-1.5 text-sm font-medium ${
                  budget === b.id
                    ? "bg-orange-500 text-white"
                    : "bg-white/10 text-white hover:bg-white/20"
                }`}
              >
                {b.label}
              </button>
            ))}
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={() => run()}
              disabled={isLoading}
              className="inline-flex items-center gap-2 rounded-full bg-orange-500 px-5 py-2.5 text-sm font-semibold text-white hover:bg-orange-600 disabled:opacity-60"
            >
              {isLoading ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Sparkles className="h-4 w-4" />
              )}
              Recommend trips
            </button>
            <button
              type="button"
              onClick={() =>
                openTourismAi("Help me pick a Jharkhand trip", false)
              }
              className="text-sm font-medium text-orange-200 underline-offset-2 hover:underline"
            >
              Or chat with Jharkhand Tourism
            </button>
            {data && (
              <button
                type="button"
                onClick={() => reset()}
                className="text-sm text-white/60 hover:text-white"
              >
                Clear
              </button>
            )}
          </div>
        </div>

        {isError && (
          <p className="mt-6 text-sm text-orange-200">
            The assistant is busy. Try again, or browse all trips.
          </p>
        )}

        {data?.headline && (
          <p className="mt-8 text-lg font-medium text-white">{data.headline}</p>
        )}

        {matched.length > 0 && (
          <div className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {matched.map(({ trip, reason }) => (
              <div key={trip._id}>
                <TripCard trip={trip} />
                {reason && (
                  <p className="mt-2 text-sm text-white/70">{reason}</p>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
