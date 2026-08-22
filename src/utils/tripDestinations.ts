/**
 * Helpers to group trips by destination "state" for navbar mega-menu
 * and destination detail pages.
 *
 * Prefer the admin-selected `trip.state` field. Fall back to keyword
 * matching on title for older trips that predate the field.
 */

/** Preset destinations shown in Create/Edit trip State dropdown. */
export const PRESET_STATES = [
  "Netarhat",
  "Upper Ghagri Falls",
  "Lower Ghagri Falls",
  "Indra Waterfall",
  "Hargaddi Chokahatu",
  "Hizla Pahar",
  "Khunti tribal villages",
  "Saranda Forest",
] as const;

export const JHARKHAND_DESTINATIONS = [...PRESET_STATES];

/** @deprecated use PRESET_STATES — kept for keyword fallback matching */
export const DESTINATION_KEYWORDS = [...PRESET_STATES];

export const TOUR_TYPE_LABELS: Record<string, string> = {
  Eco: "Eco",
  "Eco/Adventure": "Eco / Adventure",
  "Hidden/Eco": "Hidden / Eco",
  "Cultural/Heritage": "Cultural / Heritage",
  Cultural: "Cultural",
  "Rural/Cultural": "Rural / Cultural",
  "One Day Tours": "One Day Tour",
  "Stay Package": "Stay Packages",
};

/** Categories hidden from public website navigation / trip tabs */
export const HIDDEN_PUBLIC_CATEGORIES = new Set(["Interconnected Tours"]);

export function slugify(text: string): string {
  return String(text || "")
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

export function getTripDestination(trip: {
  title?: string;
  location?: string;
  state?: string;
}): string {
  // Admin-selected state wins (explicit management)
  if (trip.state?.trim()) return trip.state.trim();

  const title = trip.title || "";
  const titleLower = title.toLowerCase();
  for (const d of DESTINATION_KEYWORDS) {
    if (titleLower.includes(d.toLowerCase())) return d;
  }
  // fall back to departure location
  if (trip.location?.trim()) return trip.location.trim();
  return "Other";
}

/** Merge preset list with states already used on trips (for dropdowns). */
export function getStateOptions(trips: any[] = []): string[] {
  const set = new Set<string>(PRESET_STATES as unknown as string[]);
  for (const t of trips) {
    if (t?.state?.trim()) set.add(String(t.state).trim());
  }
  return Array.from(set).sort((a, b) => a.localeCompare(b));
}

export function getDestinationSlug(name: string): string {
  return slugify(name);
}

export function findDestinationFromSlug(
  slug: string,
  trips: any[]
): string | null {
  const destinations = [
    ...new Set([...JHARKHAND_DESTINATIONS, ...getUniqueDestinations(trips)]),
  ];
  const match = destinations.find((d) => slugify(d) === slug);
  return match || null;
}

export function getUniqueDestinations(trips: any[]): string[] {
  const set = new Set<string>();
  for (const t of trips) {
    set.add(getTripDestination(t));
  }
  return Array.from(set).sort((a, b) => a.localeCompare(b));
}

export function filterTripsByDestination(
  trips: any[],
  destination: string
): any[] {
  return trips.filter((t) => getTripDestination(t) === destination);
}

export function filterTripsByCategory(trips: any[], category: string): any[] {
  if (!category || category === "All") return trips;
  return trips.filter((t) => t.category === category);
}

export function getCategoriesFromTrips(trips: any[]): string[] {
  const set = new Set<string>();
  for (const t of trips) {
    if (t.category && !HIDDEN_PUBLIC_CATEGORIES.has(t.category)) {
      set.add(t.category);
    }
  }
  // Prefer known order (no Interconnected — shown via One Day / Stay instead)
  const order = [
    "Eco",
    "Eco/Adventure",
    "Hidden/Eco",
    "Cultural/Heritage",
    "Cultural",
    "Rural/Cultural",
  ];
  const list = Array.from(set);
  list.sort((a, b) => {
    const ia = order.indexOf(a);
    const ib = order.indexOf(b);
    if (ia === -1 && ib === -1) return a.localeCompare(b);
    if (ia === -1) return 1;
    if (ib === -1) return -1;
    return ia - ib;
  });
  return list;
}

export const STATE_DESCRIPTIONS: Record<string, string> = {
  Netarhat:
    "Forests, hills, viewpoints, waterfalls and peaceful nature — the Queen of Chotanagpur. Eco stays and sunrise points above pine and sal.",
  "Upper Ghagri Falls":
    "Trekking plus waterfall plus forest plus orchards. An eco-adventure day around Netarhat.",
  "Lower Ghagri Falls":
    "A less commercial natural attraction around Netarhat — hidden pools, forest, and quiet picnic spots.",
  "Indra Waterfall":
    "~30-ft waterfall in Latehar, surrounded by dense forest and mountains. Tubed cave is nearby.",
  "Hargaddi Chokahatu":
    "A huge Munda megalith site with thousands of standing stones — living cultural heritage.",
  "Hizla Pahar":
    "Hills of Dumka with a strong link to tribal culture and the annual Hizla tribal fair.",
  "Khunti tribal villages":
    "Rural and tribal lifestyle — homestays, courtyard meals, and local cultural experiences around Khunti.",
  "Saranda Forest":
    "A massive sal-forest landscape and biodiversity hotspot in West Singhbhum. Eco trails through one of Asia’s largest sal forests.",
  default:
    "Explore carefully curated Jharkhand tours — forests, waterfalls, heritage sites and tribal villages.",
};

export function isJharkhandTrip(trip: {
  state?: string;
  title?: string;
  location?: string;
}): boolean {
  const dest = getTripDestination(trip);
  return JHARKHAND_DESTINATIONS.some(
    (d) => d.toLowerCase() === dest.toLowerCase()
  );
}

export function filterJharkhandTrips(trips: any[] = []): any[] {
  return trips.filter(isJharkhandTrip);
}

export function getDestinationDescription(name: string): string {
  return STATE_DESCRIPTIONS[name] || STATE_DESCRIPTIONS.default;
}
