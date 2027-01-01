"use client";

import {
  useEffect,
  useRef,
  useState,
  type ChangeEvent,
  type FormEvent,
} from "react";
import Link from "next/link";

const API_URL =
  process.env.NEXT_PUBLIC_API_URL ||
  "http://localhost:5000";

const MAX_FILE_SIZE = 100 * 1024 * 1024;

const IMAGE_TYPES = [
  "image/jpeg",
  "image/png",
  "image/webp",
];

const DIGITAL_EXTENSIONS = [
  ".pdf",
  ".zip",
  ".rar",
  ".7z",
  ".psd",
  ".ai",
  ".eps",
];

const inputClass =
  "w-full rounded-xl border border-[#DCCBB8] bg-white px-4 py-3 text-sm text-[#38291F] outline-none transition focus:border-[#80583F] focus:ring-2 focus:ring-[#80583F]/10";

const labelClass =
  "mb-2 block text-sm font-semibold text-[#38291F]";

const cardClass =
  "rounded-2xl border border-[#EFE7DC] bg-white p-5 shadow-sm sm:p-7";

interface CategoryResponse {
  success: boolean;
  data?: string[];
  message?: string;
}

const formatFileSize = (bytes: number): string => {
  if (bytes < 1024 * 1024) {
    return `${(bytes / 1024).toFixed(1)} KB`;
  }

  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
};

const getExtension = (filename: string): string => {
  return filename.slice(filename.lastIndexOf(".")).toLowerCase();
};

export default function AddProductPage() {
  const thumbnailInputRef = useRef<HTMLInputElement>(null);
  const imagesInputRef = useRef<HTMLInputElement>(null);
  const digitalInputRef = useRef<HTMLInputElement>(null);

  const [categories, setCategories] = useState<string[]>([]);
  const [categoriesLoading, setCategoriesLoading] = useState(true);
  const [categoryError, setCategoryError] = useState("");

  const [name, setName] = useState("");
  const [shortDescription, setShortDescription] = useState("");
  const [description, setDescription] = useState("");
  const [category, setCategory] = useState("");
  const [price, setPrice] = useState("");
  const [discountPrice, setDiscountPrice] = useState("");
  const [tags, setTags] = useState("");
  const [software, setSoftware] = useState("");

  const [thumbnail, setThumbnail] = useState<File | null>(null);
  const [images, setImages] = useState<File[]>([]);
  const [digitalFile, setDigitalFile] = useState<File | null>(null);

  const [thumbnailPreview, setThumbnailPreview] = useState("");
  const [imagePreviews, setImagePreviews] = useState<string[]>([]);

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    let active = true;

    const loadCategories = async () => {
      try {
        setCategoriesLoading(true);
        setCategoryError("");

        const response = await fetch(
          `${API_URL}/api/products/categories`,
          {
            credentials: "include",
            cache: "no-store",
          }
        );

        const result: CategoryResponse = await response.json();

        if (!response.ok || !result.success) {
          throw new Error(
            result.message || "Unable to load categories."
          );
        }

        if (active) {
          setCategories(result.data || []);
        }
      } catch (err) {
        if (active) {
          setCategoryError(
            err instanceof Error
              ? err.message
              : "Unable to load categories."
          );
        }
      } finally {
        if (active) {
          setCategoriesLoading(false);
        }
      }
    };

    loadCategories();

    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (!thumbnail) {
      setThumbnailPreview("");
      return;
    }

    const url = URL.createObjectURL(thumbnail);
    setThumbnailPreview(url);

    return () => URL.revokeObjectURL(url);
  }, [thumbnail]);

  useEffect(() => {
    const urls = images.map((image) =>
      URL.createObjectURL(image)
    );

    setImagePreviews(urls);

    return () => {
      urls.forEach((url) => URL.revokeObjectURL(url));
    };
  }, [images]);

  const validateImage = (file: File): string | null => {
    if (!IMAGE_TYPES.includes(file.type)) {
      return "Images must be JPG, JPEG, PNG or WEBP.";
    }

    if (file.size > MAX_FILE_SIZE) {
      return "Each image must be smaller than 100 MB.";
    }

    return null;
  };

  const handleThumbnailChange = (
    event: ChangeEvent<HTMLInputElement>
  ) => {
    const file = event.target.files?.[0];

    if (!file) return;

    const validationError = validateImage(file);

    if (validationError) {
      setError(validationError);
      event.target.value = "";
      return;
    }

    setError("");
    setThumbnail(file);
  };

  const handleImagesChange = (
    event: ChangeEvent<HTMLInputElement>
  ) => {
    const selectedFiles = Array.from(event.target.files || []);

    if (selectedFiles.length > 5) {
      setError("You can select a maximum of five preview images.");
      event.target.value = "";
      return;
    }

    for (const file of selectedFiles) {
      const validationError = validateImage(file);

      if (validationError) {
        setError(validationError);
        event.target.value = "";
        return;
      }
    }

    setError("");
    setImages(selectedFiles);
  };

  const handleDigitalFileChange = (
    event: ChangeEvent<HTMLInputElement>
  ) => {
    const file = event.target.files?.[0];

    if (!file) return;

    const extension = getExtension(file.name);

    if (!DIGITAL_EXTENSIONS.includes(extension)) {
      setError(
        "Digital files must be PDF, ZIP, RAR, 7Z, PSD, AI or EPS."
      );
      event.target.value = "";
      return;
    }

    if (file.size === 0 || file.size > MAX_FILE_SIZE) {
      setError(
        "The digital file must be greater than 0 bytes and no larger than 100 MB."
      );
      event.target.value = "";
      return;
    }

    setError("");
    setDigitalFile(file);
  };

  const removePreviewImage = (index: number) => {
    setImages((current) =>
      current.filter((_, imageIndex) => imageIndex !== index)
    );

    if (imagesInputRef.current) {
      imagesInputRef.current.value = "";
    }
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    setError("");
    setSuccess("");

    if (!thumbnail || !digitalFile) {
      setError(
        "Please upload both a thumbnail and a digital product file."
      );
      return;
    }

    if (!category) {
      setError("Please select a product category.");
      return;
    }

    const regularPrice = Number(price);
    const salePrice =
      discountPrice.trim() === ""
        ? undefined
        : Number(discountPrice);

    if (!Number.isFinite(regularPrice) || regularPrice < 0) {
      setError("Please enter a valid regular price.");
      return;
    }

    if (
      salePrice !== undefined &&
      (
        !Number.isFinite(salePrice) ||
        salePrice < 0 ||
        salePrice >= regularPrice
      )
    ) {
      setError(
        "Discount price must be lower than the regular price."
      );
      return;
    }

    if (shortDescription.trim().length > 250) {
      setError("Short description cannot exceed 250 characters.");
      return;
    }

    const formData = new FormData();

    formData.append("name", name.trim());
    formData.append(
      "shortDescription",
      shortDescription.trim()
    );
    formData.append("description", description.trim());
    formData.append("category", category);
    formData.append("price", String(regularPrice));

    if (salePrice !== undefined) {
      formData.append("discountPrice", String(salePrice));
    }

    formData.append(
      "tags",
      JSON.stringify(
        tags
          .split(",")
          .map((tag) => tag.trim())
          .filter(Boolean)
      )
    );

    formData.append(
      "software",
      JSON.stringify(
        software
          .split(",")
          .map((item) => item.trim())
          .filter(Boolean)
      )
    );

    formData.append(
      "assetType",
      getExtension(digitalFile.name).replace(".", "").toUpperCase()
    );

    formData.append("thumbnail", thumbnail);

    images.forEach((image) => {
      formData.append("images", image);
    });

    formData.append("digitalFile", digitalFile);

    try {
      setSubmitting(true);

      const response = await fetch(
        `${API_URL}/api/products/seller`,
        {
          method: "POST",
          credentials: "include",
          body: formData,
        }
      );

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(
          result.message || "Unable to submit your product."
        );
      }

      setSuccess(
        "Your product has been submitted successfully and is awaiting admin approval."
      );

      setName("");
      setShortDescription("");
      setDescription("");
      setCategory("");
      setPrice("");
      setDiscountPrice("");
      setTags("");
      setSoftware("");

      setThumbnail(null);
      setImages([]);
      setDigitalFile(null);

      if (thumbnailInputRef.current) {
        thumbnailInputRef.current.value = "";
      }

      if (imagesInputRef.current) {
        imagesInputRef.current.value = "";
      }

      if (digitalInputRef.current) {
        digitalInputRef.current.value = "";
      }

      window.scrollTo({
        top: 0,
        behavior: "smooth",
      });
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Something went wrong while submitting your product."
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#F8F5F0] px-4 py-6 text-[#38291F] sm:px-6 lg:px-8">
      <div className="mx-auto max-w-5xl">
        <div className="mb-7 flex flex-wrap items-center justify-between gap-4">
          <div>
            <Link
              href="/dashboard/seller"
              className="mb-3 inline-flex items-center gap-2 text-sm text-[#80583F] transition hover:text-[#38291F]"
            >
              ← Back to Dashboard
            </Link>

            <h1 className="text-2xl font-bold sm:text-3xl">
              Add New Product
            </h1>

            <p className="mt-2 text-sm text-[#806F61]">
              Upload your digital product and submit it for review.
            </p>
          </div>

          <div className="rounded-full bg-[#EFE7DC] px-4 py-2 text-xs font-semibold text-[#80583F]">
            New products require approval
          </div>
        </div>

        {error && (
          <div
            role="alert"
            className="mb-5 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
          >
            {error}
          </div>
        )}

        {success && (
          <div
            role="status"
            className="mb-5 rounded-xl border border-green-200 bg-green-50 px-4 py-4 text-sm text-green-800"
          >
            <p className="font-semibold">{success}</p>
            <Link
              href="/dashboard/seller/products"
              className="mt-2 inline-block font-semibold underline"
            >
              Go to My Products →
            </Link>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Basic information */}
          <section className={cardClass}>
            <div className="mb-6">
              <h2 className="text-lg font-bold">
                01. Basic Information
              </h2>
              <p className="mt-1 text-sm text-[#806F61]">
                Tell buyers what your product is about.
              </p>
            </div>

            <div className="space-y-5">
              <div>
                <label htmlFor="productName" className={labelClass}>
                  Product Name *
                </label>

                <input
                  id="productName"
                  className={inputClass}
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g. Modern Portfolio Website Template"
                  maxLength={150}
                  required
                />

                <p className="mt-1 text-right text-xs text-[#9A897B]">
                  {name.length}/150
                </p>
              </div>

              <div>
                <label
                  htmlFor="shortDescription"
                  className={labelClass}
                >
                  Short Description *
                </label>

                <input
                  id="shortDescription"
                  className={inputClass}
                  value={shortDescription}
                  onChange={(e) =>
                    setShortDescription(e.target.value)
                  }
                  placeholder="A short introduction to your product"
                  maxLength={250}
                  required
                />

                <p className="mt-1 text-right text-xs text-[#9A897B]">
                  {shortDescription.length}/250
                </p>
              </div>

              <div>
                <label htmlFor="description" className={labelClass}>
                  Full Description *
                </label>

                <textarea
                  id="description"
                  className={`${inputClass} min-h-36 resize-y`}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Describe the product, its features, contents and benefits..."
                  required
                  rows={6}
                />
              </div>

              <div>
                <label htmlFor="category" className={labelClass}>
                  Product Category *
                </label>

                <select
                  id="category"
                  className={inputClass}
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  disabled={categoriesLoading || categories.length === 0}
                  required
                >
                  <option value="">
                    {categoriesLoading
                      ? "Loading categories..."
                      : "Select a category"}
                  </option>

                  {categories.map((item) => (
                    <option key={item} value={item}>
                      {item}
                    </option>
                  ))}
                </select>

                {categoryError && (
                  <p className="mt-2 text-xs text-red-600">
                    {categoryError}
                  </p>
                )}

                {!categoriesLoading &&
                  !categoryError &&
                  categories.length === 0 && (
                    <p className="mt-2 text-xs text-[#806F61]">
                      No active categories are available yet. An admin
                      must approve a product in a category before it
                      appears here.
                    </p>
                  )}
              </div>
            </div>
          </section>

          {/* Product images */}
          <section className={cardClass}>
            <div className="mb-6">
              <h2 className="text-lg font-bold">
                02. Product Images
              </h2>
              <p className="mt-1 text-sm text-[#806F61]">
                Upload a main thumbnail and optional preview images.
              </p>
            </div>

            <div className="space-y-6">
              <div>
                <label className={labelClass}>
                  Main Thumbnail *
                </label>

                <input
                  ref={thumbnailInputRef}
                  type="file"
                  accept=".jpg,.jpeg,.png,.webp,image/jpeg,image/png,image/webp"
                  onChange={handleThumbnailChange}
                  className="hidden"
                />

                <button
                  type="button"
                  onClick={() => thumbnailInputRef.current?.click()}
                  className="flex min-h-40 w-full flex-col items-center justify-center rounded-xl border-2 border-dashed border-[#DCCBB8] bg-[#F8F5F0] p-5 text-center transition hover:border-[#80583F]"
                >
                  {thumbnailPreview ? (
                    <img
                      src={thumbnailPreview}
                      alt="Product thumbnail preview"
                      className="max-h-48 rounded-lg object-contain"
                    />
                  ) : (
                    <>
                      <span className="text-3xl">＋</span>
                      <span className="mt-2 text-sm font-semibold">
                        Choose thumbnail image
                      </span>
                      <span className="mt-1 text-xs text-[#806F61]">
                        JPG, PNG or WEBP · Maximum 100 MB
                      </span>
                    </>
                  )}
                </button>

                {thumbnail && (
                  <p className="mt-2 text-xs text-[#806F61]">
                    {thumbnail.name} · {formatFileSize(thumbnail.size)}
                  </p>
                )}
              </div>

              <div>
                <label className={labelClass}>
                  Preview Images (Optional, up to 5)
                </label>

                <input
                  ref={imagesInputRef}
                  type="file"
                  accept=".jpg,.jpeg,.png,.webp,image/jpeg,image/png,image/webp"
                  multiple
                  onChange={handleImagesChange}
                  className="hidden"
                />

                <button
                  type="button"
                  onClick={() => imagesInputRef.current?.click()}
                  className="w-full rounded-xl border-2 border-dashed border-[#DCCBB8] bg-[#F8F5F0] px-4 py-7 text-center transition hover:border-[#80583F]"
                >
                  <span className="text-sm font-semibold">
                    + Add preview images
                  </span>
                  <span className="mt-1 block text-xs text-[#806F61]">
                    JPG, PNG or WEBP
                  </span>
                </button>

                {imagePreviews.length > 0 && (
                  <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-5">
                    {imagePreviews.map((preview, index) => (
                      <div
                        key={`${preview}-${index}`}
                        className="relative overflow-hidden rounded-xl border border-[#EFE7DC]"
                      >
                        <img
                          src={preview}
                          alt={`Preview ${index + 1}`}
                          className="h-28 w-full object-cover"
                        />

                        <button
                          type="button"
                          onClick={() => removePreviewImage(index)}
                          className="absolute right-2 top-2 rounded-full bg-white px-2 py-1 text-xs font-bold text-red-600 shadow"
                          aria-label={`Remove preview image ${index + 1}`}
                        >
                          ✕
                        </button>
                      </div>
                    ))}
                  </div>
                )}

                {images.length > 0 && (
                  <p className="mt-2 text-xs text-[#806F61]">
                    {images.length} of 5 preview images selected.
                  </p>
                )}
              </div>
            </div>
          </section>

          {/* Digital file */}
          <section className={cardClass}>
            <div className="mb-6">
              <h2 className="text-lg font-bold">
                03. Digital Product File
              </h2>
              <p className="mt-1 text-sm text-[#806F61]">
                Upload the actual file buyers will receive after purchase.
              </p>
            </div>

            <input
              ref={digitalInputRef}
              type="file"
              accept=".pdf,.zip,.rar,.7z,.psd,.ai,.eps"
              onChange={handleDigitalFileChange}
              className="hidden"
            />

            <button
              type="button"
              onClick={() => digitalInputRef.current?.click()}
              className="w-full rounded-xl border-2 border-dashed border-[#DCCBB8] bg-[#F8F5F0] px-4 py-8 text-center transition hover:border-[#80583F]"
            >
              <span className="text-3xl">⇧</span>
              <span className="mt-2 block text-sm font-semibold">
                {digitalFile
                  ? "Choose a different file"
                  : "Upload digital product file"}
              </span>
              <span className="mt-1 block text-xs text-[#806F61]">
                PDF, ZIP, RAR, 7Z, PSD, AI or EPS · Maximum 100 MB
              </span>
            </button>

            {digitalFile && (
              <div className="mt-4 rounded-xl border border-[#EFE7DC] bg-[#F8F5F0] p-4">
                <p className="break-all text-sm font-semibold">
                  {digitalFile.name}
                </p>

                <div className="mt-2 flex flex-wrap gap-3 text-xs text-[#806F61]">
                  <span>
                    Type: {getExtension(digitalFile.name).slice(1).toUpperCase()}
                  </span>
                  <span>
                    Size: {formatFileSize(digitalFile.size)}
                  </span>
                </div>
              </div>
            )}

            <p className="mt-4 text-xs leading-5 text-[#806F61]">
              Your digital product file is uploaded to private storage.
              It is not displayed publicly.
            </p>
          </section>

          {/* Pricing */}
          <section className={cardClass}>
            <div className="mb-6">
              <h2 className="text-lg font-bold">
                04. Pricing
              </h2>
              <p className="mt-1 text-sm text-[#806F61]">
                Set the price buyers will pay for your product.
              </p>
            </div>

            <div className="grid gap-5 sm:grid-cols-2">
              <div>
                <label htmlFor="price" className={labelClass}>
                  Regular Price (USD) *
                </label>

                <input
                  id="price"
                  type="number"
                  min="0"
                  step="0.01"
                  className={inputClass}
                  value={price}
                  onChange={(e) => setPrice(e.target.value)}
                  placeholder="0.00"
                  required
                />
              </div>

              <div>
                <label
                  htmlFor="discountPrice"
                  className={labelClass}
                >
                  Discount Price (Optional)
                </label>

                <input
                  id="discountPrice"
                  type="number"
                  min="0"
                  step="0.01"
                  className={inputClass}
                  value={discountPrice}
                  onChange={(e) =>
                    setDiscountPrice(e.target.value)
                  }
                  placeholder="0.00"
                />
              </div>
            </div>

            <p className="mt-4 text-xs text-[#806F61]">
              The discount price must be lower than the regular price.
            </p>
          </section>

          {/* Tags and software */}
          <section className={cardClass}>
            <div className="mb-6">
              <h2 className="text-lg font-bold">
                05. Additional Details
              </h2>
              <p className="mt-1 text-sm text-[#806F61]">
                Help buyers discover and understand your product.
              </p>
            </div>

            <div className="space-y-5">
              <div>
                <label htmlFor="tags" className={labelClass}>
                  Tags
                </label>

                <input
                  id="tags"
                  className={inputClass}
                  value={tags}
                  onChange={(e) => setTags(e.target.value)}
                  placeholder="website, portfolio, modern, responsive"
                />

                <p className="mt-1 text-xs text-[#806F61]">
                  Separate tags with commas. Maximum 10 tags.
                </p>
              </div>

              <div>
                <label htmlFor="software" className={labelClass}>
                  Compatible Software
                </label>

                <input
                  id="software"
                  className={inputClass}
                  value={software}
                  onChange={(e) => setSoftware(e.target.value)}
                  placeholder="Photoshop, Illustrator, Figma"
                />

                <p className="mt-1 text-xs text-[#806F61]">
                  Separate software names with commas. Maximum 10.
                </p>
              </div>
            </div>
          </section>

          {/* Submission */}
          <section className={cardClass}>
            <div className="rounded-xl bg-[#F8F5F0] p-4">
              <h3 className="font-semibold">
                Before submitting
              </h3>

              <ul className="mt-3 space-y-2 text-sm text-[#806F61]">
                <li>✓ Product information is complete.</li>
                <li>✓ Thumbnail and digital file are uploaded.</li>
                <li>✓ Pricing information is correct.</li>
                <li>✓ Your product will be submitted as Pending.</li>
                <li>✓ An administrator must approve it before publication.</li>
              </ul>
            </div>

            <div className="mt-6 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
              <Link
                href="/dashboard/seller/products"
                className="rounded-xl border border-[#DCCBB8] px-6 py-3 text-center text-sm font-semibold text-[#80583F] transition hover:bg-[#F8F5F0]"
              >
                Cancel
              </Link>

              <button
                type="submit"
                disabled={submitting || categories.length === 0}
                className="rounded-xl bg-[#38291F] px-7 py-3 text-sm font-semibold text-white transition hover:bg-[#80583F] disabled:cursor-not-allowed disabled:opacity-50"
              >
                {submitting
                  ? "Submitting Product..."
                  : "Submit for Approval"}
              </button>
            </div>
          </section>
        </form>
      </div>
    </div>
  );
}
