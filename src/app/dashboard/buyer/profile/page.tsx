"use client";

import { useCallback, useEffect, useState } from "react";
import {
  UserRound,
  Mail,
  Phone,
  FileText,
  Image as ImageIcon,
  ShieldCheck,
  Save,
  RefreshCw,
  LoaderCircle,
} from "lucide-react";
import { authClient } from "@/lib/auth-client";

const API_URL = process.env.NEXT_PUBLIC_API_URL;

type Profile = {
  name: string;
  email: string;
  image?: string;
  phone?: string;
  bio?: string;
  role?: string;
  status?: string;
  isBlocked?: boolean;
};

export default function BuyerProfilePage() {
  const { data: session, isPending } = authClient.useSession();

  const [profile, setProfile] = useState<Profile | null>(null);
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [bio, setBio] = useState("");
  const [image, setImage] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const loadProfile = useCallback(async (refresh = false) => {
    if (refresh) setRefreshing(true);
    else setLoading(true);

    setError("");
    setSuccess("");

    try {
      const response = await fetch(`${API_URL}/api/profile`, {
        method: "GET",
        credentials: "include",
        cache: "no-store",
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || "Could not load your profile.");
      }

      const data: Profile = result.data;
      setProfile(data);
      setName(data.name || "");
      setPhone(data.phone || "");
      setBio(data.bio || "");
      setImage(data.image || "");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not load profile.");
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    if (!isPending && session?.user) {
      loadProfile();
    } else if (!isPending) {
      setLoading(false);
    }
  }, [isPending, session, loadProfile]);

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setSuccess("");

    if (!name.trim()) {
      setError("Please enter your name.");
      return;
    }

    if (image.trim()) {
      try {
        new URL(image.trim());
      } catch {
        setError("Please enter a valid image URL.");
        return;
      }
    }

    setSaving(true);

    try {
      const response = await fetch(`${API_URL}/api/profile`, {
        method: "PATCH",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: name.trim(),
          phone: phone.trim(),
          bio: bio.trim(),
          imageUrl: image.trim(),
        }),
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || "Could not update your profile.");
      }

      const updated: Profile = result.data;
      setProfile(updated);
      setName(updated.name || "");
      setPhone(updated.phone || "");
      setBio(updated.bio || "");
      setImage(updated.image || "");
      setSuccess("Your profile has been updated successfully.");
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Could not update your profile."
      );
    } finally {
      setSaving(false);
    }
  }

  if (isPending || loading) {
    return (
      <div className="flex min-h-[50vh] items-center justify-center">
        <LoaderCircle className="h-9 w-9 animate-spin text-[#80583F]" />
      </div>
    );
  }

  if (!session?.user) {
    return (
      <div className="rounded-2xl border border-[#E8DED2] bg-white p-8 text-center">
        Sign in to view your profile.
      </div>
    );
  }

  const email = profile?.email || session.user.email || "";
  const role = profile?.role || "Buyer";
  const accountStatus =
    profile?.status || (profile?.isBlocked ? "Blocked" : "Active");

  const initials = (name || "Buyer")
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase())
    .join("");

  return (
    <div className="mx-auto max-w-5xl space-y-7">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <p className="mb-2 flex items-center gap-2 text-sm font-semibold text-[#80583F]">
            <UserRound size={17} /> Account Settings
          </p>
          <h1 className="text-3xl font-bold text-[#38291F]">My Profile</h1>
          <p className="mt-2 text-sm text-[#806F62]">
            Manage your personal information and profile picture.
          </p>
        </div>

        <button
          type="button"
          onClick={() => loadProfile(true)}
          disabled={refreshing || saving}
          className="inline-flex items-center justify-center gap-2 rounded-xl border border-[#DCCBB8] bg-white px-4 py-3 text-sm font-semibold text-[#80583F] hover:bg-[#F8F5F0] disabled:opacity-50"
        >
          <RefreshCw
            size={16}
            className={refreshing ? "animate-spin" : ""}
          />
          Refresh
        </button>
      </div>

      {error && (
        <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {error}
        </div>
      )}

      {success && (
        <div className="rounded-xl border border-green-200 bg-green-50 px-4 py-3 text-sm text-green-700">
          {success}
        </div>
      )}

      <section className="overflow-hidden rounded-2xl border border-[#E8DED2] bg-white shadow-sm">
        <div className="h-28 bg-gradient-to-r from-[#38291F] via-[#80583F] to-[#B88962]" />
        <div className="px-5 pb-6 sm:px-7">
          <div className="-mt-12 flex flex-col gap-4 sm:flex-row sm:items-end">
            <div className="flex h-24 w-24 shrink-0 items-center justify-center overflow-hidden rounded-2xl border-4 border-white bg-[#EFE7DC] text-2xl font-bold text-[#80583F] shadow-sm">
              {image ? (
                <img
                  src={image}
                  alt="Profile"
                  className="h-full w-full object-cover"
                />
              ) : (
                initials
              )}
            </div>
            <div className="min-w-0 pb-1">
              <h2 className="break-words text-xl font-bold text-[#38291F]">
                {profile?.name || session.user.name || "Buyer"}
              </h2>
              <p className="break-all text-sm text-[#806F62]">{email}</p>
            </div>
            <div className="sm:ml-auto sm:pb-2">
              <span className="inline-flex rounded-full bg-[#EFE7DC] px-3 py-1 text-xs font-bold text-[#68452F]">
                {role}
              </span>
            </div>
          </div>
        </div>
      </section>

      <form onSubmit={handleSubmit} className="space-y-6">
        <section className="rounded-2xl border border-[#E8DED2] bg-white p-5 shadow-sm sm:p-7">
          <div className="mb-6">
            <h2 className="text-lg font-bold text-[#38291F]">
              Personal Information
            </h2>
            <p className="mt-1 text-sm text-[#806F62]">
              Update your name and contact details.
            </p>
          </div>

          <div className="grid gap-5 sm:grid-cols-2">
            <div className="sm:col-span-2">
              <label
                htmlFor="buyer-name"
                className="mb-2 block text-sm font-semibold text-[#49392E]"
              >
                Full Name
              </label>
              <div className="relative">
                <UserRound
                  size={17}
                  className="absolute left-4 top-1/2 -translate-y-1/2 text-[#A58B75]"
                />
                <input
                  id="buyer-name"
                  value={name}
                  onChange={(event) => setName(event.target.value)}
                  maxLength={100}
                  required
                  className="w-full rounded-xl border border-[#DCCBB8] py-3 pl-11 pr-4 text-sm text-[#38291F] outline-none focus:border-[#80583F] focus:ring-2 focus:ring-[#80583F]/10"
                  placeholder="Your full name"
                />
              </div>
            </div>

            <div className="sm:col-span-2">
              <label
                htmlFor="buyer-email"
                className="mb-2 block text-sm font-semibold text-[#49392E]"
              >
                Email Address
              </label>
              <div className="relative">
                <Mail
                  size={17}
                  className="absolute left-4 top-1/2 -translate-y-1/2 text-[#A58B75]"
                />
                <input
                  id="buyer-email"
                  type="email"
                  value={email}
                  readOnly
                  className="w-full cursor-not-allowed rounded-xl border border-[#DCCBB8] bg-[#F8F5F0] py-3 pl-11 pr-4 text-sm text-[#806F62]"
                />
              </div>
              <p className="mt-1.5 text-xs text-[#9A8879]">
                Your email address cannot be changed here.
              </p>
            </div>

            <div className="sm:col-span-2">
              <label
                htmlFor="buyer-phone"
                className="mb-2 block text-sm font-semibold text-[#49392E]"
              >
                Phone Number
              </label>
              <div className="relative">
                <Phone
                  size={17}
                  className="absolute left-4 top-1/2 -translate-y-1/2 text-[#A58B75]"
                />
                <input
                  id="buyer-phone"
                  type="tel"
                  value={phone}
                  onChange={(event) => setPhone(event.target.value)}
                  maxLength={30}
                  placeholder="Enter your phone number"
                  className="w-full rounded-xl border border-[#DCCBB8] py-3 pl-11 pr-4 text-sm text-[#38291F] outline-none focus:border-[#80583F] focus:ring-2 focus:ring-[#80583F]/10"
                />
              </div>
            </div>

            <div className="sm:col-span-2">
              <label
                htmlFor="buyer-bio"
                className="mb-2 block text-sm font-semibold text-[#49392E]"
              >
                Bio
              </label>
              <div className="relative">
                <FileText
                  size={17}
                  className="absolute left-4 top-4 text-[#A58B75]"
                />
                <textarea
                  id="buyer-bio"
                  value={bio}
                  onChange={(event) => setBio(event.target.value)}
                  maxLength={500}
                  rows={4}
                  placeholder="Write a short introduction about yourself..."
                  className="w-full resize-y rounded-xl border border-[#DCCBB8] py-3 pl-11 pr-4 text-sm leading-6 text-[#38291F] outline-none focus:border-[#80583F] focus:ring-2 focus:ring-[#80583F]/10"
                />
              </div>
              <p className="mt-1 text-right text-xs text-[#9A8879]">
                {bio.length}/500
              </p>
            </div>
          </div>
        </section>

        <section className="rounded-2xl border border-[#E8DED2] bg-white p-5 shadow-sm sm:p-7">
          <div className="mb-5">
            <h2 className="text-lg font-bold text-[#38291F]">
              Profile Picture
            </h2>
            <p className="mt-1 text-sm text-[#806F62]">
              Add a publicly accessible image URL for your profile picture.
            </p>
          </div>

          <div className="mb-4 flex items-center gap-4">
            <div className="flex h-20 w-20 shrink-0 items-center justify-center overflow-hidden rounded-xl bg-[#EFE7DC] text-[#80583F]">
              {image ? (
                <img
                  src={image}
                  alt="Profile preview"
                  className="h-full w-full object-cover"
                />
              ) : (
                <ImageIcon size={28} />
              )}
            </div>
            <p className="text-xs leading-5 text-[#806F62]">
              Use an image URL ending in a supported image format or a public
              image link.
            </p>
          </div>

          <label
            htmlFor="buyer-image"
            className="mb-2 block text-sm font-semibold text-[#49392E]"
          >
            Image URL
          </label>
          <input
            id="buyer-image"
            type="url"
            value={image}
            onChange={(event) => setImage(event.target.value)}
            placeholder="https://example.com/profile-picture.jpg"
            className="w-full rounded-xl border border-[#DCCBB8] px-4 py-3 text-sm text-[#38291F] outline-none focus:border-[#80583F] focus:ring-2 focus:ring-[#80583F]/10"
          />
          {image && (
            <button
              type="button"
              onClick={() => setImage("")}
              className="mt-2 text-xs font-semibold text-red-600 hover:underline"
            >
              Remove image
            </button>
          )}
        </section>

        <section className="rounded-2xl border border-[#E8DED2] bg-white p-5 shadow-sm sm:p-7">
          <div className="mb-5">
            <h2 className="text-lg font-bold text-[#38291F]">
              Account Information
            </h2>
            <p className="mt-1 text-sm text-[#806F62]">
              These account details are managed by the platform.
            </p>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="rounded-xl bg-[#F8F5F0] p-4">
              <p className="mb-2 flex items-center gap-2 text-xs font-semibold text-[#806F62]">
                <ShieldCheck size={15} /> Account Role
              </p>
              <p className="font-bold text-[#38291F]">{role}</p>
            </div>
            <div className="rounded-xl bg-[#F8F5F0] p-4">
              <p className="mb-2 flex items-center gap-2 text-xs font-semibold text-[#806F62]">
                <ShieldCheck size={15} /> Account Status
              </p>
              <p className="font-bold capitalize text-[#38291F]">
                {accountStatus}
              </p>
            </div>
          </div>

          <p className="mt-4 text-xs leading-5 text-[#806F62]">
            Your role and account status cannot be edited from your profile.
          </p>
        </section>

        <div className="flex justify-end">
          <button
            type="submit"
            disabled={saving}
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#80583F] px-7 py-3 text-sm font-bold text-white transition hover:bg-[#68452F] disabled:cursor-not-allowed disabled:opacity-60"
          >
            {saving ? (
              <LoaderCircle size={17} className="animate-spin" />
            ) : (
              <Save size={17} />
            )}
            {saving ? "Saving..." : "Save Changes"}
          </button>
        </div>
      </form>
    </div>
  );
}
