"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import Image from "next/image";
import {
  ShoppingBag,
  Eye,
  EyeOff,
  ArrowRight,
  Upload,
  UserRound,
  X,
} from "lucide-react";
import { authClient } from "@/lib/auth-client";

export default function RegisterPage() {
  const router = useRouter();

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [imageUrl, setImageUrl] = useState("");
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const handleImageChange = (file: File | null) => {
    setError("");

    if (!file) return;

    if (!file.type.startsWith("image/")) {
      setError("Please select a valid image file.");
      return;
    }

    if (file.size > 10 * 1024 * 1024) {
      setError("Image size must be 10 MB or less.");
      return;
    }

    setImageFile(file);
    setImageUrl("");
    setPreviewUrl(URL.createObjectURL(file));
  };

  const handleImageUrlChange = (value: string) => {
    setImageUrl(value);
    setImageFile(null);
    setPreviewUrl(value.trim());
  };

  const handleRegister = async (
    e: React.FormEvent<HTMLFormElement>
  ) => {
    e.preventDefault();
    setError("");
    setSuccess("");

    if (name.trim().length < 2) {
      setError("Please enter your full name.");
      return;
    }

    if (!email.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      setError("Please enter a valid email address.");
      return;
    }

    if (!imageFile && !imageUrl.trim()) {
      setError("Please upload a profile photo or provide an image URL.");
      return;
    }

    if (imageUrl.trim()) {
      try {
        const parsedUrl = new URL(imageUrl.trim());

        if (!["http:", "https:"].includes(parsedUrl.protocol)) {
          throw new Error();
        }
      } catch {
        setError("Please provide a valid image URL.");
        return;
      }
    }

    if (password.length < 6) {
      setError("Password must contain at least 6 characters.");
      return;
    }

    if (!/[A-Z]/.test(password) || !/[a-z]/.test(password)) {
      setError("Password must contain at least one uppercase and one lowercase letter.");
      return;
    }

    if (password !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    setLoading(true);

    try {
      let profilePhotoUrl = imageUrl.trim();

      // Upload selected image to imgbb.
      if (imageFile) {
        const uploadFormData = new FormData();
        uploadFormData.append("image", imageFile);

        const uploadResponse = await fetch(
          "/api/upload-profile-photo",
          {
            method: "POST",
            body: uploadFormData,
          }
        );

        const uploadResult = await uploadResponse.json();

        if (!uploadResponse.ok || !uploadResult.success) {
          throw new Error(
            uploadResult.message || "Profile photo upload failed."
          );
        }

        profilePhotoUrl = uploadResult.imageUrl;
      }

      // Register user with profile image.
      // Public registrations receive the default Buyer role.
      const result = await authClient.signUp.email({
        name: name.trim(),
        email: email.trim().toLowerCase(),
        password,
        image: profilePhotoUrl,
      });

      if (result.error) {
        throw new Error(
          result.error.message || "Registration failed."
        );
      }

      setSuccess("Your account has been created successfully!");

      setTimeout(() => {
        router.replace("/dashboard/buyer");
        router.refresh();
      }, 1200);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Something went wrong. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="flex min-h-screen items-center justify-center bg-[#F8F5F0] px-4 py-10 sm:px-6 sm:py-14">
      <div className="w-full max-w-md">
        {/* Logo */}
        <Link
          href="/"
          className="mb-7 flex items-center justify-center gap-2"
        >
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#38291F] text-white">
            <ShoppingBag size={22} />
          </div>

          <span className="text-2xl font-bold text-[#38291F]">
            PixelMart
          </span>
        </Link>

        {/* Registration Card */}
        <div className="rounded-3xl border border-[#E8DED2] bg-white p-5 shadow-sm sm:p-8 md:p-10">
          <div className="mb-7 text-center">
            <p className="mb-2 text-xs font-bold uppercase tracking-[0.18em] text-[#B88962] sm:text-sm">
              Join PixelMart
            </p>

            <h1 className="font-[family-name:var(--font-manrope)] text-2xl font-extrabold text-[#38291F] sm:text-3xl">
              Create your account
            </h1>

            <p className="mt-3 text-sm leading-6 text-[#806F61]">
              Discover and explore digital products from creative sellers.
            </p>
          </div>

          <form onSubmit={handleRegister} className="space-y-4">
            {/* Full Name */}
            <div>
              <label
                htmlFor="name"
                className="mb-2 block text-sm font-medium text-[#38291F]"
              >
                Full Name
              </label>

              <input
                id="name"
                type="text"
                required
                autoComplete="name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Enter your full name"
                className="w-full rounded-xl border border-[#E3D8CC] bg-[#FDFBF9] px-4 py-3 text-sm text-[#38291F] outline-none transition focus:border-[#80583F] focus:ring-2 focus:ring-[#80583F]/10"
              />
            </div>

            {/* Email */}
            <div>
              <label
                htmlFor="email"
                className="mb-2 block text-sm font-medium text-[#38291F]"
              >
                Email Address
              </label>

              <input
                id="email"
                type="email"
                required
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                className="w-full rounded-xl border border-[#E3D8CC] bg-[#FDFBF9] px-4 py-3 text-sm text-[#38291F] outline-none transition focus:border-[#80583F] focus:ring-2 focus:ring-[#80583F]/10"
              />
            </div>

            {/* Profile Photo */}
            <div>
              <label className="mb-2 block text-sm font-medium text-[#38291F]">
                Profile Photo
              </label>

              <div className="rounded-xl border border-[#E3D8CC] bg-[#FDFBF9] p-4">
                <div className="flex flex-col items-center gap-3 sm:flex-row">
                  <div className="flex h-16 w-16 shrink-0 items-center justify-center overflow-hidden rounded-full border border-[#E3D8CC] bg-[#EFE7DC] text-[#80583F]">
                    {previewUrl ? (
                      <img
                        src={previewUrl}
                        alt="Profile photo preview"
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      <UserRound size={28} />
                    )}
                  </div>

                  <label className="flex w-full cursor-pointer items-center justify-center gap-2 rounded-lg border border-[#DCCBB8] px-4 py-2.5 text-sm font-semibold text-[#80583F] transition hover:bg-[#EFE7DC] sm:w-auto">
                    <Upload size={16} />
                    Choose Photo

                    <input
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={(e) =>
                        handleImageChange(e.target.files?.[0] || null)
                      }
                    />
                  </label>

                  {(imageFile || imageUrl) && (
                    <button
                      type="button"
                      onClick={() => {
                        setImageFile(null);
                        setImageUrl("");
                        setPreviewUrl("");
                      }}
                      className="flex items-center gap-1 text-xs text-red-600 hover:text-red-700"
                    >
                      <X size={14} />
                      Remove
                    </button>
                  )}
                </div>

                {imageFile && (
                  <p className="mt-3 break-all text-xs text-[#806F61]">
                    Selected: {imageFile.name}
                  </p>
                )}

                <div className="my-4 flex items-center gap-3">
                  <div className="h-px flex-1 bg-[#E8DED2]" />
                  <span className="text-xs text-[#9B8A7B]">OR</span>
                  <div className="h-px flex-1 bg-[#E8DED2]" />
                </div>

                <input
                  type="url"
                  value={imageUrl}
                  onChange={(e) => handleImageUrlChange(e.target.value)}
                  placeholder="Paste a direct image URL"
                  className="w-full rounded-lg border border-[#E3D8CC] bg-white px-3 py-2.5 text-sm text-[#38291F] outline-none transition focus:border-[#80583F] focus:ring-2 focus:ring-[#80583F]/10"
                />

                <p className="mt-2 text-xs leading-5 text-[#9B8A7B]">
                  Upload an image or paste a direct image link. Maximum upload
                  size: 10 MB.
                </p>
              </div>
            </div>

            {/* Password */}
            <div>
              <label
                htmlFor="password"
                className="mb-2 block text-sm font-medium text-[#38291F]"
              >
                Password
              </label>

              <div className="relative">
                <input
                  id="password"
                  type={showPassword ? "text" : "password"}
                  required
                  autoComplete="new-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="At least 6 characters"
                  className="w-full rounded-xl border border-[#E3D8CC] bg-[#FDFBF9] px-4 py-3 pr-12 text-sm text-[#38291F] outline-none transition focus:border-[#80583F] focus:ring-2 focus:ring-[#80583F]/10"
                />

                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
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

            {/* Confirm Password */}
            <div>
              <label
                htmlFor="confirmPassword"
                className="mb-2 block text-sm font-medium text-[#38291F]"
              >
                Confirm Password
              </label>

              <input
                id="confirmPassword"
                type="password"
                required
                autoComplete="new-password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="Re-enter your password"
                className="w-full rounded-xl border border-[#E3D8CC] bg-[#FDFBF9] px-4 py-3 text-sm text-[#38291F] outline-none transition focus:border-[#80583F] focus:ring-2 focus:ring-[#80583F]/10"
              />
            </div>

            {/* Error */}
            {error && (
              <p
                role="alert"
                className="rounded-xl border border-red-100 bg-red-50 px-4 py-3 text-sm leading-5 text-red-600"
              >
                {error}
              </p>
            )}

            {/* Success */}
            {success && (
              <p
                role="status"
                className="rounded-xl border border-green-100 bg-green-50 px-4 py-3 text-sm text-green-700"
              >
                {success} Redirecting to your dashboard...
              </p>
            )}

            {/* Submit */}
            <button
              type="submit"
              disabled={loading || Boolean(success)}
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#38291F] px-5 py-3.5 font-semibold text-white transition hover:bg-[#80583F] disabled:cursor-not-allowed disabled:opacity-60"
            >
              {loading ? "Creating Account..." : "Create Account"}
              {!loading && <ArrowRight size={18} />}
            </button>
          </form>

          {/* Login Link */}
          <div className="mt-7 border-t border-[#EEE6DD] pt-6 text-center">
            <p className="text-sm text-[#806F61]">
              Already have an account?{" "}
              <Link
                href="/login"
                className="font-semibold text-[#80583F] hover:underline"
              >
                Sign In
              </Link>
            </p>
          </div>
        </div>

        <Link
          href="/"
          className="mt-6 block text-center text-sm text-[#806F61] transition-colors hover:text-[#38291F]"
        >
          ← Back to Homepage
        </Link>
      </div>
    </main>
  );
}
