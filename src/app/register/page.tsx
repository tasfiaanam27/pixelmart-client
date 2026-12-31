"use client";

import { useState, type ChangeEvent, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  ShoppingBag,
  Eye,
  EyeOff,
  ArrowRight,
  ImagePlus,
  X,
} from "lucide-react";
import { authClient } from "@/lib/auth-client";

export default function RegisterPage() {
  const router = useRouter();

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [profilePhotoUrl, setProfilePhotoUrl] = useState("");
  const [profilePhotoFile, setProfilePhotoFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const handlePhotoChange = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];

    if (!file) return;

    setError("");
    setSuccess("");

    if (!file.type.startsWith("image/")) {
      setError("Please select a valid image file.");
      event.target.value = "";
      return;
    }

    if (file.size > 10 * 1024 * 1024) {
      setError("Profile photo must be smaller than 10 MB.");
      event.target.value = "";
      return;
    }

    setProfilePhotoFile(file);
    setProfilePhotoUrl("");
    setPreviewUrl(URL.createObjectURL(file));
  };

  const uploadProfilePhoto = async (file: File): Promise<string> => {
    const formData = new FormData();
    formData.append("image", file);

    const response = await fetch("/api/upload-profile-photo", {
      method: "POST",
      body: formData,
    });

    const result = await response.json();

    if (!response.ok) {
      throw new Error(result.message || "Profile photo upload failed.");
    }

    const uploadedUrl =
      result.data?.display_url || result.display_url;

    if (!uploadedUrl) {
      throw new Error("Could not retrieve the uploaded profile photo.");
    }

    return uploadedUrl;
  };

  const handleRegister = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError("");
    setSuccess("");

    if (name.trim().length < 2) {
      setError("Please enter your full name.");
      return;
    }

    if (!email.trim()) {
      setError("Please enter your email address.");
      return;
    }

    if (!profilePhotoFile && !profilePhotoUrl.trim()) {
      setError("Please upload a profile photo or provide an image URL.");
      return;
    }

    if (
      profilePhotoUrl.trim() &&
      !/^https?:\/\/.+/i.test(profilePhotoUrl.trim())
    ) {
      setError("Please enter a valid image URL starting with http:// or https://.");
      return;
    }

    if (password.length < 6) {
      setError("Password must contain at least 6 characters.");
      return;
    }

    if (!/[A-Z]/.test(password)) {
      setError("Password must contain at least one uppercase letter.");
      return;
    }

    if (!/[a-z]/.test(password)) {
      setError("Password must contain at least one lowercase letter.");
      return;
    }

    if (password !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    setLoading(true);

    try {
      let finalProfilePhotoUrl = profilePhotoUrl.trim();

      if (profilePhotoFile) {
        setUploading(true);
        finalProfilePhotoUrl = await uploadProfilePhoto(profilePhotoFile);
        setUploading(false);
      }

      const result = await authClient.signUp.email({
        name: name.trim(),
        email: email.trim().toLowerCase(),
        password,
        image: finalProfilePhotoUrl,
      });

      if (result.error) {
        throw new Error(result.error.message || "Registration failed.");
      }

      setSuccess("Your account has been created successfully!");

      router.replace("/dashboard/buyer");
      router.refresh();
    } catch (err) {
      setUploading(false);
      setError(
        err instanceof Error ? err.message : "Something went wrong. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleRegister = async () => {
    setError("");
    setGoogleLoading(true);

    try {
      await authClient.signIn.social({
        provider: "google",
        callbackURL: "/auth/callback",
      });
    } catch {
      setError("Google registration failed. Please try again.");
      setGoogleLoading(false);
    }
  };

  const clearPhoto = () => {
    setProfilePhotoFile(null);
    setProfilePhotoUrl("");
    setPreviewUrl("");
  };

  return (
    <main className="flex min-h-screen items-center justify-center bg-[#F8F5F0] px-5 py-12">
      <div className="w-full max-w-md">
        <Link href="/" className="mb-8 flex items-center justify-center gap-2">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#38291F] text-white">
            <ShoppingBag size={22} />
          </div>
          <span className="text-2xl font-bold text-[#38291F]">
            PixelMart
          </span>
        </Link>

        <div className="rounded-3xl border border-[#E8DED2] bg-white p-8 shadow-sm sm:p-10">
          <div className="mb-8 text-center">
            <p className="mb-2 text-sm font-semibold uppercase tracking-widest text-[#B88962]">
              Join PixelMart
            </p>
            <h1 className="text-3xl font-bold text-[#38291F]">
              Create your account
            </h1>
            <p className="mt-3 text-sm text-[#806F61]">
              Discover and explore digital products from creative sellers.
            </p>
          </div>

          <form onSubmit={handleRegister} className="space-y-4">
            <div>
              <label htmlFor="name" className="mb-2 block text-sm font-medium text-[#38291F]">
                Full Name
              </label>
              <input
                id="name"
                type="text"
                required
                value={name}
                onChange={(event) => setName(event.target.value)}
                placeholder="Enter your full name"
                className="w-full rounded-xl border border-[#E3D8CC] bg-[#FDFBF9] px-4 py-3 text-sm text-[#38291F] outline-none focus:border-[#80583F] focus:ring-2 focus:ring-[#80583F]/10"
              />
            </div>

            <div>
              <label htmlFor="email" className="mb-2 block text-sm font-medium text-[#38291F]">
                Email Address
              </label>
              <input
                id="email"
                type="email"
                required
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                placeholder="you@example.com"
                className="w-full rounded-xl border border-[#E3D8CC] bg-[#FDFBF9] px-4 py-3 text-sm text-[#38291F] outline-none focus:border-[#80583F] focus:ring-2 focus:ring-[#80583F]/10"
              />
            </div>

            <div>
              <label className="mb-2 block text-sm font-medium text-[#38291F]">
                Profile Photo
              </label>

              {previewUrl || profilePhotoUrl ? (
                <div className="flex items-center gap-4 rounded-xl border border-[#E3D8CC] bg-[#FDFBF9] p-3">
                  <img
                    src={previewUrl || profilePhotoUrl}
                    alt="Profile photo preview"
                    className="h-16 w-16 rounded-full object-cover"
                  />
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-medium text-[#38291F]">
                      {profilePhotoFile?.name || "Profile photo URL"}
                    </p>
                    <p className="text-xs text-[#806F61]">
                      Profile photo selected
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={clearPhoto}
                    aria-label="Remove profile photo"
                    className="rounded-full p-2 text-[#806F61] hover:bg-[#EFE7DC]"
                  >
                    <X size={18} />
                  </button>
                </div>
              ) : (
                <label
                  htmlFor="profilePhoto"
                  className="flex cursor-pointer flex-col items-center justify-center rounded-xl border border-dashed border-[#CDBBA9] bg-[#FDFBF9] px-4 py-6 text-center transition hover:border-[#80583F] hover:bg-[#F8F5F0]"
                >
                  <ImagePlus size={25} className="mb-2 text-[#80583F]" />
                  <span className="text-sm font-semibold text-[#38291F]">
                    Upload a profile photo
                  </span>
                  <span className="mt-1 text-xs text-[#806F61]">
                    JPG, PNG or WebP · Maximum 10 MB
                  </span>
                  <input
                    id="profilePhoto"
                    type="file"
                    accept="image/*"
                    onChange={handlePhotoChange}
                    className="hidden"
                  />
                </label>
              )}

              <div className="my-3 flex items-center gap-3">
                <div className="h-px flex-1 bg-[#EEE6DD]" />
                <span className="text-xs text-[#9B8A7B]">OR USE IMAGE URL</span>
                <div className="h-px flex-1 bg-[#EEE6DD]" />
              </div>

              <input
                type="url"
                value={profilePhotoUrl}
                onChange={(event) => {
                  setProfilePhotoUrl(event.target.value);
                  setProfilePhotoFile(null);
                  setPreviewUrl("");
                }}
                placeholder="https://example.com/photo.jpg"
                className="w-full rounded-xl border border-[#E3D8CC] bg-[#FDFBF9] px-4 py-3 text-sm text-[#38291F] outline-none focus:border-[#80583F] focus:ring-2 focus:ring-[#80583F]/10"
              />
            </div>

            <div>
              <label htmlFor="password" className="mb-2 block text-sm font-medium text-[#38291F]">
                Password
              </label>
              <div className="relative">
                <input
                  id="password"
                  type={showPassword ? "text" : "password"}
                  required
                  value={password}
                  onChange={(event) => setPassword(event.target.value)}
                  placeholder="At least 6 characters"
                  className="w-full rounded-xl border border-[#E3D8CC] bg-[#FDFBF9] px-4 py-3 pr-12 text-sm text-[#38291F] outline-none focus:border-[#80583F] focus:ring-2 focus:ring-[#80583F]/10"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((previous) => !previous)}
                  aria-label={showPassword ? "Hide password" : "Show password"}
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-[#806F61]"
                >
                  {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
              <p className="mt-1 text-xs text-[#9B8A7B]">
                At least 6 characters, including uppercase and lowercase letters.
              </p>
            </div>

            <div>
              <label htmlFor="confirmPassword" className="mb-2 block text-sm font-medium text-[#38291F]">
                Confirm Password
              </label>
              <input
                id="confirmPassword"
                type="password"
                required
                value={confirmPassword}
                onChange={(event) => setConfirmPassword(event.target.value)}
                placeholder="Re-enter your password"
                className="w-full rounded-xl border border-[#E3D8CC] bg-[#FDFBF9] px-4 py-3 text-sm text-[#38291F] outline-none focus:border-[#80583F] focus:ring-2 focus:ring-[#80583F]/10"
              />
            </div>

            {error && (
              <p role="alert" className="rounded-xl bg-red-50 px-4 py-3 text-sm text-red-600">
                {error}
              </p>
            )}

            {success && (
              <p role="status" className="rounded-xl bg-green-50 px-4 py-3 text-sm text-green-700">
                {success}
              </p>
            )}

            <button
              type="submit"
              disabled={loading || uploading || googleLoading}
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#38291F] px-5 py-3.5 font-semibold text-white transition hover:bg-[#80583F] disabled:cursor-not-allowed disabled:opacity-60"
            >
              {uploading
                ? "Uploading Photo..."
                : loading
                  ? "Creating Account..."
                  : "Create Account"}
              {!loading && !uploading && <ArrowRight size={18} />}
            </button>
          </form>

          <div className="my-6 flex items-center gap-3">
            <div className="h-px flex-1 bg-[#E8DED2]" />
            <span className="text-xs text-[#9B8A7B]">OR CONTINUE WITH</span>
            <div className="h-px flex-1 bg-[#E8DED2]" />
          </div>

          <button
            type="button"
            onClick={handleGoogleRegister}
            disabled={googleLoading || loading}
            className="flex w-full items-center justify-center gap-3 rounded-xl border border-[#E3D8CC] bg-white px-5 py-3.5 font-semibold text-[#38291F] transition hover:bg-[#F8F5F0] disabled:opacity-60"
          >
            <span className="text-lg font-bold">G</span>
            {googleLoading ? "Connecting to Google..." : "Continue with Google"}
          </button>

          <div className="mt-7 border-t border-[#EEE6DD] pt-6 text-center">
            <p className="text-sm text-[#806F61]">
              Already have an account?{" "}
              <Link href="/login" className="font-semibold text-[#80583F] hover:underline">
                Sign In
              </Link>
            </p>
          </div>
        </div>

        <Link
          href="/"
          className="mt-6 block text-center text-sm text-[#806F61] hover:text-[#38291F]"
        >
          ← Back to Homepage
        </Link>
      </div>
    </main>
  );
}
