"use client";

import { useRef, useState, type DragEvent } from "react";
import {
  ChevronLeft,
  ChevronRight,
  ImagePlus,
  Loader2,
  Star,
  Trash2,
  UploadCloud,
} from "lucide-react";
import { cn } from "@/lib/format";

const ACCEPT = "image/jpeg,image/png,image/webp,image/avif,image/gif";
const MAX_BYTES = 10 * 1024 * 1024;
const ALLOWED_TYPES = ["image/jpeg", "image/png", "image/webp", "image/avif", "image/gif"];

interface ImageUploaderProps {
  value: string[];
  onChange: (urls: string[]) => void;
  /** Allow multiple images. When false only one image is kept. Defaults to true. */
  multiple?: boolean;
  /** Maximum images when multiple is true. Defaults to 10. */
  max?: number;
  /** Storage folder inside the media bucket, e.g. "products", "categories", "journal", "banners". */
  folder?: string;
  label?: string;
  hint?: string;
}

export function ImageUploader({
  value,
  onChange,
  multiple = true,
  max = 10,
  folder = "general",
  label,
  hint,
}: ImageUploaderProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(false);
  const [dragOver, setDragOver] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const limit = multiple ? max : 1;
  const canAdd = value.length < limit;

  const pick = () => {
    if (uploading) return;
    inputRef.current?.click();
  };

  const uploadFiles = async (fileList: FileList | File[]) => {
    setError(null);
    const incoming = Array.from(fileList);
    if (incoming.length === 0) return;

    const accepted: File[] = [];
    const messages: string[] = [];
    for (const f of incoming) {
      if (!ALLOWED_TYPES.includes(f.type)) {
        messages.push(`${f.name}: unsupported format (use JPG, PNG, WEBP, AVIF or GIF).`);
      } else if (f.size > MAX_BYTES) {
        messages.push(`${f.name}: larger than 10 MB.`);
      } else if (f.size === 0) {
        messages.push(`${f.name}: file is empty.`);
      } else {
        accepted.push(f);
      }
    }

    const room = limit - value.length;
    if (room <= 0) {
      setError(multiple ? `You can add up to ${max} images. Remove one to upload another.` : "Remove the current image before uploading a new one.");
      return;
    }
    let toUpload = accepted;
    if (toUpload.length > room) {
      messages.push(`Only ${room} more image${room === 1 ? "" : "s"} can be added — extra file(s) were skipped.`);
      toUpload = toUpload.slice(0, room);
    }
    if (toUpload.length === 0) {
      setError(messages.join(" ") || "Please choose a valid image.");
      return;
    }

    setUploading(true);
    try {
      const form = new FormData();
      form.append("folder", folder);
      toUpload.forEach((f) => form.append("files", f));
      const res = await fetch("/api/admin/upload", { method: "POST", body: form });
      let data: { files?: Array<{ url: string; name: string }>; errors?: string[]; error?: string } = {};
      try {
        data = await res.json();
      } catch {
        data = { error: "Unexpected response from the upload service." };
      }
      if (!res.ok) {
        const combined = [data.error, ...(data.errors ?? [])].filter(Boolean).join(" ");
        setError(combined || "Upload failed. Please try again.");
        return;
      }
      const urls = (data.files ?? []).map((f) => f.url);
      const serverErrors = data.errors ?? [];
      if (multiple) {
        onChange([...value, ...urls].slice(0, max));
      } else {
        onChange(urls.slice(0, 1));
      }
      if (serverErrors.length > 0) setError(serverErrors.join(" "));
      else if (messages.length > 0) setError(messages.join(" "));
    } catch {
      setError("Network error while uploading. Please check your connection and try again.");
    } finally {
      setUploading(false);
      if (inputRef.current) inputRef.current.value = "";
    }
  };

  const removeAt = (index: number) => {
    setError(null);
    onChange(value.filter((_, i) => i !== index));
  };

  const move = (index: number, dir: -1 | 1) => {
    const target = index + dir;
    if (target < 0 || target >= value.length) return;
    const next = [...value];
    [next[index], next[target]] = [next[target], next[index]];
    onChange(next);
  };

  const makeMain = (index: number) => {
    if (index === 0) return;
    const next = [...value];
    const [picked] = next.splice(index, 1);
    next.unshift(picked);
    onChange(next);
  };

  const onDrop = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setDragOver(false);
    if (uploading || !canAdd) return;
    if (e.dataTransfer.files?.length) void uploadFiles(e.dataTransfer.files);
  };

  const helper = hint ?? (multiple ? `First image is the main photo · drag to reorder with the arrows · up to ${max} images` : "One image · JPG, PNG, WEBP, AVIF or GIF up to 10 MB");

  return (
    <div
      onDragOver={(e) => {
        e.preventDefault();
        if (canAdd && !uploading) setDragOver(true);
      }}
      onDragLeave={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget as Node | null)) setDragOver(false);
      }}
      onDrop={onDrop}
    >
      {label && <span className="admin-label">{label}</span>}

      <input
        ref={inputRef}
        type="file"
        accept={ACCEPT}
        multiple={multiple}
        className="hidden"
        onChange={(e) => {
          if (e.target.files?.length) void uploadFiles(e.target.files);
        }}
      />

      {/* ───────── Multiple image gallery ───────── */}
      {multiple ? (
        <>
          {value.length === 0 ? (
            <button
              type="button"
              onClick={pick}
              disabled={uploading}
              className={cn(
                "flex min-h-[150px] w-full flex-col items-center justify-center gap-2 rounded-sm border-2 border-dashed px-4 py-7 text-center transition-colors",
                dragOver ? "border-gold bg-[#fbf5ea]" : "border-[#d9ccba] bg-[#fbf8f2] hover:border-gold hover:bg-[#fbf5ea]",
                uploading && "cursor-wait opacity-80",
              )}
            >
              {uploading ? (
                <>
                  <Loader2 size={24} className="animate-spin text-gold" />
                  <span className="text-[13px] font-medium text-wine">Uploading images…</span>
                </>
              ) : (
                <>
                  <span className="flex h-11 w-11 items-center justify-center rounded-full border border-gold/40 bg-ivory text-gold">
                    <UploadCloud size={21} strokeWidth={1.6} />
                  </span>
                  <span className="text-[13px] font-medium text-wine">Click to upload images, or drag &amp; drop</span>
                  <span className="text-[11.5px] text-muted">Choose multiple files from your computer or phone · JPG, PNG, WEBP, AVIF, GIF · up to 10 MB each</span>
                </>
              )}
            </button>
          ) : (
            <div className="grid grid-cols-3 gap-3 sm:grid-cols-4 lg:grid-cols-5">
              {value.map((src, i) => (
                <div
                  key={`${src}-${i}`}
                  className={cn(
                    "group relative aspect-[3/4] overflow-hidden rounded-sm border bg-sand",
                    i === 0 ? "border-gold ring-1 ring-gold/60" : "border-[#e2d7c7]",
                  )}
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={src} alt={`Product image ${i + 1}`} className="h-full w-full object-cover" />
                  <span
                    className={cn(
                      "absolute left-1.5 top-1.5 rounded-sm px-2 py-0.5 text-[9px] font-semibold uppercase tracking-[0.1em]",
                      i === 0 ? "bg-wine text-gold-pale" : "bg-[#fffdf9]/92 text-[#5e4c48]",
                    )}
                  >
                    {i === 0 ? "Main" : `#${i + 1}`}
                  </span>
                  <button
                    type="button"
                    onClick={() => removeAt(i)}
                    className="absolute right-1.5 top-1.5 flex h-6 w-6 items-center justify-center rounded-full bg-[#1d0a0f]/70 text-white transition-colors hover:bg-[#a33]"
                    aria-label={`Remove image ${i + 1}`}
                    title="Remove image"
                  >
                    <Trash2 size={12} />
                  </button>
                  <div className="absolute inset-x-0 bottom-0 flex items-center justify-between gap-1 bg-[#1a0a0d]/70 p-1.5 opacity-100 backdrop-blur-sm transition-opacity sm:opacity-0 sm:group-hover:opacity-100">
                    <button
                      type="button"
                      onClick={() => move(i, -1)}
                      disabled={i === 0}
                      className="flex h-6 w-6 items-center justify-center rounded-sm bg-white/15 text-white transition-colors hover:bg-gold hover:text-[#260810] disabled:cursor-not-allowed disabled:opacity-30"
                      aria-label={`Move image ${i + 1} earlier`}
                      title="Move earlier"
                    >
                      <ChevronLeft size={13} />
                    </button>
                    <button
                      type="button"
                      onClick={() => makeMain(i)}
                      disabled={i === 0}
                      className="flex h-6 flex-1 items-center justify-center gap-1 rounded-sm bg-white/15 px-1 text-[9px] font-medium uppercase tracking-[0.06em] text-white transition-colors hover:bg-gold hover:text-[#260810] disabled:cursor-default disabled:opacity-40 disabled:hover:bg-white/15 disabled:hover:text-white"
                      aria-label={`Make image ${i + 1} the main image`}
                      title="Make this the main image"
                    >
                      <Star size={10} fill={i === 0 ? "currentColor" : "none"} /> Main
                    </button>
                    <button
                      type="button"
                      onClick={() => move(i, 1)}
                      disabled={i === value.length - 1}
                      className="flex h-6 w-6 items-center justify-center rounded-sm bg-white/15 text-white transition-colors hover:bg-gold hover:text-[#260810] disabled:cursor-not-allowed disabled:opacity-30"
                      aria-label={`Move image ${i + 1} later`}
                      title="Move later"
                    >
                      <ChevronRight size={13} />
                    </button>
                  </div>
                </div>
              ))}

              {canAdd && (
                <button
                  type="button"
                  onClick={pick}
                  disabled={uploading}
                  className={cn(
                    "flex aspect-[3/4] flex-col items-center justify-center gap-2 rounded-sm border-2 border-dashed px-2 text-center transition-colors",
                    dragOver ? "border-gold bg-[#fbf5ea]" : "border-[#d9ccba] bg-[#fbf8f2] hover:border-gold hover:bg-[#fbf5ea]",
                    uploading && "cursor-wait",
                  )}
                >
                  {uploading ? (
                    <>
                      <Loader2 size={20} className="animate-spin text-gold" />
                      <span className="text-[11px] font-medium text-wine">Uploading…</span>
                    </>
                  ) : (
                    <>
                      <ImagePlus size={20} className="text-gold" strokeWidth={1.6} />
                      <span className="text-[11px] font-medium leading-tight text-wine">
                        Add {value.length > 0 ? "more" : "images"}
                      </span>
                      <span className="text-[9.5px] leading-tight text-muted">Click or drop files</span>
                    </>
                  )}
                </button>
              )}
            </div>
          )}
        </>
      ) : (
        /* ───────── Single image ───────── */
        <>
          {value[0] ? (
            <div className="relative h-[150px] w-full max-w-[360px] overflow-hidden rounded-sm border border-[#e2d7c7] bg-sand">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={value[0]} alt="Uploaded preview" className="h-full w-full object-cover" />
              <div className="absolute right-2 top-2 flex gap-1.5">
                <button
                  type="button"
                  onClick={pick}
                  disabled={uploading}
                  className="flex h-7 items-center gap-1.5 rounded-sm bg-[#1a0a0d]/75 px-2.5 text-[10px] font-medium uppercase tracking-[0.08em] text-white backdrop-blur-sm transition-colors hover:bg-wine"
                  title="Replace image"
                >
                  {uploading ? <Loader2 size={12} className="animate-spin" /> : <UploadCloud size={12} />}
                  {uploading ? "Uploading…" : "Replace"}
                </button>
                <button
                  type="button"
                  onClick={() => removeAt(0)}
                  disabled={uploading}
                  className="flex h-7 w-7 items-center justify-center rounded-sm bg-[#1a0a0d]/75 text-white backdrop-blur-sm transition-colors hover:bg-[#a33]"
                  aria-label="Remove image"
                  title="Remove image"
                >
                  <Trash2 size={12} />
                </button>
              </div>
            </div>
          ) : (
            <button
              type="button"
              onClick={pick}
              disabled={uploading}
              className={cn(
                "flex min-h-[132px] w-full flex-col items-center justify-center gap-2 rounded-sm border-2 border-dashed px-4 py-6 text-center transition-colors",
                dragOver ? "border-gold bg-[#fbf5ea]" : "border-[#d9ccba] bg-[#fbf8f2] hover:border-gold hover:bg-[#fbf5ea]",
                uploading && "cursor-wait opacity-80",
              )}
            >
              {uploading ? (
                <>
                  <Loader2 size={22} className="animate-spin text-gold" />
                  <span className="text-[13px] font-medium text-wine">Uploading image…</span>
                </>
              ) : (
                <>
                  <span className="flex h-10 w-10 items-center justify-center rounded-full border border-gold/40 bg-ivory text-gold">
                    <UploadCloud size={19} strokeWidth={1.6} />
                  </span>
                  <span className="text-[13px] font-medium text-wine">Click to upload an image, or drag &amp; drop</span>
                  <span className="text-[11.5px] text-muted">JPG, PNG, WEBP, AVIF or GIF · up to 10 MB</span>
                </>
              )}
            </button>
          )}
        </>
      )}

      <p className="mt-2 text-[11px] leading-relaxed text-muted">{helper}</p>
      {error && <p className="mt-1.5 rounded-sm border border-[#eccaca] bg-[#fbf1f1] px-3 py-2 text-[11.5px] leading-relaxed text-[#8f2c2c]">{error}</p>}
    </div>
  );
}

/** Convenience wrapper for forms that store a single image URL as a string. */
export function SingleImageUploader({
  value,
  onChange,
  folder,
  label,
  hint,
}: {
  value: string;
  onChange: (url: string) => void;
  folder?: string;
  label?: string;
  hint?: string;
}) {
  return (
    <ImageUploader
      value={value ? [value] : []}
      onChange={(urls) => onChange(urls[0] ?? "")}
      multiple={false}
      folder={folder}
      label={label}
      hint={hint}
    />
  );
}
