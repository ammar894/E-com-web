"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { saveProduct, uploadPhoto } from "@/lib/actions";
import { CATEGORIES, SIZES, type Product } from "@/lib/shop";
import Field from "../Field";
import Price from "../Price";
import { useForm } from "../useForm";

type Photo = { url: string; file?: File; saved?: string };

/** Shrinks a photo in the browser so phone pictures of any size can be uploaded. */
async function shrink(file: File): Promise<Blob> {
  const bitmap = await createImageBitmap(file);
  const scale = Math.min(1, 1600 / bitmap.width, 2400 / bitmap.height);
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(bitmap.width * scale);
  canvas.height = Math.round(bitmap.height * scale);
  const context = canvas.getContext("2d")!;
  context.fillStyle = "#fff"; // transparent areas would turn black in a JPEG
  context.fillRect(0, 0, canvas.width, canvas.height);
  context.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  bitmap.close();
  return new Promise((resolve, reject) =>
    canvas.toBlob((b) => (b ? resolve(b) : reject(new Error("unreadable"))), "image/jpeg", 0.9));
}

const toNumber = (s: string) => {
  const n = Number(s.replace(/[,\s]/g, ""));
  return s.trim() && Number.isFinite(n) && n > 0 ? n : null;
};

export default function ProductForm({ product }: { product?: Product }) {
  const { state, pending, ref, send } = useForm(saveProduct);
  const e = state.errors ?? {};
  const [original, setOriginal] = useState(product?.originalPrice?.toString() ?? "");
  const [discounted, setDiscounted] = useState(product?.discountedPrice?.toString() ?? "");
  const [photos, setPhotos] = useState<Photo[]>(product?.images.map((url) => ({ url })) ?? []);
  const [progress, setProgress] = useState("");
  const [photoError, setPhotoError] = useState("");
  const [dragging, setDragging] = useState(false);

  // Free the browser's preview memory when leaving the form.
  const created = useRef<string[]>([]);
  useEffect(() => () => created.current.forEach(URL.revokeObjectURL), []);

  const addFiles = (files: FileList | null) => {
    const next = [...(files ?? [])].filter((f) => f.type.startsWith("image/")).map((file) => {
      const url = URL.createObjectURL(file);
      created.current.push(url);
      return { url, file };
    });
    setPhotos((prev) => [...prev, ...next]);
  };

  const uploadAll = async () => {
    const waiting = photos.filter((p) => p.file && !p.saved).length;
    let done = 0;
    const urls: string[] = [];
    for (const p of photos) {
      if (p.file && !p.saved) {
        setProgress(`Uploading photo ${++done} of ${waiting}…`);
        const fd = new FormData();
        fd.set("file", await shrink(p.file), "photo.jpg");
        const { url, error } = await uploadPhoto(fd);
        if (!url) throw new Error(error);
        p.saved = url; // kept, so trying again doesn't upload it twice
      }
      urls.push(p.saved ?? p.url);
    }
    return urls;
  };

  const onSubmit = async (ev: React.FormEvent<HTMLFormElement>) => {
    ev.preventDefault();
    if (progress || pending) return;
    const fd = new FormData(ev.currentTarget);
    setPhotoError("");
    try {
      fd.set("images", JSON.stringify(await uploadAll()));
      send(fd);
    } catch {
      setPhotoError("A photo couldn't be uploaded. Check your connection, and use JPG, PNG or WebP.");
    } finally {
      setProgress("");
    }
  };

  const preview = { originalPrice: toNumber(original), discountedPrice: toNumber(discounted) };
  const hasPrice = preview.originalPrice != null || preview.discountedPrice != null;

  return (
    <form ref={ref} className="product-form" noValidate
      onSubmit={onSubmit}>
      <input type="hidden" name="id" value={product?.id ?? ""} />

      <section className="stack">
        <h2>Photos</h2>
        <label className="dropzone" data-over={dragging || undefined}
          onDragOver={(ev) => { ev.preventDefault(); setDragging(true); }}
          onDragLeave={() => setDragging(false)}
          onDrop={(ev) => { ev.preventDefault(); setDragging(false); addFiles(ev.dataTransfer.files); }}>
          <input type="file" accept="image/jpeg,image/png,image/webp,image/avif" multiple aria-invalid={e.images ? true : undefined}
            onChange={(ev) => { addFiles(ev.target.files); ev.target.value = ""; }} />
          <strong>Add photos</strong>
          <span className="muted">Tap to choose, or drop them here. Up to 6, portrait works best.</span>
        </label>
        {(photoError || e.images) && <p className="error" role="alert">{photoError || e.images}</p>}
        {photos.length > 0 && (
          <ul className="photo-list">
            {photos.map((p, i) => (
              <li key={p.url}>
                {/* eslint-disable-next-line @next/next/no-img-element -- previews are local blob URLs */}
                <img src={p.url} alt={`Photo ${i + 1}`} />
                {i === 0
                  ? <span className="muted">Main photo</span>
                  : <button type="button" className="text-btn" onClick={() => setPhotos([p, ...photos.filter((x) => x !== p)])}>Make main</button>}
                <button type="button" className="text-btn danger" onClick={() => setPhotos(photos.filter((x) => x !== p))}>Remove</button>
              </li>
            ))}
          </ul>
        )}
      </section>

      <section className="stack">
        <h2>Details</h2>
        <Field label="Name" name="name" defaultValue={product?.name} error={e.name} />
        <div className="field">
          <label htmlFor="category">Category</label>
          <select id="category" name="category" defaultValue={product?.category ?? CATEGORIES[0].slug}>
            {CATEGORIES.map((c) => <option key={c.slug} value={c.slug}>{c.name}</option>)}
          </select>
        </div>
        <Field label="Description" name="description" textarea rows={4} defaultValue={product?.description} />
      </section>

      <section className="stack">
        <h2>Price</h2>
        <div className="two">
          <Field label="Original price (Rs.)" name="originalPrice" inputMode="numeric" value={original}
            onChange={(ev) => setOriginal(ev.target.value)} error={e.originalPrice} />
          <Field label="Discounted price (Rs.), optional" name="discountedPrice" inputMode="numeric" value={discounted}
            onChange={(ev) => setDiscounted(ev.target.value)} error={e.discountedPrice} />
        </div>
        <div className="price-preview" aria-live="polite">
          <span className="muted">Customers will see</span>
          {hasPrice ? <Price product={preview} /> : <p className="muted">Enter a price</p>}
        </div>
      </section>

      <section className="stack">
        <h2>Sizes and visibility</h2>
        <fieldset className="sizes">
          <legend>Sizes available (leave empty for unstitched)</legend>
          {SIZES.map((s) => (
            <label key={s}>
              <input type="checkbox" name="sizes" value={s} defaultChecked={product ? product.sizes.includes(s) : ["S", "M", "L"].includes(s)} />
              <span>{s}</span>
            </label>
          ))}
        </fieldset>
        <label className="check"><input type="checkbox" name="inStock" defaultChecked={product?.inStock ?? true} /> In stock</label>
        <label className="check"><input type="checkbox" name="featured" defaultChecked={product?.featured} /> Show in the home page hero (first 4 are used)</label>
      </section>

      {state.message && <p className="error" role="alert">{state.message}</p>}
      <div className="form-foot">
        <button className="btn" disabled={pending || !!progress}>{progress || (pending ? "Saving…" : "Save product")}</button>
        <Link className="text-btn" href="/admin">Cancel</Link>
      </div>
    </form>
  );
}
