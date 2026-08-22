import { TRIP_CATEGORIES } from "@/pages/trips/TripFilters";
import { getTripDestination } from "@/utils/tripDestinations";

export type TripListFilters = {
  category: string;
  destination: string;
  minPrice: number | null;
  maxPrice: number | null;
  amenities: string[];
  search: string;
  date: string;
};

export const EMPTY_TRIP_FILTERS: TripListFilters = {
  category: "All",
  destination: "",
  minPrice: null,
  maxPrice: null,
  amenities: [],
  search: "",
  date: "",
};

export function tripPrice(trip: any): number {
  const price = Number(trip?.price) || 0;
  const discount = Number(trip?.discountPercentage) || 0;
  if (discount > 0 && discount <= 100) {
    return Math.round(price * (1 - discount / 100));
  }
  return price;
}

export function applyTripFilters(trips: any[] = [], filters: TripListFilters) {
  const q = filters.search.trim().toLowerCase();
  return trips.filter((trip) => {
    const matchesCategory =
      !filters.category ||
      filters.category === "All" ||
      trip.category === filters.category;

    const dest = getTripDestination(trip);
    const matchesDestination =
      !filters.destination || dest === filters.destination;

    const price = tripPrice(trip);
    const matchesMin =
      filters.minPrice == null || price >= Number(filters.minPrice);
    const matchesMax =
      filters.maxPrice == null || price <= Number(filters.maxPrice);

    const tripAmenities: string[] = Array.isArray(trip.amenities)
      ? trip.amenities
      : [];
    const matchesAmenities =
      !filters.amenities.length ||
      filters.amenities.every((a) => tripAmenities.includes(a));

    const hay = `${trip.title || ""} ${trip.location || ""} ${trip.state || ""} ${trip.category || ""}`.toLowerCase();
    const matchesSearch = !q || hay.includes(q);

    const dates = (trip.startDates || [])
      .map((d: any) => d?.date)
      .filter(Boolean);
    const matchesDate = !filters.date || dates.includes(filters.date);

    return (
      matchesCategory &&
      matchesDestination &&
      matchesMin &&
      matchesMax &&
      matchesAmenities &&
      matchesSearch &&
      matchesDate
    );
  });
}

export function filtersFromSearchParams(
  sp: URLSearchParams
): TripListFilters {
  const categoryRaw = sp.get("category") || "All";
  const category =
    categoryRaw === "Interconnected Tours" ? "All" : categoryRaw;
  const min = sp.get("minPrice");
  const max = sp.get("maxPrice");
  const amenities = (sp.get("amenities") || "")
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean);
  return {
    category:
      category &&
      ((TRIP_CATEGORIES as readonly string[]).includes(category) ||
        category !== "All")
        ? category
        : "All",
    destination: sp.get("destination") || "",
    minPrice: min != null && min !== "" ? Number(min) : null,
    maxPrice: max != null && max !== "" ? Number(max) : null,
    amenities,
    search: sp.get("q") || "",
    date: sp.get("date") || "",
  };
}

export function filtersToSearchParams(filters: TripListFilters): URLSearchParams {
  const sp = new URLSearchParams();
  if (filters.category && filters.category !== "All") {
    sp.set("category", filters.category);
  }
  if (filters.destination) sp.set("destination", filters.destination);
  if (filters.minPrice != null && !Number.isNaN(filters.minPrice)) {
    sp.set("minPrice", String(filters.minPrice));
  }
  if (filters.maxPrice != null && !Number.isNaN(filters.maxPrice)) {
    sp.set("maxPrice", String(filters.maxPrice));
  }
  if (filters.amenities.length) sp.set("amenities", filters.amenities.join(","));
  if (filters.search.trim()) sp.set("q", filters.search.trim());
  if (filters.date) sp.set("date", filters.date);
  return sp;
}

export function countActiveFilters(filters: TripListFilters): number {
  let n = 0;
  if (filters.category && filters.category !== "All") n++;
  if (filters.destination) n++;
  if (filters.minPrice != null) n++;
  if (filters.maxPrice != null) n++;
  if (filters.amenities.length) n++;
  if (filters.search.trim()) n++;
  if (filters.date) n++;
  return n;
}

export function aiFiltersToListFilters(raw: any): Partial<TripListFilters> {
  if (!raw || typeof raw !== "object") return {};
  const next: Partial<TripListFilters> = {};
  if (raw.category) next.category = String(raw.category);
  if (raw.destination) next.destination = String(raw.destination);
  if (raw.minPrice != null && raw.minPrice !== "") {
    next.minPrice = Number(raw.minPrice);
  }
  if (raw.maxPrice != null && raw.maxPrice !== "") {
    next.maxPrice = Number(raw.maxPrice);
  }
  if (Array.isArray(raw.amenities)) {
    next.amenities = raw.amenities.map(String).filter(Boolean);
  }
  if (raw.search) next.search = String(raw.search);
  if (raw.date) next.date = String(raw.date);
  return next;
}

export function hasAiFilters(raw: any): boolean {
  if (!raw) return false;
  return Boolean(
    raw.category ||
      raw.destination ||
      raw.minPrice != null ||
      raw.maxPrice != null ||
      (Array.isArray(raw.amenities) && raw.amenities.length) ||
      raw.search ||
      raw.date
  );
}
