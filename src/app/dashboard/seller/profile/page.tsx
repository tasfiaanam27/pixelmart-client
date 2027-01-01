"use client";

import { useEffect, useState, type FormEvent } from "react";

const API_URL = process.env.NEXT_PUBLIC_API_URL;

interface SellerProfile {
  id: string;
  name: string;
  email: string;
  image: string;
  phone: string;
  bio: string;
  role: string;
  status: string;
}

export default function SellerProfilePage() {
  const [profile, setProfile] = useState<SellerProfile | null>(null);
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [bio, setBio] = useState("");
  const [imageUrl, setImageUrl] = useState("");

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  useEffect(() => {
    const loadProfile = async () => {
      try {
        if (!API_URL) throw new Error("API URL is not configured.");

        const response = await fetch(`${API_URL}/api/seller/profile`, {
          credentials: "include",
          cache: "no-store",
        });

        const result = await response.json();

        if (!response.ok || !result.success) {
          throw new Error(result.message || "Failed to load profile.");
        }

        const data: SellerProfile = result.data;

        setProfile(data);
        setName(data.name);
        setPhone(data.phone);
        setBio(data.bio);
        setImageUrl(data.image);
      } catch (err) {
        setError(
          err instanceof Error ? err.message : "Failed to load profile."
        );
      } finally {
        setLoading(false);
      }
    };

    void loadProfile();
  }, []);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    try {
      setSaving(true);
      setError("");
      setMessage("");

      const response = await fetch(`${API_URL}/api/seller/profile`, {
        method: "PATCH",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, phone, bio, imageUrl }),
      });

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(result.message || "Failed to update profile.");
      }

      setProfile(result.data);
      setMessage("Your profile has been updated successfully.");
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Failed to update profile."
      );
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="rounded-2xl border border-[#E8DED2] bg-white p-10 text-center text-sm text-[#806F61]">
        Loading your profile...
      </div>
    );
  }

  if (!profile) {
    return (
      <div className="rounded-2xl border border-[#E8DED2] bg-white p-8 text-center">
        <p className="text-sm text-red-600">
          {error || "Unable to load your profile."}
        </p>
      </div>
    );
  }

  const inputClass =
    "w-full rounded-xl border border-[#E8DED2] bg-[#FDFBF8] px-4 py-3 text-sm text-[#38291F] outline-none focus:border-[#B88962]";

  return (
    <div className="mx-auto max-w-4xl space-y-7">
      <div>
        <p className="text-sm font-medium text-[#9A806B]">
          Seller Dashboard
        </p>
        <h1 className="mt-1 text-2xl font-bold text-[#38291F] sm:text-3xl">
          My Profile
        </h1>
        <p className="mt-2 text-sm text-[#806F61]">
          Manage your seller information and public profile.
        </p>
      </div>

      <div className="rounded-2xl border border-[#E8DED2] bg-white p-6 shadow-sm sm:p-8">
        <div className="mb-7 flex flex-col items-center gap-4 border-b border-[#F0E9E1] pb-7 sm:flex-row">
          {imageUrl ? (
            <img
              src={imageUrl}
              alt="Profile"
              className="h-20 w-20 rounded-full border border-[#E8DED2] object-cover"
            />
          ) : (
            <div className="flex h-20 w-20 items-center justify-center rounded-full bg-[#EFE7DC] text-2xl font-bold text-[#80583F]">
              {name.charAt(0).toUpperCase() || "S"}
            </div>
          )}

          <div className="text-center sm:text-left">
            <h2 className="text-lg font-bold text-[#38291F]">
              {profile.name}
            </h2>
            <p className="text-sm text-[#806F61]">{profile.email}</p>
            <span className="mt-2 inline-flex rounded-full bg-[#EFE7DC] px-3 py-1 text-xs font-semibold capitalize text-[#80583F]">
              {profile.role}
            </span>
          </div>
        </div>

        {error && (
          <p className="mb-5 rounded-xl bg-red-50 p-3 text-sm text-red-600">
            {error}
          </p>
        )}

        {message && (
          <p className="mb-5 rounded-xl bg-green-50 p-3 text-sm text-green-700">
            {message}
          </p>
        )}

        <form onSubmit={handleSubmit} className="space-y-5">
          <div>
            <label className="mb-2 block text-sm font-semibold text-[#594A3E]">
              Display Name
            </label>
            <input
              value={name}
              onChange={(event) => setName(event.target.value)}
              maxLength={100}
              required
              className={inputClass}
              placeholder="Your name"
            />
          </div>

          <div>
            <label className="mb-2 block text-sm font-semibold text-[#594A3E]">
              Email Address
            </label>
            <input
              value={profile.email}
              readOnly
              className={`${inputClass} cursor-not-allowed bg-[#F2EEE9] text-[#9A806B]`}
            />
            <p className="mt-1 text-xs text-[#9A806B]">
              Email address cannot be changed here.
            </p>
          </div>

          <div>
            <label className="mb-2 block text-sm font-semibold text-[#594A3E]">
              Phone Number
            </label>
            <input
              value={phone}
              onChange={(event) => setPhone(event.target.value)}
              maxLength={30}
              className={inputClass}
              placeholder="Enter your contact number"
            />
          </div>

          <div>
            <label className="mb-2 block text-sm font-semibold text-[#594A3E]">
              Profile Image URL
            </label>
            <input
              type="url"
              value={imageUrl}
              onChange={(event) => setImageUrl(event.target.value)}
              className={inputClass}
              placeholder="https://example.com/profile.jpg"
            />
            <p className="mt-1 text-xs text-[#9A806B]">
              Paste a publicly accessible image URL.
            </p>
          </div>

          <div>
            <label className="mb-2 block text-sm font-semibold text-[#594A3E]">
              Seller Bio
            </label>
            <textarea
              value={bio}
              onChange={(event) => setBio(event.target.value)}
              maxLength={1000}
              rows={5}
              className={inputClass}
              placeholder="Tell customers about yourself and your products..."
            />
            <p className="mt-1 text-right text-xs text-[#9A806B]">
              {bio.length}/1000
            </p>
          </div>

          <div>
            <label className="mb-2 block text-sm font-semibold text-[#594A3E]">
              Account Status
            </label>
            <input
              value={profile.status || "Active"}
              readOnly
              className={`${inputClass} cursor-not-allowed bg-[#F2EEE9] text-[#9A806B]`}
            />
          </div>

          <div className="flex flex-col gap-3 border-t border-[#F0E9E1] pt-5 sm:flex-row sm:justify-end">
            <a
              href={`/sellers/${profile.id}`}
              target="_blank"
              rel="noreferrer"
              className="rounded-xl border border-[#DCCBB8] px-6 py-3 text-center text-sm font-semibold text-[#80583F] hover:bg-[#F8F5F0]"
            >
              Preview Public Profile
            </a>

            <button
              type="submit"
              disabled={saving}
              className="rounded-xl bg-[#38291F] px-7 py-3 text-sm font-semibold text-white transition hover:bg-[#594332] disabled:cursor-not-allowed disabled:opacity-60"
            >
              {saving ? "Saving..." : "Save Changes"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}