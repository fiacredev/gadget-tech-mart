"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import GadgetImage from "../GadgetImage";
import { ApiError, BASE_CURRENCY, sellerApi, type Product, type SizeStock } from "../../lib/api";

const field = "w-full rounded-lg border border-black/15 px-4 py-3 text-xs outline-none focus:border-brand";
const button = "rounded-full bg-brand px-6 py-2.5 text-xs font-semibold text-white hover:bg-brand-dark disabled:opacity-50";
const categories = ["smartwatches", "laptops", "phones", "audio", "speakers", "chargers", "lights", "accessories", "other"];

export default function ProductForm({ product }: { product?: Product }) {
  const router = useRouter();
  const editing = Boolean(product);
  const [name, setName] = useState(product?.name ?? "");
  const [brand, setBrand] = useState(product?.brand ?? "");
  const [category, setCategory] = useState(product?.category ?? "smartwatches");
  const [description, setDescription] = useState(product?.description ?? "");
  const [price, setPrice] = useState(String(product?.price ?? ""));
  const [lowStockThreshold, setLowStockThreshold] = useState("3");
  const [status, setStatus] = useState(product?.status ?? "active");
  const [sizes, setSizes] = useState<SizeStock[]>(product?.sizes.length ? product.sizes : [{ size: "Standard", quantity: 0 }]);
  const [images, setImages] = useState<{ id: string; url: string }[]>(product?.imageDetails ?? []);
  const [files, setFiles] = useState<File[]>([]);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  function updateSize(index: number, patch: Partial<SizeStock>) {
    setSizes((current) => current.map((row, i) => (i === index ? { ...row, ...patch } : row)));
  }

  function validate() {
    if (!name.trim()) return "Give the product a name.";
    if (!price || Number.isNaN(Number(price)) || Number(price) < 0) return "Enter a valid price.";
    if (sizes.some((row) => !row.size.trim())) return "Every option row needs a label.";
    const unique = new Set(sizes.map((row) => row.size.trim()));
    if (unique.size !== sizes.length) return "Each option can only appear once.";
    return null;
  }

  async function saveStock() {
    if (!product) return;
    setSaving(true);
    setError(null);
    setMessage(null);
    try {
      const updated = await sellerApi.updateStock(product.id, sizes.map((row) => ({ size: row.size.trim(), quantity: Number(row.quantity) || 0 })));
      setSizes(updated.sizes.length ? updated.sizes : sizes);
      setMessage("Stock updated.");
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Could not update stock.");
    } finally {
      setSaving(false);
    }
  }

  async function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const problem = validate();
    if (problem) return setError(problem);
    setSaving(true);
    setError(null);
    setMessage(null);

    const input = {
      name: name.trim(),
      brand: brand.trim(),
      category,
      description: description.trim(),
      price: Number(price),
      sizes: sizes.map((row) => ({ size: row.size.trim(), quantity: Number(row.quantity) || 0 })),
      lowStockThreshold: Number(lowStockThreshold) || 0,
      status: status as "active" | "draft" | "archived",
      images: files,
    };

    try {
      if (product) {
        const updated = await sellerApi.updateProduct(product.id, input);
        setImages(updated.imageDetails);
        setFiles([]);
        setMessage("Product saved.");
      } else {
        const created = await sellerApi.createProduct(input);
        router.push(`/seller/products/${created.id}`);
        router.refresh();
      }
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Could not save this product.");
    } finally {
      setSaving(false);
    }
  }

  async function removeImage(imageId: string) {
    if (!product || !imageId) return;
    setError(null);
    try {
      const updated = await sellerApi.removeImage(product.id, imageId);
      setImages(updated.imageDetails);
      setMessage("Image removed.");
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Could not remove this image.");
    }
  }

  async function removeProduct() {
    if (!product || !window.confirm(`Delete ${product.name}? This cannot be undone.`)) return;
    setSaving(true);
    setError(null);
    try {
      await sellerApi.deleteProduct(product.id);
      router.push("/seller/products");
      router.refresh();
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Could not delete this product.");
      setSaving(false);
    }
  }

  return (
    <form onSubmit={onSubmit} className="grid gap-8 lg:grid-cols-[1fr_340px]">
      <div className="space-y-4 rounded-2xl border border-black/10 p-6">
        <div className="grid gap-3 sm:grid-cols-2">
          <label className="text-xs font-semibold sm:col-span-2">Product name
            <input required value={name} onChange={(e) => setName(e.target.value)} className={`${field} mt-1`} placeholder="TechFit Pro Smartwatch" />
          </label>
          <label className="text-xs font-semibold">Brand
            <input value={brand} onChange={(e) => setBrand(e.target.value)} className={`${field} mt-1`} placeholder="TechFit" />
          </label>
          <label className="text-xs font-semibold">Category
            <select value={category} onChange={(e) => setCategory(e.target.value)} className={`${field} mt-1 capitalize`}>
              {categories.map((value) => <option key={value} value={value}>{value}</option>)}
            </select>
          </label>
          <label className="text-xs font-semibold">Price ({BASE_CURRENCY})
            <input required type="number" min="0" step="1" value={price} onChange={(e) => setPrice(e.target.value)} className={`${field} mt-1`} />
          </label>
          <label className="text-xs font-semibold">Status
            <select value={status} onChange={(e) => setStatus(e.target.value)} className={`${field} mt-1 capitalize`}>
              {["active", "draft", "archived"].map((value) => <option key={value} value={value}>{value}</option>)}
            </select>
          </label>
          <label className="text-xs font-semibold sm:col-span-2">Description
            <textarea value={description} onChange={(e) => setDescription(e.target.value)} rows={4} className={`${field} mt-1`} />
          </label>
        </div>

        <div>
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-bold">Options and stock</h2>
            <button type="button" onClick={() => setSizes((current) => [...current, { size: "", quantity: 0 }])}
              className="text-[11px] font-semibold text-brand underline">Add option</button>
          </div>
          <div className="mt-3 space-y-2">
            {sizes.map((row, index) => (
              <div key={index} className="flex items-center gap-2">
                <input value={row.size} onChange={(e) => updateSize(index, { size: e.target.value })} placeholder="Option (e.g. 44mm, Black)" aria-label={`Option ${index + 1}`} className={`${field} max-w-52`} />
                <input type="number" min="0" value={row.quantity} onChange={(e) => updateSize(index, { quantity: Number(e.target.value) })} placeholder="Qty" aria-label={`Quantity for option ${index + 1}`} className={`${field} max-w-28`} />
                <button type="button" onClick={() => setSizes((current) => current.filter((_, i) => i !== index))} aria-label="Remove option row"
                  className="text-[11px] text-muted underline hover:text-red-600">Remove</button>
              </div>
            ))}
          </div>
          {product && (
            <button type="button" onClick={saveStock} disabled={saving} className="mt-3 rounded-full border border-ink px-5 py-2 text-[11px] font-semibold hover:bg-ink hover:text-white disabled:opacity-50">
              Save stock only
            </button>
          )}
        </div>
      </div>

      <div className="space-y-4">
        <section className="rounded-2xl bg-surface p-6">
          <h2 className="text-sm font-bold">Images</h2>
          <p className="mt-1 text-[11px] text-muted">Up to 5 images, 5 MB each. The first image is used on cards.</p>
          <div className="mt-3 grid grid-cols-3 gap-2">
            {images.map((image) => (
              <div key={image.id || image.url} className="relative rounded-lg bg-white p-2">
                <GadgetImage src={image.url} alt="Product" className="w-full" />
                {image.id && (
                  <button type="button" onClick={() => removeImage(image.id)} aria-label="Remove image"
                    className="absolute -right-1 -top-1 grid size-5 place-items-center rounded-full bg-red-600 text-[10px] text-white">×</button>
                )}
              </div>
            ))}
          </div>
          <input type="file" accept="image/*" multiple onChange={(e) => setFiles(Array.from(e.target.files ?? []))} className="mt-4 w-full text-[11px]" />
          {files.length > 0 && <p className="mt-2 text-[11px] text-muted">{files.length} new image{files.length > 1 ? "s" : ""} ready to upload.</p>}
        </section>

        <section className="rounded-2xl border border-black/10 p-6 text-xs">
          <label className="font-semibold">Low-stock alert threshold
            <input type="number" min="0" value={lowStockThreshold} onChange={(e) => setLowStockThreshold(e.target.value)} className={`${field} mt-1`} />
          </label>
          <p className="mt-2 text-[11px] text-muted">Products at or below this quantity are flagged as low stock.</p>
        </section>

        {message && <p role="status" className="rounded-lg bg-green-50 p-3 text-xs text-green-700">{message}</p>}
        {error && <p role="alert" className="rounded-lg bg-red-50 p-3 text-xs text-red-600">{error}</p>}

        <button type="submit" disabled={saving} className={`${button} w-full`}>
          {saving ? "Saving…" : editing ? "Save product" : "Create product"}
        </button>
        {editing && (
          <>
            <Link href={`/product/${product?.id}`} className="block text-center text-[11px] text-brand underline">View on storefront</Link>
            <button type="button" onClick={removeProduct} disabled={saving} className="w-full rounded-full border border-red-500 py-2.5 text-xs font-semibold text-red-600 hover:bg-red-50 disabled:opacity-50">
              Delete product
            </button>
          </>
        )}
        <Link href="/seller/products" className="block text-center text-[11px] text-muted underline">Back to products</Link>
      </div>
    </form>
  );
}
