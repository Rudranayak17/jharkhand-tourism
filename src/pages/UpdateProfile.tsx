import { useUpdateProfileMutation } from "@/store/api/auth";
import React, { useState } from "react";
import { toast } from "react-toastify";
import { X } from "lucide-react";

interface UpdateProfileProps {
  user: {
    username: string;
    email: string;
    phone?: string;
    address?: string;
  };
  onClose: () => void;
}

const UpdateProfile: React.FC<UpdateProfileProps> = ({ user, onClose }) => {
  const [updateProfile] = useUpdateProfileMutation();
  const [formData, setFormData] = useState({
    username: user.username,
    email: user.email,
    phone: user.phone || "",
    address: user.address || "",
  });
  const [loading, setLoading] = useState(false);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      await updateProfile(formData).unwrap();
      toast.success("Profile updated");
      onClose();
    } catch (error: any) {
      toast.error(error?.data?.message || "Error updating profile");
    } finally {
      setLoading(false);
    }
  };

  const fieldClass =
    "mt-1 w-full rounded-xl border border-forest/15 bg-cream/40 px-3.5 py-2.5 text-sm outline-none transition focus:border-terracotta focus:bg-white focus:ring-2 focus:ring-terracotta/20";

  return (
    <div className="w-full rounded-3xl border border-forest/10 bg-white p-6 shadow-2xl sm:p-8">
      <div className="mb-6 flex items-start justify-between">
        <div>
          <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-terracotta">
            Account
          </p>
          <h2 className="font-display text-2xl font-bold text-forest">
            Edit profile
          </h2>
        </div>
        <button
          type="button"
          onClick={onClose}
          className="rounded-full bg-cream p-2 text-forest hover:bg-forest-soft"
          aria-label="Close"
        >
          <X className="h-4 w-4" />
        </button>
      </div>
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="text-xs font-semibold uppercase tracking-wide text-slate-500">
            Name
          </label>
          <input
            required
            type="text"
            name="username"
            value={formData.username}
            onChange={handleChange}
            className={fieldClass}
          />
        </div>
        <div>
          <label className="text-xs font-semibold uppercase tracking-wide text-slate-500">
            Email
          </label>
          <input
            required
            type="email"
            readOnly
            name="email"
            value={formData.email}
            className={`${fieldClass} cursor-not-allowed opacity-80`}
          />
        </div>
        <div>
          <label className="text-xs font-semibold uppercase tracking-wide text-slate-500">
            Phone
          </label>
          <input
            required
            type="tel"
            name="phone"
            value={formData.phone}
            onChange={handleChange}
            className={fieldClass}
          />
        </div>
        <div>
          <label className="text-xs font-semibold uppercase tracking-wide text-slate-500">
            Address
          </label>
          <input
            required
            type="text"
            name="address"
            value={formData.address}
            onChange={handleChange}
            className={fieldClass}
          />
        </div>
        <div className="flex gap-3 pt-2">
          <button
            type="submit"
            className="flex-1 rounded-full bg-forest py-2.5 text-sm font-semibold text-cream disabled:opacity-60"
            disabled={loading}
          >
            {loading ? "Saving…" : "Save changes"}
          </button>
          <button
            type="button"
            onClick={onClose}
            className="flex-1 rounded-full border border-forest/15 bg-cream py-2.5 text-sm font-semibold text-forest"
            disabled={loading}
          >
            Cancel
          </button>
        </div>
      </form>
    </div>
  );
};

export default UpdateProfile;
