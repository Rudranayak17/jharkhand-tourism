import React, { useMemo, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { Link, useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import {
  selectCurrentLoading,
  selectCurrentUser,
  logout,
} from "@/store/reducer/auth";
import UpdateProfile from "./UpdateProfile";
import { useUpdateProfile_PicMutation } from "@/store/api/auth";
import { useGetuserAllbookingQuery } from "@/store/api/booking";
import { toast } from "react-toastify";
import { mediaUrl } from "@/store/store";
import { useTranslation } from "react-i18next";
import JharkhandLogo from "@/components/brand/JharkhandLogo";
import {
  Camera,
  Mail,
  Phone,
  MapPin,
  Calendar,
  Pencil,
  Compass,
  LogOut,
  Shield,
  Ticket,
  ArrowRight,
} from "lucide-react";

const Profile: React.FC = () => {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const [UpdateProfile_Pic] = useUpdateProfile_PicMutation();
  const user = useSelector(selectCurrentUser);
  const loading = useSelector(selectCurrentLoading);
  const [isEditing, setIsEditing] = useState(false);
  const [profilePicture, setProfilePicture] = useState(
    user?.profile ? mediaUrl(user.profile) : ""
  );
  const { data: bookingData } = useGetuserAllbookingQuery(
    {},
    { skip: !user }
  );

  const bookings = useMemo(() => {
    const list = bookingData?.bookings;
    return Array.isArray(list) ? list.slice(0, 4) : [];
  }, [bookingData]);

  const handleProfilePictureChange = async (
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      const reader = new FileReader();

      reader.onload = async () => {
        const imageBase64 = reader.result as string;
        setProfilePicture(imageBase64);

        try {
          const formData = new FormData();
          formData.append("file", file);
          const response = await UpdateProfile_Pic(formData).unwrap();
          if (response.success) {
            toast.success(response.message || "Photo updated");
          }
        } catch (error) {
          console.error("Error updating profile picture:", error);
          toast.error("Failed to update profile picture. Please try again.");
        }
      };

      reader.readAsDataURL(file);
    }
  };

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-cream">
        <div className="h-12 w-12 animate-spin rounded-full border-4 border-forest border-t-transparent" />
      </div>
    );
  }

  if (!user) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-cream px-4">
        <JharkhandLogo />
        <h1 className="mt-6 font-display text-3xl font-bold text-forest">
          Sign in to your desk
        </h1>
        <p className="mt-2 max-w-md text-center text-sm text-slate-600">
          {t("profile.pleaseLogin")}
        </p>
        <button
          type="button"
          onClick={() => navigate("/signin")}
          className="mt-6 rounded-full bg-forest px-6 py-2.5 text-sm font-semibold text-cream"
        >
          Sign in
        </button>
      </div>
    );
  }

  const { email, username, createdAt, phone, address, role } = user;
  const joined = createdAt
    ? new Date(createdAt).toLocaleDateString("en-GB", {
        day: "numeric",
        month: "long",
        year: "numeric",
      })
    : "—";
  const initials = (username || email || "J")
    .split(" ")
    .map((p) => p[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  const facts = [
    { icon: Mail, label: t("profile.email"), value: email },
    { icon: Phone, label: t("profile.phone"), value: phone || "Add a number" },
    {
      icon: MapPin,
      label: t("profile.address"),
      value: address || "Add your city",
    },
    { icon: Calendar, label: t("profile.memberSince"), value: joined },
  ];

  return (
    <div className="min-h-screen bg-cream pb-20">
      <section className="relative overflow-hidden bg-gradient-to-br from-forest via-forest-mid to-[#3d6b4f] pb-24 pt-28 sm:pt-32">
        <div className="pointer-events-none absolute -left-16 top-10 h-64 w-64 rounded-full bg-white/10 blur-3xl" />
        <div className="pointer-events-none absolute -right-10 bottom-0 h-56 w-56 rounded-full bg-gold/20 blur-3xl" />
        <div className="relative mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
          <p className="text-xs font-semibold uppercase tracking-[0.22em] text-cream/70">
            Your Jharkhand desk
          </p>
          <h1 className="mt-2 font-display text-3xl font-bold text-white sm:text-4xl">
            Hello, {username}
          </h1>
          <p className="mt-2 max-w-xl text-sm text-cream/80">
            Manage your details, photo and upcoming forest, waterfall and
            village journeys.
          </p>
        </div>
      </section>

      <div className="relative z-10 mx-auto -mt-16 max-w-5xl px-4 sm:px-6 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45 }}
          className="overflow-hidden rounded-3xl border border-forest/10 bg-white shadow-xl shadow-forest-deep/10"
        >
          <div className="flex flex-col gap-6 p-6 sm:flex-row sm:items-end sm:p-8">
            <label
              htmlFor="profilePictureInput"
              className="group relative mx-auto h-28 w-28 shrink-0 cursor-pointer sm:mx-0"
            >
              {profilePicture ? (
                <img
                  src={profilePicture}
                  alt={username}
                  className="h-28 w-28 rounded-full object-cover ring-4 ring-cream"
                />
              ) : (
                <span className="flex h-28 w-28 items-center justify-center rounded-full bg-forest text-2xl font-bold text-cream ring-4 ring-cream">
                  {initials}
                </span>
              )}
              <span className="absolute inset-0 flex items-center justify-center rounded-full bg-forest/55 opacity-0 transition group-hover:opacity-100">
                <Camera className="h-6 w-6 text-white" />
              </span>
              <input
                id="profilePictureInput"
                type="file"
                accept="image/*"
                onChange={handleProfilePictureChange}
                className="hidden"
              />
            </label>

            <div className="flex-1 text-center sm:text-left">
              <div className="flex flex-wrap items-center justify-center gap-2 sm:justify-start">
                <h2 className="font-display text-2xl font-bold text-forest">
                  {username}
                </h2>
                {role && (
                  <span className="inline-flex items-center gap-1 rounded-full bg-forest-soft px-2.5 py-0.5 text-[11px] font-bold uppercase tracking-wide text-forest">
                    <Shield className="h-3 w-3" />
                    {role}
                  </span>
                )}
              </div>
              <p className="mt-1 text-sm text-slate-500">{email}</p>
              <p className="mt-1 text-xs text-slate-400">
                Hover the photo to change it
              </p>
            </div>

            <div className="flex flex-wrap justify-center gap-2 sm:justify-end">
              <button
                type="button"
                onClick={() => setIsEditing(true)}
                className="inline-flex items-center gap-2 rounded-full bg-forest px-4 py-2 text-sm font-semibold text-cream hover:bg-forest-mid"
              >
                <Pencil className="h-4 w-4" />
                {t("profile.editProfile")}
              </button>
              <button
                type="button"
                onClick={() => {
                  dispatch(logout());
                  navigate("/");
                }}
                className="inline-flex items-center gap-2 rounded-full border border-forest/15 bg-cream px-4 py-2 text-sm font-semibold text-forest hover:bg-white"
              >
                <LogOut className="h-4 w-4" />
                Sign out
              </button>
            </div>
          </div>
        </motion.div>

        <div className="mt-8 grid gap-6 lg:grid-cols-3">
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.08 }}
            className="rounded-3xl border border-forest/10 bg-white p-6 shadow-sm lg:col-span-2"
          >
            <h3 className="font-display text-xl font-bold text-forest">
              Account details
            </h3>
            <div className="mt-5 grid gap-4 sm:grid-cols-2">
              {facts.map((item) => {
                const Icon = item.icon;
                return (
                  <div
                    key={item.label}
                    className="flex items-start gap-3 rounded-2xl bg-cream/70 p-4"
                  >
                    <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-forest-soft text-forest">
                      <Icon className="h-4 w-4" />
                    </span>
                    <div className="min-w-0">
                      <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                        {item.label}
                      </p>
                      <p className="mt-0.5 truncate text-sm font-semibold text-slate-800">
                        {item.value}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.12 }}
            className="space-y-3 rounded-3xl border border-forest/10 bg-forest p-6 text-cream shadow-sm"
          >
            <h3 className="font-display text-xl font-bold">Plan a journey</h3>
            <p className="text-sm text-cream/75">
              Forests, falls and village stays from Ranchi.
            </p>
            <Link
              to="/trips"
              className="flex items-center justify-between rounded-2xl bg-white/10 px-4 py-3 text-sm font-semibold hover:bg-white/15"
            >
              <span className="inline-flex items-center gap-2">
                <Compass className="h-4 w-4" />
                Browse trips
              </span>
              <ArrowRight className="h-4 w-4" />
            </Link>
            <Link
              to="/gallery"
              className="flex items-center justify-between rounded-2xl bg-white/10 px-4 py-3 text-sm font-semibold hover:bg-white/15"
            >
              <span className="inline-flex items-center gap-2">
                <Ticket className="h-4 w-4" />
                Gallery
              </span>
              <ArrowRight className="h-4 w-4" />
            </Link>
            <a
              href="tel:+918767989624"
              className="flex items-center justify-between rounded-2xl bg-terracotta px-4 py-3 text-sm font-semibold text-white hover:bg-terracotta-dark"
            >
              Call +91 8767989624
              <Phone className="h-4 w-4" />
            </a>
          </motion.div>
        </div>

        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.16 }}
          className="mt-6 rounded-3xl border border-forest/10 bg-white p-6 shadow-sm"
        >
          <div className="mb-4 flex items-center justify-between">
            <h3 className="font-display text-xl font-bold text-forest">
              {t("profile.myBookings")}
            </h3>
            <Link
              to="/trips"
              className="text-sm font-semibold text-terracotta hover:underline"
            >
              Book another →
            </Link>
          </div>
          {bookings.length === 0 ? (
            <p className="rounded-2xl bg-cream/70 px-4 py-8 text-center text-sm text-slate-500">
              No journeys yet. Pick a forest, waterfall or village stay.
            </p>
          ) : (
            <ul className="space-y-3">
              {bookings.map((b: any) => (
                <li
                  key={b._id}
                  className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-forest/10 bg-cream/50 px-4 py-3"
                >
                  <div>
                    <p className="font-semibold text-forest">
                      {b.trip?.title || "Jharkhand trip"}
                    </p>
                    <p className="text-xs text-slate-500">
                      {b.selectedDate || "Date TBC"} ·{" "}
                      {b.paymentStatus || b.status || "confirmed"}
                    </p>
                  </div>
                  {b.trip?._id && (
                    <Link
                      to={`/trips/${b.trip._id}`}
                      className="text-xs font-bold uppercase tracking-wide text-terracotta"
                    >
                      View trip
                    </Link>
                  )}
                </li>
              ))}
            </ul>
          )}
        </motion.div>
      </div>

      <AnimatePresence>
        {isEditing && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[60] flex items-center justify-center bg-forest-deep/50 p-4 backdrop-blur-sm"
            onClick={() => setIsEditing(false)}
          >
            <motion.div
              initial={{ opacity: 0, y: 16, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 12 }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-lg"
            >
              <UpdateProfile user={user} onClose={() => setIsEditing(false)} />
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default Profile;
