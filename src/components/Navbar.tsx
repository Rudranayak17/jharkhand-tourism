import React, { useEffect, useMemo, useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  User,
  Menu,
  X,
  LogOut,
  Search,
  Phone,
  ChevronDown,
  MapPin,
  Award,
  Users,
  PlaneTakeoff,
  LayoutGrid,
} from "lucide-react";
import JharkhandLogo from "@/components/brand/JharkhandLogo";
import LanguageSwitcher from "@/components/LanguageSwitcher";
import { logout, selectCurrentUser } from "@/store/reducer/auth";
import { useDispatch, useSelector } from "react-redux";
import * as Dialog from "@radix-ui/react-dialog";
import { cn } from "@/lib/utils";
import { useGettripsQuery } from "@/store/api/trips";
import { useTranslation } from "react-i18next";
import {
  TOUR_TYPE_LABELS,
  filterTripsByCategory,
  filterTripsByDestination,
  getCategoriesFromTrips,
  getTripDestination,
  getUniqueDestinations,
  slugify,
  filterJharkhandTrips,
} from "@/utils/tripDestinations";

type OpenMenu = "tour" | "special" | "more" | "admin" | null;

const HELPLINE = "+91 8767989624";

export const Navbar: React.FC = () => {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const user = useSelector(selectCurrentUser);

  const [query, setQuery] = useState("");
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const [isLogoutModalOpen, setIsLogoutModalOpen] = useState(false);
  const [openMenu, setOpenMenu] = useState<OpenMenu>(null);
  const [tourType, setTourType] = useState<string>("");
  const [hoverState, setHoverState] = useState<string | null>(null);
  const navRef = useRef<HTMLDivElement>(null);
  /** Delay closing so pointer can move from nav item into the dropdown panel */
  const closeMenuTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const clearCloseMenuTimer = () => {
    if (closeMenuTimer.current) {
      clearTimeout(closeMenuTimer.current);
      closeMenuTimer.current = null;
    }
  };

  /** Open a desktop nav dropdown on hover */
  const openNavMenu = (m: OpenMenu) => {
    clearCloseMenuTimer();
    setOpenMenu(m);
  };

  /** Schedule close when leaving nav item / panel (desktop hover UX) */
  const scheduleCloseNavMenu = () => {
    clearCloseMenuTimer();
    closeMenuTimer.current = setTimeout(() => {
      setOpenMenu(null);
      closeMenuTimer.current = null;
    }, 120);
  };

  useEffect(() => {
    return () => clearCloseMenuTimer();
  }, []);

  const { data: tripsData } = useGettripsQuery({});

  const trips = useMemo(() => {
    if (!tripsData) return [];
    const list = Array.isArray(tripsData) ? tripsData : tripsData?.data ?? [];
    return filterJharkhandTrips(list);
  }, [tripsData]);

  const categories = useMemo(() => getCategoriesFromTrips(trips), [trips]);
  const destinations = useMemo(() => getUniqueDestinations(trips), [trips]);

  // Default tour type when opening mega menu
  useEffect(() => {
    if (categories.length && !tourType) {
      setTourType(categories[0]);
    }
  }, [categories, tourType]);

  const filteredByType = useMemo(
    () => filterTripsByCategory(trips, tourType || categories[0] || ""),
    [trips, tourType, categories]
  );

  const destinationsForType = useMemo(
    () => getUniqueDestinations(filteredByType),
    [filteredByType]
  );

  const activeState = hoverState || destinationsForType[0] || null;

  const tripsForState = useMemo(() => {
    if (!activeState) return [];
    return filterTripsByDestination(filteredByType, activeState).slice(0, 6);
  }, [filteredByType, activeState]);

  const suggestions = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return [];
    return trips
      .filter((tr: any) => {
        const title = (tr?.title ?? "").toLowerCase();
        const location = (tr?.location ?? "").toLowerCase();
        return title.includes(q) || location.includes(q);
      })
      .slice(0, 6);
  }, [query, trips]);

  // Close mega menu on outside click
  useEffect(() => {
    const onDoc = (e: MouseEvent) => {
      if (!navRef.current?.contains(e.target as Node)) setOpenMenu(null);
    };
    document.addEventListener("mousedown", onDoc);
    return () => document.removeEventListener("mousedown", onDoc);
  }, []);

  const goToTrip = (trip: any) => {
    navigate(`/trips/${trip._id}`, { state: { trip } });
    setQuery("");
    setOpenMenu(null);
    setIsDrawerOpen(false);
  };

  const handleLogout = () => {
    dispatch(logout());
    setIsLogoutModalOpen(false);
    navigate("/");
  };

  return (
    <>
      <div
        ref={navRef}
        className="sticky top-0 z-50 w-full border-b border-forest/10 bg-cream/95 shadow-sm backdrop-blur-md"
      >
        {/* ========== LANGUAGE BAR (all India languages) ========== */}
        <div
          className="bg-forest text-cream"
          data-no-translate
          translate="no"
        >
          <div className="mx-auto flex max-w-7xl items-center justify-between gap-3 px-4 py-1.5 sm:px-6 lg:px-8">
            <p className="min-w-0 truncate text-[11px] font-medium tracking-wide text-cream/80 sm:text-xs">
              भारत की भाषाएँ · Languages of India · Auto-translate
            </p>
            <LanguageSwitcher variant="bar" />
          </div>
        </div>

        {/* ========== TOP BAR ========== */}
        <div className="border-b border-forest/10 bg-cream">
          <div className="mx-auto flex  flex-wrap items-center gap-3 px-4 py-2.5 sm:px-6 lg:px-8">
            <JharkhandLogo />

            {/* Search */}
            <div className="relative order-last w-full flex-1 md:order-none md:mx-4 md:max-w-md lg:max-w-lg">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder={t("nav.searchPlaceholder") || "Search Trips"}
                className="w-full rounded-full border border-forest/15 bg-white py-2 pl-9 pr-4 text-sm outline-none transition focus:border-terracotta focus:bg-white focus:ring-2 focus:ring-terracotta/20"
              />
              {query && (
                <div className="absolute top-11 z-[60] w-full overflow-hidden rounded-xl border border-slate-200 bg-white shadow-xl">
                  {suggestions.length > 0 ? (
                    suggestions.map((trip: any) => (
                      <button
                        key={trip._id}
                        type="button"
                        onClick={() => goToTrip(trip)}
                        className="flex w-full items-center gap-3 px-4 py-3 text-left hover:bg-orange-50"
                      >
                        <PlaneTakeoff className="h-4 w-4 text-orange-500" />
                        <div className="min-w-0">
                          <div className="truncate text-sm font-semibold text-slate-800">
                            {trip.title}
                          </div>
                          <div className="text-xs text-slate-500">
                            {trip.location} · {getTripDestination(trip)}
                          </div>
                        </div>
                      </button>
                    ))
                  ) : (
                    <div className="p-3 text-sm text-slate-500">
                      {t("nav.noTripsFound")}
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* Trust + helpline */}
            <div className="ml-auto hidden items-center gap-3 lg:flex">
              <div className="flex items-center gap-1.5 rounded-full border border-forest/15 bg-forest-soft px-2.5 py-1 text-[11px] font-semibold text-forest">
                <Award className="h-3.5 w-3.5" />
                Land of forests
              </div>
              <div className="flex items-center gap-1.5 rounded-full border border-forest/10 bg-white px-2.5 py-1 text-[11px] font-semibold text-forest-mid">
                <Users className="h-3.5 w-3.5 text-terracotta" />
                Ranchi · Latehar · Khunti
              </div>
              <a
                href={`tel:${HELPLINE.replace(/\s/g, "")}`}
                className="inline-flex items-center gap-1.5 rounded-full bg-forest px-3 py-1.5 text-xs font-bold text-cream shadow-sm"
              >
                <Phone className="h-3.5 w-3.5" />
                {HELPLINE}
              </a>
              {user ? (
                <button
                  type="button"
                  onClick={() => setIsLogoutModalOpen(true)}
                  className="inline-flex items-center gap-1 rounded-full border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                >
                  <LogOut className="h-3.5 w-3.5" />
                  {t("nav.logout")}
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => navigate("/signin")}
                  className="inline-flex items-center gap-1 rounded-full border border-orange-200 bg-orange-50 px-3 py-1.5 text-xs font-semibold text-orange-700 hover:bg-orange-100"
                >
                  <User className="h-3.5 w-3.5" />
                  {t("nav.signIn")}
                </button>
              )}
            </div>

            {/* Mobile controls */}
            <div className="ml-auto flex items-center gap-2 lg:hidden">
              <a
                href={`tel:${HELPLINE.replace(/\s/g, "")}`}
                className="rounded-full bg-forest p-2 text-cream"
              >
                <Phone className="h-4 w-4" />
              </a>
              <button
                type="button"
                className="rounded-lg p-2 hover:bg-slate-100"
                onClick={() => setIsDrawerOpen(true)}
              >
                <Menu className="h-6 w-6" />
              </button>
            </div>
          </div>
        </div>

        {/* ========== BOTTOM NAV (desktop) — expand on hover ========== */}
        <div
          className="relative hidden border-b border-forest/10 bg-white/70 lg:block"
          onMouseLeave={scheduleCloseNavMenu}
          onMouseEnter={clearCloseMenuTimer}
        >
          <div className="mx-auto flex max-w-7xl items-center gap-1 px-4 sm:px-6 lg:px-8">
            {user?.role === "admin" && (
              <NavItem
                label={t("nav.admin")}
                active={openMenu === "admin"}
                onMouseEnter={() => openNavMenu("admin")}
                hasDropdown
              />
            )}

            <NavItem
              label="Experiences"
              active={openMenu === "tour"}
              onMouseEnter={() => openNavMenu("tour")}
              hasDropdown
            />

            <NavItem
              label="Places"
              active={openMenu === "special"}
              onMouseEnter={() => openNavMenu("special")}
              hasDropdown
            />

            <Link
              to="/gallery"
              className="px-4 py-3 text-sm font-semibold text-slate-700 transition hover:text-orange-600"
              onMouseEnter={() => setOpenMenu(null)}
              onClick={() => setOpenMenu(null)}
            >
              {t("nav.gallery")}
            </Link>

            <Link
              to="/contact"
              className="px-4 py-3 text-sm font-semibold text-slate-700 transition hover:text-orange-600"
              onMouseEnter={() => setOpenMenu(null)}
              onClick={() => setOpenMenu(null)}
            >
              {t("nav.contact")}
            </Link>

            <NavItem
              label="More"
              active={openMenu === "more"}
              onMouseEnter={() => openNavMenu("more")}
              hasDropdown
            />

            {user && (
              <Link
                to="/profile"
                className="ml-auto px-4 py-3 text-sm font-semibold text-slate-700 hover:text-orange-600"
                onMouseEnter={() => setOpenMenu(null)}
                onClick={() => setOpenMenu(null)}
              >
                {t("nav.profile")}
              </Link>
            )}
          </div>

          {/* ---- Tour mega menu ---- */}
          {openMenu === "tour" && (
            <div
              className="absolute left-0 right-0 top-full z-50 border-b border-slate-200 bg-white shadow-2xl"
              onMouseEnter={clearCloseMenuTimer}
            >
              <div className="mx-auto grid max-w-7xl grid-cols-12 gap-0 px-4 py-5 sm:px-6 lg:px-8">
                {/* Tour types */}
                <div className="col-span-3 border-r border-slate-100 pr-4">
                  <p className="mb-3 text-xs font-bold uppercase tracking-wider text-orange-600">
                    Tour Types
                  </p>
                  <ul className="space-y-1">
                    {categories.map((cat) => (
                      <li key={cat}>
                        <button
                          type="button"
                          onMouseEnter={() => setTourType(cat)}
                          onClick={() => {
                            setTourType(cat);
                            navigate(`/trips?category=${encodeURIComponent(cat)}`);
                            setOpenMenu(null);
                          }}
                          className={cn(
                            "w-full rounded-lg px-3 py-2.5 text-left text-sm font-semibold transition",
                            tourType === cat
                              ? "bg-orange-50 text-orange-700"
                              : "text-slate-700 hover:bg-slate-50"
                          )}
                        >
                          {TOUR_TYPE_LABELS[cat] || cat}
                        </button>
                      </li>
                    ))}
                    <li>
                      <Link
                        to="/trips"
                        onClick={() => setOpenMenu(null)}
                        className="mt-2 block px-3 py-2 text-sm font-semibold text-orange-600 hover:underline"
                      >
                        View all trips →
                      </Link>
                    </li>
                  </ul>
                </div>

                {/* Destinations / States grid */}
                <div className="col-span-5 px-4">
                  <p className="mb-3 text-xs font-bold uppercase tracking-wider text-orange-600">
                    Tours
                  </p>
                  <div className="grid grid-cols-3 gap-2.5">
                    {destinationsForType.map((dest) => {
                      const count = filterTripsByDestination(
                        filteredByType,
                        dest
                      ).length;
                      const thumb = filterTripsByDestination(
                        filteredByType,
                        dest
                      )[0];
                      const img =
                        thumb?.banner ||
                        thumb?.banners?.[0] ||
                        null;
                      return (
                        <button
                          key={dest}
                          type="button"
                          onMouseEnter={() => setHoverState(dest)}
                          onClick={() => {
                            navigate(`/destinations/${slugify(dest)}`);
                            setOpenMenu(null);
                          }}
                          className={cn(
                            "group relative overflow-hidden rounded-xl border text-center transition",
                            activeState === dest
                              ? "border-orange-400 shadow-md ring-2 ring-orange-200"
                              : "border-slate-200 hover:border-orange-300 hover:shadow-sm"
                          )}
                        >
                          <div className="relative h-16 w-full bg-gradient-to-br from-orange-100 to-amber-50">
                            {img ? (
                              <img
                                src={img}
                                alt=""
                                className="h-full w-full object-cover"
                              />
                            ) : (
                              <MapPin className="absolute left-1/2 top-1/2 h-5 w-5 -translate-x-1/2 -translate-y-1/2 text-orange-400" />
                            )}
                            <div className="absolute inset-0 bg-gradient-to-t from-black/50 to-transparent" />
                          </div>
                          <div className="bg-white px-2 py-2">
                            <div
                              className={cn(
                                "truncate text-xs font-bold",
                                activeState === dest
                                  ? "text-orange-700"
                                  : "text-slate-800"
                              )}
                            >
                              {dest}
                            </div>
                            <div className="text-[10px] font-medium text-slate-500">
                              {count} tour{count === 1 ? "" : "s"}
                            </div>
                          </div>
                        </button>
                      );
                    })}
                    {destinationsForType.length === 0 && (
                      <p className="col-span-3 text-sm text-slate-500">
                        No destinations for this tour type yet.
                      </p>
                    )}
                  </div>
                </div>

                {/* Preview trips for hovered state */}
                <div className="col-span-4 border-l border-slate-100 pl-4">
                  <p className="mb-3 text-sm font-bold text-slate-900">
                    {activeState || "Select destination"}
                  </p>
                  {activeState ? (
                    <>
                      <ul className="max-h-64 space-y-0.5 overflow-y-auto">
                        {tripsForState.map((trip: any) => {
                          const days =
                            trip.durationDays ||
                            trip.days ||
                            (String(trip.duration || "").match(/(\d+)/)?.[1]
                              ? `${String(trip.duration).match(/(\d+)/)?.[1]}D`
                              : "1D");
                          const badge =
                            typeof days === "number" ? `${days}D` : days;
                          return (
                            <li key={trip._id}>
                              <button
                                type="button"
                                onClick={() => goToTrip(trip)}
                                className="flex w-full items-center justify-between gap-2 rounded-lg px-2 py-2.5 text-left hover:bg-orange-50"
                              >
                                <span className="flex min-w-0 items-start gap-2">
                                  <LayoutGrid className="mt-0.5 h-3.5 w-3.5 shrink-0 text-orange-500" />
                                  <span className="text-sm font-medium text-slate-800 line-clamp-2">
                                    {trip.title}
                                  </span>
                                </span>
                                <span className="shrink-0 rounded-md bg-slate-100 px-1.5 py-0.5 text-[10px] font-bold text-slate-600">
                                  {badge}
                                </span>
                              </button>
                            </li>
                          );
                        })}
                        {tripsForState.length === 0 && (
                          <li className="text-sm text-slate-500">
                            No tours listed.
                          </li>
                        )}
                      </ul>
                      <button
                        type="button"
                        onClick={() => {
                          navigate(`/destinations/${slugify(activeState)}`);
                          setOpenMenu(null);
                        }}
                        className="mt-3 w-full rounded-xl border-2 border-orange-500 bg-white py-2 text-sm font-bold text-orange-600 transition hover:bg-orange-500 hover:text-white"
                      >
                        See more
                      </button>
                    </>
                  ) : (
                    <p className="text-sm text-slate-500">
                      Hover a destination to preview tours.
                    </p>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* ---- Places dropdown ---- */}
          {openMenu === "special" && (
            <div
              className="absolute left-0 right-0 top-full z-50 border-b border-forest/10 bg-cream shadow-xl"
              onMouseEnter={clearCloseMenuTimer}
            >
              <div className="mx-auto grid max-w-7xl grid-cols-2 gap-3 px-4 py-6 sm:grid-cols-4 sm:px-6 lg:px-8">
                {destinations.map((dest) => (
                  <Link
                    key={dest}
                    to={`/destinations/${slugify(dest)}`}
                    onClick={() => setOpenMenu(null)}
                    className="rounded-2xl border border-forest/10 bg-white px-4 py-3 text-sm font-semibold text-forest transition hover:border-terracotta/40 hover:bg-forest-soft"
                  >
                    <span className="flex items-center gap-2">
                      <MapPin className="h-3.5 w-3.5 text-terracotta" />
                      {dest}
                    </span>
                  </Link>
                ))}
              </div>
            </div>
          )}

          {/* ---- More dropdown ---- */}
          {openMenu === "more" && (
            <div
              className="absolute left-0 right-0 top-full z-50 border-b border-slate-200 bg-white shadow-xl"
              onMouseEnter={clearCloseMenuTimer}
            >
              <div className="mx-auto flex max-w-7xl flex-wrap gap-2 px-4 py-4 sm:px-6 lg:px-8">
                {[
                  { label: "Testimonials", to: "/testimonials" },
                  { label: "About Us", to: "/about-us" },
                  { label: "Privacy Policy", to: "/privacy-policy" },
                  { label: "Terms & Conditions", to: "/terms-condition" },
                ].map((item) => (
                  <Link
                    key={item.to}
                    to={item.to}
                    onClick={() => setOpenMenu(null)}
                    className="rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-semibold text-slate-800 hover:border-orange-300 hover:bg-orange-50"
                  >
                    {item.label}
                  </Link>
                ))}
              </div>
            </div>
          )}

          {/* ---- Admin dropdown ---- */}
          {openMenu === "admin" && user?.role === "admin" && (
            <div
              className="absolute left-0 top-full z-50 min-w-[240px] rounded-b-xl border border-t-0 border-slate-200 bg-white py-2 shadow-xl sm:left-4 lg:left-[max(1rem,calc((100%-80rem)/2+1rem))]"
              onMouseEnter={clearCloseMenuTimer}
            >
              <div className="flex flex-col">
                {[
                  { label: "Home Layout", to: "/admin/dashboard" },
                  { label: "Trips", to: "/admin/trips" },
                  { label: "Special Sections", to: "/admin/special_sections" },
                  { label: "Bookings", to: "/admin/booked" },
                  { label: "Gallery", to: "/admin/gallery" },
                  { label: "Locations", to: "/admin/pickup-locations" },
                  { label: "Terms & Conditions", to: "/admin/term-and-condition" },
                  { label: "More →", to: "/admin/users" },
                ].map((item) => (
                  <Link
                    key={item.to}
                    to={item.to}
                    onClick={() => setOpenMenu(null)}
                    className="px-5 py-2.5 text-sm font-semibold text-slate-800 hover:bg-orange-50 hover:text-orange-700"
                  >
                    {item.label}
                  </Link>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Logout modal */}
      {isLogoutModalOpen && (
        <div className="fixed inset-0 z-[70] flex items-center justify-center bg-black/40 p-4">
          <div className="w-full max-w-sm rounded-2xl bg-white p-6 shadow-xl">
            <h3 className="text-lg font-semibold text-slate-900">
              {t("nav.logout")}?
            </h3>
            <div className="mt-5 flex justify-end gap-2">
              <button
                type="button"
                className="rounded-lg px-4 py-2 text-sm text-slate-600 hover:bg-slate-100"
                onClick={() => setIsLogoutModalOpen(false)}
              >
                {t("common.cancel")}
              </button>
              <button
                type="button"
                className="rounded-lg bg-orange-500 px-4 py-2 text-sm font-semibold text-white hover:bg-orange-600"
                onClick={handleLogout}
              >
                {t("nav.logout")}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Mobile drawer */}
      <Dialog.Root open={isDrawerOpen} onOpenChange={setIsDrawerOpen}>
        <Dialog.Portal>
          <Dialog.Overlay className="fixed inset-0 z-40 bg-forest-deep/50 backdrop-blur-sm" />
          <Dialog.Content className="fixed inset-y-0 right-0 z-50 flex h-full w-[min(22rem,92vw)] flex-col overflow-y-auto bg-cream p-5 shadow-2xl">
            <div className="mb-6 flex items-center justify-between">
              <JharkhandLogo compact to="/" />
              <button
                type="button"
                onClick={() => setIsDrawerOpen(false)}
                className="rounded-full bg-white p-2 text-forest shadow-sm"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="mb-5">
              <LanguageSwitcher variant="drawer" />
            </div>

            <p className="mb-2 text-[10px] font-bold uppercase tracking-[0.22em] text-terracotta">
              Plan a journey
            </p>
            <div className="space-y-1">
              <MobileLink to="/trips" onClick={() => setIsDrawerOpen(false)}>
                All experiences
              </MobileLink>
              {categories.map((cat) => (
                <MobileLink
                  key={cat}
                  to={`/trips?category=${encodeURIComponent(cat)}`}
                  onClick={() => setIsDrawerOpen(false)}
                >
                  {TOUR_TYPE_LABELS[cat] || cat}
                </MobileLink>
              ))}
            </div>

            <p className="mb-2 mt-6 text-[10px] font-bold uppercase tracking-[0.22em] text-terracotta">
              Places in Jharkhand
            </p>
            <div className="grid grid-cols-1 gap-1.5">
              {destinations.slice(0, 12).map((d) => (
                <Link
                  key={d}
                  to={`/destinations/${slugify(d)}`}
                  onClick={() => setIsDrawerOpen(false)}
                  className="flex items-center gap-2 rounded-xl bg-white px-3 py-2.5 text-sm font-semibold text-forest shadow-sm ring-1 ring-forest/5"
                >
                  <MapPin className="h-3.5 w-3.5 text-terracotta" />
                  {d}
                </Link>
              ))}
            </div>

            <div className="mt-6 space-y-1 border-t border-forest/10 pt-4">
              <MobileLink to="/gallery" onClick={() => setIsDrawerOpen(false)}>
                Gallery
              </MobileLink>
              <MobileLink to="/about-us" onClick={() => setIsDrawerOpen(false)}>
                About
              </MobileLink>
              <MobileLink to="/testimonials" onClick={() => setIsDrawerOpen(false)}>
                Stories
              </MobileLink>
              <MobileLink to="/contact" onClick={() => setIsDrawerOpen(false)}>
                Visit desk
              </MobileLink>
              <MobileLink
                to="/privacy-policy"
                onClick={() => setIsDrawerOpen(false)}
              >
                Privacy
              </MobileLink>
              <MobileLink
                to="/terms-condition"
                onClick={() => setIsDrawerOpen(false)}
              >
                Terms
              </MobileLink>
            </div>
            {user?.role === "admin" && (
              <MobileLink
                to="/admin/dashboard"
                onClick={() => setIsDrawerOpen(false)}
              >
                Admin
              </MobileLink>
            )}
            {user ? (
              <>
                <MobileLink
                  to="/profile"
                  onClick={() => setIsDrawerOpen(false)}
                >
                  {t("nav.profile")}
                </MobileLink>
                <button
                  type="button"
                  onClick={handleLogout}
                  className="mt-4 w-full rounded-full bg-forest py-2.5 text-sm font-bold text-cream"
                >
                  {t("nav.logout")}
                </button>
              </>
            ) : (
              <button
                type="button"
                onClick={() => {
                  setIsDrawerOpen(false);
                  navigate("/signin");
                }}
                className="mt-4 w-full rounded-full bg-terracotta py-2.5 text-sm font-bold text-white"
              >
                Book as guest
              </button>
            )}
          </Dialog.Content>
        </Dialog.Portal>
      </Dialog.Root>
    </>
  );
};

function NavItem({
  label,
  active,
  onMouseEnter,
  hasDropdown,
}: {
  label: string;
  active?: boolean;
  onMouseEnter?: () => void;
  hasDropdown?: boolean;
}) {
  return (
    <button
      type="button"
      onMouseEnter={onMouseEnter}
      className={cn(
        "inline-flex items-center gap-1 px-4 py-3 text-sm font-semibold transition",
        active
          ? "border-b-2 border-terracotta text-terracotta"
          : "border-b-2 border-transparent text-forest hover:text-terracotta"
      )}
    >
      {label}
      {hasDropdown && (
        <ChevronDown
          className={cn("h-3.5 w-3.5 transition", active && "rotate-180")}
        />
      )}
    </button>
  );
}

function MobileLink({
  to,
  children,
  onClick,
}: {
  to: string;
  children: React.ReactNode;
  onClick: () => void;
}) {
  return (
    <Link
      to={to}
      onClick={onClick}
      className="block rounded-lg px-3 py-2.5 text-sm font-semibold text-forest hover:bg-forest-soft"
    >
      {children}
    </Link>
  );
}

export default Navbar;
