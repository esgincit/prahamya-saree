import { slugify } from "./format";

function toArray(value: unknown): string[] {
  if (Array.isArray(value)) return value.map((v) => String(v).trim()).filter(Boolean);
  if (typeof value === "string") return value.split(/[,\n]/).map((v) => v.trim()).filter(Boolean);
  return [];
}

export function cleanProductPayload(body: Record<string, unknown>, isCreate: boolean) {
  const out: Record<string, unknown> = {};
  const str = (key: string) => {
    if (body[key] !== undefined) out[key] = String(body[key] ?? "").trim();
  };
  if (isCreate || body.name !== undefined) {
    const name = String(body.name ?? "").trim();
    if (!name) throw new Error("Product name is required.");
    out.name = name;
    if (body.slug === undefined || String(body.slug).trim() === "") {
      if (isCreate) out.slug = slugify(name);
    }
  }
  if (body.slug !== undefined && String(body.slug).trim() !== "") out.slug = slugify(String(body.slug));
  ["category_slug", "short_description", "description", "story", "sku", "fabric", "weave", "color", "color_hex", "blouse_details", "saree_length"].forEach(str);
  if (body.badge !== undefined) out.badge = body.badge ? String(body.badge).trim() : null;
  for (const key of ["price", "mrp", "stock", "rating", "review_count"]) {
    if (body[key] !== undefined) out[key] = Number(body[key]);
  }
  for (const key of ["is_featured", "is_active"]) {
    if (body[key] !== undefined) out[key] = Boolean(body[key]);
  }
  if (body.care !== undefined) out.care = toArray(body.care);
  if (body.occasion !== undefined) out.occasion = toArray(body.occasion);
  if (body.images !== undefined) out.images = toArray(body.images);

  if (isCreate) {
    if (!out.name) throw new Error("Product name is required.");
    if (!out.category_slug) throw new Error("Category is required.");
    if (!Number.isFinite(out.price as number) || (out.price as number) < 0) throw new Error("Enter a valid price.");
    if (!Number.isFinite(out.mrp as number) || (out.mrp as number) < 0) throw new Error("Enter a valid MRP.");
    if (!Number.isFinite(out.stock as number) || (out.stock as number) < 0) throw new Error("Enter a valid stock quantity.");
    if (!out.sku) out.sku = `PRH-${Date.now().toString().slice(-6)}`;
    if (out.images === undefined) out.images = [];
  } else {
    if (out.price !== undefined && (!Number.isFinite(out.price as number) || (out.price as number) < 0)) throw new Error("Enter a valid price.");
    if (out.mrp !== undefined && (!Number.isFinite(out.mrp as number) || (out.mrp as number) < 0)) throw new Error("Enter a valid MRP.");
    if (out.stock !== undefined && (!Number.isFinite(out.stock as number) || (out.stock as number) < 0)) throw new Error("Enter a valid stock quantity.");
  }
  if (out.category_slug !== undefined && out.category_slug === "") throw new Error("Category is required.");
  return out;
}
