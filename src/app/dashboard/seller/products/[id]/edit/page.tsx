"use client";

import { useEffect, useState, type FormEvent } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";

const API_URL = process.env.NEXT_PUBLIC_API_URL;

interface SellerProduct {
  _id: string;
  name: string;
  shortDescription?: string;
  description: string;
  category: string;
  tags: string[];
  software: string[];
  thumbnail: string;
  images: string[];
  price: number;
  discountPrice?: number;
  status: string;
  digitalFileName?: string;
  digitalFileSize?: number;
  digitalFileType?: string;
}

const inputClass =
  "w-full rounded-xl border border-[#E8DED2] bg-[#FDFBF8] px-4 py-3 text-sm text-[#38291F] outline-none focus:border-[#B88962]";

export default function EditSellerProductPage() {
  const params = useParams<{ id: string }>();
  const router = useRouter();

  const [product, setProduct] = useState<SellerProduct | null>(null);
  const [name, setName] = useState("");
  const [shortDescription, setShortDescription] = useState("");
  const [description, setDescription] = useState("");
  const [category, setCategory] = useState("");
  const [tags, setTags] = useState("");
  const [software, setSoftware] = useState("");
  const [price, setPrice] = useState("");
  const [discountPrice, setDiscountPrice] = useState("");

  const [thumbnail, setThumbnail] = useState<File | null>(null);
  const [images, setImages] = useState<File[]>([]);
  const [digitalFile, setDigitalFile] = useState<File | null>(null);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  useEffect(() => {
    const loadProduct = async () => {
      try {
        const response = await fetch(
          `${API_URL}/api/seller/products/${params.id}`,
          {
            credentials: "include",
            cache: "no-store",
          }
        );

        const result = await response.json();

        if (!response.ok || !result.success) {
          throw new Error(result.message || "Unable to load product.");
        }

        const data: SellerProduct = result.data?.product ?? result.data;

        setProduct(data);
        setName(data.name || "");
        setShortDescription(data.shortDescription || "");
        setDescription(data.description || "");
        setCategory(data.category || "");
        setTags((data.tags || []).join(", "));
        setSoftware((data.software || []).join(", "));
        setPrice(String(data.price ?? ""));
        setDiscountPrice(
          data.discountPrice !== undefined
            ? String(data.discountPrice)
            : ""
        );
      } catch (err) {
        setError(
          err instanceof Error ? err.message : "Unable to load product."
        );
      } finally {
        setLoading(false);
      }
    };

    if (API_URL && params.id) void loadProduct();
  }, [params.id]);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (!product) return;

    setSaving(true);
    setError("");
    setSuccess("");

    try {
      if (images.length + (product.images?.length || 0) > 5) {
        throw new Error(
          "You can have a maximum of 5 preview images. Remove or replace existing images before adding more."
        );
      }

      const formData = new FormData();

      formData.append("name", name);
      formData.append("shortDescription", shortDescription);
      formData.append("description", description);
      formData.append("category", category);
      formData.append("tags", tags);
      formData.append("software", software);
      formData.append("price", price);
      formData.append("discountPrice", discountPrice);

      if (thumbnail) formData.append("thumbnail", thumbnail);

      images.forEach((image) => {
        formData.append("images", image);
      });

      if (digitalFile) {
        formData.append("digitalFile", digitalFile);
      }

      const response = await fetch(
        `${API_URL}/api/seller/products/${params.id}`,
        {
          method: "PATCH",
          credentials: "include",
          body: formData,
        }
      );

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(result.message || "Failed to update product.");
      }

      setSuccess(
        "Product updated successfully. It has been submitted for admin review."
      );

      setTimeout(() => {
        router.push(`/dashboard/seller/products/${params.id}`);
        router.refresh();
      }, 1200);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Failed to update product."
      );
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="rounded-2xl border border-[#E8DED2] bg-white p-10 text-center text-[#806F61]">
        Loading product...
      </div>
    );
  }

  if (!product) {
    return (
      <div className="rounded-2xl border border-[#E8DED2] bg-white p-10 text-center">
        <p className="text-red-600">
          {error || "Product not found."}
        </p>
        <Link
          href="/dashboard/seller/products"
          className="mt-5 inline-block rounded-xl bg-[#38291F] px-5 py-3 text-sm font-semibold text-white"
        >
          Back to My Products
        </Link>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <div>
        <Link
          href={`/dashboard/seller/products/${product._id}`}
          className="text-sm font-medium text-[#80583F] hover:underline"
        >
          ← Back to Product Details
        </Link>
        <h1 className="mt-3 text-2xl font-bold text-[#38291F] sm:text-3xl">
          Edit Product
        </h1>
        <p className="mt-2 text-sm text-[#806F61]">
          Update your product information and files.
        </p>
      </div>

      <div className="rounded-2xl border border-amber-200 bg-amber-50 p-4">
        <p className="text-sm font-semibold text-amber-800">
          Admin re-approval required
        </p>
        <p className="mt-1 text-sm text-amber-700">
          Saving changes will return this product to Pending status. It will
          need admin approval before it is published again.
        </p>
      </div>

      {error && (
        <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          {error}
        </div>
      )}

      {success && (
        <div className="rounded-xl border border-green-200 bg-green-50 p-4 text-sm text-green-700">
          {success}
        </div>
      )}

      <form
        onSubmit={handleSubmit}
        className="space-y-6 rounded-2xl border border-[#E8DED2] bg-white p-6 sm:p-8"
      >
        <div>
          <label className="mb-2 block text-sm font-semibold text-[#594A3E]">
            Product Name
          </label>
          <input
            value={name}
            onChange={(event) => setName(event.target.value)}
            maxLength={150}
            required
            className={inputClass}
          />
        </div>

        <div>
          <label className="mb-2 block text-sm font-semibold text-[#594A3E]">
            Category
          </label>
          <input
            value={category}
            onChange={(event) => setCategory(event.target.value)}
            required
            className={inputClass}
          />
        </div>

        <div>
          <label className="mb-2 block text-sm font-semibold text-[#594A3E]">
            Short Description
          </label>
          <textarea
            value={shortDescription}
            onChange={(event) => setShortDescription(event.target.value)}
            maxLength={300}
            rows={2}
            required
            className={inputClass}
          />
        </div>

        <div>
          <label className="mb-2 block text-sm font-semibold text-[#594A3E]">
            Full Description
          </label>
          <textarea
            value={description}
            onChange={(event) => setDescription(event.target.value)}
            maxLength={10000}
            rows={7}
            required
            className={inputClass}
          />
        </div>

        <div className="grid gap-5 sm:grid-cols-2">
          <div>
            <label className="mb-2 block text-sm font-semibold text-[#594A3E]">
              Regular Price (USD)
            </label>
            <input
              type="number"
              min="0"
              step="0.01"
              value={price}
              onChange={(event) => setPrice(event.target.value)}
              required
              className={inputClass}
            />
          </div>

          <div>
            <label className="mb-2 block text-sm font-semibold text-[#594A3E]">
              Discount Price (Optional)
            </label>
            <input
              type="number"
              min="0"
              step="0.01"
              value={discountPrice}
              onChange={(event) => setDiscountPrice(event.target.value)}
              className={inputClass}
            />
          </div>
        </div>

        <div>
          <label className="mb-2 block text-sm font-semibold text-[#594A3E]">
            Tags
          </label>
          <input
            value={tags}
            onChange={(event) => setTags(event.target.value)}
            className={inputClass}
            placeholder="design, template, digital art"
          />
          <p className="mt-1 text-xs text-[#9A806B]">
            Separate tags with commas.
          </p>
        </div>

        <div>
          <label className="mb-2 block text-sm font-semibold text-[#594A3E]">
            Compatible Software
          </label>
          <input
            value={software}
            onChange={(event) => setSoftware(event.target.value)}
            className={inputClass}
            placeholder="Photoshop, Illustrator"
          />
          <p className="mt-1 text-xs text-[#9A806B]">
            Separate software names with commas.
          </p>
        </div>

        <div className="space-y-3 border-t border-[#F0E9E1] pt-5">
          <h2 className="font-bold text-[#38291F]">Product Images</h2>

          {product.thumbnail && (
            <div>
              <p className="mb-2 text-xs text-[#806F61]">
                Current thumbnail
              </p>
              <img
                src={product.thumbnail}
                alt="Current thumbnail"
                className="h-36 w-52 rounded-xl border border-[#E8DED2] object-cover"
              />
            </div>
          )}

          <label className="block text-sm font-semibold text-[#594A3E]">
            Replace Thumbnail
            <input
              type="file"
              accept=".jpg,.jpeg,.png,.webp"
              onChange={(event) =>
                setThumbnail(event.target.files?.[0] || null)
              }
              className="mt-2 block w-full text-sm text-[#806F61] file:mr-4 file:rounded-lg file:border-0 file:bg-[#EFE7DC] file:px-4 file:py-2 file:text-sm file:font-semibold file:text-[#80583F]"
            />
          </label>

          {product.images?.length > 0 && (
            <div>
              <p className="mb-2 text-xs text-[#806F61]">
                Existing preview images
              </p>
              <div className="grid grid-cols-3 gap-3">
                {product.images.map((image, index) => (
                  <img
                    key={`${image}-${index}`}
                    src={image}
                    alt={`Existing preview ${index + 1}`}
                    className="aspect-square w-full rounded-lg border border-[#E8DED2] object-cover"
                  />
                ))}
              </div>
            </div>
          )}

          <label className="block text-sm font-semibold text-[#594A3E]">
            Add Preview Images
            <input
              type="file"
              accept=".jpg,.jpeg,.png,.webp"
              multiple
              onChange={(event) =>
                setImages(Array.from(event.target.files || []))
              }
              className="mt-2 block w-full text-sm text-[#806F61] file:mr-4 file:rounded-lg file:border-0 file:bg-[#EFE7DC] file:px-4 file:py-2 file:text-sm file:font-semibold file:text-[#80583F]"
            />
          </label>
          <p className="text-xs text-[#9A806B]">
            Maximum 5 preview images in total. Existing images are retained.
          </p>
        </div>

        <div className="space-y-3 border-t border-[#F0E9E1] pt-5">
          <h2 className="font-bold text-[#38291F]">Digital Product File</h2>

          <div className="rounded-xl bg-[#F8F5F0] p-4 text-sm">
            <p className="font-medium text-[#38291F]">
              Current file: {product.digitalFileName || "Not specified"}
            </p>
            <p className="mt-1 text-xs text-[#806F61]">
              {product.digitalFileType || "File type unavailable"}
              {product.digitalFileSize
                ? ` · ${(product.digitalFileSize / (1024 * 1024)).toFixed(2)} MB`
                : ""}
            </p>
          </div>

          <label className="block text-sm font-semibold text-[#594A3E]">
            Replace Digital File (Optional)
            <input
              type="file"
              accept=".pdf,.zip,.rar,.7z,.psd,.ai,.eps"
              onChange={(event) =>
                setDigitalFile(event.target.files?.[0] || null)
              }
              className="mt-2 block w-full text-sm text-[#806F61] file:mr-4 file:rounded-lg file:border-0 file:bg-[#EFE7DC] file:px-4 file:py-2 file:text-sm file:font-semibold file:text-[#80583F]"
            />
          </label>
          <p className="text-xs text-[#9A806B]">
            Accepted formats: PDF, ZIP, RAR, 7Z, PSD, AI, EPS. Maximum file
            size: 100 MB. The digital file remains private in Cloudflare R2.
          </p>
        </div>

        <div className="flex flex-col-reverse gap-3 border-t border-[#F0E9E1] pt-5 sm:flex-row sm:justify-end">
          <Link
            href={`/dashboard/seller/products/${product._id}`}
            className="rounded-xl border border-[#DCCBB8] px-6 py-3 text-center text-sm font-semibold text-[#80583F] hover:bg-[#F8F5F0]"
          >
            Cancel
          </Link>

          <button
            type="submit"
            disabled={saving}
            className="rounded-xl bg-[#38291F] px-7 py-3 text-sm font-semibold text-white transition hover:bg-[#594332] disabled:cursor-not-allowed disabled:opacity-60"
          >
            {saving ? "Saving Changes..." : "Save Changes"}
          </button>
        </div>
      </form>
    </div>
  );
}